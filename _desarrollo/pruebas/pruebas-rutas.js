/* v2.9.1 · Rutas a archivos del propio sitio: cada url(…) de las hojas de estilo y cada src/href local de las páginas
   apunta a un archivo que existe. En la v2.9, al pasar el estilo de index.html a app/base.css, la letra quedó como
   url(fuentes/…) —que desde app/ se lee app/fuentes/— y miuapp.cl se vio con la letra del sistema sin que nada fallara. */
const fs = require('fs'), path = require('path');
const R = []; const ok = (n, c) => R.push((c ? '✅' : '❌') + ' ' + n);
const RAIZ = path.join(__dirname, '..', '..');
const existe = r => { try { return fs.statSync(path.join(RAIZ, r)).isFile(); } catch (_) { return false; } };
const local = u => u && !/^(?:[a-z]+:|\/\/|#|data:)/i.test(u);
const sinConsulta = u => u.split(/[?#]/)[0];

const css = [];
(function buscar(d) {
  for (const f of fs.readdirSync(path.join(RAIZ, d), { withFileTypes: true })) {
    if (f.name.startsWith('.') || ['node_modules', '_desarrollo'].includes(f.name)) continue;
    const r = d ? d + '/' + f.name : f.name;
    if (f.isDirectory()) buscar(r); else if (f.name.endsWith('.css')) css.push(r);
  }
})('');
let urls = 0; const rotasCss = [];
for (const f of css) {
  const texto = fs.readFileSync(path.join(RAIZ, f), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
  for (const m of texto.matchAll(/url\(\s*['"]?([^'")]+)['"]?\s*\)/g)) {
    if (!local(m[1])) continue;
    urls++;
    const destino = path.posix.normalize(path.posix.join(path.posix.dirname(f), sinConsulta(m[1])));
    if (!existe(destino)) rotasCss.push(f + ' → ' + m[1]);
  }
}
ok('Hojas de estilo: las ' + urls + ' rutas url(…) locales de ' + css.length + ' archivos llevan a un archivo que existe',
  urls > 0 && (rotasCss.length === 0 || (console.log('   rotas: ' + rotasCss.join(', ')), false)));

for (const pagina of ['index.html', 'panel-admin.html', 'carga-2026/index.html', 'demo/index.html']) {
  const h = fs.readFileSync(path.join(RAIZ, pagina), 'utf8').replace(/<!--[\s\S]*?-->/g, '');
  const rotas = []; let n = 0;
  for (const m of [...h.matchAll(/\s(?:src|href)="([^"]+)"/g), ...h.matchAll(/url\(\s*['"]?([^'")]+)['"]?\s*\)/g)]) {
    if (!local(m[1]) || m[1].endsWith('/')) continue;
    n++;
    /* la versión de prueba (demo/) carga los archivos de la app con rutas desde la raíz: /app/… */
    const destino = m[1].startsWith('/') ? path.posix.normalize(sinConsulta(m[1]).slice(1)) : path.posix.normalize(path.posix.join(path.posix.dirname(pagina), sinConsulta(m[1])));
    if (!existe(destino)) rotas.push(m[1]);
  }
  ok(pagina + ': sus ' + n + ' archivos locales (src/href) existen', n > 0 && (rotas.length === 0 || (console.log('   rotas: ' + rotas.join(', ')), false)));
}

/* La letra que se precarga en index.html es la misma que usa @font-face (si no, se baja dos veces o no se usa) */
const idx = fs.readFileSync(path.join(RAIZ, 'index.html'), 'utf8');
const pre = (/<link rel="preload" href="([^"]+\.woff2)"/.exec(idx) || [])[1] || '';
const base = fs.readFileSync(path.join(RAIZ, 'app/base.css'), 'utf8');
const caras = [...base.matchAll(/url\(([^)]+\.woff2)\)/g)].map(m => path.posix.normalize(path.posix.join('app', m[1])));
ok('La letra precargada (' + pre + ') es una de las que declara app/base.css', !!pre && caras.includes(path.posix.normalize(pre)));

console.log(R.join('\n')); console.log('\n' + R.filter(x => x.startsWith('✅')).length + '/' + R.length + ' bien');
