/* Browser runtime for the TypeScript chemistry analysis in analysis.ts. */
(() => {
  const valence = { H: 1, B: 3, C: 4, N: 5, O: 6, F: 7, Si: 4, P: 5, S: 6, Cl: 7, Br: 7, I: 7 };
  const electronegativity = { H: 2.20, B: 2.04, C: 2.55, N: 3.04, O: 3.44, F: 3.98, Si: 1.90, P: 2.19, S: 2.58, Cl: 3.16, Br: 2.96, I: 2.66 };
  const radius = { H: .31, B: .84, C: .76, N: .71, O: .66, F: .57, Si: 1.11, P: 1.07, S: 1.05, Cl: 1.02, Br: 1.20, I: 1.39 };
  const geometryByCoordination = {
    '1:0': ['Linear', 'Linear', 'N/A', 'N/A'],
    '2:0': ['Linear', 'Linear', '180°', 'sp'],
    '3:0': ['Trigonal planar', 'Trigonal planar', '120°', 'sp²'],
    '2:1': ['Trigonal planar', 'Bent', '~118°', 'sp²'],
    '4:0': ['Tetrahedral', 'Tetrahedral', '109.5°', 'sp³'],
    '3:1': ['Tetrahedral', 'Trigonal pyramidal', '~107°', 'sp³'],
    '2:2': ['Tetrahedral', 'Bent', '~104.5°', 'sp³'],
    '5:0': ['Trigonal bipyramidal', 'Trigonal bipyramidal', '90° / 120°', 'sp³d'],
    '4:1': ['Trigonal bipyramidal', 'Seesaw', '90° / 120°', 'sp³d'],
    '3:2': ['Trigonal bipyramidal', 'T-shaped', '90°', 'sp³d'],
    '2:3': ['Trigonal bipyramidal', 'Linear', '180°', 'sp³d'],
    '6:0': ['Octahedral', 'Octahedral', '90°', 'sp³d²'],
    '5:1': ['Octahedral', 'Square pyramidal', '90°', 'sp³d²'],
    '4:2': ['Octahedral', 'Square planar', '90°', 'sp³d²']
  };
  const covalentThreshold = (a, b) => (radius[a] || .77) + (radius[b] || .77) + .18;

  function parseAtoms(molecule) {
    if (Array.isArray(molecule.atoms)) return molecule.atoms.map(atom => ({ ...atom }));
    const lines = String(molecule.xyz || '').trim().split(/\r?\n/);
    const count = Number(lines[0]);
    if (!Number.isInteger(count) || count < 1 || lines.length < count + 2) throw new Error('Molecule is missing valid atom coordinates.');
    return lines.slice(2, 2 + count).map((line, index) => {
      const [element, x, y, z] = line.trim().split(/\s+/);
      if (!element || ![x, y, z].every(value => Number.isFinite(Number(value)))) throw new Error(`Invalid atom coordinate row ${index + 1}.`);
      return { element, x: Number(x), y: Number(y), z: Number(z), formalCharge: 0 };
    });
  }

  function inferOrder(a, b, distance) {
    if (a === 'H' || b === 'H' || a === 'F' || b === 'F' || a === 'Cl' || b === 'Cl' || a === 'Br' || b === 'Br' || a === 'I' || b === 'I') return 1;
    const pair = [a, b].sort().join('-');
    if (pair === 'C-C') {
      if (distance < 1.24) return 3;
      if (distance < 1.38) return 2;
      if (distance < 1.46) return 1.5;
      return 1;
    }
    if (['C-N', 'C-O', 'N-O'].includes(pair)) {
      if (distance < 1.15) return 3;
      if (distance < (pair === 'C-O' ? 1.32 : 1.38)) return 2;
    }
    if (['P-O', 'S-O'].includes(pair) && distance < 1.45) return 2;
    return 1;
  }

  function getBonds(molecule, atoms) {
    if (Array.isArray(molecule.bonds) && molecule.bonds.length) {
      return molecule.bonds.map(bond => ({ from: bond.from, to: bond.to, order: bond.order || 1 }))
        .filter(bond => atoms[bond.from] && atoms[bond.to] && bond.from !== bond.to);
    }
    const candidates = [];
    for (let from = 0; from < atoms.length; from++) for (let to = from + 1; to < atoms.length; to++) {
      const a = atoms[from], b = atoms[to];
      const distance = Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z);
      if (distance > .35 && distance <= covalentThreshold(a.element, b.element)) {
        candidates.push({ from, to, distance, order: inferOrder(a.element, b.element, distance) });
      }
    }
    // Avoid implausible over-coordination by accepting the shortest candidates first.
    candidates.sort((a, b) => a.distance - b.distance);
    const accepted = [];
    const valenceUsed = atoms.map(() => 0);
    for (const bond of candidates) {
      const maxA = atoms[bond.from].element === 'H' ? 1 : (valence[atoms[bond.from].element] || 8);
      const maxB = atoms[bond.to].element === 'H' ? 1 : (valence[atoms[bond.to].element] || 8);
      if (valenceUsed[bond.from] + bond.order <= maxA + .01 && valenceUsed[bond.to] + bond.order <= maxB + .01) {
        accepted.push(bond);
        valenceUsed[bond.from] += bond.order;
        valenceUsed[bond.to] += bond.order;
      }
    }
    return accepted;
  }

  function angleAt(center, first, second) {
    const a = [first.x - center.x, first.y - center.y, first.z - center.z];
    const b = [second.x - center.x, second.y - center.y, second.z - center.z];
    const denominator = Math.hypot(...a) * Math.hypot(...b);
    if (!denominator) return null;
    const cosine = Math.max(-1, Math.min(1, (a[0] * b[0] + a[1] * b[1] + a[2] * b[2]) / denominator));
    return Math.acos(cosine) * 180 / Math.PI;
  }

  function classifyShape(atoms, bonds) {
    const heavy = atoms.map((atom, index) => ({ atom, index })).filter(item => item.atom.element !== 'H');
    const central = (heavy.length ? heavy : atoms.map((atom, index) => ({ atom, index })))
      .sort((a, b) => (bonds.filter(bond => bond.from === b.index || bond.to === b.index).length - bonds.filter(bond => bond.from === a.index || bond.to === a.index).length)
        || (electronegativity[a.atom.element] ?? 2.5) - (electronegativity[b.atom.element] ?? 2.5))[0];
    const centralNeighbours = bonds.filter(bond => bond.from === central.index || bond.to === central.index);
    if (atoms.length === 2) return { central, electronGeometry: 'Linear', shape: 'Linear', idealAngle: 'N/A (diatomic)', hybridization: 'N/A', angles: [] };

    const perAtom = heavy.map(({ atom, index }) => {
      const attached = bonds.filter(bond => bond.from === index || bond.to === index);
      const bondOrderSum = attached.reduce((sum, bond) => sum + bond.order, 0);
      const lonePairs = Math.max(0, Math.floor(((valence[atom.element] ?? 0) - (atom.formalCharge || 0) - bondOrderSum) / 2));
      const key = `${attached.length}:${lonePairs}`;
      const rule = geometryByCoordination[key];
      const stericNumber = attached.length + lonePairs;
      const hybridization = ['B', 'C', 'N', 'O', 'Si', 'P', 'S'].includes(atom.element)
        ? ({ 2: 'sp', 3: 'sp²', 4: 'sp³' })[stericNumber] || rule?.[3] || 'N/A'
        : rule?.[3] || 'N/A';
      return { index, element: atom.element, neighbours: attached.length, lonePairs, stericNumber, electronGeometry: rule?.[0] || 'N/A', shape: rule?.[1] || 'N/A', idealAngle: rule?.[2] || 'N/A', hybridization };
    });
    const centerInfo = perAtom.find(item => item.index === central.index);
    const heavyCarbon = perAtom.filter(item => item.element === 'C');
    const aromaticRing = heavyCarbon.length >= 5 && heavyCarbon.every(item => item.neighbours === 3 && item.hybridization === 'sp²');
    const centerBonds = centralNeighbours.map(bond => atoms[bond.from === central.index ? bond.to : bond.from]);
    const angles = [];
    for (let i = 0; i < centerBonds.length; i++) for (let j = i + 1; j < centerBonds.length; j++) {
      const angle = angleAt(central.atom, centerBonds[i], centerBonds[j]);
      if (angle !== null) angles.push(angle);
    }
    let electronGeometry = centerInfo?.electronGeometry || 'N/A';
    let shape = centerInfo?.shape || 'N/A';
    let hybridization = centerInfo?.hybridization || 'N/A';
    let idealAngle = centerInfo?.idealAngle || 'N/A';
    if (aromaticRing) { electronGeometry = 'Trigonal planar'; shape = 'Planar hexagonal'; hybridization = 'sp²'; idealAngle = '120°'; }
    if (atoms.length > 2 && centralNeighbours.length < 2) { electronGeometry = 'N/A'; shape = 'N/A'; idealAngle = 'N/A'; }
    return { central, centralNeighbours, electronGeometry, shape, idealAngle, hybridization, angles, perAtom };
  }

  function analyzeMolecule(molecule) {
    const atoms = parseAtoms(molecule);
    const bonds = getBonds(molecule, atoms);
    const result = classifyShape(atoms, bonds);
    let mx = 0, my = 0, mz = 0;
    for (const bond of bonds) {
      const a = atoms[bond.from], b = atoms[bond.to];
      const delta = [b.x - a.x, b.y - a.y, b.z - a.z];
      const length = Math.hypot(...delta);
      const difference = (electronegativity[b.element] ?? 0) - (electronegativity[a.element] ?? 0);
      if (!length || !difference) continue;
      mx += difference * delta[0] / length;
      my += difference * delta[1] / length;
      mz += difference * delta[2] / length;
    }
    const dipole = Math.hypot(mx, my, mz);
    const polarity = dipole < .1 ? 'Non-polar' : 'Polar';
    let bondAngle;
    if (atoms.length === 2) bondAngle = 'N/A (diatomic)';
    else if (result.angles.length) {
      const average = result.angles.reduce((sum, value) => sum + value, 0) / result.angles.length;
      bondAngle = `${average.toFixed(1)}° (ideal ${result.idealAngle})`;
    } else bondAngle = 'N/A';
    const mainAtom = result.perAtom?.find(item => item.index === result.central.index);
    const shape = result.shape || 'N/A';
    const hybridization = result.hybridization || 'N/A';
    const electronGeometry = result.electronGeometry || 'N/A';
    const perAtom = (result.perAtom || []).map(item => ({
      atom: `${item.element}${item.index + 1}`,
      neighbours: String(item.neighbours),
      lonePairs: String(item.lonePairs),
      geometry: item.electronGeometry,
      hybridization: item.hybridization,
      stericNumber: String(item.stericNumber)
    }));
    return {
      electronGeometry, shape, hybridization, bondAngle, polarity, dipole, perAtom,
      stericNumber: mainAtom ? mainAtom.neighbours + mainAtom.lonePairs : result.centralNeighbours?.length,
      centralAtom: mainAtom ? `${mainAtom.element}${mainAtom.index + 1}` : `${result.central.atom.element}${result.central.index + 1}`,
      centralElement: mainAtom?.element || result.central.atom.element
    };
  }

  window.analyzeMolecule = analyzeMolecule;
})();
