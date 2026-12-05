/*!
 * Vibrin · panel de Interno (Polen System) — v1.2.0
 * Página «Interno › Vibrin». La ven los socios (admin) y la PM; reemplaza la píldora flotante.
 *  - Pestaña «Asignar»: barra de vida con registro (vibrin-vida.js), estado de las tareas del asistente general y botón para asignarle una (Vibrin.asignar).
 *  - Pestaña «Laboratorio»: solo Sebas. Es el mismo Vibrin que ve Carlitos, con sus tareas reales,
 *    pero el chat se guarda aparte y nada se marca como hecho (Vibrin.montar(root,{lab:true})).
 * Se descarga la primera vez que se abre la sección (gancho goToVibrin en index.html).
 * Usa de index.html: _tieneRol, _usuarioReal, _pDe, _pFecha, _pHoy, _navHistory, currentPage, currentBrandId,
 *   _clearArchivedView, _clearDemoView, updateGlobalBreadcrumb, _updateBackBtn, _pillAnimar, showStatus. Y vibrin.js (window.Vibrin).
 */
(function(){
'use strict';
const VERSION = '1.2.0';
const SEBAS = 'suopcw44ozmp';            // el Laboratorio es solo para Sebas
const esc = s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
const P = window.VibrinPanel = { version: VERSION, vista: 'asignar' };

function css(){
  if(document.getElementById('vbp-css')) return;
  const s=document.createElement('style'); s.id='vbp-css'; s.textContent=`
#vbp-root{width:100%;box-sizing:border-box;max-width:1440px;margin:0 auto;padding:10px 34px 80px 38px;color:#1C1F23;font-family:var(--font,Aspekta,system-ui,sans-serif)}
#vbp-root *{box-sizing:border-box}
.vbp-h{display:flex;align-items:flex-end;justify-content:space-between;gap:16px;flex-wrap:wrap;margin-bottom:18px}
.vbp-h h2{margin:0;font-size:26px;font-weight:650;letter-spacing:-.02em}
.vbp-h p{margin:6px 0 0;font-size:13.5px;color:#5F6570;max-width:680px;line-height:1.5}
.vbp-card{border-radius:28px;background:rgba(255,255,255,.72);border:1px solid rgba(255,255,255,.95);box-shadow:0 18px 40px -30px rgba(28,31,35,.4);padding:24px 26px;animation:vbpUp .5s cubic-bezier(.16,1,.3,1) both}
@keyframes vbpUp{from{opacity:0;transform:translateY(12px)}}
.vbp-who{display:flex;align-items:center;gap:16px;flex-wrap:wrap}
.vbp-ph{width:64px;height:64px;border-radius:50%;object-fit:cover;background:#E9EBEE;flex:none;border:3px solid #fff;box-shadow:0 6px 16px -8px rgba(28,31,35,.4)}
.vbp-who b{display:block;font-size:18px;font-weight:650}.vbp-who span{font-size:13px;color:#5F6570}
.vbp-stats{display:flex;gap:28px;margin-left:auto;flex-wrap:wrap}
.vbp-stats div{display:flex;flex-direction:column}.vbp-stats strong{font-size:28px;font-weight:650;line-height:1}.vbp-stats em{font-style:normal;font-size:11.5px;color:#5F6570;margin-top:4px}
.vbp-stats .rojo strong{color:#C2362B}
.vbp-go{margin-top:20px;display:flex;gap:10px;flex-wrap:wrap}
.vbp-btn{height:46px;padding:0 22px;border-radius:999px;border:0;background:#1C1F23;color:#fff;font:650 15px var(--font,Aspekta,system-ui,sans-serif);cursor:pointer;display:inline-flex;align-items:center;gap:9px;transition:transform .2s cubic-bezier(.16,1,.3,1)}
.vbp-btn:hover{transform:translateY(-2px)}.vbp-btn:active{transform:scale(.97)}
.vbp-btn.sec{background:#fff;color:#1C1F23;border:1px solid rgba(28,31,35,.14)}
.vbp-btn svg{width:18px;height:18px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
.vbp-list{margin:22px 0 0;padding:0;list-style:none;display:flex;flex-direction:column;gap:8px}
.vbp-list .it{border-radius:20px;background:#fff;border:1px solid rgba(28,31,35,.06);box-shadow:0 1px 2px rgba(28,31,35,.04);overflow:hidden;transition:box-shadow .3s}
.vbp-list .it.proy.abierto{box-shadow:0 14px 30px -22px rgba(28,31,35,.45)}
.vbp-list .row{display:flex;align-items:center;gap:14px;padding:10px 16px 10px 10px}
.vbp-list .proy .row{cursor:pointer}.vbp-list .proy .row:focus-visible{outline:2px solid #1C1F23;outline-offset:-2px;border-radius:20px}
.vbp-list .art{flex:none;width:52px;height:52px;border-radius:14px;background:#F4F2FF;display:grid;place-items:center;padding:4px}.vbp-list .art svg{width:100%;height:100%;display:block}
.vbp-list .proy .art{width:60px;height:60px}
.vbp-list .mid{flex:1;min-width:0;display:flex;flex-direction:column;gap:5px}
.vbp-list .ti{font-size:14.5px;font-weight:650;line-height:1.3;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;overflow-wrap:anywhere}
.vbp-list .meta{display:flex;align-items:center;gap:10px;flex-wrap:wrap}
.vbp-list .tg{white-space:nowrap;display:inline-flex;align-items:center;gap:7px;height:24px;padding:0 10px;border-radius:999px;background:#F1F2F6;color:#4B5058;font-size:12px}
.vbp-list .tg.pr{background:#EDE7FF;color:#5B34C9;font-weight:650}.vbp-list .tg i{width:1px;height:11px;background:currentColor;opacity:.3}
.vbp-list .pg{display:flex;gap:3px;width:min(160px,30vw)}.vbp-list .pg i{flex:1;height:6px;border-radius:3px;background:#E7E8F0}.vbp-list .pg i.on{background:#22A06B}.vbp-list .pg i.mal{background:#F2B8B3}
.vbp-list em{flex:none;font-style:normal;font-size:12px;font-weight:650;padding:5px 11px;border-radius:999px;background:#EEF0F3;color:#4B5058;white-space:nowrap}
.vbp-list em.tarde{background:#FBE3E0;color:#9E2A20}.vbp-list em.hoy{background:#E6F4DC;color:#2F6B18}.vbp-list em.ok{background:#E3F5EA;color:#1D6B3C}
.vbp-list .flecha{flex:none;width:28px;height:28px;border-radius:50%;display:grid;place-items:center;background:#F4F5F8;transition:transform .35s cubic-bezier(.34,1.56,.64,1)}
.vbp-list .flecha svg{width:16px;height:16px;fill:none;stroke:#1C1F23;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
.vbp-list .abierto .flecha{transform:rotate(90deg)}
.vbp-list .sub{list-style:none;margin:0;padding:2px 16px 14px 84px;display:flex;flex-direction:column;gap:6px;animation:vbpUp .35s cubic-bezier(.16,1,.3,1) both}
.vbp-list .sub[hidden]{display:none}
.vbp-list .sub li{display:flex;align-items:center;gap:10px;font-size:13.5px;padding:7px 8px 7px 0;border-top:1px solid #F0F1F4}
.vbp-list .sub li:first-child{border-top:0}
.vbp-list .sub .ck{flex:none;width:22px;height:22px;border-radius:50%;border:1.5px solid #C9CDD4;display:grid;place-items:center;font-size:11px;font-weight:650;color:#6B7280}
.vbp-list .sub li.ok .ck{background:#22A06B;border-color:#22A06B}.vbp-list .sub .ck svg{width:13px;height:13px;fill:none;stroke:#fff;stroke-width:3;stroke-linecap:round;stroke-linejoin:round}
.vbp-list .sub .tx{flex:1;min-width:0;overflow-wrap:anywhere}.vbp-list .sub li.ok .tx{color:#6B7280;text-decoration:line-through}
@media (max-width:640px){.vbp-list .sub{padding-left:16px}.vbp-list .pg{display:none}.vbp-list .art{width:44px;height:44px}.vbp-list .proy .art{width:48px;height:48px}}
.vbp-vacio{margin-top:18px;font-size:14px;color:#5F6570}
.vbp-lab-aviso{display:flex;align-items:center;gap:12px;flex-wrap:wrap;margin-bottom:14px;padding:12px 18px;border-radius:22px;background:#1C1F23;color:#fff;font-size:13.5px;line-height:1.45}
.vbp-lab-aviso b{font-weight:650}.vbp-lab-aviso .vbp-btn{margin-left:auto;height:38px;font-size:13.5px;background:#fff;color:#1C1F23}
.vbp-lab{border-radius:28px;background:rgba(255,255,255,.5)}
@media (max-width:760px){#vbp-root{padding:6px 14px 80px}.vbp-stats{margin-left:0;width:100%}.vbp-card{padding:20px}
  #vbp-lab-root .vbn{grid-template-columns:1fr;height:auto}#vbp-lab-root .vbn-chat{height:620px}}
@media (prefers-reduced-motion:reduce){.vbp-card,.vbp-btn{animation:none;transition:none}}`;
  document.head.appendChild(s);
}

const puedeVer = ()=>{ try{ return _tieneRol('admin') || _tieneRol('pm'); }catch(e){ return false; } };
const esSebas = ()=>{ try{ const u=_usuarioReal(); return !!u && u.id===SEBAS; }catch(e){ return false; } };
function asistente(){ try{ return (window.Vibrin && Vibrin.generales && Vibrin.generales()[0]) || null; }catch(e){ return null; } }
function abiertas(id){
  let l=[]; try{ l=_pDe(id).filter(p=>!p.done && !p.esPlantilla); }catch(e){ return []; }
  const h=_pHoy();
  return l.map(p=>{ const f=(()=>{ try{ return _pFecha(p)||''; }catch(e){ return ''; } })();
    const proy=p.tipo==='proyecto' && (p.pasos||[]).length>0, ps=proy?p.pasos:[];
    return { p, id:p.id, titulo:p.titulo||'', proy, f, tarde: !!f&&f<h, hoy: f===h,
      hechas: ps.filter(x=>x.done).length, total: ps.length,
      pasos: ps.map(x=>({ texto:x.texto||x.titulo||'', done:!!x.done, f:x.deadline||'', tarde: !x.done && !!x.deadline && x.deadline<h })) }; })
    .sort((a,b)=>(a.f||'9999').localeCompare(b.f||'9999'));
}
const abiertos = new Set();
function fechaCorta(f){ if(!f) return 'Sin fecha'; const M=['ene','feb','mar','abr','may','jun','jul','ago','sep','oct','nov','dic']; const d=new Date(f+'T12:00:00'); return d.getDate()+' '+M[d.getMonth()]; }

function vistaAsignar(){
  const a=asistente();
  if(!a) return '<div class="vbp-card"><div class="vbp-vacio">No hay asistente general activo en la Tripulación.</div></div>';
  const ts=abiertas(a.id), tarde=ts.filter(t=>t.tarde).length, hoy=ts.filter(t=>t.hoy).length, nP=ts.filter(t=>t.proy).length;
  const nom=esc(a.apodo||a.nombre);
  return `<div id="vbp-vida" style="margin-bottom:14px"></div><div class="vbp-card">
    <div class="vbp-who">${a.photo?`<img class="vbp-ph" alt="" src="${esc(a.photo)}">`:'<span class="vbp-ph" aria-hidden="true"></span>'}
      <div><b>${nom}</b><span>Asistente general · Vibrin lo guía con cada tarea</span></div>
      <div class="vbp-stats"><div><strong>${ts.length-nP}</strong><em>Tareas</em></div><div><strong>${nP}</strong><em>Proyectos</em></div><div><strong>${hoy}</strong><em>Para hoy</em></div><div class="${tarde?'rojo':''}"><strong>${tarde}</strong><em>Atrasadas</em></div></div>
    </div>
    <div class="vbp-go"><button class="vbp-btn" onclick="VibrinPanel.asignar()"><svg viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg>Asignar tarea o proyecto</button></div>
    ${ts.length?`<ul class="vbp-list">${ts.map(itemHTML).join('')}</ul>`:`<div class="vbp-vacio">${nom} no tiene tareas ni proyectos abiertos.</div>`}
  </div>`;
}
const CHECK='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5 12.5 4.5 4.5L19 7.5"/></svg>';
function chip(f,tarde,hoy){ return `<em class="${tarde?'tarde':hoy?'hoy':''}">${hoy?'Hoy':esc(fechaCorta(f))}</em>`; }
function itemHTML(t){
  const art=(window.Vibrin && Vibrin.iconoSvg) ? Vibrin.iconoSvg(t.p) : '';
  const tag=t.proy ? `<span class="tg pr">Proyecto <i></i>${t.hechas} de ${t.total} ${t.total===1?'tarea':'tareas'}</span>` : '<span class="tg">Tarea</span>';
  const barra=t.proy ? `<span class="pg" aria-hidden="true">${t.pasos.map(x=>`<i class="${x.done?'on':x.tarde?'mal':''}"></i>`).join('')}</span>` : '';
  const ab=t.proy && abiertos.has(t.id);
  const sub=t.proy ? `<ol class="sub"${ab?'':' hidden'}>${t.pasos.map((x,i)=>`<li class="${x.done?'ok':''}"><span class="ck">${x.done?CHECK:i+1}</span><span class="tx">${esc(x.texto)}</span>${x.done?'<em class="ok">Hecha</em>':chip(x.f,x.tarde,x.f===_pHoy())}</li>`).join('')}</ol>` : '';
  return `<li class="it${t.proy?' proy':''}${ab?' abierto':''}" data-id="${esc(t.id)}">
    <div class="row"${t.proy?` role="button" tabindex="0" aria-expanded="${ab}" onclick="VibrinPanel.abrir('${esc(t.id)}')" onkeydown="if(event.key==='Enter'||event.key===' '){event.preventDefault();VibrinPanel.abrir('${esc(t.id)}')}"`:''}>
      <span class="art">${art}</span>
      <span class="mid"><span class="ti">${esc(t.titulo)}</span><span class="meta">${tag}${barra}</span></span>
      ${chip(t.f,t.tarde,t.hoy)}${t.proy?'<span class="flecha" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="m9 6 6 6-6 6"/></svg></span>':''}
    </div>${sub}</li>`;
}
function vistaLab(){
  return `<div class="vbp-lab-aviso"><div><b>Laboratorio.</b> Este es el Vibrin que ve Carlitos, con sus tareas reales. Aquí puedes probarlo sin miedo: tu chat se guarda aparte y nada se marca como hecho.</div>
    <button class="vbp-btn" onclick="VibrinPanel.reiniciar()">Empezar chat de cero</button></div>
    <div class="vbp-lab" id="vbp-lab-root"></div>`;
}

function pintar(){
  const root=document.getElementById('vbp-root'); if(!root) return;
  if(!puedeVer()){ root.innerHTML='<div class="vbp-card"><div class="vbp-vacio">Esta sección es para los socios y la PM.</div></div>'; return; }
  const lab=esSebas(); if(!lab && P.vista==='lab') P.vista='asignar';
  const tabs=[['asignar','Asignar']]; if(lab) tabs.push(['lab','Laboratorio']);
  root.innerHTML=`<div class="vbp-h"><div><h2>Vibrin</h2><p>El asistente del asistente. Asígnale tareas a Carlitos y Vibrin se las recuerda y lo guía paso a paso hasta terminarlas.</p></div>
    ${tabs.length>1?`<div class="pl-seg" data-pill="vibrin-panel" role="tablist"><span class="pl-ball" aria-hidden="true"></span>${tabs.map(([k,l])=>`<button role="tab" aria-selected="${P.vista===k}" class="${P.vista===k?'on':''}" onclick="VibrinPanel.ver('${k}')">${l}</button>`).join('')}</div>`:''}</div>
    ${P.vista==='lab'?vistaLab():vistaAsignar()}`;
  try{ _pillAnimar(root); }catch(e){}
  if(P.vista==='lab') montarLab(); else { montarVida(); pedirIconos(); }
}
let enganchado=false;
function pedirIconos(n=0){
  const a=asistente(); if(!a) return;
  if(!window.Vibrin || !Vibrin.asegurarIconos){ if(n<60) setTimeout(()=>pedirIconos(n+1),150); return; }
  if(!enganchado){ enganchado=true; Vibrin.alCambiarIconos(()=>{ if(P.vista==='asignar' && document.getElementById('vbp-root')?.isConnected) repintarLista(); }); }
  Vibrin.asegurarIconos(abiertas(a.id).map(t=>t.id));
}
function repintarLista(){ const a=asistente(), ul=document.querySelector('#vbp-root .vbp-list'); if(!a||!ul) return; ul.innerHTML=abiertas(a.id).map(itemHTML).join(''); }
function montarVida(n=0){
  const host=document.getElementById('vbp-vida'), a=asistente(); if(!host || !a) return;
  if(!window.Vibrin || !Vibrin.cargarVida){ if(n<60) setTimeout(()=>montarVida(n+1),150); return; }
  Vibrin.cargarVida().then(()=>VibrinVida.montar(host, a.id, { nombre:a.apodo||a.nombre, registro:true, avisos:false })).catch(e=>console.warn('[Vibrin panel]', e.message));
}
function montarLab(n=0){
  const host=document.getElementById('vbp-lab-root'); if(!host) return;
  const a=asistente();
  if(!window.Vibrin || !Vibrin.montar){ if(n<60) setTimeout(()=>montarLab(n+1),150); return; }
  if(!a){ host.innerHTML='<div class="vbp-card"><div class="vbp-vacio">No hay asistente general activo.</div></div>'; return; }
  Vibrin.montar(host,{ lab:true, dueno:a.id });
}

P.ver = k=>{ P.vista = k; pintar(); };
P.abrir = id=>{ if(abiertos.has(id)) abiertos.delete(id); else abiertos.add(id);
  const li=document.querySelector('#vbp-root .it[data-id="'+(window.CSS&&CSS.escape?CSS.escape(id):id)+'"]'); if(!li) return;
  const ab=abiertos.has(id); li.classList.toggle('abierto',ab); const sub=li.querySelector('.sub'); if(sub) sub.hidden=!ab; const r=li.querySelector('.row'); if(r) r.setAttribute('aria-expanded',String(ab)); };
P.asignar = ()=>{ try{ Vibrin.asignar().then?.(()=>{}); setTimeout(()=>{ const ov=document.querySelector('.vba'); if(!ov) return; const mo=new MutationObserver(()=>{ if(!ov.isConnected){ mo.disconnect(); if(P.vista==='asignar') pintar(); } }); mo.observe(document.body,{childList:true}); },400); }catch(e){ try{ showStatus('Vibrin todavía está cargando. Intenta en un segundo.', true); }catch(_){} } };
P.reiniciar = ()=>{ if(!confirm('¿Borrar el chat del Laboratorio y empezar de cero? El chat de Carlitos no se toca.')) return; try{ Vibrin.labReiniciar(); }catch(e){} };

window.goToVibrin = function(){
  if(!puedeVer()) return;
  try{ _navHistory.push({ page: currentPage, brandId: currentBrandId||null }); if(_navHistory.length>30) _navHistory.shift(); }catch(e){}
  try{ _clearArchivedView(); _clearDemoView(); }catch(e){}
  document.querySelectorAll('.nav-item').forEach(n=>n.classList.remove('active'));
  document.querySelectorAll('.page').forEach(p=>p.classList.remove('active'));
  const nEl=document.getElementById('nav-vibrin'); if(nEl) nEl.classList.add('active');
  const pEl=document.getElementById('page-vibrin'); if(pEl) pEl.classList.add('active');
  (document.getElementById('header-title')||{}).textContent='Vibrin';
  (document.getElementById('btn-nueva-marca')||{style:{}}).style.display='none';
  (document.getElementById('btn-nuevo-miembro')||{style:{}}).style.display='none';
  try{ currentPage='vibrin'; }catch(e){}
  try{ updateGlobalBreadcrumb('vibrin'); _updateBackBtn(); }catch(e){}
  css(); pintar();
};
})();
