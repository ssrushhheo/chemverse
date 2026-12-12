export type ElementSymbol = string;
export type BondOrder = 1 | 1.5 | 2 | 3;

export interface Atom {
  element: ElementSymbol;
  x: number;
  y: number;
  z: number;
  formalCharge?: number;
}

export interface Bond {
  from: number;
  to: number;
  order?: BondOrder;
}

export interface Molecule {
  name?: string;
  atoms?: Atom[];
  bonds?: Bond[];
  xyz?: string;
}

export interface AtomAnalysis {
  atom: string;
  neighbours: string;
  lonePairs: string;
  geometry: string;
  hybridization: string;
  stericNumber?: string;
}

export interface MoleculeAnalysis {
  electronGeometry: string;
  shape: string;
  hybridization: string;
  bondAngle: string;
  polarity: 'Polar' | 'Non-polar';
  dipole: number;
  perAtom: AtomAnalysis[];
  centralAtom?: string;
  centralElement?: ElementSymbol;
  stericNumber?: number;
}

interface InternalAtomAnalysis extends AtomAnalysis {
  index: number;
  element: ElementSymbol;
  neighbourCount: number;
  lonePairCount: number;
  idealAngle: string;
}

interface GeometryRule {
  electronGeometry: string;
  shape: string;
  idealAngle: string;
  hybridization: string;
}

const valenceElectrons: Record<string, number> = {
  H: 1, B: 3, C: 4, N: 5, O: 6, F: 7, Si: 4, P: 5, S: 6, Cl: 7, Br: 7, I: 7
};

const paulingElectronegativity: Record<string, number> = {
  H: 2.20, B: 2.04, C: 2.55, N: 3.04, O: 3.44, F: 3.98,
  Si: 1.90, P: 2.19, S: 2.58, Cl: 3.16, Br: 2.96, I: 2.66
};

const covalentRadius: Record<string, number> = {
  H: 0.31, B: 0.84, C: 0.76, N: 0.71, O: 0.66, F: 0.57,
  Si: 1.11, P: 1.07, S: 1.05, Cl: 1.02, Br: 1.20, I: 1.39
};

const geometryByCoordination: Record<string, GeometryRule> = {
  '1:0': { electronGeometry: 'Linear', shape: 'Linear', idealAngle: 'N/A', hybridization: 'N/A' },
  '2:0': { electronGeometry: 'Linear', shape: 'Linear', idealAngle: '180°', hybridization: 'sp' },
  '3:0': { electronGeometry: 'Trigonal planar', shape: 'Trigonal planar', idealAngle: '120°', hybridization: 'sp²' },
  '2:1': { electronGeometry: 'Trigonal planar', shape: 'Bent', idealAngle: '~118°', hybridization: 'sp²' },
  '4:0': { electronGeometry: 'Tetrahedral', shape: 'Tetrahedral', idealAngle: '109.5°', hybridization: 'sp³' },
  '3:1': { electronGeometry: 'Tetrahedral', shape: 'Trigonal pyramidal', idealAngle: '~107°', hybridization: 'sp³' },
  '2:2': { electronGeometry: 'Tetrahedral', shape: 'Bent', idealAngle: '~104.5°', hybridization: 'sp³' },
  '5:0': { electronGeometry: 'Trigonal bipyramidal', shape: 'Trigonal bipyramidal', idealAngle: '90° / 120°', hybridization: 'sp³d' },
  '4:1': { electronGeometry: 'Trigonal bipyramidal', shape: 'Seesaw', idealAngle: '90° / 120°', hybridization: 'sp³d' },
  '3:2': { electronGeometry: 'Trigonal bipyramidal', shape: 'T-shaped', idealAngle: '90°', hybridization: 'sp³d' },
  '2:3': { electronGeometry: 'Trigonal bipyramidal', shape: 'Linear', idealAngle: '180°', hybridization: 'sp³d' },
  '6:0': { electronGeometry: 'Octahedral', shape: 'Octahedral', idealAngle: '90°', hybridization: 'sp³d²' },
  '5:1': { electronGeometry: 'Octahedral', shape: 'Square pyramidal', idealAngle: '90°', hybridization: 'sp³d²' },
  '4:2': { electronGeometry: 'Octahedral', shape: 'Square planar', idealAngle: '90°', hybridization: 'sp³d²' }
};

function parseAtoms(molecule: Molecule): Atom[] {
  if (molecule.atoms?.length) return molecule.atoms.map(atom => ({ ...atom }));
  const lines = String(molecule.xyz || '').trim().split(/\r?\n/);
  const count = Number(lines[0]);
  if (!Number.isInteger(count) || count < 1 || lines.length < count + 2) throw new Error('Molecule is missing valid atom coordinates.');
  return lines.slice(2, 2 + count).map((line, index) => {
    const [element, x, y, z] = line.trim().split(/\s+/);
    if (!element || ![x, y, z].every(value => Number.isFinite(Number(value)))) throw new Error(`Invalid atom coordinate row ${index + 1}.`);
    return { element, x: Number(x), y: Number(y), z: Number(z), formalCharge: 0 };
  });
}

function inferBondOrder(a: string, b: string, distance: number): BondOrder {
  if ([a, b].some(element => ['H', 'F', 'Cl', 'Br', 'I'].includes(element))) return 1;
  const pair = [a, b].sort().join('-');
  if (pair === 'C-C') {
    if (distance < 1.24) return 3;
    if (distance < 1.38) return 2;
    if (distance < 1.46) return 1.5;
  }
  if (['C-N', 'C-O', 'N-O'].includes(pair)) {
    if (distance < 1.15) return 3;
    if (distance < (pair === 'C-O' ? 1.32 : 1.38)) return 2;
  }
  if (['P-O', 'S-O'].includes(pair) && distance < 1.45) return 2;
  return 1;
}

function getBonds(molecule: Molecule, atoms: Atom[]): Required<Bond>[] {
  if (molecule.bonds?.length) {
    return molecule.bonds
      .map(bond => ({ from: bond.from, to: bond.to, order: bond.order || 1 }))
      .filter(bond => atoms[bond.from] && atoms[bond.to] && bond.from !== bond.to);
  }
  const candidates: Array<Required<Bond> & { distance: number }> = [];
  for (let from = 0; from < atoms.length; from++) {
    for (let to = from + 1; to < atoms.length; to++) {
      const a = atoms[from], b = atoms[to];
      const distance = Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z);
      const threshold = (covalentRadius[a.element] || 0.77) + (covalentRadius[b.element] || 0.77) + 0.18;
      if (distance > 0.35 && distance <= threshold) candidates.push({ from, to, distance, order: inferBondOrder(a.element, b.element, distance) });
    }
  }
  candidates.sort((a, b) => a.distance - b.distance);
  const used = atoms.map(() => 0);
  const bonds: Required<Bond>[] = [];
  for (const candidate of candidates) {
    const maxFrom = atoms[candidate.from].element === 'H' ? 1 : valenceElectrons[atoms[candidate.from].element] || 8;
    const maxTo = atoms[candidate.to].element === 'H' ? 1 : valenceElectrons[atoms[candidate.to].element] || 8;
    if (used[candidate.from] + candidate.order <= maxFrom + 0.01 && used[candidate.to] + candidate.order <= maxTo + 0.01) {
      bonds.push({ from: candidate.from, to: candidate.to, order: candidate.order });
      used[candidate.from] += candidate.order;
      used[candidate.to] += candidate.order;
    }
  }
  return bonds;
}

function getAngle(center: Atom, a: Atom, b: Atom): number | null {
  const va = [a.x - center.x, a.y - center.y, a.z - center.z];
  const vb = [b.x - center.x, b.y - center.y, b.z - center.z];
  const denominator = Math.hypot(...va) * Math.hypot(...vb);
  if (!denominator) return null;
  const dot = va[0] * vb[0] + va[1] * vb[1] + va[2] * vb[2];
  return Math.acos(Math.max(-1, Math.min(1, dot / denominator))) * 180 / Math.PI;
}

function atomAnalyses(atoms: Atom[], bonds: Required<Bond>[]): InternalAtomAnalysis[] {
  return atoms.map((atom, index) => {
    if (atom.element === 'H') return {
      index, element: atom.element, atom: `${atom.element}${index + 1}`, neighbours: '—',
      neighbourCount: 0, lonePairs: '0', lonePairCount: 0, geometry: 'N/A', hybridization: 'N/A', idealAngle: 'N/A'
    };
    const attached = bonds.filter(bond => bond.from === index || bond.to === index);
    const bondOrderSum = attached.reduce((sum, bond) => sum + bond.order, 0);
    const lonePairCount = Math.max(0, Math.floor(((valenceElectrons[atom.element] || 0) - (atom.formalCharge || 0) - bondOrderSum) / 2));
    const rule = geometryByCoordination[`${attached.length}:${lonePairCount}`];
    const stericNumber = attached.length + lonePairCount;
    const hybridization = ['B', 'C', 'N', 'O', 'Si', 'P', 'S'].includes(atom.element)
      ? ({ 2: 'sp', 3: 'sp²', 4: 'sp³' } as Record<number, string>)[stericNumber] || rule?.hybridization || 'N/A'
      : rule?.hybridization || 'N/A';
    return {
      index, element: atom.element, atom: `${atom.element}${index + 1}`,
      neighbours: String(attached.length), neighbourCount: attached.length,
      lonePairs: String(lonePairCount), lonePairCount,
      geometry: rule?.electronGeometry || 'N/A', hybridization,
      idealAngle: rule?.idealAngle || 'N/A',
      stericNumber: String(stericNumber)
    };
  });
}

export function analyzeMolecule(molecule: Molecule): MoleculeAnalysis {
  const atoms = parseAtoms(molecule);
  const bonds = getBonds(molecule, atoms);
  const perAtomInternal = atomAnalyses(atoms, bonds).filter(atom => atom.element !== 'H');
  const candidates = perAtomInternal.length ? perAtomInternal : atomAnalyses(atoms, bonds);
  const central = [...candidates].sort((a, b) => b.neighbourCount - a.neighbourCount
    || (paulingElectronegativity[a.element] ?? 2.5) - (paulingElectronegativity[b.element] ?? 2.5))[0];
  const centralAtom = atoms[central.index];
  const centralBonds = bonds.filter(bond => bond.from === central.index || bond.to === central.index);
  const angles: number[] = [];
  for (let i = 0; i < centralBonds.length; i++) for (let j = i + 1; j < centralBonds.length; j++) {
    const first = atoms[centralBonds[i].from === central.index ? centralBonds[i].to : centralBonds[i].from];
    const second = atoms[centralBonds[j].from === central.index ? centralBonds[j].to : centralBonds[j].from];
    const angle = getAngle(centralAtom, first, second);
    if (angle !== null) angles.push(angle);
  }

  const aromaticCarbons = perAtomInternal.filter(atom => atom.element === 'C');
  const aromaticCarbonRing = aromaticCarbons.length >= 5
    && aromaticCarbons.every(atom => atom.neighbourCount === 3 && atom.hybridization === 'sp²');
  let electronGeometry = atoms.length === 2 ? 'Linear' : central.geometry;
  let shape = atoms.length === 2 ? 'Linear' : geometryByCoordination[`${central.neighbourCount}:${central.lonePairCount}`]?.shape || 'N/A';
  let idealAngle = atoms.length === 2 ? 'N/A (diatomic)' : central.idealAngle;
  let hybridization = atoms.length === 2 ? 'N/A' : central.hybridization;
  if (aromaticCarbonRing) {
    electronGeometry = 'Trigonal planar'; shape = 'Planar hexagonal'; idealAngle = '120°'; hybridization = 'sp²';
  }
  if (atoms.length > 2 && central.neighbourCount < 2) {
    electronGeometry = 'N/A'; shape = 'N/A'; idealAngle = 'N/A';
  }

  let dipoleX = 0, dipoleY = 0, dipoleZ = 0;
  for (const bond of bonds) {
    const from = atoms[bond.from], to = atoms[bond.to];
    const dx = to.x - from.x, dy = to.y - from.y, dz = to.z - from.z;
    const length = Math.hypot(dx, dy, dz);
    const deltaEN = (paulingElectronegativity[to.element] ?? 0) - (paulingElectronegativity[from.element] ?? 0);
    if (!length || !deltaEN) continue;
    dipoleX += deltaEN * dx / length;
    dipoleY += deltaEN * dy / length;
    dipoleZ += deltaEN * dz / length;
  }
  const dipole = Math.hypot(dipoleX, dipoleY, dipoleZ);
  const polarity = dipole < 0.1 ? 'Non-polar' : 'Polar';
  let bondAngle = 'N/A';
  if (atoms.length === 2) bondAngle = 'N/A (diatomic)';
  else if (angles.length) bondAngle = `${(angles.reduce((sum, angle) => sum + angle, 0) / angles.length).toFixed(1)}° (ideal ${idealAngle})`;

  const perAtom: AtomAnalysis[] = perAtomInternal.map(({ atom, neighbours, lonePairs, geometry, hybridization: atomHybridization, stericNumber }) => ({
    atom, neighbours, lonePairs, geometry, hybridization: atomHybridization, stericNumber
  }));
  return { electronGeometry, shape, hybridization, bondAngle, polarity, dipole, perAtom,
    centralAtom: central.atom, centralElement: central.element,
    stericNumber: central.neighbourCount + central.lonePairCount };
}
