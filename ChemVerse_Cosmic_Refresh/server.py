import json
import os
from urllib.error import HTTPError, URLError
from urllib.request import Request as URLRequest, urlopen

from flask import Flask, jsonify, request, send_from_directory
from flask_cors import CORS
from rdkit import Chem
from rdkit.Chem import AllChem, rdDetermineBonds

app = Flask(__name__, static_folder="chemverse_site", static_url_path="")
CORS(app)
app.config["MAX_CONTENT_LENGTH"] = 64 * 1024


class AIServiceError(Exception):
    def __init__(self, message, status_code=502):
        super().__init__(message)
        self.status_code = status_code


def openai_chat_completion(messages, max_tokens=900, response_format=None):
    api_key = os.environ.get("OPENAI_API_KEY", "").strip()
    if not api_key:
        raise AIServiceError(
            "AI is not configured. Set OPENAI_API_KEY and restart the local server.",
            503,
        )

    payload = {
        "model": os.environ.get("OPENAI_MODEL", "").strip() or "gpt-4o-mini",
        "messages": messages,
        "max_tokens": max_tokens,
    }
    if response_format:
        payload["response_format"] = response_format

    api_request = URLRequest(
        "https://api.openai.com/v1/chat/completions",
        data=json.dumps(payload).encode("utf-8"),
        headers={
            "Authorization": f"Bearer {api_key}",
            "Content-Type": "application/json",
            "Accept": "application/json",
        },
        method="POST",
    )
    try:
        with urlopen(api_request, timeout=45) as response:
            result = json.loads(response.read().decode("utf-8"))
    except HTTPError as error:
        if error.code == 401:
            message = "OpenAI rejected the configured API key. Check OPENAI_API_KEY."
        elif error.code == 429:
            message = "OpenAI rate limit or quota reached. Check the account and try again."
        else:
            message = f"OpenAI request failed (HTTP {error.code}). Check OPENAI_MODEL and try again."
        raise AIServiceError(message) from error
    except (URLError, TimeoutError) as error:
        raise AIServiceError("Could not connect to OpenAI. Check the network and try again.") from error
    except (UnicodeDecodeError, json.JSONDecodeError) as error:
        raise AIServiceError("OpenAI returned an unreadable response. Please try again.") from error

    try:
        content = result["choices"][0]["message"]["content"]
    except (KeyError, IndexError, TypeError) as error:
        raise AIServiceError("OpenAI returned an incomplete response. Please try again.") from error
    if not isinstance(content, str) or not content.strip():
        raise AIServiceError("OpenAI returned an empty response. Please try again.")
    return content.strip()


def ai_error_response(error):
    return jsonify({"error": str(error)}), error.status_code


def parse_xyz(xyz):
    text = (xyz or "").strip()
    lines = text.splitlines()
    if len(lines) < 3:
        raise ValueError("XYZ coordinates are incomplete")

    atom_count = int(lines[0].strip())
    rows = lines[2:2 + atom_count]
    if len(rows) != atom_count:
        raise ValueError("XYZ atom count does not match the coordinate rows")

    xyz_block = "\n".join([str(atom_count), lines[1].strip() if len(lines) > 1 else "Molecule"] + rows)
    mol = Chem.MolFromXYZBlock(xyz_block)
    if mol is None:
        raise ValueError("RDKit could not parse the XYZ coordinates")
    rdDetermineBonds.DetermineBonds(mol, charge=0)
    AllChem.EmbedMolecule(mol, randomSeed=0xf00d)
    if mol.GetNumConformers() == 0:
        raise ValueError("RDKit could not build a 3D conformer")
    return mol


@app.route("/")
def index():
    return send_from_directory(app.static_folder, "index.html")


@app.route("/<path:path>")
def static_files(path):
    return send_from_directory(app.static_folder, path)


@app.route("/api/health")
def health():
    return jsonify({"ok": True, "backend": "RDKit", "capabilities": ["MMFF94", "UFF", "geometry optimization"]})


@app.post("/api/tutor/chat")
def tutor_chat():
    data = request.get_json(silent=True)
    if not isinstance(data, dict):
        return jsonify({"error": "Send a JSON object with a chemistry question."}), 400

    message = data.get("message")
    if not isinstance(message, str) or not message.strip() or len(message) > 2000:
        return jsonify({"error": "Question must contain 1 to 2000 characters."}), 400

    history = data.get("history", [])
    if not isinstance(history, list) or len(history) > 10:
        return jsonify({"error": "Conversation history must contain at most 10 messages."}), 400

    messages = [{
        "role": "system",
        "content": (
            "You are a careful chemistry tutor. Explain chemistry clearly at a "
            "student-friendly level, show calculation steps when useful, define "
            "units, and correct misconceptions gently. Stay focused on chemistry "
            "and learning. If a question is ambiguous, ask a short clarification. "
            "Do not claim to run calculations or experiments that you did not run."
        ),
    }]
    for item in history:
        if not isinstance(item, dict):
            return jsonify({"error": "Each history item must have a role and content."}), 400
        role = item.get("role")
        content = item.get("content")
        if role not in ("user", "assistant") or not isinstance(content, str) or not content.strip() or len(content) > 2000:
            return jsonify({"error": "History messages must be non-empty user or assistant text up to 2000 characters."}), 400
        messages.append({"role": role, "content": content.strip()})
    messages.append({"role": "user", "content": message.strip()})

    try:
        reply = openai_chat_completion(messages, max_tokens=900)
    except AIServiceError as error:
        return ai_error_response(error)
    return jsonify({"reply": reply})


@app.post("/api/tutor/quiz")
def generate_tutor_quiz():
    data = request.get_json(silent=True)
    if not isinstance(data, dict):
        return jsonify({"error": "Send a JSON object with a quiz topic."}), 400

    topic = data.get("topic", "Mixed chemistry")
    allowed_topics = {
        "Mixed chemistry",
        "Molecular geometry and VSEPR",
        "Bonding and polarity",
        "Stoichiometry",
        "Acids and bases",
        "Equilibrium",
    }
    if not isinstance(topic, str) or topic not in allowed_topics:
        return jsonify({"error": "Choose one of the available chemistry quiz topics."}), 400

    messages = [
        {
            "role": "system",
            "content": (
                "You are an accurate chemistry assessment writer. Create clear, "
                "unambiguous multiple-choice questions appropriate for a general "
                "chemistry learner. Avoid trick questions and verify each answer."
            ),
        },
        {
            "role": "user",
            "content": (
                f"Create exactly 5 distinct questions about {topic}. Each question "
                "must have exactly 4 concise answer options and one correct option. "
                "Return a JSON object with this exact shape: "
                '{"questions":[{"q":"question text","o":["option 1","option 2",'
                '"option 3","option 4"],"a":0,"e":"brief explanation"}]}. '
                "The a field is the zero-based index of the correct option."
            ),
        },
    ]
    try:
        content = openai_chat_completion(
            messages,
            max_tokens=1600,
            response_format={"type": "json_object"},
        )
        result = json.loads(content)
    except json.JSONDecodeError:
        return ai_error_response(AIServiceError("OpenAI returned invalid quiz JSON. Please try again."))
    except AIServiceError as error:
        return ai_error_response(error)

    questions = result.get("questions") if isinstance(result, dict) else None
    if not isinstance(questions, list) or len(questions) != 5:
        return ai_error_response(AIServiceError("OpenAI did not return exactly five quiz questions. Please try again."))

    validated_questions = []
    for question in questions:
        if not isinstance(question, dict):
            return ai_error_response(AIServiceError("OpenAI returned a malformed quiz question. Please try again."))
        prompt = question.get("q")
        options = question.get("o")
        answer = question.get("a")
        explanation = question.get("e")
        if (
            not isinstance(prompt, str)
            or not prompt.strip()
            or len(prompt) > 600
            or not isinstance(options, list)
            or len(options) != 4
            or any(not isinstance(option, str) or not option.strip() or len(option) > 300 for option in options)
            or len({option.strip().casefold() for option in options}) != 4
            or not isinstance(answer, int)
            or isinstance(answer, bool)
            or answer < 0
            or answer > 3
            or not isinstance(explanation, str)
            or not explanation.strip()
            or len(explanation) > 1200
        ):
            return ai_error_response(AIServiceError("OpenAI returned invalid quiz fields. Please try again."))
        validated_questions.append({
            "q": prompt.strip(),
            "o": [option.strip() for option in options],
            "a": answer,
            "e": explanation.strip(),
        })

    return jsonify({"questions": validated_questions})


@app.post("/api/rdkit/optimize")
def optimize():
    data = request.get_json(silent=True) or {}
    requested_method = str(data.get("method", "MMFF94")).upper()
    try:
        mol = parse_xyz(data.get("xyz", ""))

        if requested_method == "MMFF94" and AllChem.MMFFHasAllMoleculeParams(mol):
            properties = AllChem.MMFFGetMoleculeProperties(mol, mmffVariant="MMFF94")
            force_field = AllChem.MMFFGetMoleculeForceField(mol, properties)
            method = "MMFF94"
        else:
            force_field = AllChem.UFFGetMoleculeForceField(mol)
            if force_field is None:
                raise ValueError("No suitable RDKit force field is available for this molecule")
            method = "UFF"

        initial_energy = float(force_field.CalcEnergy())
        converged = force_field.Minimize(maxIts=int(data.get("maxIterations", 500)))
        final_energy = float(force_field.CalcEnergy())

        conformer = mol.GetConformer()
        coordinates = [[float(position[0]), float(position[1]), float(position[2])] for position in conformer.GetPositions()]
        atoms = [atom.GetSymbol() for atom in mol.GetAtoms()]

        return jsonify({
            "backend": "RDKit",
            "method": method,
            "converged": converged == 0,
            "initialEnergyKcalMol": initial_energy,
            "finalEnergyKcalMol": final_energy,
            "energyChangeKcalMol": final_energy - initial_energy,
            "atoms": atoms,
            "coordinates": coordinates,
            "disclaimer": "Computed by RDKit local force-field optimization; not a Psi4 quantum-chemistry calculation."
        })
    except (ValueError, RuntimeError) as error:
        return jsonify({"error": str(error)}), 400
    except Exception as error:
        return jsonify({"error": f"RDKit optimization failed: {type(error).__name__}: {error}"}), 400


@app.after_request
def prevent_static_cache(response):
    if request.path.endswith((".js", ".html", ".css")):
        response.headers["Cache-Control"] = "no-store, no-cache, must-revalidate, max-age=0"
        response.headers["Pragma"] = "no-cache"
        response.headers["Expires"] = "0"
    return response


if __name__ == "__main__":
    app.run(host="127.0.0.1", port=5000, debug=False)
