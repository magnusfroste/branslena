/* verify.cjs – kontrollerar Bränslenas faktaunderlag, svarslogik och rösttäckning.
   Kör: node verify.cjs */
const fs = require('fs');
const path = require('path');
require('./public/data.js');
const D = globalThis.LF;
const fel = [];

/* handskrivet facit, oberoende av data.js: rätt svar först i varje rad */
const FACIT = [
  ['Bränslen', 'Mineraler', 'Metaller'],
  ['Olja', 'Ved', 'Biogas'],
  ['Ved', 'Kol', 'Olja'],
  ['Fossila bränslen', 'Förnybara bränslen', 'Konstgjorda bränslen'],
  ['Biogas', 'Bensin', 'Fotogen'],
  ['Syre', 'Kväve', 'Vatten'],
  ['Koldioxid och vatten', 'Kväve och helium', 'Bara värme'],
  ['Förbränning', 'Fotosyntes', 'Avdunstning'],
  ['Bilar och andra fordon', 'Att värma hus med ved', 'Att baka bröd'],
  ['Den blir värme och ljus', 'Den försvinner helt', 'Den blir vatten'],
  ['Koldioxid', 'Syre', 'Kväve'],
  ['De släpper ut koldioxid som varit bunden i marken länge', 'De gör luften kallare', 'De tar upp koldioxid ur luften'],
  ['De tar inte slut och kan odlas igen', 'De är alltid gratis', 'De bildar inget vatten'],
  ['Koldioxid', 'Kol', 'Bensin'],
  ['Åka buss eller cykla i stället för bil', 'Låta lamporna lysa hela dagen', 'Elda mer ved ute']
];

const alla = [];
D.nivaer.forEach((nv, ni) => {
  if (nv.uppgifter.length !== 5) fel.push(`nivå ${ni + 1}: ${nv.uppgifter.length} uppgifter, väntat 5`);
  nv.uppgifter.forEach((u, ui) => {
    alla.push(u);
    const i = ni * 5 + ui;
    if (u.svar.length !== 3) fel.push(`uppgift ${i + 1}: ${u.svar.length} svar`);
    if (u.ratt !== 0) fel.push(`uppgift ${i + 1}: rätt index ${u.ratt}, väntat 0`);
    if (JSON.stringify(u.svar) !== JSON.stringify(FACIT[i])) fel.push(`uppgift ${i + 1}: svaren stämmer inte med facit`);
    if (new Set(u.svar).size !== u.svar.length) fel.push(`uppgift ${i + 1}: dubbelt svar`);
    const ratt = u.svar[u.ratt];
    if (u.q.toLowerCase().includes(ratt.toLowerCase())) fel.push(`uppgift ${i + 1}: svaret står i frågan`);
    if (!u.bra || u.bra.length < 25) fel.push(`uppgift ${i + 1}: förklaringen är för kort`);
    if (!u.fel2 || u.fel2.length < 20) fel.push(`uppgift ${i + 1}: fel-förklaringen är för kort`);
    if (!/^[A-ZÅÄÖ]/.test(u.q) || !u.q.trim().endsWith('?')) fel.push(`uppgift ${i + 1}: frågan är inte en fråga`);
  });
});
if (alla.length !== 15) fel.push(`antal uppgifter ${alla.length}, väntat 15`);

/* fakta: de påståenden appen bygger på */
const text = alla.map((u) => u.bra + ' ' + u.fel2).join(' ');
if (!/kol, olja och naturgas/i.test(text)) fel.push('kol, olja och naturgas nämns inte som fossila');
if (!/koldioxid/i.test(text)) fel.push('koldioxid nämns inte');
if (!/förnybar/i.test(text)) fel.push('förnybar nämns inte');
if (!/syre/i.test(text)) fel.push('syre nämns inte vid förbränning');
const scener = D.nivaer.map((n) => n.scen);
if (JSON.stringify(scener) !== JSON.stringify(['kalla', 'forbranning', 'miljo'])) fel.push('scenerna är inte kalla/forbranning/miljo');
const appjs = fs.readFileSync(path.join(__dirname, 'public/app.js'), 'utf8');
['ritaKalla', 'ritaForn', 'ritaMiljo'].forEach((f) => { if (!appjs.includes('function ' + f)) fel.push(`${f} saknas i app.js`); });

/* rösttäckning: varje mening appen säger ska ha en mp3-fil */
const stemmer = JSON.parse(fs.readFileSync(path.join(__dirname, 'stemmer.json'), 'utf8'));
const lines = fs.readFileSync(path.join(__dirname, 'public/ljud/lines.js'), 'utf8');
const ROST = JSON.parse(lines.replace(/^window\.__ROST = /, '').replace(/;\s*$/, ''));
const sag = new Set(Object.values(D.FRASER));
D.nivaer.forEach((nv) => {
  sag.add(nv.intro); sag.add(nv.fel1);
  nv.uppgifter.forEach((u) => { sag.add(u.q); sag.add(u.bra); sag.add(u.fel2); });
});
sag.forEach((t) => { if (!ROST[t]) fel.push(`saknar mp3: ${t.slice(0, 60)}`); });
Object.keys(ROST).forEach((t) => { if (!sag.has(t)) fel.push(`mp3 utan mening: ${t.slice(0, 60)}`); });
if (stemmer.length !== Object.keys(ROST).length) fel.push('stemmer.json och lines.js är olika stora');
const mp3 = fs.readdirSync(path.join(__dirname, 'public/ljud')).filter((f) => f.endsWith('.mp3'));
Object.values(ROST).forEach((id) => { if (!mp3.includes(id + '.mp3')) fel.push(`fil saknas: ${id}.mp3`); });

/* ingen talsyntes någonstans i koden */
['public/app.js', 'public/index.html', 'public/data.js'].forEach((f) => {
  const txt = fs.readFileSync(path.join(__dirname, f), 'utf8');
  if (txt.includes('speechSynthesis')) fel.push(`${f} innehåller speechSynthesis`);
});

/* Lgr22-citatet ordagrant i index.html */
const html = fs.readFileSync(path.join(__dirname, 'public/index.html'), 'utf8');
const citat = 'Fossila och förnybara bränslen och deras påverkan på klimatet.';
if (!html.includes(citat)) fel.push('Lgr22-citatet står inte ordagrant i index.html');
if (!html.includes('KE.4-6.1.6')) fel.push('Lgr22-koden saknas i index.html');
if (!html.includes('kotten.js')) fel.push('kotten.js saknas');

console.log(fel.length ? 'FEL:\n' + fel.join('\n') : `0 fel – ${alla.length} uppgifter, ${Object.keys(ROST).length} röster`);
process.exit(fel.length ? 1 : 0);
