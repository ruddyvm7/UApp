/* v2.9 · Política de contenidos (CSP): las tres páginas traen su política y no tienen código en línea, que la
   política bloquearía. También revisa que el código no arme HTML con manejadores en línea (onclick="…") ni enlaces
   «javascript:», que dejarían de funcionar. */
const fs = require('fs'), path = require('path');
const R = []; const ok = (n, c) => R.push((c ? '✅' : '❌') + ' ' + n);
const RAIZ = path.join(__dirname, '..', '..');
const leer = r => fs.readFileSync(path.join(RAIZ, r), 'utf8');
for (const [pagina, nombre] of [['index.html', 'La app'], ['panel-admin.html', 'El panel'], ['carga-2026/index.html', 'La coordinación'], ['demo/index.html', 'La versión de prueba']]) {
  const h = leer(pagina);
  const m = /<meta http-equiv="Content-Security-Policy" content="([^"]+)">/.exec(h);
  const script = m ? (/(?:^|;)\s*script-src ([^;]+)/.exec(m[1]) || [])[1] || '' : '';
  ok(nombre + ': trae su política de contenidos, antes de cualquier código', !!m && h.indexOf(m[0]) < h.search(/<script|<link rel="stylesheet"/));
  ok(nombre + ': la política no permite código en línea ni eval', !!script && !/unsafe-inline|unsafe-eval|\*/.test(script) && /object-src 'none'/.test(m[1]) && /base-uri 'self'/.test(m[1]));
  ok(nombre + ': sin código en línea (todo <script> trae src)', !/<script(?![^>]*\ssrc=)[^>]*>/i.test(h));
  ok(nombre + ': sin manejadores en línea (onclick=…)', !/\son[a-z]+\s*=\s*["']/i.test(h.replace(/<script[^>]*src=[^>]*><\/script>/g, '')));
}
const dirs = ['app', 'estudiar', 'envivo', 'respaldo', 'datos', 'panel', 'carga-2026', 'demo'];
const js = dirs.flatMap(d => fs.readdirSync(path.join(RAIZ, d)).filter(f => f.endsWith('.js')).map(f => d + '/' + f));
const malos = js.filter(f => /\son[a-z]+=\\?["']|javascript:/i.test(leer(f).replace(/\/\*[\s\S]*?\*\//g, '')));
ok('El código no arma HTML con manejadores en línea ni enlaces «javascript:» (' + js.length + ' archivos)', malos.length === 0 || (console.log('   en: ' + malos.join(', ')), false));
console.log(R.join('\n')); console.log('\n' + R.filter(x => x.startsWith('✅')).length + '/' + R.length + ' bien');
