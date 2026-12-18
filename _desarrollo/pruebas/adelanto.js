/* La versión de prueba puede ir una versión adelante de la app (_desarrollo/demo/adelanto.py). Las pruebas de la versión
   más nueva leen por aquí: si hay adelanto, su página y sus archivos; si no, los de la app. Así el mismo archivo de
   pruebas sirve mientras la versión está solo en la prueba y también cuando ya llegó a la app. */
const fs = require('fs'), path = require('path'), crypto = require('crypto'), { execFileSync } = require('child_process');
const RAIZ = path.join(__dirname, '..', '..');
const PAGINA = path.join(RAIZ, '_desarrollo', 'demo', 'adelanto', 'index.html'), ARCHIVOS = path.join(RAIZ, 'demo', 'adelanto');
const hay = fs.existsSync(PAGINA);
/* ¿este archivo de la app viene en el adelanto? */
const trae = r => hay && fs.existsSync(path.join(ARCHIVOS, r));
/* dónde está el archivo que corresponde a la versión más nueva */
const ruta = r => r === 'index.html' ? (hay ? PAGINA : path.join(RAIZ, r)) : path.join(trae(r) ? ARCHIVOS : RAIZ, r);
const leer = r => fs.readFileSync(ruta(r), 'utf8');
/* la misma huella que versionar.py, armar-demo.py y sw.js (SHA-1, 12 caracteres) */
const huella = r => crypto.createHash('sha1').update(fs.readFileSync(ruta(r))).digest('hex').slice(0, 12);
function archivos(dir = ARCHIVOS, base = '') {
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap(e => e.isDirectory() ? archivos(path.join(dir, e.name), base + e.name + '/') : [base + e.name]).sort();
}
/* la página armada para jsdom con la versión más nueva: trabajo.html o, con adelanto, trabajo-adelanto.html (se rehace cada vez) */
function pagina() {
  if (!hay) return path.join(__dirname, 'trabajo.html');
  execFileSync(process.execPath, [path.join(__dirname, 'armar-prueba.js'), '--adelanto'], { stdio: 'ignore' });
  return path.join(__dirname, 'trabajo-adelanto.html');
}
module.exports = { RAIZ, hay, trae, ruta, leer, huella, archivos, pagina };
