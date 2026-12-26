// Catalogue Souma. Pour ajouter un produit : copier une ligne et mettre la photo dans img/p/.
// [photo, nom, description, contenance, contenu, format]
//   contenu : pour un lot, la liste de TOUS ses produits, [nom, détail] pour chacun
//   format  : 'lot' (photo + liste côte à côte), 'wide' (photo large) ou rien
const rayons = [
  ['packs', 'Nos packs', [
    ['louban', 'Pack Louban, soin du visage', 'Routine complète à l’oliban (louban), 4 produits :', '', [
      ['1. Gel nettoyant', 'nettoie la peau en douceur'],
      ['2. Sérum', 'hydrate la peau'],
      ['3. Crème', 'nourrit et adoucit'],
      ['4. Masque, offert', 'pour l’éclat du teint'],
    ], 'lot'],
    ['pack-sidr', 'Pack Sidr, cheveux gras', 'Pour cheveux gras et sujets à la chute, 3 produits :', '', [
      ['1. Shampoing', 'eau de sidr, huile de sidr et huile de ricin'],
      ['2. Sérum', 'vitamine E et glycérine'],
      ['3. Masque, 250 g', 'huile de coco, argile verte et vitamine E'],
    ], 'lot'],
  ]],
  ['cheveux', 'Cheveux', [
    ['avocat', 'Duo Avocat, cheveux secs', '2 produits :', '', [
      ['1. Masque, 250 g', 'huile de coco, argile verte et vitamine E'],
      ['2. Sérum, 100 ml', 'vitamines E et B5'],
    ], 'lot'],
    ['anti-poux', 'Kit anti-poux', '3 pièces :', '', [
      ['1. Shampoing anti-poux', ''],
      ['2. Sérum anti-poux', ''],
      ['3. Peigne fin', ''],
    ], 'lot'],
    ['aloe', 'Duo Aloe vera, cheveux rêches', '2 produits :', '', [
      ['1. Masque', 'huile de coco, argile verte et vitamine E'],
      ['2. Sérum', 'à l’aloe vera'],
    ]],
    ['gras', 'Shampoing cheveux gras', 'Vendu seul. Eau de sidr, huile de ricin, miel, grenade et clou de girofle.', '500 ml'],
    ['secs', 'Shampoing cheveux secs', 'À l’eau de fleur d’oranger, riche en huiles naturelles.'],
    ['ortie', 'Shampoing à l’ortie, cheveux abîmés', 'À l’eau d’ortie, riche en huiles naturelles. Pour cheveux cassants.'],
  ]],
  ['visage', 'Visage et maquillage', [
    ['argile', 'Masque à l’argile', 'Pot de 250 ml. Composition :', '', [
      ['Argile', ''],
      ['Romarin', ''],
      ['Vitamine E', ''],
    ], 'lot'],
    ['gloss', 'Gloss et baume à lèvres', '2 produits :', '', [
      ['1. Gloss, 10 ml', 'teinté'],
      ['2. Baume', 'hydratant, existe aussi à la lavande et au beurre de karité'],
    ], 'lot'],
    ['nettoyant', 'Gel nettoyant aloe vera', 'Aloe vera, eau de rose, banane et vitamines. Convient aux peaux sensibles.', '250 ml'],
    ['demaquillant', 'Lait démaquillant', 'Eau de fleur d’oranger, huiles d’amande et d’olive. Tous types de peau.', '200 g'],
    ['anticerne', 'Anticerne', 'Contour des yeux à l’huile de café, eau de rose, collagène et vitamines.'],
    ['mascara', 'Mascara bio', 'Noir et volume.'],
  ]],
  ['corps', 'Corps, parfums et plus', [
    ['douche', 'Gel douche', 'Trois versions au choix : jaune, verte ou rose.'],
    ['massage', 'Gel de massage', 'Eau de menthe et de menthe pouliot, camphre.', '250 g'],
    ['lunettes', 'Spray nettoyant lunettes', 'Pour nettoyer les lunettes et l’écran du téléphone.'],
  ]],
];

const $ = id => document.getElementById(id);
const choisis = new Set();

$('rayons').innerHTML = rayons.map(([id, titre, produits]) => `
  <section class="rayon" id="${id}">
    <h3>${titre}</h3>
    <div class="grille">
      ${produits.map(([photo, nom, texte, taille, contenu, format]) => `
        <article class="${format || ''}">
          <img src="img/p/${photo}.jpg" alt="${nom} Souma" loading="lazy">
          <h4>${nom}</h4>
          <p>${texte}${taille ? ` <span>${taille}</span>` : ''}</p>
          ${contenu ? `<ul>${contenu.map(([n, d]) => `<li><b>${n}</b>${d}</li>`).join('')}</ul>` : ''}
          <button type="button" data-nom="${nom}" aria-pressed="false">Ajouter</button>
        </article>`).join('')}
      ${id === 'corps' ? `
        <article class="parfums">
          <h4>Nos parfums</h4>
          <p>Souma propose aussi des parfums. Demandez-nous ceux qui sont disponibles.</p>
          <button type="button" data-nom="Parfums (disponibilité)" aria-pressed="false">Ajouter</button>
        </article>` : ''}
    </div>
  </section>`).join('');

function rafraichir() {
  document.querySelectorAll('[data-nom]').forEach(b => {
    const oui = choisis.has(b.dataset.nom);
    b.setAttribute('aria-pressed', oui);
    b.textContent = oui ? 'Ajouté, retirer' : 'Ajouter';
    b.setAttribute('aria-label', (oui ? 'Retirer ' : 'Ajouter ') + b.dataset.nom);
  });
  const n = choisis.size;
  $('sel').innerHTML = n
    ? '<ul>' + [...choisis].map(p => `<li>${p}<button type="button" data-retirer="${p}" aria-label="Retirer ${p}">Retirer</button></li>`).join('') + '</ul>'
    : '<p>Aucun produit choisi. <a href="#produits">Voir les produits</a>, ou écrivez simplement votre message.</p>';
  $('barre').hidden = !n;
  $('barre').textContent = n + (n > 1 ? ' produits choisis' : ' produit choisi') + ' : commander';
}

document.addEventListener('click', e => {
  const b = e.target.closest('[data-nom],[data-retirer]');
  if (!b) return;
  const nom = b.dataset.nom || b.dataset.retirer;
  if (!choisis.delete(nom)) choisis.add(nom);
  rafraichir();
});

$('f').addEventListener('submit', e => {
  e.preventDefault();
  const msg = $('msg').value.trim();
  let t = 'Bonjour Souma !';
  if (choisis.size) t += '\nJe voudrais commander :\n' + [...choisis].map(p => '- ' + p).join('\n');
  if (msg) t += '\n' + msg;
  if (!choisis.size && !msg) t += ' Je voudrais des informations sur vos produits.';
  location.href = 'https://wa.me/' + new FormData($('f')).get('tel') + '?text=' + encodeURIComponent(t);
});

// Le bouton flottant disparaît quand le formulaire est à l'écran.
new IntersectionObserver(([x]) => $('barre').classList.toggle('cache', x.isIntersecting)).observe($('f'));

$('y').textContent = new Date().getFullYear();
rafraichir();
