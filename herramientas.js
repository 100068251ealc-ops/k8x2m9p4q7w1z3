// Gestión de diagnósticos + calculadora de dosis por peso
const guardarDG=()=>ALM.set('DG',DG);
function pintar(){
 [...sel].forEach(id=>{if(!SINT.some(s=>s.id===id))sel.delete(id);});
 $('#chips').innerHTML=[...SINT].sort((a,b)=>a.n.localeCompare(b.n,'es')).map(s=>`<button type="button" class="chip" data-id="${s.id}" aria-pressed="${sel.has(s.id)}">${esc(s.n)}</button>`).join('');
 $('#buscar').dispatchEvent(new Event('input'));numeros();sugerir();render();
}
document.body.insertAdjacentHTML('beforeend',`
<dialog id="ddg"><h2>Diagnósticos</h2>
<label>Diagnóstico<select id="dgs"></select></label>
<label>Nombre<input id="dgn"></label>
<label>Frase en la historia ([corchetes] = dato por completar, {n} = número)<textarea id="dgf" rows="3"></textarea></label>
<label>Frase corta para la evolución<input id="dgr"></label>
<label class="chk"><input type="checkbox" id="dge"> Es un evento previo (trauma, ingesta, picadura…)</label>
<label>Si pide un número, ¿qué pregunta? (usa {n} en las frases)<input id="dgu"></label>
<fieldset><legend>Examen físico sugerido</legend><div class="grid" id="dgx"></div></fieldset>
<fieldset><legend>Indicaciones sugeridas</legend><div id="dgi" style="max-height:170px;overflow:auto"></div><label>Indicaciones nuevas (una por línea)<textarea id="dgo" rows="3"></textarea></label></fieldset>
<div class="acc"><button type="button" id="dgg" class="big">Guardar</button><button type="button" id="dgd">Eliminar</button><button type="button" id="dgep">Exportar</button><button type="button" id="dgim">Importar</button><button type="button" id="dgre">Restaurar originales</button><button type="button" id="dgc">Cerrar</button></div><input type="file" id="dgfi" accept=".json" hidden></dialog>
<dialog id="dcal"><h2>Calculadora de dosis</h2><p id="cpeso"></p><input type="search" id="cbus" placeholder="Buscar medicamento…"><div id="ctab"></div><p class="hint">Verifica siempre contra la concentración real del frasco o ampolla antes de administrar.</p><div class="acc"><button type="button" id="ccl">Cerrar</button></div></dialog>`);
function opcionesDG(sel_){$('#dgs').innerHTML='<option value="">— Nuevo diagnóstico —</option>'+[...SINT].sort((a,b)=>a.n.localeCompare(b.n,'es')).map(s=>`<option value="${s.id}">${esc(s.n)}</option>`).join('');$('#dgs').value=sel_||'';cargarDG();}
function cargarDG(){
 const s=SINT.find(x=>x.id===$('#dgs').value)||{}, ik=(s.ind||[]).filter(k=>!k.startsWith('u_')), xi=(s.ind||[]).filter(k=>k.startsWith('u_')).map(k=>IND[k]);
 $('#dgn').value=s.n||'';$('#dgf').value=s.f||'';$('#dgr').value=s.r||'';$('#dge').checked=!!s.ev;$('#dgu').value=s.num||'';$('#dgo').value=xi.join('\n');
 $('#dgx').innerHTML=Object.entries(EX).map(([k,e])=>`<label>${e.t}<select data-gx="${k}"><option value="">(automático)</option>${e.o.map(o=>`<option value="${o[0]}">${o[1]}</option>`).join('')}</select></label>`).join('');
 document.querySelectorAll('[data-gx]').forEach(x=>x.value=(s.ex||{})[x.dataset.gx]||'');
 $('#dgi').innerHTML=Object.keys(IND).filter(k=>!k.startsWith('u_')).map(k=>`<label class="chk"><input type="checkbox" value="${k}" ${ik.includes(k)?'checked':''}> ${esc(IND[k])}</label>`).join('');
 $('#dgd').hidden=!s.id;
}
function abrirDG(nuevo){if(!AUTH.esEditor)return;opcionesDG(nuevo?'':[...sel][0]||'');$('#ddg').showModal();}

$('#dgs').onchange=cargarDG;$('#dgc').onclick=()=>$('#ddg').close();
$('#dgg').onclick=()=>{
 const n=$('#dgn').value.trim(); if(!n){$('#dgn').focus();return;}
 const id=$('#dgs').value||'u'+Date.now().toString(36), f=$('#dgf').value.trim()||n.toLowerCase(), ex={};
 document.querySelectorAll('[data-gx]').forEach(x=>{if(x.value)ex[x.dataset.gx]=x.value;});
 const o={id,n,f,r:$('#dgr').value.trim()||f,ex,ind:[...document.querySelectorAll('#dgi :checked')].map(c=>c.value),xi:$('#dgo').value.split('\n').map(t=>t.trim()).filter(Boolean)};
 if($('#dge').checked)o.ev=1; if($('#dgu').value.trim())o.num=$('#dgu').value.trim();
 if($('#dgs').value)DG.edit[id]=o; else DG.custom.push(o);
 guardarDG();aplicarDG();pintar();opcionesDG(id);
};
$('#dgd').onclick=()=>{const id=$('#dgs').value; if(!id||!confirm('¿Eliminar este diagnóstico?'))return;
 if(ORIG.some(s=>s.id===id)){DG.del.push(id);delete DG.edit[id];}else{DG.custom=DG.custom.filter(s=>s.id!==id);delete DG.edit[id];}
 guardarDG();aplicarDG();pintar();opcionesDG('');};
$('#dgre').onclick=()=>{if(!confirm('Se descartan todos tus cambios y vuelven los diagnósticos originales. ¿Continuar?'))return;DG={custom:[],edit:{},del:[]};guardarDG();aplicarDG();pintar();opcionesDG('');};
$('#dgep').onclick=()=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(DG,null,1)],{type:'application/json'}));a.download='diagnosticos-esmayanson.json';a.click();URL.revokeObjectURL(a.href);};
$('#dgim').onclick=()=>$('#dgfi').click();
$('#dgfi').onchange=e=>{const fl=e.target.files[0];if(!fl)return;const r=new FileReader();r.onload=()=>{try{const d=JSON.parse(r.result);if(!Array.isArray(d.custom)||typeof d.edit!=='object'||!Array.isArray(d.del))throw 0;DG=d;guardarDG();aplicarDG();pintar();opcionesDG('');}catch(x){alert('El archivo no es un respaldo válido.');}};r.readAsText(fl);e.target.value='';};

// ---- Calculadora: d = mg por kg (÷div si se reparte), mL = mg × a ÷ b; v = mL por kg directo ----
let DOSIS=[
['Ranitidina',[{l:'EV/IM',d:1,a:2,b:50}]],
['Diazepam',[{l:'EV / IM',v:0.03},{l:'Rectal',v:0.01}]],
['Adrenalina (1 mg/mL)',[{l:'IM',v:0.01}]],
['Paracetamol',[{l:'EV 10 mg/kg',d:10,a:100,b:1000},{l:'EV 15 mg/kg',d:15,a:100,b:1000},{l:'Jarabe 10 mg/kg',d:10,a:5,b:120},{l:'Jarabe 15 mg/kg',d:15,a:5,b:120}]],
['Hidrocortisona',[{l:'IM / EV',d:2,a:5,b:100}]],
['Difenhidramina',[{l:'IM / EV',d:2,a:1,b:20}]],
['Diclofenac',[{l:'IM',d:1,a:3,b:75}]],
['Atropina',[{l:'',v:0.01}]],
['Dipirona',[{l:'1 g/2 mL',d:30,a:2,b:1000},{l:'2.5 g/5 mL',d:30,a:5,b:2500}]],
['Neumulubrina',[{l:'500 mg/2 mL',d:30,a:2,b:500},{l:'1 g/2 mL',d:30,a:2,b:1000},{l:'2.5 g/5 mL',d:30,a:5,b:2500}]],
['Metoclopramida',[{l:'',d:0.12,a:2,b:10}]],
['Dramidom',[{l:'',d:1.2,a:1,b:50}]],
['Dexametasona',[{l:'',d:0.6}]],
['Sertal simple',[{l:'',d:0.5,a:2,b:20}]],
['Doblenet (albuterol) neb.',[{l:'',d:0.15,a:1,b:3}]],
['Ketorolaco',[{l:'30 mg/mL',d:0.5,a:1,b:30},{l:'60 mg/2 mL',d:0.5,a:2,b:60}]],
['Epamin inicio',[{l:'',d:20,a:5,b:250}]],
['Epamin mantenimiento',[{l:'por dosis',d:5,div:3,a:5,b:250}]],
['Sinedol gotas',[{l:'',d:10,a:1,b:80}]],
['Cataflam',[{l:'',d:0.3}]],
['Clamox',[{l:'por dosis',d:40,div:2,a:5,b:457}]],
['Esteroide',[{l:'',d:1,a:5,b:15}]]];
const rd=x=>String(+x.toFixed(2));
function calc(){
 const p=parseFloat($('#vp').value), kg=$('#pu').value==='lb'?p*0.45359237:p, q=($('#cbus').value||'').toLowerCase();
 if(!(p>0)){$('#cpeso').textContent='Escribe primero el peso del paciente en la sección Paciente.';$('#ctab').innerHTML='';return;}
 $('#cpeso').innerHTML=`Peso: <b>${rd(kg)} kg</b>`;
 $('#ctab').innerHTML='<table class="tcal"><tr><th>Medicamento</th><th>mg</th><th>mL</th><th>Fórmula</th></tr>'+DOSIS.filter(m=>m[0].toLowerCase().includes(q)).map(([n,rs])=>rs.map((r,i)=>{
  const mg=r.d!=null?kg*r.d/(r.div||1):null, ml=r.v!=null?kg*r.v:(r.a?mg*r.a/r.b:null);
  const fo=r.v!=null?`${r.v} × kg`:`${r.d} × kg${r.div?' ÷ '+r.div:''}`+(r.a?` → mg × ${r.a} ÷ ${r.b}`:'');
  return `<tr><td>${i?'':'<b>'+esc(n)+'</b><br>'}${esc(r.l)}</td><td>${mg==null?'—':rd(mg)}</td><td><b>${ml==null?'—':rd(ml)}</b></td><td>${fo}</td></tr>`;}).join('')).join('')+'</table>';
}
$('#bcal').onclick=()=>{$('#cbus').value='';calc();$('#dcal').showModal();};
$('#cbus').oninput=calc;$('#ccl').onclick=()=>$('#dcal').close();

// ---- Dosis calculadas ({{clave}} en las indicaciones). d = mg/kg (dl si es menor de 'cut' años); mL = mg × a ÷ b; min = edad mínima; max = tope en mg; al = palabras de alergia que lo bloquean ----
let FD={
par:{d:15,dl:10,cut:2,a:100,b:1000,via:'EV',al:['paracetamol','acetaminof','tylenol','panadol','analgesic','antipiretic']},
hc:{d:2,a:5,b:100,via:'IM o EV',al:['hidrocortis','corticoid','esteroid']},
diclo:{d:1,a:3,b:75,via:'IM',min:2,al:['diclofenac','dioxaflex','cataflam','aine','antiinflamatorio','ibuprofeno','analgesic']},
ketor:{d:0.5,a:1,b:30,via:'EV',min:2,al:['ketorolac','dolket','aine','antiinflamatorio','ibuprofeno','analgesic']},
sinedol:{d:10,a:1,b:80,via:'VO',min:1,al:['sinedol','dipirona','metamizol','neomelubrina','novalgina','analgesic','antipiretic']},
dram:{d:1.2,a:1,b:50,via:'EV',min:2,al:['dimenhidrinato','dramidon']},
fend:{d:2,a:1,b:20,via:'EV',min:2,al:['difenhidramina','fendramin','benadryl']},
neb:{d:0.15,a:1,b:3,via:'nebulizado',al:['albuterol','salbutamol','doblened']},
ran:{d:1,a:2,b:50,via:'EV',al:['ranitidina']},
adre:{d:0.01,a:1,b:1,via:'IM',max:0.5,al:[]}};
const FD0=JSON.parse(JSON.stringify(FD)),DOSIS0=JSON.parse(JSON.stringify(DOSIS));
try{const m=ALM.get('med')||{};if(m.FD)FD=m.FD;if(m.DOSIS)DOSIS=m.DOSIS;}catch(e){}
[['par',['analgesic','antipiretic']],['diclo',['analgesic']],['ketor',['analgesic']],['sinedol',['analgesic','antipiretic']]].forEach(([k,w])=>{if(FD[k]){FD[k].al=FD[k].al||[];w.forEach(x=>{if(!FD[k].al.includes(x))FD[k].al.push(x);});}});
function paciente(){
 const p=parseFloat($('#vp').value), e=parseFloat($('#edad').value), u=$('#eu').value;
 return {kg:p>0?($('#pu').value==='lb'?p*0.45359237:p):null, ed:e>0?(u==='año'?e:u==='mes'?e/12:e/365):null};
}
function fd(t){
 const k=paciente(), al=alerg().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
 return t.replace(/\{\{(\w+)\}\}/g,(m,c)=>{const f=FD[c]; if(!f)return '[dosis]';
  if(al&&(f.al||[]).some(x=>x&&al.includes(x)))return '⚠ ALERGIA REFERIDA ('+alerg()+'): NO administrar, elegir alternativa';
  if(!k.kg)return '[dosis según peso]';
  const w=[], bajo=f.dl!=null&&(k.ed==null||k.ed<f.cut), dk=bajo?f.dl:f.d, mg=k.kg*dk, ml=mg*f.a/f.b;
  if(f.dl!=null&&k.ed==null)w.push('edad no indicada, se usó la dosis menor');
  if(f.min&&k.ed!=null&&k.ed<f.min)w.push('menor de '+f.min+(f.min==1?' año':' años'));
  if(f.max&&mg>f.max)w.push('supera '+f.max+' mg');
  return `${+mg.toFixed(1)} mg (${rd(ml)} mL)${f.via?' '+f.via:''}${w.length?' ⚠ verificar: '+w.join(', '):''}`;});
}

// ---- Lista de indicaciones sugeridas, con casillas para quitar o añadir ----
$('#ex').closest('fieldset').insertAdjacentHTML('afterend','<fieldset><legend>Indicaciones sugeridas (desmarca las que no se justifican)</legend><input type="search" id="indbus" placeholder="Buscar indicación o tipo (laboratorio, imagen, medicación…)" aria-label="Buscar indicación"><div id="indsel"></div><select id="indadd"></select></fieldset>');
function pintarInd(){
 const base=window.KBASE||[], vis=[...new Set(base.concat([...poner]))], plano=t=>t.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
 const tx=k=>IND[k].replace(/\{\{\w+\}\}/g,'…'), q=plano($('#indbus').value.trim());
 const ord=ks=>[...ks].sort((a,b)=>TIPOS.indexOf(tipoDe(a))-TIPOS.indexOf(tipoDe(b))||tx(a).localeCompare(tx(b),'es')); // por tipo y, dentro, alfabético
 const coincide=k=>!q||plano(tx(k)+' '+tipoDe(k)).includes(q);
 const lista=(q?Object.keys(IND):vis).filter(coincide); // con texto en la búsqueda se recorre todo el catálogo
 let t='',cab=null;
 ord(lista).forEach(k=>{if(tipoDe(k)!==cab){cab=tipoDe(k);t+=`<div class="tipoh">${esc(cab)}</div>`;}
  t+=`<label class="chk"><input type="checkbox" value="${k}" ${vis.includes(k)&&!quitar.has(k)?'checked':''}> ${esc(tx(k))}</label>`;});
 $('#indsel').innerHTML=t||`<p class="hint">${q?'Ninguna indicación coincide con la búsqueda.':'Marca un motivo de consulta para ver las indicaciones sugeridas.'}</p>`;
 let o='<option value="">+ Añadir otra indicación…</option>';
 TIPOS.forEach(tp=>{const ks=ord(Object.keys(IND).filter(k=>!vis.includes(k)&&tipoDe(k)===tp));if(ks.length)o+=`<optgroup label="${esc(tp)}">`+ks.map(k=>`<option value="${k}">${esc(tx(k))}</option>`).join('')+'</optgroup>';});
 $('#indadd').innerHTML=o;
}
function pintarResumen(){
 const alt=[...document.querySelectorAll('[data-ex]')].filter(x=>x.selectedIndex>0).map(x=>EX[x.dataset.ex].t+': '+x.options[x.selectedIndex].text);
 $('#exres').textContent=alt.length?'Alterado: '+alt.join(' · '):'Todo normal (toca para cambiar)';
 $('#selmot').innerHTML=[...sel].map(id=>SINT.find(s=>s.id===id)).filter(Boolean).map(s=>`<button type="button" class="chip sel" data-q="${s.id}" title="Quitar">${esc(s.n)} ✕</button>`).join('');
}
$('#selmot').addEventListener('click',e=>{const b=e.target.closest('[data-q]');if(!b)return;const c=document.querySelector('#chips .chip[data-id="'+b.dataset.q+'"]');if(c)c.click();});
const _render=render; render=function(){_render();pintarInd();pintarResumen();};
$('#indsel').addEventListener('click',e=>{const c=e.target.closest('[type=checkbox]');if(!c)return;const k=c.value,ya=(window.KBASE||[]).includes(k);
 if(c.checked){quitar.delete(k);if(!ya)poner.add(k);}else{quitar.add(k);}}); // marcar una indicación que no estaba sugerida (desde la búsqueda) la añade
$('#indadd').addEventListener('change',e=>{if(e.target.value){poner.add(e.target.value);quitar.delete(e.target.value);render();}});
$('#chips').addEventListener('click',()=>{quitar.clear();poner.clear();},true);
render();

// ---- Menú ☰ ----
$('#bmenu').onclick=e=>{e.stopPropagation();const m=$('#menu');m.hidden=!m.hidden;$('#bmenu').setAttribute('aria-expanded',!m.hidden);};
document.addEventListener('click',e=>{if(!e.target.closest('#menu')&&e.target.id!=='bmenu')$('#menu').hidden=true;});
$('#menu').addEventListener('click',()=>{$('#menu').hidden=true;});

// ---- Apariencia por usuario ----
const TEMAS=[['ambar','Ámbar cálido (original)'],['claro','Clínico claro'],['oscuro','Modo oscuro'],['contraste','Alto contraste']];
const leerPref=()=>{try{return JSON.parse(localStorage.getItem('esm_pref_'+AUTH.user)||'{}');}catch(e){return {};}};
function prefs(){const p=leerPref();document.documentElement.dataset.tema=p.t||'ambar';document.documentElement.dataset.fs=p.f||'n';}
function guardarPref(){const p={t:document.querySelector('[name=tema]:checked').value,f:$('#tfs').value};try{localStorage.setItem('esm_pref_'+AUTH.user,JSON.stringify(p));}catch(e){}prefs();}

// ---- Configuración ⚙ ----
document.body.insertAdjacentHTML('beforeend',`
<dialog id="dcfg"><h2>Configuración</h2>
<div class="tabs"><button type="button" data-tab="ap">Apariencia</button><button type="button" data-tab="cu">Cuenta y seguridad</button><button type="button" data-tab="bd" class="solo-editor">Base clínica</button><button type="button" data-tab="rs" class="solo-editor">Respaldo</button></div>
<section data-pn="ap"><fieldset><legend>Paleta de color</legend>${TEMAS.map(t=>`<label class="chk"><input type="radio" name="tema" value="${t[0]}"> ${t[1]}</label>`).join('')}</fieldset><label>Tamaño de letra<select id="tfs"><option value="n">Normal</option><option value="g">Grande</option></select></label><p class="hint">Se guarda por usuario en este navegador.</p></section>
<section data-pn="cu" hidden><fieldset><legend>Cambiar mi contraseña</legend><label>Contraseña actual<input type="password" id="pv" autocomplete="current-password"></label><label>Nueva contraseña<input type="password" id="pn" autocomplete="new-password"></label><label>Repetir nueva contraseña<input type="password" id="pn2" autocomplete="new-password"></label><button type="button" id="pgo">Cambiar contraseña</button><p class="msg" id="pmsg"></p></fieldset>
<fieldset class="solo-editor"><legend>Usuarios y roles</legend><div class="grid"><label>Usuario<input id="nu" autocomplete="off"></label><label>Contraseña inicial<input id="np" type="password" autocomplete="new-password"></label><label>Rol<select id="nr"><option value="lector">Lector / Limitado</option><option value="editor">Editor</option></select></label></div><button type="button" id="ngo">Crear usuario</button><p class="msg" id="umsg"></p><div id="ulist"></div></fieldset></section>
<section data-pn="bd" class="solo-editor" hidden><fieldset><legend>Base de datos clínica</legend><div class="acc"><button type="button" id="cdg">Gestión de diagnósticos</button><button type="button" id="cmed">Medicamentos y dosis</button><button type="button" id="cfab">Restaurar valores de fábrica</button></div><p class="hint">Restaurar borra tus diagnósticos y fórmulas editados. No toca los usuarios.</p></fieldset></section>
<section data-pn="rs" class="solo-editor" hidden><fieldset><legend>Respaldo y sincronización</legend><div class="acc"><button type="button" id="rex">Exportar configuración completa (JSON)</button><button type="button" id="rim">Importar JSON</button></div><p class="hint">Incluye usuarios, diagnósticos y fórmulas. Importar reemplaza lo actual en este dispositivo.</p><p class="msg" id="rmsg"></p><input type="file" id="rfi" accept=".json" hidden></fieldset></section>
<div class="acc"><button type="button" id="cclo">Cerrar</button></div></dialog>
<dialog id="dmed"><h2>Medicamentos y dosis</h2>
<p class="hint">Indicaciones: usa {{clave}} en el texto de una indicación (por ejemplo {{sentrol}}). mL = mg × ÷. Las alergias son palabras que bloquean el fármaco.</p>
<h3>Dosis en las Indicaciones</h3><div class="scr"><table class="tmed" id="tfd"></table></div><button type="button" class="mini" id="afd">+ Añadir fila</button>
<h3>Calculadora (tabla completa)</h3><div class="scr"><table class="tmed" id="tdo"></table></div><button type="button" class="mini" id="ado">+ Añadir fila</button>
<p class="msg" id="mmsg"></p><div class="acc"><button type="button" id="mgo" class="big">Guardar</button><button type="button" id="mcl">Cerrar</button></div></dialog>`);
function tab(t){document.querySelectorAll('[data-pn]').forEach(p=>p.hidden=p.dataset.pn!==t);document.querySelectorAll('[data-tab]').forEach(b=>b.setAttribute('aria-selected',b.dataset.tab===t));}
document.querySelectorAll('[data-tab]').forEach(b=>b.onclick=()=>tab(b.dataset.tab));
$('#bcfg').onclick=()=>{const p=leerPref();document.querySelector(`[name=tema][value=${p.t||'ambar'}]`).checked=true;$('#tfs').value=p.f||'n';$('#pmsg').textContent=$('#umsg').textContent='';if(AUTH.esEditor)listaU();tab('ap');$('#dcfg').showModal();};
$('#cclo').onclick=()=>$('#dcfg').close();
document.querySelectorAll('[name=tema]').forEach(r=>r.onchange=guardarPref);$('#tfs').onchange=guardarPref;
$('#pgo').onclick=async()=>{const n=$('#pn').value;if(n!==$('#pn2').value){$('#pmsg').textContent='Las contraseñas nuevas no coinciden.';return;}const m=await AUTH.propia($('#pv').value,n);$('#pmsg').textContent=m||'Contraseña cambiada.';if(!m)$('#pv').value=$('#pn').value=$('#pn2').value='';};
// usuarios
function listaU(){$('#ulist').innerHTML=Object.entries(AUTH.users()).map(([u,r])=>`<div class="urow"><b>${esc(u)}</b><small>${r.activo===false?'(suspendido)':''}</small><select data-ur="${esc(u)}"><option value="editor"${r.rol==='editor'?' selected':''}>Editor</option><option value="lector"${r.rol==='lector'?' selected':''}>Lector / Limitado</option></select><button type="button" data-ua="${esc(u)}" data-op="act">${r.activo===false?'Activar':'Suspender'}</button><button type="button" data-ua="${esc(u)}" data-op="clv">Restablecer clave</button><button type="button" data-ua="${esc(u)}" data-op="del">Eliminar</button></div>`).join('');}
$('#ngo').onclick=async()=>{if(!AUTH.esEditor)return;const m=await AUTH.crear($('#nu').value,$('#np').value,$('#nr').value);$('#umsg').textContent=m||'Usuario creado.';if(!m){$('#nu').value=$('#np').value='';listaU();}};
$('#ulist').addEventListener('click',async e=>{const b=e.target.closest('[data-ua]');if(!b||!AUTH.esEditor)return;const u=b.dataset.ua,r=AUTH.users()[u],yo=u===AUTH.user,ult=r.rol==='editor'&&r.activo!==false&&AUTH.editores()<2,msg=t=>$('#umsg').textContent=t;
 if(b.dataset.op==='act'){if(yo||ult){msg(yo?'No puedes suspender tu propia cuenta.':'Debe quedar al menos un editor activo.');return;}AUTH.set(u,'activo',r.activo===false);}
 else if(b.dataset.op==='clv'){const p=prompt('Nueva contraseña para '+u+' (mínimo 4 caracteres):');if(!p)return;if(p.length<4){msg('Mínimo 4 caracteres.');return;}await AUTH.cambiarClave(u,p);msg('Contraseña de '+u+' restablecida.');}
 else{if(yo||ult){msg(yo?'No puedes eliminar tu propia cuenta.':'Debe quedar al menos un editor activo.');return;}if(!confirm('¿Eliminar al usuario '+u+'?'))return;AUTH.del(u);msg('Usuario eliminado.');}
 listaU();});
$('#ulist').addEventListener('change',e=>{const s=e.target.closest('[data-ur]');if(!s||!AUTH.esEditor)return;const u=s.dataset.ur,r=AUTH.users()[u];
 if(s.value==='lector'&&(u===AUTH.user||(r.rol==='editor'&&r.activo!==false&&AUTH.editores()<2))){$('#umsg').textContent='Debe quedar al menos un editor activo (y no puedes quitarte el rol a ti mismo).';s.value=r.rol;return;}
 AUTH.set(u,'rol',s.value);$('#umsg').textContent='Rol actualizado.';});
// base clínica
$('#cdg').onclick=()=>abrirDG(true);
$('#cmed').onclick=()=>{if(!AUTH.esEditor)return;pintarMed();$('#mmsg').textContent='';$('#dmed').showModal();};
function guardarMed(){ALM.set('med',{FD,DOSIS});}
$('#cfab').onclick=()=>{if(!AUTH.esEditor||!confirm('Se descartan tus diagnósticos y fórmulas editados y vuelven los originales. Los usuarios no cambian. ¿Continuar?'))return;
 DG={custom:[],edit:{},del:[]};guardarDG();aplicarDG();FD=JSON.parse(JSON.stringify(FD0));DOSIS=JSON.parse(JSON.stringify(DOSIS0));ALM.set('med',null);pintar();};
// editor de medicamentos
const COLF=[['d','mg/kg'],['dl','mg/kg menores'],['cut','menores de (años)'],['a','mL: ×'],['b','÷'],['via','Vía'],['min','Edad mín. (años)'],['max','Máx. mg']];
const vv=x=>x==null?'':esc(String(x)), filaFD=(k,f)=>`<tr><td><input data-k value="${esc(k)}" size="8"></td>${COLF.map(c=>`<td><input data-f="${c[0]}" value="${vv(f[c[0]])}" size="6"></td>`).join('')}<td><input data-f="al" value="${esc((f.al||[]).join(', '))}" size="20"></td><td><button type="button" class="mini" data-del>✕</button></td></tr>`;
const COLD=[['n','Medicamento'],['l','Presentación / vía'],['d','mg/kg'],['div','÷ reparto'],['v','mL/kg directo'],['a','mL: ×'],['b','÷']];
const filaDO=(n,r)=>`<tr>${COLD.map(c=>`<td><input data-g="${c[0]}" value="${vv(c[0]==='n'?n:r[c[0]])}" size="${c[0]==='n'||c[0]==='l'?14:6}"></td>`).join('')}<td><button type="button" class="mini" data-del>✕</button></td></tr>`;
function pintarMed(){
 $('#tfd').innerHTML='<tr><th>Clave</th>'+COLF.map(c=>`<th>${c[1]}</th>`).join('')+'<th>Alergias (coma)</th><th></th></tr>'+Object.entries(FD).map(([k,f])=>filaFD(k,f)).join('');
 $('#tdo').innerHTML='<tr>'+COLD.map(c=>`<th>${c[1]}</th>`).join('')+'<th></th></tr>'+DOSIS.flatMap(([n,rs])=>rs.map(r=>filaDO(n,r))).join('');
}
$('#afd').onclick=()=>$('#tfd').insertAdjacentHTML('beforeend',filaFD('',{}));$('#ado').onclick=()=>$('#tdo').insertAdjacentHTML('beforeend',filaDO('',{}));
$('#dmed').addEventListener('click',e=>{const b=e.target.closest('[data-del]');if(b)b.closest('tr').remove();});
$('#mcl').onclick=()=>$('#dmed').close();
const num=v=>{v=String(v).trim().replace(',','.');return v===''?null:+v;};
$('#mgo').onclick=()=>{if(!AUTH.esEditor)return;const err=t=>{$('#mmsg').textContent=t;};const nf={};
 for(const tr of $('#tfd').querySelectorAll('tr')){const ki=tr.querySelector('[data-k]');if(!ki)continue;const k=ki.value.trim().toLowerCase();if(!k)continue;if(!/^[a-z0-9_]+$/.test(k))return err('Clave "'+k+'": usa solo letras, números y guion bajo.');if(nf[k])return err('Clave repetida: '+k);
  const o={};tr.querySelectorAll('[data-f]').forEach(i=>{const f=i.dataset.f;if(f==='al')o.al=i.value.split(',').map(x=>x.trim().toLowerCase()).filter(Boolean);else if(f==='via')o.via=i.value.trim();else{const n=num(i.value);if(n!=null&&!isNaN(n))o[f]=n;}});
  if(!(o.d>0)||!(o.a>0)||!(o.b>0))return err('Fila "'+k+'": mg/kg, × y ÷ deben ser números mayores que 0.');if(o.dl!=null&&!(o.cut>0))return err('Fila "'+k+'": si hay dosis para menores, indica la edad de corte.');nf[k]=o;}
 const g=new Map();
 for(const tr of $('#tdo').querySelectorAll('tr')){const gi=tr.querySelector('[data-g]');if(!gi)continue;const r={};let n='';tr.querySelectorAll('[data-g]').forEach(i=>{const f=i.dataset.g;if(f==='n')n=i.value.trim();else if(f==='l')r.l=i.value.trim();else{const x=num(i.value);if(x!=null&&!isNaN(x))r[f]=x;}});if(!n)continue;
  if(!(r.v>0)&&!(r.d>0))return err('Fila "'+n+'": indica mg/kg o mL/kg directo.');if(r.d>0&&r.a!=null&&!(r.b>0))return err('Fila "'+n+'": el divisor debe ser mayor que 0.');if(!g.has(n))g.set(n,[]);g.get(n).push(r);}
 FD=nf;DOSIS=[...g].map(([n,rs])=>[n,rs]);guardarMed();render();$('#mmsg').textContent='Guardado.';};
// respaldo
$('#rex').onclick=()=>{if(!AUTH.esEditor)return;const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify({v:2,users:AUTH.exportar(),DG,med:{FD,DOSIS}},null,1)],{type:'application/json'}));a.download='esmayanson-configuracion.json';a.click();URL.revokeObjectURL(a.href);};
$('#rim').onclick=()=>{if(AUTH.esEditor)$('#rfi').click();};
$('#rfi').onchange=e=>{const fl=e.target.files[0];e.target.value='';if(!fl||!AUTH.esEditor)return;const r=new FileReader();r.onload=()=>{try{const d=JSON.parse(r.result);
 if(!d.users||!d.DG||!Array.isArray(d.DG.custom)||!d.med||!d.med.FD||!Array.isArray(d.med.DOSIS))throw 0;
 if(!Object.values(d.users).some(u=>u.rol==='editor'&&u.activo!==false))throw 1;
 if(!confirm('Esto reemplaza usuarios, diagnósticos y fórmulas de este dispositivo. ¿Continuar?'))return;
 AUTH.importar(d.users);DG=d.DG;guardarDG();FD=d.med.FD;DOSIS=d.med.DOSIS;guardarMed();$('#rmsg').textContent='Importado. Recargando…';setTimeout(()=>location.reload(),600);}
 catch(x){$('#rmsg').textContent=x===1?'El respaldo no tiene ningún editor activo.':'El archivo no es un respaldo válido.';}};r.readAsText(fl);};
if(!document.body.classList.contains('bloq'))prefs();
ALM.montar();
