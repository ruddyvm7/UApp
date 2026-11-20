// Comprueba en LeyChile (BCN) que cada artículo citado por los mazos contiene las palabras esperadas: checks.py arma el script para un código
// y se pega en la consola de la página del código en bcn.cl/leychile, ya cargada completa (usado en la v2.9.1).
const C=__CHECKS__;
const N=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/\s+/g,' ');
async function cargar(){let L=[];for(let i=0;i<80;i++){document.querySelectorAll('*').forEach(e=>{if(e.scrollHeight>e.clientHeight+50&&getComputedStyle(e).overflowY!='visible')e.scrollTop=e.scrollHeight});window.scrollTo(0,document.body.scrollHeight);await new Promise(r=>setTimeout(r,600));L.push(document.body.innerText.length);if(i>5&&L[i]===L[i-5])break;}return L[L.length-1];}
const largo=await cargar();
document.querySelectorAll('.rs_skip_always').forEach(e=>e.style.display='none');
const T=document.body.innerText.replace(/\n[^\n]{0,120}D\.O\. ?\d{2}\.\d{2}\.\d{4}[^\n]{0,40}(?=\n)/g,'\n ');
const H=/\n\s*(?:Art[íi]culo|ART[ÍI]CULO|Art\.|ART\.)\s*(\d+)\s*(?:°|º|o)?\s*((?:bis|ter|qu[aá]ter)(?:\s+[A-Z](?![a-záéíóú]))?)?/g;
const occ={};const all=[];let m;while((m=H.exec(T))){const k=(m[1]+(m[2]?' '+m[2].replace(/\s+/g,' '):'')).trim();(occ[k]=occ[k]||[]).push(m.index);all.push(m.index);}
const sig=p=>{for(const x of all){if(x>p)return x;}return T.length;};
const pos={};for(const k in occ){let best=-1,bl=-1;for(const p of occ[k]){const cab=T.slice(p,p+40);const l=sig(p)-p+(/\d+[^\n]{0,14}(?:[-–]|\.\s*\n)/.test(cab)?1e7:0);if(l>bl){bl=l;best=p;}}pos[k]=best;}
const ini=all;
const fallas=[];
for(const [a,kws] of C){const p=pos[a];if(p===undefined){fallas.push('NO '+a);continue;}const fin=ini.find(x=>x>p)||T.length;const txt=N(T.slice(p,fin));for(const k of kws){if(!k.split('|').some(z=>txt.includes(N(z)))){const i=txt.indexOf(N(k.split('|')[0].split(' ').slice(-1)[0]));fallas.push(a+': '+k+' ['+(i<0?'-':txt.slice(Math.max(0,i-60),i+30))+']');}}}
document.title.slice(0,40)+' | '+largo+' | '+C.length+' arts | '+(fallas.length?fallas.join(' ; '):'TODO OK')
