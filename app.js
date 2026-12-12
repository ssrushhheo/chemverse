const molecules = {
  H2O:{name:'Water',formula:'H₂O',mass:'18.015',geometry:'Bent',polarity:'Polar',angle:'104.5°',hybrid:'sp³',bond:'Polar covalent',concept:'Two lone pairs on oxygen repel the bonding pairs, producing a bent shape.',description:'Water has two O–H bonds and two lone pairs on the central oxygen. Its bent shape means the bond dipoles do not cancel.',xyz:'3\nWater\nO 0.000 0.000 0.000\nH 0.788 -0.615 0.000\nH -0.788 -0.615 0.000',domains:4,electronGeometry:'Tetrahedral',shapeExplain:'Two bonding pairs and two lone pairs surround oxygen. Lone-pair repulsion compresses the H–O–H angle.',symbol:'H₂O'},
  CH4:{name:'Methane',formula:'CH₄',mass:'16.043',geometry:'Tetrahedral',polarity:'Nonpolar',angle:'109.5°',hybrid:'sp³',bond:'Covalent',concept:'Four bonding pairs around carbon arrange tetrahedrally to minimize repulsion.',description:'Methane has four equivalent C–H bonds arranged tetrahedrally. The symmetric shape cancels bond dipoles.',xyz:'5\nMethane\nC 0.000 0.000 0.000\nH 0.629 0.629 0.629\nH -0.629 -0.629 0.629\nH -0.629 0.629 -0.629\nH 0.629 -0.629 -0.629',domains:4,electronGeometry:'Tetrahedral',shapeExplain:'Four bonding domains and no lone pairs give a tetrahedral molecular geometry.',symbol:'CH₄'},
  NH3:{name:'Ammonia',formula:'NH₃',mass:'17.031',geometry:'Trigonal pyramidal',polarity:'Polar',angle:'107°',hybrid:'sp³',bond:'Polar covalent',concept:'One lone pair on nitrogen makes the molecule trigonal pyramidal.',description:'Ammonia has three N–H bonds and one lone pair. The lone pair repels bonding pairs, giving a pyramidal shape.',xyz:'4\nAmmonia\nN 0.000 0.000 0.100\nH 0.000 0.940 -0.270\nH 0.814 -0.470 -0.270\nH -0.814 -0.470 -0.270',domains:4,electronGeometry:'Tetrahedral',shapeExplain:'Three bonding pairs and one lone pair make a trigonal pyramidal molecule.',symbol:'NH₃'},
  CO2:{name:'Carbon dioxide',formula:'CO₂',mass:'44.009',geometry:'Linear',polarity:'Nonpolar',angle:'180°',hybrid:'sp',bond:'Double covalent',concept:'Two electron domains around carbon lead to a linear shape.',description:'CO₂ is linear. Its two equal C=O bond dipoles point in opposite directions and cancel.',xyz:'3\nCarbon dioxide\nO -1.160 0.000 0.000\nC 0.000 0.000 0.000\nO 1.160 0.000 0.000',domains:2,electronGeometry:'Linear',shapeExplain:'Two electron domains around carbon arrange opposite each other at 180°.',symbol:'CO₂'},
  H2O2:{name:'Hydrogen peroxide',formula:'H₂O₂',mass:'34.014',geometry:'Non-planar',polarity:'Polar',angle:'94.8° (H–O–O)',hybrid:'sp³ (intro model)',bond:'Polar covalent',concept:'Hydrogen peroxide is non-planar; the arrangement is not a flat four-atom structure.',description:'H₂O₂ contains an O–O single bond. Its structure is non-planar and the molecule is polar.',xyz:'4\nHydrogen peroxide\nO 0.000 0.000 0.000\nO 1.450 0.000 0.000\nH -0.080 0.957 0.000\nH 1.530 0.351 -0.890',domains:4,electronGeometry:'Tetrahedral around each O (approx.)',shapeExplain:'Each oxygen has two bonds and two lone pairs; the full molecule is non-planar.',symbol:'H₂O₂'},
  BF3:{name:'Boron trifluoride',formula:'BF₃',mass:'67.804',geometry:'Trigonal planar',polarity:'Nonpolar',angle:'120°',hybrid:'sp²',bond:'Polar covalent',concept:'Three bonding domains and no lone pair on boron create a trigonal planar shape.',description:'BF₃ is trigonal planar. The B–F bond dipoles cancel due to its symmetry.',xyz:'4\nBoron trifluoride\nB 0.000 0.000 0.000\nF 1.300 0.000 0.000\nF -0.650 1.126 0.000\nF -0.650 -1.126 0.000',domains:3,electronGeometry:'Trigonal planar',shapeExplain:'Three bonding domains around boron lie in one plane, separated by 120°.',symbol:'BF₃'},
  C2H4:{name:'Ethene',formula:'C₂H₄',mass:'28.054',geometry:'Planar',polarity:'Nonpolar',angle:'~120°',hybrid:'sp² (each C)',bond:'C=C double bond',concept:'Each carbon is sp² hybridized; the molecule is planar around the double bond.',description:'Ethene contains a C=C double bond and has a planar arrangement around each carbon.',xyz:'6\nEthene\nC -0.670 0.000 0.000\nC 0.670 0.000 0.000\nH -1.230 0.930 0.000\nH -1.230 -0.930 0.000\nH 1.230 0.930 0.000\nH 1.230 -0.930 0.000',domains:3,electronGeometry:'Trigonal planar around each C',shapeExplain:'Each carbon has three electron domains and a trigonal planar arrangement.',symbol:'C₂H₄'},
  C2H2:{name:'Ethyne',formula:'C₂H₂',mass:'26.038',geometry:'Linear',polarity:'Nonpolar',angle:'180°',hybrid:'sp (each C)',bond:'C≡C triple bond',concept:'The triple bond region counts as one electron domain for VSEPR; each carbon is linear.',description:'Ethyne contains a C≡C triple bond and has a linear molecular arrangement.',xyz:'4\nEthyne\nC -0.600 0.000 0.000\nC 0.600 0.000 0.000\nH -1.660 0.000 0.000\nH 1.660 0.000 0.000',domains:2,electronGeometry:'Linear around each C',shapeExplain:'Two electron domains around each carbon result in a linear arrangement.',symbol:'C₂H₂'},
  HCl:{name:'Hydrogen chloride',formula:'HCl',mass:'36.458',geometry:'Linear (diatomic)',polarity:'Polar',angle:'—',hybrid:'—',bond:'Polar covalent',concept:'A difference in electronegativity makes the H–Cl bond polar.',description:'HCl is a diatomic molecule with a polar covalent bond. A diatomic molecule is linear by definition.',xyz:'2\nHydrogen chloride\nH 0.000 0.000 0.000\nCl 1.270 0.000 0.000',domains:2,electronGeometry:'Diatomic',shapeExplain:'Two atoms form a straight line; diatomic molecules have no bond angle.',symbol:'HCl'},
  Benzene:{name:'Benzene',formula:'C₆H₆',mass:'78.114',geometry:'Planar hexagonal',polarity:'Nonpolar',angle:'120°',hybrid:'sp² (each C)',bond:'Aromatic',concept:'Benzene is a planar ring with delocalized π electrons and equivalent C–C bonds.',description:'Benzene has a planar hexagonal ring. Its delocalized π system is often introduced through aromaticity.',xyz:'12\nBenzene\nC 1.400 0.000 0.000\nC 0.700 1.212 0.000\nC -0.700 1.212 0.000\nC -1.400 0.000 0.000\nC -0.700 -1.212 0.000\nC 0.700 -1.212 0.000\nH 2.480 0.000 0.000\nH 1.240 2.147 0.000\nH -1.240 2.147 0.000\nH -2.480 0.000 0.000\nH -1.240 -2.147 0.000\nH 1.240 -2.147 0.000',domains:3,electronGeometry:'Trigonal planar around each C',shapeExplain:'Each carbon in the ring has trigonal planar geometry; the ring is planar.',symbol:'C₆H₆'}
};
const elementSymbols=new Set('H He Li Be B C N O F Ne Na Mg Al Si P S Cl Ar K Ca Sc Ti V Cr Mn Fe Co Ni Cu Zn Ga Ge As Se Br Kr Rb Sr Y Zr Nb Mo Tc Ru Rh Pd Ag Cd In Sn Sb Te I Xe Cs Ba La Ce Pr Nd Pm Sm Eu Gd Tb Dy Ho Er Tm Yb Lu Hf Ta W Re Os Ir Pt Au Hg Tl Pb Bi Po At Rn Fr Ra Ac Th Pa U Np Pu Am Cm Bk Cf Es Fm Md No Lr Rf Db Sg Bh Hs Mt Ds Rg Cn Nh Fl Mc Lv Ts Og'.split(' '));
const atomicMasses={H:1.008,He:4.0026,Li:6.94,Be:9.0122,B:10.81,C:12.011,N:14.007,O:15.999,F:18.998,Ne:20.18,Na:22.99,Mg:24.305,Al:26.982,Si:28.085,P:30.974,S:32.06,Cl:35.45,Ar:39.948,K:39.098,Ca:40.078,Fe:55.845,Cu:63.546,Zn:65.38,Br:79.904,Ag:107.868,I:126.904,Ba:137.327,Au:196.967,Hg:200.592,Pb:207.2};
let current='H2O';
function restoreCustomMolecules(){try{const saved=JSON.parse(localStorage.getItem('chemverse.customMolecules')||'{}');Object.entries(saved).forEach(([key,molecule])=>{if(key.startsWith('CUSTOM_')&&molecule?.name&&molecule?.xyz)molecules[key]={...molecule,isCustom:true,source:'Saved custom structure',geometry:'Custom 3D structure',polarity:'Not calculated',angle:'—',hybrid:'—',bond:'Custom structure',concept:'This custom structure is available in the 3D viewer. Geometry and polarity have not been independently calculated.',description:'Custom 3D structure. Geometry, polarity, and computational properties have not been independently calculated.',electronGeometry:'Custom 3D structure',shapeExplain:'The 3D viewer displays the saved structure; no geometry optimization has been performed.'}})}catch(error){console.warn('Could not restore saved custom molecules:',error)}}
restoreCustomMolecules();
function fillSelect(sel,selected){if(!sel)return;const options=Object.keys(molecules).map(key=>{const option=document.createElement('option');option.value=key;option.textContent=`${molecules[key].name} (${molecules[key].formula})`;option.selected=key===selected;return option});if(sel.id==='moleculeSelect'){const addOption=document.createElement('option');addOption.value='__add-molecule__';addOption.textContent='＋ Add molecule…';options.push(addOption)}sel.replaceChildren(...options)}
function formulaFromAtoms(atoms){const counts={};atoms.forEach(atom=>counts[atom.element]=(counts[atom.element]||0)+1);return Object.keys(counts).sort((a,b)=>{if(a===b)return 0;if(a==='C')return -1;if(b==='C')return 1;if(a==='H'&&b!=='C')return -1;if(b==='H'&&a!=='C')return 1;return a.localeCompare(b)}).map(element=>element+(counts[element]>1?counts[element]:'' )).join('')}
function toSubscript(formula){return formula.replace(/[0-9]/g,d=>'₀₁₂₃₄₅₆₇₈₉'[Number(d)])}
function parseCustomXYZ(text){const lines=text.trim().split(/\r?\n/);const count=Number(lines[0]);if(!Number.isInteger(count)||count<1||count>500)throw new Error('The first XYZ line must be an atom count from 1 to 500.');const rows=lines.slice(2).filter(line=>line.trim());if(rows.length!==count)throw new Error(`The XYZ header says ${count} atoms, but ${rows.length} atom rows were found.`);const atoms=rows.map((line,index)=>{const [element,x,y,z,...extra]=line.trim().split(/\s+/);if(!elementSymbols.has(element)||extra.length||![x,y,z].every(value=>value!==undefined&&Number.isFinite(Number(value))))throw new Error(`Invalid atom row ${index+1}: use a valid element symbol followed by three numeric coordinates.`);return{element,x:Number(x),y:Number(y),z:Number(z)}});return atoms}
function saveCustomMolecules(){const custom=Object.fromEntries(Object.entries(molecules).filter(([key])=>key.startsWith('CUSTOM_')));try{localStorage.setItem('chemverse.customMolecules',JSON.stringify(custom))}catch(error){console.warn('Could not save custom molecules:',error)}}
function initViewer(){window.ChemVerseMolecularViewer?.init(current,molecules)}
function renderMol(key){current=key;window.ChemVerseMolecularViewer?.render(key,molecules)}
function runMoleculeAnalysis(key){const molecule=molecules[key];if(!molecule)return null;try{const analysis=window.analyzeMolecule(molecule);molecule.analysis=analysis;molecule.electronGeometry=analysis.electronGeometry||'N/A';molecule.shape=analysis.shape||'N/A';molecule.geometry=molecule.electronGeometry;molecule.hybrid=analysis.hybridization||'N/A';molecule.angle=analysis.bondAngle||'N/A';molecule.polarity=analysis.polarity||'N/A';molecule.dipole=Number.isFinite(analysis.dipole)?analysis.dipole:0;molecule.domains=analysis.stericNumber??'N/A';const polarityText=analysis.polarity==='Non-polar'?'non-polar':'polar';const hybridText=molecule.hybrid==='N/A'?'':` with ${molecule.hybrid} hybridization at the central atom`;molecule.concept=`${molecule.name} has a ${molecule.shape} shape${hybridText} and is ${polarityText}.`;return analysis}catch(error){console.warn(`Could not analyze ${molecule.name}:`,error);molecule.analysis=null;molecule.electronGeometry=molecule.electronGeometry||'N/A';molecule.shape=molecule.shape||'N/A';molecule.hybrid=molecule.hybrid||'N/A';molecule.angle=molecule.angle||'N/A';molecule.polarity=molecule.polarity||'N/A';molecule.dipole=0;return null}}
function displayValue(value){return value===undefined||value===null||String(value).trim()===''?'N/A':String(value)}
function updateAtomTable(analysis){const body=document.getElementById('atomAnalysisRows');if(!body)return;const rows=analysis?.perAtom||[];body.innerHTML=rows.length?rows.map(atom=>`<tr><td>${escapeHTML(displayValue(atom.atom))}</td><td>${escapeHTML(displayValue(atom.neighbours))}</td><td>${escapeHTML(displayValue(atom.lonePairs))}</td><td>${escapeHTML(displayValue(atom.geometry))}</td><td>${escapeHTML(displayValue(atom.hybridization))}</td></tr>`).join(''):'<tr><td colspan="5">N/A</td></tr>'}
function updateMolInfo(key){const m=molecules[key];if(!m||!document.getElementById('molName'))return;const analysis=m.analysis||runMoleculeAnalysis(key);document.getElementById('molName').textContent=displayValue(m.name);document.getElementById('molFormula').textContent=displayValue(m.formula);document.getElementById('molGeometry').textContent=displayValue(analysis?.electronGeometry||m.electronGeometry);document.getElementById('molShape').textContent=displayValue(analysis?.shape||m.shape);document.getElementById('molPolarity').textContent=displayValue(analysis?.polarity||m.polarity);document.getElementById('molAngle').textContent=displayValue(analysis?.bondAngle||m.angle);document.getElementById('molHybrid').textContent=displayValue(analysis?.hybridization||m.hybrid);document.getElementById('molMass').textContent=m.mass==='—'?'N/A':displayValue(m.mass)+' g/mol';document.getElementById('molDipole').textContent=(analysis?.dipole??m.dipole??0).toFixed(3);document.getElementById('molConcept').textContent=displayValue(m.concept);updateAtomTable(analysis)}
function updateProperties(key){const m=molecules[key];if(!m||!document.getElementById('propertySymbol'))return;const analysis=m.analysis||runMoleculeAnalysis(key);document.getElementById('propertySymbol').textContent=displayValue(m.symbol);document.getElementById('propertyName').textContent=displayValue(m.name);document.getElementById('propertySubtitle').textContent=m.source||(m.isCustom?'Custom 3D structure':'Molecular reference profile');document.getElementById('pFormula').textContent=displayValue(m.formula);document.getElementById('pMass').innerHTML=m.mass==='—'?'N/A':escapeHTML(m.mass)+' <small>g/mol</small>';document.getElementById('pElectronGeometry').textContent=displayValue(analysis?.electronGeometry||m.electronGeometry);document.getElementById('pShape').textContent=displayValue(analysis?.shape||m.shape);document.getElementById('pPolar').textContent=displayValue(analysis?.polarity||m.polarity);document.getElementById('pHybridCard').textContent=displayValue(analysis?.hybridization||m.hybrid);document.getElementById('pAngle').textContent=displayValue(analysis?.bondAngle||m.angle);document.getElementById('pHybrid').textContent=displayValue(analysis?.hybridization||m.hybrid);document.getElementById('pBond').textContent=displayValue(m.bond);document.getElementById('pDipole').textContent=(analysis?.dipole??m.dipole??0).toFixed(3);document.getElementById('pDescription').textContent=displayValue(m.description);}
function updateGeometry(key){const m=molecules[key];if(!m||!document.getElementById('shapeName'))return;const analysis=m.analysis||runMoleculeAnalysis(key);document.getElementById('shapeName').textContent=displayValue(analysis?.shape||m.shape);document.getElementById('shapeDomain').textContent=`Steric number: ${displayValue(analysis?.stericNumber??m.domains)}`;document.getElementById('shapeExplanation').textContent=displayValue(m.shapeExplain);document.getElementById('electronGeometry').textContent=displayValue(analysis?.electronGeometry||m.electronGeometry);document.getElementById('shapeAngle').textContent=displayValue(analysis?.bondAngle||m.angle);document.getElementById('shapeHybrid').textContent=displayValue(analysis?.hybridization||m.hybrid);renderShapeVisual(m);renderZMatrix(m);const visual=document.getElementById('shapeVisual');visual.classList.toggle('linear',String(analysis?.shape||m.shape||'').toLowerCase().includes('linear'));visual.classList.toggle('planar',String(analysis?.shape||m.shape||'').toLowerCase().includes('planar'));}
function escapeHTML(value){return String(value).replace(/[&<>"']/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]))}
function comparison(){const selectA=document.getElementById('compareA'),selectB=document.getElementById('compareB'),result=document.getElementById('compareResult');if(!selectA||!selectB||!result)return;const a=molecules[selectA.value],b=molecules[selectB.value];result.innerHTML=[a,b].map((m,i)=>`<div class="compare-molecule"><h3>Molecule ${i?'B':'A'} · ${escapeHTML(m.name)}</h3><div class="comp-formula">${escapeHTML(m.formula)}</div><div class="data-row"><span>Geometry</span><strong>${escapeHTML(m.geometry)}</strong></div><div class="data-row"><span>Polarity</span><strong>${escapeHTML(m.polarity)}</strong></div><div class="data-row"><span>Bond angle</span><strong>${escapeHTML(m.angle)}</strong></div><div class="data-row"><span>Molar mass</span><strong>${m.mass==='—'?'Not available':escapeHTML(m.mass+' g/mol')}</strong></div><div class="data-row"><span>Hybridization</span><strong>${escapeHTML(m.hybrid)}</strong></div></div>`).join('');let insight;if(a.name===b.name)insight='You selected the same molecule twice. Try two different molecules to identify how geometry or polarity changes.';else insight=`${a.name} is ${a.geometry.toLowerCase()} and ${a.polarity.toLowerCase()}, while ${b.name} is ${b.geometry.toLowerCase()} and ${b.polarity.toLowerCase()}. Compare their electron-domain arrangements to explain the difference.`;document.getElementById('compareInsight').textContent=insight;}
function addCustomMolecule(name, formulaText, xyz, structure = {}) {
  const atoms = parseCustomXYZ(xyz);
  if (Array.isArray(structure.formalCharges)) atoms.forEach((atom, index) => { atom.formalCharge = structure.formalCharges[index] || 0; });
  const baseKey = 'CUSTOM_' + name.trim().toUpperCase().replace(/[^A-Z0-9]+/g, '_').replace(/^_|_$/g, '');
  const key = `${baseKey || 'MOLECULE'}_${Date.now()}`;
  const formula = toSubscript(formulaText.trim() || formulaFromAtoms(atoms));
  const mass = atoms.every(atom => atomicMasses[atom.element])
    ? atoms.reduce((sum, atom) => sum + atomicMasses[atom.element], 0).toFixed(3)
    : '—';
  molecules[key] = {
    name: name.trim(), formula, symbol: formula, mass, isCustom: true,
    source: 'PubChem 3D conformer', geometry: 'N/A', shape: 'N/A', electronGeometry: 'N/A',
    polarity: 'N/A', angle: 'N/A', hybrid: 'N/A',
    bond: 'PubChem 3D conformer',
    concept: '', description: 'Properties analyzed from the molecular structure.',
    xyz, atoms, bonds: structure.bonds || [], domains: 'N/A',
    shapeExplain: 'Geometry is estimated from the atom coordinates and connectivity.'
  };
  const analysis = runMoleculeAnalysis(key);
  molecules[key].shapeExplain = analysis
    ? `Automatically analyzed: ${analysis.electronGeometry} electron geometry, ${analysis.shape} molecular shape, steric number ${analysis.stericNumber ?? 'N/A'}, and ${analysis.hybridization} hybridization.`
    : 'Geometry is estimated from the atom coordinates and connectivity.';
  saveCustomMolecules();
  const selectIds = ['moleculeSelect', 'propertySelect', 'geometrySelect', 'compareA', 'compareB'];
  const previous = Object.fromEntries(selectIds.map(id => [id, document.getElementById(id)?.value]));
  selectIds.forEach(id => fillSelect(document.getElementById(id), previous[id]));
  const moleculeSelect = document.getElementById('moleculeSelect');
  if (moleculeSelect) moleculeSelect.value = key;
  const propertySelect = document.getElementById('propertySelect');
  if (propertySelect) propertySelect.value = key;
  const geometrySelect = document.getElementById('geometrySelect');
  if (geometrySelect) geometrySelect.value = key;
  renderMol(key);
  updateMolInfo(key);
  updateProperties(key);
  updateGeometry(key);
  comparison();
  return key;
}
window.ChemVerseMoleculeStore = { molecules, addCustomMolecule };
document.addEventListener('DOMContentLoaded',()=>Object.keys(molecules).forEach(runMoleculeAnalysis));
const conceptText={vsepr:'VSEPR stands for Valence Shell Electron Pair Repulsion. Electron domains around a central atom arrange themselves to reduce repulsion. Lone pairs can change the molecular shape and often compress bond angles.',polarity:'Molecular polarity depends on bond dipoles and the molecule’s shape. A symmetric arrangement can cancel dipoles (like CO₂), while an asymmetric arrangement can leave a net dipole (like H₂O).',hybridization:'Hybridization is an introductory bonding model that describes mixing atomic orbitals to form directional hybrid orbitals. Common examples: sp for linear, sp² for trigonal planar, and sp³ for tetrahedral electron-domain arrangements.',optimization:'Geometry optimization is an iterative process. A computational method evaluates energy and uses that information to adjust coordinates toward a nearby minimum. Results depend on the chosen method and starting structure.'};
const quiz=[{q:'What is the molecular geometry of water?',o:['Linear','Bent','Trigonal planar','Tetrahedral'],a:1,e:'Water is bent because oxygen has two bonding pairs and two lone pairs.'},{q:'Which molecule is linear?',o:['NH₃','CH₄','CO₂','H₂O'],a:2,e:'CO₂ has two electron domains around carbon and a 180° arrangement.'},{q:'Why is methane nonpolar overall?',o:['It has no bonds','Its symmetric tetrahedral bond dipoles cancel','Carbon is always nonpolar','It contains lone pairs'],a:1,e:'The tetrahedral symmetry causes the four C–H bond dipoles to cancel overall.'},{q:'What does a Z-matrix commonly use?',o:['Only Cartesian coordinates','Internal distances, angles and dihedrals','Mass numbers only','Color codes'],a:1,e:'A Z-matrix describes geometry using internal coordinates such as bond distances and angles.'},{q:'What does geometry optimization try to find?',o:['The largest molecule','A lower-energy geometry according to a method','The molecular color','The boiling point'],a:1,e:'An optimizer adjusts coordinates to locate a nearby energy minimum, based on its calculation method.'}];let qIndex=0,score=0,answered=false;
function renderQuiz(){
  const question=document.getElementById('quizQuestion');
  const options=document.getElementById('quizOptions');
  const next=document.getElementById('quizNext');
  if(!question||!options||!quiz.length)return;
  const q=quiz[qIndex];
  document.getElementById('quizProgress').textContent=`Question ${qIndex+1} / ${quiz.length}`;
  question.textContent=q.q;
  document.getElementById('quizFeedback').textContent='';
  next.disabled=true;
  next.textContent='Next question →';
  answered=false;
  options.replaceChildren(...q.o.map((option,index)=>{
    const button=document.createElement('button');
    button.type='button';
    button.className='quiz-option';
    button.dataset.i=String(index);
    button.textContent=option;
    button.addEventListener('click',()=>{
      if(answered)return;
      answered=true;
      const selected=Number(button.dataset.i);
      options.querySelectorAll('.quiz-option').forEach(item=>{item.disabled=true});
      if(selected===q.a){button.classList.add('correct');score++;document.getElementById('quizFeedback').textContent='Correct! '+q.e;}
      else{button.classList.add('incorrect');options.querySelectorAll('.quiz-option')[q.a]?.classList.add('correct');document.getElementById('quizFeedback').textContent='Not quite. '+q.e;}
      next.disabled=false;
    });
    return button;
  }));
}
Object.assign(conceptText,{bonding:'Ionic bonding involves electrostatic attraction between oppositely charged ions, while covalent bonding involves shared electron pairs. Electronegativity and structure help explain bond polarity.',stoichiometry:'Stoichiometry uses a balanced chemical equation to relate reactant and product amounts. Convert a known quantity to moles, apply the mole ratio, then convert to the requested unit.','acids-bases':'In the Brønsted–Lowry model, acids donate protons (H⁺) and bases accept them. A conjugate acid–base pair differs by one proton; pH describes hydrogen-ion activity in dilute aqueous solutions.',equilibrium:'At dynamic equilibrium, forward and reverse reaction rates are equal, so concentrations remain constant (not necessarily equal). Changing conditions can shift the equilibrium position.',redox:'Oxidation is loss of electrons and reduction is gain of electrons. Track oxidation states to identify what is oxidized, what is reduced, and the corresponding electron transfer.','gas-laws':'For an ideal gas, PV = nRT relates pressure, volume, amount, and absolute temperature. Keep units consistent with the chosen value of R; real gases can deviate at high pressure or low temperature.','periodic-trends':'Across a period, effective nuclear charge generally increases, pulling valence electrons closer and raising ionization energy. Down a group, added shells increase atomic size and shielding.'});
const tutorHistory=[];
function appendTutorMessage(role,text){
  const transcript=document.getElementById('tutorTranscript');
  if(!transcript)return;
  const message=document.createElement('div');
  message.className=`tutor-message ${role}`;
  const label=document.createElement('span');
  label.textContent=role==='user'?'You':'Tutor';
  const body=document.createElement('p');
  body.textContent=text;
  message.append(label,body);
  transcript.append(message);
  transcript.scrollTop=transcript.scrollHeight;
}
async function submitTutorQuestion(event){
  event.preventDefault();
  const input=document.getElementById('tutorMessage');
  const send=document.getElementById('sendTutorMessage');
  const status=document.getElementById('tutorChatStatus');
  const message=input?.value.trim();
  if(!message||send?.disabled)return;
  appendTutorMessage('user',message);
  input.value='';
  send.disabled=true;
  status.textContent='Thinking…';
  try{
    const response=await fetch(`${TutorBackend}/api/tutor/chat`,{method:'POST',headers:{'Content-Type':'application/json','Accept':'application/json'},body:JSON.stringify({message,history:tutorHistory.slice(-10)})});
    const data=await response.json().catch(()=>({}));
    if(!response.ok)throw new Error(data.error||`Tutor request failed (${response.status}).`);
    if(typeof data.reply!=='string'||!data.reply.trim())throw new Error('The tutor returned an empty answer. Please try again.');
    tutorHistory.push({role:'user',content:message},{role:'assistant',content:data.reply});
    if(tutorHistory.length>10)tutorHistory.splice(0,tutorHistory.length-10);
    appendTutorMessage('assistant',data.reply);
    status.textContent='Answer ready.';
  }catch(error){
    appendTutorMessage('assistant',`I could not answer right now. ${error.message}`);
    status.textContent=`AI tutor error: ${error.message}`;
  }finally{send.disabled=false;input.focus();}
}
async function generateAIQuiz(){
  const button=document.getElementById('generateQuiz');
  const status=document.getElementById('quizAiStatus');
  if(!button||button.disabled)return;
  button.disabled=true;
  status.textContent='Generating five questions…';
  try{
    const response=await fetch(`${TutorBackend}/api/tutor/quiz`,{method:'POST',headers:{'Content-Type':'application/json','Accept':'application/json'},body:JSON.stringify({topic:document.getElementById('quizTopic').value})});
    const data=await response.json().catch(()=>({}));
    if(!response.ok)throw new Error(data.error||`Quiz request failed (${response.status}).`);
    if(!Array.isArray(data.questions)||data.questions.length!==5||data.questions.some(question=>!question||typeof question!=='object'||typeof question.q!=='string'||!question.q.trim()||!Array.isArray(question.o)||question.o.length!==4||question.o.some(option=>typeof option!=='string'||!option.trim())||!Number.isInteger(question.a)||question.a<0||question.a>3||typeof question.e!=='string'||!question.e.trim()))throw new Error('The AI returned quiz data in an unexpected format. Please try again.');
    quiz.splice(0,quiz.length,...data.questions);
    qIndex=0;score=0;
    renderQuiz();
    status.textContent='Your AI-generated quiz is ready.';
  }catch(error){status.textContent=`AI quiz error: ${error.message}`;}
  finally{button.disabled=false;}
}
document.addEventListener('DOMContentLoaded',()=>{
  fillSelect(document.getElementById('moleculeSelect'),'H2O');
  fillSelect(document.getElementById('propertySelect'),'H2O');
  fillSelect(document.getElementById('geometrySelect'),'H2O');
  fillSelect(document.getElementById('compareA'),'H2O');
  fillSelect(document.getElementById('compareB'),'NH3');
  initViewer();
  updateMolInfo('H2O');
  updateProperties('H2O');
  updateGeometry('H2O');
  comparison();
  renderQuiz();
  document.getElementById('moleculeSelect')?.addEventListener('change',e=>{if(e.target.value==='__add-molecule__'){e.target.value=current;document.getElementById('addMoleculeButton')?.click();return}renderMol(e.target.value);updateMolInfo(e.target.value);const propertySelect=document.getElementById('propertySelect');if(propertySelect){propertySelect.value=e.target.value;updateProperties(e.target.value)}});
  document.getElementById('resetView')?.addEventListener('click',()=>window.ChemVerseMolecularViewer?.reset());
  document.getElementById('propertySelect')?.addEventListener('change',e=>updateProperties(e.target.value));
  document.getElementById('geometrySelect')?.addEventListener('change',e=>updateGeometry(e.target.value));
  document.getElementById('compareA')?.addEventListener('change',comparison);
  document.getElementById('compareB')?.addEventListener('change',comparison);
  document.getElementById('viewProperties')?.addEventListener('click',()=>window.location.href='properties.html');
  document.querySelectorAll('[data-concept]').forEach(button=>button.addEventListener('click',()=>{
    const answer=document.getElementById('tutorAnswer');
    const text=conceptText[button.dataset.concept];
    if(!answer||!text)return;
    const mark=document.createElement('div');
    mark.className='answer-mark';
    mark.textContent='✧';
    const explanation=document.createElement('p');
    explanation.textContent=text;
    answer.replaceChildren(mark,explanation);
  }));
  document.getElementById('tutorChatForm')?.addEventListener('submit',submitTutorQuestion);
  document.getElementById('generateQuiz')?.addEventListener('click',generateAIQuiz);
  document.getElementById('quizNext')?.addEventListener('click',()=>{if(qIndex<quiz.length-1){qIndex++;renderQuiz()}else{document.getElementById('quizQuestion').textContent=`Quiz complete — ${score} / ${quiz.length}`;document.getElementById('quizOptions').replaceChildren();document.getElementById('quizFeedback').textContent=score===quiz.length?'Excellent! You got every question right.':'Nice effort! Restart to practice again.';document.getElementById('quizNext').disabled=true;document.getElementById('quizNext').textContent='Finished'}});
  document.getElementById('quizReset')?.addEventListener('click',()=>{qIndex=0;score=0;document.getElementById('quizNext').textContent='Next question →';renderQuiz()});
});
function parseMoleculeAtoms(molecule) {
  if (Array.isArray(molecule.atoms) && molecule.atoms.length) return molecule.atoms.map(atom => ({ element: atom.element, x: Number(atom.x), y: Number(atom.y), z: Number(atom.z) })).filter(atom => Number.isFinite(atom.x) && Number.isFinite(atom.y) && Number.isFinite(atom.z));
  const lines = String(molecule.xyz || '').trim().split(/\r?\n/);
  if (lines.length < 3) return [];
  const count = Number(lines[0]);
  if (!Number.isInteger(count)) return [];
  return lines.slice(2, 2 + count).map(line => {
    const [element, x, y, z] = line.trim().split(/\s+/);
    return { element, x: Number(x), y: Number(y), z: Number(z) };
  }).filter(atom => atom.element && Number.isFinite(atom.x) && Number.isFinite(atom.y) && Number.isFinite(atom.z));
}

function getGeometryBonds(molecule, atoms) {
  if (Array.isArray(molecule.bonds) && molecule.bonds.length) {
    return molecule.bonds.map(bond => ({ from: bond.from, to: bond.to })).filter(bond => atoms[bond.from] && atoms[bond.to]);
  }
  const radius = { H:.31, B:.84, C:.76, N:.71, O:.66, F:.57, Si:1.11, P:1.07, S:1.05, Cl:1.02, Br:1.20, I:1.39 };
  const bonds = [];
  for (let i = 0; i < atoms.length; i++) for (let j = i + 1; j < atoms.length; j++) {
    const distance = Math.hypot(atoms[i].x - atoms[j].x, atoms[i].y - atoms[j].y, atoms[i].z - atoms[j].z);
    const limit = (radius[atoms[i].element] || .77) + (radius[atoms[j].element] || .77) + .28;
    if (distance > .35 && distance <= limit) bonds.push({ from:i, to:j, distance });
  }
  return bonds;
}

function subtract(a, b) { return [a[0]-b[0], a[1]-b[1], a[2]-b[2]]; }
function dot(a, b) { return a[0]*b[0] + a[1]*b[1] + a[2]*b[2]; }
function cross(a, b) { return [a[1]*b[2]-a[2]*b[1], a[2]*b[0]-a[0]*b[2], a[0]*b[1]-a[1]*b[0]]; }
function norm(a) { const length = Math.hypot(...a); return length ? a.map(value => value/length) : [0,0,0]; }
function bondAngle(a, b, c) {
  const ab = norm(subtract(a, b));
  const cb = norm(subtract(c, b));
  const cosine = Math.max(-1, Math.min(1, dot(ab, cb)));
  return Math.acos(cosine) * 180 / Math.PI;
}
function dihedralAngle(p0, p1, p2, p3) {
  const b0 = subtract(p1, p0);
  const b1 = norm(subtract(p2, p1));
  const b2 = subtract(p3, p2);
  const v = subtract(b0, b1.map(value => value * dot(b0, b1)));
  const w = subtract(b2, b1.map(value => value * dot(b2, b1)));
  const vn = norm(v), wn = norm(w);
  const x = dot(vn, wn);
  const y = dot(cross(b1, vn), wn);
  return Math.atan2(y, x) * 180 / Math.PI;
}

function generateZMatrix(atoms, bonds) {
  if (!atoms.length) return [];
  const order = atoms.map((_, index) => index);
  const positionInOrder = new Map(order.map((atom, i) => [atom, i]));
  const priorConnections = (atom, beforeIndex) => bonds
    .filter(bond => bond.from === atom || bond.to === atom)
    .map(bond => bond.from === atom ? bond.to : bond.from)
    .filter(neighbor => positionInOrder.has(neighbor) && positionInOrder.get(neighbor) < beforeIndex);

  return order.map((atom, index) => {
    const preceding = order.slice(0, index).reverse();
    const point = [atoms[atom].x, atoms[atom].y, atoms[atom].z];
    if (index === 0) return { atom, ref1:null, ref2:null, ref3:null, distance:null, angle:null, dihedral:null };
    const r1 = priorConnections(atom,index)[0] ?? preceding[0];
    const r2 = priorConnections(r1,index).find(ref => ref !== r1 && ref !== atom)
      ?? preceding.find(ref => ref !== r1) ?? null;
    const r3 = [
      ...(r2 === null ? [] : priorConnections(r2,index)),
      ...priorConnections(r1,index),
      ...preceding
    ].find(ref => ref !== r1 && ref !== r2) ?? null;
    const p1 = [atoms[r1].x, atoms[r1].y, atoms[r1].z];
    const distance = Math.hypot(point[0]-p1[0], point[1]-p1[1], point[2]-p1[2]);
    let angle = null, dihedral = null;
    if (r2 !== null) {
      const p2 = [atoms[r2].x, atoms[r2].y, atoms[r2].z];
      angle = bondAngle(point, p1, p2);
      if (r3 !== null) {
        const p3 = [atoms[r3].x, atoms[r3].y, atoms[r3].z];
        dihedral = dihedralAngle(p3, p2, p1, point);
      }
    }
    return { atom, ref1:r1, ref2:r2, ref3:r3, distance, angle, dihedral };
  });
}

function renderShapeVisual(molecule) {
  const visual = document.getElementById('shapeVisual');
  if (!visual) return;

  const shape = String(molecule?.shape || molecule?.geometry || '').toLowerCase();
  const width = 125, height = 110;
  const bond = 'shape-bond';

  const atom = (x, y, element, radius = 9) => {
    const colors = { H:'#d9e4f5', C:'#59657a', N:'#6a83ef', O:'#ef7d97', F:'#55bca3', Cl:'#62c6a4', B:'#d6a46b', S:'#e4b84d', P:'#b58ae8' };
    return `<g class="shape-atom" transform="translate(${x} ${y})"><circle r="${radius}" fill="${colors[element]||'#8797b4'}"/><text text-anchor="middle" dominant-baseline="central">${escapeHTML(element)}</text></g>`;
  };

  let markup = '';

  if (molecule?.name === 'Water' || shape.includes('bent') || shape.includes('v-shaped')) {
    const ox = 62.5, oy = 42, hlx = 13.4, hly = 80, hrx = 111.6, hry = 80;
    markup =
      `<line x1="${ox}" y1="${oy}" x2="${hlx}" y2="${hly}" class="${bond}"/>` +
      `<line x1="${ox}" y1="${oy}" x2="${hrx}" y2="${hry}" class="${bond}"/>` +
      atom(ox, oy, 'O', 10) + atom(hlx, hly, 'H', 8) + atom(hrx, hry, 'H', 8);
  } else if (molecule?.name === 'Benzene') {
    const cx = 62.5, cy = 55, radius = 34;
    const points = Array.from({ length: 6 }, (_, i) => {
      const angle = (-90 + i * 60) * Math.PI / 180;
      return { x: cx + radius * Math.cos(angle), y: cy + radius * Math.sin(angle) };
    });
    markup = points.map((point, i) => {
      const next = points[(i + 1) % points.length];
      return `<line x1="${point.x.toFixed(1)}" y1="${point.y.toFixed(1)}" x2="${next.x.toFixed(1)}" y2="${next.y.toFixed(1)}" class="${bond}"/>`;
    }).join('') +
      points.map((point) => atom(point.x, point.y, 'C', 8)).join('') +
      `<circle cx="62.5" cy="55" r="20" fill="none" stroke="#7184a8" stroke-width="1.5" stroke-dasharray="3 3"/>`;
  } else if (molecule?.name === 'Ethene') {
    markup =
      `<line x1="42" y1="55" x2="83" y2="55" class="${bond}"/>` +
      `<line x1="42" y1="55" x2="18" y2="31" class="${bond}"/>` +
      `<line x1="42" y1="55" x2="18" y2="79" class="${bond}"/>` +
      `<line x1="83" y1="55" x2="107" y2="31" class="${bond}"/>` +
      `<line x1="83" y1="55" x2="107" y2="79" class="${bond}"/>` +
      atom(42,55,'C',10) + atom(83,55,'C',10) +
      atom(18,31,'H',8) + atom(18,79,'H',8) + atom(107,31,'H',8) + atom(107,79,'H',8);
  } else if (shape.includes('linear')) {
    markup = `<line x1="30" y1="55" x2="95" y2="55" class="${bond}"/>` + atom(30,55,'O',9) + atom(62.5,55,'C',10) + atom(95,55,'O',9);
  } else if (shape.includes('trigonal planar') || shape.includes('planar')) {
    markup =
      `<line x1="62.5" y1="55" x2="62.5" y2="18" class="${bond}"/>` +
      `<line x1="62.5" y1="55" x2="29" y2="82" class="${bond}"/>` +
      `<line x1="62.5" y1="55" x2="96" y2="82" class="${bond}"/>` +
      atom(62.5,55,'B',10) + atom(62.5,18,'F',8) + atom(29,82,'F',8) + atom(96,82,'F',8);
  } else if (shape.includes('pyramidal')) {
    markup =
      `<line x1="62.5" y1="48" x2="62.5" y2="18" class="${bond}"/>` +
      `<line x1="62.5" y1="48" x2="32" y2="87" class="${bond}"/>` +
      `<line x1="62.5" y1="48" x2="93" y2="87" class="${bond}"/>` +
      `<line x1="62.5" y1="48" x2="62.5" y2="82" class="${bond}"/>` +
      atom(62.5,48,'N',10) + atom(62.5,18,'H',8) + atom(32,87,'H',8) + atom(93,87,'H',8) + atom(62.5,82,'H',8);
  } else if (shape.includes('tetrahedral')) {
    markup =
      `<line x1="62.5" y1="55" x2="62.5" y2="18" class="${bond}"/>` +
      `<line x1="62.5" y1="55" x2="27" y2="78" class="${bond}"/>` +
      `<line x1="62.5" y1="55" x2="98" y2="78" class="${bond}"/>` +
      `<line x1="62.5" y1="55" x2="62.5" y2="95" class="${bond}"/>` +
      atom(62.5,55,'C',10) + atom(62.5,18,'H',8) + atom(27,78,'H',8) + atom(98,78,'H',8) + atom(62.5,95,'H',8);
  } else {
    const atoms = parseMoleculeAtoms(molecule);
    const bonds = getGeometryBonds(molecule, atoms);
    if (!atoms.length) { visual.innerHTML='<div class="shape-center">A</div>'; return; }
    const mins=[Math.min(...atoms.map(a=>a.x)),Math.min(...atoms.map(a=>a.y)),Math.min(...atoms.map(a=>a.z))];
    const maxs=[Math.max(...atoms.map(a=>a.x)),Math.max(...atoms.map(a=>a.y)),Math.max(...atoms.map(a=>a.z))];
    const range=Math.max(...[0,1,2].map(i=>maxs[i]-mins[i]),1);
    const scale=Math.min(width*.38,height*.38)/range;
    const projected=atoms.map(a=>({
      x:62.5+(a.x-(mins[0]+maxs[0])/2)*scale,
      y:55+(a.y-(mins[1]+maxs[1])/2)*scale,
      z:a.z
    })).slice(0,12);
    markup=bonds.map(({from,to})=>`<line x1="${projected[from]?.x||62.5}" y1="${projected[from]?.y||55}" x2="${projected[to]?.x||62.5}" y2="${projected[to]?.y||55}" class="${bond}"/>`).join('')+
      projected.map((p,i)=>atom(p.x,p.y,atoms[i]?.element||'C',atoms[i]?.element==='H'?8:9)).join('');
  }

  visual.innerHTML=`<svg viewBox="0 0 ${width} ${height}" aria-label="${escapeHTML(molecule?.name || 'Molecule')} VSEPR geometry">${markup}</svg>`;
}
function renderZMatrix(molecule) {
  const title=document.getElementById('zMatrixTitle');
  const rows=document.getElementById('zMatrixRows');
  const variablesElement=document.getElementById('zMatrixVariables');
  const legend=document.getElementById('zMatrixLegend');
  if (!title || !rows) return;
  const atoms=parseMoleculeAtoms(molecule);
  const bonds=getGeometryBonds(molecule, atoms);
  title.textContent=`${molecule.name}: Z-matrix`;
  if (legend) legend.innerHTML='<span><b>R</b> = bond distance</span><span><b>A</b> = bond angle</span><span><b>D</b> = dihedral</span>';
  if (!atoms.length) { rows.textContent='Coordinates unavailable'; if (variablesElement) variablesElement.textContent=''; return; }
  const matrix=generateZMatrix(atoms,bonds);
  const atomNumbers=new Map(matrix.map((row,index)=>[row.atom,index+1]));
  const variables=[];
  const formatValue=(value,precision)=>Number(value.toFixed(precision)).toString();
  rows.textContent=matrix.map((row,index)=>{
    const columns=[atoms[row.atom].element];
    if(index===0)return columns.join('   ');
    const distanceName=`R${index}`;
    columns.push(String(atomNumbers.get(row.ref1)),distanceName);
    variables.push(`${distanceName} = ${formatValue(row.distance,3)} Å`);
    if(row.ref2!==null){
      const angleName=`A${index-1}`;
      columns.push(String(atomNumbers.get(row.ref2)),angleName);
      variables.push(`${angleName} = ${formatValue(row.angle,1)}°`);
    }
    if(row.ref3!==null){
      const dihedralName=`D${index-2}`;
      columns.push(String(atomNumbers.get(row.ref3)),dihedralName);
      variables.push(`${dihedralName} = ${formatValue(row.dihedral,1)}°`);
    }
    return columns.join('   ');
  }).join('\n');
  if(variablesElement)variablesElement.textContent=variables.join('\n')||'None';
}

const TutorBackend = window.location.port === '5000' ? '' : 'http://127.0.0.1:5000';
const RDKitBackend = `${window.location.protocol === 'file:' ? 'http://127.0.0.1:5000' : ''}`;

function initRdkitOptimization() {
  const button = document.getElementById('runRdkitOptimization');
  const status = document.getElementById('rdkitStatus');
  const results = document.getElementById('rdkitResults');
  if (!button || !status || !results) return;

  fetch(`${RDKitBackend}/api/health`).then(response => response.ok ? response.json() : Promise.reject(new Error('backend unavailable')))
    .then(info => { status.classList.remove('rdkit-success'); status.innerHTML = `<strong>RDKit status:</strong> ${escapeHTML(info.backend)} ${escapeHTML(info.capabilities.join(' / '))} backend is available.`; })
    .catch(() => { status.classList.remove('rdkit-success'); status.innerHTML = '<strong>RDKit status:</strong> Local backend unavailable. Run <code>python server.py</code> to enable calculations.'; });

  button.addEventListener('click', async () => {
    const molecule = molecules[current];
    if (!molecule?.xyz) { status.innerHTML = '<strong>RDKit status:</strong> No XYZ coordinates are available.'; return; }
    button.disabled = true;
    status.classList.remove('rdkit-success');
    status.innerHTML = '<strong>RDKit status:</strong> Running molecular mechanics optimization…';
    results.hidden = true;
    try {
      const response = await fetch(`${RDKitBackend}/api/rdkit/optimize`, {
        method: 'POST', cache: 'no-store', headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
        body: JSON.stringify({ xyz: molecule.xyz, method: document.getElementById('rdkitMethod')?.value || 'MMFF94', maxIterations: 500 })
      });
      const raw = await response.text();
      let data;
      try { data = JSON.parse(raw); } catch (parseError) {
        throw new Error(`RDKit endpoint returned invalid JSON (${response.status}). Restart the local server and reload the page.`);
      }
      if (!response.ok) throw new Error(data.error || 'Optimization failed');
      status.innerHTML = `<strong>RDKit status:</strong> ${escapeHTML(data.method)} optimization complete.`;
      status.classList.add('rdkit-success');
      results.hidden = false;
      results.innerHTML = `<div class="data-row"><span>Backend / method</span><strong>${escapeHTML(data.backend)} · ${escapeHTML(data.method)}</strong></div>
        <div class="data-row"><span>Convergence</span><strong>${data.converged ? 'Converged' : 'Maximum iterations reached'}</strong></div>
        <div class="data-row"><span>Initial energy</span><strong>${data.initialEnergyKcalMol.toFixed(3)} kcal/mol</strong></div>
        <div class="data-row"><span>Final energy</span><strong>${data.finalEnergyKcalMol.toFixed(3)} kcal/mol</strong></div>
        <div class="data-row"><span>Energy change</span><strong>${data.energyChangeKcalMol.toFixed(3)} kcal/mol</strong></div>`;
    } catch (error) {
      status.classList.remove('rdkit-success');
      status.innerHTML = `<strong>RDKit status:</strong> ${escapeHTML(error.message)}`;
      results.hidden = true;
    } finally {
      button.disabled = false;
    }
  });
}

document.addEventListener('DOMContentLoaded', initRdkitOptimization);
