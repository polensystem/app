/*!
 * Educación · cursos comprados, librería, referentes, radar de noticias y sugerencias (Polen System)
 * Versión 1.0.0 — mudanza tal cual desde index.html (v654): misma pantalla, mismos datos, misma lógica.
 * Se descarga la primera vez que alguien abre Educación (el gancho de index.html la carga al vuelo).
 * Monta su CSS en el <style id="ed-css"> vacío que dejó index.html (así se respeta el orden de estilos)
 * y pinta dentro de #ed-root (#page-educacion).
 * Usa de index.html: sbAuth, appData, currentPage, currentBrandId, _navHistory, _tieneRol, _usuarioReal,
 *   showStatus, _polenAviso, updateGlobalBreadcrumb, _updateBackBtn, _clearArchivedView, _clearDemoView.
 * Expone: window.goToEducacion, window.EDU, window._ED.
 */
(function(){
  var css = `#ed-root{padding:26px 30px 90px;max-width:1400px;width:100%;margin:0 auto;box-sizing:border-box;color:#1C1F23}
#ed-root *{box-sizing:border-box}
.ed-top{display:flex;flex-wrap:wrap;align-items:flex-end;justify-content:space-between;gap:16px;margin-bottom:22px}
.ed-h1{margin:0;font-size:38px;font-weight:650;letter-spacing:-.03em;line-height:1.05}
.ed-sub{margin:6px 0 0;font-size:14px;color:#4A505C}
.ed-acc{display:flex;flex-wrap:wrap;gap:8px;align-items:center}
.ed-search{height:44px;min-width:230px;border-radius:999px;border:1px solid rgba(255,255,255,.95);background:rgba(255,255,255,.7);backdrop-filter:blur(18px);-webkit-backdrop-filter:blur(18px);padding:0 18px;font:inherit;font-size:14px;color:#1C1F23;outline:none}
.ed-search:focus{border-color:rgba(28,31,35,.25)}
.ed-b{height:44px;padding:0 20px;border-radius:999px;border:0;background:#1C1F23;color:#fff;font:inherit;font-size:14px;font-weight:650;cursor:pointer;display:inline-flex;align-items:center;gap:8px;transition:transform .2s,opacity .2s;white-space:nowrap}
.ed-b:hover{transform:translateY(-1px)}.ed-b:active{transform:scale(.97)}
.ed-b.gl{background:rgba(255,255,255,.72);color:#1C1F23;border:1px solid rgba(255,255,255,.95);backdrop-filter:blur(18px);-webkit-backdrop-filter:blur(18px)}
.ed-b.sm{height:36px;padding:0 14px;font-size:13px}
.ed-b[disabled]{opacity:.5;cursor:default}
.ed-badge{min-width:20px;height:20px;border-radius:999px;background:#F2641A;color:#fff;font-size:11.5px;display:inline-flex;align-items:center;justify-content:center;padding:0 6px}
.ed-sec{margin-top:34px}
.ed-sech{display:flex;align-items:center;justify-content:space-between;gap:12px;margin-bottom:14px}
.ed-h2{margin:0;font-size:24px;font-weight:650;letter-spacing:-.02em}
.ed-cnt{font-size:13px;color:#5F6570;font-weight:400;margin-left:8px}
.ed-row{display:flex;gap:18px;overflow-x:auto;scroll-snap-type:x mandatory;padding:6px 4px 22px;margin:0 -4px;scrollbar-width:thin;-webkit-mask-image:linear-gradient(90deg,#000 92%,transparent);mask-image:linear-gradient(90deg,#000 92%,transparent)}
.ed-row::-webkit-scrollbar{height:6px}.ed-row::-webkit-scrollbar-thumb{background:rgba(28,31,35,.18);border-radius:9px}
.ed-card{position:relative;flex:0 0 290px;scroll-snap-align:start;border-radius:32px;padding:12px;display:flex;flex-direction:column;gap:12px;color:var(--ink);box-shadow:0 22px 44px -22px var(--sh),inset 0 1px 0 rgba(255,255,255,.35);border:1px solid rgba(255,255,255,.28);transition:transform .45s cubic-bezier(.22,.8,.24,1),box-shadow .45s;animation:edIn .55s cubic-bezier(.22,.8,.24,1) both}
.ed-card:hover{transform:translateY(-6px);box-shadow:0 34px 60px -24px var(--sh),inset 0 1px 0 rgba(255,255,255,.35)}
.ed-img{height:170px;border-radius:22px;background:rgba(255,255,255,.18);position:relative;overflow:hidden}
.ed-img .ed-ph{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font-size:52px;font-weight:650;letter-spacing:-.04em;opacity:.55}
.ed-pl{font-size:11.5px;letter-spacing:.08em;text-transform:uppercase;opacity:.78;padding:0 6px}
.ed-ti{font-size:21px;font-weight:650;line-height:1.15;letter-spacing:-.02em;padding:0 6px;margin-top:-6px}
.ed-de{font-size:13px;line-height:1.45;opacity:.82;padding:0 6px;display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden}
.ed-cred{margin-top:auto;display:flex;flex-direction:column;gap:2px;padding:10px 6px 2px;border-top:1px solid color-mix(in srgb,var(--ink) 16%,transparent)}
.ed-via{display:flex;align-items:center;gap:7px;font-size:11px;letter-spacing:.07em;text-transform:uppercase;opacity:.72;margin-bottom:2px}
.ed-via svg{width:13px;height:13px;flex:none;background:#fff;border-radius:50%;padding:2px;box-sizing:content-box}
.ed-foot2{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-top:8px}
.ed-cr{display:flex;align-items:center;gap:8px;min-height:34px}
.ed-cl{font-size:10.5px;letter-spacing:.07em;text-transform:uppercase;opacity:.62;width:54px;flex:none}
.ed-cv{flex:1;min-width:0;font-size:13.5px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.ed-cp{position:relative;width:30px;height:30px;padding:0;border-radius:50%;border:0;background:color-mix(in srgb,var(--ink) 12%,transparent);color:var(--ink);cursor:pointer;flex:none;display:inline-flex;align-items:center;justify-content:center;transition:background .2s,transform .2s}
.ed-cp:hover{background:color-mix(in srgb,var(--ink) 22%,transparent)}.ed-cp:active{transform:scale(.9)}
.ed-cp.ok{background:var(--ink);color:var(--bgk,#1C1F23)}
.ed-cp::after{content:attr(data-tip);position:absolute;bottom:calc(100% + 6px);right:-4px;white-space:nowrap;font-size:11px;font-weight:650;padding:4px 8px;border-radius:999px;background:#1C1F23;color:#fff;opacity:0;transform:translateY(4px);transition:opacity .2s,transform .2s;pointer-events:none}
.ed-cp.ok::after{opacity:1;transform:none}
.ed-open{display:inline-flex;align-items:center;gap:14px;height:48px;padding:0 6px 0 20px;border-radius:999px;background:linear-gradient(180deg,rgba(255,255,255,.28),rgba(255,255,255,.12));border:1px solid rgba(255,255,255,.42);box-shadow:inset 0 1px 0 rgba(255,255,255,.45),inset 0 -1px 0 rgba(0,0,0,.06),0 8px 22px -12px rgba(0,0,0,.35);backdrop-filter:blur(16px) saturate(1.6);-webkit-backdrop-filter:blur(16px) saturate(1.6);color:var(--ink);font-size:14.5px;font-weight:650;text-decoration:none;transition:background .3s,transform .3s cubic-bezier(.22,.8,.24,1)}
.ed-open:hover{background:linear-gradient(180deg,rgba(255,255,255,.38),rgba(255,255,255,.2))}
.ed-open .ar{width:36px;height:36px;border-radius:50%;background:#fff;color:#1C1F23;display:flex;align-items:center;justify-content:center;transition:transform .35s cubic-bezier(.22,.8,.24,1)}
.ed-open:hover .ar{transform:translateX(3px)}
.ed-pic{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;display:block;user-select:none;-webkit-user-drag:none}
.ed-crop{position:relative;width:100%;overflow:hidden;border-radius:20px;background:#E9EBF0;cursor:grab;touch-action:none}
.ed-crop:active{cursor:grabbing}
.ed-crop .ed-ch{position:absolute;inset:0;pointer-events:none;background:linear-gradient(90deg,transparent 33.2%,rgba(255,255,255,.45) 33.3%,transparent 33.5%,transparent 66.5%,rgba(255,255,255,.45) 66.6%,transparent 66.8%),linear-gradient(180deg,transparent 33.2%,rgba(255,255,255,.45) 33.3%,transparent 33.5%,transparent 66.5%,rgba(255,255,255,.45) 66.6%,transparent 66.8%);opacity:0;transition:opacity .2s}
.ed-crop:hover .ed-ch,.ed-crop.drag .ed-ch{opacity:1}
.ed-crop .ed-vac{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;color:#5F6570;font-size:13px}
.ed-mod.dz{outline:2px dashed #1C1F23;outline-offset:-10px}
.ed-mod.dz::after{content:'Suelta el archivo aquí';position:absolute;inset:0;border-radius:34px;background:rgba(215,245,154,.82);backdrop-filter:blur(6px);display:flex;align-items:center;justify-content:center;font-size:22px;font-weight:650;color:#1C1F23;pointer-events:none;z-index:5}
.ed-idi{position:relative;display:inline-flex;padding:4px;border-radius:999px;background:#F1F2EC}
.ed-idi .b{position:absolute;left:4px;top:4px;bottom:4px;border-radius:999px;background:#1C1F23;transition:transform .45s cubic-bezier(.34,1.25,.5,1),width .45s cubic-bezier(.34,1.25,.5,1)}
.ed-idi button{position:relative;z-index:1;height:34px;padding:0 14px;border-radius:999px;border:0;background:none;font:650 12.5px var(--font);color:#5F6570;cursor:pointer;transition:color .3s}
.ed-idi button.on{color:#fff}.ed-idi button:not(.on):hover{color:#1C1F23}
.ed-swap{align-self:flex-start;display:inline-flex;align-items:center;gap:6px;border:0;background:none;padding:2px 4px;font:400 12px var(--font);color:#5F6570;cursor:pointer}
.ed-swap:hover{color:#1C1F23}
.ed-f .ed-file+.ed-file{margin-top:6px}
.ed-file{display:flex;align-items:center;gap:12px;padding:12px 14px;border-radius:18px;border:1px dashed rgba(28,31,35,.22);background:rgba(255,255,255,.7);font-weight:400}
.ed-file .ic{width:40px;height:48px;border-radius:8px;background:#1C1F23;color:#fff;display:flex;align-items:center;justify-content:center;font-size:10px;font-weight:650;letter-spacing:.04em;flex:none}
.ed-swb{position:relative;display:inline-flex;align-items:center;gap:6px;height:34px;padding:0 10px 0 5px;border-radius:999px;border:1px solid rgba(28,31,35,.12);background:#fff;font:inherit;font-size:12.5px;font-weight:650;color:#1C1F23;cursor:pointer}
.ed-swb .ed-sw{width:24px;height:24px;border:0;box-shadow:inset 0 0 0 1px rgba(0,0,0,.08)}
.ed-swb:not(:has(input)):not([data-auto]){padding:0 5px}
.ed-swb.on{border-color:#1C1F23;box-shadow:0 0 0 1px #1C1F23}
.ed-prev{width:30px;height:46px;border-radius:5px 5px 2px 2px;display:inline-flex;align-items:center;justify-content:center;font-size:11px;font-weight:650;box-shadow:inset -4px 0 6px rgba(0,0,0,.12);margin-right:4px}
.ed-zoom{display:flex;align-items:center;gap:10px;font-size:12px;color:#5F6570;font-weight:400}
.ed-zoom input{flex:1;accent-color:#1C1F23;height:auto;padding:0;border:0}
.ed-edit{position:absolute;top:20px;right:20px;width:34px;height:34px;border-radius:50%;border:0;background:rgba(255,255,255,.85);backdrop-filter:blur(10px);cursor:pointer;display:flex;align-items:center;justify-content:center;opacity:0;transition:opacity .2s;z-index:2}
.ed-card:hover .ed-edit,.ed-bk:hover .ed-edit{opacity:1}
@media (hover:none){.ed-edit{opacity:1}}
.ed-vacio{padding:34px;border-radius:28px;background:rgba(255,255,255,.6);border:1px dashed rgba(28,31,35,.18);text-align:center;color:#4A505C;font-size:14px;line-height:1.5;width:100%}
.ed-tog{display:inline-flex;padding:4px;border-radius:999px;background:rgba(255,255,255,.6);border:1px solid rgba(255,255,255,.95);backdrop-filter:blur(18px);-webkit-backdrop-filter:blur(18px)}
.ed-tog button{height:34px;padding:0 16px;border-radius:999px;border:0;background:transparent;font:inherit;font-size:13px;font-weight:650;color:#4A505C;cursor:pointer;transition:background .3s,color .3s}
.ed-tog button.on{background:#1C1F23;color:#fff}
.ed-shelf{position:relative;display:flex;align-items:flex-end;gap:6px;padding:26px 26px 0;min-height:300px;overflow-x:auto;border-radius:30px;background:linear-gradient(180deg,rgba(255,255,255,.35),rgba(255,255,255,.62));border:1px solid rgba(255,255,255,.95);backdrop-filter:blur(20px);-webkit-backdrop-filter:blur(20px);scrollbar-width:thin}
.ed-shelf::after{content:"";position:sticky;left:0;align-self:flex-end}
.ed-plank{height:16px;margin:0 8px;border-radius:0 0 18px 18px;background:linear-gradient(180deg,rgba(255,255,255,.95),rgba(255,255,255,.5));box-shadow:0 18px 30px -16px rgba(40,50,110,.35)}
.ed-bk{position:relative;flex:none;width:46px;border-radius:6px 6px 3px 3px;cursor:pointer;overflow:hidden;color:var(--ink);background:var(--c);box-shadow:inset -6px 0 10px rgba(0,0,0,.12),inset 2px 0 0 rgba(255,255,255,.25);transition:width .55s cubic-bezier(.22,.8,.24,1),transform .4s cubic-bezier(.22,.8,.24,1);text-decoration:none;display:block}
.ed-bk:hover,.ed-bk:focus-visible{width:var(--wc);transform:translateY(-8px)}
.ed-bk .sp{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;transition:opacity .3s}
.ed-bk .sp span{writing-mode:vertical-rl;transform:rotate(180deg);font-size:12.5px;font-weight:650;letter-spacing:.02em;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-height:88%}
.ed-bk .cv{position:absolute;inset:0;overflow:hidden;opacity:0;transition:opacity .35s .1s;background:var(--c)}
.ed-bk:hover .cv,.ed-bk:focus-visible .cv{opacity:1}
.ed-bk:hover .sp,.ed-bk:focus-visible .sp{opacity:0}
.ed-gen{position:absolute;inset:0;padding:16px 14px;display:flex;flex-direction:column;justify-content:space-between;background:linear-gradient(165deg,rgba(255,255,255,.22),rgba(0,0,0,.12))}
.ed-gen b{font-size:16px;font-weight:650;line-height:1.15;letter-spacing:-.01em}
.ed-gen i{font-style:normal;font-size:11.5px;opacity:.8}
.ed-cat{margin-bottom:28px}
.ed-catt{font-size:12px;letter-spacing:.08em;text-transform:uppercase;color:#5F6570;margin:0 0 10px 6px}
.ed-covers{display:flex;gap:22px;align-items:flex-end;overflow-x:auto;padding:22px 26px 0;border-radius:30px 30px 0 0;scrollbar-width:thin}
.ed-cover{position:relative;flex:none;width:150px;height:210px;border-radius:8px 14px 14px 8px;overflow:hidden;background:var(--c);color:var(--ink);box-shadow:0 24px 34px -20px rgba(20,24,60,.55),inset 4px 0 0 rgba(0,0,0,.1);transition:transform .45s cubic-bezier(.22,.8,.24,1);text-decoration:none;display:block}
.ed-cover:hover{transform:translateY(-8px) rotate(-1deg)}
.ed-cover[role=button]{cursor:pointer}.ed-bk[role=button]{outline-offset:3px}
.ed-prevl{display:flex;gap:24px;align-items:stretch}@media(max-width:600px){.ed-prevl{flex-direction:column;align-items:center}}
.ed-gal{display:flex;gap:16px;overflow-x:auto;scroll-snap-type:x mandatory;scroll-padding:0 4px;padding:6px 4px 24px;margin:0 -4px;scrollbar-width:none;-webkit-overflow-scrolling:touch;cursor:grab;
  -webkit-mask-image:linear-gradient(90deg,transparent 0,#000 0,#000 calc(100% - 0px),transparent 100%);mask-image:linear-gradient(90deg,transparent 0,#000 0,#000 calc(100% - 0px),transparent 100%)}
.ed-gal::-webkit-scrollbar{display:none}
.ed-gal.fr{-webkit-mask-image:linear-gradient(90deg,#000 0,#000 calc(100% - 70px),transparent 100%);mask-image:linear-gradient(90deg,#000 0,#000 calc(100% - 70px),transparent 100%)}
.ed-gal.fl.fr{-webkit-mask-image:linear-gradient(90deg,transparent 0,#000 70px,#000 calc(100% - 70px),transparent 100%);mask-image:linear-gradient(90deg,transparent 0,#000 70px,#000 calc(100% - 70px),transparent 100%)}
.ed-gal.fl:not(.fr){-webkit-mask-image:linear-gradient(90deg,transparent 0,#000 70px);mask-image:linear-gradient(90deg,transparent 0,#000 70px)}
.ed-gal.drag{cursor:grabbing;scroll-snap-type:none}.ed-gal.drag .ed-ref{pointer-events:none}
.ed-ref{position:relative;flex:none;width:300px;aspect-ratio:3/4;border-radius:32px;overflow:hidden;scroll-snap-align:start;background:linear-gradient(160deg,color-mix(in srgb,var(--c) 80%,#fff),var(--c));color:#fff;text-decoration:none;isolation:isolate;
  box-shadow:0 24px 44px -30px rgba(0,0,0,.55);animation:edIn .6s cubic-bezier(.22,.8,.24,1) both;transition:transform .45s cubic-bezier(.22,.8,.24,1),box-shadow .45s}
.ed-ref:hover{transform:translateY(-6px);box-shadow:0 34px 54px -30px rgba(0,0,0,.6)}
.ed-ref>img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;z-index:-2;user-select:none;-webkit-user-drag:none;transition:scale .8s cubic-bezier(.22,.8,.24,1)}
.ed-ref:hover>img{scale:1.04}
.ed-ref-ini{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font-size:120px;font-weight:650;opacity:.25;z-index:-2}
.ed-ref-bl{position:absolute;left:0;right:0;bottom:0;height:52%;z-index:-1;backdrop-filter:blur(18px) saturate(1.2);-webkit-backdrop-filter:blur(18px) saturate(1.2);
  -webkit-mask-image:linear-gradient(to top,#000 38%,transparent 100%);mask-image:linear-gradient(to top,#000 38%,transparent 100%);background:linear-gradient(to top,rgba(0,0,0,.55) 0%,rgba(0,0,0,.28) 45%,transparent 100%)}
.ed-ref-k{position:absolute;top:20px;left:20px;max-width:calc(100% - 80px);font-size:11.5px;font-weight:650;padding:6px 12px;border-radius:999px;background:rgba(255,255,255,.88);color:#1C1F23;backdrop-filter:blur(10px);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.ed-ref-t{position:absolute;left:24px;right:24px;bottom:22px;display:flex;flex-direction:column;gap:6px;text-shadow:0 1px 12px rgba(0,0,0,.25)}
.ed-ref-t b{font-size:32px;font-weight:650;letter-spacing:-.035em;line-height:1}
.ed-ref-t span{display:flex;align-items:center;justify-content:space-between;gap:8px;font-size:13px;font-weight:400;opacity:.92}
.ed-ref-t i{width:30px;height:30px;border-radius:50%;background:rgba(255,255,255,.92);color:#1C1F23;display:flex;align-items:center;justify-content:center;flex:none;transition:transform .35s cubic-bezier(.22,.8,.24,1)}
.ed-ref:hover .ed-ref-t i{transform:rotate(45deg)}
.ed-ref:hover .ed-edit{opacity:1}
.ed-gar{width:38px;height:38px;border-radius:50%;border:1px solid rgba(28,31,35,.12);background:#fff;color:#1C1F23;display:flex;align-items:center;justify-content:center;cursor:pointer;transition:opacity .25s,transform .25s}
.ed-gar:hover{transform:scale(1.06)}.ed-gar:disabled{opacity:.3;cursor:default;transform:none}
@media(max-width:600px){.ed-ref{width:240px;border-radius:26px}.ed-ref-t b{font-size:26px}}
.ed-tpp{display:flex;flex-wrap:wrap;gap:8px;margin-top:8px}
.ed-tp{height:38px;padding:0 16px;border-radius:999px;border:1px solid rgba(28,31,35,.14);background:#fff;color:#1C1F23;font:inherit;font-size:13.5px;font-weight:400;cursor:pointer;transition:background .25s,color .25s,border-color .25s,transform .25s cubic-bezier(.3,1.4,.5,1)}
.ed-tp:hover{border-color:rgba(28,31,35,.35)}.ed-tp:active{transform:scale(.95)}.ed-tp.on{background:#1C1F23;color:#fff;border-color:#1C1F23;font-weight:650}.ed-tp:focus-visible{outline:2px solid #1C1F23;outline-offset:2px}
.ed-tps{display:inline-flex;align-self:flex-start;font-size:11px;font-weight:650;letter-spacing:.04em;padding:3px 10px;border-radius:999px;background:rgba(28,31,35,.07);color:#3A3F47;white-space:nowrap}
.ed-sw2{display:inline-flex;align-items:center;gap:8px;font-size:13px;font-weight:650;color:#3A3F47;cursor:pointer;position:relative}.ed-sw2 input{position:absolute;opacity:0;width:0;height:0}.ed-sw2 span{width:38px;height:22px;border-radius:999px;background:rgba(28,31,35,.18);position:relative;transition:background .25s}.ed-sw2 span::after{content:'';position:absolute;top:3px;left:3px;width:16px;height:16px;border-radius:50%;background:#fff;transition:transform .25s cubic-bezier(.3,1.4,.5,1)}.ed-sw2 input:checked+span{background:#1C1F23}.ed-sw2 input:checked+span::after{transform:translateX(16px)}.ed-sw2 input:focus-visible+span{outline:2px solid #1C1F23;outline-offset:2px}
.ed-rc{position:relative}
.ed-rc-tr{display:grid}
.ed-rb{grid-area:1/1;position:relative;display:grid;grid-template-columns:minmax(260px,1fr) minmax(0,2.6fr);gap:26px;padding:30px 44px;border-radius:40px;color:var(--ink);overflow:hidden;
  background:var(--rg);box-shadow:0 30px 60px -36px color-mix(in srgb,var(--rc) 70%,#000);
  opacity:0;transform:translateX(40px) scale(.985);pointer-events:none;visibility:hidden;transition:opacity .6s cubic-bezier(.22,.8,.24,1),transform .7s cubic-bezier(.22,.8,.24,1),visibility 0s .7s}
.ed-rb.out{transform:translateX(-40px) scale(.985)}
.ed-rb.on{opacity:1;transform:none;pointer-events:auto;visibility:visible;transition:opacity .6s cubic-bezier(.22,.8,.24,1),transform .7s cubic-bezier(.22,.8,.24,1),visibility 0s}
.ed-rc.rev .ed-rb:not(.on):not(.out){transform:translateX(-40px) scale(.985)}.ed-rc.rev .ed-rb.out{transform:translateX(40px) scale(.985)}
.ed-rc-ar{position:absolute;top:50%;z-index:3;width:46px;height:46px;margin-top:-23px;border-radius:50%;border:1px solid rgba(255,255,255,.9);background:rgba(255,255,255,.88);color:#1C1F23;display:flex;align-items:center;justify-content:center;cursor:pointer;box-shadow:0 10px 24px -10px rgba(0,0,0,.35);backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px);transition:transform .3s cubic-bezier(.22,.8,.24,1),background .25s}
.ed-rc-ar:hover{background:#fff;transform:scale(1.08)}.ed-rc-ar:active{transform:scale(.94)}.ed-rc-ar:focus-visible{outline:2px solid #1C1F23;outline-offset:3px}
.ed-rc-ar.l{left:-23px}.ed-rc-ar.r{right:-23px}
.ed-rc-dt{display:flex;justify-content:center;gap:6px;margin-top:14px}
.ed-rc-dt button{width:8px;height:8px;padding:0;border:0;border-radius:999px;background:rgba(28,31,35,.2);cursor:pointer;transition:width .4s cubic-bezier(.22,.8,.24,1),background .3s}
.ed-rc-dt button.on{width:26px;background:#1C1F23}
@media(max-width:700px){.ed-rc-ar{width:36px;height:36px;top:18px;margin-top:0}.ed-rc-ar.l{left:auto;right:62px}.ed-rc-ar.r{right:18px}.ed-rb{padding:24px 26px}.ed-rb-k{padding-right:90px}}
@media(prefers-reduced-motion:reduce){.ed-rb,.ed-rb.on{transition:none}}
@media(max-width:1000px){.ed-rb{grid-template-columns:1fr}}
.ed-rb-l{display:flex;flex-direction:column;gap:10px;align-items:flex-start;justify-content:center}
.ed-rb-k{font-size:11px;letter-spacing:.14em;text-transform:uppercase;opacity:.85}
.ed-rb-t{margin:0;font-size:46px;font-weight:650;letter-spacing:-.04em;line-height:.95}
.ed-rb-d{margin:0;font-size:14px;line-height:1.5;opacity:.9;max-width:340px}
.ed-rb-go{margin-top:8px}
.ed-rb-n{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:12px}
@media(max-width:1200px){.ed-rb-n{grid-template-columns:repeat(2,minmax(0,1fr))}}
.ed-nw{display:flex;flex-direction:column;border-radius:24px;overflow:hidden;background:var(--gl);border:1px solid var(--gb);color:var(--ink);text-decoration:none;backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px);transition:transform .4s cubic-bezier(.22,.8,.24,1),background .3s;animation:edIn .55s cubic-bezier(.22,.8,.24,1) both}
.ed-nw:hover{transform:translateY(-4px);background:var(--gh)}
.ed-nw .im{position:relative;aspect-ratio:16/10;background:linear-gradient(150deg,color-mix(in srgb,var(--rc) 70%,#fff 10%),color-mix(in srgb,var(--rc) 40%,#000));overflow:hidden}
.ed-nw .im img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;z-index:1}
.ed-nw .ph{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font-size:42px;font-weight:650;opacity:.5}
.ed-nw .tp{position:absolute;left:10px;top:10px;z-index:2;font-size:10.5px;font-weight:650;letter-spacing:.06em;text-transform:uppercase;padding:4px 9px;border-radius:999px;background:rgba(255,255,255,.9);color:#1C1F23}
.ed-nw .tx{display:flex;flex-direction:column;gap:6px;padding:12px 14px 14px}
.ed-nw .tx b{font-size:14px;font-weight:650;line-height:1.3;display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden}
.ed-nw .tx span{font-size:11.5px;opacity:.8}
.ed-nw.sk .im{background:rgba(255,255,255,.08)}.ed-nw.sk i{display:block;height:10px;border-radius:6px;background:rgba(255,255,255,.12);animation:edSk 1.2s ease-in-out infinite alternate}
@keyframes edSk{from{opacity:.4}to{opacity:1}}
.ed-rb-v{grid-column:1/-1;display:flex;align-items:center;justify-content:center;min-height:180px;border-radius:24px;border:1px dashed color-mix(in srgb,var(--ink) 35%,transparent);font-size:13.5px;opacity:.85;text-align:center;padding:20px}
.ed-tipo{z-index:1;position:absolute;left:8px;bottom:8px;font-size:10px;letter-spacing:.06em;text-transform:uppercase;padding:3px 8px;border-radius:999px;background:rgba(255,255,255,.85);color:#1C1F23}
.ed-sug{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:16px;padding:26px 30px;border-radius:32px;background:rgba(255,255,255,.6);border:1px solid rgba(255,255,255,.95);backdrop-filter:blur(20px);-webkit-backdrop-filter:blur(20px)}
.ed-mis{display:flex;flex-direction:column;gap:8px;margin-top:12px}
.ed-mi{display:flex;align-items:center;gap:12px;padding:12px 16px;border-radius:20px;background:rgba(255,255,255,.6);border:1px solid rgba(255,255,255,.95);font-size:13.5px}
.ed-mi a{color:inherit;flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.ed-est{flex:none;font-size:12px;font-weight:650;padding:5px 11px;border-radius:999px;background:rgba(28,31,35,.07)}
.ed-est.comprado{background:#CDEFA0}.ed-est.ahora_no{background:#F6D9CC}.ed-est.ya_tenemos{background:#D6E4FF}
.ed-ov{position:fixed;inset:0;z-index:9000;display:flex;align-items:center;justify-content:center;padding:16px;background:rgba(20,24,40,.3);backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px);animation:edFade .25s ease both;font-family:var(--font)}
.ed-mod{position:relative;width:min(560px,100%);max-height:calc(100vh - 32px);overflow:auto;padding:28px;border-radius:34px;background:rgba(255,255,255,.88);border:1px solid rgba(255,255,255,.95);box-shadow:inset 0 1px 0 #fff,0 30px 70px rgba(40,50,110,.28);backdrop-filter:blur(26px) saturate(1.6);-webkit-backdrop-filter:blur(26px) saturate(1.6);display:flex;flex-direction:column;gap:14px;color:#1C1F23;animation:edIn .4s cubic-bezier(.22,.8,.24,1) both}
.ed-mod.ancho{width:min(760px,100%)}
.ed-mod h3{margin:0;font-size:26px;font-weight:650;letter-spacing:-.02em;padding-right:40px}
.ed-x{position:absolute;top:16px;right:16px;width:36px;height:36px;border-radius:50%;border:0;background:rgba(28,31,35,.06);cursor:pointer;font-size:15px;color:#4A505C}
.ed-f{display:flex;flex-direction:column;gap:6px;font-size:12.5px;font-weight:650;color:#3A3F47}
.ed-f small{font-weight:400;color:#5F6570}
.ed-f input,.ed-f textarea,.ed-f select{border-radius:16px;border:1px solid rgba(28,31,35,.12);background:#fff;padding:0 14px;height:46px;font:inherit;font-size:14px;font-weight:400;color:#1C1F23;outline:none}
.ed-f textarea{height:auto;padding:12px 14px;resize:vertical}
.ed-f input:focus,.ed-f textarea:focus,.ed-f select:focus{border-color:rgba(28,31,35,.35)}
.ed-2{display:grid;grid-template-columns:1fr 1fr;gap:12px}
@media(max-width:600px){.ed-acc,.ed-search{width:100%}.ed-2{grid-template-columns:1fr}#ed-root{padding:18px 14px 80px}.ed-h1{font-size:30px}.ed-card{flex-basis:262px}}
.ed-seg{display:flex;flex-wrap:wrap;gap:6px}
.ed-seg label{flex:1;min-width:140px;display:flex;align-items:center;gap:8px;padding:12px 14px;border-radius:16px;border:1px solid rgba(28,31,35,.12);background:#fff;cursor:pointer;font-weight:650;font-size:13px}
.ed-seg label:has(input:checked){border-color:#1C1F23;box-shadow:0 0 0 1px #1C1F23}
.ed-seg input{accent-color:#1C1F23;height:auto;margin:0}
.ed-sw{width:20px;height:20px;border-radius:50%;border:2px solid #fff;box-shadow:0 0 0 1px rgba(28,31,35,.2);display:inline-block;vertical-align:middle}
.ed-foot{display:flex;justify-content:space-between;align-items:center;gap:8px;margin-top:4px;flex-wrap:wrap}
.ed-del{background:none;border:0;color:#C0392B;font:inherit;font-size:13px;font-weight:650;cursor:pointer;padding:8px 4px}
.ed-sl{display:flex;flex-direction:column;gap:10px}
.ed-si{padding:16px;border-radius:22px;background:#fff;border:1px solid rgba(28,31,35,.08);display:flex;flex-direction:column;gap:8px;font-size:13.5px;line-height:1.45}
.ed-si .q{font-size:11px;letter-spacing:.06em;text-transform:uppercase;color:#5F6570}
.ed-si a{color:#1C1F23;word-break:break-all;font-weight:650}
.ed-ok{display:flex;flex-direction:column;align-items:center;text-align:center;gap:10px;padding:20px 8px 6px}
.ed-ok span{width:64px;height:64px;border-radius:50%;background:linear-gradient(165deg,#B4EA55,#8CCB3A);display:flex;align-items:center;justify-content:center}
@keyframes edIn{from{opacity:0;transform:translateY(14px) scale(.98)}to{opacity:1;transform:none}}
@keyframes edFade{from{opacity:0}to{opacity:1}}`;
  var st = document.getElementById('ed-css');
  if(!st){ st = document.createElement('style'); st.id = 'ed-css'; document.head.appendChild(st); }
  st.textContent = css;
})();

/* ══════════ EDUCACIÓN ══════════ cursos comprados, librería y sugerencias.
   Solo admins y PM agregan/editan (RLS + polen_es_admin_o_pm). Las claves viven en
   polen_edu_claves y solo salen por polen_edu_clave() (queda registrado quién copia). */
(function(){
  const CUENTA_DEF = 'info@pausa.com.ec';
  const BUCKET = 'polen-educacion';
  const ED = window._ED = { cursos:[], libros:[], sugs:[], urls:{}, conClave:new Set(), vista:'lomos', porTema:false, q:'', listo:false, fuentes:[], conFeed:new Set(), radar:{}, radarListo:false };
  const S = () => window.sbAuth;
  const aviso = m => { try{ (window._polenAviso||showStatus)(m); }catch(e){} };
  const err = m => { try{ showStatus(m, true); }catch(e){} };
  const esc = s => String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#39;');
  const url = u => { u=String(u||'').trim(); if(!u) return ''; if(!/^https?:\/\//i.test(u)) u='https://'+u; return /^https?:\/\/[^\s"'<>]+$/i.test(u) ? u : ''; };
  const puede = () => { try{ return _tieneRol('admin') || _tieneRol('pm'); }catch(e){ return false; } };
  const yo = () => { try{ return (_usuarioReal()||{}).id || null; }catch(e){ return null; } };
  const nombreDe = id => { try{ const m=(appData.members||[]).find(x=>x.id===id); return m ? (m.nombre||m.name||'Alguien') : 'Alguien'; }catch(e){ return 'Alguien'; } };
  const ICO = {
    copy:'<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="9" width="12" height="12" rx="3"/><path d="M5 15V5a2 2 0 0 1 2-2h10"/></svg>',
    check:'<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
    edit:'<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#1C1F23" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 20h4L19 9l-4-4L4 16z"/></svg>',
    g:'<svg width="18" height="18" viewBox="0 0 48 48" aria-hidden="true"><path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3 0 5.8 1.1 7.9 3l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z"/><path fill="#FF3D00" d="m6.3 14.7 6.6 4.8C14.7 15.1 19 12 24 12c3 0 5.8 1.1 7.9 3l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"/><path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z"/><path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z"/></svg>'
  };

  // ── Color: predominante de una imagen y ajuste para que contraste con el fondo claro
  function hexRgb(h){ h=String(h||'').replace('#',''); if(h.length===3) h=h.split('').map(c=>c+c).join(''); const n=parseInt(h||'8899aa',16); return [n>>16&255,n>>8&255,n&255]; }
  function rgbHex(r,g,b){ return '#'+[r,g,b].map(v=>Math.max(0,Math.min(255,Math.round(v))).toString(16).padStart(2,'0')).join(''); }
  function rgbHsl(r,g,b){ r/=255;g/=255;b/=255; const mx=Math.max(r,g,b),mn=Math.min(r,g,b); let h=0,s=0; const l=(mx+mn)/2; if(mx!==mn){ const d=mx-mn; s=l>.5?d/(2-mx-mn):d/(mx+mn); h=mx===r?(g-b)/d+(g<b?6:0):mx===g?(b-r)/d+2:(r-g)/d+4; h/=6; } return [h,s,l]; }
  function hslRgb(h,s,l){ if(!s) return [l*255,l*255,l*255]; const q=l<.5?l*(1+s):l+s-l*s,p=2*l-q; const f=t=>{ t<0&&(t+=1); t>1&&(t-=1); return t<1/6?p+(q-p)*6*t:t<1/2?q:t<2/3?p+(q-p)*(2/3-t)*6:p; }; return [f(h+1/3)*255,f(h)*255,f(h-1/3)*255]; }
  function tono(hex, fijo){ // base con contraste + segundo color del degradado + tinta legible
    if(fijo){ const rgb=hexRgb(hex); let [h,s,l]=rgbHsl(...rgb); const lum=(0.2126*rgb[0]+0.7152*rgb[1]+0.0722*rgb[2])/255, claro=lum>0.6;
      return { a:rgbHex(...rgb), b:rgbHex(...hslRgb(h,s,Math.max(0.06,l-0.12))), ink:claro?'#1C1F23':'#fff', dk:!claro, sh:rgbHex(...hslRgb(h,s,Math.max(0.08,l-0.25))) }; }
    const rgb=hexRgb(hex), cro=Math.max(...rgb)-Math.min(...rgb); let [h,s,l]=rgbHsl(...rgb);
    if(cro<28) s=Math.min(s,0.1); else if(s<0.35) s=0.35;
    if(l>0.62) l=0.62; if(l<0.2) l=0.24;
    const a=rgbHex(...hslRgb(h,s,l)), b=rgbHex(...hslRgb((h+0.04)%1,Math.min(1,s*1.05),Math.max(0.12,l-0.16)));
    const [r,g,bb]=hslRgb(h,s,l); const lum=(0.2126*r+0.7152*g+0.0722*bb)/255;
    const claro = lum>0.6;
    return { a, b, ink: claro?'#1C1F23':'#fff', dk:!claro, sh: rgbHex(...hslRgb(h,s,Math.max(0.1,l-0.25))) };
  }
  function colorDeImagen(src){
    return new Promise(res=>{
      const im=new Image(); im.crossOrigin='anonymous';
      im.onload=()=>{ try{
        const c=document.createElement('canvas'); c.width=c.height=48; const x=c.getContext('2d',{willReadFrequently:true}); x.drawImage(im,0,0,48,48);
        const d=x.getImageData(0,0,48,48).data, cub={};
        for(let i=0;i<d.length;i+=4){ if(d[i+3]<200) continue; const r=d[i],g=d[i+1],b=d[i+2]; const [,s,l]=rgbHsl(r,g,b); if(l>0.93||l<0.06) continue;
          const k=(r>>4)+','+(g>>4)+','+(b>>4); const w=1+s*3; const o=cub[k]||(cub[k]={n:0,r:0,g:0,b:0}); o.n+=w; o.r+=r*w; o.g+=g*w; o.b+=b*w; }
        const L=Object.values(cub).sort((a,b)=>b.n-a.n).map(o=>[o.r/o.n,o.g/o.n,o.b/o.n]), pal=[];
        for(const c of L){ if(pal.every(p=>Math.abs(p[0]-c[0])+Math.abs(p[1]-c[1])+Math.abs(p[2]-c[2])>70)) pal.push(c); if(pal.length>=6) break; }
        const hx=pal.map(c=>rgbHex(...c));
        res({ c: hx[0]||'#8A94A6', pal: hx });
      }catch(e){ res({ c:'#8A94A6', pal:[] }); } };
      im.onerror=()=>res({ c:'#8A94A6', pal:[] }); im.src=src;
    });
  }

  // ── Datos
  async function cargar(){
    const [c,l,s,k,fu,ff,rf] = await Promise.all([
      S().from('polen_edu_cursos').select('*').is('deleted_at',null).order('orden').order('created_at'),
      S().from('polen_edu_libros').select('*').is('deleted_at',null).order('orden').order('created_at'),
      S().from('polen_edu_sugerencias').select('*').order('created_at',{ascending:false}),
      S().rpc('polen_edu_tiene_clave'),
      S().from('polen_edu_fuentes').select('id,nombre,editor,descripcion,sitio,color,orden,cache,cache_at').is('deleted_at',null).order('orden'),
      S().rpc('polen_edu_fuentes_con_feed'),
      S().from('polen_edu_referentes').select('*').is('deleted_at',null).order('orden').order('created_at')
    ]);
    if(c.error) throw c.error; if(l.error) throw l.error;
    ED.fuentes=fu.data||[]; ED.conFeed=new Set((ff.data||[]).map(x=>typeof x==='string'?x:(x.polen_edu_fuentes_con_feed||x)));
    ED.fuentes.forEach(f=>{ if(!ED.radar[f.id] && f.cache && (f.cache.items||[]).length) ED.radar[f.id]=f.cache.items; });
    ED.cursos=c.data||[]; ED.libros=l.data||[]; ED.sugs=s.data||[]; ED.refs=(rf&&rf.data)||[];
    ED.conClave=new Set((k.data||[]).map(x=>typeof x==='string'?x:(x.polen_edu_tiene_clave||x)));
    const paths=[...ED.cursos.map(x=>x.imagen_path),...(ED.refs||[]).map(x=>x.imagen_path),...ED.libros.map(x=>x.portada_path),...ED.libros.map(x=>x.archivo_path),...ED.libros.map(x=>x.archivo_en_path)].filter(p=>p && !ED.urls[p]);
    if(paths.length){ const r=await S().storage.from(BUCKET).createSignedUrls(paths, 60*60*6); (r.data||[]).forEach(x=>{ if(x.signedUrl) ED.urls[x.path]=x.signedUrl; }); }
    ED.listo=true;
  }

  window.goToEducacion = async function(){
    try{ _navHistory.push({ page: currentPage, brandId: currentBrandId||null }); if(_navHistory.length>30) _navHistory.shift(); }catch(e){}
    try{ _clearArchivedView(); _clearDemoView(); }catch(e){}
    document.querySelectorAll('.nav-item').forEach(n=>n.classList.remove('active'));
    document.querySelectorAll('.page').forEach(p=>p.classList.remove('active'));
    const nEl=document.getElementById('nav-educacion'); if(nEl) nEl.classList.add('active');
    const pEl=document.getElementById('page-educacion'); if(pEl) pEl.classList.add('active');
    (document.getElementById('header-title')||{}).textContent='Educación';
    (document.getElementById('btn-nueva-marca')||{style:{}}).style.display='none';
    (document.getElementById('btn-nuevo-miembro')||{style:{}}).style.display='none';
    currentPage='educacion';
    try{ updateGlobalBreadcrumb('educacion'); _updateBackBtn(); }catch(e){}
    const root=document.getElementById('ed-root');
    if(!ED.listo) root.innerHTML='<div class="ed-vacio" style="margin-top:30px">Cargando…</div>';
    if(!S()){ root.innerHTML='<div class="ed-vacio">Para ver esta sección, cierra sesión y vuelve a entrar con tu correo.</div>'; return; }
    try{ await cargar(); }catch(e){ console.error('[Polen] educación', e); root.innerHTML='<div class="ed-vacio">No pude cargar Educación. Revisa tu conexión.<br><br><button class="ed-b sm" onclick="goToEducacion()">Reintentar</button></div>'; return; }
    pintar();
    cargarRadar(false);
  };
  // ── Radar: últimas publicaciones de las suscripciones (edge function «radar»)
  async function cargarRadar(refrescar){
    if(!ED.fuentes.length){ ED.radarListo=true; pintarRadar(); return; }
    try{
      const { data:{ session } } = await S().auth.getSession(); if(!session) throw new Error('sin sesión');
      const r = await fetch(SB_URL+'/functions/v1/radar', { method:'POST', headers:{ 'Content-Type':'application/json', Authorization:'Bearer '+session.access_token, apikey:SB_KEY }, body: JSON.stringify({ refrescar:!!refrescar }) });
      const j = await r.json(); if(!r.ok || j.error) throw new Error(j.error||('Error '+r.status));
      (j.fuentes||[]).forEach(f=>{ if((f.items||[]).length || !ED.radar[f.id]) ED.radar[f.id]=f.items||[]; ED.radarErr=ED.radarErr||{}; ED.radarErr[f.id]=f.error||null; });
    }catch(e){ console.warn('[Radar]', e); ED.radarFallo=true; }
    ED.radarListo=true; pintarRadar();
  }
  const cuando = iso => { if(!iso) return ''; const d=new Date(iso), h=new Date(); const dias=Math.round((new Date(h.getFullYear(),h.getMonth(),h.getDate())-new Date(d.getFullYear(),d.getMonth(),d.getDate()))/864e5);
    return dias<=0?'Hoy':dias===1?'Ayer':dias<7?'Hace '+dias+' días':d.toLocaleDateString('es-EC',{day:'numeric',month:'short'}); };
  // Tono del banner: gradiente del color elegido + tinta (blanca o #1C1F23) con contraste AA (≥4.5) garantizado
  function rbTema(hex){
    hex=/^#[0-9a-f]{6}$/i.test(hex||'')?hex:'#7B5CFF';
    const rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)), mx=(a,b,t)=>a.map((v,i)=>Math.round(v+(b[i]-v)*t)), hx=c=>'#'+c.map(v=>v.toString(16).padStart(2,'0')).join('');
    const lu=c=>{ const [r,g,b]=c.map(v=>{ v/=255; return v<=.03928?v/12.92:Math.pow((v+.055)/1.055,2.4); }); return .2126*r+.7152*g+.0722*b; };
    const con=(x,y)=>{ const a=lu(x),b=lu(y); return (Math.max(a,b)+.05)/(Math.min(a,b)+.05); };
    const W=[255,255,255], K=[28,31,35], c=rgb(hex);
    let a=mx(c,W,.18), m=c, z=mx(c,K,.3);
    const peor=ink=>Math.min(con(ink,a),con(ink,m),con(ink,z));
    const ink=peor(W)>=peor(K)?W:K, hacia=ink===W?K:W;
    for(let k=0;k<14&&peor(ink)<4.5;k++){ a=mx(a,hacia,.1); m=mx(m,hacia,.1); z=mx(z,hacia,.1); }
    const osc=ink===W;
    return { c:hex, ink:hx(ink), g:`radial-gradient(70% 110% at 0% 0%,${hx(a)} 0%,transparent 70%),radial-gradient(60% 90% at 100% 100%,${hx(z)} 0%,transparent 75%),linear-gradient(120deg,${hx(a)} 0%,${hx(m)} 50%,${hx(z)} 100%)`,
      gl:osc?'rgba(0,0,0,.18)':'rgba(255,255,255,.55)', gb:osc?'rgba(255,255,255,.18)':'rgba(255,255,255,.75)', gh:osc?'rgba(0,0,0,.26)':'rgba(255,255,255,.72)' };
  }
  const rbVars=t=>`--rc:${t.c};--rg:${t.g};--ink:${t.ink};--gl:${t.gl};--gb:${t.gb};--gh:${t.gh}`;
  function pintarRadar(){
    const el=document.getElementById('ed-radar'); if(!el) return; const adm=puede();
    if(!ED.fuentes.length){ el.innerHTML = adm ? `<div class="ed-sech"><h2 class="ed-h2">Radar</h2><button class="ed-b sm gl" data-fu="nueva">+ Fuente</button></div><div class="ed-vacio">Agrega la primera suscripción para ver sus últimas noticias aquí.</div>` : ''; enlazarRadar(el); return; }
    const nF=ED.fuentes.length; ED.rcI=Math.min(ED.rcI||0,nF-1);
    const flecha=d=>`<button class="ed-rc-ar ${d}" data-rc="${d}" aria-label="${d==='l'?'Medio anterior':'Medio siguiente'}"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d==='l'?'M15 6l-6 6 6 6':'M9 6l6 6-6 6'}"/></svg></button>`;
    el.innerHTML = `<div class="ed-sech"><h2 class="ed-h2">Radar<span class="ed-cnt">lo último de lo que seguimos</span></h2>${adm?`<div style="display:flex;gap:8px"><button class="ed-b sm gl" data-fu="refrescar">Actualizar</button><button class="ed-b sm gl" data-fu="nueva">+ Fuente</button></div>`:''}</div>
      <div class="ed-rc" aria-roledescription="carrusel">${nF>1?flecha('l')+flecha('r'):''}<div class="ed-rc-tr">
      ${ED.fuentes.map((f,fi)=>{ const it=ED.radar[f.id]||[], cargando=!ED.radarListo && !it.length; const t=rbTema(f.color);
        const u=/^https?:\/\//i.test(f.sitio||'')?f.sitio:'';
        return `<div class="ed-rb${fi===ED.rcI?' on':''}" style="${rbVars(t)}" aria-hidden="${fi===ED.rcI?'false':'true'}">
          <div class="ed-rb-l">
            ${f.editor?`<span class="ed-rb-k">${esc(f.editor)}</span>`:''}
            <h3 class="ed-rb-t">${esc(f.nombre)}</h3>
            ${f.descripcion?`<p class="ed-rb-d">${esc(f.descripcion)}</p>`:''}
            ${u?`<a class="ed-open ed-rb-go" href="${esc(u)}" target="_blank" rel="noopener">Ir a ${esc(f.nombre)} <span class="ar"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg></span></a>`:''}
            ${adm?`<button data-fu="${f.id}" style="background:none;border:0;color:inherit;opacity:.8;font:inherit;font-size:12.5px;cursor:pointer;padding:4px 2px;text-decoration:underline;text-underline-offset:3px">Editar fuente${ED.conFeed.has(f.id)?' · enlace privado conectado':''}</button>`:''}
          </div>
          <div class="ed-rb-n">${cargando ? [0,1,2,3].map(()=>`<div class="ed-nw sk"><div class="im"></div><div class="tx"><i></i><i></i><i style="width:40%"></i></div></div>`).join('')
            : it.length ? it.slice(0,4).map((n,i)=>`<a class="ed-nw" href="${esc(n.url)}" target="_blank" rel="noopener" style="animation-delay:${i*70}ms">
                <div class="im">${n.imagen?`<img src="${esc(n.imagen)}" alt="" loading="lazy" referrerpolicy="no-referrer" onerror="this.remove()">`:''}<span class="ph">${esc((n.titulo||'').slice(0,1))}</span>${n.tipo?`<span class="tp">${esc(n.tipo)}</span>`:''}</div>
                <div class="tx"><b>${esc(n.titulo)}</b><span>${esc(cuando(n.fecha))}</span></div></a>`).join('')
            : `<div class="ed-rb-v">${ED.radarFallo?'No pude traer las noticias ahora. Igual puedes entrar con el botón.':'Todavía no hay publicaciones para mostrar.'}</div>`}</div>
        </div>`; }).join('')}</div></div>
      ${nF>1?`<div class="ed-rc-dt">${ED.fuentes.map((f,i)=>`<button data-rci="${i}" class="${i===ED.rcI?'on':''}" aria-label="Ver ${esc(f.nombre)}"></button>`).join('')}</div>`:''}`;
    enlazarRadar(el); carrusel(el);
  }
  // Carrusel del radar: un medio a la vez, pasa solo cada 5 s (se pausa con el mouse encima o al enfocar)
  function carrusel(el){
    clearInterval(window._edRcT); const rc=el.querySelector('.ed-rc'); const sl=[...el.querySelectorAll('.ed-rb')]; if(!rc||sl.length<2) return;
    const dt=[...el.querySelectorAll('[data-rci]')]; let pausa=false;
    const ir=(i,dir)=>{ const n=sl.length, ant=ED.rcI; i=((i%n)+n)%n; if(i===ant) return; rc.classList.toggle('rev',dir<0);
      sl.forEach((s,k)=>{ s.classList.toggle('on',k===i); s.classList.toggle('out',k===ant); s.setAttribute('aria-hidden',k===i?'false':'true'); });
      dt.forEach((d,k)=>d.classList.toggle('on',k===i)); ED.rcI=i; };
    const reiniciar=()=>{ clearInterval(window._edRcT); window._edRcT=setInterval(()=>{ if(!rc.isConnected){ clearInterval(window._edRcT); return; } if(!pausa && !document.hidden) ir(ED.rcI+1,1); },5000); };
    el.querySelectorAll('[data-rc]').forEach(b=>b.onclick=()=>{ ir(ED.rcI+(b.dataset.rc==='l'?-1:1), b.dataset.rc==='l'?-1:1); reiniciar(); });
    dt.forEach(d=>d.onclick=()=>{ const i=+d.dataset.rci; ir(i, i<ED.rcI?-1:1); reiniciar(); });
    rc.onmouseenter=()=>pausa=true; rc.onmouseleave=()=>pausa=false; rc.addEventListener('focusin',()=>pausa=true); rc.addEventListener('focusout',()=>pausa=false);
    let x0=null; rc.addEventListener('touchstart',e=>{ x0=e.touches[0].clientX; },{passive:true}); rc.addEventListener('touchend',e=>{ if(x0==null) return; const dx=e.changedTouches[0].clientX-x0; x0=null; if(Math.abs(dx)>45){ ir(ED.rcI+(dx<0?1:-1), dx<0?1:-1); reiniciar(); } });
    reiniciar();
  }
  function enlazarRadar(el){
    el.querySelectorAll('[data-fu]').forEach(b=>b.onclick=e=>{ e.preventDefault(); const v=b.dataset.fu; if(v==='refrescar'){ ED.radarListo=false; ED.radar={}; pintarRadar(); cargarRadar(true); } else formFuente(v==='nueva'?null:ED.fuentes.find(f=>f.id===v)); });
  }
  function formFuente(f){
    const ed=!!f; f=f||{ color:'#7B5CFF' }; const tiene=ed&&ED.conFeed.has(f.id);
    const ov=modal(`<h3>${ed?'Editar fuente':'Nueva fuente'}</h3>
      <div class="ed-2"><label class="ed-f">Nombre<input id="ed-fn" value="${esc(f.nombre)}" placeholder="Brand New"></label><label class="ed-f">De quién es <small>(opcional)</small><input id="ed-fe" value="${esc(f.editor)}" placeholder="UnderConsideration"></label></div>
      <label class="ed-f">Sitio<input id="ed-fs" type="url" value="${esc(f.sitio)}" placeholder="https://…"></label>
      <label class="ed-f">Descripción corta<textarea id="ed-fd" rows="2">${esc(f.descripcion)}</textarea></label>
      <label class="ed-f">Enlace RSS privado de suscriptor <small>(opcional · en la cuenta de la suscripción · nadie del equipo lo ve)</small><input id="ed-ff" type="password" autocomplete="off" placeholder="${tiene?'Conectado ✓ — pega otro para cambiarlo':'https://…'}"></label>
      ${tiene?'<button class="ed-del" id="ed-fq" style="align-self:flex-start;padding:0">Quitar el enlace privado</button>':''}
      <label class="ed-f">Tono del gradiente <small>(el texto se pone blanco o negro solo, para que siempre se lea)</small><input id="ed-fc" type="color" value="${esc(f.color||'#7B5CFF')}" style="height:46px;padding:4px 8px"></label>
      <div class="ed-tonos" style="display:flex;gap:8px;flex-wrap:wrap">${['#E5412D','#2E5BFF','#7B5CFF','#1FA37A','#F2B705','#FF7AB6','#0E7C86','#1C1F23','#F4EDE1'].map(h=>`<button type="button" data-ton="${h}" aria-label="Tono ${h}" style="width:30px;height:30px;border-radius:50%;border:2px solid #fff;box-shadow:0 0 0 1px rgba(28,31,35,.15);background:${h};cursor:pointer;padding:0"></button>`).join('')}</div>
      <div id="ed-fprev" class="ed-rb on" style="grid-template-columns:1fr;padding:22px 26px;border-radius:26px;gap:8px;transition:none"><span class="ed-rb-k">Vista previa</span><b style="font-size:28px;font-weight:650;letter-spacing:-.03em;line-height:1">${esc(f.nombre||'Nombre del medio')}</b><span style="font-size:13px;opacity:.9">Así se verá el banner en el radar.</span></div>
      <div class="ed-foot">${ed?'<button class="ed-del" id="ed-borrar">Quitar fuente</button>':'<span></span>'}<div style="display:flex;gap:8px"><button class="ed-b gl" id="ed-can">Cancelar</button><button class="ed-b" id="ed-ok">${ed?'Guardar':'Agregar'}</button></div></div>`);
    ov.querySelector('#ed-can').onclick=cerrarModal;
    const fc=ov.querySelector('#ed-fc'), fp=ov.querySelector('#ed-fprev'), prev=()=>{ fp.setAttribute('style',fp.getAttribute('style').replace(/;?--rc:.*$/,'')+';'+rbVars(rbTema(fc.value))); };
    fc.addEventListener('input',prev); ov.querySelectorAll('[data-ton]').forEach(b=>b.onclick=()=>{ fc.value=b.dataset.ton; prev(); }); prev();
    ov.querySelector('#ed-fn').addEventListener('input',e=>{ fp.querySelector('b').textContent=e.target.value||'Nombre del medio'; });
    if(ed) ov.querySelector('#ed-borrar').onclick=()=>borrar('polen_edu_fuentes', f.id, f.nombre);
    const q=ov.querySelector('#ed-fq'); if(q) q.onclick=async()=>{ const r=await S().rpc('polen_edu_fuente_feed',{p_fuente:f.id,p_url:''}); if(r.error){ err(r.error.message); return; } ED.conFeed.delete(f.id); cerrarModal(); aviso('Enlace privado quitado'); };
    ov.querySelector('#ed-ok').onclick=async e=>{
      const b=e.currentTarget, nombre=val(ov,'ed-fn').trim(), sitio=val(ov,'ed-fs').trim();
      if(!nombre){ err('Ponle nombre'); return; } if(!url(sitio)){ err('Pega el enlace del sitio'); return; }
      b.disabled=true; b.textContent='Guardando…';
      try{
        const fila={ nombre, editor:val(ov,'ed-fe').trim()||null, sitio:url(sitio), descripcion:val(ov,'ed-fd').trim()||null, color:val(ov,'ed-fc'), cache_at:null };
        let id=f.id;
        if(ed){ const r=await S().from('polen_edu_fuentes').update(fila).eq('id',id); if(r.error) throw r.error; }
        else { fila.orden=ED.fuentes.length; const r=await S().from('polen_edu_fuentes').insert(fila).select('id').single(); if(r.error) throw r.error; id=r.data.id; }
        const feed=val(ov,'ed-ff').trim(); if(feed){ const r=await S().rpc('polen_edu_fuente_feed',{p_fuente:id,p_url:feed}); if(r.error) throw r.error; }
        cerrarModal(); aviso(ed?'Fuente actualizada':'Fuente agregada'); delete ED.radar[id]; ED.radarListo=false; await cargar(); pintar(); cargarRadar(true);
      }catch(x){ console.error(x); err('No se pudo guardar: '+(x.message||x)); b.disabled=false; b.textContent=ed?'Guardar':'Agregar'; }
    };
  }

  const coincide = (o,campos) => { const q=ED.q.trim().toLowerCase(); return !q || campos.some(k=>String(o[k]||'').toLowerCase().includes(q)); };

  function pintar(){
    const root=document.getElementById('ed-root'); if(!root) return;
    const adm=puede();
    const nuevas=ED.sugs.filter(s=>s.estado==='nueva').length;
    const cursos=ED.cursos.filter(c=>coincide(c,['titulo','plataforma','categoria','descripcion']));
    const libros=ED.libros.filter(l=>coincide(l,['titulo','autor','categoria','sinopsis']));
    const mias=ED.sugs.filter(s=>s.miembro===yo());
    root.innerHTML = `
      <div class="ed-top">
        <div><p class="ed-sub" style="margin:0;font-size:15px">Los cursos que tenemos comprados, cómo entrar y lo que vale la pena leer.</p></div>
        <div class="ed-acc">
          <input class="ed-search" id="ed-q" type="search" placeholder="Buscar curso, libro o tema" value="${esc(ED.q)}" aria-label="Buscar">
          ${adm?`<button class="ed-b gl" data-a="sugs">Sugerencias ${nuevas?`<span class="ed-badge">${nuevas}</span>`:''}</button>
          <button class="ed-b gl" data-a="ref">+ Referente</button><button class="ed-b gl" data-a="libro">+ Libro</button><button class="ed-b" data-a="curso">+ Curso</button>`:''}
        </div>
      </div>
      <section class="ed-sec" id="ed-radar" style="margin-top:6px"></section>
      <section class="ed-sec">
        <div class="ed-sech"><h2 class="ed-h2">Cursos<span class="ed-cnt">${cursos.length}</span></h2></div>
        <div class="ed-row">${cursos.length ? cursos.map((c,i)=>tarjeta(c,i)).join('') : `<div class="ed-vacio">${ED.q?'No hay cursos con esa búsqueda.':(adm?'Todavía no hay cursos. Agrega el primero con «+ Curso».':'Todavía no hay cursos aquí. Pronto los admins los van a subir.')}</div>`}</div>
      </section>
      <section class="ed-sec">
        <div class="ed-sech"><h2 class="ed-h2">Tu librería<span class="ed-cnt">${libros.length}</span></h2>
          <div style="display:flex;align-items:center;gap:14px;flex-wrap:wrap">${ED.vista==='portadas'?`<label class="ed-sw2"><input type="checkbox" id="ed-portema" ${ED.porTema?'checked':''}><span></span>Separar por tema</label>`:''}<div class="ed-tog" role="tablist"><button class="${ED.vista==='lomos'?'on':''}" data-v="lomos">Lomos</button><button class="${ED.vista==='portadas'?'on':''}" data-v="portadas">Portadas</button></div></div></div>
        ${libros.length ? (ED.vista==='lomos' ? lomos(libros) : portadas(libros)) : `<div class="ed-vacio">${ED.q?'No hay libros con esa búsqueda.':'La librería está vacía por ahora.'}</div>`}
      </section>
      ${(()=>{ const R=(ED.refs||[]).filter(r=>coincide(r,['nombre','disciplina','pais'])); if(!R.length && (ED.q||!adm)) return '';
        const fl=d=>`<button class="ed-gar" data-gs="${d}" aria-label="${d<0?'Anteriores':'Siguientes'}"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d<0?'M15 6l-6 6 6 6':'M9 6l6 6-6 6'}"/></svg></button>`;
        return `<section class="ed-sec">
        <div class="ed-sech"><h2 class="ed-h2">Referentes<span class="ed-cnt">los que nos inspiran afuera</span></h2>${R.length>1?`<div style="display:flex;gap:8px">${fl(-1)}${fl(1)}</div>`:''}</div>
        ${R.length?`<div class="ed-gal" id="ed-gal">${R.map(refCard).join('')}</div>`:`<div class="ed-vacio">Agrega el primer referente con «+ Referente».</div>`}
      </section>`; })()}
      <section class="ed-sec">
        <div class="ed-sug">
          <div style="display:flex;flex-direction:column;gap:6px;max-width:560px"><h2 class="ed-h2">¿Te falta algo para aprender?</h2>
          <p style="margin:0;font-size:14px;color:#4A505C;line-height:1.5">Un curso, un libro, un artículo o un medio: cuéntanos cuál y para qué te serviría. Los admins lo revisan y, si se suma, aparece aquí arriba.</p></div>
          <button class="ed-b" data-a="sugerir">Sugerir algo</button>
        </div>
        ${mias.length?`<div class="ed-mis"><div class="ed-catt" style="margin:8px 0 0 6px">Tus sugerencias</div>${mias.slice(0,6).map(s=>`<div class="ed-mi">${tiposTxt(s)?`<span class="ed-tps">${esc(tiposTxt(s))}</span>`:''}<a href="${esc(url(s.link))}" target="_blank" rel="noopener">${esc(s.link)}</a>${s.respuesta?`<span style="color:#4A505C;font-size:12.5px;max-width:40%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap" title="${esc(s.respuesta)}">${esc(s.respuesta)}</span>`:''}<span class="ed-est ${s.estado}">${EST[s.estado]||s.estado}</span></div>`).join('')}</div>`:''}
      </section>`;
    const q=root.querySelector('#ed-q'); q.oninput=()=>{ ED.q=q.value; const p=q.selectionStart; pintar(); const n=document.getElementById('ed-q'); n.focus(); try{ n.setSelectionRange(p,p); }catch(e){} };
    root.querySelectorAll('[data-v]').forEach(b=>b.onclick=()=>{ ED.vista=b.dataset.v; pintar(); });
    root.querySelectorAll('[data-a]').forEach(b=>b.onclick=()=>{ const a=b.dataset.a; if(a==='curso') formCurso(); if(a==='libro') formLibro(); if(a==='sugerir') formSugerir(); if(a==='ref') formRef(); if(a==='sugs') verSugerencias(); });
    pintarRadar();
    root.querySelectorAll('[data-ec]').forEach(b=>b.onclick=e=>{ e.preventDefault(); e.stopPropagation(); formCurso(ED.cursos.find(c=>c.id===b.dataset.ec)); });
    root.querySelectorAll('[data-er]').forEach(b=>b.onclick=e=>{ e.preventDefault(); e.stopPropagation(); formRef(ED.refs.find(c=>c.id===b.dataset.er)); });
    { const g=root.querySelector('#ed-gal'); if(g){
      const btn=[...root.querySelectorAll('[data-gs]')], est=()=>{ const m=g.scrollWidth-g.clientWidth-2; btn.forEach(b=>{ b.disabled=b.dataset.gs<0?g.scrollLeft<=2:g.scrollLeft>=m; }); g.classList.toggle('fl',g.scrollLeft>4); g.classList.toggle('fr',g.scrollLeft<m); };
      btn.forEach(b=>b.onclick=()=>{ const w=(g.querySelector('.ed-ref')||{}).offsetWidth||300; g.scrollBy({left:(+b.dataset.gs)*(w+16)*2,behavior:'smooth'}); });
      g.addEventListener('scroll',est,{passive:true}); requestAnimationFrame(est);
      let dn=null, mov=false; g.addEventListener('pointerdown',e=>{ if(e.pointerType!=='mouse'||e.button!==0) return; dn={x:e.clientX,s:g.scrollLeft}; mov=false; });
      window.addEventListener('pointermove',e=>{ if(!dn) return; const dx=e.clientX-dn.x; if(Math.abs(dx)>5){ mov=true; g.classList.add('drag'); } if(mov) g.scrollLeft=dn.s-dx; });
      window.addEventListener('pointerup',()=>{ if(!dn) return; dn=null; setTimeout(()=>g.classList.remove('drag'),0); });
      g.addEventListener('click',e=>{ if(mov){ e.preventDefault(); e.stopPropagation(); mov=false; } },true);
    } }
    root.querySelectorAll('[data-el]').forEach(b=>b.onclick=e=>{ e.preventDefault(); e.stopPropagation(); formLibro(ED.libros.find(c=>c.id===b.dataset.el)); });
    root.querySelectorAll('[data-lb]').forEach(b=>{ const abre=()=>vistaLibro(ED.libros.find(c=>c.id===b.dataset.lb)); b.onclick=abre; b.onkeydown=e=>{ if(e.key==='Enter'||e.key===' '){ e.preventDefault(); abre(); } }; });
    { const pt=root.querySelector('#ed-portema'); if(pt) pt.onchange=()=>{ ED.porTema=pt.checked; pintar(); }; }
    root.querySelectorAll('[data-cp]').forEach(b=>b.onclick=()=>copiar(b));
  }
  const EST = { nueva:'En revisión', comprado:'Comprado', ahora_no:'Ahora no', ya_tenemos:'Ya lo tenemos' };

  function refCard(r,i){
    const img=r.imagen_path&&ED.urls[r.imagen_path], u=url(r.url), x=+(r.img_x??50), y=+(r.img_y??50), z=+(r.img_zoom??1);
    const tag=u?'a':'div', attrs=u?`href="${esc(u)}" target="_blank" rel="noopener"`:'';
    return `<${tag} class="ed-ref" ${attrs} style="--c:${esc(r.color||'#1C1F23')};animation-delay:${Math.min(i,8)*60}ms">
      ${img?`<img src="${esc(img)}" alt="" loading="lazy" draggable="false" style="object-position:${x}% ${y}%;transform:scale(${z});transform-origin:${x}% ${y}%">`:`<span class="ed-ref-ini">${esc((r.nombre||'').slice(0,1))}</span>`}
      <span class="ed-ref-bl"></span>
      ${r.disciplina?`<span class="ed-ref-k">${esc(r.disciplina)}</span>`:''}
      <span class="ed-ref-t"><b>${esc(r.nombre)}</b>${r.pais||u?`<span>${esc(r.pais||'')}${u?`<i aria-hidden="true"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M7 17L17 7M9 7h8v8"/></svg></i>`:''}</span>`:''}</span>
      ${puede()?`<button class="ed-edit" data-er="${r.id}" aria-label="Editar referente" title="Editar referente">${ICO.edit}</button>`:''}
    </${tag}>`;
  }
  function formRef(r){
    const ed=!!r; r=r||{ color:'#1C1F23' };
    const ov=modal(`<h3>${ed?'Editar referente':'Nuevo referente'}</h3>
      <label class="ed-f">Nombre<input id="ed-rn" value="${esc(r.nombre)}" placeholder="Ej. Pentagram"></label>
      <div class="ed-2"><label class="ed-f">Qué hace <small>(opcional)</small><input id="ed-rd" value="${esc(r.disciplina)}" placeholder="Estudio de branding, diseñador…"></label>
      <label class="ed-f">País o ciudad <small>(opcional)</small><input id="ed-rp" value="${esc(r.pais)}" placeholder="Londres"></label></div>
      <label class="ed-f">Link <small>(web, Instagram, Behance…)</small><input id="ed-ru" type="url" value="${esc(r.url)}" placeholder="https://…"></label>
      ${htmlImagen('Imagen de fondo','Color si no hay imagen')}
      <div class="ed-foot">${ed?'<button class="ed-del" id="ed-borrar">Mover a la papelera</button>':'<span></span>'}
        <div style="display:flex;gap:8px"><button class="ed-b gl" id="ed-can">Cancelar</button><button class="ed-b" id="ed-ok">${ed?'Guardar cambios':'Agregar referente'}</button></div></div>`);
    const img=campoImagen(ov, r.imagen_path&&ED.urls[r.imagen_path], r, '3 / 4');
    zonaArrastre(ov, f=>{ if(esImagen(f)){ img.setFile(f); return true; } return false; });
    ov.querySelector('#ed-can').onclick=cerrarModal;
    if(ed) ov.querySelector('#ed-borrar').onclick=()=>borrar('polen_edu_referentes', r.id, r.nombre);
    ov.querySelector('#ed-ok').onclick=async e=>{
      const b=e.currentTarget, nombre=val(ov,'ed-rn').trim(), u=val(ov,'ed-ru').trim(); if(!nombre){ err('Ponle nombre al referente'); return; }
      b.disabled=true; b.textContent='Guardando…';
      try{
        const fila={ nombre, disciplina:val(ov,'ed-rd').trim()||null, pais:val(ov,'ed-rp').trim()||null, url:u?(url(u)||u):null };
        if(img.file){ fila.imagen_path=await subirImagen(img.file); }
        Object.assign(fila, img.campos()); if(img.color) fila.color=img.color;
        if(ed){ const q=await S().from('polen_edu_referentes').update(fila).eq('id',r.id); if(q.error) throw q.error; }
        else { fila.orden=(ED.refs||[]).length; const q=await S().from('polen_edu_referentes').insert(fila); if(q.error) throw q.error; }
        cerrarModal(); aviso(ed?'Referente actualizado':'Referente agregado'); await cargar(); pintar();
      }catch(x){ console.error(x); err('No se pudo guardar: '+(x.message||x)); b.disabled=false; b.textContent=ed?'Guardar cambios':'Agregar referente'; }
    };
  }
  function tarjeta(c,i){
    const t=tono(c.color||'#8A94A6', c.color_fijo), img=c.imagen_path&&ED.urls[c.imagen_path], u=url(c.url);
    let acc='';
    const abrir = u ? `<a class="ed-open" href="${esc(u)}" target="_blank" rel="noopener">Abrir curso <span class="ar"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg></span></a>` : '';
    if(c.acceso==='google'){
      const cg=c.cuenta_google||CUENTA_DEF;
      acc=`<div class="ed-cred"><div class="ed-via">${ICO.g} Entra con Google</div>
        <div class="ed-cr"><span class="ed-cv">${esc(cg)}</span><button class="ed-cp" data-cp="txt" data-v="${esc(cg)}" data-tip="Copiado" aria-label="Copiar" title="Copiar">${ICO.copy}</button></div>
        <div class="ed-foot2">${abrir}</div></div>`;
    } else if(c.acceso==='clave'){
      const tiene=ED.conClave.has(c.id);
      acc=`<div class="ed-cred">
        ${c.usuario?`<div class="ed-cr"><span class="ed-cl">Usuario</span><span class="ed-cv">${esc(c.usuario)}</span><button class="ed-cp" data-cp="txt" data-v="${esc(c.usuario)}" data-tip="Copiado" aria-label="Copiar" title="Copiar">${ICO.copy}</button></div>`:''}
        ${tiene?`<div class="ed-cr"><span class="ed-cl">Clave</span><span class="ed-cv" style="letter-spacing:.14em">••••••••</span><button class="ed-cp" data-cp="clave" data-id="${c.id}" data-tip="Copiado" aria-label="Copiar" title="Copiar">${ICO.copy}</button></div>`:''}
        <div class="ed-foot2">${abrir}</div></div>`;
    } else if(u){
      acc=`<div class="ed-cred"><div class="ed-foot2" style="margin-top:0">${abrir}</div></div>`;
    }
    const ini=String(c.titulo||'?').trim().slice(0,1).toUpperCase();
    return `<article class="ed-card ${t.dk?'dk':''}" style="--ink:${t.ink};--sh:${t.sh}66;background:linear-gradient(165deg,${t.a} 0%,${t.b} 100%);animation-delay:${Math.min(i,8)*50}ms">
      ${puede()?`<button class="ed-edit" data-ec="${c.id}" title="Editar curso" aria-label="Editar curso">${ICO.edit}</button>`:''}
      <div class="ed-img">${img?pic(img,c):`<div class="ed-ph">${esc(ini)}</div>`}</div>
      ${c.plataforma||c.categoria?`<div class="ed-pl">${esc([c.plataforma,c.categoria].filter(Boolean).join(' · '))}</div>`:''}
      <div class="ed-ti">${esc(c.titulo)}</div>
      ${c.descripcion?`<div class="ed-de">${esc(c.descripcion)}</div>`:''}
      ${acc}
    </article>`;
  }
  const pic = (src,o) => { const x=+(o.img_x??50), y=+(o.img_y??50), z=+(o.img_zoom??1); return `<img class="ed-pic" src="${esc(src)}" alt="" loading="lazy" style="object-position:${x}% ${y}%;transform:scale(${z});transform-origin:${x}% ${y}%">`; };
  function genCover(l){ return `<div class="ed-gen"><b>${esc(l.titulo)}</b><i>${esc(l.autor||'')}</i></div>`; }
  function lomos(libros){
    const alt=l=>{ let h=0; for(const ch of String(l.id)) h=(h*31+ch.charCodeAt(0))>>>0; return 230+(h%50); };
    return `<div class="ed-shelf">${libros.map(l=>{ const t=tono(l.color||'#8A94A6', l.color_fijo), img=l.portada_path&&ED.urls[l.portada_path], H=alt(l);
      return `<div class="ed-bk" role="button" tabindex="0" data-lb="${l.id}" title="${esc(l.titulo)}${l.autor?' — '+esc(l.autor):''}" style="--c:${t.a};--ink:${t.ink};--wc:${Math.round(H*0.7)}px;height:${H}px">
        <div class="sp"><span>${esc(l.titulo)}</span></div>
        <div class="cv">${img?pic(img,l):genCover(l)}</div>
        ${puede()?`<button class="ed-edit" style="top:8px;right:8px;width:28px;height:28px" data-el="${l.id}" aria-label="Editar">${ICO.edit}</button>`:''}</div>`; }).join('')}</div><div class="ed-plank"></div>`;
  }
  function portada(l){
    const t=tono(l.color||'#8A94A6', l.color_fijo), img=l.portada_path&&ED.urls[l.portada_path];
    return `<div class="ed-cover" role="button" tabindex="0" data-lb="${l.id}" title="${esc(l.titulo)}" style="--c:${t.a};--ink:${t.ink}">${img?pic(img,l):genCover(l)}<span class="ed-tipo">${({libro:'Libro',articulo:'Artículo',material:'Material'})[l.tipo]||'Libro'}</span>${puede()?`<button class="ed-edit" data-el="${l.id}" aria-label="Editar" style="top:8px;right:8px;width:30px;height:30px">${ICO.edit}</button>`:''}</div>`;
  }
  function portadas(libros){
    if(!ED.porTema) return `<div class="ed-cat"><div class="ed-covers" style="flex-wrap:wrap;row-gap:30px">${libros.map(portada).join('')}</div><div class="ed-plank"></div></div>`;
    const cats={}; libros.forEach(l=>{ const k=l.categoria||'Sin tema'; (cats[k]=cats[k]||[]).push(l); });
    return Object.keys(cats).sort((a,b)=>a==='Sin tema'?1:b==='Sin tema'?-1:a.localeCompare(b)).map(k=>`<div class="ed-cat"><div class="ed-catt">${esc(k)}</div>
      <div class="ed-covers">${cats[k].map(portada).join('')}</div><div class="ed-plank"></div></div>`).join('');
  }
  // Vista previa de un libro: portada, sinopsis y botón para abrirlo
  function vistaLibro(l){
    if(!l) return; const t=tono(l.color||'#8A94A6', l.color_fijo), img=l.portada_path&&ED.urls[l.portada_path];
    const ues=l.archivo_path&&ED.urls[l.archivo_path], uen=l.archivo_en_path&&ED.urls[l.archivo_en_path];
    let pref='es'; try{ pref=localStorage.getItem('polen_ed_idioma')||'es'; }catch(e){}
    const idi = (ues&&uen) ? pref : (uen?'en':'es');
    const u = (idi==='en'?uen:ues) || ues || uen || url(l.url);
    const archivo = !!(ues||uen);
    const ARR='<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';
    const selIdioma = (ues&&uen) ? `<div class="ed-idi" role="tablist" aria-label="Idioma"><span class="b"></span><button role="tab" data-idi="es" class="${idi==='es'?'on':''}">Español</button><button role="tab" data-idi="en" class="${idi==='en'?'on':''}">English</button></div>`
      : (archivo ? `<span class="ed-est" style="background:#F1F2EC">${uen?'Solo en inglés':'Solo en español'}</span>` : '');
    const ov=modal(`<div class="ed-prevl">
      <div class="ed-cover" style="--c:${t.a};--ink:${t.ink};width:180px;height:252px;flex:none;cursor:default;transform:none">${img?pic(img,l):genCover(l)}</div>
      <div style="display:flex;flex-direction:column;gap:10px;min-width:0;flex:1">
        <div style="display:flex;gap:6px;flex-wrap:wrap"><span class="ed-est">${({libro:'Libro',articulo:'Artículo',material:'Material'})[l.tipo]||'Libro'}</span>${l.categoria?`<span class="ed-est" style="background:#D7F59A">${esc(l.categoria)}</span>`:''}</div>
        <h3 style="padding:0">${esc(l.titulo)}</h3>
        ${l.autor?`<div style="font-size:14px;color:#4A505C;margin-top:-6px">${esc(l.autor)}</div>`:''}
        <div style="font-size:14.5px;line-height:1.6;color:#2A2E35;white-space:pre-wrap;max-height:300px;overflow:auto">${l.sinopsis?esc(l.sinopsis):'<span style="color:#5F6570">Todavía no tiene sinopsis.</span>'}</div>
        <div style="display:flex;gap:8px;margin-top:auto;padding-top:6px;flex-wrap:wrap;align-items:center">${selIdioma}${u?`<a class="ed-b" id="ed-abrir" href="${esc(u)}" target="_blank" rel="noopener" style="text-decoration:none">${archivo?(idi==='en'&&ues&&uen?'Open book':'Abrir libro'):'Ir al enlace'} ${ARR}</a>`:'<span style="font-size:13px;color:#5F6570">Sin archivo ni enlace todavía.</span>'}
        ${puede()?`<button class="ed-b gl" id="ed-ed">Editar</button>`:''}</div>
      </div></div>`, true);
    const e=ov.querySelector('#ed-ed'); if(e) e.onclick=()=>formLibro(l);
    const sw=ov.querySelector('.ed-idi');
    if(sw){ const ball=sw.querySelector('.b'), ab=ov.querySelector('#ed-abrir');
      const mover=(bt,anim)=>{ if(!anim) ball.style.transition='none'; ball.style.width=bt.offsetWidth+'px'; ball.style.transform=`translateX(${bt.offsetLeft-4}px)`; if(!anim){ void ball.offsetWidth; ball.style.transition=''; } };
      requestAnimationFrame(()=>mover(sw.querySelector('button.on'),false));
      sw.querySelectorAll('[data-idi]').forEach(bt=>bt.onclick=()=>{ const k=bt.dataset.idi; sw.querySelectorAll('[data-idi]').forEach(x=>x.classList.toggle('on',x===bt)); mover(bt,true);
        try{ localStorage.setItem('polen_ed_idioma',k); }catch(e){}
        ab.href = k==='en'?uen:ues; ab.innerHTML=(k==='en'?'Open book ':'Abrir libro ')+ARR; }); }
  }

  async function copiar(b){
    let v=b.dataset.v;
    if(b.dataset.cp==='clave'){ b.disabled=true; const r=await S().rpc('polen_edu_clave',{p_curso:b.dataset.id}); b.disabled=false; if(r.error||!r.data){ err('No pude traer la clave'); return; } v=r.data; }
    try{ await navigator.clipboard.writeText(v); }
    catch(e){ const t=document.createElement('textarea'); t.value=v; t.style.position='fixed'; t.style.opacity='0'; document.body.appendChild(t); t.select(); try{ document.execCommand('copy'); }catch(_){} t.remove(); }
    b.classList.add('ok'); b.innerHTML=ICO.check; clearTimeout(b._t); b._t=setTimeout(()=>{ b.classList.remove('ok'); b.innerHTML=ICO.copy; },1600);
  }

  // ── Ventanas
  function modal(html, ancho){
    cerrarModal(); const ov=document.createElement('div'); ov.className='ed-ov'; ov.id='ed-ov';
    ov.innerHTML=`<div class="ed-mod ${ancho?'ancho':''}" role="dialog" aria-modal="true"><button class="ed-x" aria-label="Cerrar">✕</button>${html}</div>`;
    document.body.appendChild(ov);
    ov.addEventListener('mousedown',e=>{ if(e.target===ov) cerrarModal(); });
    ov.querySelector('.ed-x').onclick=cerrarModal;
    ov._k=e=>{ if(e.key==='Escape') cerrarModal(); }; document.addEventListener('keydown',ov._k);
    return ov;
  }
  function cerrarModal(){ const o=document.getElementById('ed-ov'); if(o){ document.removeEventListener('keydown',o._k); o.remove(); } }
  const val = (ov,id) => (ov.querySelector('#'+id)||{}).value||'';

  // Arrastrar y soltar archivos sobre toda la ventana
  function zonaArrastre(ov, manejar){
    const mod=ov.querySelector('.ed-mod'); let n=0;
    const tieneArchivos=e=>[...(e.dataTransfer&&e.dataTransfer.types||[])].includes('Files');
    ov.addEventListener('dragenter',e=>{ if(!tieneArchivos(e)) return; e.preventDefault(); n++; mod.classList.add('dz'); });
    ov.addEventListener('dragover',e=>{ if(!tieneArchivos(e)) return; e.preventDefault(); e.dataTransfer.dropEffect='copy'; });
    ov.addEventListener('dragleave',()=>{ n=Math.max(0,n-1); if(!n) mod.classList.remove('dz'); });
    ov.addEventListener('drop',e=>{ if(!tieneArchivos(e)) return; e.preventDefault(); n=0; mod.classList.remove('dz'); [...e.dataTransfer.files].forEach(f=>{ if(!manejar(f)) err('No reconozco «'+f.name+'». Usa una imagen'+(manejar.libro?', un PDF o un EPUB':'')); }); });
  }
  const esImagen=f=>/^image\//.test(f.type);
  const esLibro=f=>/\.(pdf|epub)$/i.test(f.name)||/^application\/(pdf|epub\+zip)$/.test(f.type);
  async function subirImagen(file){
    const ext=(file.name.split('.').pop()||'jpg').toLowerCase().replace(/[^a-z0-9]/g,'')||'jpg';
    const path=`${new Date().getFullYear()}/${Date.now()}-${Math.random().toString(36).slice(2,8)}.${ext}`;
    const tipo=file.type || (ext==='pdf'?'application/pdf':ext==='epub'?'application/epub+zip':undefined);
    const r=await S().storage.from(BUCKET).upload(path, file, { contentType:tipo, upsert:false });
    if(r.error) throw r.error; return path;
  }
  function campoImagen(ov, actual, o, ratio){
    o=o||{}; const st={ file:null, color:o.color||null, fijo:!!o.color_fijo, auto:null, pal:[], x:+(o.img_x??50), y:+(o.img_y??50), z:+(o.img_zoom??1), src:actual||null };
    const inp=ov.querySelector('#ed-file'), box=ov.querySelector('.ed-crop'), sw=ov.querySelector('#ed-sw'), zr=ov.querySelector('#ed-z'), tx=ov.querySelector('#ed-ftx');
    box.style.aspectRatio=ratio; const rn=ratio.split('/').map(Number); if(rn[0]/rn[1]<1){ box.style.width='190px'; box.style.alignSelf='center'; }
    const pinta=()=>{ box.innerHTML = st.src ? `<img class="ed-pic" src="${esc(st.src)}" alt="" draggable="false" style="object-position:${st.x}% ${st.y}%;transform:scale(${st.z});transform-origin:${st.x}% ${st.y}%"><div class="ed-ch"></div>` : '<div class="ed-vac">Todavía no hay imagen</div>'; zr.value=st.z; zr.disabled=!st.src; tx.textContent = st.src ? 'Cambiar imagen' : 'Elegir imagen'; };
    const cols=ov.querySelector('#ed-cols'), pk=ov.querySelector('#ed-pk');
    const pintaCols=()=>{
      const sel=c=>st.color&&c&&st.color.toLowerCase()===c.toLowerCase();
      cols.innerHTML = (st.auto?`<button type="button" class="ed-swb ${!st.fijo?'on':''}" data-auto="1" title="Automático: el que más se repite en la imagen"><span class="ed-sw" style="background:${st.auto}"></span>Auto</button>`:'')
        + st.pal.slice(1).map(c=>`<button type="button" class="ed-swb ${st.fijo&&sel(c)?'on':''}" data-c="${c}" title="${c}"><span class="ed-sw" style="background:${c}"></span></button>`).join('')
        + (st.fijo&&st.color&&!st.pal.some(sel)?`<button type="button" class="ed-swb on" title="${esc(st.color)}"><span class="ed-sw" style="background:${esc(st.color)}"></span></button>`:'');
      cols.querySelectorAll('[data-auto]').forEach(b=>b.onclick=()=>{ st.fijo=false; st.color=st.auto; pintaCols(); });
      cols.querySelectorAll('[data-c]').forEach(b=>b.onclick=()=>{ st.fijo=true; st.color=b.dataset.c; pintaCols(); });
      if(st.color) pk.value=st.color;
      const tt=tono(st.color||'#8A94A6', st.fijo); sw.style.background=`linear-gradient(165deg,${tt.a},${tt.b})`; sw.style.color=tt.ink;
    };
    pk.oninput=()=>{ st.fijo=true; st.color=pk.value; pintaCols(); };
    const leerPaleta=async src=>{ const r=await colorDeImagen(src); st.auto=r.c; st.pal=r.pal; if(!st.fijo) st.color=r.c; pintaCols(); };
    pintaCols(); if(st.src) leerPaleta(st.src);
    pinta();
    ov.querySelector('#ed-pick').onclick=()=>inp.click();
    st.setFile=async f=>{ if(!f) return; if(!/^image\//.test(f.type)){ err('Eso no es una imagen'); return; } if(f.size>8*1024*1024){ err('La imagen pesa más de 8 MB'); return; }
      st.file=f; st.src=URL.createObjectURL(f); st.x=50; st.y=50; st.z=1; st.fijo=false; pinta(); await leerPaleta(st.src); };
    inp.onchange=()=>{ st.setFile(inp.files[0]); inp.value=''; };
    zr.oninput=()=>{ st.z=+zr.value; const im=box.querySelector('img'); if(im) im.style.transform=`scale(${st.z})`; };
    let d=null;
    box.addEventListener('pointerdown',e=>{ if(!st.src) return; d={ px:e.clientX, py:e.clientY, x:st.x, y:st.y, w:box.clientWidth, h:box.clientHeight }; box.setPointerCapture(e.pointerId); box.classList.add('drag'); });
    box.addEventListener('pointermove',e=>{ if(!d) return; const k=1/Math.max(0.2,st.z-1+0.6);
      st.x=Math.max(0,Math.min(100,d.x-(e.clientX-d.px)/d.w*100*k)); st.y=Math.max(0,Math.min(100,d.y-(e.clientY-d.py)/d.h*100*k));
      const im=box.querySelector('img'); if(im){ im.style.objectPosition=`${st.x}% ${st.y}%`; im.style.transformOrigin=`${st.x}% ${st.y}%`; } });
    const fin=()=>{ d=null; box.classList.remove('drag'); }; box.addEventListener('pointerup',fin); box.addEventListener('pointercancel',fin);
    box.addEventListener('wheel',e=>{ if(!st.src) return; e.preventDefault(); st.z=Math.max(1,Math.min(3,st.z-e.deltaY*0.002)); zr.value=st.z; zr.oninput(); },{passive:false});
    st.campos=()=>({ img_x:Math.round(st.x*10)/10, img_y:Math.round(st.y*10)/10, img_zoom:Math.round(st.z*100)/100 });
    return st;
  }
  const htmlImagen = (lbl, colLbl) => `<div class="ed-f">${lbl} <small>Puedes soltar la imagen aquí. Arrástrala para moverla y usa el zoom para encuadrarla.</small>
      <div class="ed-crop"></div>
      <div class="ed-zoom"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="11" cy="11" r="6"/><path d="M20 20l-4.5-4.5M8.5 11h5"/></svg><input id="ed-z" type="range" min="1" max="3" step="0.01" value="1" aria-label="Zoom"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="11" cy="11" r="6"/><path d="M20 20l-4.5-4.5M8.5 11h5M11 8.5v5"/></svg></div>
      <div style="display:flex;align-items:center;gap:10px;font-weight:400"><button type="button" class="ed-b gl sm" id="ed-pick"><span id="ed-ftx">Elegir imagen</span></button></div>
      <div style="display:flex;flex-direction:column;gap:8px;margin-top:6px">${colLbl||'Color'} <small>«Auto» toma el color que más se repite. También puedes elegir otro de la imagen o uno propio.</small>
        <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;font-weight:400"><span class="ed-prev" id="ed-sw">Aa</span><span id="ed-cols" style="display:contents"></span>
        <label class="ed-swb" title="Elegir otro color" style="cursor:pointer"><span class="ed-sw" style="background:conic-gradient(#F2641A,#F7DC1F,#5BD08A,#3FBFAF,#2E86DE,#7B61FF,#E04FC0,#F2641A)"></span>Otro<input type="color" id="ed-pk" style="position:absolute;opacity:0;width:0;height:0;border:0;padding:0"></label></div></div>
      <input type="file" id="ed-file" accept="image/png,image/jpeg,image/webp,image/gif" hidden></div>`;

  function formCurso(c){
    const ed=!!c; c=c||{ acceso:'google', cuenta_google:CUENTA_DEF };
    const ov=modal(`<h3>${ed?'Editar curso':'Nuevo curso'}</h3>
      <label class="ed-f">Nombre del curso<input id="ed-ti" value="${esc(c.titulo)}" placeholder="Ej. Tipografía para marcas"></label>
      <div class="ed-2"><label class="ed-f">Plataforma<input id="ed-pl" value="${esc(c.plataforma)}" placeholder="Domestika, Skillshare…"></label>
      <label class="ed-f">Tema<input id="ed-ca" value="${esc(c.categoria)}" placeholder="Branding, Motion…"></label></div>
      <label class="ed-f">Link del curso<input id="ed-u" type="url" value="${esc(c.url)}" placeholder="https://…"></label>
      <label class="ed-f">Sinopsis <small>(opcional · de qué trata el curso)</small><textarea id="ed-de" rows="3" placeholder="Qué vas a aprender y para qué te sirve">${esc(c.descripcion)}</textarea></label>
      ${htmlImagen('Imagen del curso','Color de la tarjeta')}
      <div class="ed-f">¿Cómo se entra?
        <div class="ed-seg">
          <label><input type="radio" name="ed-acc" value="google" ${c.acceso==='google'?'checked':''}> Con Google</label>
          <label><input type="radio" name="ed-acc" value="clave" ${c.acceso==='clave'?'checked':''}> Usuario y clave</label>
          <label><input type="radio" name="ed-acc" value="libre" ${c.acceso==='libre'?'checked':''}> Sin cuenta</label>
        </div></div>
      <div id="ed-bg"><label class="ed-f">Cuenta de Google<input id="ed-cg" value="${esc(c.cuenta_google||CUENTA_DEF)}"></label></div>
      <div id="ed-bc" class="ed-2"><label class="ed-f">Usuario<input id="ed-us" value="${esc(c.usuario)}" autocomplete="off"></label>
        <label class="ed-f">Clave ${ed&&ED.conClave.has(c.id)?'<small>(vacío = no cambiar)</small>':''}<input id="ed-cl" type="password" autocomplete="new-password" placeholder="${ed&&ED.conClave.has(c.id)?'••••••••':''}"></label></div>
      <div class="ed-foot">${ed?'<button class="ed-del" id="ed-borrar">Mover a la papelera</button>':'<span></span>'}
        <div style="display:flex;gap:8px"><button class="ed-b gl" id="ed-can">Cancelar</button><button class="ed-b" id="ed-ok">${ed?'Guardar cambios':'Agregar curso'}</button></div></div>`);
    const img=campoImagen(ov, c.imagen_path&&ED.urls[c.imagen_path], c, '266 / 170');
    zonaArrastre(ov, f=>{ if(esImagen(f)){ img.setFile(f); return true; } return false; });
    const modo=()=>{ const m=(ov.querySelector('[name=ed-acc]:checked')||{}).value; ov.querySelector('#ed-bg').style.display=m==='google'?'':'none'; ov.querySelector('#ed-bc').style.display=m==='clave'?'':'none'; };
    ov.querySelectorAll('[name=ed-acc]').forEach(r=>r.onchange=modo); modo();
    ov.querySelector('#ed-can').onclick=cerrarModal;
    if(ed) ov.querySelector('#ed-borrar').onclick=()=>borrar('polen_edu_cursos', c.id, c.titulo);
    ov.querySelector('#ed-ok').onclick=async e=>{
      const b=e.currentTarget, titulo=val(ov,'ed-ti').trim(); if(!titulo){ err('Ponle nombre al curso'); return; }
      const acceso=(ov.querySelector('[name=ed-acc]:checked')||{}).value||'google';
      b.disabled=true; b.textContent='Guardando…';
      try{
        const fila={ titulo, plataforma:val(ov,'ed-pl').trim()||null, categoria:val(ov,'ed-ca').trim()||null, url:val(ov,'ed-u').trim()||null, descripcion:val(ov,'ed-de').trim()||null,
          acceso, cuenta_google: acceso==='google' ? (val(ov,'ed-cg').trim()||CUENTA_DEF) : null, usuario: acceso==='clave' ? (val(ov,'ed-us').trim()||null) : null, updated_at:new Date().toISOString() };
        if(img.file){ fila.imagen_path=await subirImagen(img.file); }
        Object.assign(fila, img.campos());
        if(img.color) fila.color=img.color; fila.color_fijo=!!img.fijo;
        let id=c.id;
        if(ed){ const r=await S().from('polen_edu_cursos').update(fila).eq('id',id); if(r.error) throw r.error; }
        else { fila.creado_por=yo(); fila.orden=ED.cursos.length; const r=await S().from('polen_edu_cursos').insert(fila).select('id').single(); if(r.error) throw r.error; id=r.data.id; }
        const cl=val(ov,'ed-cl');
        if(acceso==='clave' && cl){ const r=await S().rpc('polen_edu_guardar_clave',{p_curso:id,p_clave:cl}); if(r.error) throw r.error; }
        if(acceso!=='clave' && ED.conClave.has(id)){ await S().rpc('polen_edu_guardar_clave',{p_curso:id,p_clave:''}); }
        cerrarModal(); aviso(ed?'Curso actualizado':'Curso agregado'); await cargar(); pintar();
      }catch(x){ console.error(x); err('No se pudo guardar: '+(x.message||x)); b.disabled=false; b.textContent=ed?'Guardar cambios':'Agregar curso'; }
    };
  }

  function formLibro(l){
    const ed=!!l; l=l||{ tipo:'libro' };
    const ov=modal(`<h3>${ed?'Editar':'Agregar a la librería'}</h3>
      <label class="ed-f">Título<input id="ed-ti" value="${esc(l.titulo)}"></label>
      <div class="ed-2"><label class="ed-f">Autor<input id="ed-au" value="${esc(l.autor)}"></label>
      <label class="ed-f">Tipo<select id="ed-tp"><option value="libro">Libro</option><option value="articulo">Artículo</option><option value="material">Material</option></select></label></div>
      <div class="ed-2"><label class="ed-f">Tema <small>(clasifica la librería)</small><input id="ed-ca" value="${esc(l.categoria)}" placeholder="Branding, Estrategia…" list="ed-temas"><datalist id="ed-temas">${[...new Set(ED.libros.map(x=>x.categoria).filter(Boolean))].map(t=>`<option value="${esc(t)}">`).join('')}</datalist></label>
      <label class="ed-f">Link<input id="ed-u" type="url" value="${esc(l.url)}" placeholder="https://…"></label></div>
      <label class="ed-f">Sinopsis <small>(los chicos la ven antes de abrirlo)</small><textarea id="ed-sn" rows="4" placeholder="De qué trata y por qué vale la pena leerlo">${esc(l.sinopsis)}</textarea></label>
      <div class="ed-f">Archivo del libro <small>(opcional · PDF o EPUB hasta 100 MB · sube una versión o las dos; puedes soltarlas en esta ventana)</small>
        ${[['es','Español','archivo_path','archivo_nombre'],['en','Inglés','archivo_en_path','archivo_en_nombre']].map(([k,t,p,n])=>`<div class="ed-file" data-slot="${k}"><span class="ic">${l[p]?'✓':k.toUpperCase()}</span><div style="flex:1;min-width:0"><div class="nm" style="font-size:13.5px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${l[p]?esc(l[n]||'Archivo subido'):'Versión en '+t.toLowerCase()}</div><div style="font-size:12px;color:#5F6570">${t}</div></div>
          <button type="button" class="ed-b gl sm" data-quitar="${k}" style="${l[p]?'':'display:none'}">Quitar</button><button type="button" class="ed-b gl sm" data-pick="${k}">${l[p]?'Cambiar':'Elegir'}</button><input type="file" data-in="${k}" accept=".pdf,.epub,application/pdf,application/epub+zip" hidden></div>`).join('')}
        <button type="button" class="ed-swap" id="ed-swap"><svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 4v16M3 8l4-4 4 4M17 20V4M13 16l4 4 4-4"/></svg>Intercambiar idiomas</button></div>
      ${htmlImagen('Portada <small>(si no subes una, se genera con el título)</small>','Color del lomo')}
      <div class="ed-foot">${ed?'<button class="ed-del" id="ed-borrar">Mover a la papelera</button>':'<span></span>'}
        <div style="display:flex;gap:8px"><button class="ed-b gl" id="ed-can">Cancelar</button><button class="ed-b" id="ed-ok">${ed?'Guardar cambios':'Agregar'}</button></div></div>`);
    ov.querySelector('#ed-tp').value=l.tipo||'libro';
    const img=campoImagen(ov, l.portada_path&&ED.urls[l.portada_path], ed?l:{ color:'#5B6CFF', color_fijo:true }, '150 / 210');
    // Cada idioma: {file: archivo nuevo, path/nombre: lo ya subido} (null = sin archivo)
    const slot={ es:{ file:null, path:l.archivo_path||null, nombre:l.archivo_nombre||null }, en:{ file:null, path:l.archivo_en_path||null, nombre:l.archivo_en_nombre||null } };
    const pintaSlot=k=>{ const el=ov.querySelector(`[data-slot="${k}"]`), x=slot[k], hay=!!(x.file||x.path), t=k==='es'?'español':'inglés';
      el.querySelector('.ic').textContent = x.file ? (/\.epub$/i.test(x.file.name)?'EPUB':'PDF') : (x.path?'✓':k.toUpperCase());
      el.querySelector('.nm').textContent = x.file ? x.file.name+' · '+(x.file.size/1048576).toFixed(1)+' MB' : (x.path ? (x.nombre||'Archivo subido') : 'Versión en '+t);
      el.querySelector('[data-quitar]').style.display = hay?'':'none'; el.querySelector('[data-pick]').textContent = hay?'Cambiar':'Elegir'; };
    const ponArchivo=(f,k)=>{ if(f.size>100*1024*1024){ err('El archivo pesa más de 100 MB'); return; }
      if(!k) k = !(slot.es.file||slot.es.path) ? 'es' : !(slot.en.file||slot.en.path) ? 'en' : 'es';
      slot[k].file=f; pintaSlot(k);
      const ti=ov.querySelector('#ed-ti'); if(!ti.value.trim()) ti.value=f.name.replace(/\.(pdf|epub)$/i,'').replace(/[_-]+/g,' ').trim(); };
    ['es','en'].forEach(k=>{ const el=ov.querySelector(`[data-slot="${k}"]`);
      el.querySelector('[data-pick]').onclick=()=>el.querySelector('[data-in]').click();
      el.querySelector('[data-in]').onchange=e=>{ const f=e.target.files[0]; if(f) ponArchivo(f,k); e.target.value=''; };
      el.querySelector('[data-quitar]').onclick=()=>{ slot[k]={ file:null, path:null, nombre:null }; pintaSlot(k); }; });
    ov.querySelector('#ed-swap').onclick=()=>{ const a=slot.es; slot.es=slot.en; slot.en=a; pintaSlot('es'); pintaSlot('en'); };
    const manejarLibro=f=>{ if(esImagen(f)){ img.setFile(f); return true; } if(esLibro(f)){ ponArchivo(f); return true; } return false; }; manejarLibro.libro=true;
    zonaArrastre(ov, manejarLibro);
    ov.querySelector('#ed-can').onclick=cerrarModal;
    if(ed) ov.querySelector('#ed-borrar').onclick=()=>borrar('polen_edu_libros', l.id, l.titulo);
    ov.querySelector('#ed-ok').onclick=async e=>{
      const b=e.currentTarget, titulo=val(ov,'ed-ti').trim(); if(!titulo){ err('Ponle título'); return; }
      b.disabled=true; b.textContent='Guardando…';
      try{
        const fila={ titulo, autor:val(ov,'ed-au').trim()||null, tipo:val(ov,'ed-tp')||'libro', categoria:val(ov,'ed-ca').trim()||null, url:val(ov,'ed-u').trim()||null, sinopsis:val(ov,'ed-sn').trim()||null, updated_at:new Date().toISOString() };
        for(const [k,p,n] of [['es','archivo_path','archivo_nombre'],['en','archivo_en_path','archivo_en_nombre']]){
          const x=slot[k];
          if(x.file){ b.textContent='Subiendo '+(k==='es'?'español':'inglés')+'…'; fila[p]=await subirImagen(x.file); fila[n]=x.file.name; }
          else { fila[p]=x.path; fila[n]=x.path?x.nombre:null; }
        }
        b.textContent='Guardando…';
        if(img.file){ fila.portada_path=await subirImagen(img.file); }
        if(img.color){ fila.color=img.color; fila.color_fijo=!!img.fijo; }
        Object.assign(fila, img.campos());
        if(ed){ const r=await S().from('polen_edu_libros').update(fila).eq('id',l.id); if(r.error) throw r.error; }
        else { fila.creado_por=yo(); fila.orden=ED.libros.length; const r=await S().from('polen_edu_libros').insert(fila); if(r.error) throw r.error; }
        cerrarModal(); aviso(ed?'Actualizado':'Agregado a la librería'); await cargar(); pintar();
      }catch(x){ console.error(x); err('No se pudo guardar: '+(x.message||x)); b.disabled=false; b.textContent=ed?'Guardar cambios':'Agregar'; }
    };
  }

  function borrar(tabla, id, titulo){
    const ov=modal(`<h3>¿Mover a la papelera?</h3><p style="margin:0;font-size:14px;color:#4A505C;line-height:1.5">«${esc(titulo)}» deja de verse en Educación. Se puede recuperar desde la base si hace falta.</p>
      <div class="ed-foot"><span></span><div style="display:flex;gap:8px"><button class="ed-b gl" id="ed-can">Cancelar</button><button class="ed-b" id="ed-ok" style="background:#C0392B">Mover a la papelera</button></div></div>`);
    ov.querySelector('#ed-can').onclick=cerrarModal;
    ov.querySelector('#ed-ok').onclick=async()=>{ const r=await S().from(tabla).update({deleted_at:new Date().toISOString()}).eq('id',id); if(r.error){ err('No se pudo: '+r.error.message); return; } cerrarModal(); aviso('Movido a la papelera'); await cargar(); pintar(); };
  }

  const SUG_TIPOS=[['curso','Curso'],['libro','Libro'],['articulo','Artículo'],['medio','Medio'],['otro','Otro']];
  function tiposTxt(s){ const t=(s.tipos||[]).map(k=>k==='otro'?(s.tipo_otro||'Otro'):((SUG_TIPOS.find(x=>x[0]===k)||[])[1]||k)); return t.join(' · '); }
  function formSugerir(){
    const ov=modal(`<h3>Sugerir algo</h3>
      <div class="ed-f">¿Qué es? <small>(puedes elegir varios)</small>
        <div class="ed-tpp" role="group" aria-label="Tipo de sugerencia">${SUG_TIPOS.map(([k,l])=>`<button type="button" class="ed-tp" data-tp="${k}" aria-pressed="false">${l}</button>`).join('')}</div>
        <input id="ed-to" placeholder="¿Qué es? Ej.: podcast, plantilla, conferencia…" style="display:none;margin-top:8px"></div>
      <label class="ed-f">Link<input id="ed-u" type="url" placeholder="https://…"></label>
      <label class="ed-f">¿Por qué lo quieres?<textarea id="ed-p" rows="3" placeholder="Qué te llamó la atención, qué te falta aprender…"></textarea></label>
      <label class="ed-f">¿Para qué crees que va a servir?<textarea id="ed-s" rows="3" placeholder="En qué proyectos o marcas lo usarías"></textarea></label>
      <label class="ed-f">Información adicional <small>(opcional: precio, duración, si es urgente…)</small><textarea id="ed-i" rows="2"></textarea></label>
      <div class="ed-foot"><span></span><div style="display:flex;gap:8px"><button class="ed-b gl" id="ed-can">Cancelar</button><button class="ed-b" id="ed-ok">Enviar sugerencia</button></div></div>`);
    ov.querySelector('#ed-can').onclick=cerrarModal;
    const sel=new Set(), to=ov.querySelector('#ed-to');
    ov.querySelectorAll('[data-tp]').forEach(b=>b.onclick=()=>{ const k=b.dataset.tp; sel.has(k)?sel.delete(k):sel.add(k); b.classList.toggle('on',sel.has(k)); b.setAttribute('aria-pressed',sel.has(k)?'true':'false'); to.style.display=sel.has('otro')?'':'none'; if(sel.has('otro')) to.focus(); });
    ov.querySelector('#ed-ok').onclick=async e=>{
      const link=val(ov,'ed-u').trim(), p=val(ov,'ed-p').trim(), s=val(ov,'ed-s').trim(), otro=to.value.trim();
      if(!sel.size){ err('Elige qué es: curso, libro, artículo, medio u otro'); return; }
      if(sel.has('otro')&&!otro){ err('Cuéntanos qué es en «Otro»'); to.focus(); return; }
      if(!link||!url(link)){ err('Pega el link'); return; } if(!p){ err('Cuéntanos por qué lo quieres'); return; } if(!s){ err('Cuéntanos para qué serviría'); return; }
      const b=e.currentTarget; b.disabled=true; b.textContent='Enviando…';
      const r=await S().from('polen_edu_sugerencias').insert({ link, porque:p, paraque:s, info:val(ov,'ed-i').trim()||null, tipos:SUG_TIPOS.map(x=>x[0]).filter(k=>sel.has(k)), tipo_otro:sel.has('otro')?otro:null });
      if(r.error){ err('No se pudo enviar: '+r.error.message); b.disabled=false; b.textContent='Enviar sugerencia'; return; }
      ov.querySelector('.ed-mod').innerHTML=`<div class="ed-ok"><span><svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#1C1F23" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></span>
        <h3 style="padding:0">¡Gracias! Ya llegó</h3><p style="margin:0;font-size:14px;color:#4A505C;line-height:1.5;max-width:340px">Los admins revisan tu sugerencia. Verás la respuesta aquí en Educación, en «Tus sugerencias».</p>
        <button class="ed-b" style="margin-top:8px" id="ed-listo">Listo</button></div>`;
      ov.querySelector('#ed-listo').onclick=cerrarModal;
      await cargar(); pintar();
    };
  }

  function verSugerencias(){
    const L=ED.sugs, f=d=>{ try{ return new Date(d).toLocaleDateString('es-EC',{day:'numeric',month:'short'}); }catch(e){ return ''; } };
    const item=s=>`<div class="ed-si" data-id="${s.id}">
      <div style="display:flex;justify-content:space-between;gap:10px;align-items:center"><b>${esc(nombreDe(s.miembro))} <span style="font-weight:400;color:#5F6570">· ${f(s.created_at)}</span></b><span class="ed-est ${s.estado}">${EST[s.estado]}</span></div>
      ${tiposTxt(s)?`<span class="ed-tps">${esc(tiposTxt(s))}</span>`:''}<a href="${esc(url(s.link))}" target="_blank" rel="noopener">${esc(s.link)}</a>
      <div><div class="q">Por qué lo quiere</div>${esc(s.porque)}</div>
      <div><div class="q">Para qué serviría</div>${esc(s.paraque)}</div>
      ${s.info?`<div><div class="q">Información adicional</div>${esc(s.info)}</div>`:''}
      ${s.estado==='nueva'?`<input class="ed-r" placeholder="Nota para la persona (opcional)" style="height:40px;border-radius:14px;border:1px solid rgba(28,31,35,.12);padding:0 12px;font:inherit;font-size:13px">
      <div style="display:flex;gap:6px;flex-wrap:wrap"><button class="ed-b sm" data-r="comprado">Comprado</button><button class="ed-b sm gl" data-r="ya_tenemos">Ya lo tenemos</button><button class="ed-b sm gl" data-r="ahora_no">Ahora no</button></div>`
      : (s.respuesta?`<div style="color:#4A505C"><div class="q">Respuesta</div>${esc(s.respuesta)}</div>`:'')}
    </div>`;
    const nuevas=L.filter(s=>s.estado==='nueva'), viejas=L.filter(s=>s.estado!=='nueva');
    const ov=modal(`<h3>Sugerencias</h3>
      <div class="ed-sl">${nuevas.length?nuevas.map(item).join(''):'<div class="ed-vacio" style="padding:20px">No hay sugerencias nuevas.</div>'}</div>
      ${viejas.length?`<div class="ed-catt" style="margin:10px 0 0 4px">Respondidas</div><div class="ed-sl">${viejas.slice(0,30).map(item).join('')}</div>`:''}`, true);
    ov.querySelectorAll('[data-r]').forEach(b=>b.onclick=async()=>{
      const box=b.closest('.ed-si'), id=box.dataset.id, nota=(box.querySelector('.ed-r')||{}).value||'';
      box.querySelectorAll('button').forEach(x=>x.disabled=true);
      const r=await S().from('polen_edu_sugerencias').update({ estado:b.dataset.r, respuesta:nota.trim()||null, revisado_por:yo(), revisado_at:new Date().toISOString() }).eq('id',id);
      if(r.error){ err('No se pudo: '+r.error.message); box.querySelectorAll('button').forEach(x=>x.disabled=false); return; }
      aviso('Respuesta guardada'); await cargar(); pintar(); verSugerencias();
    });
  }

  window.EDU = { abrir:()=>window.goToEducacion(), recargar:async()=>{ await cargar(); pintar(); }, _tono:tono };
})();
