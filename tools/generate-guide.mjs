// Génère le guide d'utilisation PDF de Studio Label.
// La sortie va dans le dossier build du projet : jamais dans le dossier de
// livraison client, dont les PDF sont geres par le studio.
// Usage : node tools/generate-guide.mjs
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { globSync } from 'node:fs';

const require = createRequire(import.meta.url);
const { jsPDF } = require('jspdf');

const OUT = 'K:/DEV/Studio_Label/build/Guide-d-utilisation-Studio-Label.pdf';

// Logo (PNG du logo principal Studio R Design)
function findLogo() {
  const roots = ['D:/00-NEXTCLOUD', 'D:/01-Téléchargement', 'D:/'];
  for (const root of roots) {
    try {
      const hits = globSync('**/*Logo Icone*.png', { cwd: root, nodir: true }).slice(0, 40);
      for (const h of hits) {
        if (h.includes('blue-white_1Logo')) return path.join(root, h);
      }
    } catch {
      /* ignore */
    }
  }
  return null;
}

const logoPath = findLogo();
let LOGO = null;
if (logoPath) {
  const buf = fs.readFileSync(logoPath);
  // Dimensions PNG (en-tete IHDR) pour conserver le ratio
  const w = buf.readUInt32BE(16);
  const h = buf.readUInt32BE(20);
  LOGO = {
    data: 'data:image/png;base64,' + buf.toString('base64'),
    ratio: h / w,
    path: logoPath,
  };
  console.log('logo:', logoPath, `${w}x${h}`);
} else {
  console.log('logo introuvable (PDF sans logo)');
}

const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
const W = 210;
const H = 297;
const M = 16;
const CW = W - 2 * M;
const BLUE = [59, 155, 255];
const DARK = [23, 29, 38];
const GRAY = [90, 100, 112];
const LIGHT = [240, 244, 248];

let y = M;
let page = 1;

function footer() {
  doc.setDrawColor(...LIGHT);
  doc.line(M, H - 16, W - M, H - 16);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(...GRAY);
  doc.text('Guide d utilisation - Studio Label v1.0 - Studio R Design', M, H - 10);
  doc.text(`${page}`, W - M, H - 10, { align: 'right' });
}

function newPage() {
  footer();
  doc.addPage();
  page += 1;
  y = M;
}

function need(h) {
  if (y + h > H - 22) newPage();
}

function h1(text) {
  need(16);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(17);
  doc.setTextColor(...DARK);
  doc.text(text, M, y + 6);
  y += 11;
  doc.setDrawColor(...BLUE);
  doc.setLineWidth(0.6);
  doc.line(M, y, M + 18, y);
  y += 6;
}

function h2(text) {
  need(12);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11.5);
  doc.setTextColor(...BLUE);
  doc.text(text, M, y + 4);
  y += 7;
}

function p(text, size = 9.5) {
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(size);
  doc.setTextColor(...DARK);
  const lines = doc.splitTextToSize(text, CW);
  need(lines.length * (size * 0.42) + 2);
  doc.text(lines, M, y);
  y += lines.length * (size * 0.42) + 2.5;
}

function bullet(text, size = 9.5) {
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(size);
  doc.setTextColor(...DARK);
  const lines = doc.splitTextToSize(text, CW - 7);
  need(lines.length * (size * 0.42) + 2);
  doc.setFillColor(...BLUE);
  doc.circle(M + 1.4, y - 1.1, 0.85, 'F');
  doc.text(lines, M + 5, y);
  y += lines.length * (size * 0.42) + 2;
}

function step(num, title, text) {
  need(26);
  doc.setFillColor(...LIGHT);
  doc.roundedRect(M, y, CW, 21, 2, 2, 'F');
  doc.setFillColor(...BLUE);
  doc.circle(M + 7.5, y + 7.5, 4.2, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.setTextColor(255, 255, 255);
  doc.text(String(num), M + 7.5, y + 10.2, { align: 'center', baseline: 'middle' });
  doc.setTextColor(...DARK);
  doc.setFontSize(10.5);
  doc.text(title, M + 15, y + 8);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.8);
  doc.setTextColor(...GRAY);
  const lines = doc.splitTextToSize(text, CW - 20);
  doc.text(lines.slice(0, 2), M + 15, y + 13.5);
  y += 25;
}

function table(rows, headers) {
  const colW = [18, 34, 40, CW - 92];
  need(12);
  doc.setFillColor(...DARK);
  doc.rect(M, y, CW, 9, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.8);
  doc.setTextColor(255, 255, 255);
  let cx = M + 4;
  headers.forEach((hd, i) => {
    doc.text(hd, cx, y + 6);
    cx += colW[i];
  });
  y += 9;
  rows.forEach((r, idx) => {
    if (idx % 2 === 0) {
      doc.setFillColor(...LIGHT);
      doc.rect(M, y, CW, 9, 'F');
    }
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.8);
    doc.setTextColor(...DARK);
    cx = M + 4;
    r.forEach((cell, i) => {
      doc.text(String(cell), cx, y + 6);
      cx += colW[i];
    });
    y += 9;
  });
  y += 4;
}

// --- Couverture ---
doc.setFillColor(...DARK);
doc.rect(0, 0, W, 92, 'F');
if (LOGO) {
  try {
    const lw = 54;
    const lh = lw * LOGO.ratio;
    doc.addImage(LOGO.data, 'PNG', M, 16, lw, lh, undefined, 'FAST');
  } catch {
    /* logo ignore */
  }
}
doc.setFont('helvetica', 'normal');
doc.setFontSize(13);
doc.setTextColor(...BLUE);
doc.text('Guide d utilisation', M, 84);
doc.setFont('helvetica', 'bold');
doc.setFontSize(21);
doc.setTextColor(255, 255, 255);
doc.text('Studio Label', M, 96);
doc.setFontSize(10);
doc.setTextColor(200, 208, 216);
doc.text('Editeur d etiquettes A4 multi-formats - Version 1.0', M, 104);
y = 118;

p(
  'Studio Label est une application locale de creation d etiquettes A4. Elle fonctionne hors ligne, sans compte et sans connexion Internet : les polices japonaises sont integrees. Ce guide accompagne l installation, la mise en page, puis l export et l impression.'
);

// --- 1. Installation ---
h1('1. Installation');

h2('Windows');
step(1, 'Lancer l installateur', 'Double-cliquez sur « Studio Label_1.0.0_x64-setup.exe » dans le dossier Studio_Label_Windows.');
step(2, 'Installer', 'Cliquez sur « Installer », puis sur « Lancer Studio Label ». L installation se fait pour l utilisateur connecte : aucun droit administrateur n est demande.');
step(3, 'Lancer plus tard', 'Un raccourci est cree sur le bureau et dans le menu Demarrer.');

h2('macOS (Apple Silicon, macOS 11 ou superieur)');
step(1, 'Ouvrir l image disque', 'Double-cliquez sur « Studio Label_1.0.0_aarch64.dmg » dans le dossier Studio_Label_macOS.');
step(2, 'Installer l application', 'Glissez l icone « Studio Label » dans le dossier « Applications », puis ejectez l image disque (Cmd + E).');
step(3, 'Ouvrir Studio Label', 'Double-cliquez sur « Studio Label » dans le dossier Applications. Astuce : glissez son icone dans le Dock pour un lancement en un clic.');

h2('Si macOS refuse la premiere ouverture');
p(
  'macOS applique un controle de quarantaine a tous les fichiers telecharges par un navigateur. Pour lever ce blocage : Systeme > Confidentialite et securite > « Ouvrir quand meme », ou dans le Terminal : xattr -dr com.apple.quarantine "/Applications/Studio Label.app". Cette manipulation n est necessaire qu une fois. Elle est inutile si le fichier est transmis par AirDrop ou cle USB.'
);

// --- 2. Prise en main ---
h1('2. Premier lancement');
step(1, 'Choisir un format', 'Dans la liste « Format », selectionnez la dimension d etiquette souhaitee.');
step(2, 'Saisir le texte', 'Cliquez dans une cellule et tapez ou collez votre texte. Les caracteres japonais sont pris en charge.');
step(3, 'Mettre en forme', 'Ajustez la police, la taille, l alignement et les reperes de coupe dans la barre d outils.');
step(4, 'Exporter', 'Cliquez sur « Exporter PDF », « JPEG » ou « Imprimer ». Une notification confirme chaque export.');

// --- 3. Formats ---
h1('3. Les 5 formats');
p('Chaque modele est pre-calibre pour une feuille A4 et remplit la page au maximum :');
table(
  [
    ['5 x 2 cm', '50 x 20 mm', '56', ''],
    ['4 x 2 cm', '40 x 20 mm', '70', ''],
    ['3,5 x 2 cm', '35 x 20 mm', '84', ''],
    ['3 x 1,5 cm', '30 x 15 mm', '133', ''],
    ['2,3 x 1 cm', '23 x 10 mm', '261', ''],
  ],
  ['Format', 'Cellule', 'Par page', '']
);
p(
  'La ligne d information situee au-dessus de la feuille affiche en direct la taille de la grille, la taille de la cellule et la marge appliquee.'
);

// --- 4. Barre d'outils ---
h1('4. La barre d outils');

h2('Ligne 1 - Format et actions');
bullet('Format : choix du modele d etiquettes.');
bullet('Dupliquer #1 : copie l etiquette 1 sur toute la planche.');
bullet('Style → Toutes : applique le style de la cellule active a toutes les etiquettes, sans modifier le texte.');
bullet('Sauvegarder / Charger : export (boite « Enregistrer sous ») et import d une planche au format .json.');
bullet('Effacer : vide le texte du format courant, avec confirmation.');
bullet('Exporter PDF / JPEG / Imprimer : production de la planche.');
bullet('? : aide integrée, version et contacts.');

h2('Ligne 2 - Edition');
bullet('Police, taille, interligne, alignement horizontal et vertical, marge interne : reglages appliques a toute la cellule active.');
bullet('Par defaut, le texte est centre horizontalement et verticalement (Milieu).');
bullet('B, I et U s appliquent a la selection ; « Normal » retire gras, italique et souligne sans toucher a l alignement.');
bullet('« Collage sans mise en forme » colle du texte brut, sans les styles web du document source.');

h2('Ligne 3 - Affichage');
bullet('Sans marge / Marge : position de la grille sur la feuille.');
bullet('Decoupe : Pointilles, Fins continus, Croix ou Masques.');
bullet('Zoom : de 50 % a 200 %, plus le mode « Pleine page ».');

// --- 5. Position et coupe ---
h1('5. Position, marge et traits de coupe');
h2('Position de la grille');
bullet('« Sans marge » (par defaut) : la grille est collee en haut a gauche, la 1re cellule a 0 mm du bord. Une icone fleche signale ce mode.');
bullet('« Marge 1 mm » a « Marge 5 mm » : la grille est decalee vers l interieur d autant de millimetres, a l identique a gauche et en haut. Ce reglage compense les imprimantes qui rognent les bords.');
h2('Traits de coupe');
bullet('Pointilles : traits fins en pointilles (defaut). Fins continus : traits continus gris clair.');
bullet('Croix : petites croix aux intersections. Masques : aucun repere.');
bullet('En mode « Sans marge », aucun trait n apparait sur le bord haut ni sur le bord gauche ; en mode « Croix », le bord haut garde les traits verticaux et le bord gauche les traits horizontaux.');
bullet('Le cadre de selection de la cellule, son numero et le fond de survol ne sont jamais imprimes.');

// --- 6. Export ---
h1('6. Export, impression et sauvegarde');
bullet('Exporter PDF : page A4 aux dimensions exactes, avec reperes vectoriels. C est le rendu le plus net.');
bullet('JPEG : image de la planche avec les mêmes reperes.');
bullet('Imprimer : seule la planche A4 est imprimee, sans l interface ni le cadre de selection.');
bullet('Dans la boite d impression : Format A4, Echelle 100 % (jamais « Ajuster a la page »), Marges : Aucune.');
bullet('Fichiers nommes etiquettes-a4-<format>-sans-marge-<date>.pdf / .jpg, ou -marge-<N>mm- si une marge est active.');
bullet('Sauvegarder ouvre la boite « Enregistrer sous » et ecrit la planche complete au format .json ; Charger la restaure apres confirmation.');

// --- 7. Aide / support ---
h1('7. Aide et support');
p('Le menu « ? » de la barre d outils ouvre l aide integrée : logo, version, reglages d impression et contacts.');
doc.setFillColor(...LIGHT);
doc.roundedRect(M, y, CW, 22, 2, 2, 'F');
doc.setFont('helvetica', 'bold');
doc.setFontSize(11);
doc.setTextColor(...DARK);
doc.text('Besoin d aide ?', M + 6, y + 8);
doc.setFont('helvetica', 'normal');
doc.setFontSize(9.5);
doc.setTextColor(...GRAY);
doc.text('Studio R Design - www.studiordesign.fr - contact@studiordesign.fr', M + 6, y + 15);
y += 28;

footer();
fs.mkdirSync(path.dirname(OUT), { recursive: true });
doc.save(OUT);
console.log('Guide PDF genere :', OUT, '-', doc.getNumberOfPages(), 'pages');
