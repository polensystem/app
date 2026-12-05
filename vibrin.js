/*!
 * Vibrin · el asistente del asistente (Polen System)
 * Vive en el dashboard del asistente general (pestaña «Vibrin»). Su cara es Polito.
 * - Chat con la función de Supabase «vibrin» (rápido para saludos, a fondo con búsqueda para lo demás).
 * - Cajas con las tareas abiertas: ícono y frase hechos con IA, días de atraso, guía paso a paso.
 * - Aviso grande cada 1 h 30 min mientras haya tareas vencidas o de hoy.
 * Se monta solo cuando aparece #vibrin-root. No cambia datos salvo al marcar pasos hechos (usa _pToggle).
 * Modo laboratorio (v1.5): Vibrin.montar(root,{lab:true,dueno:id}) muestra el mismo Vibrin con las tareas de
 * otra persona (Carlitos) para que Sebas lo pruebe: chat guardado aparte y nunca marca nada como hecho.
 * Barra de vida (v1.6): vibrin-vida.js se descarga al montar y se pinta arriba del chat.
 * Lo usa vibrin-panel.js (Interno › Vibrin). Asignar tareas: Vibrin.asignar() (ya no hay botón flotante).
 * Usa de index.html: _pDe, _pFecha, _pSiguientePaso, _pProgreso, _pToggle, _pHoy, _pDueño, _pYo, sbAuth, SB_URL, SB_KEY, Polito.
 */
(function(){
'use strict';
const V = window.Vibrin = { version:'1.9.1' };
const CADA_MS = 90*60*1000;
const esc = s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
const md = s=>esc(s).replace(/\*\*(.+?)\*\*/g,'<b>$1</b>').replace(/\n/g,'<br>').replace(/\[\[COPIAR\]\](?:<br>)*([\s\S]*?)(?:<br>)*\[\[\/COPIAR\]\]/g,'<div class="vbn-copy"><div class="tx">$1</div><button class="vbn-cp" type="button">Copiar</button></div>');
const ls = { get(k,d){ try{ const v=localStorage.getItem(k); return v?JSON.parse(v):d }catch(e){ return d } }, set(k,v){ try{ localStorage.setItem(k,JSON.stringify(v)) }catch(e){} } };
const reduce = ()=>matchMedia('(prefers-reduced-motion:reduce)').matches;
const ICO = {
  clip:'<svg viewBox="0 0 24 24"><path d="M20 11.5 12.4 19a5 5 0 0 1-7.1-7.1l8-8a3.3 3.3 0 0 1 4.7 4.7l-8 8a1.7 1.7 0 0 1-2.4-2.4l7.3-7.3"/></svg>',
  mic:'<svg viewBox="0 0 24 24"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21"/></svg>',
  send:'<svg viewBox="0 0 24 24"><path d="M5 12h13M13 6l6 6-6 6"/></svg>',
  spark:'<svg viewBox="0 0 24 24"><path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5 18 18M18 6l-2.5 2.5M8.5 15.5 6 18"/></svg>',
  down:'<svg viewBox="0 0 24 24"><path d="M12 5v13M6 12l6 6 6-6"/></svg>',
  x:'<svg viewBox="0 0 24 24"><path d="M7 7l10 10M17 7 7 17"/></svg>',
  task:'<svg viewBox="0 0 64 64" aria-hidden="true"><rect x="14" y="8" width="36" height="48" rx="8" fill="#8B5CF6"/><rect x="24" y="4" width="16" height="9" rx="4" fill="#C9B6FF"/><path d="M22 28l5 5 9-10M22 44h20" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>'
};

/* ───────── estilos ───────── */
function css(){
  if(document.getElementById('vbn-css')) return;
  const s=document.createElement('style'); s.id='vbn-css'; s.textContent=`
.vbn{--ink:#1C1F23;--ink2:#4B5058;--ink3:#6B7280;--ai:#E04FC0;--ai-soft:#FCE8F7;--ai-text:#A3237F;--sp:cubic-bezier(.34,1.56,.64,1);--in:cubic-bezier(.16,1,.3,1);--out:cubic-bezier(.4,0,1,1);
  --split:50;display:grid;grid-template-columns:minmax(0,calc((100% - 22px) * var(--split) / 100)) 22px minmax(0,1fr);gap:0;padding:16px;height:700px;font-family:var(--font,Aspekta,system-ui,sans-serif);color:var(--ink);box-sizing:border-box}
.vbn *{box-sizing:border-box;min-width:0}
.vbn .ic{width:20px;height:20px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round;flex:none}
.vbn-chat{position:relative;display:flex;flex-direction:column;border-radius:26px;overflow:hidden;background:linear-gradient(180deg,#F1F3F9,#E9ECF4);border:1px solid rgba(28,31,35,.10);box-shadow:inset 0 1px 0 rgba(255,255,255,.9),0 1px 2px rgba(28,31,35,.06),0 24px 48px -26px rgba(28,31,35,.42)}
.vbn-h{display:flex;align-items:center;gap:12px;padding:10px 16px;background:linear-gradient(180deg,rgba(255,255,255,.92),rgba(255,255,255,.7));border-bottom:1px solid rgba(160,171,190,.25)}
.vbn-av{position:relative;width:64px;height:64px;flex:none;margin-top:-8px}
.vbn-av .ring{position:absolute;left:4px;right:4px;bottom:0;height:56px;border-radius:50%;background:radial-gradient(circle at 50% 35%,#F7FCF2,#E3F1D8 65%,#CFE5BE);border:2px solid #fff}
.vbn-av .pol{position:absolute;left:-4px;right:-4px;bottom:2px}
.vbn-av .dots,.vbn-av .lens{position:absolute;opacity:0;pointer-events:none;transition:opacity .2s var(--in)}
.vbn-av .dots{right:-14px;top:-6px;display:flex;gap:3px;align-items:flex-end}
.vbn-av .dots i{display:block;border-radius:50%;background:#fff;box-shadow:0 1px 3px rgba(0,0,0,.18);animation:vbnDot 1.2s var(--sp) infinite}
.vbn-av .dots i:nth-child(1){width:5px;height:5px}.vbn-av .dots i:nth-child(2){width:7px;height:7px;animation-delay:.18s}.vbn-av .dots i:nth-child(3){width:10px;height:10px;animation-delay:.36s}
.vbn-av .lens{left:18px;top:14px;width:26px;height:26px;border-radius:50%;border:3px solid #fff;background:rgba(255,255,255,.3);box-shadow:0 2px 6px rgba(0,0,0,.2)}
.vbn-av .lens::after{content:"";position:absolute;right:-9px;bottom:-7px;width:11px;height:4px;border-radius:3px;background:#fff;transform:rotate(45deg)}
.vbn.s-think .vbn-av .dots{opacity:1}.vbn.s-search .vbn-av .lens{opacity:1;animation:vbnLens 1.6s cubic-bezier(.65,0,.35,1) infinite}
@keyframes vbnDot{0%,100%{transform:scale(.6);opacity:.5}50%{transform:scale(1.1);opacity:1}}
@keyframes vbnLens{0%,100%{transform:translateX(-12px) rotate(-8deg)}50%{transform:translateX(12px) rotate(8deg)}}
.vbn-who b{display:block;font-weight:650;font-size:16px}.vbn-who span{font-size:12.5px;color:var(--ink3)}.vbn-who span.ai{color:var(--ai-text)}
.vbn-msgs{flex:1;overflow:auto;padding:16px clamp(10px,3vw,28px) 20px;display:flex;flex-direction:column;gap:6px;background-image:radial-gradient(rgba(28,31,35,.06) 1px,transparent 1.2px);background-size:22px 22px}
.vbn-m{max-width:min(600px,88%);display:flex;flex-direction:column;animation:vbnPop .5s var(--sp) both}
.vbn-m.me{align-self:flex-end;align-items:flex-end;transform-origin:100% 100%}.vbn-m.vb{align-self:flex-start;position:relative;padding-left:46px;transform-origin:0 100%}
.vbn-m.me+.vbn-m.vb,.vbn-m.vb+.vbn-m.me{margin-top:10px}
@keyframes vbnPop{from{opacity:0;transform:translateY(12px) scale(.94)}}
.vbn-b{padding:11px 16px 8px;border-radius:24px;font-size:15.5px;line-height:1.5;overflow-wrap:anywhere}
.vbn-b b{font-weight:650}
.vbn-copy{margin:10px 0 4px;border-radius:18px;background:#fff;border:1px solid #E3E4EC;overflow:hidden}
.vbn-copy .tx{padding:12px 14px;font-size:15px;line-height:1.55;white-space:normal;user-select:text;-webkit-user-select:text}
.vbn-copy .vbn-cp{display:block;width:100%;height:44px;border:0;border-top:1px solid #E3E4EC;background:#1C1F23;color:#fff;font:inherit;font-weight:650;font-size:15px;cursor:pointer}
.vbn-copy .vbn-cp.ok{background:#22A06B}
.me .vbn-b{background:#CBE5F8;color:#1F3446;border-bottom-right-radius:8px}
.vb .vbn-b{background:#DEE1F6;color:#2A2E48;border-bottom-left-radius:8px}
.vbn-meta{font-size:11px;opacity:.55;text-align:right;margin-top:2px}
.vbn-m .pav{position:absolute;left:0;bottom:0;width:38px;height:38px;border-radius:50%;background:#E8F4DD;border:2px solid #fff;overflow:hidden;box-shadow:0 4px 10px -6px rgba(48,56,78,.5)}
.vbn-m .pav img{width:130%;margin:-4px 0 0 -15%}
.vbn-nm{font-size:12px;color:var(--ink3);margin:0 0 3px 12px}
.vbn-deep{display:inline-flex;align-items:center;gap:5px;font-size:11.5px;font-weight:650;color:var(--ai-text);background:var(--ai-soft);border-radius:999px;padding:2px 9px;margin-bottom:5px;align-self:flex-start}.vbn-deep .ic{width:13px;height:13px}
.vbn-img{max-width:240px;border-radius:14px;display:block;margin-bottom:6px}
.vbn-file{display:flex;align-items:center;gap:10px;padding:8px 10px;border-radius:14px;background:rgba(255,255,255,.6);margin-bottom:6px;font-size:13px}
.vbn-file b{font-size:10px;width:32px;height:38px;border-radius:7px;background:#fff;display:grid;place-items:center;flex:none}
.vbn-wait{align-self:flex-start;display:flex;align-items:center;gap:10px;padding:8px 16px;margin:8px 0 0 46px;border-radius:999px;background:#fff;color:var(--ai-text);font-size:14px;animation:vbnPop .5s var(--sp) both}
.vbn-wait .bar{width:46px;height:4px;border-radius:4px;background:linear-gradient(90deg,var(--ai-soft),var(--ai),var(--ai-soft));background-size:200% 100%;animation:vbnShine 1.4s linear infinite}
@keyframes vbnShine{to{background-position:-200% 0}}
.vbn-err{align-self:center;font-size:13.5px;color:#9b1c2c;background:#FDECEE;border-radius:14px;padding:8px 14px;animation:vbnShake .4s cubic-bezier(.65,0,.35,1)}
@keyframes vbnShake{25%{transform:translateX(-5px)}75%{transform:translateX(5px)}}
.vbn-guide{background:#fff;border-radius:22px;padding:16px 18px;width:min(540px,100%);box-shadow:0 1px 2px rgba(28,31,35,.05)}
.vbn-guide h4{margin:0 0 2px;font-weight:650;font-size:15.5px}.vbn-guide .s{margin:0 0 6px;font-size:13px;color:var(--ink3)}
.vbn-guide ol{list-style:none;margin:0;padding:0}
.vbn-guide li{display:flex;gap:12px;align-items:flex-start;padding:9px 0;border-top:1px solid #F0F1F3;cursor:pointer}
.vbn-guide li .ck{width:28px;height:28px;border-radius:50%;border:2px solid #D9DBEA;display:grid;place-items:center;flex:none;font-weight:650;font-size:13px;color:var(--ink3);transition:all .18s var(--in)}
.vbn-guide li.ok .ck{background:#22A06B;border-color:#22A06B;color:#fff;animation:vbnPop .4s var(--sp)}.vbn-guide li.ok span{text-decoration:line-through;color:var(--ink3)}
.vbn-guide .find{margin-top:10px;padding:10px 12px;border-radius:14px;background:#F4F1FF;font-size:13.5px}.vbn-guide .find b{font-weight:650;display:block;color:#5B27CC;margin-bottom:3px}.vbn-guide .find ul{margin:0;padding-left:18px}
.vbn-guide .sec{margin-top:8px;font-size:13px;border:1px dashed rgba(28,31,35,.22);border-radius:12px;padding:8px 10px}.vbn-guide .sec b{display:block;font-size:11.5px}
.vbn-guide .done{margin-top:10px;height:40px;padding:0 16px;border-radius:999px;border:0;background:#22A06B;color:#fff;font-weight:650;cursor:pointer;display:none}
.vbn-guide.all .done{display:inline-block;animation:vbnPop .5s var(--sp)}
.vbn-look{display:inline-flex;align-items:center;gap:5px;font-size:12.5px;font-weight:650;color:var(--ai-text);margin:8px 0 0;animation:vbnNudge 1.3s cubic-bezier(.65,0,.35,1) infinite}.vbn-look .ic{width:15px;height:15px}
@keyframes vbnNudge{50%{transform:translateY(4px)}}
.vbn-comp{display:flex;align-items:flex-end;gap:8px;padding:10px 14px 14px}
.vbn-box{flex:1;display:flex;align-items:flex-end;gap:4px;background:linear-gradient(140deg,#fff,rgba(255,255,255,.8));border:1px solid #fff;border-radius:26px;padding:5px;box-shadow:inset 1.5px 0 0 rgba(255,92,170,.22),inset -1.5px 0 0 rgba(84,170,255,.28),0 12px 26px -16px rgba(48,56,78,.45)}
.vbn-box button{width:40px;height:40px;border-radius:50%;border:0;background:none;color:var(--ink2);display:grid;place-items:center;cursor:pointer}
.vbn-box button.on{color:var(--ai);background:var(--ai-soft)}
.vbn-box textarea{flex:1;border:0;outline:0;resize:none;font:inherit;font-size:16px;line-height:1.45;padding:9px 4px;max-height:150px;background:none;color:var(--ink)}
.vbn-send{width:48px;height:48px;border-radius:50%;border:0;background:var(--ink);color:#fff;display:grid;place-items:center;cursor:pointer;flex:none;transition:transform .12s var(--in)}
.vbn-send:active{transform:scale(.97)}
.vbn-pend{display:flex;gap:6px;flex-wrap:wrap;padding:0 16px}
.vbn-pend span{display:inline-flex;align-items:center;gap:6px;font-size:12.5px;background:#fff;border-radius:999px;padding:4px 6px 4px 12px}
.vbn-pend button{width:22px;height:22px;border:0;border-radius:50%;background:#F0F1F5;cursor:pointer;display:grid;place-items:center}.vbn-pend .ic{width:12px;height:12px}
.vbn-drop{position:absolute;inset:10px;border-radius:20px;border:2px dashed var(--ink2);background:rgba(238,239,241,.9);display:grid;place-items:center;text-align:center;opacity:0;pointer-events:none;transition:opacity .18s var(--in);z-index:3}
.vbn-drop.on{opacity:1}
.vbn-drop.tarea{border-color:var(--ai);background:rgba(252,232,247,.92)}.vbn-drop.tarea b{color:var(--ai-text)}
.vbn-drag{font-family:var(--font,Aspekta,system-ui,sans-serif)!important;color:#1C1F23;position:fixed!important;z-index:100000;pointer-events:none;margin:0;transform-origin:30% 20%;transition:transform .2s var(--sp,cubic-bezier(.34,1.56,.64,1)),opacity .2s;box-shadow:0 30px 60px -20px rgba(30,20,70,.55)!important;animation:none!important}
.vbn-t.cogida{opacity:.35}
.vbn-t{touch-action:pan-x pan-y;user-select:none;-webkit-user-select:none}.vbn-drop b{display:block;font-weight:250;font-size:30px;letter-spacing:-.035em}
.vbn-tasks{display:flex;flex-direction:column;border-radius:26px;overflow:hidden;background:linear-gradient(180deg,#F4F5F9,#ECEEF3);border:1px solid rgba(28,31,35,.10);box-shadow:inset 0 1px 0 rgba(255,255,255,.9),0 1px 2px rgba(28,31,35,.06),0 24px 48px -26px rgba(28,31,35,.42)}
.vbn-th{padding:14px 16px 8px}.vbn-th b{display:block;font-weight:650;font-size:18px;letter-spacing:-.01em}.vbn-th span{font-size:13px;color:#C8323C;font-weight:650}.vbn-th span.ok{color:#22A06B}
.vbn-nag{margin:0 14px 8px;display:flex;align-items:center;gap:8px;padding:8px 12px;border-radius:14px;background:#FFF4E5;color:#8A4B00;font-size:12.5px}
.vbn-bento{flex:1;overflow:auto;padding:4px 14px 16px;display:grid;grid-template-columns:repeat(auto-fill,minmax(190px,1fr));grid-auto-rows:max-content;gap:16px 12px;align-content:start}
.vbn-t{position:relative;border:0;text-align:left;font:inherit;color:inherit;cursor:pointer;border-radius:20px;padding:14px;background:#fff;border:1px solid rgba(28,31,35,.06);box-shadow:0 1px 2px rgba(28,31,35,.05),0 12px 26px -20px rgba(48,56,78,.5);display:flex;flex-direction:column;gap:10px;height:auto;min-height:0;overflow:hidden;transition:transform .18s var(--in);animation:vbnPop .5s var(--sp) both}
.vbn-t:hover{transform:translateY(-2px)}.vbn-t:focus-visible{outline:2px solid #1C1F23;outline-offset:2px}
.vbn-t.big{grid-column:1/-1;flex-direction:row;align-items:center;gap:14px}
.vbn-t .art{width:48px;height:48px;flex:none}.vbn-t.big .art{width:88px;height:88px}.vbn-t .art svg{width:100%;height:100%;display:block}
.vbn-t .col{display:flex;flex-direction:column;gap:6px;flex:1;width:100%;min-width:0}
.vbn-t .t{font-weight:650;font-size:14.5px;line-height:1.3;display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden;overflow-wrap:anywhere}.vbn-t .p{font-size:11.5px;color:#7A4FE0;line-height:1.3;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.vbn-t .d{display:inline-flex;align-items:center;gap:8px;align-self:flex-start;margin-top:auto;height:42px;padding:0 14px 0 12px;border-radius:14px;background:#FDECEC;color:#B3262F;white-space:nowrap}
.vbn-t .d b{font-weight:650;font-size:26px;letter-spacing:-.03em;line-height:1;font-variant-numeric:tabular-nums}.vbn-t .d span{font-size:11.5px;line-height:1.15;text-align:left}
.vbn-t .d.hoy{background:#FFF1E2;color:#A84F08}.vbn-t .d.hoy b{font-size:18px;letter-spacing:0}.vbn-t .d.fut{background:#F1F2F6;color:var(--ink2)}
.vbn-t .tag{display:inline-flex;align-items:center;gap:6px;align-self:flex-start;height:24px;padding:0 10px;border-radius:99px;font-size:11.5px;font-weight:650;letter-spacing:.01em;white-space:nowrap;max-width:100%;overflow:hidden;background:#F1F2F6;color:var(--ink2)}
.vbn-t .tag svg{width:13px;height:13px;flex:none}
.vbn-t .tag.pr{background:#1C1F23;color:#fff}.vbn-t .tag.pr em{font-style:normal;font-weight:400;opacity:.75}
.vbn-t .ah{font-size:12.5px;line-height:1.35;color:var(--ink2);display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}.vbn-t .ah b{font-weight:650;color:var(--ink)}
/* los proyectos se ven como una pila de hojas: tienen varias tareas adentro */
.vbn-t.proy{box-shadow:0 1px 2px rgba(28,31,35,.05),0 7px 0 -3px #fff,0 7px 0 -2px rgba(28,31,35,.10),0 13px 0 -6px #F7F8FB,0 13px 0 -5px rgba(28,31,35,.08),0 22px 30px -20px rgba(48,56,78,.5);margin-bottom:12px}
.vbn-t.proy .mot{inset:auto 8px 8px 8px}
.vbn-t .bars{display:flex;gap:3px}.vbn-t .bars i{flex:1;height:5px;border-radius:3px;background:#E7E8F2}.vbn-t .bars i.on{background:#22A06B}
.vbn-t .mot{position:absolute;inset:auto 8px 8px 8px;padding:10px 12px;border-radius:16px;background:linear-gradient(140deg,rgba(255,255,255,.97),rgba(255,255,255,.88));border:1px solid #fff;box-shadow:0 12px 26px -12px rgba(48,56,78,.45),inset 1px 0 0 rgba(255,92,170,.3),inset -1px 0 0 rgba(84,170,255,.35);font-size:13px;line-height:1.4;opacity:0;transform:translateY(10px) scale(.96);transition:opacity .15s var(--out),transform .15s var(--out);pointer-events:none}
.vbn-t .mot em{display:block;font-style:normal;font-size:11px;font-weight:650;color:var(--ai-text)}
.vbn-t:hover .mot,.vbn-t:focus-visible .mot{opacity:1;transform:none;transition:opacity .18s var(--in),transform .35s var(--sp)}
.vbn-t.hit{animation:vbnHit .45s var(--sp)}@keyframes vbnHit{30%{transform:scale(.92) rotate(-1.5deg)}60%{transform:scale(1.03)}}
.vbn-empty{grid-column:1/-1;padding:18px;border-radius:18px;background:#EEF8F1;color:#1c6b3c;font-weight:650}
.vbn-fly{position:fixed;z-index:9999;max-width:300px;padding:10px 14px;border-radius:16px;background:#fff;box-shadow:0 22px 46px -14px rgba(48,56,78,.55);font-size:13.5px;line-height:1.4;pointer-events:none;transition:transform .75s cubic-bezier(.65,0,.35,1),opacity .75s cubic-bezier(.4,0,1,1)}
.vbn-stamp{position:absolute;left:50%;bottom:96px;z-index:5;display:flex;align-items:center;gap:12px;padding:16px 28px;border-radius:999px;background:linear-gradient(140deg,rgba(255,255,255,.96),rgba(255,255,255,.8));border:1px solid #fff;box-shadow:inset 1.5px 0 0 rgba(255,92,170,.35),inset -1.5px 0 0 rgba(84,170,255,.4),0 28px 56px -20px rgba(48,56,78,.5);pointer-events:none;white-space:nowrap;animation:vbnStamp 2.3s var(--sp) both}
.vbn-stamp b{font-weight:650;font-size:clamp(34px,5vw,56px);letter-spacing:-.04em;line-height:1}.vbn-stamp.soft b{font-size:clamp(22px,3vw,32px)}
@keyframes vbnStamp{0%{opacity:0;transform:translateX(-50%) translateY(26px) scale(.5)}16%{opacity:1;transform:translateX(-50%) scale(1.08)}26%,82%{opacity:1;transform:translateX(-50%) scale(1)}100%{opacity:0;transform:translateX(-50%) translateY(-12px) scale(.96)}}
.vbn-conf{position:absolute;top:-16px;z-index:4;pointer-events:none;border-radius:2px;animation:vbnFall var(--d) cubic-bezier(.3,.6,.5,1) var(--dl) both}
@keyframes vbnFall{0%{opacity:0}10%{opacity:1}100%{opacity:0;transform:translate(var(--x),var(--y)) rotate(var(--r))}}
.vbn-tool{position:fixed;z-index:9999;display:flex;gap:4px;padding:5px;border-radius:999px;background:#1C1F23;color:#fff;box-shadow:0 14px 30px -10px rgba(28,31,35,.5);opacity:0;pointer-events:none;transition:opacity .12s cubic-bezier(.4,0,1,1)}
.vbn-tool.on{opacity:1;pointer-events:auto}
.vbn-tool button{height:34px;padding:0 13px;border:0;border-radius:999px;background:none;color:#fff;font:inherit;font-size:13px;cursor:pointer}.vbn-tool button.ai{background:#E04FC0;font-weight:650}
/* barra para repartir el espacio entre el chat y las tareas */
.vbn-split{position:relative;cursor:col-resize;touch-action:none;outline:none;display:flex;align-items:center;justify-content:center}
.vbn-split i{width:6px;height:64px;border-radius:99px;background:rgba(28,31,35,.16);box-shadow:inset 0 1px 0 rgba(255,255,255,.6);transition:height .35s var(--in),background .25s,width .25s var(--in)}
.vbn-split:hover i,.vbn-split:focus-visible i,.vbn-split.on i{height:120px;width:7px;background:#1C1F23}
.vbn-split:focus-visible i{box-shadow:0 0 0 4px rgba(28,31,35,.18)}
.vbn.arrastrando{user-select:none;cursor:col-resize}
@media (prefers-reduced-motion:reduce){.vbn-split i{transition:none}}
@media (max-width:900px){.vbn{grid-template-columns:minmax(0,1fr);gap:16px;height:auto}.vbn-split{display:none}.vbn-chat{height:620px}.vbn-tasks{order:-1}.vbn-bento{display:flex;overflow-x:auto;scroll-snap-type:x mandatory}.vbn-t,.vbn-t.big{flex:0 0 220px;scroll-snap-align:start;min-height:0;flex-direction:row;align-items:center}.vbn-t .art,.vbn-t.big .art{width:44px;height:44px}.vbn-t .p,.vbn-t .bars,.vbn-t .ah,.vbn-t .tag em{display:none}.vbn-t.proy{margin-bottom:12px}.vbn-t .d b{font-size:20px}.vbn-t .d{height:36px}.vbn-t .t{-webkit-line-clamp:2}}
/* pestaña Hoy (A: una a la vez · B: lista limpia) */
.vh{--ink:#1C1F23;--ink2:#4B5058;--ink3:#6B7280;--red:#C8323C;--org:#C2600C;--grn:#22A06B;--ai-soft:#FCE8F7;--ai-text:#A3237F;--sp:cubic-bezier(.34,1.56,.64,1);--in:cubic-bezier(.16,1,.3,1);padding:18px 20px 22px;font-family:var(--font,Aspekta,system-ui,sans-serif);color:var(--ink)}
.vh *{box-sizing:border-box;min-width:0}
.vh-top{display:flex;align-items:center;gap:14px;flex-wrap:wrap;margin-bottom:16px}
.vh-top h3{margin:0;font-weight:250;font-size:30px;letter-spacing:-.03em;line-height:1.1}
.vh-top .sum{font-size:13.5px;color:var(--ink3)}
.vh-seg{margin-left:auto;display:flex;gap:4px;padding:4px;border-radius:999px;background:rgba(255,255,255,.75);border:1px solid #fff}
.vh-seg button{height:38px;padding:0 16px;border:0;border-radius:999px;background:none;font:inherit;font-size:14px;color:var(--ink2);cursor:pointer}
.vh-seg button.on{background:var(--ink);color:#fff;font-weight:650}
.vh-pill{display:inline-flex;align-items:center;height:26px;padding:0 11px;border-radius:999px;font-size:12.5px;font-weight:650;white-space:nowrap;align-self:flex-start}
.vh-pill.late{background:#FDECEE;color:var(--red)}.vh-pill.today{background:#FFF1E2;color:var(--org)}.vh-pill.week,.vh-pill.later{background:#EEF0F8;color:var(--ink2)}
.vh-proj{font-size:12.5px;color:#7A4FE0}
.vh-art{display:block}.vh-art svg{width:100%;height:100%;display:block}
.vh-steps{list-style:none;margin:0;padding:0}
.vh-steps li{display:flex;align-items:center;gap:12px;padding:9px 0;border-top:1px solid #F0F1F3;cursor:pointer}.vh-steps li:first-child{border-top:0}
.vh-ck{width:26px;height:26px;border-radius:50%;border:2px solid #D9DBEA;display:grid;place-items:center;flex:none;color:#fff;font-size:14px;font-weight:650}
.vh-steps li.ok .vh-ck{background:var(--grn);border-color:var(--grn)}.vh-steps li.ok span{color:var(--ink3);text-decoration:line-through}.vh-steps li.nx span{font-weight:650}
.vh-acts{display:flex;gap:10px;flex-wrap:wrap;margin-top:12px}
.vh-acts button{height:44px;padding:0 18px;border:0;border-radius:999px;font:inherit;font-weight:650;cursor:pointer;transition:transform .12s var(--in)}.vh-acts button:active{transform:scale(.97)}
.vh-vib{background:var(--ai-soft);color:var(--ai-text)}.vh-ok{background:var(--ink);color:#fff}
.vh-hero{display:grid;grid-template-columns:128px minmax(0,1fr);gap:22px;align-items:start;padding:22px;border-radius:26px;background:#fff;box-shadow:0 1px 2px rgba(28,31,35,.04),0 22px 46px -30px rgba(48,56,78,.5);animation:vbnPop .5s var(--sp) both}
.vh-hero .vh-art{width:128px;height:128px;border-radius:28px;background:#F4F1FF;padding:16px}
.vh-hero h4{margin:2px 0 6px;font-weight:650;font-size:26px;letter-spacing:-.02em;line-height:1.15}
.vh-after{margin-top:18px}.vh-after h5{margin:0 0 8px;font-weight:650;font-size:15px}
.vh-row{display:flex;gap:12px;overflow-x:auto;padding:2px 2px 10px;scroll-snap-type:x mandatory}
.vh-mini{flex:0 0 210px;scroll-snap-align:start;display:flex;flex-direction:column;gap:7px;text-align:left;padding:14px;border:0;border-radius:20px;background:#fff;box-shadow:0 10px 24px -20px rgba(48,56,78,.5);font:inherit;color:inherit;cursor:pointer;transition:transform .18s var(--in);animation:vbnPop .5s var(--sp) both}
.vh-mini:hover{transform:translateY(-2px)}.vh-mini .vh-art{width:42px;height:42px}.vh-mini b{font-weight:650;font-size:14.5px;line-height:1.3}
.vh-g{margin-bottom:16px}.vh-g h5{display:flex;align-items:center;gap:8px;margin:0 0 8px;font-weight:650;font-size:14.5px}.vh-g h5 i{width:8px;height:8px;border-radius:50%}.vh-g h5 span{font-weight:400;color:var(--ink3)}
.vh-card{border-radius:20px;background:#fff;box-shadow:0 1px 2px rgba(28,31,35,.04),0 12px 26px -24px rgba(48,56,78,.5);margin-bottom:9px;overflow:hidden;animation:vbnPop .45s var(--sp) both}
.vh-card>button{width:100%;display:flex;align-items:center;gap:14px;padding:12px 14px;border:0;background:none;text-align:left;font:inherit;color:inherit;cursor:pointer}
.vh-card .vh-art{width:40px;height:40px;flex:none}.vh-card .tt{flex:1}.vh-card .tt b{display:block;font-weight:650;font-size:15px;line-height:1.3}
.vh-ring{width:30px;height:30px;flex:none}.vh-ring circle{fill:none;stroke-width:4}
.vh-chev{width:18px;height:18px;flex:none;fill:none;stroke:var(--ink3);stroke-width:1.8;stroke-linecap:round;transition:transform .25s var(--in)}.vh-card.open .vh-chev{transform:rotate(180deg)}
.vh-card .in{padding:0 14px 14px 68px}
.vh-add{display:flex;gap:8px;margin-top:18px}
.vh-add input{flex:1;height:46px;border:2px dashed #d6d2e6;border-radius:16px;padding:0 14px;font:inherit;font-size:16px;background:rgba(255,255,255,.6)}
.vh-add button{height:46px;padding:0 18px;border:0;border-radius:16px;background:var(--ink);color:#fff;font:inherit;font-weight:650;cursor:pointer}
.vh-empty{padding:22px;border-radius:22px;background:#EEF8F1;color:#1c6b3c;font-weight:650}
@media (max-width:700px){.vh-hero{grid-template-columns:minmax(0,1fr);padding:18px}.vh-hero .vh-art{width:84px;height:84px;padding:10px;border-radius:22px}.vh-card .in{padding:0 14px 14px}.vh-seg{margin-left:0}}
/* botón Vibrin para asignar (jefes) */
.vba-btn{position:fixed;left:22px;bottom:22px;z-index:9000;height:52px;padding:0 22px 0 18px;border:0;border-radius:999px;background:#1C1F23;color:#fff;font:650 16px var(--font,Aspekta,system-ui,sans-serif);display:flex;align-items:center;gap:10px;cursor:pointer;box-shadow:inset 0 1px 0 rgba(255,255,255,.18),inset 1.5px 0 0 rgba(255,92,170,.4),inset -1.5px 0 0 rgba(84,170,255,.45),0 16px 34px -14px rgba(28,31,35,.6);transition:transform .15s cubic-bezier(.16,1,.3,1);animation:vbnPop .6s cubic-bezier(.34,1.56,.64,1) both}
.vba-btn:hover{transform:translateY(-2px)}.vba-btn:active{transform:scale(.97)}
.vba-btn i{width:10px;height:10px;border-radius:50%;background:#E04FC0;box-shadow:0 0 0 4px rgba(224,79,192,.25)}
.vba{position:fixed;inset:0;z-index:99998;display:grid;place-items:center;padding:16px;background:rgba(28,31,35,.32);opacity:0;transition:opacity .26s cubic-bezier(.4,0,1,1);font-family:var(--font,Aspekta,system-ui,sans-serif);color:#1C1F23}
.vba.on{opacity:1;transition:opacity .3s cubic-bezier(.16,1,.3,1)}
.vba .box{width:min(560px,100%);max-height:calc(100vh - 32px);overflow:auto;border-radius:30px;background:#fff;padding:24px;box-shadow:0 40px 90px -30px rgba(30,20,70,.55);transform:translateY(20px) scale(.96);transition:transform .26s cubic-bezier(.4,0,1,1)}
.vba.on .box{transform:none;transition:transform .5s cubic-bezier(.34,1.56,.64,1)}
.vba h3{margin:0;font-weight:250;font-size:32px;letter-spacing:-.035em;line-height:1.05}
.vba .sub{margin:4px 0 16px;color:#6B7280;font-size:14px}
.vba label.t{display:block;font-weight:650;font-size:14px;margin:14px 0 6px}
.vba textarea,.vba input[type=text]{width:100%;border:1px solid #E3E4EC;border-radius:16px;padding:12px 14px;font:inherit;font-size:16px;resize:vertical;background:#FAFAFC;box-sizing:border-box}
.vba textarea:focus,.vba input:focus{outline:2px solid #1C1F23;outline-offset:1px}
.vba .who{display:flex;gap:8px;flex-wrap:wrap}.vba .who button{height:40px;padding:0 16px;border-radius:999px;border:1px solid #E3E4EC;background:#fff;font:inherit;cursor:pointer}.vba .who button.on{background:#1C1F23;color:#fff;border-color:#1C1F23;font-weight:650}
.vba .chips{display:flex;flex-wrap:wrap;gap:6px;margin-top:8px}.vba .chips span{display:inline-flex;align-items:center;gap:6px;background:#F4F1FF;border-radius:999px;padding:5px 6px 5px 12px;font-size:14px}
.vba .chips button{width:24px;height:24px;border-radius:50%;border:0;background:#fff;cursor:pointer;font-size:14px;line-height:1}
.vba .wheels{position:relative;display:grid;grid-template-columns:minmax(0,1.6fr) minmax(0,1fr);gap:10px;padding:8px;border-radius:22px;background:#F4F5F9}
.vba .wheels::before{content:"";position:absolute;left:8px;right:8px;top:50%;height:44px;margin-top:-22px;border-radius:14px;background:#fff;box-shadow:0 6px 16px -10px rgba(28,31,35,.35);pointer-events:none}
.vba .wh{position:relative;height:220px;overflow-y:auto;scroll-snap-type:y mandatory;scrollbar-width:none;-webkit-mask-image:linear-gradient(transparent,#000 30%,#000 70%,transparent);mask-image:linear-gradient(transparent,#000 30%,#000 70%,transparent)}
.vba .wh::-webkit-scrollbar{display:none}
.vba .wh div{height:44px;display:grid;place-items:center;scroll-snap-align:center;font-size:17px;color:#6B7280;cursor:pointer;transition:color .15s,transform .15s}
.vba .wh div.sel{color:#1C1F23;font-weight:650;transform:scale(1.06)}
.vba .wh .pad{height:88px;scroll-snap-align:none;cursor:default}
.vba .sw{display:flex;align-items:center;gap:12px;margin-top:16px;padding:14px;border-radius:18px;background:#FFF4E5}
.vba .sw .tx{flex:1;font-size:14px;color:#8A4B00}.vba .sw .tx b{display:block;color:#5c3200}
.vba .tog{position:relative;width:52px;height:32px;border-radius:999px;border:0;background:#22A06B;cursor:pointer;flex:none;transition:background .18s}
.vba .tog::after{content:"";position:absolute;top:3px;left:23px;width:26px;height:26px;border-radius:50%;background:#fff;box-shadow:0 2px 6px rgba(0,0,0,.25);transition:left .18s cubic-bezier(.34,1.56,.64,1)}
.vba .tog[aria-checked=false]{background:#C9CBD6}.vba .tog[aria-checked=false]::after{left:3px}
.vba .go{display:flex;gap:10px;margin-top:18px}.vba .go button{flex:1;height:52px;border-radius:999px;border:0;font:inherit;font-weight:650;font-size:16px;cursor:pointer}
.vba .pri{background:#1C1F23;color:#fff}.vba .sec{background:#F0F1F5}
.vba .err{color:#9b1c2c;font-size:13.5px;margin-top:10px;min-height:1em}
.vba .tipo{display:flex;align-items:center;gap:12px;flex-wrap:wrap;margin-top:4px}.vba .hint{margin:0;font-size:13px;color:#6B7280;line-height:1.4}
.vba #vbaProy .hint{margin:-2px 0 8px}
.vba .add{display:flex;gap:8px}.vba .add input{flex:1}.vba .add button{flex:none;height:48px;padding:0 18px;border-radius:999px;border:0;background:#F0F1F5;font:inherit;font-weight:650;cursor:pointer}
.vba .lst{list-style:none;margin:10px 0 0;padding:0;display:flex;flex-direction:column;gap:6px}
.vba .lst li{display:flex;align-items:center;gap:10px;padding:8px 8px 8px 10px;border-radius:14px;background:#F4F5F9;font-size:14.5px;animation:vbnPop .4s cubic-bezier(.34,1.56,.64,1) both}
.vba .lst .n{flex:none;width:24px;height:24px;border-radius:50%;background:#1C1F23;color:#fff;display:grid;place-items:center;font-size:12px;font-weight:650}
.vba .lst .tx{flex:1;min-width:0;overflow-wrap:anywhere}.vba .lst .f{flex:none;font-size:12.5px;font-weight:650;color:#4B5058;background:#fff;border-radius:999px;padding:4px 10px}
.vba .lst button{flex:none;width:28px;height:28px;border-radius:50%;border:0;background:#fff;cursor:pointer;font-size:15px;line-height:1}
.vba .wheels.uno{grid-template-columns:minmax(0,1fr)}
.vba .okv .art{display:block;width:96px;height:96px;margin:0 auto 10px}.vba .okv .art svg{width:100%;height:100%}.vba .okv small{display:block;margin-top:8px;color:#6B7280;font-size:13px}
.vba .okv{text-align:center;padding:24px 0}.vba .okv b{display:block;font-weight:650;font-size:44px;letter-spacing:-.04em}
/* aviso grande */
.vbn-take{position:fixed;inset:0;z-index:99999;display:grid;place-items:center;padding:20px;background:rgba(40,30,80,.3);backdrop-filter:blur(18px) saturate(150%);-webkit-backdrop-filter:blur(18px) saturate(150%);opacity:0;transition:opacity .3s cubic-bezier(.16,1,.3,1);font-family:var(--font,Aspekta,system-ui,sans-serif);color:#1C1F23}
.vbn-take.on{opacity:1}
.vbn-take .box{width:min(760px,100%);max-height:calc(100vh - 40px);overflow:auto;border-radius:32px;background:linear-gradient(150deg,rgba(255,255,255,.95),rgba(255,255,255,.84));border:1px solid #fff;box-shadow:inset 1.5px 0 0 rgba(255,92,170,.3),inset -1.5px 0 0 rgba(84,170,255,.35),0 40px 90px -30px rgba(30,20,70,.55);padding:26px;display:grid;grid-template-columns:190px minmax(0,1fr);gap:22px;transform:translateY(24px) scale(.94);transition:transform .6s cubic-bezier(.34,1.56,.64,1)}
.vbn-take.on .box{transform:none}
.vbn-take .tav{position:relative;width:190px;height:210px}.vbn-take .tav .ring{position:absolute;left:50%;bottom:0;width:176px;height:176px;transform:translateX(-50%);border-radius:50%;background:radial-gradient(circle at 50% 35%,#F7FCF2,#E3F1D8 65%,#CFE5BE);border:3px solid #fff}
.vbn-take .tav .pol{position:absolute;left:50%;bottom:4px;width:200px;transform:translateX(-50%)}
.vbn-take h3{margin:0;font-weight:650;font-size:clamp(24px,4vw,34px);letter-spacing:-.03em;line-height:1.1}
.vbn-take .lead{margin:6px 0 12px;color:#4B5058;font-size:15px}
.vbn-take .ti{display:flex;align-items:center;gap:12px;padding:10px 12px;border-radius:18px;background:#fff;box-shadow:0 10px 24px -18px rgba(48,56,78,.5);margin-bottom:8px;animation:vbnPop .55s cubic-bezier(.34,1.56,.64,1) both}
.vbn-take .ti .l{width:32px;height:32px;border-radius:11px;background:#1C1F23;color:#fff;display:grid;place-items:center;font-weight:650;flex:none}
.vbn-take .ti .a{width:40px;height:40px;flex:none}.vbn-take .ti .a svg{width:100%;height:100%}.vbn-take .ti .tt{flex:1;font-weight:650;line-height:1.3;font-size:15px}
.vbn-take .ti .dd{text-align:right;color:#C8323C;font-weight:650;line-height:1}.vbn-take .ti .dd b{display:block;font-size:24px}.vbn-take .ti .dd span{font-size:11px;font-weight:400}
.vbn-take .go{display:flex;gap:10px;flex-wrap:wrap;margin-top:14px}.vbn-take .go button{flex:1 1 200px;height:52px;border-radius:999px;font:inherit;font-weight:650;font-size:16px;cursor:pointer;border:0}
.vbn-take .pri{background:#1C1F23;color:#fff}.vbn-take .sec{background:#fff;border:1px solid rgba(28,31,35,.14)!important}
.vbn-take .note{margin-top:8px;font-size:12.5px;color:#4B5058}
@media (max-width:640px){.vbn-take .box{grid-template-columns:minmax(0,1fr);padding:20px}.vbn-take .tav{margin:0 auto;width:150px;height:170px}.vbn-take .tav .ring{width:140px;height:140px}.vbn-take .tav .pol{width:160px}}
@media (prefers-reduced-motion:reduce){.vbn *,.vbn-take *,.vbn-take{animation:none!important;transition:none!important}}
`; document.head.appendChild(s);
}

/* ───────── datos de Polen System ───────── */
function yoId(){ try{ return _pDueño(); }catch(e){ return ''; } }
function hoy(){ try{ return _pHoy(); }catch(e){ return new Date().toISOString().slice(0,10); } }
function dias(a,b){ return Math.round((Date.parse(b+'T12:00:00')-Date.parse(a+'T12:00:00'))/864e5); }
function tareas(){
  let lista=[]; try{ lista=_pDe(S.lab?S.dueno:yoId()).filter(p=>!p.done && !p.esPlantilla); }catch(e){ return []; }
  const h=hoy();
  return lista.map(p=>{
    const f=_pFecha(p)||''; const proy=p.tipo==='proyecto'; const s=proy?_pSiguientePaso(p):null;
    const prog=proy?_pProgreso(p):{t:0,d:0};
    return { id:p.id, titulo: proy ? ((s&&(s.texto||s.titulo))||p.titulo) : p.titulo, proyecto: proy?p.titulo:'', fecha:f,
      diasTarde: f&&f<h ? dias(f,h) : 0, enDias: f&&f>h ? dias(h,f) : null, deHoy: f===h, prog };
  }).filter(t=>t.titulo).sort((a,b)=>(a.fecha||'9999').localeCompare(b.fecha||'9999')).slice(0,10);
}
const urgentes = ()=>tareas().filter(t=>t.diasTarde>0||t.deHoy);

/* ───────── función de Supabase ─────────
   Siempre con sbAuth (el cliente con la sesión). «sb» no tiene sesión: con él Vibrin nunca llegaba a su función. */
const SBA=()=>window.sbAuth||sb;
async function api(action, body){
  const { data:{ session } } = await SBA().auth.getSession();
  if(!session) throw new Error('Entra a Polen System con tu correo para hablar con Vibrin.');
  const r = await fetch(SB_URL+'/functions/v1/vibrin',{ method:'POST', headers:{ 'Content-Type':'application/json', Authorization:'Bearer '+session.access_token, apikey:SB_KEY }, body:JSON.stringify(Object.assign({action},body||{})) });
  const j = await r.json().catch(()=>({error:'Respuesta inválida'}));
  if(!r.ok || j.error) throw new Error(j.error||('Error '+r.status));
  return j;
}

/* ───────── Polito ───────── */
const PMAP={idle:'contento',listen:'alegre',think:'neutral',search:'ansioso',talk:'alegre',ok:'euforico',err:'bajon'};
function conPolito(cb,n=0){ if(window.Polito && Polito.mount) return cb(); if(n<80) setTimeout(()=>conPolito(cb,n+1),150); }

/* ───────── estado del chat ───────── */
const S = V._s = { el:null, msgs:null, pol:null, foto:'', hist:[], pend:[], busy:false, est:'idle', estT:null, iconos: ls.get('vibrin-iconos',{}), pedidos:false, lab:false, dueno:'', tool:null };
function realId(){ try{ return _pYo().id||''; }catch(e){ return ''; } }
function claveHist(){ return S.lab ? 'vibrin-lab-chat-'+realId() : 'vibrin-chat-'+yoId(); }

function estado(s,label,ms){
  if(!S.el) return; S.est=s; S.el.classList.remove('s-think','s-search'); if(s==='think'||s==='search') S.el.classList.add('s-'+s);
  try{ S.pol && S.pol.mostrar(PMAP[s]||'contento'); }catch(e){}
  const st=S.el.querySelector('.vbn-who span'); if(st){ st.textContent=label||'en línea'; st.classList.toggle('ai',!!label && s!=='idle'); }
  clearTimeout(S.estT); if(ms) S.estT=setTimeout(()=>estado('idle'),ms);
}
function bajar(){ const m=S.msgs; if(m) m.scrollTo({top:m.scrollHeight,behavior:reduce()?'auto':'smooth'}); }
function hora(t){ const d=t?new Date(t):new Date(); return d.getHours()+':'+String(d.getMinutes()).padStart(2,'0'); }
function pav(){ return S.foto?`<span class="pav" aria-hidden="true"><img alt="" src="${S.foto}"></span>`:'<span class="pav" aria-hidden="true"></span>'; }
function pintar(m){
  const el=document.createElement('div'); el.className='vbn-m '+(m.rol==='vibrin'?'vb':'me');
  const prev=S.msgs.lastElementChild; const cont=prev&&prev.classList.contains('vb')&&m.rol==='vibrin';
  if(cont){ const p=prev.querySelector(':scope > .pav'); if(p) p.remove(); }
  let h='';
  if(m.rol==='vibrin' && !cont) h+='<div class="vbn-nm">Vibrin</div>';
  if(m.fondo) h+=`<span class="vbn-deep">${ICO.spark.replace('<svg','<svg class="ic"')}Pensé a fondo</span>`;
  h+='<div class="vbn-b">'+(m.adj||[]).map(a=>a.url?`<img class="vbn-img" alt="${esc(a.nombre)}" src="${a.url}">`:`<div class="vbn-file"><b>${esc((a.nombre.split('.').pop()||'').slice(0,4).toUpperCase())}</b>${esc(a.nombre)}</div>`).join('')+md(m.texto)+`<div class="vbn-meta">${hora(m.t)}</div></div>`;
  if(m.rol==='vibrin') h+=pav();
  el.innerHTML=h; S.msgs.appendChild(el); bajar(); return el;
}
function guardarHist(){ ls.set(claveHist(), S.hist.slice(-60).map(m=>({rol:m.rol,texto:m.texto,t:m.t,fondo:m.fondo}))); }
function decir(texto,extra){ const m=Object.assign({rol:'vibrin',texto,t:Date.now()},extra||{}); S.hist.push(m); guardarHist(); return pintar(m); }
function errorChat(msg){ const e=document.createElement('div'); e.className='vbn-err'; e.textContent=msg+' Inténtalo otra vez en un ratito.'; S.msgs.appendChild(e); bajar(); estado('err','en línea',800); }

function esperar(txt){ const w=document.createElement('div'); w.className='vbn-wait'; w.innerHTML=`<span>${esc(txt)}</span><span class="bar"></span>`; S.msgs.appendChild(w); bajar(); return w; }

function stamp(w,suave){
  const box=S.el&&S.el.querySelector('.vbn-chat'); if(!box) return;
  const el=document.createElement('div'); el.className='vbn-stamp'+(suave?' soft':''); el.setAttribute('aria-hidden','true'); el.innerHTML=`<b>${esc(w)}</b>`; box.appendChild(el); setTimeout(()=>el.remove(),2400);
  if(suave||reduce()) return;
  const cols=['#E04FC0','#77e239','#FFC83D','#A0ABBE','#EFBBAE','#8B5CF6','#1C1F23'];
  for(let i=0;i<40;i++){ const p=document.createElement('i'); p.className='vbn-conf'; const s=5+Math.random()*7;
    p.style.cssText=`left:${8+Math.random()*84}%;width:${s}px;height:${s*1.6}px;background:${cols[i%cols.length]};--x:${(Math.random()-.5)*160}px;--y:${300+Math.random()*380}px;--r:${(Math.random()-.5)*900}deg;--d:${1.6+Math.random()*1.2}s;--dl:${Math.random()*.3}s`;
    box.appendChild(p); setTimeout(()=>p.remove(),3300); }
}
function reaccion(tono){
  if(tono==='bien'){ estado('ok','en línea',1600); stamp(['¡Bacán!','¡Chévere!','¡Eso!'][Math.floor(Math.random()*3)]); }
  else if(tono==='mal'){ estado('err','en línea',1600); stamp('Piénsalo un poquito más',true); }
  else estado('idle');
}

const RAPIDO=/^(hola|holi|buenas|buenos|qué fue|que fue|gracias|ok|okey|ya|dale|listo|no s[eé]|no lo s[eé]|jaja|sí|si|bueno|chao)\b/i;
async function enviar(texto){
  texto=String(texto||'').trim(); const adj=S.pend.splice(0); pintarPend();
  if(!texto && !adj.length) return; if(S.busy) return;
  const m={rol:'yo',texto:texto||'Te mando esto.',t:Date.now(),adj:adj.map(a=>({nombre:a.nombre,url:a.url}))};
  S.hist.push(m); guardarHist(); pintar(m);
  const rapido = !adj.length && texto.length<40 && RAPIDO.test(texto);
  S.busy=true; estado(rapido?'talk':'think',rapido?'escribiendo…':'pensando…');
  const w=rapido?null:esperar('Pensando en lo que mandaste');
  const t2=rapido?null:setTimeout(()=>{ estado('search','buscando…'); if(w) w.firstElementChild.textContent='Buscando lo mejor que existe'; },2200);
  try{
    const r=await api('chat',{ mensajes:S.hist.map(x=>({rol:x.rol==='vibrin'?'vibrin':'yo',texto:x.texto})), adjuntos:adj.map(a=>({tipo:a.tipo,b64:a.b64})), tareas:tareas().map(t=>({titulo:t.titulo,proyecto:t.proyecto,diasTarde:t.diasTarde,deHoy:t.deHoy,descripcion:(detalle(t.id).descripcion||'').slice(0,400)||undefined})), rapido, reglas:2 });
    clearTimeout(t2); if(w) w.remove(); estado('talk','escribiendo…'); decir(r.texto,{fondo:r.modelo==='fondo'}); reaccion(r.tono);
  }catch(e){ clearTimeout(t2); if(w) w.remove(); errorChat(e.message||'No pude responder.'); }
  S.busy=false;
}

/* adjuntos: arrastrar, pegar o elegir */
function leer(f){ return new Promise(res=>{ const r=new FileReader(); r.onload=()=>res(String(r.result).split(',')[1]||''); r.onerror=()=>res(''); r.readAsDataURL(f); }); }
async function agregar(files){
  for(const f of [...files].slice(0,4)){
    if(f.size>5*1024*1024){ errorChat(`«${f.name}» pesa más de 5 MB.`); continue; }
    const ok=/^image\/(jpeg|png|gif|webp)$/.test(f.type)||f.type==='application/pdf';
    if(!ok){ errorChat(`Todavía no leo archivos «${(f.name.split('.').pop()||'').toUpperCase()}». Mándame una foto, una captura o un PDF.`); continue; }
    S.pend.push({ nombre:f.name, tipo:f.type, b64:await leer(f), url:f.type.startsWith('image/')?URL.createObjectURL(f):'' });
  }
  pintarPend();
}
function pintarPend(){ const box=S.el&&S.el.querySelector('.vbn-pend'); if(!box) return; box.innerHTML=S.pend.map((a,i)=>`<span>${esc(a.nombre)}<button data-q="${i}" aria-label="Quitar ${esc(a.nombre)}"><svg class="ic" viewBox="0 0 24 24"><path d="M7 7l10 10M17 7 7 17"/></svg></button></span>`).join(''); }

/* ───────── tareas: cajas ───────── */
/* Cada tarea o proyecto tiene su propio gráfico: se pide una vez a la función «vibrin» y se guarda en la
   tarea (p.icono = {svg, frase, titulo}), así lo ven igual Carlitos, los socios y la PM. */
function pend(id){ try{ return _pLista().find(p=>p && p.id===id)||null; }catch(e){ return null; } }
/* Lo que ya está escrito en la tarea (descripción, tareas del proyecto, links, quién la pidió), para que Vibrin no pregunte lo que ya se sabe */
function detalle(id){
  const p=pend(id); if(!p) return {};
  const txt=v=>String(v==null?'':v).trim();
  return { descripcion: txt(p.nota||p.descripcion)||null,
    pasos: p.tipo==='proyecto' ? (p.pasos||[]).map(x=>({texto:txt(x.texto||x.titulo),hecha:!!x.done})).filter(x=>x.texto) : [],
    links: (p.links||[]).map(l=>typeof l==='string'?l:txt((l&&(l.titulo||l.nombre))?(l.titulo||l.nombre)+': '+(l.url||''):(l&&l.url))).filter(Boolean),
    pidio: txt(p.creadoPorNombre)||null };
}
function iconoDe(t){
  const p=pend(t.id), ic=p&&p.icono&&p.icono.titulo===p.titulo ? p.icono : null;
  const loc=S.iconos[t.id+'|'+t.titulo]||null;
  const svg=(ic&&ic.svg)||(loc&&loc.svg)||''; if(!svg) return null;
  return { svg, frase:(ic&&ic.frase)||(loc&&loc.frase)||'' };
}
const pidiendo=new Set(); const avisarIc=[];
async function asegurarIconos(ids){
  const ps=[...new Set(ids)].map(pend).filter(p=>p && p.titulo && !pidiendo.has(p.id) && !(p.icono && p.icono.svg && p.icono.titulo===p.titulo)).slice(0,10);
  if(!ps.length) return;
  ps.forEach(p=>pidiendo.add(p.id));
  try{ const r=await api('iconos',{tareas:ps.map(p=>({id:p.id,titulo:p.titulo,diasTarde:0}))});
    (r.items||[]).forEach(x=>{ const p=ps.find(y=>y.id===x.id); if(p && x.svg){ p.icono={ svg:x.svg, frase:x.frase||'', titulo:p.titulo, at:new Date().toISOString() }; try{ _pGuardar(p); }catch(e){} } });
    pintarTareas(); if(document.getElementById('vbn-hoy')) rerender(); avisarIc.forEach(f=>{ try{ f(); }catch(e){} });
  }catch(e){ console.warn('[Vibrin] íconos:',e.message); }
  finally{ setTimeout(()=>ps.forEach(p=>pidiendo.delete(p.id)), 60000); }
}
function pedirIconos(lista){ asegurarIconos(lista.map(t=>t.id)); }
V.asegurarIconos=asegurarIconos;
V.alCambiarIconos=f=>{ if(!avisarIc.includes(f)) avisarIc.push(f); };
V.iconoSvg=p=>{ const ic=p&&iconoDe({id:p.id,titulo:p.titulo}); return ic?svgSeguro(ic.svg):ICO.task; };
function svgSeguro(s){ return s && /^<svg[\s\S]*<\/svg>$/i.test(s.trim()) && !/<(script|foreignObject|image|use|style|a)\b|\son\w+=|href=/i.test(s) ? s : ICO.task; }
function fraseDe(t){ const i=iconoDe(t); return (i&&i.frase) || (t.diasTarde ? `Llevas ${t.diasTarde} días con esta. Empieza por el primer pasito y ya mismo avanzas.` : 'Empieza por algo pequeñito. El primer paso es el que más cuesta.'); }
const ICO_PILA='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3 3 7.5 12 12l9-4.5L12 3Z"/><path d="m3 12 9 4.5 9-4.5"/><path d="m3 16.5 9 4.5 9-4.5"/></svg>';
const ICO_UNA='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="8.5"/><path d="m8.5 12 2.5 2.5 4.5-5"/></svg>';
function pintarTareas(){
  const box=S.el&&S.el.querySelector('.vbn-bento'); if(!box) return;
  const ts=tareas(); const atr=ts.filter(t=>t.diasTarde>0).length;
  const th=S.el.querySelector('.vbn-th span'); if(th){ th.textContent=atr?`${atr} ${atr===1?'tarea atrasada':'tareas atrasadas'}`:'Todo al día'; th.classList.toggle('ok',!atr); }
  if(!ts.length){ box.innerHTML='<div class="vbn-empty">No tienes tareas abiertas. Si te piden algo, anótalo en «Hoy».</div>'; return; }
  box.innerHTML=ts.map((t,i)=>{ const ic=iconoDe(t);
    const d = t.diasTarde ? `<span class="d"><b>${t.diasTarde}</b><span>${t.diasTarde===1?'día':'días'}<br>tarde</span></span>` : t.deHoy ? '<span class="d hoy"><b>Hoy</b></span>' : t.enDias!=null ? `<span class="d fut"><b>${t.enDias}</b><span>${t.enDias===1?'día':'días'}<br>para hacerla</span></span>` : '<span class="d fut"><span>Sin fecha</span></span>';
    const bars = t.prog.t ? `<span class="bars">${Array.from({length:Math.min(t.prog.t,8)},(_,k)=>`<i class="${k<t.prog.d?'on':''}"></i>`).join('')}</span>` : '';
    const proy=!!t.proyecto, n=t.prog.t||0;
    const tag = proy ? `<span class="tag pr">${ICO_PILA}Proyecto <em>· ${t.prog.d} de ${n} ${n===1?'tarea':'tareas'}</em></span>` : `<span class="tag">${ICO_UNA}Tarea</span>`;
    const cuerpo = proy ? `<span class="t">${esc(t.proyecto)}</span><span class="ah"><b>Ahora:</b> ${esc(t.titulo)}</span>` : `<span class="t">${esc(t.titulo)}</span>`;
    return `<div class="vbn-t${i===0?' big':''}${proy?' proy':''}" role="button" tabindex="0" data-id="${esc(t.id)}" aria-label="${proy?'Proyecto '+esc(t.proyecto)+', ahora: '+esc(t.titulo):'Tarea '+esc(t.titulo)}" style="animation-delay:${i*40}ms"><span class="art">${ic?svgSeguro(ic.svg):ICO.task}</span><span class="col">${tag}${cuerpo}${d}${bars}</span><span class="mot"><em>Vibrin dice</em>${esc(fraseDe(t))}</span></div>`; }).join('');
  pedirIconos(ts);
}
async function empezar(t, card){
  if(S.busy) return;
  if(card){ card.classList.remove('hit'); void card.offsetWidth; card.classList.add('hit');
    const comp=S.el.querySelector('.vbn-box'); if(comp && !reduce()){ const a=card.getBoundingClientRect(), b=comp.getBoundingClientRect();
      const f=document.createElement('div'); f.className='vbn-fly'; f.textContent=fraseDe(t); document.body.appendChild(f);
      const w=Math.min(300,a.width); f.style.width=w+'px'; f.style.left=(a.left+a.width/2-w/2)+'px'; f.style.top=(a.bottom-80)+'px';
      requestAnimationFrame(()=>requestAnimationFrame(()=>{ f.style.transform=`translate(${b.left+b.width/2-(a.left+a.width/2)}px,${b.top-a.bottom+60}px) scale(.6) rotate(-4deg)`; f.style.opacity='0'; }));
      await new Promise(r=>setTimeout(r,760)); f.remove(); } }
  const m={rol:'yo',texto:`Vamos con esta: **${t.titulo}**`,t:Date.now()}; S.hist.push(m); guardarHist(); pintar(m);
  decir(fraseDe(t));
  S.busy=true; estado('think','pensando…'); const w=esperar('Armando tu plan paso a paso');
  const t2=setTimeout(()=>{ estado('search','buscando…'); w.firstElementChild.textContent='Investigando cómo se hace bien'; },2000);
  try{
    const g=await api('guia',{tarea:Object.assign({titulo:t.titulo,proyecto:t.proyecto,diasTarde:t.diasTarde},detalle(t.id))});
    clearTimeout(t2); w.remove(); estado('talk','escribiendo…');
    if(g.mensaje) decir(g.mensaje,{fondo:true});
    const el=document.createElement('div'); el.className='vbn-m vb';
    el.innerHTML=`<div class="vbn-guide" data-id="${esc(t.id)}"><h4>${esc(t.titulo)}, paso a paso</h4><p class="s">Toca cada paso cuando lo termines. Uno a la vez.</p><ol>${(g.pasos||[]).map((p,i)=>`<li><span class="ck">${i+1}</span><span>${esc(p)}</span></li>`).join('')}</ol>${(g.encontre||[]).length?`<div class="find"><b>Lo que encontré</b><ul>${g.encontre.map(x=>`<li>${esc(x)}</li>`).join('')}</ul></div>`:''}${g.secreto?`<div class="sec"><b>El secreto Polen</b>${esc(g.secreto)}</div>`:''}<button class="done">Marcar la tarea como hecha</button></div>`+pav();
    const prev=S.msgs.lastElementChild; if(prev&&prev.classList.contains('vb')){ const p=prev.querySelector(':scope > .pav'); if(p) p.remove(); }
    S.msgs.appendChild(el); bajar(); estado('ok','en línea',900);
    S.hist.push({rol:'vibrin',texto:'Guía para «'+t.titulo+'»: '+(g.pasos||[]).map((p,i)=>(i+1)+'. '+p).join(' '),t:Date.now()}); guardarHist();
  }catch(e){ clearTimeout(t2); w.remove(); errorChat(e.message||'No pude armar la guía.'); }
  S.busy=false;
}

/* ───────── armado ───────── */
function construir(){
  css();
  const el=document.createElement('div'); el.className='vbn';
  el.innerHTML=`
  <section class="vbn-chat" aria-label="Chat con Vibrin">
    <header class="vbn-h"><div class="vbn-av"><div class="ring"></div><div class="pol"></div><div class="dots" aria-hidden="true"><i></i><i></i><i></i></div><div class="lens" aria-hidden="true"></div></div><div class="vbn-who"><b>Vibrin</b><span>en línea</span></div></header>
    <div class="vbn-msgs" aria-live="polite"></div>
    <div class="vbn-pend"></div>
    <div class="vbn-comp"><div class="vbn-box">
      <button class="b-clip" aria-label="Adjuntar foto o PDF">${ICO.clip.replace('<svg','<svg class="ic"')}</button>
      <textarea rows="1" placeholder="Escríbele a Vibrin, pega o suelta un archivo" aria-label="Mensaje para Vibrin"></textarea>
      <button class="b-mic" aria-label="Dictar con la voz" aria-pressed="false">${ICO.mic.replace('<svg','<svg class="ic"')}</button>
    </div><button class="vbn-send" aria-label="Enviar">${ICO.send.replace('<svg','<svg class="ic"')}</button><input type="file" multiple accept="image/*,application/pdf" hidden></div>
    <div class="vbn-drop"><div><b>Suéltalo aquí</b>Fotos, capturas o PDF</div></div>
  </section>
  <div class="vbn-split" role="separator" aria-orientation="vertical" aria-label="Agrandar el chat o las tareas" aria-valuemin="30" aria-valuemax="72" tabindex="0" title="Arrastra para agrandar el chat o las tareas"><i></i></div>
  <aside class="vbn-tasks" aria-label="${S.lab?'Tareas de Carlitos':'Tus tareas'}"><div class="vbn-th"><b>${S.lab?'Tareas de Carlitos':'Tus tareas'}</b><span></span></div>
    <div class="vbn-nag">Toca una caja o arrástrala al chat y Vibrin te arma el paso a paso.</div><div class="vbn-bento"></div></aside>`;
  S.el=el; S.msgs=el.querySelector('.vbn-msgs');
  // barra del medio: arrastrar (o flechas del teclado) reparte el ancho; doble clic vuelve a la mitad. Se recuerda.
  { const sp=el.querySelector('.vbn-split'), CL='vibrin-split', MIN=30, MAX=72;
    const poner=(v,guardar)=>{ v=Math.round(Math.min(MAX,Math.max(MIN,v))); el.style.setProperty('--split',v); sp.setAttribute('aria-valuenow',v); if(guardar) try{ localStorage.setItem(CL,v); }catch(e){} };
    let ini=50; try{ ini=+localStorage.getItem(CL)||50; }catch(e){} poner(ini);
    sp.addEventListener('pointerdown',e=>{ if(e.button>0) return; e.preventDefault(); sp.setPointerCapture(e.pointerId); sp.classList.add('on'); el.classList.add('arrastrando');
      const r=el.getBoundingClientRect(), pad=16, ancho=r.width-pad*2-22;
      const mover=ev=>poner((ev.clientX-r.left-pad-11)/ancho*100);
      const fin=()=>{ sp.classList.remove('on'); el.classList.remove('arrastrando'); sp.removeEventListener('pointermove',mover); poner(+el.style.getPropertyValue('--split'),true); };
      sp.addEventListener('pointermove',mover); sp.addEventListener('pointerup',fin,{once:true}); sp.addEventListener('pointercancel',fin,{once:true}); });
    sp.addEventListener('dblclick',()=>poner(50,true));
    sp.addEventListener('keydown',e=>{ const v=+el.style.getPropertyValue('--split')||50;
      if(e.key==='ArrowLeft'){ e.preventDefault(); poner(v-4,true); } else if(e.key==='ArrowRight'){ e.preventDefault(); poner(v+4,true); } else if(e.key==='Home'){ e.preventDefault(); poner(50,true); } }); }
  const ta=el.querySelector('textarea'), file=el.querySelector('input[type=file]'), chat=el.querySelector('.vbn-chat'), drop=el.querySelector('.vbn-drop');
  const grow=()=>{ ta.style.height='auto'; ta.style.height=Math.min(ta.scrollHeight,150)+'px'; };
  ta.addEventListener('input',()=>{ grow(); if(!S.busy) estado(ta.value?'listen':'idle',ta.value?'te está leyendo…':''); });
  ta.addEventListener('keydown',e=>{ if(e.key==='Enter'&&!e.shiftKey){ e.preventDefault(); const v=ta.value; ta.value=''; grow(); enviar(v); } });
  el.querySelector('.vbn-send').addEventListener('click',()=>{ const v=ta.value; ta.value=''; grow(); enviar(v); ta.focus(); });
  ta.addEventListener('paste',e=>{ const f=[...(e.clipboardData&&e.clipboardData.files||[])]; if(f.length){ e.preventDefault(); agregar(f); } });
  el.querySelector('.b-clip').addEventListener('click',()=>file.click());
  file.addEventListener('change',()=>{ agregar(file.files); file.value=''; });
  let dc=0; chat.addEventListener('dragenter',e=>{ if([...e.dataTransfer.types].includes('Files')){ dc++; drop.classList.add('on'); } });
  chat.addEventListener('dragleave',()=>{ if(--dc<=0){ dc=0; drop.classList.remove('on'); } });
  chat.addEventListener('dragover',e=>e.preventDefault());
  chat.addEventListener('drop',e=>{ e.preventDefault(); dc=0; drop.classList.remove('on'); if(e.dataTransfer.files.length) agregar(e.dataTransfer.files); });
  el.querySelector('.vbn-pend').addEventListener('click',e=>{ const b=e.target.closest('[data-q]'); if(b){ S.pend.splice(+b.dataset.q,1); pintarPend(); } });
  // dictado
  const mic=el.querySelector('.b-mic'); let rec=null;
  mic.addEventListener('click',()=>{ const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
    if(!SR){ errorChat('Este navegador no deja dictar. Usa Chrome o Safari.'); return; }
    if(rec){ rec.stop(); return; }
    rec=new SR(); rec.lang='es-EC'; rec.interimResults=true; rec.continuous=true; const base=ta.value?ta.value.replace(/\s*$/,' '):'';
    rec.onresult=ev=>{ let t=''; for(let i=0;i<ev.results.length;i++) t+=ev.results[i][0].transcript; ta.value=base+t; grow(); };
    rec.onend=()=>{ rec=null; mic.classList.remove('on'); mic.setAttribute('aria-pressed','false'); estado('idle'); };
    rec.onerror=ev=>{ if(ev.error==='not-allowed') errorChat('Permite el micrófono para dictar.'); };
    rec.start(); mic.classList.add('on'); mic.setAttribute('aria-pressed','true'); estado('listen','te está escuchando…'); });
  // tareas
  const abrirT=c=>{ const t=tareas().find(x=>x.id===c.dataset.id); if(t) empezar(t,c); };
  let arrastro=false;
  el.querySelector('.vbn-bento').addEventListener('click',e=>{ if(arrastro){ arrastro=false; return; } const c=e.target.closest('.vbn-t'); if(c) abrirT(c); });
  // arrastrar una tarea al chat (mouse: al moverla; dedo: mantener presionado un momento)
  const dropB=drop.querySelector('b'), dropT=drop.querySelector('b').nextSibling;
  el.querySelector('.vbn-bento').addEventListener('pointerdown',e=>{
    const c=e.target.closest('.vbn-t'); if(!c || e.button>0 || S.busy) return;
    const x0=e.clientX, y0=e.clientY, toque=e.pointerType!=='mouse'; let g=null, listo=!toque, dx=0, dy=0, sobre=false;
    const hold=toque?setTimeout(()=>{ listo=true; try{ navigator.vibrate&&navigator.vibrate(15); }catch(_){} empezarG(x0,y0); },320):0;
    function empezarG(x,y){ if(g) return; const r=c.getBoundingClientRect(); dx=x-r.left; dy=y-r.top;
      g=c.cloneNode(true); g.classList.add('vbn-drag'); g.style.width=r.width+'px'; g.style.left=r.left+'px'; g.style.top=r.top+'px'; document.body.appendChild(g);
      requestAnimationFrame(()=>g.style.transform='rotate(-3deg) scale(1.04)'); c.classList.add('cogida');
      dropB.textContent='Suéltala aquí'; dropT.textContent='Vibrin te guía paso a paso'; drop.classList.add('tarea'); }
    function mover(ev){
      if(!g){ if(!listo){ if(Math.hypot(ev.clientX-x0,ev.clientY-y0)>10) fin(); return; } if(Math.hypot(ev.clientX-x0,ev.clientY-y0)<8) return; empezarG(x0,y0); }
      ev.preventDefault(); g.style.left=(ev.clientX-dx)+'px'; g.style.top=(ev.clientY-dy)+'px';
      const b=chat.getBoundingClientRect(); sobre=ev.clientX>b.left&&ev.clientX<b.right&&ev.clientY>b.top&&ev.clientY<b.bottom; drop.classList.toggle('on',sobre);
      g.style.transform=sobre?'rotate(0deg) scale(.9)':'rotate(-3deg) scale(1.04)'; }
    function fin(){ clearTimeout(hold); removeEventListener('pointermove',mover); removeEventListener('pointerup',soltar); removeEventListener('pointercancel',fin);
      drop.classList.remove('on','tarea'); setTimeout(()=>{ dropB.textContent='Suéltalo aquí'; dropT.textContent='Fotos, capturas o PDF'; },200); }
    function soltar(){ fin(); if(!g) return; arrastro=true; setTimeout(()=>arrastro=false,50); c.classList.remove('cogida');
      if(sobre){ g.style.transform='scale(.4)'; g.style.opacity='0'; setTimeout(()=>g.remove(),220); const t=tareas().find(x=>x.id===c.dataset.id); if(t) empezar(t,null); }
      else { const r=c.getBoundingClientRect(); g.style.transition='left .3s var(--in),top .3s var(--in),transform .3s'; g.style.left=r.left+'px'; g.style.top=r.top+'px'; g.style.transform='none'; setTimeout(()=>g.remove(),320); } }
    addEventListener('pointermove',mover,{passive:false}); addEventListener('pointerup',soltar); addEventListener('pointercancel',fin);
  });
  el.querySelector('.vbn-bento').addEventListener('contextmenu',e=>{ if(e.target.closest('.vbn-t')) e.preventDefault(); });
  el.querySelector('.vbn-bento').addEventListener('keydown',e=>{ const c=e.target.closest('.vbn-t'); if(c && (e.key==='Enter'||e.key===' ')){ e.preventDefault(); abrirT(c); } });
  // guía: marcar pasos
  S.msgs.addEventListener('click',e=>{
    const cp=e.target.closest('.vbn-cp');
    if(cp){ const tx=cp.parentNode.querySelector('.tx').innerText; (navigator.clipboard?navigator.clipboard.writeText(tx):Promise.reject()).catch(()=>{ const a=document.createElement('textarea'); a.value=tx; document.body.appendChild(a); a.select(); try{ document.execCommand('copy'); }catch(_){} a.remove(); });
      cp.textContent='Copiado. Revísalo antes de enviarlo'; cp.classList.add('ok'); setTimeout(()=>{ cp.textContent='Copiar'; cp.classList.remove('ok'); },2600); return; }
    const done=e.target.closest('.vbn-guide .done');
    if(done){ const id=done.closest('.vbn-guide').dataset.id; if(!S.lab){ try{ _pToggle(id); }catch(err){} } done.disabled=true; done.textContent=S.lab?'Hecho (prueba: no se marcó)':'Hecho'; decir('¡Eso, Carlitos! Tarea lista. Ahora avísale a quien te la pidió, con una foto o un mensaje corto.'); reaccion('bien'); if(!S.lab) setTimeout(pintarTareas,400); return; }
    const li=e.target.closest('.vbn-guide li'); if(!li) return; li.classList.toggle('ok');
    const n=[...li.parentNode.children].indexOf(li)+1; li.querySelector('.ck').innerHTML=li.classList.contains('ok')?'<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="m5 12.5 4.5 4.5L19 7.5"/></svg>':n;
    const g=li.closest('.vbn-guide'); const all=[...g.querySelectorAll('li')].every(x=>x.classList.contains('ok'));
    g.classList.toggle('all',all); if(all && !g.dataset.c){ g.dataset.c=1; reaccion('bien'); } });
  // mejorar con IA al marcar texto
  if(!S.tool){
  const tool=S.tool=document.createElement('div'); tool.className='vbn-tool'; tool.setAttribute('role','toolbar'); tool.innerHTML='<button class="ai" data-a="m">Mejorar con IA</button><button data-a="f">Explícamelo fácil</button><button data-a="c">Copiar</button>'; document.body.appendChild(tool);
  let selT=''; const place=()=>{ const s=getSelection(); const t=s&&s.toString().trim(); if(!t||t.length<3||!s.rangeCount||!S.msgs||!S.msgs.contains(s.anchorNode)){ tool.classList.remove('on'); return; }
    selT=t; const r=s.getRangeAt(0).getBoundingClientRect(); const w=tool.offsetWidth||320; tool.style.left=Math.max(8,Math.min(innerWidth-w-8,r.left+r.width/2-w/2))+'px'; tool.style.top=Math.max(8,r.top-50)+'px'; tool.classList.add('on'); };
  document.addEventListener('mouseup',()=>setTimeout(place,10)); document.addEventListener('touchend',()=>setTimeout(place,350)); document.addEventListener('selectionchange',()=>{ if(!getSelection().toString()) tool.classList.remove('on'); });
  tool.addEventListener('mousedown',e=>e.preventDefault());
  tool.addEventListener('click',async e=>{ const b=e.target.closest('button'); if(!b) return; tool.classList.remove('on');
    if(b.dataset.a==='c'){ try{ await navigator.clipboard.writeText(selT); }catch(err){} return; }
    enviar((b.dataset.a==='m'?'Mejora este texto y dime qué cambiaste y por qué: ':'Explícame fácil, con un ejemplo, esto: ')+'«'+selT.slice(0,1500)+'»'); });
  }
  // historial y Polito
  S.hist=ls.get(claveHist(),[]);
  if(S.hist.length) S.hist.forEach(pintar);
  else decir('Qué fue, Carlitos. Soy Vibrin. Antes de mostrarle algo a Sebas, pásalo por aquí: lo revisamos juntos y llegas seguro. Escríbeme, pega un link o suelta un archivo. O toca una de tus tareas y arrancamos.');
  conPolito(()=>{ const host=el.querySelector('.vbn-av .pol'); S.pol=Polito.mount(host,{modo:'liviano'}); S.pol.mostrar('contento');
    setTimeout(()=>{ try{ S.foto=S.pol.foto(); S.msgs.querySelectorAll('.pav').forEach(p=>p.innerHTML=`<img alt="" src="${S.foto}">`); }catch(e){} },900); });
  pintarTareas();
}
/* barra de vida: vive en vibrin-vida.js y se descarga la primera vez */
let cargaVida=null;
V.cargarVida=function(){
  if(window.VibrinVida) return Promise.resolve();
  if(!cargaVida) cargaVida=new Promise((ok,no)=>{ const s=document.createElement('script'); s.id='vibrin-vida'; s.src='vibrin-vida.js?v=1.3.0';
    s.onload=ok; s.onerror=()=>{ cargaVida=null; s.remove(); no(new Error('No cargó vibrin-vida.js')); }; document.head.appendChild(s); });
  return cargaVida;
};
function montarVida(root){
  let host=root.querySelector(':scope > .vbn-vida'); if(!host){ host=document.createElement('div'); host.className='vbn-vida'; host.style.cssText='padding:16px 16px 0'; root.insertBefore(host, root.firstChild); }
  const dueno=S.lab?S.dueno:yoId(); if(!dueno) return;
  V.cargarVida().then(()=>VibrinVida.montar(host, dueno, { nombre:'Carlitos', avisos:!S.lab, registro:false })).catch(e=>console.warn('[Vibrin]', e.message));
}
function desarmar(){
  try{ S.pol && S.pol.destroy && S.pol.destroy(); }catch(e){}
  if(S.el) S.el.remove(); S.el=null; S.msgs=null; S.pol=null; S.hist=[]; S.pend=[]; S.busy=false;
}
function montar(root, opts){
  if(!root || root.dataset.vbn) return; root.dataset.vbn='1';
  const lab=!!(opts&&opts.lab), dueno=(opts&&opts.dueno)||'';
  if(S.el && (S.lab!==lab || S.dueno!==dueno)) desarmar();
  S.lab=lab; S.dueno=dueno;
  if(!S.el) construir();
  root.appendChild(S.el); montarVida(root); pintarTareas(); bajar();
  try{ if('Notification' in window && Notification.permission==='default') Notification.requestPermission(); }catch(e){}
}
V.montar=montar;
V.labReiniciar=()=>{ if(!S.lab||!S.el) return; ls.set(claveHist(),[]); const root=S.el.parentNode; desarmar(); if(root){ delete root.dataset.vbn; montar(root,{lab:true,dueno:S.dueno}); } }; V.empezar=id=>{ const t=tareas().find(x=>x.id===id); if(t) empezar(t,null); };

/* ───────── pestaña Hoy ───────── */
const H = { modo: ls.get('vibrin-hoy-modo','a'), cur:'', open:'' };
function tareasHoy(){
  let lista=[]; try{ lista=_pDe(yoId()).filter(p=>!p.done && !p.esPlantilla); }catch(e){ return []; }
  const h=hoy(), lim=(()=>{ try{ return _pAdd(h,7); }catch(e){ return h; } })();
  return lista.map(p=>{ const f=_pFecha(p)||''; const proy=p.tipo==='proyecto'; const s=proy?_pSiguientePaso(p):null;
    const titulo = proy ? ((s&&(s.texto||s.titulo))||p.titulo) : p.titulo;
    const grupo = !f ? 'later' : f<h ? 'late' : f===h ? 'today' : f<=lim ? 'week' : 'later';
    return { id:p.id, titulo, proyecto: proy?p.titulo:'', fecha:f, grupo, diasTarde: f&&f<h?dias(f,h):0, enDias: f&&f>h?dias(h,f):null,
      pasos: proy ? (p.pasos||[]).map(x=>({id:x.id,texto:x.texto||x.titulo||'',done:!!x.done})) : [] };
  }).filter(t=>t.titulo).sort((a,b)=>({late:0,today:1,week:2,later:3}[a.grupo]-{late:0,today:1,week:2,later:3}[b.grupo]) || (a.fecha||'9999').localeCompare(b.fecha||'9999'));
}
const DIAS=['domingo','lunes','martes','miércoles','jueves','viernes','sábado'];
function pillH(t){
  if(t.grupo==='late') return `<span class="vh-pill late">${t.diasTarde} ${t.diasTarde===1?'día':'días'} tarde</span>`;
  if(t.grupo==='today') return '<span class="vh-pill today">Hoy</span>';
  if(!t.fecha) return '<span class="vh-pill later">Sin fecha</span>';
  if(t.enDias===1) return '<span class="vh-pill week">Mañana</span>';
  if(t.grupo==='week'){ const d=new Date(t.fecha+'T12:00:00'); return `<span class="vh-pill week">${DIAS[d.getDay()][0].toUpperCase()+DIAS[d.getDay()].slice(1)}</span>`; }
  return `<span class="vh-pill later">En ${t.enDias} días</span>`;
}
function artH(t){ const ic=iconoDe(t); return `<span class="vh-art">${ic?svgSeguro(ic.svg):ICO.task}</span>`; }
function pasosH(t){
  if(!t.pasos.length) return '';
  const nx=t.pasos.findIndex(x=>!x.done);
  return `<ul class="vh-steps">${t.pasos.map((x,i)=>`<li class="${x.done?'ok':''}${i===nx?' nx':''}" onclick="Vibrin.hoyPaso('${esc(t.id)}','${esc(x.id)}')"><span class="vh-ck">${x.done?'<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="m5 12.5 4.5 4.5L19 7.5"/></svg>':''}</span><span>${esc(x.texto)}</span></li>`).join('')}</ul>`;
}
function accionesH(t){ return `<div class="vh-acts"><button class="vh-vib" onclick="Vibrin.hoyConVibrin('${esc(t.id)}')">Hazla con Vibrin</button><button class="vh-ok" onclick="Vibrin.hoyHecha('${esc(t.id)}')">${t.pasos.length?'Hice este paso':'Ya la hice'}</button></div>`; }
function anillo(t){ const n=t.pasos.length; if(!n) return ''; const d=t.pasos.filter(x=>x.done).length, c=2*Math.PI*12;
  return `<svg class="vh-ring" viewBox="0 0 30 30" aria-label="${d} de ${n} pasos"><circle cx="15" cy="15" r="12" stroke="#E7E8F2"/><circle cx="15" cy="15" r="12" stroke="#22A06B" stroke-linecap="round" stroke-dasharray="${c}" stroke-dashoffset="${c*(1-d/n)}" transform="rotate(-90 15 15)"/></svg>`; }
V.hoyHTML=function(){
  css();
  const ts=tareasHoy(); pedirIconos(ts);
  let hechas=0; try{ const h=hoy(); hechas=_pDe(yoId()).filter(p=>p.done&&p.doneAt&&fmtLocalDate(new Date(p.doneAt))===h).length; }catch(e){}
  const urg=ts.filter(t=>t.grupo==='late'||t.grupo==='today').length;
  let h=`<div class="vh" id="vbn-hoy"><div class="vh-top"><h3>${H.modo==='a'?'Ahora te toca esto':'Tu día'}</h3><span class="sum">${urg?`${urg} para hoy`:'Nada urgente'}${hechas?` · ${hechas} ${hechas===1?'lista':'listas'} hoy`:''}</span>
    <div class="vh-seg" role="group" aria-label="Forma de ver"><button class="${H.modo==='a'?'on':''}" aria-pressed="${H.modo==='a'}" onclick="Vibrin.hoyModo('a')">Una a la vez</button><button class="${H.modo==='b'?'on':''}" aria-pressed="${H.modo==='b'}" onclick="Vibrin.hoyModo('b')">Lista</button></div></div>`;
  if(!ts.length) h+='<div class="vh-empty">No tienes nada pendiente. Si te piden algo, anótalo aquí abajo.</div>';
  else if(H.modo==='a'){
    const t=ts.find(x=>x.id===H.cur)||ts[0]; const rest=ts.filter(x=>x!==t).slice(0,14);
    h+=`<article class="vh-hero">${artH(t)}<div><span class="vh-proj">${esc(t.proyecto||'Tarea suelta')}</span><h4>${esc(t.titulo)}</h4>${pillH(t)}<div style="margin-top:10px">${pasosH(t)}</div>${accionesH(t)}</div></article>`;
    if(rest.length) h+=`<div class="vh-after"><h5>Después</h5><div class="vh-row">${rest.map((x,i)=>`<button class="vh-mini" style="animation-delay:${i*35}ms" onclick="Vibrin.hoyVer('${esc(x.id)}')">${artH(x)}<b>${esc(x.titulo)}</b>${pillH(x)}</button>`).join('')}</div></div>`;
  } else {
    const G=[['late','Atrasadas','#C8323C'],['today','Hoy','#C2600C'],['week','Esta semana','#6B7280'],['later','Más adelante','#A0ABBE']];
    h+=G.map(([k,n,c])=>{ const l=ts.filter(t=>t.grupo===k); if(!l.length) return '';
      return `<div class="vh-g"><h5><i style="background:${c}"></i>${n}<span>· ${l.length}</span></h5>${l.map((t,i)=>{ const op=H.open===t.id;
        return `<div class="vh-card${op?' open':''}" style="animation-delay:${i*30}ms"><button aria-expanded="${op}" onclick="Vibrin.hoyVer('${esc(t.id)}')">${artH(t)}<span class="tt"><b>${esc(t.titulo)}</b>${t.proyecto?`<span class="vh-proj">${esc(t.proyecto)}</span>`:''}</span>${anillo(t)}${pillH(t)}<svg class="vh-chev" viewBox="0 0 24 24"><path d="m6 9 6 6 6-6"/></svg></button>${op?`<div class="in">${pasosH(t)}${accionesH(t)}</div>`:''}</div>`; }).join('')}</div>`; }).join('');
  }
  h+=`<div class="vh-add"><input id="p-captura" placeholder="Escribe algo que tengas que hacer…" aria-label="Nueva tarea" onkeydown="if(event.key==='Enter'){event.preventDefault();_pCapturar();}"><button onclick="_pCapturar()">Agregar</button></div>
    <div style="font-size:12px;color:#6B7280;margin:6px 0 0 4px">Si terminas con «hoy», «mañana» o «viernes», ya queda con fecha.</div></div>`;
  return h;
};
const rerender=()=>{ try{ renderMiTrabajo(); }catch(e){} };
V.hoyModo=m=>{ H.modo=m==='b'?'b':'a'; ls.set('vibrin-hoy-modo',H.modo); rerender(); };
V.hoyVer=id=>{ if(H.modo==='a'){ H.cur=id; } else { H.open = H.open===id ? '' : id; } rerender(); };
V.hoyPaso=(pid,sid)=>{ try{ _pPasoToggleInline(pid,sid); }catch(e){ rerender(); } };
V.hoyHecha=id=>{ try{ _pToggle(id); }catch(e){} };
V.hoyConVibrin=id=>{ try{ setMiTrabajoVista('p_vibrin'); }catch(e){} setTimeout(()=>V.empezar(id),500); };

/* ───────── aviso grande ───────── */
function puedeAviso(){
  try{ if(!_esGeneral() || _tieneRol('admin')) return false; }catch(e){ return false; }
  return !SIL.datos[yoId()];
}
let tp=null;
function aviso(){
  const us=urgentes(); if(!us.length || document.querySelector('.vbn-take')) return;
  ls.set('vibrin-aviso-'+yoId(), Date.now());
  css();
  const lista=us.slice(0,4);
  const ov=document.createElement('div'); ov.className='vbn-take'; ov.setAttribute('role','dialog'); ov.setAttribute('aria-modal','true'); ov.setAttribute('aria-labelledby','vbnTT');
  ov.innerHTML=`<div class="box"><div class="tav"><div class="ring"></div><div class="pol"></div></div><div>
    <h3 id="vbnTT">Carlitos, hoy te toca esto</h3><p class="lead">${us.length===1?'Tienes 1 tarea pendiente.':'Tienes '+us.length+' tareas pendientes.'} Empieza por la primera.</p>
    ${lista.map((t,i)=>{ const ic=iconoDe(t); return `<div class="ti" style="animation-delay:${i*70}ms"><span class="l">${'ABCD'[i]}</span><span class="a">${ic?svgSeguro(ic.svg):ICO.task}</span><span class="tt">${esc(t.titulo)}</span><span class="dd">${t.diasTarde?`<b>${t.diasTarde}</b><span>días tarde</span>`:'<b>Hoy</b>'}</span></div>`; }).join('')}
    <div class="go"><button class="pri">Empiezo con la A</button><button class="sec">Ya las vi</button></div>
    <p class="note">Este aviso vuelve cada 1 h 30 min mientras tengas tareas pendientes.</p></div></div>`;
  document.body.appendChild(ov); requestAnimationFrame(()=>ov.classList.add('on'));
  conPolito(()=>{ tp=Polito.mount(ov.querySelector('.tav .pol'),{modo:'liviano'}); tp.mostrar(us.some(t=>t.diasTarde>3)?'ansioso':'alegre'); });
  const cerrar=()=>{ ov.classList.remove('on'); setTimeout(()=>{ try{ tp&&tp.destroy(); }catch(e){} tp=null; ov.remove(); },300); };
  ov.querySelector('.pri').addEventListener('click',()=>{ cerrar(); try{ goTo('dashboard'); }catch(e){} try{ setMiTrabajoVista('p_vibrin'); }catch(e){} setTimeout(()=>V.empezar(lista[0].id),600); });
  ov.querySelector('.sec').addEventListener('click',cerrar);
  ov.addEventListener('keydown',e=>{ if(e.key==='Escape') cerrar(); });
  ov.querySelector('.pri').focus();
  try{ if(document.hidden && 'Notification' in window && Notification.permission==='granted') new Notification('Vibrin · tienes tareas pendientes',{ body: lista.map((t,i)=>'ABCD'[i]+'. '+t.titulo).join('\n') }); }catch(e){}
}
async function revisarAviso(){ try{ if(_esGeneral()) await cargarSilencio(); }catch(e){} if(!puedeAviso()) return; const last=ls.get('vibrin-aviso-'+yoId(),0); if(Date.now()-last>=CADA_MS) aviso(); }
V.aviso=aviso;

/* ───────── asignar tareas (admins y PM, desde Interno › Vibrin) ───────── */
function esJefe(){ try{ return _pEsJefe(); }catch(e){ return false; } }
function generales(){ try{ return (appData.members||[]).filter(m=>m && m.active!==false && _rolesDe(m).includes('general')); }catch(e){ return []; } }
const SIL={ datos:{}, at:0 };
async function cargarSilencio(forzar){
  if(!forzar && Date.now()-SIL.at<10*60*1000) return SIL.datos;
  try{ const { data } = await SBA().from('polen_vibrin').select('member_id,silenciado'); SIL.datos={}; (data||[]).forEach(x=>SIL.datos[x.member_id]=!!x.silenciado); SIL.at=Date.now(); }catch(e){}
  return SIL.datos;
}
async function guardarSilencio(id,sil){
  const yo=_pYo(); const { error } = await SBA().from('polen_vibrin').upsert({ member_id:id, silenciado:sil, updated_at:new Date().toISOString(), updated_by:yo.id });
  if(error) throw new Error(error.message); SIL.datos[id]=sil; }
function fechas(){ const out=[]; const h=hoy(); const DS=['dom','lun','mar','mié','jue','vie','sáb'], MS=['ene','feb','mar','abr','may','jun','jul','ago','sep','oct','nov','dic'];
  for(let i=0;i<45;i++){ const f=_pAdd(h,i); const d=new Date(f+'T12:00:00'); out.push({ v:f, t: i===0?'Hoy':i===1?'Mañana':`${DS[d.getDay()]} ${d.getDate()} ${MS[d.getMonth()]}` }); }
  out.push({ v:'', t:'Sin fecha' }); return out; }
function horas(){ const out=[{v:'',t:'Sin hora'}]; for(let h=8;h<=19;h++) for(const m of ['00','30']) out.push({ v:String(h).padStart(2,'0')+':'+m, t:(h>12?h-12:h)+':'+m+(h<12?' am':' pm') }); return out; }
function rueda(el, items, ini, onSel){
  el.innerHTML='<div class="pad"></div>'+items.map((x,i)=>`<div data-i="${i}" role="option">${esc(x.t)}</div>`).join('')+'<div class="pad"></div>';
  let sel=Math.max(0,items.findIndex(x=>x.v===ini)); const pintar=()=>{ el.querySelectorAll('[data-i]').forEach(d=>d.classList.toggle('sel',+d.dataset.i===sel)); onSel(items[sel]); };
  const ir=(i,suave)=>{ sel=Math.max(0,Math.min(items.length-1,i)); el.scrollTo({top:sel*44,behavior:suave&&!reduce()?'smooth':'auto'}); pintar(); };
  let t; el.addEventListener('scroll',()=>{ clearTimeout(t); t=setTimeout(()=>{ const i=Math.round(el.scrollTop/44); if(i!==sel){ sel=Math.max(0,Math.min(items.length-1,i)); pintar(); } },80); });
  el.addEventListener('click',e=>{ const d=e.target.closest('[data-i]'); if(d) ir(+d.dataset.i,true); });
  el.tabIndex=0; el.addEventListener('keydown',e=>{ if(e.key==='ArrowDown'){ e.preventDefault(); ir(sel+1,true); } if(e.key==='ArrowUp'){ e.preventDefault(); ir(sel-1,true); } });
  requestAnimationFrame(()=>ir(sel,false));
}
async function asignar(){
  css(); const gs=generales(); if(!gs.length){ try{ showStatus('No hay asistente general en el equipo'); }catch(e){} return; }
  let para=gs[0].id, tipo='tarea', pasos=[], fecha=hoy(), hora='';
  const FS=fechas(); const fTxt=v=>{ const x=FS.find(y=>y.v===v); return x?x.t:'Sin fecha'; };
  const ov=document.createElement('div'); ov.className='vba'; ov.setAttribute('role','dialog'); ov.setAttribute('aria-modal','true'); ov.setAttribute('aria-labelledby','vbaT');
  const nom=id=>{ const m=gs.find(x=>x.id===id); return m?(m.apodo||m.nombre):''; };
  ov.innerHTML=`<div class="box"><h3 id="vbaT">Vibrin</h3><p class="sub">Asígnale trabajo. Vibrin se lo recuerda y lo guía hasta que lo termine.</p>
    ${gs.length>1?`<label class="t">¿Para quién?</label><div class="who">${gs.map(m=>`<button data-p="${esc(m.id)}" class="${m.id===para?'on':''}">${esc(m.apodo||m.nombre)}</button>`).join('')}</div>`:''}
    <div class="tipo"><div class="pl-seg" data-pill="vba-tipo" role="tablist" aria-label="Tipo"><span class="pl-ball" aria-hidden="true"></span><button role="tab" data-k="tarea" class="on" aria-selected="true">Tarea</button><button role="tab" data-k="proyecto" aria-selected="false">Proyecto</button></div>
      <p class="hint" id="vbaHint">Una sola cosa por hacer, con su fecha.</p></div>
    <label class="t" for="vbaQ" id="vbaQL">¿Qué tiene que hacer?</label><textarea id="vbaQ" rows="2" placeholder="Ej: Cotizar 3 opciones de sillas ergonómicas para la oficina"></textarea>
    <div id="vbaProy" hidden>
      <label class="t" for="vbaP">Tareas del proyecto</label>
      <p class="hint">Escribe cada tarea, elige su fecha abajo y toca «Agregar». Se hacen en este orden.</p>
      <div class="add"><input id="vbaP" type="text" placeholder="Ej: Cotizar canaleta y clips"><button class="sec" id="vbaAdd" type="button">Agregar</button></div>
      <ol class="lst" id="vbaC"></ol>
    </div>
    <label class="t" id="vbaFL">¿Para cuándo?</label><div class="wheels" id="vbaW"><div class="wh" id="vbaF" role="listbox" aria-label="Día"></div><div class="wh" id="vbaH" role="listbox" aria-label="Hora"></div></div>
    <div class="sw"><div class="tx"><b>Avisos grandes para <span id="vbaN">${esc(nom(para))}</span></b>Cada 1 h 30 min mientras tenga tareas pendientes.</div><button class="tog" id="vbaS" role="switch" aria-checked="true" aria-label="Avisos grandes"></button></div>
    <div class="err" id="vbaE"></div>
    <div class="go"><button class="sec" id="vbaX">Cancelar</button><button class="pri" id="vbaOk">Asignar</button></div></div>`;
  document.body.appendChild(ov); requestAnimationFrame(()=>{ ov.classList.add('on'); try{ _pillAnimar(ov); }catch(e){} });
  const $o=s=>ov.querySelector(s);
  const cerrar=()=>{ ov.classList.remove('on'); setTimeout(()=>ov.remove(),300); };
  $o('#vbaX').onclick=cerrar; ov.addEventListener('click',e=>{ if(e.target===ov) cerrar(); }); ov.addEventListener('keydown',e=>{ if(e.key==='Escape') cerrar(); });
  rueda($o('#vbaF'),FS,fecha,x=>fecha=x.v); rueda($o('#vbaH'),horas(),hora,x=>hora=x.v);
  const lista=()=>{ $o('#vbaC').innerHTML=pasos.map((p,i)=>`<li><span class="n">${i+1}</span><span class="tx">${esc(p.texto)}</span><span class="f">${esc(fTxt(p.fecha))}</span><button type="button" data-x="${i}" aria-label="Quitar tarea">×</button></li>`).join(''); };
  const agregarPaso=()=>{ const i=$o('#vbaP'), v=i.value.trim(); if(!v) return false; pasos.push({texto:v,fecha}); i.value=''; lista(); $o('#vbaE').textContent=''; i.focus(); return true; };
  $o('#vbaAdd').onclick=agregarPaso;
  $o('#vbaP').addEventListener('keydown',e=>{ if(e.key==='Enter'){ e.preventDefault(); agregarPaso(); } });
  $o('#vbaC').addEventListener('click',e=>{ const b=e.target.closest('[data-x]'); if(b){ pasos.splice(+b.dataset.x,1); lista(); } });
  const ponerTipo=k=>{ tipo=k; const pr=k==='proyecto';
    ov.querySelectorAll('[data-k]').forEach(b=>{ const on=b.dataset.k===k; b.classList.toggle('on',on); b.setAttribute('aria-selected',String(on)); });
    try{ _pillAnimar(ov); }catch(e){}
    $o('#vbaProy').hidden=!pr; $o('#vbaH').hidden=pr; $o('#vbaW').classList.toggle('uno',pr);
    $o('#vbaHint').textContent=pr?'Algo grande con varias tareas adentro. Cada tarea tiene su propia fecha.':'Una sola cosa por hacer, con su fecha.';
    $o('#vbaQL').textContent=pr?'¿Cómo se llama el proyecto?':'¿Qué tiene que hacer?';
    $o('#vbaQ').placeholder=pr?'Ej: Arreglar los cables del espacio de trabajo':'Ej: Cotizar 3 opciones de sillas ergonómicas para la oficina';
    $o('#vbaFL').textContent=pr?'Fecha de la tarea que vas a agregar':'¿Para cuándo?'; $o('#vbaE').textContent=''; };
  ov.querySelectorAll('[data-k]').forEach(b=>b.onclick=()=>ponerTipo(b.dataset.k));
  const sw=$o('#vbaS'); const pintarSw=()=>{ cargarSilencio(true).then(d=>sw.setAttribute('aria-checked',String(!d[para]))); };
  pintarSw();
  sw.onclick=async()=>{ const on=sw.getAttribute('aria-checked')==='true'; sw.setAttribute('aria-checked',String(!on));
    try{ await guardarSilencio(para,on); $o('#vbaE').textContent=''; }catch(err){ sw.setAttribute('aria-checked',String(on)); $o('#vbaE').textContent='No pude cambiar los avisos: '+err.message; } };
  ov.querySelectorAll('[data-p]').forEach(b=>b.onclick=()=>{ para=b.dataset.p; ov.querySelectorAll('[data-p]').forEach(x=>x.classList.toggle('on',x===b)); $o('#vbaN').textContent=nom(para); pintarSw(); });
  $o('#vbaOk').onclick=()=>{
    const titulo=$o('#vbaQ').value.trim(); const pr=tipo==='proyecto';
    if(!titulo){ $o('#vbaE').textContent=pr?'Ponle nombre al proyecto.':'Escribe qué tiene que hacer.'; $o('#vbaQ').focus(); return; }
    if(pr){ agregarPaso(); if(!pasos.length){ $o('#vbaE').textContent='Un proyecto necesita al menos una tarea adentro.'; $o('#vbaP').focus(); return; } }
    const yo=_pYo();
    const fin=pr ? pasos.map(x=>x.fecha).filter(Boolean).sort().pop()||'' : fecha;
    const p={ id:_pUid(), titulo, tipo:pr?'proyecto':'simple', ownerId:para, creadoPor:yo.id, creadoPorNombre:yo.nombre, createdAt:new Date().toISOString(), deadline:fin,
      pasos: pr ? pasos.map(x=>({id:_pUid(),texto:x.texto,done:false,deadline:x.fecha||''})) : [], falta:[], links:[], nota:'', done:false, origen:'vibrin' };
    if(!pr && hora) p.hora=hora;
    try{ _pLista().unshift(p); _pGuardar(p); }catch(err){ $o('#vbaE').textContent='No pude guardar: '+err.message; return; }
    ov.querySelector('.box').innerHTML=`<div class="okv"><span class="art" id="vbaArt">${ICO.task}</span><b>Listo</b>${esc(nom(para))} ya tiene ${pr?'el proyecto, con '+p.pasos.length+(p.pasos.length===1?' tarea':' tareas'):'la tarea'}. Vibrin se lo recuerda.<small id="vbaArtT">Vibrin está dibujando su gráfico…</small></div><div class="go"><button class="sec" id="vbaOtra">Asignar otra</button><button class="pri" id="vbaFin">Cerrar</button></div>`;
    $o('#vbaFin').onclick=cerrar; $o('#vbaOtra').onclick=()=>{ cerrar(); setTimeout(asignar,320); };
    try{ renderMiTrabajo(); }catch(e){}
    asegurarIconos([p.id]).then(()=>{ const a=$o('#vbaArt'), t=$o('#vbaArtT'); if(a && p.icono) a.innerHTML=svgSeguro(p.icono.svg); if(t) t.textContent=p.icono?'Este es su gráfico.':''; });
  };
  setTimeout(()=>$o('#vbaQ').focus(),60);
}
V.asignar=asignar; V.generales=generales;
/* v1.5: ya no hay píldora flotante. Socios y PM asignan desde Interno › Vibrin (vibrin-panel.js). */

/* arranque: montar al aparecer #vibrin-root y revisar el aviso cada minuto */
function arrancar(){
  new MutationObserver(()=>{ const r=document.getElementById('vibrin-root'); if(r && !r.dataset.vbn) montar(r); }).observe(document.body,{childList:true,subtree:true});
  const r=document.getElementById('vibrin-root'); if(r) montar(r);
  setTimeout(revisarAviso,20000); setInterval(revisarAviso,60000);
}
if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',arrancar); else arrancar();
})();
