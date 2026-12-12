/* Look up a 3D conformer in PubChem and add it to the viewer. */
(() => {
  const formulaPattern = /^(?:[A-Z][a-z]?\d*)+$/;

  function normalizeQuery(query) {
    return query.trim().replace(/[₀₁₂₃₄₅₆₇₈₉]/g, digit => String('₀₁₂₃₄₅₆₇₈₉'.indexOf(digit)));
  }

  async function fetchStructure(query) {
    const trimmed = query.trim();
    const searchable = normalizeQuery(trimmed);
    const isFormula = formulaPattern.test(searchable);
    const kind = isFormula ? 'fastformula' : 'name';
    const url = `https://pubchem.ncbi.nlm.nih.gov/rest/pug/compound/${kind}/${encodeURIComponent(searchable)}/SDF?record_type=3d`;
    const response = await fetch(url, { headers: { Accept: 'chemical/x-mdl-sdfile, text/plain' } });
    if (!response.ok) {
      if (response.status === 404) throw new Error('No matching molecule with a 3D structure was found in PubChem. Try another name or formula.');
      if (response.status === 503 || response.status === 429) throw new Error('PubChem is temporarily busy. Please wait a moment and try again.');
      throw new Error('Could not retrieve a 3D structure. Check your internet connection and try again.');
    }
    return sdfToMolecule(await response.text(), trimmed);
  }

  function sdfToMolecule(sdf, fallbackName) {
    const lines = sdf.split(/\r?\n/);
    if (lines.length < 5) throw new Error('PubChem returned an unreadable structure.');
    const title = lines[0].trim();
    const counts = lines[3];
    if (/V3000/.test(counts)) throw new Error('This structure is too large to import in this viewer.');
    const atomCount = Number.parseInt(counts.slice(0, 3).trim(), 10);
    if (!Number.isInteger(atomCount) || atomCount < 1 || atomCount > 500) {
      throw new Error('The returned structure has an invalid atom count.');
    }
    const atomLines = lines.slice(4, 4 + atomCount);
    if (atomLines.length !== atomCount) throw new Error('The returned structure is incomplete.');
    const formalCharges = atomLines.map(line => {
      const x = Number(line.slice(0, 10).trim());
      const y = Number(line.slice(10, 20).trim());
      const z = Number(line.slice(20, 30).trim());
      const element = line.slice(31, 34).trim();
      if (!element || ![x, y, z].every(Number.isFinite)) throw new Error('The returned structure contains invalid coordinates.');
      const chargeCode = Number(line.slice(36, 39).trim()) || 0;
      const chargeByCode = { 1: 3, 2: 2, 3: 1, 5: -1, 6: -2, 7: -3 };
      return { element, x, y, z, formalCharge: chargeByCode[chargeCode] || 0 };
    });
    const bondCount = Number.parseInt(counts.slice(3, 6).trim(), 10) || 0;
    const bondLines = lines.slice(4 + atomCount, 4 + atomCount + bondCount);
    const bonds = bondLines.map(line => {
      const from = Number.parseInt(line.slice(0, 3).trim(), 10) - 1;
      const to = Number.parseInt(line.slice(3, 6).trim(), 10) - 1;
      const type = Number.parseInt(line.slice(6, 9).trim(), 10);
      return { from, to, order: type === 4 ? 1.5 : type };
    }).filter(bond => bond.from >= 0 && bond.to >= 0 && bond.order >= 1 && bond.order <= 3);
    for (const line of lines.slice(4 + atomCount + bondCount)) {
      if (!line.startsWith('M  CHG')) continue;
      const values = line.trim().split(/\s+/).slice(3).map(Number);
      for (let index = 0; index + 1 < values.length; index += 2) {
        const atomIndex = values[index] - 1;
        if (formalCharges[atomIndex] !== undefined) formalCharges[atomIndex].formalCharge = values[index + 1];
      }
    }
    const xyz = `${atomCount}\n${title || fallbackName}\n${formalCharges.map(atom => `${atom.element} ${atom.x.toFixed(4)} ${atom.y.toFixed(4)} ${atom.z.toFixed(4)}`).join('\n')}`;
    return { xyz, bonds, formalCharges: formalCharges.map(atom => atom.formalCharge) };
  }

  document.addEventListener('DOMContentLoaded', () => {
    const dialog = document.getElementById('addMoleculeDialog');
    const form = document.getElementById('addMoleculeForm');
    const error = document.getElementById('customMoleculeError');
    const status = document.getElementById('customMoleculeStatus');
    const submit = document.getElementById('submitCustomMolecule');
    const close = () => {
      if (submit.disabled) return;
      dialog.close();
      error.textContent = '';
      status.textContent = '';
    };

    document.getElementById('addMoleculeButton').addEventListener('click', () => dialog.showModal());
    document.getElementById('closeMoleculeDialog').addEventListener('click', close);
    document.getElementById('cancelAddMolecule').addEventListener('click', close);
    dialog.addEventListener('click', event => {
      if (event.target === dialog) close();
    });
    form.addEventListener('submit', async event => {
      event.preventDefault();
      error.textContent = '';
      const query = document.getElementById('customMoleculeQuery').value.trim();
      if (!query) {
        error.textContent = 'Enter a molecule name or formula.';
        return;
      }
      submit.disabled = true;
      status.textContent = 'Searching PubChem for a 3D structure…';
      try {
        const structure = await fetchStructure(query);
        window.ChemVerseMoleculeStore.addCustomMolecule(query, '', structure.xyz, structure);
        form.reset();
        status.textContent = '';
        submit.disabled = false;
        close();
      } catch (lookupError) {
        status.textContent = '';
        error.textContent = lookupError.message || 'Could not find that molecule.';
      } finally {
        submit.disabled = false;
      }
    });
  });
})();
