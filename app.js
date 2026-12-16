const $=s=>document.querySelector(s), sel=new Set(), touched={}, nums={}, edit={};
const leer=el=>el.innerText.replace(/\u00a0/g,' ').trim();
const marcar=t=>esc(t).replace(/\[[^\]]*\]/g,'<mark>$&</mark>');
const unir=a=>a.length<2?a.join(''):a.slice(0,-1).join(', ')+(/^(i|hi(?![ae]))/i.test(a[a.length-1])?' e ':' y ')+a[a.length-1];
const esc=t=>t.replace(/&/g,'&amp;').replace(/</g,'&lt;');
const alerg=()=>{const a=[...document.querySelectorAll('#alc [data-al]:checked')].map(c=>c.dataset.al),o=$('#alx').value.trim();return $('#al').value==='positiva'?unir(a.concat(o?[o]:[])):'';};
const plural=(n,u)=>n+' '+(n==1?u:u=='mes'?'meses':u+'s');

const PASOS=[[2,'Segunda','primera'],[3,'Tercera','segunda']];
const MED={neb:['Nebulización con Doblened','nueva nebulización con Doblened','Nebulizar con Doblened (albuterol) {{neb}}'],alb:['Albuterol + solución salina','nebulización con albuterol y solución salina','Nebulizar con albuterol {{neb}} + solución salina'],hc:['Hidrocortisona','hidrocortisona {{hc}}','Hidrocortisona {{hc}}'],o2:['Oxigenoterapia','oxigenoterapia, con saturación de [valor] %','Oxigenoterapia'],rx:['Radiografía de tórax PA','radiografía de tórax PA','Radiografía de tórax PA'],hemo:['Hemograma','hemograma','Hemograma']};
function asma(){
 $('#pasos').innerHTML=PASOS.map(([n,t,a])=>`<fieldset data-p="${n}"><legend>${t} medicación</legend><label>Respuesta a la ${a}<select><option>sin mejoría clínica considerable</option><option>con mejoría parcial</option></select></label>${Object.entries(MED).map(([k,m])=>`<label class="chk"><input type="checkbox" value="${k}"> ${m[0]}</label>`).join('')}<label>Otro medicamento, dosis y vía<input type="text"></label></fieldset>`).join('');
 $('#dok').onclick=()=>$('#dasma').close();
 $('#rasma').onclick=()=>$('#dasma').showModal();
 $('#esq').onclick=()=>{const q={2:['neb','hc'],3:['neb','rx']};document.querySelectorAll('[data-p]').forEach(p=>p.querySelectorAll('[type=checkbox]').forEach(c=>c.checked=q[p.dataset.p].includes(c.value)));render();};
}
function pasos(){ if(!sel.has('asma'))return [];
 return PASOS.map(([n,,a])=>{const p=$(`[data-p="${n}"]`),k=[...p.querySelectorAll(':checked[type=checkbox]')].map(c=>c.value),o=p.querySelector('[type=text]').value.trim();
  const txt=k.map(x=>MED[x][1]).concat(o?[o]:[]), ind=k.map(x=>MED[x][2]).concat(o?[o]:[]);
  return txt.length?{n,e:`${n}. Paciente ${p.querySelector('select').value} luego de la ${a} medicación, por lo que se indica ${unir(txt)}.`,i:`${n===2?'Segunda':'Tercera'} medicación: ${ind.join('; ')}.`}:null;}).filter(Boolean);
}
function acceso(){
 const abrir=ok=>{document.body.classList.toggle('bloq',!ok);document.body.dataset.rol=ok?AUTH.rol:'';try{ok?sessionStorage.setItem('es',AUTH.user):sessionStorage.removeItem('es');}catch(e){} if(ok&&typeof prefs==='function')prefs();};
 try{const s=sessionStorage.getItem('es');if(s&&AUTH.resume(s))abrir(true);}catch(e){}
 $('#login').onsubmit=async e=>{e.preventDefault();const ok=await AUTH.login($('#lu').value,$('#lp').value);$('#lerr').textContent=ok?'':'Usuario o contraseña incorrectos';if(ok){abrir(true);$('#lp').value='';}};
 $('#salir').onclick=()=>{abrir(false);location.reload();};
}
function iniciar(){
 acceso(); asma();
 const plano=t=>t.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
 $('#buscar').addEventListener('input',()=>{const q=plano($('#buscar').value.trim());let n=0;
  document.querySelectorAll('.chip').forEach(c=>{c.hidden=!plano(c.textContent).includes(q);if(!c.hidden)n++;});$('#nada').hidden=n>0;});
 $('#ac').innerHTML=Object.entries(ACOMP).map(([k,v])=>`<option value="${k}">${v[0][0].toUpperCase()+v[0].slice(1)}</option>`).join('');
 $('#chips').innerHTML=[...SINT].sort((a,b)=>a.n.localeCompare(b.n,'es')).map(s=>`<button type="button" class="chip" data-id="${s.id}" aria-pressed="false">${s.n}</button>`).join('');
 $('#ex').innerHTML=Object.entries(EX).map(([k,e])=>`<label>${e.t}<select data-ex="${k}">${e.o.map(o=>`<option value="${o[0]}">${o[1]}</option>`).join('')}</select></label>`).join('');
 document.addEventListener('input',e=>{ if(e.target.closest('#login'))return; if(e.target.closest('.txt')){edit[e.target.id]=1;ver();return;} render();});
 $('#ci').addEventListener('input',()=>{edit.c=0;});
 document.querySelectorAll('.txt').forEach(el=>{
  el.contentEditable='plaintext-only'; if(el.contentEditable!=='plaintext-only')el.contentEditable='true';
  el.addEventListener('paste',e=>{e.preventDefault();document.execCommand('insertText',false,e.clipboardData.getData('text/plain'));});
  el.addEventListener('blur',()=>{if(edit[el.id])el.innerHTML=marcar(leer(el));});});
 document.querySelectorAll('[data-r]').forEach(b=>b.onclick=()=>{edit[b.dataset.r]=0;render();});
 $('#chips').addEventListener('click',e=>{const b=e.target.closest('.chip'); if(!b)return;
  const id=b.dataset.id; sel.has(id)?sel.delete(id):sel.add(id); b.setAttribute('aria-pressed',sel.has(id)); numeros(); sugerir(); render(); if(id==='asma'&&sel.has(id))$('#dasma').showModal();});
 $('#ex').addEventListener('change',e=>{touched[e.target.dataset.ex]=1;});
 document.querySelectorAll('[data-c]').forEach(b=>b.onclick=()=>copiar(leer($('#'+b.dataset.c)),b));
 $('#todo').onclick=e=>copiar(['h','e','i','c'].map(k=>leer($('#'+k))).filter(Boolean).join('\n\n'),e.target);
 $('#limpiar').onclick=()=>location.reload();
 render();
}
function numeros(){
 $('#nums').innerHTML=SINT.filter(s=>s.num&&sel.has(s.id)).map(s=>`<label>${s.num}<input type="number" min="1" data-n="${s.id}" value="${nums[s.id]||''}"></label>`).join('');
 document.querySelectorAll('[data-n]').forEach(i=>i.oninput=()=>{nums[i.dataset.n]=i.value;});
}
function sugerir(){ // fija los hallazgos del examen según los síntomas, salvo los que ya cambiaste a mano
 const base={}; SINT.filter(s=>sel.has(s.id)).forEach(s=>Object.assign(base,s.ex||{}));
 document.querySelectorAll('[data-ex]').forEach(x=>{const k=x.dataset.ex; if(!touched[k]) x.value=base[k]||EX[k].o[0][0];});
}
function render(){
 $('#anx').hidden=$('#an').value!=='otro'; $('#alx').hidden=$('#alc').hidden=$('#al').value!=='positiva'; $('#rasma').hidden=!sel.has('asma');
 const f=document.querySelector('[name=sexo]:checked').value==='femenino', sexo=f?'femenino':'masculino', g=t=>t.replace(/@/g,f?'a':'o');
 const A=ACOMP[$('#ac').value], ed=$('#edad').value, tn=$('#tn').value;
 const plano0=t=>t.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
 const edad=ed?plural(ed,$('#eu').value):'[edad]', tiempo=tn?'hace '+plural(tn,$('#tu').value):'hace [tiempo]';
 const an=$('#an').value, ant=an?'con antecedente mórbido de '+(an==='otro'?($('#anx').value||'[antecedente]'):an):'sin antecedentes mórbidos conocidos';
 const al=$('#al').value==='positiva'?' y alergia medicamentosa a '+(alerg()||'[fármaco]'):($('#al').value?' y alergias medicamentosas '+$('#al').value:'');
 const S=SINT.filter(s=>sel.has(s.id)), ev=S.filter(s=>s.ev), sx=S.filter(s=>!s.ev), fr=s=>s.f.replace('{n}',nums[s.id]||'[N]');
 const c=[]; if(ev.length)c.push('sufre '+unir(ev.map(fr)));
 if(sx.length) c.push((ev.length?'posteriormente ':'')+'inicia cuadro de '+fr(sx[0])+(sx.length>1?', acompañado de '+unir(sx.slice(1).map(fr)):''));
 const cuerpo=c.length?c.join(', y '):'[motivo de consulta]', pac=f?'la paciente':'el paciente';
 let H=`Paciente ${sexo} de ${edad}, ${ant}${al}. Según refiere ${A[0]}, ${pac} se encontraba estable hasta ${tiempo}, cuando ${cuerpo}.${$('#otroc').checked?' Acudió previamente a otro centro de salud, donde fue tratad'+(f?'a':'o')+' y dad'+(f?'a':'o')+' de alta, pero el cuadro persiste.':''} Por este motivo ${A[0]} ${A[1]?'deciden':'decide'} traer ${f?'a la':'al'} paciente a este centro de salud vía emergencia, donde, previa evaluación, se admite para manejo.`;
 const v=k=>{const x=document.querySelector(`[data-ex=${k}]`).value; return g(EX[k].o.find(o=>o[0]===x)[2]);};
 const rs=s=>s.r.replace('{n}',nums[s.id]||'[N]'), cr=[];
 if(ev.length)cr.push('sufre '+unir(ev.map(rs)));
 if(sx.length)cr.push((ev.length?'posteriormente ':'')+'presenta '+unir(sx.map(rs)));
 const resumen=cr.length?cr.join(', y '):'[motivo de consulta]';
 const vt=[['vt','T','°C'],['vf','FC','lpm'],['vr','FR','rpm'],['vs','Sat O₂','%']].filter(x=>$('#'+x[0]).value).map(x=>`${x[1]} ${$('#'+x[0]).value} ${x[2]}`);
 const p=parseFloat($('#vp').value); if(p>0){const kg=$('#pu').value==='lb'?p*0.45359237:p; vt.push('Peso '+p+' '+$('#pu').value+($('#pu').value==='lb'?' ('+kg.toFixed(1)+' kg)':''));}
 const cab=[v('ojos'),v('nariz'),v('oido')].join(', ');
 const ex=[`paciente ${v('estado')}, ${v('resp')}, ${v('temp')}, ${v('hid')}`,v('piel'),cab,v('amig'),v('pul'),v('cv'),v('abd'),v('ext'),v('les'),v('neuro')].filter(Boolean).join('; ');
 let E=g(`Paciente ${sexo} de ${edad}, ${ant}${al}, quien ${tiempo} ${resumen}. Se recibe en el área de emergencia pediátrica, en compañía de ${A[0]}.${vt.length?' Signos vitales: '+vt.join(', ')+'.':''} Al examen físico: ${ex}.`)+pasos().map(p=>'\n\n'+p.e).join('');
 const orden=Object.keys(IND), k=new Set(S.flatMap(s=>s.ind||[])); if(document.querySelector('[data-ex=hid]').value==='des')k.add('sol'); if(k.has('dengue'))k.delete('hemo'); poner.forEach(x=>k.add(x)); window.KBASE=[...k]; quitar.forEach(x=>k.delete(x));
 const AL=plano0(alerg()), aviso=x=>{let t=IND[x];if(AL){if((x==='lavq'||x==='ocu')&&/betalact|penicilin|cefalospor/.test(AL))t+=' ⚠ ALERGIA REFERIDA ('+alerg()+'): elegir un antibiótico alternativo.';if(x==='quem'&&/sulfa/.test(AL))t+=' ⚠ ALERGIA REFERIDA a sulfonamidas: NO usar sulfadiazina de plata, elegir alternativa.';}return t;};
 const I=orden.filter(x=>k.has(x)).map((x,n)=>`${n+1}. ${aviso(x)}`).join('\n')+pasos().map(p=>'\n\n'+p.i).join('')||'[Indicaciones]';
  const C=$('#ci').value?g(CIERRE[$('#ci').value]):'';
 [['h',H],['e',typeof fd==='function'?fd(E):E],['i',typeof fd==='function'?fd(I):I],['c',C]].forEach(([id,t])=>{if(!edit[id])$('#'+id).innerHTML=marcar(t);});
 ver();
}
function ver(){document.querySelectorAll('.txt').forEach(el=>el.classList.toggle('ed',!!edit[el.id]));document.querySelectorAll('[data-r]').forEach(b=>b.hidden=!edit[b.dataset.r]);}
function copiar(t,b){const ok=()=>{const o=b.textContent;b.textContent='¡Copiado!';setTimeout(()=>b.textContent=o,1200);};
 navigator.clipboard?navigator.clipboard.writeText(t).then(ok):(()=>{const a=document.createElement('textarea');a.value=t;document.body.append(a);a.select();document.execCommand('copy');a.remove();ok();})();}
iniciar();
