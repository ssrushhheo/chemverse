# ChemVerse — Cosmic UI refresh

## Open in VS Code
1. Extract the ZIP.
2. Open the extracted `chemverse_site` folder in VS Code.
3. Open `index.html` and choose **Open with Live Server**.

## Interactive 3D viewer
Choose a built-in or custom molecule, drag to rotate, scroll to zoom, and use Reset view. Custom molecules are stored in this browser using local storage.

### Add any molecule
1. In the 3D Visualizer, choose **Add custom molecule**.
2. Enter a molecule name or formula, then choose **Find & add molecule**.

ChemVerse looks up a 3D conformer from PubChem, so an internet connection and an available 3D structure are required. The lookup does not optimize the structure or calculate chemistry properties; geometry and polarity remain unspecified for custom entries.

## Modules
Overview, 3D Visualizer, Properties, Geometry & Z-Matrix, Simulation Lab, Compare, Tutor & Quiz.

The simulation section is an educational concept demo and does not perform quantum chemistry calculations.

## AI tutor and generated quizzes
AI chat and quiz generation use OpenAI through the local Flask backend. From the extracted project root (the parent folder of `chemverse_site`), set `OPENAI_API_KEY` in the same terminal before starting the server; optionally set `OPENAI_MODEL` (defaults to `gpt-4o-mini`). For PowerShell:

```powershell
$env:OPENAI_API_KEY = "your-key"
python server.py
```

Then open `http://127.0.0.1:5000/tutor.html`. The API key stays on the server and is not included in browser code.

## Molecular analysis and tests
The browser app runs the lightweight analyzer in `analysis.js`; its typed TypeScript source and interfaces are in `analysis.ts`. It analyzes coordinates/connectivity for VSEPR electron geometry and shape, hybridization, measured central-atom angles, and a relative electronegativity-based dipole estimate. It is an educational approximation, not a quantum-chemistry calculation. Open `analysis-tests.html` to run the included H₂O, NH₃, CH₄, CO₂, BF₃, HCl, ethene, ethyne, benzene, and ethanol checks.
