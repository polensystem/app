/*!
 * Vibrin · panel de Interno (Polen System) — v1.1.0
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
const VERSION = '1.1.0';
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
.vbp-list li{display:flex;align-items:center;gap:12px;padding:11px 16px;border-radius:18px;background:#fff;font-size:14px}
.vbp-list li span{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.vbp-list li em{font-style:normal;font-size:12px;font-weight:650;padding:4px 10px;border-radius:999px;background:#EEF0F3;color:#4B5058;flex:none}
.vbp-list li em.tarde{background:#FBE3E0;color:#9E2A20}.vbp-list li em.hoy{background:#E6F4DC;color:#2F6B18}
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
    return { titulo:p.titulo||'', f, tarde: f&&f<h, hoy: f===h }; })
    .sort((a,b)=>(a.f||'9999').localeCompare(b.f||'9999'));
}
function fechaCorta(f){ if(!f) return 'Sin fecha'; const M=['ene','feb','mar','abr','may','jun','jul','ago','sep','oct','nov','dic']; const d=new Date(f+'T12:00:00'); return d.getDate()+' '+M[d.getMonth()]; }

function vistaAsignar(){
  const a=asistente();
  if(!a) return '<div class="vbp-card"><div class="vbp-vacio">No hay asistente general activo en la Tripulación.</div></div>';
  const ts=abiertas(a.id), tarde=ts.filter(t=>t.tarde).length, hoy=ts.filter(t=>t.hoy).length;
  const nom=esc(a.apodo||a.nombre);
  return `<div id="vbp-vida" style="margin-bottom:14px"></div><div class="vbp-card">
    <div class="vbp-who">${a.photo?`<img class="vbp-ph" alt="" src="${esc(a.photo)}">`:'<span class="vbp-ph" aria-hidden="true"></span>'}
      <div><b>${nom}</b><span>Asistente general · Vibrin lo guía con cada tarea</span></div>
      <div class="vbp-stats"><div><strong>${ts.length}</strong><em>Abiertas</em></div><div><strong>${hoy}</strong><em>Para hoy</em></div><div class="${tarde?'rojo':''}"><strong>${tarde}</strong><em>Atrasadas</em></div></div>
    </div>
    <div class="vbp-go"><button class="vbp-btn" onclick="VibrinPanel.asignar()"><svg viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg>Asignarle una tarea</button></div>
    ${ts.length?`<ul class="vbp-list">${ts.slice(0,12).map(t=>`<li><span>${esc(t.titulo)}</span><em class="${t.tarde?'tarde':t.hoy?'hoy':''}">${t.hoy?'Hoy':esc(fechaCorta(t.f))}</em></li>`).join('')}</ul>`:`<div class="vbp-vacio">${nom} no tiene tareas abiertas.</div>`}
  </div>`;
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
  if(P.vista==='lab') montarLab(); else montarVida();
}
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
P.asignar = ()=>{ try{ Vibrin.asignar(); }catch(e){ try{ showStatus('Vibrin todavía está cargando. Intenta en un segundo.', true); }catch(_){} } };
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
