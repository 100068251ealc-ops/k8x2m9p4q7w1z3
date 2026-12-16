// Usuarios y roles. Se guardan en este navegador: sirven para ordenar el uso, no son seguridad real.
const AUTH=(()=>{
 let U=ALM.get('users')||{};
 if(!U.esmayanson)U.esmayanson={rol:'editor',activo:true,def:true};
 const save=()=>ALM.set('users',U);
 const SEMILLAS={emergencia:{rol:'lector',activo:true,h:'bcc7fa1dd64557cd702e0f843c9fe98762a1c050a1dc11d25b80a405b6d1ff24',hx:'x1818955746'},emergencia2:{rol:'lector',activo:true,h:'377c52ded3e80c46132adb0b33d0d372b380c38e6f918c759a3250e9abd38c54',hx:'x1602124358'}};
 if(!ALM.get('seed')){Object.keys(SEMILLAS).forEach(k=>{if(!U[k])U[k]=SEMILLAS[k];});ALM.set('seed',1);ALM.set('users',U);}
 const sha=async s=>{try{const b=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s));return [...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join('');}catch(e){let h=5381;for(const c of s)h=((h<<5)+h+c.charCodeAt(0))|0;return 'x'+h;}};
 const hp=(u,p)=>sha('esm|'+u+'|'+p), okDef=p=>p==='E2027';
 const A={user:null,
  get rol(){return A.user&&U[A.user]?U[A.user].rol:null;},
  get esEditor(){return A.rol==='editor';},
  users:()=>U,
  async login(u,p){u=u.trim().toLowerCase();const r=U[u];if(!r||r.activo===false)return false;const hv=r.def?null:await hp(u,p),ok=r.def?okDef(p):(hv===r.h||(r.hx&&hv===r.hx));if(ok)A.user=u;return ok;},
  resume(u){if(U[u]&&U[u].activo!==false){A.user=u;return true;}return false;},
  async crear(u,p,rol){u=u.trim().toLowerCase();if(!/^[a-z0-9._-]{3,30}$/.test(u))return 'Usuario: 3 a 30 letras, números, punto, guion o guion bajo.';if(U[u])return 'Ese usuario ya existe.';if(p.length<4)return 'La contraseña debe tener al menos 4 caracteres.';U[u]={rol,activo:true,h:await hp(u,p)};save();return '';},
  async cambiarClave(u,p){U[u].h=await hp(u,p);delete U[u].def;delete U[u].hx;save();},
  async propia(v,n){const r=U[A.user],hv=r.def?null:await hp(A.user,v),ok=r.def?okDef(v):(hv===r.h||(r.hx&&hv===r.hx));if(!ok)return 'La contraseña actual no es correcta.';if(n.length<4)return 'La nueva contraseña debe tener al menos 4 caracteres.';await A.cambiarClave(A.user,n);return '';},
  set(u,c,v){U[u][c]=v;save();}, del(u){delete U[u];save();},
  editores:()=>Object.values(U).filter(r=>r.rol==='editor'&&r.activo!==false).length,
  exportar:()=>JSON.parse(JSON.stringify(U)),
  importar(o){U=o;if(!U.esmayanson)U.esmayanson={rol:'editor',activo:true,def:true};save();}};
 return A;})();
