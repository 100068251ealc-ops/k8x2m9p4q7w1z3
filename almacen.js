// Almacén de la base clínica (usuarios, diagnósticos, medicamentos y dosis).
// La fuente real es el archivo base.js de la carpeta del proyecto. Lo que se edita en la app se guarda
// en ese archivo (si el navegador lo permite) o se descarga para reemplazarlo. El navegador solo guarda una copia de trabajo.
const ALM=(()=>{
 const B=window.ESM_BASE||{}, LK='esm_local', VIEJAS=[['users','esm_users'],['DG','esm_diag'],['med','esm_med']];
 let L=null; try{L=JSON.parse(localStorage.getItem(LK)||'null');}catch(e){}
 let S,pend=false,msg='',deb=0,montado=false;
 const leerViejas=()=>{const o={};VIEJAS.forEach(([k,c])=>{try{const v=JSON.parse(localStorage.getItem(c)||'null');if(v)o[k]=v;}catch(e){}});return o;};
 if(L&&L.rev>=(B.rev||0))S=L;                       // copia local más nueva que el archivo
 else{S={rev:B.rev||0,seed:B.seed,users:B.users,DG:B.DG,med:B.med};
  if(!L){const v=leerViejas();if(Object.keys(v).length){Object.assign(S,v);S.rev=Date.now();pend=true;}}} // migra datos de versiones anteriores
 const persistir=()=>{try{localStorage.setItem(LK,JSON.stringify(S));}catch(e){}};
 const texto=()=>'// Base clínica de Esmayanson. La genera la aplicación: reemplaza este archivo en la carpeta del proyecto.\nwindow.ESM_BASE='+JSON.stringify(S,null,1)+';\n';
 const hora=()=>new Date().toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'});
 // handle del archivo elegido, guardado en IndexedDB
 const idb=()=>new Promise((ok,no)=>{const r=indexedDB.open('esm_fs',1);r.onupgradeneeded=()=>r.result.createObjectStore('h');r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error);});
 const getH=async()=>{try{const d=await idb();return await new Promise(ok=>{const q=d.transaction('h').objectStore('h').get('base');q.onsuccess=()=>ok(q.result||null);q.onerror=()=>ok(null);});}catch(e){return null;}};
 const setH=async h=>{const d=await idb();await new Promise((ok,no)=>{const t=d.transaction('h','readwrite');t.objectStore('h').put(h,'base');t.oncomplete=ok;t.onerror=no;});};
 const puedeEscribir=()=>typeof showOpenFilePicker==='function';
 function descargar(){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([texto()],{type:'text/javascript'}));a.download='base.js';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000);pend=false;msg='Descargado base.js ('+hora()+'). Reemplace el archivo de la carpeta del proyecto.';ui();}
 async function escribir(h){
  let p=await h.queryPermission({mode:'readwrite'}); if(p!=='granted')p=await h.requestPermission({mode:'readwrite'});
  if(p!=='granted')throw new Error('Permiso denegado');
  const w=await h.createWritable();await w.write(texto());await w.close();pend=false;msg='Guardado en '+h.name+' a las '+hora()+'.';}
 async function sync(){ // intenta escribir en el archivo vinculado; si no se puede, deja el aviso de pendiente
  const h=puedeEscribir()?await getH():null;
  if(h){try{await escribir(h);}catch(e){msg='No se pudo escribir en el archivo ('+(e.message||e)+'). Use "Guardar ahora" o descargue base.js.';}}
  else if(pend)msg='Hay cambios sin guardar en el archivo base.js.';
  ui();}
 function ui(){
  const b=document.getElementById('pendbase'),s=document.getElementById('bstat');
  if(b){b.hidden=!pend;b.querySelector('span').textContent=msg||'Cambios sin guardar en el archivo base.js.';}
  if(s)s.textContent=msg||(pend?'Hay cambios sin guardar en el archivo.':'Sin cambios pendientes.');}
 const A={
  get:k=>S[k],
  set(k,v){S[k]=v;S.rev=Date.now();pend=true;msg='';persistir();clearTimeout(deb);deb=setTimeout(sync,250);ui();},
  texto,descargar,sync,
  montar(){ if(montado)return;montado=true;
   document.body.insertAdjacentHTML('beforeend','<div id="pendbase" class="solo-editor" hidden role="status"><span></span><button type="button" id="bpg">Guardar</button><button type="button" id="bpd">Descargar base.js</button></div>');
   const rs=document.querySelector('[data-pn=rs]');
   if(rs)rs.insertAdjacentHTML('afterbegin',`<fieldset><legend>Archivo base.js (usuarios, diagnósticos, medicamentos y dosis)</legend><p class="hint">Lo que cambies aquí se guarda en el archivo real <b>base.js</b> de la carpeta del proyecto. Elige ese archivo una vez; después se actualiza solo cada vez que guardes. Si el navegador no lo permite, descarga el archivo y reemplaza el de la carpeta.</p><p class="msg" id="bstat"></p><div class="acc"><button type="button" id="bvin">Elegir archivo base.js</button><button type="button" id="bguard">Guardar ahora</button><button type="button" id="bdesc">Descargar base.js</button></div></fieldset>`);
   const vin=document.getElementById('bvin'); if(vin&&!puedeEscribir()){vin.disabled=true;vin.title='Este navegador no puede escribir archivos; use Descargar';}
   if(vin)vin.onclick=async()=>{try{const [h]=await showOpenFilePicker({types:[{description:'base.js',accept:{'text/javascript':['.js']}}]});await setH(h);pend=true;await sync();}catch(e){if(e.name!=='AbortError'){msg='No se pudo elegir el archivo: '+(e.message||e);ui();}}};
   const g=document.getElementById('bguard');if(g)g.onclick=async()=>{pend=true;await sync();if(!(await getH()))descargar();};
   [document.getElementById('bdesc'),document.getElementById('bpd')].forEach(x=>{if(x)x.onclick=descargar;});
   document.getElementById('bpg').onclick=async()=>{pend=true;await sync();if(!(await getH()))descargar();};
   ui();}};
 return A;})();
