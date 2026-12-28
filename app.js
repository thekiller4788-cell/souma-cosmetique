const $ = id => document.getElementById(id), racine = document.body.dataset.r;
const dt = n => String(n).replace('.', ',') + ' dt';
const esc = t => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

// Panier : { "produit|choix": quantite }, garde sur le telephone du client.
let panier = {};
function lire() {
  let v = {};
  try { v = JSON.parse(localStorage.getItem('panier')) || {}; } catch (e) { return; }
  panier = {};
  const anciens = { 'gloss-et-baume-a-levres|Gloss': 'gloss', 'gloss-et-baume-a-levres|Baume à lèvres': 'baume-a-levres', 'pack-musc-tahara': 'pack-musc-tahara|Framboise' }; // avant les trois senteurs, le pack etait le rose ; paniers d'avant la separation
  for (const [c, q] of Object.entries(v)) { const k = anciens[c] || c; if (Object.hasOwn(PRODUITS, k.split('|')[0]) && q >= 1) panier[k] = Math.min(99, (panier[k] || 0) + Math.floor(q)); }
}
function garder() { try { localStorage.setItem('panier', JSON.stringify(panier)); } catch (e) {} afficher(); }
function total() {
  const n = {};
  for (const [k, q] of Object.entries(panier)) { const s = k.split('|')[0]; n[s] = (n[s] || 0) + q; }
  return Object.entries(n).reduce((t, [s, q]) => { const x = PRODUITS[s]; return t + (x.d ? Math.floor(q / 2) * x.d + (q % 2) * x.p : q * x.p); }, 0)
    - Math.min(n.gloss || 0, n['baume-a-levres'] || 0) * 5; // un gloss + un baume : 15 dt les deux
}
const nom = k => { const [s, c] = k.split('|'); return PRODUITS[s].n + (c ? ' (' + c + ')' : ''); };
function ligne(k) {
  const [s, c] = k.split('|'), x = PRODUITS[s], n = esc(nom(k)), e = esc(k);
  return `<li><img src="img/p/${(x.c && x.c[c]) || x.i}.jpg" alt="" width="80" height="100"><div><b>${n}</b><span>${dt(x.p)}${x.d ? ', ou ' + dt(x.d) + ' les deux' : ''}</span></div>
  <div class="qte"><button type="button" data-k="${e}" data-d="-1" aria-label="Enlever un : ${n}">−</button><output>${panier[k]}</output><button type="button" data-k="${e}" data-d="1" aria-label="Ajouter un : ${n}">+</button></div></li>`;
}
function afficher() {
  document.querySelectorAll('[data-nb]').forEach(e => e.textContent = Object.values(panier).reduce((a, b) => a + b, 0));
  if (!$('panier')) return;
  const l = Object.keys(panier);
  $('f').hidden = !l.length;
  $('total').textContent = dt(total());
  $('panier').innerHTML = l.length ? '<ul>' + l.map(ligne).join('') + '</ul>' : '<p>Votre panier est vide.</p><p><a class="btn" href="index.html">Voir les produits</a></p>';
}
let minuteur;
function ajouter(k, q) {
  lire(); panier[k] = Math.min(99, (panier[k] || 0) + q); garder();
  $('info').innerHTML = esc(nom(k)) + ` ajouté. <a href="${racine}panier.html">Voir le panier</a>`;
  $('info').classList.add('ok');
  clearTimeout(minuteur); minuteur = setTimeout(() => $('info').classList.remove('ok'), 4000);
}
document.addEventListener('click', e => {
  const a = e.target.closest('[data-ajout]'), b = e.target.closest('[data-k]');
  if (a) ajouter(a.dataset.ajout, 1);
  if (b) {
    const { k, d } = b.dataset;
    lire(); panier[k] = Math.min(99, (panier[k] || 0) + Number(d)); if (panier[k] < 1) delete panier[k]; garder();
    const r = [...document.querySelectorAll('[data-k]')].find(x => x.dataset.k === k && x.dataset.d === d); if (r) r.focus();
  }
});
document.querySelectorAll('[data-fiche]').forEach(f => f.addEventListener('submit', e => {
  e.preventDefault();
  const d = new FormData(f), c = d.get('choix');
  ajouter(f.dataset.fiche + (c ? '|' + c : ''), Math.max(1, Math.min(99, parseInt(d.get('qte'), 10) || 1)));
}));

// la photo suit la senteur choisie
const voirChoix = () => document.querySelectorAll('input[data-img]:checked').forEach(r => { const p = document.querySelector('.photo'); p.src = r.dataset.img; p.alt = document.querySelector('h1').textContent + ', ' + r.value; });
document.addEventListener('change', e => { if (e.target.dataset.img) voirChoix(); });
addEventListener('pageshow', voirChoix);

// Recherche et rayons
if ($('q')) {
  const simple = t => t.normalize('NFD').replace(/[\u0300-\u036f\u064b-\u065f\u0640]/g, '').toLowerCase().replace(/ة/g, 'ه').replace(/ى/g, 'ي').replace(/[^a-z0-9\u0621-\u064a]+/g, ' ').trim();
  const filtrer = () => {
    const m = simple($('q').value).split(' ').filter(Boolean).map(x => x.replace(/^ال(?=..)/, '').replace(/^([\u0621-\u064a]{3,})ه$/, '$1')), actif = m.length > 0; let n = 0;
    document.querySelectorAll('#res article').forEach(a => { a.hidden = !m.every(x => a.dataset.q.includes(x)); if (!a.hidden) n++; });
    $('rayons').hidden = actif; $('res').hidden = $('nb').hidden = !actif; $('vide').hidden = !actif || n > 0;
    $('nb').textContent = n + (n > 1 ? ' produits' : ' produit');
  };
  $('q').addEventListener('input', filtrer);
  addEventListener('pageshow', filtrer);
}
// Commande sur WhatsApp
function commande() {
  const m = $('msg').value.trim();
  return 'Bonjour Souma !\nJe voudrais commander :\n' + Object.entries(panier).map(([k, q]) => `- ${q} x ${nom(k)}`).join('\n') + '\nTotal : ' + dt(total()) + (m ? '\n' + m : '');
}
if ($('f')) $('f').addEventListener('submit', e => {
  e.preventDefault();
  location.href = 'https://wa.me/' + new FormData($('f')).get('tel') + '?text=' + encodeURIComponent(commande());
});
addEventListener('pageshow', () => { lire(); afficher(); });
addEventListener('storage', () => { lire(); afficher(); });
// la categorie ouverte est visible dans la rangee, sur telephone
document.querySelectorAll('.filtres [aria-current]').forEach(x => { const f = x.parentElement; f.scrollLeft = x.offsetLeft - f.offsetLeft - 20; });
// pages.dev n'envoie pas le son par morceaux, et Safari (iPhone) en a besoin : la, on charge le message vocal en entier quand il devient visible
const sonEntier = (site, nav) => /\.pages\.dev$/.test(site) && /safari/i.test(nav) && !/chrome|chromium|android/i.test(nav);
function chargerSon(a) { return fetch(a.src).then(r => r.ok ? r.blob() : Promise.reject()).then(b => { if (a.paused) a.src = URL.createObjectURL(b); }).catch(() => {}); }
if (sonEntier(location.hostname, navigator.userAgent)) {
  const vu = new IntersectionObserver(l => l.forEach(x => { if (x.isIntersecting) { vu.unobserve(x.target); chargerSon(x.target); } }), { rootMargin: '200px' });
  document.querySelectorAll('.avis audio').forEach(a => vu.observe(a));
}
