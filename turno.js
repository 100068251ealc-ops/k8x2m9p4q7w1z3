// Turno: varios pacientes abiertos a la vez, cada uno con su formulario, cronómetro, estudios y alarmas.
// Un paciente solo se cierra cuando tú pulsas Egreso, Ingreso o Referido. Se guarda en este navegador.
(()=>{
const $=s=>document.querySelector(s), val=id=>$('#'+id).value;
const KP='esm_pac', KC='esm_turno', LAB=30;
let LIM=120, AVISO=90, cfg={}, P=[], act=null, vacio=null, cargando=false, avisadas=new Set(), previo={}, audio=null, arrancado=false, cuotaAvisada=false, diferido=0;
// [edad máxima en meses, FC mín, FC máx, FR mín, FR máx]. Referencia PALS despierto: validar con su protocolo
const RANGOS=[[1,100,205,30,60],[12,100,180,30,53],[36,98,140,22,37],[72,80,120,20,28],[144,75,118,18,25],[216,60,100,12,20]];
const es=s=>String(s??'').replace(/[<>&"]/g,''), hhmm=t=>new Date(t).toTimeString().slice(0,5);
try{const d=JSON.parse(localStorage.getItem(KP)||'[]');if(Array.isArray(d))P=d.filter(p=>p&&p.id&&p.cod&&p.llegada!==undefined&&Array.isArray(p.labs)&&p.f&&p.f.v);}catch(e){}
try{cfg=JSON.parse(localStorage.getItem(KC))||{};}catch(e){}

// ---------- Foto del formulario (por id, no por posición) ----------
const OMITIR=new Set(['buscar','indadd','indbus']);
const elems=()=>[...document.querySelectorAll('main input,main select,#dasma input,#dasma select')].filter(e=>!OMITIR.has(e.id)&&!e.closest('#nums,#indsel')&&e.dataset.n===undefined);
function clave(e){
 if(e.name==='sexo')return 'sexo'; if(e.id)return e.id; if(e.dataset.ex)return 'ex:'+e.dataset.ex; if(e.dataset.al)return 'al:'+e.dataset.al;
 const p=e.closest('[data-p]'); return p?'p'+p.dataset.p+':'+[...p.querySelectorAll('input,select')].indexOf(e):null;}
function defecto(e){
 if(e.type==='checkbox'||e.type==='radio')return e.defaultChecked;
 if(e.tagName==='SELECT'){const o=[...e.options].find(x=>x.defaultSelected)||e.options[0];return o?o.value:'';}
 return e.defaultValue;}
function foto(esVacio){
 const v={};
 elems().forEach(e=>{const k=clave(e);if(!k)return;
  if(e.name==='sexo'){const c=esVacio?e.defaultChecked:e.checked;if(c)v.sexo=e.value;return;}
  v[k]=esVacio?defecto(e):(/checkbox|radio/.test(e.type)?e.checked:e.value);});
 if(esVacio)return {v,sel:[],nums:{},touched:{},edit:{},q:[],pn:[],txt:{}};
 const txt={};['h','e','i','c'].forEach(i=>{if(edit[i])txt[i]=$('#'+i).innerHTML;});
 return {v,sel:[...sel],nums:{...nums},touched:{...touched},edit:{...edit},q:[...quitar],pn:[...poner],txt};}
function cargar(s){
 cargando=true;
 elems().forEach(e=>{const k=clave(e);if(!k)return;
  if(e.name==='sexo'){e.checked=e.value===(s.v.sexo||vacio.v.sexo);return;}
  const x=k in s.v?s.v[k]:vacio.v[k]; if(x===undefined)return;
  if(/checkbox|radio/.test(e.type))e.checked=!!x; else e.value=x;});
 sel.clear();(s.sel||[]).filter(id=>SINT.some(x=>x.id===id)).forEach(id=>sel.add(id));
 document.querySelectorAll('.chip').forEach(c=>c.setAttribute('aria-pressed',sel.has(c.dataset.id)));
 [[nums,s.nums],[touched,s.touched],[edit,s.edit]].forEach(([o,n])=>{Object.keys(o).forEach(k=>delete o[k]);Object.assign(o,n||{});});
 quitar.clear();(s.q||[]).forEach(x=>quitar.add(x));poner.clear();(s.pn||[]).forEach(x=>poner.add(x));
 numeros();render();
 ['h','e','i','c'].forEach(i=>{if(edit[i]&&s.txt&&s.txt[i]!=null)$('#'+i).innerHTML=s.txt[i];});
 ver();cargando=false;}

// ---------- Guardado ----------
function volcar(){
 if(!arrancado)return; // una pestaña aún bloqueada no debe pisar los datos guardados
 try{localStorage.setItem(KP,JSON.stringify(P));cuotaAvisada=false;}
 catch(e){if(!cuotaAvisada){cuotaAvisada=true;alert('No se pudo guardar en este navegador (almacenamiento lleno). Haga un respaldo y exporte los atendidos.');}}}
function guardar(){clearTimeout(diferido);const p=act&&P.find(x=>x.id===act);if(p&&!cargando&&!p.salida)p.f=foto();volcar();}
const guardarPronto=()=>{clearTimeout(diferido);diferido=setTimeout(guardar,400);};
addEventListener('pagehide',guardar);document.addEventListener('visibilitychange',()=>{if(document.hidden)guardar();});

// ---------- Signos vitales ----------
function vitales(){const e=parseFloat(val('edad')),u=val('eu'),a=[],meses=u==='año'?e*12:u==='mes'?e:e/30;
 const t=+val('vt'),fc=+val('vf'),fr=+val('vr'),s=+val('vs');
 if(s&&s<92)a.push('Saturación baja: '+s+' %');
 if(t>=38)a.push((meses<3?'URGENTE, fiebre en menor de 3 meses: ':'Fiebre: ')+t+' °C');
 if(t&&t<36)a.push('Temperatura baja: '+t+' °C');
 const r=RANGOS.find(x=>meses<(x[0]===216?217:x[0]));
 if(r){if(fc&&(fc<r[1]||fc>r[2]))a.push(`FC ${fc} fuera de ${r[1]}-${r[2]}`);if(fr&&(fr<r[3]||fr>r[4]))a.push(`FR ${fr} fuera de ${r[3]}-${r[4]}`);}
 else if((fc||fr)&&!e)a.push('Escriba la edad para evaluar FC y FR');
 return a;}

// ---------- Pantalla del turno ----------
const mins=p=>p.llegada?Math.floor(((p.salida||Date.now())-p.llegada)/60000):0, nombre=p=>p.cod+(p.hoja?' · hoja '+(+p.hoja):'');
const nomSint=p=>(p.f.sel||[]).map(s=>SINT.find(x=>x.id===s)?.n).filter(Boolean);
function pon(s,h){if(previo[s]!==h)$(s).innerHTML=previo[s]=h;}
const hms=s=>[s/3600,s/60%60,s%60].map(x=>String(Math.floor(x)).padStart(2,'0')).join(':');
const reloj=(ini,m)=>`<span class="reloj" data-ini="${ini}" data-dur="${m}"><b></b><span class="barra"><span></span></span></span>`;
function pintarT(){
 const al=[], rojo=new Set(), amb=new Set(), activos=P.filter(p=>!p.salida).sort((a,b)=>(a.llegada||9e15)-(b.llegada||9e15));
 activos.forEach(p=>{const m=mins(p);
  if(m>=AVISO)(m>=LIM?rojo:amb).add(p.id);
  if(m>=AVISO)al.push([p.id+(m>=LIM?'L':'A'),`${nombre(p)}: ${m} min en emergencia${m>=LIM?' — SUPERÓ '+(LIM%60?LIM+' MIN':LIM/60+' HORAS'):''}`]);
  p.labs.forEach((l,i)=>{if(!l.visto&&Date.now()-l.t>=(l.m||LAB)*60000){rojo.add(p.id);al.push([p.id+'l'+i,`${nombre(p)}: revisar resultado de ${l.n}`]);}});
  (p.va||[]).forEach(v=>{rojo.add(p.id);al.push([p.id+v,`${nombre(p)}: ${v}`]);});});
 pon('#alarmas',al.map(a=>`<li>${es(a[1])}</li>`).join('')||'<li class="ok">Sin alarmas</li>');
 if(al.some(a=>!avisadas.has(a[0])))pitar(); al.forEach(a=>avisadas.add(a[0]));
 const base='Esmayanson emergencia pediátrica';document.title=al.length?((Math.floor(Date.now()/1000)%2?'⚠ ALARMA ':'')+`(${al.length}) `+base):base; // parpadea en la pestaña
 pon('#lista',activos.map(p=>{const ms=nomSint(p);return `<button type="button" class="tarjeta${rojo.has(p.id)?' alarma':amb.has(p.id)?' aviso':''}" data-pid="${p.id}" aria-pressed="${p.id===act}" title="${es(ms.join(', '))||'Sin motivo aún'}"><strong>${p.cod}${p.hoja?' · h'+(+p.hoja):''}</strong><span>${es(p.nom)||'Sin nombre'}</span>${p.llegada?reloj(p.llegada,LIM):'<span class="sinicio">Sin iniciar</span>'}</button>`;}).join(''));
 const p=P.find(x=>x.id===act&&!x.salida);$('#acciones').hidden=!p;
 pon('#labs',p?p.labs.map((l,i)=>`<li>${es(l.n)} ${l.visto?'✔':reloj(l.t,l.m||LAB)+`<button type="button" class="mini" data-v="${i}" title="Resultado revisado">✔</button>`}</li>`).join(''):'');
 tic();}
function tic(){document.querySelectorAll('.reloj').forEach(r=>{const dur=r.dataset.dur*60,pas=(Date.now()-r.dataset.ini)/1000,q=dur-pas;
 r.querySelector('b').textContent=q>0?hms(Math.ceil(q)):'Vencido +'+hms(-q);
 r.querySelector('.barra span').style.width=Math.min(100,Math.max(0,pas/dur*100))+'%';
 r.className='reloj'+(q<=0?' rojo':q<=(LIM-AVISO)*60&&dur===LIM*60||q<=300?' ambar':'');});lista();}

// ---------- Ajustes de turno ----------
function aplicar(){LIM=cfg.lim>0?cfg.lim:120;AVISO=Math.min(cfg.aviso>0?cfg.aviso:90,LIM);$('#mute').textContent=cfg.mute?'🔇 Sonido apagado':'🔊 Sonido activo';
 try{localStorage.setItem(KC,JSON.stringify(cfg));}catch(e){}}
const SONIDOS={pitido:[[440,0,.4]],doble:[[880,0,.18],[880,.3,.18]],campana:[[1046,0,.25],[784,.25,.6]],sirena:[[600,0,.25],[900,.25,.25],[600,.5,.25],[900,.75,.25]],suave:[[523,0,.3],[659,.3,.3],[784,.6,.5]]};
function pitar(probar){if(cfg.mute&&probar!==true)return;try{audio=audio||new AudioContext();audio.resume();const t=audio.currentTime;
 (SONIDOS[cfg.sonido]||SONIDOS.pitido).forEach(([f,i,d])=>{const o=audio.createOscillator(),g=audio.createGain();o.frequency.value=f;g.gain.setValueAtTime(.25,t+i);g.gain.exponentialRampToValueAtTime(.01,t+i+d);o.connect(g).connect(audio.destination);o.start(t+i);o.stop(t+i+d);});}catch(e){}}
// el navegador solo deja sonar tras un gesto del usuario: el primer clic activa el audio
document.addEventListener('click',()=>{try{audio=audio||new AudioContext();audio.resume();}catch(e){}},{once:true});

// ---------- Lista de pacientes ----------
function lista(){if(!document.body.classList.contains('enlista'))return;
 const hora=t=>t?new Date(t).toLocaleString([],{day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit'}):'—';
 const q=val('bpac').toLowerCase(), fi=val('filtro');
 const filas=P.filter(p=>!fi||(fi==='c')===!!p.salida).map(p=>({p,mot:nomSint(p).join(', ')})).filter(({p,mot})=>[p.cod,p.nom,mot].join(' ').toLowerCase().includes(q)).sort((a,b)=>!!a.p.salida-!!b.p.salida||a.p.llegada-b.p.llegada);
 pon('#filas',filas.map(({p,mot})=>{const pend=p.labs.filter(l=>!l.visto).map(l=>'Resultado: '+l.n).concat(p.va||[]), v=p.f.v;
  return `<tr><td><b>${p.cod}</b><br>${es(p.nom)||'Sin nombre'}${p.hoja?'<br>Hoja '+(+p.hoja):''}</td><td>${es(v.edad)||'—'} ${v.edad?es(v.eu):''}</td><td>${es(mot)||'—'}</td><td>${es(v.pediatra)||'—'}</td><td>${hora(p.llegada)}<br>${hora(p.salida)}</td><td class="tm" data-a="${p.llegada}" data-b="${p.salida||''}"></td><td>${p.salida?es(p.destino):`En emergencia<br><button type="button" data-ir="${p.id}">Abrir</button>`}</td><td>${pend.map(es).join('<br>')||'—'}</td></tr>`;}).join('')||'<tr><td colspan="8">No hay pacientes.</td></tr>');
 document.querySelectorAll('.tm').forEach(c=>{if(!+c.dataset.a){c.textContent='—';return;}const s=Math.floor(((+c.dataset.b||Date.now())-c.dataset.a)/1000);c.textContent=hms(s);c.classList.toggle('tarde',s>=LIM*60);});
 const cer=P.filter(p=>p.salida);
 $('#resumen').textContent=`En emergencia: ${P.length-cer.length} · Atendidos: ${cer.length} · Promedio de atendidos: ${cer.length?Math.round(cer.reduce((n,p)=>n+mins(p),0)/cer.length):0} min · Pasaron de ${LIM} min: ${P.filter(p=>mins(p)>=LIM).length}`;}
function verLista(v){document.body.classList.toggle('enlista',v);if(v)guardar();previo['#filas']=null;pintarT();scrollTo(0,0);}

// ---------- Pacientes ----------
const desdeHora=h=>{const d=new Date();d.setHours(...h.split(':').map(Number),0,0);if(d>Date.now())d.setDate(d.getDate()-1);return +d;};
function iniciar(p,h){p.llegada=h?desdeHora(h):Date.now();$('#llegada').value=hhmm(p.llegada);} // el cronómetro empieza aquí
function cambio(usuario){const p=P.find(x=>x.id===act&&!x.salida);
 if(p){p.hoja=val('hoja');p.va=vitales();const h=val('llegada');
  if(!p.llegada){if(usuario)iniciar(p,h);} // un paciente nuevo no cuenta tiempo hasta que se escribe o se toca algo
  else if(h&&h!==hhmm(p.llegada))p.llegada=desdeHora(h);}
 guardarPronto();pintarT();}
const enBlanco=p=>p.id===act?!sel.size&&!val('edad')&&!val('nom')&&!p.labs.length:!(p.f.sel||[]).length&&!p.f.v.edad&&!p.nom&&!p.labs.length;
function abrir(id){guardar();
 const c=P.find(x=>x.id===act);if(c&&c.id!==id&&!c.salida&&!c.llegada&&enBlanco(c)){P=P.filter(x=>x!==c);volcar();} // un paciente nuevo sin tocar no se acumula
 const p=P.find(x=>x.id===id);if(!p)return;act=id;cargar(p.f);$('#nom').value=p.nom||'';pintarT();}
function nuevo(){const cur=P.find(x=>x.id===act&&!x.salida);
 if(cur&&enBlanco(cur)){$('#nom').focus();return;} // ya hay uno en blanco: no se acumulan vacíos
 guardar();const n=Date.now();act=String(n);cargar(vacio);$('#nom').value='';$('#llegada').value='';
 const mx=Math.max(0,...P.map(x=>+String(x.cod).replace(/\D/g,'')||0));
 P.push({id:act,cod:'P-'+String(mx+1).padStart(3,'0'),llegada:null,labs:[],f:foto()});cambio();scrollTo(0,0);}
function bajar(n,t,tipo){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([t],{type:tipo||'text/plain'}));a.download=n;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000);}
function csv(){const q=s=>'"'+String(s??'').replace(/^[=+\-@]/,"'$&").replace(/"/g,'""')+'"';
 guardar();const f=[['Código','Nombre','Llegada','Salida','Minutos','Destino','Edad','Unidad','Peso','Unidad peso','Motivos','Pediatra']];
 P.forEach(p=>f.push([p.cod,p.nom,p.llegada?new Date(p.llegada).toLocaleString():'',p.salida?new Date(p.salida).toLocaleString():'',mins(p),p.destino,p.f.v.edad,p.f.v.eu,p.f.v.vp,p.f.v.pu,nomSint(p).join('; '),p.f.v.pediatra]));
 bajar('pacientes.csv','﻿'+f.map(r=>r.map(q).join(',')).join('\n'),'text/csv');}

function arrancar(){
 if(arrancado)return;arrancado=true;
 const a=P.find(p=>!p.salida);a?abrir(a.id):nuevo();
 setInterval(pintarT,1000);}

function iniciarTurno(){
 vacio=foto(true);aplicar();
 // configuración ⚙ → pestaña Turno
 $('#dcfg .tabs').insertAdjacentHTML('beforeend','<button type="button" data-tab="tu">Turno</button>');
 $('#dcfg .tabs').lastElementChild.onclick=()=>tab('tu');
 $('#cclo').parentElement.insertAdjacentHTML('beforebegin',`<section data-pn="tu" hidden><fieldset><legend>Alarmas del turno</legend>
<label>Sonido de la alarma<select id="tsonido"><option value="pitido">Pitido simple</option><option value="doble">Doble pitido</option><option value="campana">Campana</option><option value="sirena">Sirena</option><option value="suave">Tono suave</option></select></label><button type="button" id="tprobar">▶ Probar sonido</button>
<label>Aviso amarillo (min)<input type="number" id="taviso" min="1"></label><label>Tiempo máximo en emergencia (min)<input type="number" id="tlim" min="1"></label><p class="hint">Se guarda en este navegador.</p></fieldset></section>`);
 $('#bcfg').addEventListener('click',()=>{$('#tsonido').value=cfg.sonido||'pitido';$('#taviso').value=AVISO;$('#tlim').value=LIM;});
 $('#tsonido').addEventListener('change',()=>{cfg.sonido=val('tsonido');aplicar();pitar(true);});$('#tprobar').onclick=()=>pitar(true);
 ['taviso','tlim'].forEach(i=>$('#'+i).onchange=()=>{cfg.aviso=+val('taviso');cfg.lim=+val('tlim');aplicar();pintarT();});
 $('#mute').onclick=()=>{cfg.mute=!cfg.mute;aplicar();};
 $('#verlista').onclick=()=>verLista(true);$('#volver').onclick=()=>verLista(false);
 $('#bpac').oninput=$('#filtro').onchange=lista;
 $('#filas').onclick=e=>{const i=e.target.dataset.ir;if(i){verLista(false);abrir(i);}};
 $('#nom').oninput=()=>{const p=P.find(x=>x.id===act);if(p){p.nom=val('nom');if(!p.llegada&&p.nom)iniciar(p,val('llegada'));guardarPronto();pintarT();}};
 // cualquier cambio en el formulario actualiza el paciente abierto
 ['input','change','click'].forEach(t=>document.querySelectorAll('main,#dasma').forEach(z=>z.addEventListener(t,()=>{if(!cargando)setTimeout(()=>cambio(true));})));
 $('#nuevo').onclick=nuevo;
 $('#turno').onclick=e=>{const bt=e.target.closest('button');if(!bt)return;const d=bt.dataset,p=P.find(x=>x.id===act&&!x.salida);
  if(d.pid)return abrir(d.pid);
  if(!p)return;
  if(d.v){p.labs[d.v].visto=Date.now();}
  else if(d.lab){if(!p.llegada)iniciar(p,val('llegada'));p.labs.push({n:d.lab,t:Date.now(),m:+val('tmin')>0?+val('tmin'):+d.m});$('#tmin').value='';}
  else if(d.d){if(!confirm('¿Cerrar a '+(p.nom||p.cod)+' como '+d.d+'? Dejará de contar tiempo y de dar alarmas.'))return;
   guardar();p.salida=Date.now();p.destino=d.d;act=null;const s=P.filter(x=>!x.salida).sort((a,b)=>(a.llegada||9e15)-(b.llegada||9e15))[0];if(s)abrir(s.id);else nuevo();}
  else return;
  guardar();pintarT();};
 $('#csv').onclick=csv;
 $('#limplista').onclick=()=>{const cer=P.filter(p=>p.salida).length,ab=P.length-cer;
  if(!cer){alert('No hay pacientes atendidos que limpiar.'+(ab?' Los '+ab+' en emergencia se conservan; ciérralos con Egreso, Ingreso o Referido cuando corresponda.':''));return;}
  if(confirm('¿Descargar antes el CSV de los atendidos?'))csv();
  if(!confirm('Se borrarán '+cer+' paciente(s) atendido(s) de la lista. Los '+ab+' que siguen en emergencia se conservan. Esta acción no se puede deshacer. ¿Continuar?'))return;
  guardar();P=P.filter(p=>!p.salida);volcar();previo['#filas']=null;lista();pintarT();};
 $('#resp').onclick=()=>{guardar();bajar('respaldo-pacientes-esmayanson.json',JSON.stringify({v:1,P,cfg}),'application/json');};
 $('#rest').onclick=()=>$('#rfile').click();
 $('#rfile').onchange=e=>{const fl=e.target.files[0];e.target.value='';if(!fl)return;const r=new FileReader();
  r.onload=()=>{try{const d=JSON.parse(r.result);if(!Array.isArray(d.P)||!d.P.every(p=>p&&p.id&&p.cod&&p.llegada!==undefined&&Array.isArray(p.labs)&&p.f&&p.f.v))throw 0;
   if(!confirm('Esto reemplaza los '+P.length+' pacientes de este dispositivo por los '+d.P.length+' del respaldo. ¿Continuar?'))return;
   P=d.P;act=null;volcar();location.reload();}catch(x){alert('El archivo no es un respaldo de pacientes válido.');}};r.readAsText(fl);};
 $('#limpiar').onclick=()=>{const p=P.find(x=>x.id===act&&!x.salida);if(!p||!confirm('¿Borrar todo lo escrito en el formulario de '+(p.nom||p.cod)+'? El paciente sigue abierto con su cronómetro.'))return;
  const h=val('llegada'),n=val('hoja'),pe=val('pediatra');cargar(vacio);$('#llegada').value=h;$('#hoja').value=n;$('#pediatra').value=pe;cambio();};
 // empieza cuando se entra (o ya hay sesión abierta)
 const mirar=()=>{if(!document.body.classList.contains('bloq'))arrancar();};
 new MutationObserver(mirar).observe(document.body,{attributes:true,attributeFilter:['class']});mirar();
}
iniciarTurno();
})();
