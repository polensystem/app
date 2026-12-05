/*!
 * Vibrin · barra de vida (Polen System) — v1.3.0
 * Barra de vida del asistente general (mide su trabajo y le ayuda a mejorar): Carlitos en 3D girando + vida del mes + 3 calaveras.
 * La ven el asistente (en su Vibrin), los socios y la PM (Interno › Vibrin). Se descarga cuando se abre Vibrin.
 *
 * Reglas (acordadas con Sebas, dic 2026):
 *  - Cada mes empieza con 100. Cada día hábil con una tarea atrasada: −4 por tarea.
 *  - Terminar el mismo día de la fecha: +3. Antes de la fecha: +5. Tarde: no suma (solo deja de restar).
 *  - No cuentan fines de semana, feriados ni días libres registrados.
 *  - Si el asistente cambia su propia fecha, cuenta la fecha original; si la cambia otra persona, cuenta la nueva.
 *  - ≤ 50: llamado de atención formal. 0: muere → multa (la deciden los socios). Ambos quedan registrados.
 *  - Calavera: tarea que pasa un mes completo sin hacerse. Duran todo el año; solo los socios las quitan.
 *    3 calaveras: reunión «densa» con los socios.
 * Registro: tabla polen_vibrin_eventos (RLS: socios/PM y el propio asistente). RPC polen_vibrin_visto, polen_vibrin_dias_libres.
 * Usa de index.html: _pDe, _pHoy, _tieneRol, _usuarioReal, esDiaNoHabil, parseLocalDate, fmtLocalDate, sbAuth, showStatus.
 */
(function(){
'use strict';
const VERSION = '1.3.0';
const INICIO = '2026-12-01';          // la vida cuenta desde este día (Sebas: que refleje los atrasos de diciembre)
const INICIO_CAL = '2026-12-07';      // las calaveras cuentan el mes desde este día para lo que ya venía atrasado
const VIDA = 100, MENOS = 4, A_TIEMPO = 3, ANTES = 5, MITAD = 50, MAX_CALAVERAS = 3;
const SPR = { src:'carlitos-360.webp?v=1', w:193, h:240, cols:8, n:61, fps:12 };
const MESES = ['enero','febrero','marzo','abril','mayo','junio','julio','agosto','septiembre','octubre','noviembre','diciembre'];
const esc = s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
const reduce = ()=>matchMedia('(prefers-reduced-motion:reduce)').matches;
const VV = window.VibrinVida = { version: VERSION, INICIO };

/* ───────── fechas ───────── */
const hoy = ()=>{ try{ return _pHoy(); }catch(e){ const d=new Date(); return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0'); } };
const dia = s=>{ const [y,m,d]=s.split('-').map(Number); return new Date(y,m-1,d,12); };
const str = d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const mas = (s,n)=>{ const d=dia(s); d.setDate(d.getDate()+n); return str(d); };
const masMes = s=>{ const d=dia(s), m=d.getMonth(); d.setMonth(m+1); if(d.getMonth()!==(m+1)%12) d.setDate(0); return str(d); };
const corta = s=>{ if(!s) return ''; const d=dia(s); return d.getDate()+' '+MESES[d.getMonth()].slice(0,3); };
const local = iso=>{ if(!iso) return ''; const d=new Date(iso); return isNaN(d) ? '' : str(d); };
function noHabil(s, libres){
  if(libres.some(r=>s>=r.desde && s<=r.hasta)) return true;
  try{ return esDiaNoHabil(parseLocalDate(s)); }catch(e){ const d=dia(s).getDay(); return d===0||d===6; }
}

/* ───────── la fecha que cuenta (si él mismo la movió, vale la original) ───────── */
function fechaJusta(p, paso, dueno){
  const actual = paso ? (paso.deadline||'') : (p.deadline||'');
  const log = (p.fechasLog||[]).filter(x=> paso ? (x.que==='paso' && x.paso===(paso.texto||'')) : (x.que==='deadline' || (!x.que && !x.paso)));
  if(!log.length) return actual;
  let f = actual;
  for(let i=log.length-1;i>=0;i--){ const x=log[i]; if(x.porId===dueno && x.de) f=x.de; else break; }
  return f;
}
/* Cada tarea como una sola «caja»: en un proyecto, la fecha es la del paso que tocaba ese día. */
function unidades(dueno){
  let ps=[]; try{ ps=_pDe(dueno).filter(p=>!p.esPlantilla); }catch(e){ return []; }
  return ps.map(p=>{
    const pasos=(p.pasos||[]).map(s=>({ fecha: fechaJusta(p,s,dueno) || '', hecho: s.done ? (local(s.doneAt)||'0000-00-00') : '' }));
    const fechaP=fechaJusta(p,null,dueno), hechoP=p.done ? (local(p.doneAt)||'0000-00-00') : '';
    return { id:p.id, titulo:p.titulo||'', proyecto: p.tipo==='proyecto' && pasos.length>0, pasos, fechaP, hechoP };
  });
}
// fecha que tocaba el día d (null si ya estaba terminada)
function fechaEn(u, d){
  if(u.hechoP && u.hechoP<=d) return null;
  if(u.proyecto){ const s=u.pasos.find(x=>!(x.hecho && x.hecho<=d)); if(!s) return null; return s.fecha || u.fechaP || ''; }
  return u.fechaP || '';
}
// lo terminado justo el día d: [{fecha, hecho}]
function terminadosEn(u, d){
  const out=[];
  if(u.proyecto){ u.pasos.forEach(s=>{ if(s.hecho===d) out.push({ fecha: s.fecha||u.fechaP||'' }); }); }
  else if(u.hechoP===d) out.push({ fecha: u.fechaP||'' });
  return out;
}

/* ───────── cálculo ───────── */
function calcular(dueno, libres){
  const h=hoy(), us=unidades(dueno), mes=h.slice(0,7);
  const r={ mes, vida:VIDA, muerto:false, diaMuerte:'', diaLlamado:'', atrasadas:0, empezo: h>=INICIO, calaveras:[] };
  // calaveras: tarea abierta un mes completo después de su fecha (contando desde que empezó la barra)
  us.forEach(u=>{ const f=fechaEn(u,h); if(!f) return; const base=f<INICIO_CAL?INICIO_CAL:f, marca=masMes(base);
    if(marca<=h && marca.slice(0,4)===h.slice(0,4)) r.calaveras.push({ tarea_id:u.id, titulo:u.titulo, marca }); });
  r.atrasadas = us.filter(u=>{ const f=fechaEn(u,h); return f && f<h; }).length;
  if(!r.empezo) return r;
  let d = mes+'-01'; if(d<INICIO) d=INICIO;
  let vida=VIDA;
  for(; d<=h; d=mas(d,1)){
    if(!noHabil(d,libres)){ const tarde=us.filter(u=>{ const f=fechaEn(u,d); return f && f<d; }).length; vida-=tarde*MENOS; }
    us.forEach(u=>terminadosEn(u,d).forEach(t=>{ if(!t.fecha) return; if(d<t.fecha) vida+=ANTES; else if(d===t.fecha) vida+=A_TIEMPO; }));
    vida=Math.max(0,Math.min(VIDA,vida));
    if(vida<=MITAD && !r.diaLlamado) r.diaLlamado=d;
    if(vida<=0){ r.muerto=true; r.diaMuerte=d; break; }
  }
  r.vida = r.muerto ? 0 : vida;
  return r;
}
VV.calcular = calcular;

/* ───────── datos (Supabase) ───────── */
const cli = ()=>window.sbAuth || window.sb;
const cacheLibres = {};
async function libresDe(id){
  const c=cacheLibres[id]; if(c && Date.now()-c.at<10*60*1000) return c.v;
  let v=[]; try{ const { data, error } = await cli().rpc('polen_vibrin_dias_libres',{ p_member:id }); if(!error) v=(data||[]).map(x=>({desde:x.desde,hasta:x.hasta})); }catch(e){}
  cacheLibres[id]={ at:Date.now(), v }; return v;
}
async function eventos(id){
  try{ const { data, error } = await cli().from('polen_vibrin_eventos').select('*').eq('member_id',id).eq('anio',new Date().getFullYear()).order('created_at',{ascending:true});
    if(error) throw error; return data||[]; }catch(e){ console.warn('[Vibrin vida] eventos:', e.message||e); return null; }
}
async function sincronizar(id, r, evs){
  if(!evs) return evs;
  const yo=(()=>{ try{ return (_usuarioReal()||{}).id||null; }catch(e){ return null; } })();
  const anio=+r.mes.slice(0,4), nuevos=[];
  if(r.diaLlamado && !evs.some(e=>e.tipo==='llamado'&&e.mes===r.mes)) nuevos.push({ tipo:'llamado', mes:r.mes, detalle:'Vida en '+MITAD+' o menos el '+corta(r.diaLlamado), vida:MITAD });
  if(r.muerto && !evs.some(e=>e.tipo==='muerte'&&e.mes===r.mes)) nuevos.push({ tipo:'muerte', mes:r.mes, detalle:'Vida en 0 el '+corta(r.diaMuerte)+'. Multa: la deciden los socios.', vida:0 });
  r.calaveras.forEach(c=>{ if(!evs.some(e=>e.tipo==='calavera'&&e.tarea_id===c.tarea_id)) nuevos.push({ tipo:'calavera', mes:c.marca.slice(0,7), tarea_id:c.tarea_id, tarea_titulo:c.titulo, detalle:'Un mes completo sin hacerse (al '+corta(c.marca)+')' }); });
  for(const n of nuevos){
    try{ const { error } = await cli().from('polen_vibrin_eventos').insert(Object.assign({ member_id:id, anio, creado_por:yo }, n)); if(error && error.code!=='23505') console.warn('[Vibrin vida]', error.message); }catch(e){}
  }
  return nuevos.length ? await eventos(id) : evs;
}

/* ───────── estilos ───────── */
function css(){
  if(document.getElementById('vv-css')) return;
  const s=document.createElement('style'); s.id='vv-css'; s.textContent=`
.vv{--c:#3FBF5F;--g1:#0E8A3A;--g2:#4CB944;--g3:#C4EA5E;--tint:#EEF7E8;--txt:#1E7A33;position:relative;display:flex;align-items:center;gap:18px;padding:16px 22px 16px 14px;border-radius:28px;background:linear-gradient(180deg,#fff 0%,#fff 55%,var(--tint) 100%);border:1px solid rgba(28,31,35,.07);box-shadow:0 1px 2px rgba(28,31,35,.05),0 22px 44px -30px rgba(28,31,35,.4);font-family:var(--font,Aspekta,system-ui,sans-serif);color:#1C1F23;box-sizing:border-box;overflow:hidden;transition:background .6s}
.vv *{box-sizing:border-box}
.vv[data-c=amarillo]{--c:#E5B400;--g1:#B07F00;--g2:#EBB800;--g3:#FFE27A;--tint:#FFF8E1;--txt:#8A6400}
.vv[data-c=naranja]{--c:#F2641A;--g1:#B93C08;--g2:#F2641A;--g3:#FFB27E;--tint:#FFF0E6;--txt:#A6430C}
.vv[data-c=rojo]{--c:#E0352B;--g1:#951A13;--g2:#E0352B;--g3:#FF968A;--tint:#FDECEA;--txt:#A8231B}
.vv[data-c=negro]{--c:#1C1F23;--g1:#000;--g2:#1C1F23;--g3:#5A6069;--tint:#EEEFF1;--txt:#1C1F23}
.vv-av{position:relative;width:104px;height:118px;flex:none}
.vv-plat{position:absolute;left:6px;right:6px;bottom:2px;height:22px;border-radius:50%;background:radial-gradient(closest-side,color-mix(in srgb,var(--c) 40%,transparent),transparent);filter:blur(1px);transition:background .6s}
.vv-spr{position:absolute;left:50%;bottom:6px;width:${(SPR.w*112/SPR.h).toFixed(1)}px;height:112px;transform:translateX(-50%);background-repeat:no-repeat;background-size:${(SPR.cols*SPR.w*112/SPR.h).toFixed(1)}px auto;filter:drop-shadow(0 8px 10px rgba(28,31,35,.25));transition:filter .6s}
.vv[data-c=negro] .vv-spr{filter:grayscale(1) brightness(.75) drop-shadow(0 8px 10px rgba(0,0,0,.4))}
.vv-main{flex:1;min-width:0;display:flex;flex-direction:column;gap:10px}
.vv-top{display:flex;align-items:baseline;gap:10px;flex-wrap:wrap}
.vv-top b{font-size:17px;font-weight:650}.vv-top .m{font-size:12.5px;color:#5F6570}
.vv-top .n{margin-left:auto;font-size:28px;font-weight:650;line-height:1;font-variant-numeric:tabular-nums;letter-spacing:-.02em}.vv-top .n small{font-size:13px;font-weight:400;color:#6B7280}
.vv-bar{position:relative;height:34px;margin-top:14px;border-radius:14px;padding:4px;background:linear-gradient(180deg,rgba(255,255,255,.9),var(--tint));border:1px solid rgba(28,31,35,.06);box-shadow:inset 0 1px 2px rgba(28,31,35,.06)}
.vv-in{position:relative;height:100%;border-radius:10px;overflow:hidden;background:repeating-linear-gradient(90deg,color-mix(in srgb,var(--c) 9%,#fff) 0 calc(5% - 3px),transparent calc(5% - 3px) 5%)}
.vv-fill{position:absolute;left:0;top:0;bottom:0;width:0;border-radius:10px;background:linear-gradient(90deg,var(--g1) 0%,var(--g2) 55%,var(--g3) 100%);box-shadow:0 0 18px 2px color-mix(in srgb,var(--c) 45%,transparent),inset 0 1px 0 rgba(255,255,255,.55),inset 0 -2px 4px rgba(0,0,0,.12);transition:width 1.1s cubic-bezier(.16,1,.3,1),background .6s}
.vv-fill::before{content:"";position:absolute;inset:0;border-radius:inherit;background-image:radial-gradient(circle,rgba(255,255,255,.95) 0 1px,transparent 1.6px),radial-gradient(circle,rgba(255,255,255,.7) 0 .8px,transparent 1.3px);background-size:38px 26px,23px 17px;background-position:4px 6px,15px 13px;opacity:.75;animation:vvChispa 9s linear infinite}
.vv-fill::after{content:"";position:absolute;left:6px;right:6px;top:3px;height:6px;border-radius:999px;background:linear-gradient(180deg,rgba(255,255,255,.6),rgba(255,255,255,0))}
@keyframes vvChispa{to{background-position:42px 6px,38px 13px}}
.vv-ticks{display:none}
.vv-mid{position:absolute;left:50%;top:-16px;bottom:-6px;width:0;border-left:1.5px dashed color-mix(in srgb,var(--txt) 70%,transparent);pointer-events:none}
.vv-mid::after{content:"";position:absolute;left:-8px;top:33px;transform:translateY(-50%);width:12px;height:12px;border-radius:50%;background:#fff;border:2.5px solid color-mix(in srgb,var(--c) 55%,#fff);box-shadow:0 2px 6px rgba(28,31,35,.25)}
.vv-mid i{position:absolute;top:-2px;right:7px;font-style:normal;font-size:11px;font-weight:400;color:var(--txt);white-space:nowrap}
.vv.bajo .vv-fill{animation:vvPulse 1.4s ease-in-out infinite}
@keyframes vvPulse{50%{filter:brightness(1.25) saturate(1.2)}}
.vv-bot{display:flex;align-items:center;gap:12px;flex-wrap:wrap}
.vv-sk{display:flex;gap:6px}
.vv-sk span{width:30px;height:30px;border-radius:50%;display:grid;place-items:center;background:#F1F2F4;color:#C3C7CE;transition:all .4s cubic-bezier(.34,1.56,.64,1)}
.vv-sk span.on{background:#1C1F23;color:#fff;transform:scale(1.06)}
.vv-sk svg{width:18px;height:18px;fill:none;stroke:currentColor;stroke-width:1.7;stroke-linecap:round;stroke-linejoin:round}
.vv-est{font-size:13px;color:#4B5058;line-height:1.35}.vv-est b{font-weight:650;color:#1C1F23}
.vv-est .tag{display:inline-flex;align-items:center;gap:8px;padding:5px 12px;border-radius:999px;font-size:12.5px;font-weight:400;margin-right:6px;background:#fff;color:#1C1F23;box-shadow:0 1px 2px rgba(28,31,35,.06),0 6px 14px -10px rgba(28,31,35,.35);border:1px solid rgba(28,31,35,.06)}
.vv-est .tag i{font-style:normal;width:1px;height:12px;background:rgba(28,31,35,.18)}.vv-est .tag em{font-style:normal;font-weight:650}
.vv-est .tag.l em{color:#B93C08}.vv-est .tag.x{background:#1C1F23;color:#fff;border-color:#1C1F23}.vv-est .tag.x i{background:rgba(255,255,255,.3)}.vv-est .tag.x em{color:#fff}
.vv-rg{margin-left:auto;height:34px;padding:0 16px;border-radius:999px;border:1px solid rgba(28,31,35,.14);background:#fff;font:650 13px var(--font,Aspekta,system-ui,sans-serif);color:#1C1F23;cursor:pointer;transition:transform .2s cubic-bezier(.16,1,.3,1)}
.vv-rg:hover{transform:translateY(-1px)}
.vv-reg{margin-top:12px;border-radius:22px;background:rgba(255,255,255,.7);border:1px solid #fff;padding:14px 18px}
.vv-reg h4{margin:0 0 8px;font-size:14px;font-weight:650}
.vv-reg ul{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:6px}
.vv-reg li{display:flex;align-items:center;gap:10px;font-size:13px;padding:8px 12px;border-radius:14px;background:#fff}
.vv-reg li .t{flex:1;min-width:0}.vv-reg li .t small{display:block;color:#6B7280;font-size:11.5px}
.vv-reg li.off{opacity:.55}.vv-reg li.off .t{text-decoration:line-through}
.vv-reg li button{height:30px;padding:0 12px;border-radius:999px;border:1px solid rgba(28,31,35,.14);background:#fff;font:650 12px var(--font,Aspekta,system-ui,sans-serif);cursor:pointer}
.vv-reg .vacio{font-size:13px;color:#6B7280}
.vv-ov{position:fixed;inset:0;z-index:9500;display:grid;place-items:center;padding:20px;background:rgba(28,31,35,.42);backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px);opacity:0;transition:opacity .3s}
.vv-ov.on{opacity:1}
.vv-ov .box{width:min(560px,100%);max-height:88vh;overflow:auto;border-radius:30px;background:#fff;padding:26px 28px;font-family:var(--font,Aspekta,system-ui,sans-serif);color:#1C1F23;transform:translateY(16px) scale(.97);transition:transform .45s cubic-bezier(.34,1.4,.64,1)}
.vv-ov.on .box{transform:none}
.vv-ov h3{margin:0 0 6px;font-size:22px;font-weight:650;letter-spacing:-.01em}.vv-ov .sub{margin:0 0 16px;color:#5F6570;font-size:14px;line-height:1.5}
.vv-ov ol{margin:0;padding:0;list-style:none;display:flex;flex-direction:column;gap:10px;counter-reset:r}
.vv-ov ol li{counter-increment:r;display:flex;gap:12px;font-size:14.5px;line-height:1.5}
.vv-ov ol li::before{content:counter(r);flex:none;width:26px;height:26px;border-radius:50%;background:#1C1F23;color:#fff;display:grid;place-items:center;font-size:12px;font-weight:650;margin-top:1px}
.vv-ov .cols{display:flex;gap:6px;margin:4px 0 0;flex-wrap:wrap}.vv-ov .cols span{padding:3px 10px;border-radius:999px;font-size:12px;font-weight:650;color:#fff}
.vv-ov .go{display:flex;justify-content:flex-end;gap:10px;margin-top:20px}
.vv-ov .go button{height:44px;padding:0 22px;border-radius:999px;border:0;background:#1C1F23;color:#fff;font:650 15px var(--font,Aspekta,system-ui,sans-serif);cursor:pointer}
.vv-ov .go button.sec{background:#fff;color:#1C1F23;border:1px solid rgba(28,31,35,.14)}
.vv-ov .big{display:grid;place-items:center;width:64px;height:64px;border-radius:50%;background:#1C1F23;color:#fff;margin-bottom:14px}
.vv-ov .big svg{width:34px;height:34px;fill:none;stroke:currentColor;stroke-width:1.7;stroke-linecap:round;stroke-linejoin:round}
.vv-ov .pol{margin-top:14px;padding:12px 14px;border-radius:16px;background:#F3F4F6;font-size:13.5px;color:#4B5058;line-height:1.5}
@media (max-width:640px){.vv{flex-wrap:wrap;padding:12px 16px}.vv-av{width:84px;height:100px}.vv-spr{height:94px;width:${(SPR.w*94/SPR.h).toFixed(1)}px;background-size:${(SPR.cols*SPR.w*94/SPR.h).toFixed(1)}px auto}.vv-main{min-width:200px}.vv-rg{margin-left:0}}
.vv-mid i{top:-2px}
@media (prefers-reduced-motion:reduce){.vv-fill::before{animation:none}.vv-fill,.vv-sk span,.vv-ov,.vv-ov .box{transition:none}.vv.bajo .vv-fill{animation:none}}`;
  document.head.appendChild(s);
}
const CALAVERA='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3a7.5 7.5 0 0 0-7.5 7.5c0 2.6 1.3 4.6 3 5.8V19a1 1 0 0 0 1 1h7a1 1 0 0 0 1-1v-2.7c1.7-1.2 3-3.2 3-5.8A7.5 7.5 0 0 0 12 3z"/><circle cx="9" cy="11" r="1.6"/><circle cx="15" cy="11" r="1.6"/><path d="M11.2 15h1.6M10 20v-2M14 20v-2"/></svg>';
const ALERTA='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4 2.8 19.5h18.4z"/><path d="M12 10v4.5M12 17.3h.01"/></svg>';

/* ───────── color ───────── */
function color(v,muerto){ if(muerto||v<=0) return 'negro'; if(v>75) return 'verde'; if(v>50) return 'amarillo'; if(v>25) return 'naranja'; return 'rojo'; }
const COL_HEX={ verde:'#3FBF5F', amarillo:'#C99A00', naranja:'#F2641A', rojo:'#E0352B', negro:'#1C1F23' };

/* ───────── sprite de Carlitos girando ───────── */
function animar(el){
  const spr=el.querySelector('.vv-spr'); if(!spr) return;
  spr.style.backgroundImage=`url("${SPR.src}")`;
  const h=spr.clientHeight||112, w=SPR.w*h/SPR.h;
  let i=0; const pinta=()=>{ const c=i%SPR.cols, r=Math.floor(i/SPR.cols); spr.style.backgroundPosition=`${-c*w}px ${-r*h}px`; };
  pinta(); if(reduce()) return;
  clearInterval(el._vvT);
  el._vvT=setInterval(()=>{ if(!el.isConnected){ clearInterval(el._vvT); return; } if(document.hidden) return; i=(i+1)%SPR.n; pinta(); }, 1000/SPR.fps);
}

/* ───────── pintar ───────── */
const puedeVerReg = ()=>{ try{ return _tieneRol('admin') || _tieneRol('pm'); }catch(e){ return false; } };
const esSocio = ()=>{ try{ return _tieneRol('admin'); }catch(e){ return false; } };
function estadoHTML(r, cal){
  const nombre=(MESES[+r.mes.slice(5,7)-1]||'');
  if(!r.empezo) return `La barra empieza a contar el <b>lunes 7 de diciembre</b>. Desde ese día, cada tarea atrasada resta vida y cada tarea a tiempo te ayuda a recuperarla.`;
  const p=[];
  if(cal>=MAX_CALAVERAS) p.push('<span class="tag x">3 calaveras <i></i><em>Reunión densa</em></span>');
  if(r.muerto) p.push(`<span class="tag x">Murió en ${nombre} <i></i><em>Multa</em></span>`);
  else if(r.diaLlamado) p.push('<span class="tag l">Llamado de atención <i></i><em>Formal</em></span>');
  if(r.atrasadas) p.push(`<b>${r.atrasadas}</b> ${r.atrasadas===1?'tarea atrasada resta':'tareas atrasadas restan'} ${r.atrasadas*MENOS} por día hábil.`);
  else if(!r.muerto) p.push('Todo al día. Así se recupera vida.');
  return p.join(' ');
}
function regHTML(evs){
  if(!puedeVerReg()) return '';
  const socio=esSocio(), M=s=>{ const [y,m]=s.split('-'); return (MESES[+m-1]||'')+' '+y; };
  const lab={ llamado:'Llamado de atención formal', muerte:'Murió · multa a decidir por los socios', calavera:'Calavera' };
  const items=(evs||[]).slice().reverse();
  return `<div class="vv-reg"><h4>Registro de ${new Date().getFullYear()}</h4>${items.length?`<ul>${items.map(e=>`<li class="${e.quitado_at?'off':''}"><span class="t">${esc(lab[e.tipo]||e.tipo)}${e.tarea_titulo?': «'+esc(e.tarea_titulo)+'»':''}<small>${esc(M(e.mes))} · ${esc(e.detalle||'')}${e.visto_at?' · él ya lo vio':' · todavía no lo ve'}${e.quitado_at?' · quitada'+(e.quitado_razon?': '+esc(e.quitado_razon):''):''}</small></span>${socio&&e.tipo==='calavera'&&!e.quitado_at?`<button data-quitar="${esc(e.id)}">Quitar calavera</button>`:''}</li>`).join('')}</ul>`:'<div class="vacio">Sin registros este año.</div>'}</div>`;
}
function pintar(host, info){
  const { r, evs, nombre } = info;
  const cal=(evs||[]).filter(e=>e.tipo==='calavera' && !e.quitado_at).length;
  const c=color(r.vida,r.muerto), nm=MESES[+r.mes.slice(5,7)-1]||'';
  const prev=(host.querySelector('.vv-fill')||{style:{}}).style.width||'0%';
  host.innerHTML=`<div class="vv${r.vida<=25&&!r.muerto&&r.empezo?' bajo':''}" data-c="${c}" role="group" aria-label="Barra de vida de ${esc(nombre)}">
    <div class="vv-av"><div class="vv-plat"></div><div class="vv-spr" role="img" aria-label="${esc(nombre)} en 3D"></div></div>
    <div class="vv-main">
      <div class="vv-top"><b>${esc(nombre)}</b><span class="m">Vida de ${esc(nm)}</span><span class="n" aria-label="Vida ${r.vida} de 100">${r.vida}<small>/100</small></span></div>
      <div class="vv-bar" role="meter" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${r.vida}" aria-label="Vida"><div class="vv-in"><div class="vv-fill" style="width:${prev}"></div><div class="vv-ticks"></div></div><div class="vv-mid"><i>Llamado</i></div></div>
      <div class="vv-bot"><div class="vv-sk" aria-label="Calaveras: ${cal} de ${MAX_CALAVERAS}">${Array.from({length:MAX_CALAVERAS},(_,i)=>`<span class="${i<cal?'on':''}">${CALAVERA}</span>`).join('')}</div>
        <span class="vv-est">${estadoHTML(r,cal)}</span><button class="vv-rg" type="button">Cómo funciona</button></div>
    </div></div>${info.registro?regHTML(evs):''}`;
  const fill=host.querySelector('.vv-fill');
  requestAnimationFrame(()=>requestAnimationFrame(()=>{ fill.style.width=r.vida+'%'; }));
  animar(host.querySelector('.vv'));
  host.querySelector('.vv-rg').onclick=()=>reglas(nombre);
  host.querySelectorAll('[data-quitar]').forEach(b=>b.onclick=()=>quitar(b.dataset.quitar, host));
}

/* ───────── ventanas ───────── */
function ventana(html, onOk){
  css(); const ov=document.createElement('div'); ov.className='vv-ov'; ov.setAttribute('role','dialog'); ov.setAttribute('aria-modal','true');
  ov.innerHTML=`<div class="box">${html}</div>`; document.body.appendChild(ov); requestAnimationFrame(()=>ov.classList.add('on'));
  const cerrar=()=>{ ov.classList.remove('on'); setTimeout(()=>ov.remove(),300); };
  ov.addEventListener('click',e=>{ if(e.target===ov) cerrar(); }); ov.addEventListener('keydown',e=>{ if(e.key==='Escape') cerrar(); });
  const ok=ov.querySelector('[data-ok]'); if(ok){ ok.onclick=()=>{ cerrar(); onOk&&onOk(); }; setTimeout(()=>ok.focus(),60); }
  return { ov, cerrar };
}
function reglas(nombre){
  ventana(`<h3>Cómo funciona tu barra</h3><p class="sub">La barra de vida de ${esc(nombre)} muestra cómo vas cumpliendo tu trabajo. No es para castigarte: es para que cada mes lo hagas mejor que el anterior. Cada mes empieza llena.</p>
  <ol>
    <li><span>Empiezas cada mes con <b>100 de vida</b>.</span></li>
    <li><span>Cada día hábil que una tarea está atrasada te quita <b>${MENOS}</b>. Si tienes 3 atrasadas, son ${3*MENOS} por día.</span></li>
    <li><span>Terminar una tarea <b>el mismo día</b> de su fecha te da <b>+${A_TIEMPO}</b>. Terminarla <b>antes</b> te da <b>+${ANTES}</b>. Terminarla tarde no suma, pero deja de restar.</span></li>
    <li><span>Los fines de semana, feriados y días libres no cuentan.</span></li>
    <li><span>Si tú mueves la fecha de una tarea, para la vida cuenta la fecha original. Si la mueve un socio o Titi, cuenta la nueva.</span></li>
    <li><span>La barra cambia de color: <span class="cols"><span style="background:${COL_HEX.verde}">verde</span><span style="background:${COL_HEX.amarillo}">amarillo</span><span style="background:${COL_HEX.naranja}">naranja</span><span style="background:${COL_HEX.rojo}">rojo</span><span style="background:${COL_HEX.negro}">negro</span></span></span></li>
    <li><span>Si llegas a la mitad (<b>${MITAD}</b>): <b>llamado de atención formal</b>. Queda registrado.</span></li>
    <li><span>Si llegas a <b>0</b>, mueres: hay <b>multa</b> y la deciden los socios. Queda registrado.</span></li>
    <li><span>Si una tarea pasa <b>un mes completo</b> sin hacerse, ganas una <b>calavera</b>. Tienes 3. Duran todo el año y solo los socios las pueden quitar.</span></li>
    <li><span>Con <b>3 calaveras</b> toca reunión densa con los socios.</span></li>
  </ol>
  <div class="pol">Polito cree que la mejor forma de no morir es hacer las cosas antes de tiempo. Cada tarea adelantada es vida extra.</div>
  <div class="go"><button data-ok>Entendido</button></div>`);
}
async function quitar(id, host){
  const razon=window.prompt('¿Por qué se quita esta calavera? Queda registrado.'); if(razon===null) return;
  if(!razon.trim()){ try{ showStatus('Escribe la razón para quitarla', true); }catch(e){} return; }
  const yo=(()=>{ try{ return (_usuarioReal()||{}).id||null; }catch(e){ return null; } })();
  const { error } = await cli().from('polen_vibrin_eventos').update({ quitado_at:new Date().toISOString(), quitado_por:yo, quitado_razon:razon.trim() }).eq('id',id);
  if(error){ try{ showStatus('No pude quitar la calavera: '+error.message, true); }catch(e){} return; }
  try{ showStatus('Calavera quitada'); }catch(e){}
  if(host && host._vvOpts) montar(host, host._vvDueno, host._vvOpts);
}
// avisos para el asistente: lo que todavía no ha visto
function avisar(evs, total){
  const yo=(()=>{ try{ return (_usuarioReal()||{}).id||null; }catch(e){ return null; } })();
  const pend=(evs||[]).filter(e=>!e.visto_at && !e.quitado_at && e.member_id===yo); if(!pend.length || document.querySelector('.vv-ov')) return;
  const e=pend[0]; let tit='', txt='', pol='';
  if(e.tipo==='llamado'){ tit='Llamado de atención formal'; txt='Tu vida llegó a la mitad este mes. Quedó registrado y los socios ya lo saben. Todavía puedes recuperarte: termina lo atrasado y adelanta lo que viene.'; pol='Polito cree que esto se arregla hoy mismo. Empieza por la tarea más vieja.'; }
  else if(e.tipo==='muerte'){ tit='Te quedaste sin vida este mes'; txt='Tu barra llegó a 0. Corresponde una multa y la deciden los socios. Quedó registrado. El próximo mes la barra empieza llena otra vez.'; pol='Polito no te va a dejar solo: el mes que viene arrancamos limpio.'; }
  else { tit='Ganaste una calavera'; txt=`«${e.tarea_titulo||'Una tarea'}» pasó un mes completo sin hacerse. Llevas ${total} de ${MAX_CALAVERAS}.`+(total>=MAX_CALAVERAS?' Con 3 calaveras toca reunión densa con los socios.':' Las calaveras duran todo el año.'); pol='Polito cree que una calavera ya es suficiente decoración.'; }
  ventana(`<div class="big">${e.tipo==='calavera'?CALAVERA:ALERTA}</div><h3>${esc(tit)}</h3><p class="sub">${esc(txt)}</p><div class="pol">${esc(pol)}</div><div class="go"><button data-ok>Entendido</button></div>`,
    async ()=>{ try{ await cli().rpc('polen_vibrin_visto',{ p_id:e.id }); }catch(_){} e.visto_at=new Date().toISOString(); setTimeout(()=>avisar(evs,total),400); });
}

/* ───────── montar ───────── */
// opts: { nombre, registro:bool (lista para socios/PM), avisos:bool (pop-ups para el asistente) }
async function montar(host, dueno, opts){
  if(!host || !dueno) return; css(); opts=opts||{};
  host._vvDueno=dueno; host._vvOpts=opts;
  const nombre=opts.nombre || 'Carlitos';
  const r0=calcular(dueno, []);
  pintar(host,{ r:r0, evs:[], nombre, registro:false });
  const libres=await libresDe(dueno);
  const r=calcular(dueno, libres);
  let evs=await eventos(dueno);
  evs=await sincronizar(dueno, r, evs);
  if(!host.isConnected) return;
  pintar(host,{ r, evs:evs||[], nombre, registro:!!opts.registro });
  if(opts.avisos) avisar(evs, (evs||[]).filter(e=>e.tipo==='calavera'&&!e.quitado_at).length);
}
VV.montar = montar;
VV.reglas = reglas;
})();
