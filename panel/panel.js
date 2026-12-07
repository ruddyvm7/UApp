/* UApp · Panel de la directiva (antes dentro de panel-admin.html; desde la v2.9 en su archivo, para la política de
   contenidos sin código en línea). Es un módulo: usa await al final. */
  const { createClient } = window.supabase;
  const SUPABASE_URL = "https://pohrbljeamhfkcjxikct.supabase.co";
  const SUPABASE_KEY = "sb_publishable_XVNXhyYjebrrs0R0oKgLZw_9tBbDazZ";
  const BUCKET = "documentos";           // bucket público de Supabase Storage
  const MAX_MB = 20;
  /* v2.8.3 · inicio de sesión con PKCE: Microsoft devuelve un código de un solo uso que solo este navegador puede canjear
     (con un secreto que guardó al salir), en vez de dejar la sesión en la dirección de la página */
  const supabase = createClient(SUPABASE_URL, SUPABASE_KEY, { auth: { flowType: 'pkce' } });

  const $ = id => document.getElementById(id);
  const gate = $('gate'), gateMsg = $('gateMsg'), panel = $('panel'), topbar = $('topbar');
  let miRol = null, miEmail = null, miNombre = null;
  let docUrl = null, docName = null;      // documento adjunto del aviso en edición
  let editandoId = null;                  // id del aviso que se está editando (null = nuevo)
  let docOriginal = null;                 // v2.8.2: el adjunto que tenía el aviso al empezar a editarlo
  let subidoSinGuardar = null;            // v2.8.2: archivo subido en este formulario que todavía no está en ningún aviso

  /* ---------- utilidades ---------- */
  function esc(s){ return String(s==null?'':s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])); }
  /* v2.8.1 · solo enlaces https: un doc_url con «javascript:» u otro esquema no se convierte en enlace */
  function urlSegura(u){ try{ const x=new URL(String(u||'')); return x.protocol==='https:'?x.href:''; }catch(e){ return ''; } }
  function show(el, tipo, texto){ el.className = 'msg ' + tipo; el.innerHTML = texto; if (tipo==='ok') setTimeout(()=>{ el.className='msg'; }, 5000); }
  function hide(el){ el.className = 'msg'; }

  /* v2.8.2 · los archivos que ya no usa ningún aviso se borran del depósito: al eliminar un aviso, al quitarle o
     cambiarle el adjunto y al descartar uno recién subido. Solo archivos de este depósito; un enlace externo no se toca.
     Necesita las políticas de _desarrollo/seguridad-v282.sql; sin ellas el aviso se guarda igual y se avisa */
  function rutaDeposito(url){
    try{
      const u = new URL(String(url||'')), pre = '/storage/v1/object/public/' + BUCKET + '/';
      if (u.origin !== new URL(SUPABASE_URL).origin || u.pathname.indexOf(pre) !== 0) return null;
      return decodeURIComponent(u.pathname.slice(pre.length)) || null;
    }catch(e){ return null; }
  }
  async function borrarSiHuerfano(url){
    const ruta = rutaDeposito(url); if (!ruta) return true;
    const { data, error } = await supabase.from('avisos').select('id').eq('doc_url', url).limit(1);
    if (error) return false;
    if (data && data.length) return true;            /* otro aviso lo sigue usando */
    const r = await supabase.storage.from(BUCKET).remove([ruta]);
    /* sin las políticas del depósito, Supabase no da error: responde que no borró nada */
    return !r.error && Array.isArray(r.data) && r.data.length > 0;
  }
  function avisarArchivo(ok){ if (!ok) show($('listMsg'),'err','El aviso quedó guardado, pero el archivo que ya no usa no se borró del depósito: puede que ya no estuviera o que falten los permisos de _desarrollo/seguridad-v282.sql en Supabase.'); }
  function descartarSubido(){ const u = subidoSinGuardar; subidoSinGuardar = null; if (u) borrarSiHuerfano(u).then(avisarArchivo); }

  /* Traduce los errores técnicos a algo entendible */
  function explicar(error){
    const m = (error && (error.message || error.error_description || error.error)) || 'Error desconocido';
    const t = m.toLowerCase();
    if (t.includes('jwt') || t.includes('expired') || t.includes('401') || t.includes('invalid token'))
      return 'Tu sesión caducó. Cierra sesión con el botón "Salir" y vuelve a entrar.';
    if (t.includes('row-level security') || t.includes('policy') || t.includes('permission') || t.includes('403'))
      return 'No tienes permiso para esta acción. Revisa que tu correo esté en la lista de editores.';
    if (t.includes('bucket not found'))
      return 'Falta crear el depósito de archivos. En Supabase: Storage → New bucket → nombre "'+BUCKET+'" → marcar Public bucket.';
    if (t.includes('failed to fetch') || t.includes('network'))
      return 'Sin conexión con el servidor. Revisa tu internet; si persiste, el proyecto de Supabase puede estar en pausa.';
    if (t.includes('column') && t.includes('does not exist'))
      return 'Falta una columna en la tabla de avisos: ' + m;
    return m;
  }

  /* ---------- login ---------- */
  $('btnLogin').onclick = async () => {
    const { error } = await supabase.auth.signInWithOAuth({
      provider:'azure',
      options:{ scopes:'email openid profile', redirectTo: location.origin + location.pathname }
    });
    if (error) show(gateMsg,'err', esc(explicar(error)));
  };
  $('btnOut').onclick = async () => { await supabase.auth.signOut(); location.href = location.origin + location.pathname; };

  async function iniciar(session){
    miEmail = session.user.email;
    const { data, error } = await supabase.from('editores').select('rol,nombre').eq('email', miEmail).maybeSingle();
    if (error){ gate.style.display='block'; show(gateMsg,'err','Error verificando permisos: '+esc(explicar(error))); return; }
    if (!data){
      gate.style.display='block';
      show(gateMsg,'err','Iniciaste sesión como <b>'+esc(miEmail)+'</b>, pero no tienes permisos de edición.<br><button class="btn ghost sm" style="margin-top:8px" id="btnVolver">Volver</button>');
      { const v = $('btnVolver'); if (v) v.onclick = () => location.reload(); }   /* v2.9: sin código en línea (CSP) */
      await supabase.auth.signOut();
      return;
    }
    miRol = data.rol; miNombre = data.nombre || miEmail;
    gate.style.display='none'; topbar.style.display='flex'; panel.style.display='block';
    $('userInfo').innerHTML = esc(miNombre)+' <span class="rolechip">'+esc(miRol)+'</span><br>'+esc(miEmail);
    $('f_autor').value = miNombre;          // autor automático
    cargarAvisos();
    cargarPublicadas();
  }

  /* ---------- adjuntar documento ---------- */
  $('f_file').onchange = async (ev) => {
    const file = ev.target.files && ev.target.files[0];
    if (!file) return;
    if (file.size > MAX_MB*1024*1024){
      show($('formMsg'),'err','El archivo pesa '+(file.size/1048576).toFixed(1)+' MB y el máximo son '+MAX_MB+' MB.');
      ev.target.value=''; return;
    }
    show($('formMsg'),'wait','⏳ Subiendo "'+esc(file.name)+'"…');
    const limpio = file.name.normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-zA-Z0-9._-]/g,'-').toLowerCase();
    const ruta = 'avisos/' + Date.now() + '-' + limpio;
    const { error } = await supabase.storage.from(BUCKET).upload(ruta, file, { cacheControl:'3600', upsert:false });
    if (error){ show($('formMsg'),'err','No se pudo subir el documento:\n'+esc(explicar(error))); ev.target.value=''; return; }
    const { data:pub } = supabase.storage.from(BUCKET).getPublicUrl(ruta);
    descartarSubido();                      /* si antes se había subido otro sin guardar, ese ya no sirve */
    docUrl = pub.publicUrl; docName = file.name; subidoSinGuardar = docUrl;
    pintarAdjunto();
    hide($('formMsg'));
    ev.target.value='';
  };

  function pintarAdjunto(){
    const box = $('fileBox');
    if (!docUrl){
      box.style.display='none'; box.innerHTML='';
      $('labelBox').style.display='none'; $('dropZone').style.display='block';
      return;
    }
    box.style.display='block';
    box.innerHTML = '<div class="fileok"><span>📎 '+(urlSegura(docUrl)?'<a href="'+esc(urlSegura(docUrl))+'" target="_blank" rel="noopener">'+esc(docName)+'</a>':esc(docName)+' (enlace no válido)')+'</span>'
                  + '<button class="btn sm gray" id="btnQuitarDoc">Quitar</button></div>';
    $('dropZone').style.display='none';
    $('labelBox').style.display='block';
    $('btnQuitarDoc').onclick = () => { if (docUrl && docUrl === subidoSinGuardar) descartarSubido(); docUrl=null; docName=null; $('f_doclabel').value=''; pintarAdjunto(); };
  }

  /* ---------- guardar ---------- */
  $('btnGuardar').onclick = async () => {
    const btn = $('btnGuardar');
    const titulo = $('f_titulo').value.trim();
    const texto  = $('f_texto').value.trim();
    if (!titulo){ show($('formMsg'),'err','Ponle un título al aviso.'); $('f_titulo').focus(); return; }
    if (!texto){ show($('formMsg'),'err','Escribe el texto del aviso.'); $('f_texto').focus(); return; }
    /* v2.13: el fallo de la semana va siempre con la jornada «todas» (así no aparece en el mural, sino en su módulo de Inicio) */
    if ($('f_nivel').value === 'fallo') $('f_jornada').value = 'todas';
    else if ($('f_jornada').value === 'todas'){ show($('formMsg'),'err','La jornada «Todas» es solo para el fallo de la semana. Elige una jornada o cambia el nivel.'); $('f_jornada').focus(); return; }

    const fila = {
      titulo, texto,
      nivel: $('f_nivel').value,
      jornada: $('f_jornada').value,
      hasta: $('f_hasta').value || null,
      fijado: $('f_fijado').checked,
      mostrar_vigencia: $('f_vervig').checked,
      publicado: $('f_publicado').checked,
      autor: $('f_autor').value.trim() || miNombre,
      doc_url: docUrl,
      doc_label: docUrl ? ($('f_doclabel').value.trim() || '📄 Ver documento') : null
    };

    btn.disabled = true; show($('formMsg'),'wait', editandoId ? '⏳ Guardando cambios…' : '⏳ Guardando…');
    const { error } = editandoId
      ? await supabase.from('avisos').update(fila).eq('id', editandoId)
      : await supabase.from('avisos').insert(fila);
    btn.disabled = false;
    if (error){ show($('formMsg'),'err','No se pudo guardar:\n'+esc(explicar(error))); return; }

    const eraEdicion = !!editandoId, anterior = docOriginal;
    subidoSinGuardar = null;                /* el archivo nuevo ya quedó en el aviso */
    limpiarFormulario();
    if (eraEdicion && anterior && anterior !== fila.doc_url) borrarSiHuerfano(anterior).then(avisarArchivo);
    show($('formMsg'),'ok', eraEdicion ? '✅ Cambios guardados.' : ('✅ Aviso guardado'+(fila.publicado?' y publicado.':' como borrador.')));
    cargarAvisos();
  };

  /* ---------- edición ---------- */
  function limpiarFormulario(){
    descartarSubido();                      /* un archivo subido y no guardado no queda dando vueltas */
    editandoId = null; docOriginal = null;
    $('f_titulo').value=''; $('f_texto').value=''; $('f_hasta').value='';
    $('f_publicado').checked=false; $('f_doclabel').value='';
    $('f_fijado').checked=false; $('f_vervig').checked=true;
    $('f_nivel').value='normal'; $('f_autor').value = miNombre || '';
    docUrl=null; docName=null; pintarAdjunto();
    $('formTitle').textContent='➕ Nuevo aviso';
    $('btnGuardar').textContent='Guardar aviso';
    $('btnCancelar').style.display='none';
    document.querySelectorAll('.aviso.editando').forEach(x=>x.classList.remove('editando'));
    hide($('formMsg'));
  }
  $('btnCancelar').onclick = () => { limpiarFormulario(); window.scrollTo({top:0,behavior:'smooth'}); };

  function editar(a){
    descartarSubido();
    editandoId = a.id; docOriginal = a.doc_url || null;
    $('f_titulo').value = a.titulo || '';
    $('f_texto').value  = a.texto || '';
    $('f_nivel').value  = a.nivel || 'normal';
    $('f_jornada').value= a.jornada || 'tech';
    $('f_autor').value  = a.autor || miNombre || '';
    $('f_hasta').value  = a.hasta || '';
    $('f_publicado').checked = !!a.publicado;
    $('f_fijado').checked = a.fijado === true;
    $('f_vervig').checked = a.mostrar_vigencia !== false;
    if (a.doc_url){
      docUrl = a.doc_url;
      try{ docName = decodeURIComponent(String(a.doc_url).split('/').pop().split('?')[0]) || 'documento'; }catch(e){ docName = 'documento'; }
      $('f_doclabel').value = a.doc_label || '';
    } else { docUrl=null; docName=null; $('f_doclabel').value=''; }
    pintarAdjunto();
    $('formTitle').textContent='✏️ Editando aviso';
    $('btnGuardar').textContent='Guardar cambios';
    $('btnCancelar').style.display='inline-block';
    document.querySelectorAll('.aviso.editando').forEach(x=>x.classList.remove('editando'));
    const card = document.querySelector('[data-card="'+a.id+'"]');
    if (card) card.classList.add('editando');
    hide($('formMsg'));
    window.scrollTo({ top:0, behavior:'smooth' });
    $('f_titulo').focus();
  }

  /* ---------- lista ---------- */
  async function cargarAvisos(){
    const cont = $('lista');
    const { data, error } = await supabase.from('avisos').select('*').order('created_at',{ascending:false});
    if (error){ cont.innerHTML=''; show($('listMsg'),'err','No se pudieron cargar los avisos:\n'+esc(explicar(error))); return; }
    hide($('listMsg'));
    if (!data.length){ cont.innerHTML='<div class="empty">Aún no hay avisos. Crea el primero arriba.</div>'; return; }

    /* Separar por estado: vigentes, borradores y vencidos */
    const hoy = new Date(); hoy.setHours(0,0,0,0);
    const vencido = a => { if(!a.hasta) return false; const d=new Date(a.hasta+'T00:00:00'); return d < hoy; };
    const vigentes  = data.filter(a =>  a.publicado && !vencido(a));
    const borrador  = data.filter(a => !a.publicado && !vencido(a));
    const vencidos  = data.filter(a =>  vencido(a));

    const tarjeta = a => {
      const ven = vencido(a);
      const estado = ven ? '<span class="estado ven">VENCIDO</span>'
                         : (a.publicado ? '<span class="estado pub">PUBLICADO</span>'
                                        : '<span class="estado bor">BORRADOR</span>');
      return `
      <div class="aviso ${a.nivel==='importante'&&!ven?'importante':''} ${ven?'vencido':''}" data-card="${esc(a.id)}">
        <div style="display:flex;justify-content:space-between;gap:8px;align-items:start">
          <div class="at">${esc(a.titulo)||'(sin título)'}</div>
          ${estado}
        </div>
        <div class="ax">${esc(a.texto||'')}</div>
        <div class="meta">${esc(a.jornada||'')} · ${esc(a.nivel||'')}${a.autor?' · firma: '+esc(a.autor):''}${a.hasta?(ven?' · venció el ':' · vence ')+esc(a.hasta):''}</div>
        ${a.creado_por?'<div class="meta" style="color:#a09a90">🔒 registrado por '+esc(a.creado_por)+'</div>':''}
        ${urlSegura(a.doc_url)?'<div style="margin-top:5px">📎 <a class="doclink" href="'+esc(urlSegura(a.doc_url))+'" target="_blank" rel="noopener">'+esc(a.doc_label||'Ver documento')+'</a></div>':''}
        <div class="acts">
          <button class="btn sm ghost" data-edit="${esc(a.id)}">✏️ Editar</button>
          <button class="btn sm ${a.publicado?'gray':'gold'}" data-toggle="${esc(a.id)}" data-pub="${a.publicado}">${a.publicado?'Despublicar':'Publicar'}</button>
          <button class="btn sm ghost" data-del="${esc(a.id)}">Eliminar</button>
        </div>
      </div>`;
    };

    const grupo = (titulo, arr, nota) => arr.length
      ? '<div class="grupo">'+titulo+' <span>'+arr.length+(nota?' · '+nota:'')+'</span></div>' + arr.map(tarjeta).join('')
      : '';

    cont.innerHTML = grupo('En el mural', vigentes, 'visibles ahora')
                   + grupo('Borradores', borrador, 'no visibles')
                   + grupo('Historial', vencidos, 'ya vencidos');

    const porId = {}; data.forEach(a => porId[a.id] = a);

    cont.querySelectorAll('[data-edit]').forEach(b => b.onclick = () => editar(porId[b.dataset.edit]));

    cont.querySelectorAll('[data-toggle]').forEach(b => b.onclick = async () => {
      b.disabled = true; hide($('listMsg'));
      const nuevo = b.dataset.pub !== 'true';
      const { error } = await supabase.from('avisos').update({ publicado: nuevo }).eq('id', b.dataset.toggle);
      b.disabled = false;
      if (error){ show($('listMsg'),'err','No se pudo cambiar el estado:\n'+esc(explicar(error))); return; }
      show($('listMsg'),'ok', nuevo ? '✅ Aviso publicado.' : '✅ Aviso despublicado.');
      cargarAvisos();
    });

    cont.querySelectorAll('[data-del]').forEach(b => b.onclick = async () => {
      if (!confirm('¿Eliminar este aviso? No se puede deshacer.')) return;
      b.disabled = true; hide($('listMsg'));
      const doc = porId[b.dataset.del] && porId[b.dataset.del].doc_url;
      const { error } = await supabase.from('avisos').delete().eq('id', b.dataset.del);
      b.disabled = false;
      if (error){ show($('listMsg'),'err','No se pudo eliminar:\n'+esc(explicar(error))); return; }
      if (String(editandoId) === String(b.dataset.del)) limpiarFormulario();
      show($('listMsg'),'ok','✅ Aviso eliminado.');
      if (doc) borrarSiHuerfano(doc).then(avisarArchivo);
      cargarAvisos();
    });
  }

  /* ---------- asistente de evaluaciones ---------- */
/* ===== Asistente de evaluaciones: lee la tabla pegada y la ordena =====
   Acepta tablas copiadas desde Excel o Word (una fila por línea) y las
   publicaciones de Teams, que al copiarse reparten cada fila en varias líneas. */
const MESES=['enero','febrero','marzo','abril','mayo','junio','julio','agosto','septiembre','octubre','noviembre','diciembre'];
const DIAS=['domingo','lunes','martes','miércoles','jueves','viernes','sábado'];
const MIN=['de','del','la','las','los','y','e','en','a','al','el'];
const RE_FECHA=/^(\d{1,2})[-\/.](\d{1,2})(?:[-\/.](\d{2,4}))?$/;
const JORNADA_TXT={tech:'TECH',diurno:'Diurno',vregular:'Vespertino Regular'};

function tc(s){
  return String(s).toLowerCase().replace(/\s+/g,' ').trim().split(' ').map((w,i)=>{
    if(/^s\d+$/.test(w)) return w.toUpperCase();
    if(/^(i{1,3}|iv|vi{0,3}|ix|x)$/.test(w)) return w.toUpperCase();   /* II, III, IV… */
    if(i>0 && MIN.includes(w)) return w;
    return w.charAt(0).toUpperCase()+w.slice(1);
  }).join(' ');
}
function celdas(linea){
  if(/\t/.test(linea)) return linea.split(/\t+/);
  if(/\s\|\s/.test(linea)) return linea.split(/\s*\|\s*/);
  return linea.split(/ {2,}/);
}
/* Textos que no son datos: encabezados de la tabla y lo que Teams agrega al copiar */
function esRuido(c){
  const t=String(c||'').trim();
  if(!t) return true;
  if(/^(fecha|jornada|asignatura|docente|hora y modalidad|hora|modalidad|sala|ver más|ver mas|editado|nuevo|leído por última vez|leido por ultima vez)$/i.test(t)) return true;
  if(/^derecho temuco/i.test(t)) return true;
  /* títulos de las publicaciones: «EVALUACIONES VIERNES 11 DE…», «EVALUACIÓN VESPERTINO REGULAR» */
  if(/^evaluaci[oó]n(es)?\s+(lunes|martes|mi[eé]rcoles|jueves|viernes|s[aá]bado|domingo|tech|diurn|vespertin|regular|semana|\d)/i.test(t)) return true;
  if(/^\d{1,2}-\d{1,2}\s+\d{1,2}:\d{2}$/.test(t)) return true;
  if(/^(lunes|martes|miércoles|miercoles|jueves|viernes|sábado|sabado|domingo)\s+\d{1,2}:\d{2}$/i.test(t)) return true;
  /* «2 reacciones de Corazón.»: solo cuando empieza con un número (nunca un ramo como Teoría de la Reacción Penal) */
  if(/^\d+\s+reacci[oó]n/i.test(t) || /\.pdf$/i.test(t) || /^\d{1,2}$/.test(t)) return true;
  return false;
}
function aJornada(c){
  const t=String(c||'').trim().toLowerCase();
  if(/^(tech|vespertin[oa]\s+tech)$/.test(t)) return 'tech';
  if(/^diurn[oa]s?$/.test(t)) return 'diurno';
  if(/^(vespertin[oa]s?|v\.?\s?regular|vespertino regular)$/.test(t)) return 'vregular';
  return null;
}
function filasCrudas(texto){
  const lineas=String(texto).split(/\r?\n/).map(l=>l.trim()).filter(Boolean);
  const limpias=l=>celdas(l).map(c=>c.trim()).filter(c=>c&&!esRuido(c));
  const conFecha=lineas.filter(l=>limpias(l).some(c=>RE_FECHA.test(c)));
  const enUnaLinea=conFecha.filter(l=>limpias(l).length>=3);
  if(conFecha.length && enUnaLinea.length>=Math.ceil(conFecha.length*0.6))
    return lineas.map(l=>({orig:l,cs:limpias(l)})).filter(f=>f.cs.length);
  /* formato Teams: cada evaluación empieza con su fecha */
  const filas=[]; let cur=null;
  String(texto).split(/[\t\r\n]+/).map(c=>c.trim()).filter(c=>c&&!esRuido(c)).forEach(c=>{
    if(RE_FECHA.test(c)){ cur={orig:'',cs:[c]}; filas.push(cur); } else if(cur){ cur.cs.push(c); }
  });
  filas.forEach(f=>{ f.orig=f.cs.join(' | '); });
  return filas;
}
function parseFila(cs, anio){
  let fecha=null,hora=null,mod=null,sala=null,jornada=null;
  const resto=[];
  cs.forEach(function(c){
    const mF=c.match(RE_FECHA);
    if(mF && !fecha){ fecha={d:+mF[1],m:+mF[2],y:mF[3]?(mF[3].length===2?2000+ +mF[3]:+mF[3]):anio}; return; }
    const mH=c.match(/(\d{1,2}):(\d{2})/);
    if(mH && !hora){
      hora=(mH[1].length===1?'0':'')+mH[1]+':'+mH[2];
      const mM=c.replace(mH[0],'').match(/[a-záéíóúñ]{3,}/i);
      if(mM) mod=mM[0].toLowerCase();
      return;
    }
    const j=aJornada(c); if(j && !jornada){ jornada=j; return; }
    if(/^(sala\s*)?[a-z]{1,3}\s?-?\s?\d{1,3}$/i.test(c) && !sala){ sala=c.replace(/^sala\s*/i,'').toUpperCase(); return; }
    if(/^(escrita|oral|online|en l[ií]nea|presencial)$/i.test(c) && !mod){ mod=c.toLowerCase(); return; }
    resto.push(c);
  });
  if(!fecha) return null;
  let asig=(resto[0]||'').trim(), doc=(resto[1]||'').trim(), nota=null, seccion=null;
  if(/\s+SENA\s*$/i.test(asig)){ nota='SENA'; asig=asig.replace(/\s+SENA\s*$/i,''); }
  const mS=asig.match(/\s(S\d+)\s*$/i);
  if(mS){ seccion=mS[1].toUpperCase(); asig=asig.replace(/\s(S\d+)\s*$/i,''); }
  if(!asig) return null;
  return {fecha:fecha,hora:hora,mod:mod,sala:sala,jornada:jornada,asig:tc(asig),seccion:seccion,doc:doc?tc(doc):null,nota:nota};
}
function parseEvaluaciones(texto, anio){
  anio = anio || new Date().getFullYear();
  const filas=[], errores=[];
  filasCrudas(texto).forEach(function(f){
    if(f.cs.length<3){ if(f.cs.some(c=>RE_FECHA.test(c))) errores.push(f.orig); return; }
    const r=parseFila(f.cs, anio);
    if(r) filas.push(r); else if(f.cs.some(c=>RE_FECHA.test(c))) errores.push(f.orig);
  });

  filas.sort(function(a,b){
    const da=new Date(a.fecha.y,a.fecha.m-1,a.fecha.d), db=new Date(b.fecha.y,b.fecha.m-1,b.fecha.d);
    if(+da!==+db) return da-db;
    return String(a.hora||'').localeCompare(String(b.hora||''));
  });

  const grupos=[];
  filas.forEach(function(f){
    const k=f.fecha.y+'-'+f.fecha.m+'-'+f.fecha.d;
    let g=grupos.find(x=>x.k===k);
    if(!g){ g={k:k,fecha:f.fecha,items:[]}; grupos.push(g); }
    g.items.push(f);
  });

  /* Texto del aviso: por día; dentro del día, cada ramo una vez (en negrita) y
     una línea por sección. Los ramos sin hora van al final del día. */
  const cap=s=>s?s.charAt(0).toUpperCase()+s.slice(1):s;
  const detalle=f=>{ const p=[]; if(f.hora)p.push(f.hora); if(f.mod)p.push(cap(f.mod)); if(f.sala)p.push('Sala '+f.sala);
    if(!f.hora&&!f.sala) p.unshift('Hora y sala por confirmar');
    if(f.doc)p.push('Prof. '+f.doc);
    return p.join(' · '); };
  const lineas=[];
  grupos.forEach(function(g){
    const d=new Date(g.fecha.y,g.fecha.m-1,g.fecha.d);
    lineas.push('📅 **'+(DIAS[d.getDay()]+' '+g.fecha.d+' de '+MESES[g.fecha.m-1]).toUpperCase()+'**');
    lineas.push('');
    const ramos=[];
    g.items.forEach(function(f){
      const k=f.asig+'|'+(f.nota||'');
      let r=ramos.find(x=>x.k===k); if(!r){ r={k:k,asig:f.asig,nota:f.nota,items:[]}; ramos.push(r); }
      r.items.push(f);
    });
    const primeraHora=r=>r.items.map(f=>f.hora).filter(Boolean).sort()[0]||'99:99';
    ramos.sort((a,b)=>primeraHora(a).localeCompare(primeraHora(b))||a.asig.localeCompare(b.asig));
    ramos.forEach(function(r){
      r.items.sort((a,b)=>(parseInt(String(a.seccion||'').slice(1))||0)-(parseInt(String(b.seccion||'').slice(1))||0));
      lineas.push('**'+r.asig+'**'+(r.nota?' ('+r.nota+')':''));
      r.items.forEach(f=>lineas.push((f.seccion?f.seccion+' · ':'')+detalle(f)));
      lineas.push('');
    });
  });

  const texto_final = lineas.length ? 'Revisa la hora y la sala de TU sección.\n\n'+lineas.join('\n').trim() : '';
  const ultima = filas.length ? filas[filas.length-1].fecha : null;
  const primera = filas.length ? filas[0].fecha : null;
  const rango = (primera&&ultima)
    ? (primera.d===ultima.d && primera.m===ultima.m
        ? primera.d+' de '+MESES[primera.m-1]
        : 'del '+primera.d+' al '+ultima.d+' de '+MESES[ultima.m-1])
    : '';
  return {
    texto: texto_final, total: filas.length, errores: errores, filas: filas,
    jornada: (filas.find(f=>f.jornada)||{}).jornada||null,
    vence: ultima ? ultima.y+'-'+String(ultima.m).padStart(2,'0')+'-'+String(ultima.d).padStart(2,'0') : null,
    rango: rango
  };
}
/* Filas listas para la tabla «evaluaciones»: sin duplicados dentro de la misma tabla */
function aFilasDB(r, jornadaPorDefecto){
  const pad=n=>String(n).padStart(2,'0'), unicas={};
  r.filas.forEach(function(f){
    const fila={ jornada:f.jornada||jornadaPorDefecto, fecha:f.fecha.y+'-'+pad(f.fecha.m)+'-'+pad(f.fecha.d),
      asignatura:f.asig, seccion:f.seccion||'', docente:f.doc||null, hora:f.hora||null,
      modalidad:f.mod||null, sala:f.sala||null, nota:f.nota||null };
    unicas[fila.jornada+'|'+fila.fecha+'|'+fila.asignatura+'|'+fila.seccion]=fila;
  });
  return Object.values(unicas);
}

  $('btnLimpiarEv').onclick = () => { $('ev_pegar').value=''; hide($('evMsg')); };

  $('btnOrdenar').onclick = () => {
    const crudo = $('ev_pegar').value;
    if (!crudo.trim()){ show($('evMsg'),'err','Pega primero las filas de la tabla.'); return; }
    const r = parseEvaluaciones(crudo, new Date().getFullYear());
    if (!r.total){ show($('evMsg'),'err','No pude leer ninguna evaluación.\nRevisa que cada fila tenga al menos fecha, asignatura y hora, y que las columnas queden separadas (al copiar desde Excel o Word se separan solas).'); return; }

    $('f_texto').value = r.texto;
    $('f_nivel').value = 'importante';
    if (r.vence) $('f_hasta').value = r.vence;
    if (r.jornada) $('f_jornada').value = r.jornada;
    if (!$('f_titulo').value.trim()){
      const j = r.jornada ? (' '+JORNADA_TXT[r.jornada]) : '';
      $('f_titulo').value = 'Evaluaciones'+j+(r.rango?' · '+r.rango:'');
    }

    let msg = '✅ Listo: '+r.total+(r.total===1?' evaluación ordenada':' evaluaciones ordenadas')+'. Revisa el texto abajo antes de guardar.';
    if (r.errores.length) msg += '\n⚠️ No pude leer '+r.errores.length+' línea(s): '+esc(r.errores.slice(0,3).join(' / '));
    show($('evMsg'), r.errores.length?'wait':'ok', msg);
    $('f_texto').scrollIntoView({behavior:'smooth', block:'center'});
  };

  /* ---------- publicar evaluaciones en la app ---------- */
  $('btnPublicarEv').onclick = async () => {
    const crudo = $('ev_pegar').value;
    if (!crudo.trim()){ show($('evMsg'),'err','Pega primero las filas de la tabla.'); return; }
    const r = parseEvaluaciones(crudo, new Date().getFullYear());
    if (!r.total){ show($('evMsg'),'err','No pude leer ninguna evaluación.\nRevisa que cada fila tenga al menos fecha y asignatura.'); return; }
    const filas = aFilasDB(r, $('f_jornada').value);
    const btn = $('btnPublicarEv'); btn.disabled = true;
    show($('evMsg'),'wait','⏳ Publicando '+filas.length+' evaluaciones…');
    const { error } = await supabase.from('evaluaciones').upsert(filas, { onConflict:'jornada,fecha,asignatura,seccion' });
    btn.disabled = false;
    if (error){
      const falta = /evaluaciones/.test(error.message||'') && /exist|schema cache/i.test(error.message||'');
      show($('evMsg'),'err','No se pudo publicar:\n'+esc(explicar(error))+(falta?'\nFalta crear la tabla: ejecuta UApp-evaluaciones-tabla.sql en Supabase.':''));
      return;
    }
    const porJ = {}; filas.forEach(f=>{ porJ[f.jornada]=(porJ[f.jornada]||0)+1; });
    let msg = '✅ Publicadas '+filas.length+' evaluaciones ('+Object.keys(porJ).map(j=>JORNADA_TXT[j]+': '+porJ[j]).join(', ')+'). Ya aparecen en la app.';
    if (r.errores.length) msg += '\n⚠️ No pude leer '+r.errores.length+' fila(s): '+esc(r.errores.slice(0,3).join(' / '));
    show($('evMsg'), r.errores.length?'wait':'ok', msg);
    cargarPublicadas();
  };

  async function cargarPublicadas(){
    const box = $('evPublicadas'); if (!box) return;
    const d = new Date(), iso = d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
    const { data, error } = await supabase.from('evaluaciones').select('*').gte('fecha', iso).order('fecha').order('asignatura');
    if (error){ box.innerHTML=''; return; }             /* si la tabla aún no existe, no se muestra nada */
    if (!data.length){ box.innerHTML='<div class="empty">No hay evaluaciones publicadas desde hoy en adelante.</div>'; return; }
    box.innerHTML = '<div class="grupo">Publicadas en la app <span>'+data.length+' desde hoy</span></div>' + data.map(e =>
      '<div class="aviso" style="padding:10px 12px;margin-bottom:8px"><div style="display:flex;justify-content:space-between;gap:8px;align-items:start">'+
      '<div><div class="at" style="font-size:.9rem">'+esc(e.asignatura)+(e.seccion?' '+esc(e.seccion):'')+(e.nota?' ('+esc(e.nota)+')':'')+'</div>'+
      '<div class="meta">'+esc(e.fecha)+' · '+esc(JORNADA_TXT[e.jornada]||e.jornada)+(e.hora?' · '+esc(e.hora):'')+(e.modalidad?' · '+esc(e.modalidad):'')+(e.sala?' · Sala '+esc(e.sala):'')+(e.docente?' · '+esc(e.docente):'')+'</div></div>'+
      '<button class="btn sm ghost" data-delev="'+esc(e.id)+'">Eliminar</button></div></div>').join('');
    box.querySelectorAll('[data-delev]').forEach(b => b.onclick = async () => {
      if (!confirm('¿Eliminar esta evaluación de la app?')) return;
      b.disabled = true;
      const { error } = await supabase.from('evaluaciones').delete().eq('id', b.dataset.delev);
      if (error){ b.disabled=false; show($('evMsg'),'err','No se pudo eliminar:\n'+esc(explicar(error))); return; }
      cargarPublicadas();
    });
  }

  /* ---------- arranque ---------- */
  const { data:{ session } } = await supabase.auth.getSession();
  /* el código de un solo uso ya se canjeó: se quita de la dirección para que no quede en el historial */
  if (/[?&]code=/.test(location.search)) { try { history.replaceState(null, '', location.pathname); } catch (e) {} }
  if (session) iniciar(session);
  supabase.auth.onAuthStateChange((_e,s)=>{ if(s) iniciar(s); });
