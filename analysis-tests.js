const analysisFixtures = [
  { name: 'H2O', xyz: '3\nwater\nO 0 0 0\nH .957 0 0\nH -.240 .927 0', shape: 'Bent', electronGeometry: 'Tetrahedral', polarity: 'Polar', hybrid: 'sp³' },
  { name: 'NH3', xyz: '4\nammonia\nN 0 0 .1\nH 0 .94 -.27\nH .814 -.47 -.27\nH -.814 -.47 -.27', shape: 'Trigonal pyramidal', polarity: 'Polar', hybrid: 'sp³' },
  { name: 'CH4', xyz: '5\nmethane\nC 0 0 0\nH .629 .629 .629\nH -.629 -.629 .629\nH -.629 .629 -.629\nH .629 -.629 -.629', shape: 'Tetrahedral', polarity: 'Non-polar', hybrid: 'sp³' },
  { name: 'CO2', xyz: '3\ncarbon dioxide\nO -1.16 0 0\nC 0 0 0\nO 1.16 0 0', shape: 'Linear', polarity: 'Non-polar', hybrid: 'sp' },
  { name: 'H2O2', xyz: '4\nhydrogen peroxide\nO 0 0 0\nO 1.45 0 0\nH -.080 .957 0\nH 1.530 -.300 .900', shape: 'Bent', polarity: 'Polar', hybrid: 'sp³', angle: '94.8° (ideal ~104.5°)' },
  { name: 'BF3', xyz: '4\nboron trifluoride\nB 0 0 0\nF 1.3 0 0\nF -.65 1.126 0\nF -.65 -1.126 0', shape: 'Trigonal planar', polarity: 'Non-polar', hybrid: 'sp²' },
  { name: 'HCl', xyz: '2\nhydrogen chloride\nH 0 0 0\nCl 1.27 0 0', shape: 'Linear', polarity: 'Polar', hybrid: 'N/A', angle: 'N/A (diatomic)' },
  { name: 'ethene', xyz: '6\nethene\nC -.67 0 0\nC .67 0 0\nH -1.23 .93 0\nH -1.23 -.93 0\nH 1.23 .93 0\nH 1.23 -.93 0', shape: 'Trigonal planar', polarity: 'Non-polar', hybrid: 'sp²' },
  { name: 'ethyne', xyz: '4\nethyne\nC -.6 0 0\nC .6 0 0\nH -1.66 0 0\nH 1.66 0 0', shape: 'Linear', polarity: 'Non-polar', hybrid: 'sp' },
  { name: 'benzene', xyz: '12\nbenzene\nC 1.4 0 0\nC .7 1.212 0\nC -.7 1.212 0\nC -1.4 0 0\nC -.7 -1.212 0\nC .7 -1.212 0\nH 2.48 0 0\nH 1.24 2.147 0\nH -1.24 2.147 0\nH -2.48 0 0\nH -1.24 -2.147 0\nH 1.24 -2.147 0', shape: 'Planar hexagonal', polarity: 'Non-polar', hybrid: 'sp²' },
  { name: 'ethanol', xyz: '9\nethanol\nC 0 0 0\nC 1.52 0 0\nO 2.15 1.25 0\nH -.36 -.51 .89\nH -.36 -.51 -.89\nH -.36 1.02 0\nH 1.88 -.51 .89\nH 1.88 -.51 -.89\nH 2.15 1.25 .96', shape: 'Tetrahedral', polarity: 'Polar', hybrid: 'sp³' }
];

const testResults = analysisFixtures.map(fixture => {
  const result = analyzeMolecule({ name: fixture.name, xyz: fixture.xyz });
  const checks = [
    ['shape', result.shape === fixture.shape, result.shape, fixture.shape],
    ...(fixture.electronGeometry ? [['electron geometry', result.electronGeometry === fixture.electronGeometry, result.electronGeometry, fixture.electronGeometry]] : []),
    ['polarity', result.polarity === fixture.polarity, result.polarity, fixture.polarity],
    ['hybridization', result.hybridization === fixture.hybrid, result.hybridization, fixture.hybrid],
    ...(fixture.angle ? [['angle', result.bondAngle === fixture.angle, result.bondAngle, fixture.angle]] : []),
    ['finite dipole', Number.isFinite(result.dipole), result.dipole, 'finite number'],
    ['no blank analysis fields', [result.electronGeometry, result.shape, result.hybridization, result.bondAngle, result.polarity].every(value => typeof value === 'string' && value.trim() && value !== 'undefined'), 'valid strings', 'valid strings']
  ];
  return { molecule: fixture.name, passed: checks.every(check => check[1]), checks };
});

const output = document.getElementById('testResults');
const passed = testResults.filter(test => test.passed).length;
output.textContent = `${passed}/${testResults.length} molecules passed\n\n` + testResults.map(test =>
  `${test.passed ? 'PASS' : 'FAIL'} ${test.molecule}\n${test.checks.filter(check => !check[1]).map(check => `  ${check[0]}: got ${check[2]}, expected ${check[3]}`).join('\n')}`
).join('\n');
output.className = passed === testResults.length ? 'pass' : 'fail';
