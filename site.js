/* =====================================================================
   Portfolio d'Adam Adnane : le comportement des pages
   - Les projets sont dans projets.js, chargé juste avant ce fichier.
   - Chaque page dit ce qu'elle est dans <body data-page="..."> :
     accueil (index.html), projet (projets/<slug>/index.html) ou introuvable (404.html).
   ===================================================================== */
'use strict';

/* ---------- Outils ---------- */
const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const norm = s => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();
const rempli = v => Array.isArray(v) ? v.length > 0 : Boolean(v && String(v).trim());
const todo = label => `<span class="todo">${esc(label)}</span>`;
const champ = (v, label) => rempli(v) ? esc(v) : todo(label);
const pluriel = (n, mot) => `${n} ${mot}${n > 1 ? 's' : ''}`;
const majuscule = t => t.charAt(0).toUpperCase() + t.slice(1);
const nomComp = id => (COMPETENCES.find(c => c.id === id) || {}).nom || id;
const estPerso = p => p.semestre === 'perso';
const reduit = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const racine = document.documentElement;
const PAGE = document.body.dataset.page;
const urlProjet = p => `/projets/${encodeURIComponent(p.slug)}/`;
const chemin = src => /^(https?:)?\//.test(src) ? src : '/' + src;
const DETAILS = ['description', 'role', 'appris', 'equipe', 'duree', 'code', 'competences'];
const detailsManquants = p => DETAILS.some(k => !(k === 'code' && p.code === false) && !rempli(p[k]));
const chiffresDe = p => Array.isArray(p.chiffres) ? p.chiffres.filter(c => c && rempli(c.label)) : [];
const libelleDemo = p => rempli(p.demoLabel) ? p.demoLabel : 'Démo';
// Accepte images: ['a.png'] ou images: [{ src, legende }] (et l'ancien champ image: 'a.png')
const imagesDe = p => (rempli(p.images) ? p.images : (rempli(p.image) ? [p.image] : []))
  .map(x => typeof x === 'string' ? { src: x, legende: '' } : x)
  .filter(x => x && rempli(x.src));
// Une image qui n'est pas une vraie capture d'écran le dit, dans sa légende et son texte alternatif :
// illustration: true pour une image faite pour le site, maquette: true pour une maquette du projet.
const natureImage = im => im.illustration ? ['Illustration', 'Illustration pour']
  : im.maquette ? ['Maquette', 'Maquette de'] : ['', "Capture d'écran de"];
const legendeImage = im => { const [nature] = natureImage(im); return nature ? nature + (im.legende ? ' : ' + im.legende : '') : (im.legende || ''); };
const altImage = (p, im) => `${natureImage(im)[1]} ${p.titre || 'ce projet'}${im.legende ? ' : ' + im.legende : ''}`;

const ICONES = {
  x: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>',
  ok: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
  sortie: '<svg class="sortie" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 16L16 8M9.5 8H16v6.5"/></svg>',
  gauche: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 6l-6 6 6 6"/></svg>',
};

function badge(p) {
  return `<span class="badge">${estPerso(p) ? 'Perso' : esc(p.semestre)}</span>`;
}
function cadre(p, label) {
  if (rempli(p.cadre)) return esc(p.cadre);
  return estPerso(p) ? 'Projet personnel' : todo(label);
}
function blocChiffres(p) {
  const liste = chiffresDe(p);
  if (!liste.length) return '';
  return `<dl class="chiffres">${liste.map(c => `<div><dt>${esc(c.label)}</dt><dd>${rempli(c.valeur) ? esc(c.valeur) : todo('nombre')}</dd></div>`).join('')}</dl>`;
}
function defiler(el) {
  el.scrollIntoView({ behavior: reduit ? 'auto' : 'smooth', block: 'start' });
}

let toastMinuteur;
function toast(message) {
  const t = $('toast');
  t.innerHTML = `${ICONES.ok}<span>${esc(message)}</span>`;
  t.classList.add('visible');
  clearTimeout(toastMinuteur);
  toastMinuteur = setTimeout(() => t.classList.remove('visible'), 2200);
}

/* ---------- Transitions de vue dans la page (thème, filtres) ----------
   data-vt sur <html> dit quelle transition est en cours : style.css l'utilise pour choisir l'animation. */
let vtCourante = 0;
function vueTransition(type, maj) {
  if (!document.startViewTransition || reduit || document.hidden) { maj(false); return null; }
  const id = ++vtCourante;
  racine.dataset.vt = type;
  let t;
  try {
    t = document.startViewTransition(() => maj(true));
  } catch (e) {
    delete racine.dataset.vt;
    maj(false);
    return null;
  }
  t.ready.catch(() => {});
  t.updateCallbackDone.catch(() => {});
  t.finished.catch(() => {}).then(() => { if (id === vtCourante) delete racine.dataset.vt; });
  return t;
}

/* ---------- Couverture d'un projet sans capture : ses chiffres sur un plateau de tuiles ---------- */
function graine(texte) {
  let h = 2166136261;
  for (const c of String(texte)) { h ^= c.codePointAt(0); h = Math.imul(h, 16777619); }
  return h >>> 0;
}
function hasard(g) {
  return () => {
    g = (g + 0x6D2B79F5) | 0;
    let t = Math.imul(g ^ (g >>> 15), 1 | g);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
function couverture(p) {
  // Toujours les mêmes cases allumées pour un projet donné, en laissant la place au texte en bas
  const alea = hasard(graine(p.slug || p.titre || ''));
  const prises = new Set();
  const cases = [];
  for (let essai = 0; cases.length < 11 && essai < 400; essai++) {
    const c = Math.floor(alea() * 12);
    const l = Math.floor(alea() * 8);
    const o = (0.07 + alea() * 0.17).toFixed(2);
    if (l >= 6 || (l >= 4 && c <= 7) || prises.has(c + ',' + l)) continue;
    prises.add(c + ',' + l);
    cases.push(`<span style="--c:${c};--l:${l};--o:${o}"></span>`);
  }
  const liste = chiffresDe(p);
  const valeur = c => rempli(c.valeur) ? esc(c.valeur) : '?';
  const texte = liste.length
    ? `<dl class="couv-texte">
        <div class="grand"><dt>${esc(liste[0].label)}</dt><dd>${valeur(liste[0])}</dd></div>
        ${liste[1] ? `<div class="petit"><dt>${esc(liste[1].label)}</dt><dd>${valeur(liste[1])}</dd></div>` : ''}
      </dl>`
    : `<p class="couv-titre">${esc(p.titre || '')}</p>`;
  const teinte = PROJETS.indexOf(p) % 2 ? 'teinte-b' : 'teinte-a';
  return `<div class="couverture ${teinte}"><div class="couv-cases" aria-hidden="true">${cases.join('')}</div>${texte}</div>`;
}

/* ---------- Thème (ouverture en cercle depuis le bouton si le navigateur sait le faire) ---------- */
const boutonTheme = $('theme');
function majBoutonTheme() {
  const sombre = racine.dataset.theme === 'dark';
  boutonTheme.setAttribute('aria-label', sombre ? 'Passer en mode clair' : 'Passer en mode sombre');
  boutonTheme.title = sombre ? 'Mode clair' : 'Mode sombre';
}
function appliquerTheme(theme) {
  racine.dataset.theme = theme;
  majBoutonTheme();
  if (PAGE === 'accueil') majCurseur(false);
}
function initTheme() {
  boutonTheme.addEventListener('click', () => {
    const suivant = racine.dataset.theme === 'dark' ? 'light' : 'dark';
    try { localStorage.setItem('theme', suivant); } catch (e) {}
    const r = boutonTheme.getBoundingClientRect();
    const x = r.left + r.width / 2;
    const y = r.top + r.height / 2;
    const rayon = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
    const t = vueTransition('theme', () => appliquerTheme(suivant));
    if (!t) return;
    t.ready.then(() => {
      racine.animate(
        { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${rayon}px at ${x}px ${y}px)`] },
        { duration: 500, easing: 'cubic-bezier(.2,.7,.2,1)', pseudoElement: '::view-transition-new(root)' }
      );
    }).catch(() => {});
  });
  if (window.matchMedia) {
    // Suit le thème du système tant que le visiteur n'a pas choisi lui-même
    window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', e => {
      let choisi = null;
      try { choisi = localStorage.getItem('theme'); } catch (err) {}
      if (!choisi) appliquerTheme(e.matches ? 'dark' : 'light');
    });
  }
  majBoutonTheme();
}

/* ---------- En-tête : menu sur mobile ---------- */
function initEntete() {
  const entete = $('entete');
  const bouton = $('bouton-menu');
  if (!bouton) return;
  const basculer = ouvrir => {
    entete.classList.toggle('menu-ouvert', ouvrir);
    bouton.setAttribute('aria-expanded', String(ouvrir));
    bouton.setAttribute('aria-label', ouvrir ? 'Fermer le menu' : 'Ouvrir le menu');
  };
  bouton.addEventListener('click', () => basculer(!entete.classList.contains('menu-ouvert')));
  $('menu').addEventListener('click', e => { if (e.target.closest('a')) basculer(false); });
  document.addEventListener('click', e => { if (!e.target.closest('#entete')) basculer(false); });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && entete.classList.contains('menu-ouvert')) { basculer(false); bouton.focus(); }
  });
  window.matchMedia('(min-width: 721px)').addEventListener('change', e => { if (e.matches) basculer(false); });
}

/* ---------- Menu : la section visible est soulignée (sur une page de projet : « Projets ») ---------- */
function activerMenu() {
  const liens = [...document.querySelectorAll('#menu a')];
  const indicateur = $('indicateur');
  if (!liens.length || !indicateur) return;
  const placer = (lien, anime = true) => {
    liens.forEach(l => l === lien ? l.setAttribute('aria-current', 'true') : l.removeAttribute('aria-current'));
    if (!anime) indicateur.style.transition = 'none';
    if (!lien) indicateur.style.opacity = '0';
    else {
      indicateur.style.opacity = '1';
      indicateur.style.width = lien.offsetWidth + 'px';
      indicateur.style.transform = `translateX(${lien.offsetLeft}px)`;
    }
    if (!anime) { void indicateur.offsetWidth; indicateur.style.transition = ''; }
  };
  const actuel = () => liens.find(l => l.hasAttribute('aria-current')) || null;
  addEventListener('resize', () => placer(actuel(), false));
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => placer(actuel(), false));
  if (PAGE !== 'accueil') { placer(actuel(), false); return; }
  if (!('IntersectionObserver' in window)) return;
  const sections = liens.map(l => document.querySelector(l.getAttribute('href')));
  const obs = new IntersectionObserver(entrees => {
    entrees.forEach(en => { en.target.dataset.visible = en.isIntersecting ? '1' : ''; });
    const active = sections.find(s => s.dataset.visible === '1');
    placer(active ? liens[sections.indexOf(active)] : null);
  }, { rootMargin: '-40% 0px -55% 0px' });
  sections.forEach(s => obs.observe(s));
}

/* ---------- Apparition au défilement ---------- */
function activerApparitions() {
  const elements = document.querySelectorAll('.reveal:not(.vu)');
  if (reduit || !('IntersectionObserver' in window)) {
    elements.forEach(el => el.classList.add('vu'));
    return;
  }
  const obs = new IntersectionObserver(entrees => {
    let k = 0;
    entrees.filter(en => en.isIntersecting).forEach(en => {
      if (!en.target.classList.contains('vu')) {
        en.target.style.setProperty('--d', Math.min(k++, 5));
        en.target.classList.add('vu');
      }
      obs.unobserve(en.target);
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
  elements.forEach(el => obs.observe(el));
}

/* ---------- Transition entre deux pages ----------
   Seule l'image du projet qu'on ouvre porte un nom de transition : elle passe de sa carte (ou de la vignette
   « Projet suivant ») à sa page, et revient à sa carte quand on retourne à l'accueil. Les autres images
   suivent le fondu de la page au lieu de partir vers leur place sur la nouvelle page. */
const VISUEL_VT = 'visuel-projet';
let visuelsNommes = [];
function oublierVisuels() {
  visuelsNommes.forEach(el => { el.style.viewTransitionName = ''; });
  visuelsNommes = [];
}
// Nomme l'image seulement si elle est à l'écran : sinon elle traverserait la page
function nommerVisuel(el) {
  if (!el) return false;
  const r = el.getBoundingClientRect();
  if (!r.width || r.bottom <= 0 || r.top >= innerHeight) return false;
  el.style.viewTransitionName = VISUEL_VT;
  visuelsNommes.push(el);
  return true;
}
function slugDeAdresse(url) {
  try {
    const u = new URL(url, location.href);
    const m = u.origin === location.origin && /^\/projets\/([a-z0-9-]+)\/?$/.exec(u.pathname);
    return m ? m[1] : null;
  } catch (e) { return null; }
}
// L'image d'un projet sur cette page : sa carte (accueil), son grand visuel ou sa vignette « précédent / suivant »
function visuelDuProjet(slug) {
  if (!slug) return null;
  if (PAGE === 'projet' && document.body.dataset.slug === slug) return document.querySelector('.visuel-principal');
  return document.querySelector(`.carte[data-slug="${slug}"]:not([hidden]) .carte-visuel, .voisin[data-slug="${slug}"] .voisin-visuel`);
}
// Page qu'on quitte
addEventListener('pageswap', e => {
  oublierVisuels();
  if (!e.viewTransition || !e.activation || !e.activation.entry) return;
  const vers = slugDeAdresse(e.activation.entry.url);
  const ici = PAGE === 'projet' ? document.body.dataset.slug : null;
  // Vers un projet : son image sur cette page. Vers l'accueil : l'image du projet qu'on quitte.
  // D'un projet à l'autre au clavier (vignette hors de l'écran) : le grand visuel change sur place.
  if (!nommerVisuel(visuelDuProjet(vers || ici)) && vers && ici) nommerVisuel(visuelDuProjet(ici));
  e.viewTransition.finished.then(oublierVisuels, oublierVisuels);
});
// Page où l'on arrive
addEventListener('pagereveal', e => {
  oublierVisuels();
  if (!e.viewTransition) return;
  // Ce qui est déjà à l'écran s'affiche sans rejouer son apparition
  document.querySelectorAll('.reveal:not(.vu)').forEach(el => {
    const r = el.getBoundingClientRect();
    if (r.bottom > 0 && r.top < innerHeight) el.classList.add('vu', 'direct');
  });
  const activation = window.navigation && navigation.activation;
  const depuis = activation && activation.from ? slugDeAdresse(activation.from.url) : null;
  nommerVisuel(PAGE === 'projet' ? visuelDuProjet(document.body.dataset.slug) : visuelDuProjet(depuis));
  e.viewTransition.ready.then(oublierVisuels, oublierVisuels);
});

/* ---------- Défilement : progression, en-tête, frise, retour en haut ---------- */
function auDefilement() {
  const h = document.documentElement.scrollHeight - innerHeight;
  const y = scrollY;
  $('progression').style.transform = `scaleX(${h > 0 ? Math.min(1, y / h) : 0})`;
  $('entete').classList.toggle('defile', y > 8);
  $('haut').classList.toggle('visible', y > innerHeight * 0.8);
  // La ligne de la frise se remplit au fil du défilement
  const frise = $('frise');
  if (frise) {
    const f = frise.getBoundingClientRect();
    const avance = Math.min(1, Math.max(0, (innerHeight * 0.65 - f.top) / f.height));
    frise.style.setProperty('--avance', avance.toFixed(3));
  }
}
let attente = false;
addEventListener('scroll', () => {
  if (attente) return;
  attente = true;
  requestAnimationFrame(() => { auDefilement(); attente = false; });
}, { passive: true });
addEventListener('resize', auDefilement);

/* ---------- Compteur des champs à compléter (disparaît quand tout est rempli) ---------- */
function compteurTodo() {
  const btn = $('a-completer');
  if (!btn) return;
  const tous = () => [...document.querySelectorAll('main .todo')];
  const n = tous().length;
  btn.hidden = n === 0;
  if (!n) return;
  btn.innerHTML = `${pluriel(n, 'champ')} à compléter<small>Aller au suivant</small>`;
  let index = -1;
  btn.addEventListener('click', () => {
    const liste = tous();
    index = (index + 1) % liste.length;
    const el = liste[index];
    if (el.closest('.carte[hidden]')) reinitialiser();
    const r = el.closest('.reveal');
    if (r) r.classList.add('vu');
    el.scrollIntoView({ behavior: reduit ? 'auto' : 'smooth', block: 'center' });
    el.classList.remove('flash');
    void el.offsetWidth;
    el.classList.add('flash');
  });
}

/* =====================================================================
   ACCUEIL
   ===================================================================== */
const GROUPES = [
  { id: 'tous',  nom: 'Tous' },
  { id: 'but2',  nom: 'BUT 2', semestres: ['S3', 'S4'] },
  { id: 'but1',  nom: 'BUT 1', semestres: ['S1', 'S2'] },
  { id: 'perso', nom: 'Perso', semestres: ['perso'] },
];
const etat = { groupe: 'tous', texte: '', tech: null, comp: null };
let visibles = [];

function tagsTech(stack, label) {
  if (!rempli(stack)) return `<ul class="tags"><li>${todo(label)}</li></ul>`;
  return `<ul class="tags">${stack.map(t => `<li><button type="button" class="tag" data-tech="${esc(t)}" title="Voir les projets en ${esc(t)}">${esc(t)}</button></li>`).join('')}</ul>`;
}

function construireFiltres() {
  $('filtres').insertAdjacentHTML('beforeend', GROUPES.map(g =>
    `<button type="button" data-groupe="${g.id}" aria-pressed="${g.id === etat.groupe}">${g.nom}</button>`
  ).join(''));
}

function majCurseur(anime = true) {
  const actif = document.querySelector(`#filtres button[data-groupe="${etat.groupe}"]`);
  const c = $('curseur');
  if (!actif || !c) return;
  c.classList.toggle('anime', anime && !reduit);
  c.style.width = actif.offsetWidth + 'px';
  c.style.transform = `translateX(${actif.offsetLeft - 4}px)`;
}

function carteProjet(p, i) {
  const imgs = imagesDe(p);
  const liens = [];
  if (rempli(p.code)) liens.push(`<a class="lien-action" href="${esc(p.code)}" target="_blank" rel="noopener">Code source${ICONES.sortie}</a>`);
  if (rempli(p.demo)) liens.push(`<a class="lien-action" href="${esc(p.demo)}" target="_blank" rel="noopener">${esc(libelleDemo(p))}${ICONES.sortie}</a>`);
  if (detailsManquants(p)) liens.push(todo('détails à compléter'));
  return `
    <article class="carte reveal" data-i="${i}" data-slug="${esc(p.slug)}" style="--vt:carte-${esc(p.slug)}">
      <div class="carte-visuel">${imgs.length
        ? `<img src="${esc(chemin(imgs[0].src))}" alt="" loading="lazy" decoding="async">`
        : couverture(p)}</div>
      <div class="carte-corps">
        <div class="carte-meta">
          <span class="gauche">${badge(p)}<span>${cadre(p, 'Cadre')}</span></span>
          <span>${champ(p.annee, 'Année')}</span>
        </div>
        <h3><a class="carte-lien" href="${urlProjet(p)}">${champ(p.titre, 'Nom du projet')}</a></h3>
        <p>${champ(p.resume, 'Résumé en une phrase')}</p>
        ${imgs.length ? blocChiffres(p) : ''}
        ${tagsTech(p.stack, 'Technos')}
        ${liens.length ? `<div class="carte-pied">${liens.join('')}</div>` : ''}
      </div>
    </article>`;
}

function construireCartes() {
  $('cartes').innerHTML = PROJETS.map(carteProjet).join('')
    + `<p class="sans-resultat" id="vide" hidden>Aucun projet ne correspond. <button type="button" data-reinit>Réinitialiser les filtres</button></p>`;
}

function correspond(p) {
  const g = GROUPES.find(x => x.id === etat.groupe);
  if (g.semestres && !g.semestres.includes(p.semestre)) return false;
  if (etat.tech && !p.stack.some(t => norm(t) === norm(etat.tech))) return false;
  if (etat.comp && !p.competences.includes(etat.comp)) return false;
  const q = norm(etat.texte);
  if (q) {
    const texte = norm([p.titre, p.resume, p.cadre, p.description, p.stack.join(' '), p.competences.map(nomComp).join(' ')].join(' '));
    if (!q.split(/\s+/).every(mot => texte.includes(mot))) return false;
  }
  return true;
}

// anime : les cartes glissent à leur nouvelle place (transition de vue), sinon elles apparaissent simplement
function appliquerFiltre(anime = true) {
  const maj = enTransition => {
    visibles = [];
    document.querySelectorAll('.carte').forEach(c => {
      const i = Number(c.dataset.i);
      const ok = correspond(PROJETS[i]);
      const etaitCache = c.hidden;
      c.hidden = !ok;
      if (ok) {
        visibles.push(i);
        if (etaitCache) c.classList.add('vu', enTransition ? 'direct' : 'entre');
      }
    });

    document.querySelectorAll('#filtres button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.groupe === etat.groupe)));
    document.querySelectorAll('button.tag[data-tech]').forEach(b => b.setAttribute('aria-pressed', String(Boolean(etat.tech) && norm(b.dataset.tech) === norm(etat.tech))));
    majCurseur();

    const actif = etat.groupe !== 'tous' || etat.texte || etat.tech || etat.comp;
    $('compte').textContent = actif ? `${visibles.length} sur ${PROJETS.length}` : pluriel(PROJETS.length, 'projet');
    $('vide').hidden = visibles.length > 0;

    const puces = [];
    if (etat.tech) puces.push(`<button type="button" class="puce" data-retirer="tech" aria-label="Retirer le filtre ${esc(etat.tech)}">Techno : ${esc(etat.tech)}${ICONES.x}</button>`);
    if (etat.comp) puces.push(`<button type="button" class="puce" data-retirer="comp" aria-label="Retirer le filtre ${esc(nomComp(etat.comp))}">Compétence : ${esc(nomComp(etat.comp))}${ICONES.x}</button>`);
    if (actif) puces.push('<button type="button" class="reinit" data-reinit>Tout réinitialiser</button>');
    $('puces').innerHTML = puces.join('');
  };
  if (anime) vueTransition('filtre', maj); else maj(false);
}

function reinitialiser() {
  Object.assign(etat, { groupe: 'tous', texte: '', tech: null, comp: null });
  $('recherche').value = '';
  appliquerFiltre();
}

// Filtre demandé dans l'adresse, depuis la page d'un projet : /?tech=Java#projets ou /?comp=realiser#projets
function lireParametres() {
  const params = new URLSearchParams(location.search);
  if (![...params.keys()].length) return;
  const tech = params.get('tech');
  if (tech) {
    const t = PROJETS.flatMap(p => p.stack).find(s => norm(s) === norm(tech));
    if (t) etat.tech = t;
  }
  const comp = params.get('comp');
  if (comp && COMPETENCES.some(c => c.id === comp)) etat.comp = comp;
  const groupe = params.get('groupe');
  if (groupe && GROUPES.some(g => g.id === groupe)) etat.groupe = groupe;
  try { history.replaceState(history.state, '', location.pathname + location.hash); } catch (e) {}
}

function construireBut() {
  $('but').innerHTML = COMPETENCES.map(c => {
    const liste = PROJETS.filter(p => p.competences.includes(c.id));
    const droite = liste.length
      ? `<ul class="tags">${liste.map(p => `<li><a class="tag-lien" href="${urlProjet(p)}">${esc(p.titre || 'Projet sans nom')}</a></li>`).join('')}</ul>
         <button type="button" class="lien-action petit" data-comp-filtre="${c.id}">Voir ces projets</button>`
      : '<p class="aucun">Pas encore de projet associé.</p>';
    return `
      <div class="but-ligne reveal">
        <span class="tuile${liste.length ? '' : ' vide'}" aria-hidden="true">${esc(c.nom.charAt(0))}</span>
        <div><h4>${esc(c.nom)}</h4><p class="long">${esc(c.long)}</p></div>
        <div class="but-projets">${droite}</div>
      </div>`;
  }).join('');
}

// Les tuiles du nom se retournent quand on les survole
function activerTuiles() {
  if (reduit) return;
  document.querySelectorAll('.nom .tuile').forEach(t => {
    t.addEventListener('pointerenter', () => {
      if (t.getAnimations().some(a => a.playState === 'running')) return;
      t.animate(
        [{ transform: 'perspective(30em) rotateX(0deg)' }, { transform: 'perspective(30em) rotateX(360deg)' }],
        { duration: 700, easing: 'cubic-bezier(.2,.7,.2,1)' }
      );
    });
  });
}

function initAccueil() {
  construireFiltres();
  lireParametres();
  construireCartes();
  construireBut();
  appliquerFiltre(false);
  majCurseur(false);
  activerTuiles();
  addEventListener('resize', () => majCurseur(false));
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => majCurseur(false));

  $('filtres').addEventListener('click', e => {
    const b = e.target.closest('button[data-groupe]');
    if (!b || b.dataset.groupe === etat.groupe) return;
    etat.groupe = b.dataset.groupe;
    appliquerFiltre();
  });

  let minuteurRecherche;
  $('recherche').addEventListener('input', e => {
    clearTimeout(minuteurRecherche);
    minuteurRecherche = setTimeout(() => { etat.texte = e.target.value; appliquerFiltre(false); }, 120);
  });
  $('recherche').addEventListener('keydown', e => {
    if (e.key === 'Escape') { e.target.value = ''; etat.texte = ''; appliquerFiltre(false); e.target.blur(); }
  });
  // Raccourci « / » pour aller directement à la recherche
  document.addEventListener('keydown', e => {
    if (e.key !== '/' || e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.target.closest('input, textarea, select, [contenteditable="true"]')) return;
    e.preventDefault();
    const champRecherche = $('recherche');
    const r = champRecherche.getBoundingClientRect();
    if (r.top < 0 || r.bottom > innerHeight) defiler($('projets'));
    champRecherche.focus({ preventScroll: true });
  });

  // Lueur qui suit la souris sur les cartes
  $('cartes').addEventListener('pointermove', e => {
    const c = e.target.closest('.carte');
    if (!c) return;
    const r = c.getBoundingClientRect();
    c.style.setProperty('--mx', `${e.clientX - r.left}px`);
    c.style.setProperty('--my', `${e.clientY - r.top}px`);
  });

  document.addEventListener('click', e => {
    const el = e.target.closest('button, a');
    if (!el) return;
    if (el.matches('[data-tech]')) {
      const t = el.dataset.tech;
      etat.tech = etat.tech && norm(etat.tech) === norm(t) ? null : t;
      appliquerFiltre();
      if (!el.closest('#projets')) defiler($('projets'));
    } else if (el.matches('[data-comp-filtre]')) {
      etat.comp = el.dataset.compFiltre;
      appliquerFiltre();
      defiler($('projets'));
    } else if (el.matches('[data-retirer]')) {
      etat[el.dataset.retirer] = null;
      appliquerFiltre();
    } else if (el.matches('[data-reinit]')) {
      reinitialiser();
    }
  });

  $('copier').addEventListener('click', async () => {
    const adresse = $('mail').textContent.trim();
    try {
      await navigator.clipboard.writeText(adresse);
      toast('Adresse copiée');
    } catch (err) {
      toast('Copie impossible, sélectionne l\'adresse à la main');
    }
  });
}

/* =====================================================================
   PAGE D'UN PROJET
   ===================================================================== */
function visuelProjet(p) {
  const imgs = imagesDe(p);
  if (!imgs.length) {
    const date = chiffresDe(p).length && rempli(p.chiffresDate) ? `<p class="galerie-bas releve">Chiffres relevés le ${esc(p.chiffresDate)}</p>` : '';
    return `<div class="projet-visuel"><div class="visuel-principal">${couverture(p)}</div>${date}</div>`;
  }
  const im = imgs[0];
  const legende = legendeImage(im);
  return `
    <figure class="projet-visuel">
      <div class="visuel-principal"><img id="galerie-img" src="${esc(chemin(im.src))}" alt="${esc(altImage(p, im))}" decoding="sync" fetchpriority="high"></div>
      ${imgs.length > 1 || legende ? `
      <div class="galerie-bas">
        <figcaption id="galerie-legende">${esc(legende)}</figcaption>
        ${imgs.length > 1 ? `<div class="vignettes" role="group" aria-label="Images du projet">
          ${imgs.map((x, k) => `<button type="button" class="vignette" data-vignette="${k}" aria-pressed="${k === 0}" aria-label="${esc(legendeImage(x) || 'Image ' + (k + 1))}"><img src="${esc(chemin(x.src))}" alt=""></button>`).join('')}
        </div>` : ''}
      </div>` : ''}
    </figure>`;
}

function ficheProjet(p) {
  const lignes = [
    ['Année', champ(p.annee, 'Année')],
    ['Équipe', champ(p.equipe, 'Taille')],
    ['Durée', champ(p.duree, 'Durée')],
    ['Technos', rempli(p.stack)
      ? `<ul class="tags">${p.stack.map(t => `<li><a class="tag" href="/?tech=${encodeURIComponent(t)}#projets" title="Voir les projets en ${esc(t)}">${esc(t)}</a></li>`).join('')}</ul>`
      : todo('Technos')],
    ['Compétences du BUT', rempli(p.competences)
      ? `<ul class="tags">${p.competences.map(id => `<li><a class="tag-lien" href="/?comp=${encodeURIComponent(id)}#projets" title="Voir les projets où j'ai travaillé cette compétence">${esc(nomComp(id))}</a></li>`).join('')}</ul>`
      : todo('Compétences BUT')],
  ];
  chiffresDe(p).forEach(c => lignes.push([esc(majuscule(c.label)), `<span class="chiffre">${rempli(c.valeur) ? esc(c.valeur) : todo('nombre')}</span>`]));
  if (p.code !== false) lignes.push(['Code', rempli(p.code) ? `<a href="${esc(p.code)}" target="_blank" rel="noopener">Voir sur GitHub</a>` : todo('Lien GitHub')]);
  if (rempli(p.demo)) lignes.push([rempli(p.demoLabel) ? 'Jeu' : 'Démo', `<a href="${esc(p.demo)}" target="_blank" rel="noopener">${esc(rempli(p.demoLabel) ? p.demoLabel : 'Ouvrir la démo')}</a>`]);
  return `<h2 class="cache">Fiche du projet</h2><dl>${lignes.map(([dt, dd]) => `<div><dt>${dt}</dt><dd>${dd}</dd></div>`).join('')}</dl>`;
}

function voisin(p, sens) {
  const imgs = imagesDe(p);
  return `
    <a class="voisin ${sens}" href="${urlProjet(p)}" rel="${sens === 'precedent' ? 'prev' : 'next'}" data-slug="${esc(p.slug)}">
      <div class="voisin-visuel" aria-hidden="true">${imgs.length ? `<img src="${esc(chemin(imgs[0].src))}" alt="" loading="lazy" decoding="async">` : couverture(p)}</div>
      <div><span class="voisin-sens">${sens === 'precedent' ? 'Projet précédent' : 'Projet suivant'}</span><span class="voisin-titre">${esc(p.titre || 'Projet sans nom')}</span></div>
    </a>`;
}

function pageProjet(p, i) {
  const n = PROJETS.length;
  const prec = PROJETS[(i - 1 + n) % n];
  const suiv = PROJETS[(i + 1) % n];
  const actions = [];
  if (rempli(p.demo)) actions.push(`<a class="btn btn-plein" href="${esc(p.demo)}" target="_blank" rel="noopener">${esc(libelleDemo(p))}${ICONES.sortie}</a>`);
  if (rempli(p.code)) actions.push(`<a class="btn btn-contour" href="${esc(p.code)}" target="_blank" rel="noopener">Voir le code sur GitHub${ICONES.sortie}</a>`);
  const voisins = n < 2 ? [] : prec === suiv ? [voisin(suiv, 'suivant')] : [voisin(prec, 'precedent'), voisin(suiv, 'suivant')];
  return `
    <div class="wrap projet">
      <a class="retour" href="/#projets">${ICONES.gauche}Tous les projets</a>
      <header class="projet-tete">
        <div class="carte-meta monte" style="--d:0"><span class="gauche">${badge(p)}<span>${cadre(p, 'Cadre')}</span></span></div>
        <h1 class="monte" style="--d:1">${champ(p.titre, 'Nom du projet')}</h1>
        <p class="projet-resume monte" style="--d:2">${champ(p.resume, 'Résumé en une phrase')}</p>
        ${actions.length ? `<div class="projet-actions monte" style="--d:3">${actions.join('')}</div>` : ''}
      </header>
      ${visuelProjet(p)}
      <div class="projet-corps">
        <div class="projet-texte">
          <section class="reveal"><h2>Le projet</h2><p>${champ(p.description, 'Ce que fait le projet, pour qui, dans quel contexte')}</p></section>
          <section class="reveal"><h2>Ce que j'ai fait</h2><p>${champ(p.role, "Ta part du travail, surtout si c'était en équipe")}</p></section>
          <section class="reveal"><h2>Ce que j'en retiens</h2><p>${champ(p.appris, 'Ce que tu as appris, ce qui a été difficile')}</p></section>
        </div>
        <aside class="projet-fiche reveal" aria-label="Fiche du projet">${ficheProjet(p)}</aside>
      </div>
      ${voisins.length ? `<nav class="voisins" aria-label="Autres projets">${voisins.join('')}</nav>
      <p class="astuce-clavier"><kbd>←</kbd> <kbd>→</kbd> pour passer d'un projet à l'autre</p>` : ''}
    </div>`;
}

function changerImage(p, k) {
  const im = imagesDe(p)[k];
  const principale = $('galerie-img');
  if (!im || !principale) return;
  principale.src = chemin(im.src);
  principale.alt = altImage(p, im);
  principale.classList.remove('change');
  void principale.offsetWidth;
  principale.classList.add('change');
  const legende = $('galerie-legende');
  if (legende) legende.textContent = legendeImage(im);
  document.querySelectorAll('.vignette').forEach(v => v.setAttribute('aria-pressed', String(Number(v.dataset.vignette) === k)));
}

function initProjet() {
  const zone = $('contenu');
  const i = PROJETS.findIndex(p => p.slug === document.body.dataset.slug);
  if (i < 0) {
    zone.innerHTML = `
      <div class="wrap projet">
        <a class="retour" href="/#projets">${ICONES.gauche}Tous les projets</a>
        <header class="projet-tete"><h1>Projet introuvable</h1><p class="projet-resume">Ce projet n'est plus dans la liste.</p></header>
      </div>`;
    return;
  }
  const p = PROJETS[i];
  document.title = `${p.titre || 'Projet'} – Adam Adnane`;
  zone.innerHTML = pageProjet(p, i);
  zone.addEventListener('click', e => {
    const v = e.target.closest('[data-vignette]');
    if (v) changerImage(p, Number(v.dataset.vignette));
  });
  // Flèches du clavier : projet précédent ou suivant
  document.addEventListener('keydown', e => {
    if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
    if (e.target.closest('input, textarea, select, [contenteditable="true"]')) return;
    const lien = document.querySelector(e.key === 'ArrowLeft' ? '.voisin.precedent' : '.voisin.suivant');
    if (lien) { e.preventDefault(); lien.click(); }
  });
}

/* =====================================================================
   PAGE INTROUVABLE (404)
   ===================================================================== */
function initIntrouvable() {
  const liste = $('liste-projets');
  if (liste) liste.innerHTML = PROJETS.map(p => `<li><a class="tag-lien" href="${urlProjet(p)}">${esc(p.titre || 'Projet sans nom')}</a></li>`).join('');
}

/* ---------- Démarrage ---------- */
initTheme();
initEntete();
if (PAGE === 'accueil') initAccueil();
else if (PAGE === 'projet') initProjet();
else if (PAGE === 'introuvable') initIntrouvable();
activerMenu();
activerApparitions();
compteurTodo();
auDefilement();
