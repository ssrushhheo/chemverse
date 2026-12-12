/* Self-contained, dependency-free 3D ball-and-stick molecular viewer. */
(() => {
  /** @typedef {string} Element */
  /** @typedef {{element: Element, x: number, y: number, z: number}} Atom */
  /** @typedef {{from: number, to: number, order: 1|2|3}} Bond */

  const elements = {
    H: { color: '#74a4dc', edge: '#1d4f8d', text: '#ffffff', radius: 0.62 },
    C: { color: '#3f454c', edge: '#171b20', text: '#ffffff', radius: 0.92 },
    N: { color: '#3050f8', edge: '#192fa8', text: '#ffffff', radius: 0.95 },
    O: { color: '#ed1c24', edge: '#8e090e', text: '#ffffff', radius: 1.06 },
    F: { color: '#55bd6b', edge: '#247a3a', text: '#ffffff', radius: 0.9 },
    B: { color: '#efaa42', edge: '#9a5d19', text: '#ffffff', radius: 0.9 },
    Cl: { color: '#55bd6b', edge: '#247a3a', text: '#ffffff', radius: 1 }
  };
  const covalentRadii = { H: 0.31, C: 0.76, N: 0.71, O: 0.66, F: 0.57, B: 0.84, Cl: 1.02 };
  const validElements = new Set('H He Li Be B C N O F Ne Na Mg Al Si P S Cl Ar K Ca Sc Ti V Cr Mn Fe Co Ni Cu Zn Ga Ge As Se Br Kr Rb Sr Y Zr Nb Mo Tc Ru Rh Pd Ag Cd In Sn Sb Te I Xe Cs Ba La Ce Pr Nd Pm Sm Eu Gd Tb Dy Ho Er Tm Yb Lu Hf Ta W Re Os Ir Pt Au Hg Tl Pb Bi Po At Rn Fr Ra Ac Th Pa U Np Pu Am Cm Bk Cf Es Fm Md No Lr Rf Db Sg Bh Hs Mt Ds Rg Cn Nh Fl Mc Lv Ts Og'.split(' '));
  let canvas;
  let context;
  let container;
  let atoms = [];
  let bonds = [];
  let rotationX = 0;
  let rotationY = 0;
  let zoomFactor = 1;
  let width = 0;
  let height = 0;
  let dragging = false;
  let previousPointer;
  let showLabels = true;
  let currentData = {};

  /** Parse and validate the XYZ records into typed atoms. */
  function parseXYZ(xyz) {
    /** @type {Atom[]} */
    const parsed = xyz.split(/\r?\n/).slice(2).filter(Boolean).map(line => {
      const [element, x, y, z] = line.trim().split(/\s+/);
      if (!validElements.has(element) || ![x, y, z].every(value => Number.isFinite(Number(value)))) {
        throw new Error(`Invalid XYZ atom record: ${line}`);
      }
      return { element: /** @type {Element} */ (element), x: Number(x), y: Number(y), z: Number(z) };
    });
    if (!parsed.length) throw new Error('The molecule has no atom records.');
    const center = parsed.reduce((sum, atom) => ({
      x: sum.x + atom.x / parsed.length,
      y: sum.y + atom.y / parsed.length,
      z: sum.z + atom.z / parsed.length
    }), { x: 0, y: 0, z: 0 });
    return parsed.map(atom => ({ ...atom, x: atom.x - center.x, y: atom.y - center.y, z: atom.z - center.z }));
  }

  /** Infer connectivity from covalent radii; preserve explicit XYZ geometry. */
  function inferBonds(modelAtoms) {
    /** @type {Bond[]} */
    const result = [];
    for (let from = 0; from < modelAtoms.length; from++) {
      for (let to = from + 1; to < modelAtoms.length; to++) {
        const a = modelAtoms[from];
        const b = modelAtoms[to];
        const distance = Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z);
        const threshold = (covalentRadii[a.element] || 0.75) + (covalentRadii[b.element] || 0.75) + 0.18;
        if (distance > 0.35 && distance <= threshold) result.push({ from, to, order: 1 });
      }
    }
    return result;
  }

  function resize() {
    if (!canvas || !context || !container) return;
    const rect = container.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = Math.max(1, rect.width);
    height = Math.max(1, rect.height);
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    context.setTransform(dpr, 0, 0, dpr, 0, 0);
    draw();
  }

  function rotate(atom) {
    const cosX = Math.cos(rotationX);
    const sinX = Math.sin(rotationX);
    const cosY = Math.cos(rotationY);
    const sinY = Math.sin(rotationY);
    const y = atom.y * cosX - atom.z * sinX;
    const z = atom.y * sinX + atom.z * cosX;
    return { x: atom.x * cosY + z * sinY, y, z: -atom.x * sinY + z * cosY };
  }

  function draw() {
    if (!context || !width || !height) return;
    context.clearRect(0, 0, width, height);
    if (!atoms.length) return;

    const rotated = atoms.map(rotate);
    const modelExtent = Math.max(0.8, ...rotated.map(atom => Math.hypot(atom.x, atom.y, atom.z) + 0.45));
    const scale = Math.min(width, height) * 0.39 / modelExtent * zoomFactor;
    const points = rotated.map((atom, index) => {
      const source = atoms[index];
      return {
        x: width / 2 + atom.x * scale,
        y: height / 2 - atom.y * scale,
        z: atom.z,
        element: source.element,
        index,
        radius: Math.max(5, scale * 0.24 * (elements[source.element]?.radius || 0.9))
      };
    });

    // Draw bonds first, shorten them so their rounded ends meet sphere surfaces.
    bonds.slice().sort((a, b) => {
      const depthA = (points[a.from].z + points[a.to].z) / 2;
      const depthB = (points[b.from].z + points[b.to].z) / 2;
      return depthA - depthB;
    }).forEach(bond => {
      const a = points[bond.from];
      const b = points[bond.to];
      const dx = b.x - a.x;
      const dy = b.y - a.y;
      const distance = Math.hypot(dx, dy) || 1;
      const ux = dx / distance;
      const uy = dy / distance;
      const startInset = Math.min(a.radius * 0.72, distance * 0.28);
      const endInset = Math.min(b.radius * 0.72, distance * 0.28);
      const bondRadius = Math.max(4, Math.min(10, scale * 0.095));
      context.beginPath();
      context.moveTo(a.x + ux * startInset, a.y + uy * startInset);
      context.lineTo(b.x - ux * endInset, b.y - uy * endInset);
      context.strokeStyle = '#8e9bb0';
      context.lineWidth = bondRadius;
      context.lineCap = 'round';
      context.shadowColor = '#00000088';
      context.shadowBlur = 7;
      context.shadowOffsetY = 3;
      context.stroke();
      context.shadowBlur = 0;
      context.shadowOffsetY = 0;

      // Narrow highlight along the tube gives the rounded bond a glossy cylinder look.
      const highlightX = -uy * 1.4;
      const highlightY = ux * 1.4;
      context.beginPath();
      context.moveTo(a.x + ux * startInset + highlightX, a.y + uy * startInset + highlightY);
      context.lineTo(b.x - ux * endInset + highlightX, b.y - uy * endInset + highlightY);
      context.strokeStyle = '#ffffffbb';
      context.lineWidth = Math.max(1, Math.min(2.5, scale * 0.018));
      context.lineCap = 'round';
      context.stroke();
    });

    points.slice().sort((a, b) => a.z - b.z).forEach(point => {
      const appearance = elements[point.element] || elements.C;
      const { x, y, radius } = point;
      const sphere = context.createRadialGradient(
        x - radius * 0.36, y - radius * 0.4, radius * 0.025,
        x, y, radius
      );
      sphere.addColorStop(0, '#ffffff');
      sphere.addColorStop(point.element === 'H' ? 0.18 : 0.1, point.element === 'H' ? '#b9d7f5' : lighten(appearance.color, 0.72));
      sphere.addColorStop(0.38, point.element === 'H' ? '#74a4dc' : lighten(appearance.color, 0.22));
      sphere.addColorStop(0.62, appearance.color);
      sphere.addColorStop(0.86, appearance.edge);
      sphere.addColorStop(1, point.element === 'H' ? '#1d4f8d' : '#340005');
      context.beginPath();
      context.arc(x, y, radius, 0, Math.PI * 2);
      context.fillStyle = sphere;
      context.shadowColor = '#000000bb';
      context.shadowBlur = 9;
      context.shadowOffsetY = 4;
      context.fill();
      context.shadowBlur = 0;
      context.shadowOffsetY = 0;
      context.strokeStyle = point.element === 'O' ? '#ff6a70' : '#86b8ed';
      context.shadowColor = point.element === 'O' ? '#ff3038' : '#6da7ee';
      context.shadowBlur = 7;
      context.lineWidth = 1.25;
      context.stroke();
      context.shadowBlur = 0;

      // A soft off-center specular glint creates the polished ball-and-stick finish.
      const glintX = x - radius * 0.36;
      const glintY = y - radius * 0.4;
      const glint = context.createRadialGradient(glintX, glintY, 0, glintX, glintY, radius * 0.24);
      glint.addColorStop(0, '#ffffffdd');
      glint.addColorStop(0.38, '#ffffff88');
      glint.addColorStop(1, '#ffffff00');
      context.beginPath();
      context.arc(glintX, glintY, radius * 0.24, 0, Math.PI * 2);
      context.fillStyle = glint;
      context.fill();

      if (showLabels) {
        const elementCount = atoms.slice(0, point.index + 1).filter(atom => atom.element === point.element).length;
        const label = validElements.has(point.element) ? `${point.element}${elementCount}` : '?';
        context.font = `600 ${Math.max(9, Math.min(12, radius * 0.48))}px "DM Sans", sans-serif`;
        context.textAlign = 'center';
        context.textBaseline = 'middle';
        context.lineWidth = 2.5;
        context.strokeStyle = appearance.edge;
        context.strokeText(label, x, y);
        context.fillStyle = '#ffffff';
        context.fillText(label, x, y);
      }
    });
  }

  function lighten(hex, amount) {
    const channels = hex.match(/[\da-f]{2}/gi).map(value => parseInt(value, 16));
    return `rgb(${channels.map(channel => Math.round(channel + (255 - channel) * amount)).join(',')})`;
  }

  function render(key, moleculeData = currentData) {
    const molecule = moleculeData[key];
    if (!molecule?.xyz) return;
    try {
      atoms = parseXYZ(molecule.xyz);
      bonds = inferBonds(atoms);
      draw();
    } catch (error) {
      console.error('Molecular model error:', error);
      if (container) container.innerHTML = '<div class="viewer-fallback">This molecule contains invalid atom data, so its model could not be drawn.</div>';
    }
  }

  function init(key, moleculeData) {
    container = document.getElementById('viewer3d');
    if (!container) return;
    currentData = moleculeData || {};
    container.innerHTML = '';
    canvas = document.createElement('canvas');
    canvas.setAttribute('role', 'img');
    canvas.setAttribute('aria-label', 'Interactive 3D ball-and-stick model. Drag to rotate and scroll to zoom.');
    container.appendChild(canvas);
    context = canvas.getContext('2d');
    if (!context) {
      container.innerHTML = '<div class="viewer-fallback">Your browser could not create the molecular canvas. Try a modern browser.</div>';
      return;
    }

    canvas.addEventListener('pointerdown', event => {
      dragging = true;
      previousPointer = { x: event.clientX, y: event.clientY };
      canvas.setPointerCapture(event.pointerId);
      canvas.classList.add('is-dragging');
    });
    canvas.addEventListener('pointermove', event => {
      if (!dragging || !previousPointer) return;
      rotationY += (event.clientX - previousPointer.x) * 0.01;
      rotationX = Math.max(-Math.PI / 2, Math.min(Math.PI / 2, rotationX + (event.clientY - previousPointer.y) * 0.01));
      previousPointer = { x: event.clientX, y: event.clientY };
      draw();
    });
    const stopDragging = () => {
      dragging = false;
      previousPointer = null;
      canvas.classList.remove('is-dragging');
    };
    canvas.addEventListener('pointerup', stopDragging);
    canvas.addEventListener('pointercancel', stopDragging);
    canvas.addEventListener('wheel', event => {
      event.preventDefault();
      zoomFactor = Math.max(0.55, Math.min(2.4, zoomFactor * (event.deltaY < 0 ? 1.1 : 0.9)));
      draw();
    }, { passive: false });
    if ('ResizeObserver' in window) new ResizeObserver(resize).observe(container);
    window.addEventListener('resize', resize);

    const labelToggle = document.getElementById('toggleAtomLabels');
    if (labelToggle) {
      labelToggle.setAttribute('aria-pressed', String(showLabels));
      labelToggle.textContent = showLabels ? 'Hide labels' : 'Show labels';
      labelToggle.addEventListener('click', () => {
        showLabels = !showLabels;
        labelToggle.setAttribute('aria-pressed', String(showLabels));
        labelToggle.textContent = showLabels ? 'Hide labels' : 'Show labels';
        draw();
      });
    }
    resize();
    render(key, currentData);
  }

  function reset() {
    rotationX = 0;
    rotationY = 0;
    zoomFactor = 1;
    draw();
  }

  window.ChemVerseMolecularViewer = {
    init,
    render,
    reset,
    zoom(factor) {
      zoomFactor = Math.max(0.55, Math.min(2.4, zoomFactor * factor));
      draw();
    }
  };
})();

