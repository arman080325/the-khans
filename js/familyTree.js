/* ============================================
   THE KHANS' — FAMILY TREE
   SVG-based, animated, interactive
   3 generations: Grandparents → Parents → Children
   ============================================ */

const FamilyTree = (function () {

  /* ── Config ── */
  const CFG = {
    nodeRadius:      42,
    nodeGap:         130,   /* horizontal gap between siblings */
    genGap:          160,   /* vertical gap between generations */
    svgPadding:      60,
    colors: {
      nodeBg:        '#1B4332',
      nodeStroke:    '#C9973A',
      nodeStrokeW:   2.5,
      nodeHoverBg:   '#2D6A4F',
      line:          '#C9973A',
      lineOpacity:   0.35,
      spouseLine:    '#C9973A',
      textName:      '#E8D08A',
      textRelation:  '#C9973A',
      initials:      '#C9973A',
    }
  };

  let svgEl = null;
  let members = [];
  let popup = null;
  let activeNode = null;

  /* ── Init ── */
  function init(containerId, data) {
    members = data.family;
    const container = document.getElementById(containerId);
    if (!container) return;

    popup = document.getElementById('tree-popup');
    _render(container);
    _bindControls();
  }

  /* ── Compute layout positions ── */
  function _computePositions() {
    const byGen = { 1: [], 2: [], 3: [] };

    members.forEach(m => {
      if (byGen[m.generation]) byGen[m.generation].push(m);
    });

    /* Position each generation centered */
    const positions = {};

    [1, 2, 3].forEach(gen => {
      const group = byGen[gen];

      /* For gen 1 — pair spouses together */
      /* For gen 2 — center under gen 1 parents */
      /* For gen 3 — spread under parents */

      const totalWidth = (group.length - 1) * CFG.nodeGap;
      const startX     = -totalWidth / 2;
      const y          = (gen - 1) * CFG.genGap + CFG.svgPadding;

      group.forEach((m, i) => {
        positions[m.id] = {
          x: startX + i * CFG.nodeGap,
          y: y
        };
      });
    });

    /* Align gen 2 couple under gen 1 midpoint */
    const gen1 = byGen[1];
    if (gen1.length === 2 && positions[gen1[0].id] && positions[gen1[1].id]) {
      const midX = (positions[gen1[0].id].x + positions[gen1[1].id].x) / 2;
      const gen2 = byGen[2];
      const gen2Width = (gen2.length - 1) * CFG.nodeGap;
      gen2.forEach((m, i) => {
        positions[m.id] = {
          x: midX - gen2Width / 2 + i * CFG.nodeGap,
          y: CFG.genGap + CFG.svgPadding
        };
      });
    }

    /* Align gen 3 children under their parents midpoint */
    const gen2 = byGen[2];
    const coupleMale   = gen2.find(m => m.gender === 'male');
    const coupleFemale = gen2.find(m => m.gender === 'female');

    if (coupleMale && coupleFemale) {
      const pMidX =
        (positions[coupleMale.id].x + positions[coupleFemale.id].x) / 2;
      const gen3   = byGen[3];
      const g3w    = (gen3.length - 1) * CFG.nodeGap;
      gen3.forEach((m, i) => {
        positions[m.id] = {
          x: pMidX - g3w / 2 + i * CFG.nodeGap,
          y: CFG.genGap * 2 + CFG.svgPadding
        };
      });
    }

    return positions;
  }

  /* ── Render SVG ── */
  function _render(container) {
    const positions   = _computePositions();
    const allX        = Object.values(positions).map(p => p.x);
    const allY        = Object.values(positions).map(p => p.y);
    const minX        = Math.min(...allX) - CFG.nodeRadius - CFG.svgPadding;
    const maxX        = Math.max(...allX) + CFG.nodeRadius + CFG.svgPadding;
    const minY        = Math.min(...allY) - CFG.nodeRadius - 20;
    const maxY        = Math.max(...allY) + CFG.nodeRadius + 60;
    const svgW        = maxX - minX;
    const svgH        = maxY - minY;
    const offsetX     = -minX;
    const offsetY     = -minY;

    const NS = 'http://www.w3.org/2000/svg';
    svgEl = document.createElementNS(NS, 'svg');
    svgEl.setAttribute('viewBox', `0 0 ${svgW} ${svgH}`);
    svgEl.setAttribute('width', svgW);
    svgEl.setAttribute('height', svgH);
    svgEl.style.overflow = 'visible';

    const defs = document.createElementNS(NS, 'defs');

    /* Gold glow filter */
    const filter = document.createElementNS(NS, 'filter');
    filter.setAttribute('id', 'gold-glow');
    filter.setAttribute('x', '-30%');
    filter.setAttribute('y', '-30%');
    filter.setAttribute('width', '160%');
    filter.setAttribute('height', '160%');

    const feGaussianBlur = document.createElementNS(NS, 'feGaussianBlur');
    feGaussianBlur.setAttribute('stdDeviation', '3');
    feGaussianBlur.setAttribute('result', 'coloredBlur');

    const feMerge = document.createElementNS(NS, 'feMerge');
    const feMergeNode1 = document.createElementNS(NS, 'feMergeNode');
    feMergeNode1.setAttribute('in', 'coloredBlur');
    const feMergeNode2 = document.createElementNS(NS, 'feMergeNode');
    feMergeNode2.setAttribute('in', 'SourceGraphic');
    feMerge.appendChild(feMergeNode1);
    feMerge.appendChild(feMergeNode2);
    filter.appendChild(feGaussianBlur);
    filter.appendChild(feMerge);
    defs.appendChild(filter);

    /* Clip paths for circular photos */
    members.forEach(m => {
      const cp = document.createElementNS(NS, 'clipPath');
      cp.setAttribute('id', `clip-${m.id}`);
      const circle = document.createElementNS(NS, 'circle');
      const pos = positions[m.id];
      circle.setAttribute('cx', pos.x + offsetX);
      circle.setAttribute('cy', pos.y + offsetY);
      circle.setAttribute('r', CFG.nodeRadius - 3);
      cp.appendChild(circle);
      defs.appendChild(cp);
    });

    svgEl.appendChild(defs);

    /* ── Draw connecting lines ── */
    const linesGroup = document.createElementNS(NS, 'g');
    linesGroup.setAttribute('class', 'tree-lines');

    /* Spouse line — gen 1 */
    const gen1 = members.filter(m => m.generation === 1);
    if (gen1.length === 2) {
      const p1 = positions[gen1[0].id];
      const p2 = positions[gen1[1].id];
      _drawSpouseLine(linesGroup, NS,
        p1.x + offsetX, p1.y + offsetY,
        p2.x + offsetX, p2.y + offsetY);
    }

    /* Spouse line — gen 2 */
    const gen2 = members.filter(m => m.generation === 2);
    const g2m = gen2.find(m => m.gender === 'male');
    const g2f = gen2.find(m => m.gender === 'female');
    if (g2m && g2f) {
      const p1 = positions[g2m.id];
      const p2 = positions[g2f.id];
      _drawSpouseLine(linesGroup, NS,
        p1.x + offsetX, p1.y + offsetY,
        p2.x + offsetX, p2.y + offsetY);
    }

    /* Parent → child lines */
    members.forEach((m, idx) => {
      if (!m.parentIds || m.parentIds.length === 0) return;

      const childPos = positions[m.id];

      /* Find the midpoint of parents */
      const parentPositions = m.parentIds
        .map(pid => positions[pid])
        .filter(Boolean);

      if (parentPositions.length === 0) return;

      const parentMidX =
        parentPositions.reduce((sum, p) => sum + p.x, 0) /
        parentPositions.length;
      const parentMidY = parentPositions[0].y;

      /* Curved bezier line */
      const x1 = parentMidX + offsetX;
      const y1 = parentMidY + offsetY + CFG.nodeRadius;
      const x2 = childPos.x + offsetX;
      const y2 = childPos.y + offsetY - CFG.nodeRadius;
      const cy = (y1 + y2) / 2;

      const path = document.createElementNS(NS, 'path');
      path.setAttribute('d', `M ${x1} ${y1} C ${x1} ${cy}, ${x2} ${cy}, ${x2} ${y2}`);
      path.setAttribute('fill', 'none');
      path.setAttribute('stroke', CFG.colors.line);
      path.setAttribute('stroke-width', '1.5');
      path.setAttribute('stroke-opacity', CFG.colors.lineOpacity);
      path.setAttribute('stroke-dasharray', '4 3');

      /* Animate line drawing */
      const length = 200;
      path.style.strokeDasharray  = length;
      path.style.strokeDashoffset = length;
      path.style.animation =
        `treeLine 0.8s ease ${0.3 + idx * 0.12}s forwards`;

      linesGroup.appendChild(path);
    });

    svgEl.appendChild(linesGroup);

    /* ── Draw generation labels ── */
    const genLabels = [
      { gen: 1, label: 'Grandparents' },
      { gen: 2, label: 'Parents' },
      { gen: 3, label: 'Children' }
    ];

    genLabels.forEach(({ gen, label }) => {
      const genMembers = members.filter(m => m.generation === gen);
      if (!genMembers.length) return;
      const firstPos = positions[genMembers[0].id];

      const text = document.createElementNS(NS, 'text');
      text.setAttribute('x', minX + offsetX + 8);
      text.setAttribute('y', firstPos.y + offsetY + 4);
      text.setAttribute('font-family', 'Cinzel, serif');
      text.setAttribute('font-size', '10');
      text.setAttribute('letter-spacing', '2');
      text.setAttribute('fill', '#C9973A');
      text.setAttribute('opacity', '0.45');
      text.setAttribute('text-anchor', 'start');
      text.textContent = label.toUpperCase();
      svgEl.appendChild(text);
    });

    /* ── Draw nodes ── */
    members.forEach((m, idx) => {
      const pos  = positions[m.id];
      const cx   = pos.x + offsetX;
      const cy   = pos.y + offsetY;
      const g    = document.createElementNS(NS, 'g');
      g.setAttribute('class', 'tree-node');
      g.setAttribute('data-id', m.id);
      g.style.cursor = 'pointer';
      g.style.opacity = '0';
      g.style.animation =
        `scaleIn 0.5s ease ${0.5 + idx * 0.1}s forwards`;

      /* Outer glow ring */
      const glowCircle = document.createElementNS(NS, 'circle');
      glowCircle.setAttribute('cx', cx);
      glowCircle.setAttribute('cy', cy);
      glowCircle.setAttribute('r', CFG.nodeRadius + 8);
      glowCircle.setAttribute('fill', 'none');
      glowCircle.setAttribute('stroke', CFG.colors.nodeStroke);
      glowCircle.setAttribute('stroke-width', '0.5');
      glowCircle.setAttribute('stroke-opacity', '0.2');
      g.appendChild(glowCircle);

      /* Outer decorative ring */
      const outerRing = document.createElementNS(NS, 'circle');
      outerRing.setAttribute('cx', cx);
      outerRing.setAttribute('cy', cy);
      outerRing.setAttribute('r', CFG.nodeRadius + 3);
      outerRing.setAttribute('fill', 'none');
      outerRing.setAttribute('stroke', CFG.colors.nodeStroke);
      outerRing.setAttribute('stroke-width', '0.5');
      outerRing.setAttribute('stroke-opacity', '0.35');
      outerRing.setAttribute('stroke-dasharray', '3 4');
      g.appendChild(outerRing);

      /* Main circle background */
      const bgCircle = document.createElementNS(NS, 'circle');
      bgCircle.setAttribute('cx', cx);
      bgCircle.setAttribute('cy', cy);
      bgCircle.setAttribute('r', CFG.nodeRadius);
      bgCircle.setAttribute('fill', CFG.colors.nodeBg);
      bgCircle.setAttribute('stroke', CFG.colors.nodeStroke);
      bgCircle.setAttribute('stroke-width', CFG.colors.nodeStrokeW);
      bgCircle.setAttribute('filter', 'url(#gold-glow)');
      g.appendChild(bgCircle);

      /* Photo or initials */
      if (m.photo) {
        const img = document.createElementNS(NS, 'image');
        img.setAttribute('href', m.photo);
        img.setAttribute('x', cx - CFG.nodeRadius + 3);
        img.setAttribute('y', cy - CFG.nodeRadius + 3);
        img.setAttribute('width', (CFG.nodeRadius - 3) * 2);
        img.setAttribute('height', (CFG.nodeRadius - 3) * 2);
        img.setAttribute('clip-path', `url(#clip-${m.id})`);
        img.setAttribute('preserveAspectRatio', 'xMidYMid slice');
        g.appendChild(img);
      } else {
        /* Initials fallback */
        const initials = m.name
          .split(' ')
          .map(w => w[0])
          .slice(0, 2)
          .join('');
        const initText = document.createElementNS(NS, 'text');
        initText.setAttribute('x', cx);
        initText.setAttribute('y', cy + 6);
        initText.setAttribute('text-anchor', 'middle');
        initText.setAttribute('font-family', 'Cormorant Garamond, serif');
        initText.setAttribute('font-size', '20');
        initText.setAttribute('font-weight', '500');
        initText.setAttribute('fill', CFG.colors.initials);
        initText.textContent = initials;
        g.appendChild(initText);
      }

      /* Gold inner ring */
      const innerRing = document.createElementNS(NS, 'circle');
      innerRing.setAttribute('cx', cx);
      innerRing.setAttribute('cy', cy);
      innerRing.setAttribute('r', CFG.nodeRadius);
      innerRing.setAttribute('fill', 'none');
      innerRing.setAttribute('stroke', CFG.colors.nodeStroke);
      innerRing.setAttribute('stroke-width', '2');
      g.appendChild(innerRing);

      /* Name label below node */
      const nameText = document.createElementNS(NS, 'text');
      nameText.setAttribute('x', cx);
      nameText.setAttribute('y', cy + CFG.nodeRadius + 20);
      nameText.setAttribute('text-anchor', 'middle');
      nameText.setAttribute('font-family', 'Cormorant Garamond, serif');
      nameText.setAttribute('font-size', '14');
      nameText.setAttribute('font-weight', '500');
      nameText.setAttribute('fill', CFG.colors.textName);
      nameText.textContent = m.name;
      g.appendChild(nameText);

      /* Relation label */
      const relText = document.createElementNS(NS, 'text');
      relText.setAttribute('x', cx);
      relText.setAttribute('y', cy + CFG.nodeRadius + 36);
      relText.setAttribute('text-anchor', 'middle');
      relText.setAttribute('font-family', 'Cinzel, serif');
      relText.setAttribute('font-size', '8');
      relText.setAttribute('letter-spacing', '1.5');
      relText.setAttribute('fill', CFG.colors.textRelation);
      relText.setAttribute('opacity', '0.7');
      relText.textContent = m.relation.toUpperCase();
      g.appendChild(relText);

      /* Hover interactions */
      g.addEventListener('mouseenter', (e) => _showPopup(e, m));
      g.addEventListener('mouseleave', _hidePopup);
      g.addEventListener('touchstart', (e) => {
        e.preventDefault();
        _showPopup(e.touches[0], m);
      }, { passive: false });
      g.addEventListener('click', () => _showPopup(event, m));

      /* Hover style */
      g.addEventListener('mouseenter', () => {
        bgCircle.setAttribute('fill', CFG.colors.nodeHoverBg);
        outerRing.setAttribute('stroke-opacity', '0.7');
        g.style.filter = 'url(#gold-glow)';
      });
      g.addEventListener('mouseleave', () => {
        bgCircle.setAttribute('fill', CFG.colors.nodeBg);
        outerRing.setAttribute('stroke-opacity', '0.35');
        g.style.filter = '';
      });

      svgEl.appendChild(g);
    });

    /* ── Diamond connectors at generation junctions ── */
    [1, 2].forEach(gen => {
      const genMs = members.filter(m => m.generation === gen);
      const male   = genMs.find(m => m.gender === 'male');
      const female = genMs.find(m => m.gender === 'female');
      if (!male || !female) return;

      const pm = positions[male.id];
      const pf = positions[female.id];
      const midX = ((pm.x + pf.x) / 2) + offsetX;
      const midY = pm.y + offsetY;

      const diamond = document.createElementNS(NS, 'rect');
      diamond.setAttribute('x', midX - 5);
      diamond.setAttribute('y', midY - 5);
      diamond.setAttribute('width', 10);
      diamond.setAttribute('height', 10);
      diamond.setAttribute('fill', '#C9973A');
      diamond.setAttribute('transform', `rotate(45, ${midX}, ${midY})`);
      diamond.setAttribute('opacity', '0.8');
      svgEl.appendChild(diamond);
    });

    container.appendChild(svgEl);

    /* Inject keyframes for line animation */
    if (!document.getElementById('tree-keyframes')) {
      const style = document.createElement('style');
      style.id = 'tree-keyframes';
      style.textContent = `
        @keyframes treeLine {
          to { stroke-dashoffset: 0; }
        }
      `;
      document.head.appendChild(style);
    }
  }

  /* ── Spouse connector line ── */
  function _drawSpouseLine(group, NS, x1, y1, x2, y2) {
    const midX = (x1 + x2) / 2;

    const line = document.createElementNS(NS, 'line');
    line.setAttribute('x1', x1 + 42);
    line.setAttribute('y1', y1);
    line.setAttribute('x2', x2 - 42);
    line.setAttribute('y2', y2);
    line.setAttribute('stroke', '#C9973A');
    line.setAttribute('stroke-width', '1.5');
    line.setAttribute('stroke-opacity', '0.4');
    line.setAttribute('stroke-dasharray', '5 3');
    group.appendChild(line);

    /* Small heart at midpoint */
    const heart = document.createElementNS(NS, 'text');
    heart.setAttribute('x', midX);
    heart.setAttribute('y', y1 + 5);
    heart.setAttribute('text-anchor', 'middle');
    heart.setAttribute('font-size', '10');
    heart.setAttribute('fill', '#C9973A');
    heart.setAttribute('opacity', '0.6');
    heart.textContent = '♥';
    group.appendChild(heart);
  }

  /* ── Popup show/hide ── */
  function _showPopup(e, member) {
    if (!popup) return;

    const photoEl = popup.querySelector('.tree-popup-photo');
    const nameEl  = popup.querySelector('.tree-popup-name');
    const relEl   = popup.querySelector('.tree-popup-relation');
    const metaEl  = popup.querySelector('.tree-popup-meta');

    if (member.photo) {
      photoEl.src = member.photo;
      photoEl.style.display = 'block';
    } else {
      photoEl.style.display = 'none';
    }

    nameEl.textContent  = member.name;
    relEl.textContent   = member.relation;
    metaEl.textContent  = member.birth ? `Born ${member.birth}` : '';

    /* Position popup near cursor */
    const x = (e.clientX || e.pageX) + 16;
    const y = (e.clientY || e.pageY) - 20;
    popup.style.left = x + 'px';
    popup.style.top  = y + 'px';
    popup.classList.add('visible');
    activeNode = member.id;
  }

  function _hidePopup() {
    if (!popup) return;
    popup.classList.remove('visible');
    activeNode = null;
  }

  /* ── Controls: zoom + reset ── */
  function _bindControls() {
    const zoomIn  = document.getElementById('tree-zoom-in');
    const zoomOut = document.getElementById('tree-zoom-out');
    const reset   = document.getElementById('tree-reset');

    let scale = 1;

    function applyScale() {
      if (svgEl) {
        svgEl.style.transform = `scale(${scale})`;
        svgEl.style.transformOrigin = 'top center';
        svgEl.style.transition = 'transform 0.3s ease';
      }
    }

    if (zoomIn)  zoomIn.addEventListener('click',  () => { scale = Math.min(scale + 0.15, 2);   applyScale(); });
    if (zoomOut) zoomOut.addEventListener('click', () => { scale = Math.max(scale - 0.15, 0.5); applyScale(); });
    if (reset)   reset.addEventListener('click',   () => { scale = 1; applyScale(); });
  }

  return { init };

})();