// Fly : un calao à faire voler, un jeu d'adresse à un seul geste. Aucune image ni bibliothèque, tout est dessiné ici.
(() => {
const H = 480, SOL = 428, LARG = 66, R = 12.5;
const GRAV = 1180, ELAN = -352, CHUTE = 560;

/* ---------- Règles du jeu (sans affichage, donc testables à part) ---------- */
function moteur(W, alea = Math.random) {
  return { W, x: Math.min(170, W * .28), y: 205, vy: 0, t: 0, dist: 0, score: 0, piliers: [], mort: false, pose: false, centre: 205, n: 0, alea };
}
const difficulte = s => Math.min(1, s.score / 35);
function voler(s) { if (!s.mort) s.vy = ELAN; }
function avancer(s, dt) {
  let evt = '';
  s.t += dt;
  s.vy = Math.min(CHUTE, s.vy + GRAV * dt); s.y += s.vy * dt;
  if (s.mort) { if (s.y > SOL - R) { s.y = SOL - R; s.vy = 0; if (!s.pose) { s.pose = true; evt = 'pose'; } } return evt; }
  const d = difficulte(s), v = 152 + 56 * d;
  s.dist += v * dt;
  const der = s.piliers[s.piliers.length - 1];
  if (!der || der.x < s.W + 40 - (238 + 14 * d)) {
    const trou = 158 - 36 * d, bord = trou / 2 + 46;
    let c = s.centre + (s.alea() * 2 - 1) * 165;
    c = Math.max(bord, Math.min(SOL - bord, c)); s.centre = c;
    s.piliers.push({ x: der ? der.x + 238 + 14 * d : Math.min(s.W + 90, s.x + 430), haut: c - trou / 2, bas: c + trou / 2, motif: s.n++ % 3, passe: false });
  }
  for (const p of s.piliers) {
    p.x -= v * dt;
    if (!p.passe && p.x + LARG / 2 < s.x) { p.passe = true; s.score++; evt = 'point'; }
  }
  if (s.piliers[0].x < -LARG) s.piliers.shift();
  if (s.y < R) { s.y = R; s.vy = Math.max(0, s.vy); }
  for (const p of s.piliers) {
    const px = Math.max(p.x + 4, Math.min(p.x + LARG - 4, s.x));
    if (Math.hypot(s.x - px, s.y - Math.min(s.y, p.haut)) < R || Math.hypot(s.x - px, s.y - Math.max(s.y, p.bas + 3)) < R) { s.mort = true; s.vy = -180; return 'choc'; }
  }
  if (s.y > SOL - R) { s.y = SOL - R; s.mort = s.pose = true; return 'choc'; }
  return evt;
}

/* ---------- Dessin ---------- */
const ENCRE = '#17120D', CREME = '#FFF8EE';
const MOMENTS = [ // matin, midi, soir, nuit : on change tous les 10 points
  { ciel: '#F6D8A6', halo: '#FAE6C2', astre: '#E0592A', loin: '#E5B47C', pres: '#BD7B4B', sol: '#8C4A2B' },
  { ciel: '#BCDEDF', halo: '#D6ECE8', astre: '#F4C33C', loin: '#93C3A3', pres: '#4F8C60', sol: '#B0623A' },
  { ciel: '#E9804E', halo: '#F19F66', astre: '#FBD683', loin: '#BC5038', pres: '#74302E', sol: '#43201F' },
  { ciel: '#202A52', halo: '#2E3A6B', astre: '#F3EAD0', loin: '#31406F', pres: '#161D3A', sol: '#0F1428' }];
const TISSUS = [['#28356F', '#EFE7DA', '#C9961A'], ['#E0592A', '#17120D', '#EFE7DA'], ['#2F7D4F', '#EFE7DA', '#C9961A']];
const rvb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const mele = (a, b, k) => { const x = rvb(a), y = rvb(b); return `rgb(${x.map((v, i) => Math.round(v + (y[i] - v) * k))})`; };

function baobab(c, x, y, e) {
  c.beginPath(); c.moveTo(x - 13 * e, y); c.quadraticCurveTo(x - 9 * e, y - 30 * e, x - 11 * e, y - 52 * e);
  c.lineTo(x + 11 * e, y - 52 * e); c.quadraticCurveTo(x + 9 * e, y - 30 * e, x + 13 * e, y); c.fill();
  c.lineWidth = 5 * e; c.lineCap = 'round'; c.beginPath();
  for (const [a, b] of [[-34, -78], [-14, -86], [12, -88], [35, -76]]) { c.moveTo(x + a * .25 * e, y - 48 * e); c.quadraticCurveTo(x + a * .4 * e, y - 66 * e, x + a * e, y + b * e); }
  c.stroke();
  for (const [a, b, r] of [[-37, -82, 12], [-14, -92, 14], [13, -94, 13], [38, -80, 12]]) { c.beginPath(); c.ellipse(x + a * e, y + b * e, r * 1.5 * e, r * .7 * e, 0, 0, 7); c.fill(); }
}
function decor(c, W, P, dist, t) {
  c.fillStyle = P.ciel; c.fillRect(0, 0, W, H);
  const ax = W * .74, ay = 165;
  c.fillStyle = P.halo; c.beginPath(); c.arc(ax, ay, 118, 0, 7); c.fill();
  c.fillStyle = P.astre; c.beginPath(); c.arc(ax, ay, 58, 0, 7); c.fill();
  c.fillStyle = P.loin; c.beginPath(); c.moveTo(0, SOL);
  for (let x = 0; x <= W + 12; x += 12) { const u = (x + dist * .12) / 95; c.lineTo(x, 338 + Math.sin(u) * 17 + Math.sin(u * .43 + 2) * 22); }
  c.lineTo(W + 12, SOL); c.fill();
  c.fillStyle = c.strokeStyle = P.pres;
  const pas = 260, d = dist * .32;
  for (let i = Math.floor(d / pas) - 1; i * pas - d < W + 90; i++) { const h = Math.abs(Math.sin(i * 12.9898) * 43758.5) % 1; baobab(c, i * pas - d + h * 120, 400, .8 + h * .55); }
  c.fillRect(0, 398, W, SOL - 398);
}
function sol(c, W, P, dist) {
  c.fillStyle = P.sol; c.fillRect(0, SOL, W, H - SOL);
  const bandes = [['#E0592A', 18], [ENCRE, 4], ['#C9961A', 12], [ENCRE, 4], ['#2F7D4F', 14], [ENCRE, 4]];
  for (let x = -(dist % 56); x < W; ) for (const [f, l] of bandes) { c.fillStyle = f; c.fillRect(x, SOL, l + .5, 11); x += l; }
  c.fillStyle = ENCRE; c.fillRect(0, SOL - 2, W, 2.5); c.fillRect(0, SOL + 11, W, 2.5);
}
function pagne(c, p, t, calme) {
  const [f, a, b] = TISSUS[p.motif], x = p.x, h = p.haut;
  c.strokeStyle = b; c.lineWidth = 2.5; c.lineCap = 'round'; c.beginPath();
  for (let i = 0; i < 9; i++) { const u = x + 5 + i * 7; c.moveTo(u, h - 1); c.lineTo(u + (calme ? 0 : Math.sin(t * 3 + i * .5) * 2), h + 9); }
  c.stroke();
  c.save(); c.beginPath(); c.rect(x, -5, LARG, h + 5); c.clip();
  c.fillStyle = f; c.fillRect(x, 0, LARG, h);
  c.fillStyle = a; for (const [u, l] of [[8, 3], [14, 3], [49, 3], [55, 3]]) c.fillRect(x + u, 0, l, h);
  c.fillStyle = b; c.fillRect(x + 27, 0, 12, h);
  c.fillStyle = f; for (let y = h - 22; y > -16; y -= 20) c.fillRect(x + 30, y, 6, 8);
  c.fillStyle = a; c.fillRect(x, h - 7, LARG, 3);
  c.restore();
  c.strokeStyle = ENCRE; c.lineWidth = 2.5; c.strokeRect(x, -6, LARG, h + 6);
}
function tour(c, p) {
  const x = p.x, y = p.bas;
  c.strokeStyle = ENCRE; c.lineCap = 'round';
  c.lineWidth = 5; c.beginPath();
  for (let v = y + 40; v < SOL - 10; v += 38) { c.moveTo(x - 6, v); c.lineTo(x + LARG + 6, v); }
  c.stroke();
  c.fillStyle = '#CB8450'; c.lineWidth = 2.5; c.lineJoin = 'round'; c.beginPath(); c.moveTo(x, SOL);
  c.lineTo(x, y + 13);
  for (let i = 0; i < 3; i++) { const u = x + i * 22; c.quadraticCurveTo(u + 3, y + 1, u + 11, y); c.quadraticCurveTo(u + 19, y + 1, u + 22, y + 13); }
  c.lineTo(x + LARG, SOL); c.closePath(); c.fill(); c.stroke();
  c.fillStyle = '#A9653A'; c.fillRect(x + LARG - 15, y + 20, 13.5, SOL - y - 22);
  c.fillRect(x + 21, y + 20, 3, SOL - y - 22); c.fillRect(x + 42, y + 20, 3, SOL - y - 22);
  c.fillStyle = ENCRE; for (let v = y + 40; v < SOL - 10; v += 38) for (const u of [11, 33, 55]) { c.beginPath(); c.arc(x + u, v, 3, 0, 7); c.fill(); }
}
function calao(c, x, y, angle, aile, mort) {
  c.save(); c.translate(x, y); c.rotate(angle); c.lineJoin = c.lineCap = 'round';
  const queue = new Path2D('M-13 -2 L-37 1 Q-40 6 -35 8 L-11 7 Z');
  const corps = new Path2D('M-16 1 C-13 -11 2 -13 9 -15 C17 -19 24 -12 22 -5 C20 1 13 4 9 8 C2 14 -13 12 -16 1 Z');
  const bec = new Path2D('M19 -15 C31 -17 39 -8 40 4 C34 -3 27 -4 20 -4 Z');
  c.strokeStyle = CREME; c.lineWidth = 6; for (const f of [queue, corps, bec]) c.stroke(f); // liseré clair : visible même la nuit
  c.fillStyle = ENCRE; c.fill(queue); c.fillStyle = CREME; c.fill(new Path2D('M-37 1 Q-40 6 -35 8 L-29 7.6 L-30 .2 Z'));
  c.fillStyle = ENCRE; c.fill(corps);
  c.fillStyle = CREME; c.fill(new Path2D('M-10 7 C-3 5 5 1 8 -5 C13 -3 14 2 9 7 C4 12 -5 12 -10 7 Z'));
  c.fillStyle = '#E0592A'; c.fill(bec); c.strokeStyle = '#8F2F12'; c.lineWidth = 1.4; c.stroke(new Path2D('M21 -9 C29 -10 35 -4 39 3'));
  c.fillStyle = '#F4C33C'; c.beginPath(); c.arc(14.5, -9.5, 4, 0, 7); c.fill();
  c.strokeStyle = c.fillStyle = ENCRE; c.lineWidth = 1.6;
  if (mort) { c.beginPath(); c.moveTo(12.6, -11.4); c.lineTo(16.4, -7.6); c.moveTo(16.4, -11.4); c.lineTo(12.6, -7.6); c.stroke(); }
  else { c.beginPath(); c.arc(15.3, -9.5, 1.9, 0, 7); c.fill(); }
  c.translate(1, -4); c.rotate(aile);
  const pl = new Path2D('M4 0 C-2 -7 -17 -8 -27 -3 C-22 0 -20 2 -17 3 C-12 7 -1 8 4 0 Z');
  c.fillStyle = '#3B2F25'; c.fill(pl); c.strokeStyle = CREME; c.lineWidth = 1.3; c.stroke(pl);
  c.fillStyle = CREME; for (const [a, b] of [[-19, -2], [-13, .5], [-7, 2], [-13, -4.5]]) { c.beginPath(); c.arc(a, b, 1.4, 0, 7); c.fill(); }
  c.restore();
}

/* ---------- Partie jouable ---------- */
function lancer(boite) {
  const $ = q => boite.querySelector(q), toile = $('canvas'), scene = $('.jeu'), c = toile.getContext('2d');
  const panneau = $('.jeu-panneau'), titre = $('.jeu-titre'), texte = $('.jeu-texte'), jouer = $('.jeu-jouer'), partage = $('.jeu-partage'), bSon = $('.jeu-son'), bPause = $('.jeu-pause'), elRecord = $('.jeu-record');
  const calme = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const lire = k => { try { return localStorage.getItem(k); } catch { return null; } }, ecrire = (k, v) => { try { localStorage.setItem(k, v); } catch {} };
  let record = +lire('fly-record') || 0, son = lire('fly-son') !== 'non';
  let etat = 'accueil', W = 800, s, visible = false, id = 0, avant = 0, reste = 0, aile = 0, secousse = 0, saut = 0, plumes = [], fini = 0, de = 0, vers = 0, fondu = 1;

  const taille = () => {
    const r = toile.getBoundingClientRect(); if (!r.width) return;
    const d = Math.min(devicePixelRatio || 1, 2);
    toile.width = Math.round(r.width * d); toile.height = Math.round(r.height * d); W = H * r.width / r.height;
    if (s) { s.W = W; if (etat === 'accueil') s.x = Math.min(170, W * .28); }
    dessiner();
  };

  let ac;
  const note = (type, f0, f1, duree, vol, quand = 0) => {
    if (!son) return;
    try {
      ac ||= new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === 'suspended') ac.resume();
      const t = ac.currentTime + quand, o = ac.createOscillator(), g = ac.createGain();
      o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + duree);
      g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0001, t + duree);
      o.connect(g).connect(ac.destination); o.start(t); o.stop(t + duree);
    } catch {}
  };
  const bruit = { aile: () => note('triangle', 260, 480, .1, .14), point: () => { note('sine', 660, 660, .1, .13); note('sine', 990, 990, .16, .13, .08); }, choc: () => note('square', 190, 50, .28, .12) };

  function dessiner() {
    const e = toile.height / H, P = {};
    for (const k in MOMENTS[0]) P[k] = fondu >= 1 ? MOMENTS[vers][k] : mele(MOMENTS[de][k], MOMENTS[vers][k], fondu);
    c.setTransform(e, 0, 0, e, 0, 0);
    if (secousse > 0 && !calme) c.translate(Math.sin(secousse * 90) * secousse * 18, Math.cos(secousse * 70) * secousse * 12);
    decor(c, W, P, s.dist, s.t);
    for (const p of s.piliers) { pagne(c, p, s.t, calme); tour(c, p); }
    sol(c, W, P, s.dist);
    for (const f of plumes) { c.save(); c.translate(f.x, f.y); c.rotate(f.a); c.globalAlpha = Math.min(1, f.v); c.fillStyle = f.c; c.beginPath(); c.ellipse(0, 0, 6, 2, 0, 0, 7); c.fill(); c.restore(); }
    const angle = etat === 'accueil' ? -.08 : Math.max(-.42, Math.min(1.15, s.vy / 520));
    calao(c, s.x, s.y, s.pose ? .5 : angle, s.mort ? .5 : aile, s.mort);
    if (etat !== 'accueil') {
      c.save(); const z = 1 + saut * .25; c.translate(W / 2, 66); c.scale(z, z);
      c.font = "800 54px 'Bricolage Grotesque',system-ui,sans-serif"; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round';
      c.lineWidth = 9; c.strokeStyle = ENCRE; c.strokeText(s.score, 0, 0); c.fillStyle = CREME; c.fillText(s.score, 0, 0); c.restore();
    }
  }

  function image(t) {
    id = 0;
    const dt = Math.min(.05, (t - avant) / 1000 || 0); avant = t;
    if (etat === 'accueil') { s.t += dt; s.dist += 60 * dt; s.y = 215 + Math.sin(s.t * 2.6) * 10; aile = Math.sin(s.t * 9) * .55; }
    else {
      reste += dt;
      while (reste >= 1 / 120) { reste -= 1 / 120; const e = avancer(s, 1 / 120); if (e) evenement(e); }
      aile += ((s.vy < 40 ? Math.sin(s.t * 34) * .9 : -.25) - aile) * Math.min(1, dt * 22);
      secousse = Math.max(0, secousse - dt); saut = Math.max(0, saut - dt * 5); fondu = Math.min(1, fondu + dt / 1.4);
      for (const f of plumes) { f.x += f.vx * dt; f.y += f.vy * dt; f.vy += 190 * dt; f.a += 4 * dt; f.v -= dt; }
      plumes = plumes.filter(f => f.v > 0);
      if (etat === 'fini' && s.pose && !plumes.length && !secousse) { dessiner(); return; }
    }
    dessiner(); boucle();
  }
  const boucle = () => { if (!id && visible && !document.hidden && etat !== 'pause' && !(etat === 'accueil' && calme)) id = requestAnimationFrame(image); };
  const reprendre = () => { avant = performance.now(); boucle(); };

  function evenement(e) {
    if (e === 'point') { bruit.point(); saut = 1; if (s.score % 10 === 0) { de = vers; vers = (vers + 1) % 4; fondu = 0; } }
    if (e === 'choc') {
      bruit.choc(); secousse = .35;
      for (let i = 0; i < 12; i++) plumes.push({ x: s.x, y: s.y, vx: Math.random() * 220 - 110, vy: -Math.random() * 190, a: Math.random() * 6, v: .7 + Math.random() * .5, c: i % 3 ? ENCRE : CREME });
      terminer();
    }
  }
  function mode(m) {
    etat = m; const joue = m === 'jeu';
    boite.dataset.etat = m; panneau.hidden = joue; bPause.hidden = !joue;
    toile.style.touchAction = joue ? 'none' : '';
  }
  function commencer() {
    s = moteur(W); reste = 0; plumes = []; secousse = saut = 0; de = vers = 0; fondu = 1;
    mode('jeu'); toile.focus({ preventScroll: true });
    battre(); reprendre();
  }
  function battre() { voler(s); bruit.aile(); }
  function terminer() {
    const n = s.score, mieux = n > record, pts = k => k + (k > 1 ? ' points' : ' point');
    if (mieux) { record = n; ecrire('fly-record', n); }
    fini = performance.now(); mode('fini'); afficherRecord();
    titre.textContent = mieux ? 'Nouveau record : ' + pts(n) : pts(n);
    texte.textContent = mieux ? 'Bien volé ! Vous pouvez envoyer votre score à un ami.' : n ? 'Votre record est de ' + pts(record) + '.' : 'Donnez de petits coups réguliers.';
    jouer.textContent = 'Rejouer'; partage.hidden = !n;
    partage.href = 'https://wa.me/?text=' + encodeURIComponent('J\'ai fait ' + pts(n) + ' à Fly, le jeu d\'Elvis Sebgo. Tu fais mieux ? https://develvis54.github.io/portfolio_final/fly/');
  }
  function pause() { if (etat !== 'jeu') return; mode('pause'); titre.textContent = 'Partie en pause'; texte.textContent = 'Le calao vous attend.'; jouer.textContent = 'Continuer'; partage.hidden = true; }
  function continuer() { mode('jeu'); toile.focus({ preventScroll: true }); battre(); reprendre(); }
  const afficherRecord = () => { elRecord.textContent = record ? 'Votre record : ' + record : ''; };
  const agir = () => { if (etat === 'pause') continuer(); else if (etat === 'accueil' || etat === 'fini' && performance.now() - fini > 600) commencer(); };
  const majSon = () => { bSon.textContent = son ? 'Couper le son' : 'Activer le son'; };

  toile.addEventListener('pointerdown', e => { if (etat === 'jeu' && !e.button) { e.preventDefault(); battre(); } });
  let ouvert = false; // le geste qui termine une partie ne doit pas en relancer une
  toile.addEventListener('pointerdown', () => { ouvert = etat !== 'jeu'; }, true);
  toile.addEventListener('click', () => { if (ouvert && etat !== 'jeu') agir(); });
  jouer.addEventListener('click', agir);
  boite.addEventListener('keydown', e => {
    if (e.target.closest('button,a')) return;
    if (e.code === 'Space' || e.code === 'ArrowUp' || e.code === 'Enter') { e.preventDefault(); if (e.repeat) return; etat === 'jeu' ? battre() : agir(); }
    else if (e.code === 'Escape' || e.code === 'KeyP') pause();
  });
  bPause.addEventListener('click', pause);
  bSon.addEventListener('click', () => { son = !son; ecrire('fly-son', son ? 'oui' : 'non'); majSon(); });
  document.addEventListener('visibilitychange', () => { document.hidden ? pause() : reprendre(); });
  new IntersectionObserver(l => { visible = l[l.length - 1].isIntersecting; visible ? reprendre() : pause(); }, { threshold: .15 }).observe(scene);

  s = moteur(W); mode('accueil'); majSon(); afficherRecord(); taille();
  new ResizeObserver(taille).observe(toile);
}
window.Fly = { lancer, moteur, avancer, voler, SOL };
if (window.document) lancer(document.body);
})();
