/*!
 * Reportes · Estudio, Personas, Domos, Atrasos, Rúbrica y datos (Polen System) — solo admin y PM
 * Versión 1.0.0 — mudanza tal cual desde index.html (v655): misma pantalla, mismos datos, misma lógica.
 * Se descarga la primera vez que un admin o PM abre Reportes (el gancho window.RP de index.html la carga al vuelo).
 * Pinta dentro de #rp-host (#page-reportes2) en un Shadow DOM con sus propios estilos.
 * Usa de index.html: goTo, sbAuth, _polenAviso, showStatus, window.RACHA (pestaña Racha),
 *   window.MATCH (pestaña Match de domos), window._rpIrA y window._rpVistaPM.
 * Expone: window.RP (abrir, irTab, go, vistaPM, datosMatch…). Match de domos lee RP.datosMatch().
 */
/* ══════════════════════════════════════════════════════════════════════════════
   📊 REPORTES (v589) — Estudio · Personas · Domos · Atrasos · Rúbrica y datos
   Solo admin y PM (lo controla la base: polen_reporte_datos / RLS).
   Datos: cronogramas (polen_crono), marcas activas + archivadas, rúbricas de
   Best Brand (polen_rubricas) y ajustes del equipo (polen_reporte_ajustes).
   Vive dentro de un Shadow DOM para que sus estilos no choquen con el resto.
   ══════════════════════════════════════════════════════════════════════════════ */
(function(){
  const S = {tab:'estudio', sel:null, rkVista:'todos', domoVista:'mapa', domoSinEsp:false, catPer:null};
  let RAW=null, root=null, host=null, M=null;
  const CRITERIOS=['Concepto','Identidad visual','Identidad verbal','Diferenciación','Aplicabilidad','Presentación','Trascendencia'];
  const ROL_DEF={'Concepto':'ambos','Identidad visual':'dis','Identidad verbal':'red','Diferenciación':'ambos','Aplicabilidad':'dis','Presentación':'ambos','Trascendencia':'ambos'};
  const PESO_DEF={completa:1,completa_naming:1.2,rebranding:1,empaque:.5,estrategia:.5,merch:.3,naming:.3,audiovisual:0};
  const pad=n=>String(n).padStart(2,'0');
  const iso=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
  const D_=s=>{ const [y,m,d]=s.split('-').map(Number); return new Date(y,m-1,d||1); };
  function diasHab(a,b,pz){ let n=0; const d=D_(a), z=D_(b); while(d<=z){ const w=d.getDay(); if(w>0&&w<6 && !pz.some(([p,q])=>d>=p&&d<=q)) n++; d.setDate(d.getDate()+1);} return n; }
  const RE_REHACER=/no le gust|otra propuesta|segunda reuni|2\.0|2 veces|varios cambios|corregir|nueva actividad|rondas de cambios|nuevos nombres/i;
  const RE_CLIENTE=/client|feriad|pausa|viaje|disponib|firma|retom|reu|agend|inici|onboarding|contrato|calendario|legal|cuadr|ocupado/i;
  function tipoPorNombre(n){ const l=(n||'').toLowerCase();
    if(/empaque|packaging/.test(l)) return 'empaque'; if(/estrategia|campa/.test(l)) return 'estrategia';
    if(/merch|halloween|navidad/.test(l)) return 'merch'; if(/video|audiovisual/.test(l)) return 'audiovisual'; return 'completa'; }

  function preparar(raw){
    const hoyD=new Date(), anio=hoyD.getFullYear(), hoy=anio+'-'+pad(hoyD.getMonth()+1);
    const meses=[]; for(let m=1;m<=hoyD.getMonth()+1;m++) meses.push(anio+'-'+pad(m));
    const mr=[]; for(let k=6;k>=1;k--){ const d=new Date(anio,hoyD.getMonth()-k,1); mr.push(d.getFullYear()+'-'+pad(d.getMonth()+1)); }
    const aj=raw.ajustes||{}, cfg=aj.config||{};
    const mem={}; (raw.miembros||[]).forEach(m=>mem[m.id]=m);
    const corto=id=>{ const m=mem[id]; if(!m) return null; const n=(m.nombre||'').trim(); return n.includes(' ')? (m.apodo||n.split(' ')[0]) : n; };
    const idDe={}; Object.keys(mem).forEach(id=>{ const c=corto(id); if(c) idDe[c]=id; });
    const especial={}; Object.entries(cfg.especiales||{}).forEach(([id,l])=>{ const c=corto(id); if(c) especial[c]=l; });
    const inactivos=Object.values(mem).filter(m=>!m.active).map(m=>corto(m.id));
    const colores={}; const pal=['#5b3fa8','#0f8f83','#c0487a','#d07a1f','#3b7fc4','#2f6b4f','#b8481b','#4a4fb5','#8a6408','#7a3f8f','#2b8a9e','#a3477b','#9b3d3d','#55606b','#1f6fa8','#6b4f2a'];
    Object.keys(mem).sort().forEach((id,i)=>{ colores[corto(id)]=pal[i%pal.length]; });
    const cr=raw.crono||{};
    // marcas: activas + archivadas + rescatadas (cronograma sin marca, con nombre en ajustes)
    const lista=[]; const vistos=new Set();
    (raw.marcas||[]).forEach(b=>{ if(!b.id||vistos.has(b.id)) return; vistos.add(b.id); lista.push(b); });
    Object.keys(aj).filter(k=>k.startsWith('marca:')).forEach(k=>{ const id=k.slice(6); if(vistos.has(id)||!cr[id]||!aj[k].nombre) return; vistos.add(id); lista.push({s:'rec',id,name:aj[k].nombre,ind:'',m1:null,m2:null,pausas:[],log:[]}); });
    const rubPorMarca={}; const soloRub=[];
    (raw.rubricas||[]).forEach(r=>{ const R={mes:r.mes,total:+r.total,sc:r.scores||{}}; if(r.brand_id) rubPorMarca[r.brand_id]=R; else soloRub.push(Object.assign({marca:r.nombre},R)); });
    const brands=[];
    lista.forEach(b=>{
      const a=aj['marca:'+b.id]||{}; if(a.excluir) return;
      const tipo=a.tipo||tipoPorNombre(b.name); if(tipo==='audiovisual') return;
      const c=cr[b.id]; if(!c) return;
      const [n,d,i,f,mk0]=c; const mk={}; Object.entries(mk0||{}).forEach(([k,v])=>{ if(k>=anio+'-01' && k<=hoy) mk[k]=v; });
      const ms=Object.keys(mk).sort(); if(!ms.length) return;
      const src=b.s; const conf=a.conf||null;
      const entregada = a.entregada!=null? !!a.entregada : (src==='x' || (src==='rec' && conf!=='nada' && d/n>=0.4));
      const ult=ms[ms.length-1];
      const ini = i < anio+'-01-01' ? ms[0]+'-01' : i;
      let fin = f.slice(0,7)<=ult ? f : ult+'-28';
      if(fin > anio+'-12-31' && src==='x') fin = ult+'-28';
      const pz=(Array.isArray(b.pausas)?b.pausas:[]).filter(p=>p&&p.start&&p.end).map(p=>[D_(p.start),D_(p.end)]);
      const finCalc = entregada ? fin : (fin>iso(hoyD)? iso(hoyD) : fin);
      const dur=diasHab(ini, finCalc, pz), pausa=diasHab(ini, finCalc, [])-dur;
      const expo={}; meses.forEach(m=>{ const a0=D_(m+'-01'), z=new Date(a0.getFullYear(),a0.getMonth()+1,0); const lo=new Date(Math.max(a0,D_(ini))), hi=new Date(Math.min(z,D_(finCalc))); let k=0; const x=new Date(lo); while(x<=hi){ if(!pz.some(([p,q])=>x>=p&&x<=q)) k++; x.setDate(x.getDate()+1);} if(k) expo[m]=k/z.getDate(); });
      const cs=a.causas||{};
      const logs=(Array.isArray(b.log)?b.log:[]).filter(l=>l&&l.tipo==='atraso').map((l,ix)=>{ const r=l.razon||'(sin razón)'; const id=l.id||('i'+ix);
        const auto = (pz.length && /retom|pausa/i.test(r)) ? 'pausa' : RE_REHACER.test(r) ? 'rehacer' : RE_CLIENTE.test(r) ? 'cliente' : 'equipo';
        return {id, d:Number(l.deltaWD)||0, r, c: cs[id]||auto}; });
      brands.push({ id:b.id, name:a.nombre||b.name||'(sin nombre)', ind:b.ind||'', red:corto(a.red||b.m1), dis:corto(a.dis||b.m2), src, conf,
        ini:ini.slice(0,7), fin:finCalc.slice(0,7), entregada, mesEnt: entregada? ult : null,
        av:Object.fromEntries(ms.map(m=>[m, mk[m]/n])), dur, pausa, expo, logs, tipo,
        pausada:!!a.sinRitmo, complicado:!!a.complicado, puntMan: (a.puntMan===true||a.puntMan===false)? a.puntMan : null,
        pausaActual: src==='a' && String(b.paused)==='true', rub: rubPorMarca[b.id]||null });
      if(!brands[brands.length-1].rub) delete brands[brands.length-1].rub;
    });
    return { brands, soloRub, crit:CRITERIOS, rol:Object.assign({},ROL_DEF,cfg.rol||{}), pesos:Object.assign({},PESO_DEF,cfg.pesos||{}),
      especial, inactivos, colores, idDe, hoy, meses, mr, anio };
  }

  const CSS = "\n:host{--ink:#1C1F23;--soft:#6B7078;--mute:#9AA0A6;--line:rgba(28,31,35,.08);--card:rgba(255,255,255,.76);\n--red:#8E6BD8;--dis:#2DC3B3;--sh:#9AA0A6;--good:#1E9E6A;--warn:#E8622A;--gold:#D9A21B}\n*{box-sizing:border-box}\n:host{display:block;font-family:Aspekta,system-ui,sans-serif;color:var(--ink)}\n\n.wrap{max-width:1440px;margin:0 auto;padding:6px 34px 80px 38px}\n.top{display:flex;align-items:center;gap:16px;flex-wrap:wrap;margin-bottom:6px}\n.top h1{font-weight:250;font-size:42px;letter-spacing:-.035em;margin:0}\n.badge{font-size:12px;background:var(--ink);color:#fff;border-radius:999px;padding:5px 11px}\n.tabs{display:flex;gap:4px;background:rgba(255,255,255,.7);backdrop-filter:blur(14px);border-radius:999px;padding:5px;margin-left:auto;box-shadow:0 6px 18px rgba(28,31,35,.05)}\n.tabs button{border:0;background:none;font:inherit;font-size:14px;padding:9px 16px;border-radius:999px;cursor:pointer;color:var(--soft)}\n.tabs button.on{background:var(--ink);color:#fff}.tabs button:not(.on):hover{background:#fff;color:var(--ink)}\n.sub{color:var(--soft);font-size:14.5px;margin:4px 0 20px}\n.card{background:var(--card);backdrop-filter:blur(22px);-webkit-backdrop-filter:blur(22px);border:1px solid rgba(255,255,255,.9);border-radius:28px;padding:20px 22px;box-shadow:0 10px 30px -18px rgba(28,31,35,.22);min-width:0}\n.card h2{font-size:17px;font-weight:650;margin:0;letter-spacing:-.01em}\n.hd{display:flex;align-items:center;gap:10px;margin-bottom:14px;flex-wrap:wrap}.hd .r{margin-left:auto;display:flex;gap:6px;align-items:center}\n.muted{color:var(--soft);font-size:13px}\n.g{display:grid;gap:16px}\n.kpis{grid-template-columns:repeat(4,1fr);margin-bottom:16px}\n.kpi{min-height:116px;display:flex;flex-direction:column;justify-content:space-between}\n.kpi .t{font-size:13.5px;color:var(--soft)}.kpi .v{font-size:40px;font-weight:250;letter-spacing:-.03em;line-height:1}\n.kpi .v small{font-size:14px;color:var(--soft);margin-left:6px;letter-spacing:0}\n.kpi.dark{background:linear-gradient(140deg,#1C1F23 0%,#2a2f35 60%,#5b3fa8 150%);color:#fff;border:0}.kpi.dark .t{color:rgba(255,255,255,.7)}.kpi.dark small{color:rgba(255,255,255,.6)!important}\n.av{width:32px;height:32px;border-radius:50%;display:inline-grid;place-items:center;font-size:12.5px;font-weight:650;color:#fff;flex:none}\n.pill{display:inline-flex;align-items:center;gap:5px;font-size:12px;border-radius:999px;padding:3px 9px;background:rgba(28,31,35,.06);color:var(--soft);white-space:nowrap}\n.pill.red{background:rgba(142,107,216,.14);color:#5b3fa8}.pill.dis{background:rgba(45,195,179,.16);color:#0f7f74}\n.pill.good{background:rgba(30,158,106,.13);color:#127a50}.pill.warn{background:rgba(232,98,42,.13);color:#b8481b}.pill.gold{background:rgba(217,162,27,.16);color:#8a6408}\ntable{width:100%;border-collapse:collapse;font-size:14px}\nth{text-align:left;font-weight:400;color:var(--soft);font-size:12.5px;padding:8px 10px;border-bottom:1px solid var(--line);white-space:nowrap}\ntd{padding:10px;border-bottom:1px solid var(--line);vertical-align:middle}\ntr.click{cursor:pointer}tr.click:hover td{background:rgba(255,255,255,.7)}\n.num{text-align:right;font-variant-numeric:tabular-nums;white-space:nowrap}\n.bar{height:8px;border-radius:99px;background:rgba(28,31,35,.07);overflow:hidden;min-width:60px}.bar i{display:block;height:100%;border-radius:99px;background:var(--ink)}\n.score{font-weight:650;font-variant-numeric:tabular-nums}\n.chart{display:flex;align-items:flex-end;gap:10px;height:190px;padding-top:24px}\n.col{flex:1;display:flex;flex-direction:column;align-items:center;gap:6px;height:100%;justify-content:flex-end;position:relative}\n.col .b{width:100%;max-width:44px;border-radius:12px 12px 6px 6px;background:var(--ink);position:relative;transition:height .5s}\n.col .b.act{background:repeating-linear-gradient(135deg,rgba(28,31,35,.25) 0 5px,rgba(28,31,35,.12) 5px 10px)}\n.col .n{font-size:13px;font-weight:650}.col .m{font-size:12px;color:var(--soft)}\n.col .s{position:absolute;top:-2px;font-size:11px;color:var(--soft)}\n.leg{display:flex;gap:14px;font-size:12.5px;color:var(--soft);align-items:center}.leg i{display:inline-block;width:10px;height:10px;border-radius:3px;margin-right:5px;vertical-align:-1px}\n.alert{display:flex;gap:14px;align-items:center;background:rgba(217,162,27,.12);border:1px solid rgba(217,162,27,.3);border-radius:20px;padding:14px 18px;margin-bottom:16px;font-size:14px}\n.alert b{font-weight:650}.alert button{margin-left:auto}\n.btn{border:0;background:var(--ink);color:#fff;font:inherit;font-size:13.5px;font-weight:650;padding:10px 16px;border-radius:999px;cursor:pointer}\n.btn.ghost{background:rgba(255,255,255,.9);color:var(--ink);border:1px solid var(--line);font-weight:400}\n.seg{display:inline-flex;background:rgba(28,31,35,.06);border-radius:999px;padding:3px}.seg button{border:0;background:none;font:inherit;font-size:12.5px;padding:5px 11px;border-radius:999px;cursor:pointer;color:var(--soft)}.seg button.on{background:#fff;color:var(--ink);box-shadow:0 2px 6px rgba(0,0,0,.06)}\n/* persona */\n.ppl{display:flex;gap:8px;flex-wrap:wrap;margin-bottom:16px}\n.ppl button{display:flex;align-items:center;gap:8px;border:1px solid var(--line);background:rgba(255,255,255,.75);border-radius:999px;padding:4px 14px 4px 4px;font:inherit;font-size:13.5px;cursor:pointer}\n.ppl button.on{background:var(--ink);color:#fff;border-color:var(--ink)}\n.ppl .av{width:28px;height:28px;font-size:11px}\n.hero{background:linear-gradient(150deg,#1C1F23 0%,#262a31 55%,#3b2b6e 130%);color:#fff;border:0;display:flex;flex-direction:column;gap:18px;position:relative;overflow:hidden}\n.hero .av{width:64px;height:64px;font-size:22px;border:2px solid rgba(255,255,255,.2)}\n.hero .nm{font-size:30px;font-weight:250;letter-spacing:-.02em}\n.hero .idx{font-size:76px;font-weight:100;letter-spacing:-.05em;line-height:.9}\n.hero .idx small{font-size:16px;font-weight:400;color:rgba(255,255,255,.55);letter-spacing:0}\n.hero .lb{font-size:12.5px;color:rgba(255,255,255,.6)}\n.hero .mini{display:grid;grid-template-columns:1fr 1fr;gap:10px}\n.hero .mini div{background:rgba(255,255,255,.07);border-radius:16px;padding:10px 12px}\n.hero .mini b{display:block;font-size:22px;font-weight:250}\n.ring{position:absolute;right:-60px;top:-60px;width:220px;height:220px;border-radius:50%;border:1px solid rgba(255,255,255,.08)}\n.ring:after{content:\"\";position:absolute;inset:30px;border-radius:50%;border:1px solid rgba(255,255,255,.06)}\n.crit{display:grid;grid-template-columns:130px 1fr 44px;gap:10px;align-items:center;font-size:13.5px;margin:9px 0}\n.crit .tr{position:relative;height:10px;border-radius:99px;background:rgba(28,31,35,.07)}\n.crit .tr i{position:absolute;left:0;top:0;bottom:0;border-radius:99px}\n.crit .tr em{position:absolute;top:-4px;width:2px;height:18px;background:var(--ink);border-radius:2px}\n.rank{display:flex;align-items:center;gap:12px;padding:11px 0;border-bottom:1px solid var(--line)}\n.rank:last-child{border:0}\n.rank .pos{width:26px;height:26px;border-radius:50%;display:grid;place-items:center;font-size:12px;font-weight:650;background:rgba(28,31,35,.06)}\n.rank .pos.p1{background:var(--gold);color:#fff}\n.rank .info{flex:1;min-width:0}.rank .info b{font-weight:650;font-size:14px}.rank .info div{font-size:12.5px;color:var(--soft)}\n.tip{font-size:12.5px;color:var(--soft);background:rgba(28,31,35,.04);border-radius:14px;padding:10px 12px;margin-top:12px;line-height:1.45}\n.lento{display:flex;gap:12px;align-items:center;padding:10px 0;border-bottom:1px solid var(--line)}.lento:last-child{border:0}\n.lento .d{font-size:26px;font-weight:250;width:58px;letter-spacing:-.02em}\n.lento .d small{font-size:11px;color:var(--soft);display:block;letter-spacing:0;margin-top:-2px}\n.lento .info{flex:1;font-size:13px;color:var(--soft)}.lento .info b{color:var(--ink);font-weight:650;font-size:14px;display:block}\n.mejora{display:flex;gap:10px;align-items:flex-start;padding:10px 0;border-bottom:1px solid var(--line);font-size:13.5px;line-height:1.4}.mejora:last-child{border:0}\n.mejora .ic{width:26px;height:26px;border-radius:9px;display:grid;place-items:center;flex:none;font-size:13px}\n.heat td.c{text-align:center;font-weight:650;border-radius:10px;padding:12px 6px}\nselect{font:inherit;font-size:13px;border:1px solid var(--line);border-radius:999px;padding:6px 10px;background:#fff}\n.rolecell{cursor:pointer;user-select:none}\n.foot{font-size:12.5px;color:var(--soft);margin-top:18px;text-align:center}\n@media(max-width:1100px){.kpis{grid-template-columns:1fr 1fr}.two,.three,.pg{grid-template-columns:1fr!important}}\n\n.pchart{width:100%;height:auto;display:block}\n.kpi.ent .v{font-size:52px;font-weight:100;margin:2px 0 4px}\n.kpi.ent .eq{font-size:11.5px;color:rgba(255,255,255,.75);border:1px solid rgba(255,255,255,.18);border-radius:999px;padding:3px 9px}\n.kpi.ent .sub2{display:flex;gap:16px;font-size:12.5px;color:rgba(255,255,255,.62)}\n.kpi.ent .sub2 i{display:inline-block;width:7px;height:7px;border-radius:50%;margin-right:6px;vertical-align:1px}\n@keyframes baja{from{opacity:0;transform:translateY(-6px)}to{opacity:1;transform:none}}\n.pchart text{font-family:Aspekta,system-ui,sans-serif}\n.ritmo{display:flex;align-items:baseline;gap:8px}.ritmo b{font-size:44px;font-weight:250;letter-spacing:-.03em}\n.sem{display:inline-block;width:10px;height:10px;border-radius:50%;margin-right:6px}\n.grp{font-size:12.5px;color:var(--soft);padding:14px 10px 6px;text-transform:uppercase;letter-spacing:.06em}\ninput.nm{font:inherit;font-size:13.5px;border:1px solid var(--line);border-radius:10px;padding:6px 9px;width:100%;background:#fff;font-weight:650}\n.conf{font-size:11px;border-radius:999px;padding:2px 8px;white-space:nowrap}\n.conf.ok{background:rgba(30,158,106,.13);color:#127a50}.conf.cal{background:rgba(59,158,221,.14);color:#1f6fa8}.conf.prob{background:rgba(217,162,27,.16);color:#8a6408}.conf.nada{background:rgba(232,98,42,.13);color:#b8481b}\n.top .tabs{margin-left:0}.top{margin-bottom:14px}\n.kpi .sub2{display:flex;gap:16px;font-size:12.5px;color:var(--soft)}\n.cargando{padding:60px;text-align:center;color:var(--soft)}\n.btn.vpm{margin-left:auto}\n.sub{display:none}\n.card{background:rgba(255,255,255,.84);border:1px solid rgba(255,255,255,.95);border-radius:30px;box-shadow:0 24px 48px -36px rgba(28,31,35,.35)}\n.card h2{font-size:16px;font-weight:650}\n.avisito{display:flex;justify-content:flex-end;margin:-6px 0 12px}\n.avisito button{font:inherit;font-size:12.5px;border:1px solid rgba(28,31,35,.08);background:rgba(255,255,255,.75);border-radius:999px;padding:7px 14px;cursor:pointer;color:var(--soft);display:flex;align-items:center;gap:8px}\n.avisito button i{width:7px;height:7px;border-radius:50%;background:#E8A21B;display:inline-block}\n.avisito button span{color:var(--ink)}\n.kpi{position:relative;overflow:hidden;min-height:168px;gap:2px;justify-content:flex-start}\n.kpi .kh{display:flex;justify-content:space-between;align-items:center;margin-bottom:14px}\n.kpi .ico{width:36px;height:36px;border-radius:50%;display:grid;place-items:center;border:1px solid rgba(28,31,35,.1);color:var(--ink)}\n.kpi .t{font-size:13px;color:var(--soft)}\n.kpi .v{font-size:48px;font-weight:250;letter-spacing:-.04em;line-height:1.05;margin:2px 0 4px}\n.kpi .v .de{font-size:15px;color:var(--soft);margin-left:6px;letter-spacing:0}\n.kpi .sub2{font-size:12px;color:var(--mute)}\n.kpi.olive{background:radial-gradient(120% 140% at 88% 110%,#7fe3d6 0%,#2dc3b3 26%,#17716b 58%,#0d2c33 100%);color:#fff;border:0}\n.kpi.terra{background:radial-gradient(120% 140% at 88% 110%,#f6b48a 0%,#e8622a 28%,#8c3417 60%,#2a1712 100%);color:#fff;border:0}\n.kpi.olive .t,.kpi.terra .t,.kpi.olive .sub2,.kpi.terra .sub2{color:rgba(255,255,255,.72)}\n.kpi.olive .ico,.kpi.terra .ico{border-color:rgba(255,255,255,.35);color:#fff}\n.kpi .eq{font-size:11.5px;color:rgba(255,255,255,.8);border:1px solid rgba(255,255,255,.25);border-radius:999px;padding:4px 10px}\n.dots{position:absolute;right:16px;bottom:16px;width:44%;height:42%;background-image:radial-gradient(rgba(255,255,255,.42) 1.1px,transparent 1.6px);background-size:8px 8px;-webkit-mask-image:linear-gradient(115deg,transparent 20%,#000 90%);mask-image:linear-gradient(115deg,transparent 20%,#000 90%);pointer-events:none}\n.hero{background:radial-gradient(130% 120% at 90% 110%,#8cc8f0 0%,#3b9edd 26%,#1d4f86 56%,#101c33 100%)!important}\n.hero .ring{display:none}\n.hero .mini div{background:rgba(255,255,255,.1);backdrop-filter:blur(6px)}\n.tip{position:relative;display:inline-block;background:none;padding:0;margin-top:10px}\n.tipq{display:inline-grid;place-items:center;width:22px;height:22px;border-radius:50%;border:1px solid rgba(28,31,35,.12);font-size:12px;color:var(--mute);cursor:help}\n.tipc{display:none;position:absolute;left:0;bottom:30px;width:340px;background:#1C1F23;color:#fff;font-size:12.5px;line-height:1.5;border-radius:16px;padding:12px 14px;z-index:5;box-shadow:0 20px 40px -20px rgba(0,0,0,.5)}\n.tipc b{color:#fff}\n.tip:hover .tipc{display:block}\n.nota{font-size:12.5px;color:var(--soft);margin-top:12px;line-height:1.45}\ntable.rk td{padding:12px 10px}\n.rolito{font-size:12px;color:var(--mute);margin-top:1px}\n.idxn{font-size:22px;font-weight:250;letter-spacing:-.02em}\n.grp{text-transform:none;letter-spacing:0;font-size:12px;color:var(--mute);padding:18px 10px 6px}\n.seg{background:rgba(28,31,35,.05)}\n.goo-wrap{display:flex;flex-direction:column;align-items:center;padding:6px 0 4px}\n.goo{width:100%;height:auto}\n.goo .hl{font:13px Aspekta,system-ui,sans-serif;fill:#6B7078}\n.goo-info{margin-top:6px;font-size:13.5px;background:rgba(28,31,35,.05);border-radius:999px;padding:7px 16px;color:var(--ink);min-height:32px}\n.goo-leg{display:flex;align-items:center;gap:8px;font-size:12px;color:var(--soft);margin-top:14px}\n.goo-leg i{display:inline-block;width:140px;height:8px;border-radius:99px;background:linear-gradient(90deg,#3b9edd,#2dc3b3,#5aaa35)}\n\n.ajs{display:flex;gap:6px;justify-content:flex-end;align-items:center}\n.ajs select{border:0;background:rgba(28,31,35,.05);border-radius:999px;padding:6px 10px;font-size:12px;max-width:150px}\n.tg{width:30px;height:30px;border-radius:50%;border:1px solid rgba(28,31,35,.1);background:#fff;cursor:pointer;font-size:13px;opacity:.45}\n.tg.on{background:rgba(30,158,106,.12);border-color:rgba(30,158,106,.35);opacity:1}\n.tg.warn{background:rgba(232,98,42,.14);border-color:rgba(232,98,42,.4);opacity:1}\n\n.goo .cel{cursor:pointer;transform-box:fill-box;transform-origin:center}\n.goo .cel .core{transition:filter .25s ease}\n.goo .cel:hover .core{filter:brightness(1.08) saturate(1.1);stroke:#1C1F23;stroke-width:1.5}\n.goo .cv{font:650 15px Aspekta,system-ui,sans-serif;fill:#fff;pointer-events:none}.goo .cn{font:400 10.5px Aspekta,system-ui,sans-serif;fill:rgba(255,255,255,.82);pointer-events:none}\n.goo-leg .sw{display:inline-flex;align-items:center;gap:6px;margin-right:8px}.goo-leg .sw b{width:10px;height:10px;border-radius:50%;display:inline-block}";
  function motor(D){

const CR = D.crit;
const ROL = D.rol;
const ESPECIAL = D.especial;
const INACTIVOS = D.inactivos;
const COL = D.colores || {Daniel:'#5b3fa8',Ashley:'#0f8f83',Cinthya:'#c0487a',Titi:'#d07a1f',Ali:'#3b7fc4',Edu:'#2f6b4f',Mich:'#b8481b',Doragon:'#4a4fb5',Pachi:'#8a6408','G-sus':'#7a3f8f',Eliana:'#2b8a9e',Pris:'#a3477b',Rafa:'#9AA0A6',Kath:'#9b3d3d'};
const MES = ['ene','feb','mar','abr','may','jun','jul','ago','sep','oct','nov','dic'];
const HOY=D.hoy;
const MESES = D.meses;
const $ = s=>root.querySelector(s);
const av = (n,sz)=>`<span class="av" style="background:${COL[n]||'#6B7078'}${sz?';width:'+sz+'px;height:'+sz+'px;font-size:'+Math.round(sz*.38)+'px':''}">${n.slice(0,2).toUpperCase()}</span>`;
const f1 = x=> x==null?'—':(+x).toFixed(2).replace('.',',');
const f0 = x=> x==null?'—':Math.round(x);
const pc = x=> x==null?'—':Math.round(x*100)+'%';
const mesLbl = m=>MES[+m.split('-')[1]-1];
const avg = a=> a.length? a.reduce((s,x)=>s+x,0)/a.length : null;
const sum = a=> a.reduce((s,x)=>s+x,0);

const PESO=D.pesos;
const TIPO_LBL={completa:'Marca completa',completa_naming:'Marca + naming',rebranding:'Rebranding',empaque:'Empaque',estrategia:'Estrategia / campaña',merch:'Merch / temporada',naming:'Solo naming'};
const CAUSA_LBL={cliente:'Cliente (demora)',rehacer:'Cliente pidió rehacer',equipo:'Equipo',pausa:'Pausa oficial (ya descontada)'};
const B = D.brands;
const peso = b=> PESO[b.tipo]??1;
function causas(){ B.forEach(b=>{ b.atEq=sum(b.logs.filter(l=>l.c==='equipo').map(l=>l.d)); b.atCl=sum(b.logs.filter(l=>l.c==='cliente').map(l=>l.d)); b.atRe=sum(b.logs.filter(l=>l.c==='rehacer').map(l=>l.d)); b.raz=b.logs.filter(l=>l.c==='equipo').map(l=>[l.d,l.r]); }); }
causas();
const MR=D.mr;
function expoNeta(b){ const tot=sum(Object.values(b.expo)); if(!tot) return 0; const perd=Math.min(.9,((b.atCl+b.atRe)/21.7)/tot); return sum(MR.map(m=>b.expo[m]||0))*(1-perd); }
const ent = B.filter(b=>b.entregada);
const medDur = (()=>{const a=ent.filter(b=>b.src!=='rec').map(b=>b.dur).sort((x,y)=>x-y);return a[Math.floor(a.length/2)]})();
B.forEach(b=>{ b.raro = b.pausada || b.dur > medDur*2 || b.pausa>0; });
const cuentaPunt = b=> b.puntMan!==null? b.puntMan : !(b.raro||b.complicado);
function indiv(b, rol){ if(!b.rub) return null; let s=0,w=0;
  CR.forEach(c=>{const v=b.rub.sc[c]; if(v==null) return; const r=ROL[c]; const wt = r===rol?2:(r==='ambos'?1:0); if(!wt) return; s+=v*wt; w+=wt;}); return w? s/w : null; }
const activoEn = (b,m)=> b.ini<=m && m<=(b.entregada? b.mesEnt : (b.fin<HOY?HOY:b.fin)) && m<=HOY;

const personas = {};
B.forEach(b=>{[['red',b.red],['dis',b.dis]].forEach(([rol,n])=>{ if(!n||INACTIVOS.includes(n)) return;
  const p = personas[n] ||= {n, marcas:[], roles:{red:0,dis:0}}; p.roles[rol]++;
  p.marcas.push({b, rol, partner: rol==='red'?b.dis:b.red}); });});
const ok = p=> p.idx!=null && p.nCal>=3;
function calcular(){
  Object.values(personas).forEach(p=>{
    p.esp = ESPECIAL[p.n]||null;
    p.rol = p.roles.red>=p.roles.dis?'red':'dis';
    p.marcas.forEach(m=>m.ind=indiv(m.b,m.rol));
    p.ent = p.marcas.filter(m=>m.b.entregada).length;
    p.entEq = sum(p.marcas.filter(m=>m.b.entregada).map(m=>peso(m.b)));
    p.serie = MESES.map(m=>({m, av:sum(p.marcas.map(x=>(x.b.av[m]||0)*peso(x.b))), par:p.marcas.filter(x=>activoEn(x.b,m)).length, ent:p.marcas.filter(x=>x.b.mesEnt===m).length}));
    const act = p.serie.filter(s=>s.par>0 && D.mr.includes(s.m));
    p.avMes = act.length? sum(act.map(s=>s.av))/act.length : null;
    p.parMes = act.length? sum(act.map(s=>s.par))/act.length : null;
    const rb = p.marcas.filter(m=>!m.b.pausada && !m.b.complicado);
    const num = sum(rb.map(m=>peso(m.b)*sum(MR.map(k=>m.b.av[k]||0)))), den = sum(rb.map(m=>peso(m.b)*expoNeta(m.b)));
    p.ritmo = den>0.2? num/den : null;
    const cal = p.marcas.filter(m=>m.ind!=null);
    p.nCal = cal.length; p.cal = avg(cal.map(m=>m.ind)); p.calMarca = avg(cal.map(m=>m.b.rub.total));
    const pun = p.marcas.filter(m=>cuentaPunt(m.b) && m.b.src!=='rec');
    p.dur = avg(pun.filter(m=>m.b.entregada).map(m=>m.b.dur));
    p.atEq = sum(pun.map(m=>m.b.atEq)); p.punt = Math.max(0, 1 - p.atEq/Math.max(1,sum(pun.map(m=>m.b.dur))));
    p.idx = p.cal==null? null : Math.round((p.cal/5)*80 + p.punt*20);
    p.crit = {}; CR.forEach(c=>{ if(ROL[c]!==p.rol && ROL[c]!=='ambos') return; const v=cal.map(m=>m.b.rub.sc[c]).filter(x=>x!=null); if(v.length) p.crit[c]=avg(v);});
  });
}
calcular();
const P = ()=> Object.values(personas).sort((a,b)=>(ok(b)-ok(a)) || (b.idx??-1)-(a.idx??-1) || b.marcas.length-a.marcas.length);
const critEstudio = {}; CR.forEach(c=>{ critEstudio[c]=avg(B.filter(b=>b.rub&&b.rub.sc[c]!=null).map(b=>b.rub.sc[c])); });
const ritmoColor = r=> r==null?'var(--mute)': r>=.45?'var(--good)': r>=.35?'var(--gold)':'var(--warn)';

let tab=S.tab, sel=S.sel, rkVista=S.rkVista, domoSinEsp=S.domoSinEsp, catPer=S.catPer;
function go(t,p){ tab=t; S.tab=t; if(p){ sel=p; S.sel=p; } render(); try{ host.scrollIntoView({behavior:'smooth',block:'start'}); }catch(e){} }
function set(k,v){ S[k]=v; if(k==='domoVista')domoVista=v; if(k==='rkVista')rkVista=v; if(k==='domoSinEsp')domoSinEsp=v; if(k==='catPer')catPer=v; render(); }

// gráfico de productividad: barras = avance producido, línea = marcas a la vez, puntos = entregas
function chartProd(serie, opt={}){
  const W=640,H=opt.h||240,pl=30,pr=10,pt=26,pb=46; const s = serie.filter(x=>x.m>=(opt.desde||D.meses[3]||D.meses[0]));
  const mx = Math.max(1, ...s.map(x=>Math.max(x.av, opt.sinLinea?0:x.par)))*1.15;
  const bw=(W-pl-pr)/s.length, y=v=>pt+(H-pt-pb)*(1-v/mx);
  let g='';
  const st=[1,2,5,10,20].find(v=>mx/v<=6)||20; for(let t=0;t<=mx;t+=st){ g+=`<line x1="${pl}" x2="${W-pr}" y1="${y(t)}" y2="${y(t)}" stroke="rgba(28,31,35,.06)"/><text x="${pl-8}" y="${y(t)+4}" font-size="10" fill="#9AA0A6" text-anchor="end">${t}</text>`; }
  s.forEach((x,i)=>{ const cx=pl+bw*i+bw/2, w=Math.min(34,bw*.55);
    g+=`<rect x="${cx-w/2}" y="${y(x.av)}" width="${w}" height="${Math.max(0,H-pb-y(x.av))}" rx="8" fill="${opt.color||'#1C1F23'}"><title>${mesLbl(x.m)}: avance ${f1(x.av)} marcas</title></rect>`;
    if(x.av>0) g+=`<text x="${cx}" y="${y(x.av)-6}" font-size="11" text-anchor="middle" fill="#1C1F23" font-weight="650">${f1(x.av)}</text>`;
    g+=`<text x="${cx}" y="${H-pb+16}" font-size="11.5" text-anchor="middle" fill="#6B7078">${mesLbl(x.m)}</text>`;
    if(x.ent) g+=`<g><circle cx="${cx}" cy="${H-pb+30}" r="9" fill="#1E9E6A"/><text x="${cx}" y="${H-pb+34}" font-size="10" fill="#fff" text-anchor="middle" font-weight="650">${x.ent}</text><title>${x.ent} entregada(s)</title></g>`;
  });
  if(!opt.sinLinea){ const pts=s.map((x,i)=>[pl+bw*i+bw/2,y(x.par)]);
    g+=`<polyline points="${pts.map(p=>p.join(',')).join(' ')}" fill="none" stroke="#8E6BD8" stroke-width="2.5" stroke-dasharray="1 0" stroke-linejoin="round"/>`;
    pts.forEach((p,i)=>{ g+=`<circle cx="${p[0]}" cy="${p[1]}" r="4" fill="#fff" stroke="#8E6BD8" stroke-width="2.5"><title>${s[i].par} marcas a la vez</title></circle>`; }); }
  return `<svg class="pchart" viewBox="0 0 ${W} ${H}">${g}</svg>`;
}
const legProd = (sinLinea)=>`<div class="leg"><span><i style="background:var(--ink)"></i>Avance producido (marcas completas)</span>${sinLinea?'':'<span><i style="background:#8E6BD8;border-radius:50%"></i>Marcas a la vez</span>'}<span><i style="background:#1E9E6A;border-radius:50%"></i>Entregas</span></div>`;

function filaPersona(p,i,rank){ return `<tr class="click" onclick="RP.go('persona','${p.n}')"><td class="muted">${rank&&ok(p)?i+1:''}</td>
  <td><div style="display:flex;gap:12px;align-items:center">${av(p.n)}<div><b style="font-weight:650">${p.n}</b><div class="rolito">${p.esp||(p.rol==='red'?'Redacción':'Diseño')}</div></div></div></td>
  <td class="num">${p.ent}</td>
  <td class="num">${p.esp?'<span class=muted>—</span>':`<span class="sem" style="background:${ritmoColor(p.ritmo)}"></span>${pc(p.ritmo)}`}</td>
  <td class="num">${p.cal!=null?`<span class="score">${f1(p.cal)}</span>`:'<span class="muted">—</span>'}</td>
  <td class="num">${ok(p)?`<span class="idxn">${p.idx}</span>`:p.idx!=null?`<span class="muted" title="Necesita 3 marcas calificadas">${p.idx}*</span>`:'—'}</td></tr>`; }

function vEstudio(){
  const sinDomo = ent.filter(b=>!b.red&&!b.dis).length;
  const serie = MESES.map(m=>({m, av:sum(B.map(b=>(b.av[m]||0)*peso(b))), par:B.filter(b=>activoEn(b,m)&&!b.pausada).length, ent:ent.filter(b=>b.mesEnt===m).length}));
  const ult = serie.filter(s=>D.mr.includes(s.m));
  const cal = B.filter(b=>b.rub); const top = cal.slice().sort((a,b)=>b.rub.total-a.rub.total);
  const L = P().filter(p=>rkVista==='todos'||p.rol===rkVista); const normales = L.filter(p=>!p.esp), esp = L.filter(p=>p.esp);
  return `
  ${sinDomo?`<div class="avisito"><button onclick="RP.go('rubrica')"><i></i>${sinDomo} marcas sin domo · completar <span>→</span></button></div>`:''}
  <div class="g kpis">
    <div class="card kpi olive"><div class="kh"><span class="ico">${ICO.check}</span><span class="eq" title="Contando los pesos por tipo de proyecto">${String(Math.round(sum(ent.map(peso))*10)/10).replace('.',',')} eq.</span></div><div class="t">Entregadas en ${D.anio}</div><div class="v">${ent.length}</div><div class="sub2">${B.filter(b=>!b.entregada&&b.src!=='rec'&&!b.pausaActual).length} en curso · ${B.filter(b=>!b.entregada&&b.pausaActual).length} en pausa</div><div class="dots"></div></div>
    <div class="card kpi terra"><div class="kh"><span class="ico">${ICO.bolt}</span></div><div class="t">Avance producido</div><div class="v">${f1(avg(ult.map(s=>s.av)))}</div><div class="sub2">marcas completas al mes</div><div class="dots"></div></div>
    <div class="card kpi"><div class="kh"><span class="ico">${ICO.star}</span></div><div class="t">Calificación promedio</div><div class="v">${f1(avg(cal.map(b=>b.rub.total)))}<span class="de">/5</span></div><div class="sub2">${cal.length} marcas · Best Brand</div></div>
    <div class="card kpi"><div class="kh"><span class="ico">${ICO.clock}</span></div><div class="t">Duración típica</div><div class="v">${medDur}<span class="de">días</span></div><div class="sub2">hábiles, sin pausas</div></div>
  </div>
  <div class="g two" style="grid-template-columns:1.35fr 1fr;margin-bottom:16px">
    <div class="card"><div class="hd"><h2>Productividad</h2><div class="r">${legProd(false)}</div></div>${chartProd(serie,{desde:D.meses[1]||D.meses[0],h:330})}
      <div class="tip"><span class="tipq">ⓘ</span><div class="tipc">Las barras son el trabajo realmente hecho ese mes (si se completó el 30% de una marca, suma 0,3). La línea son las marcas abiertas a la vez. <b>Si la línea sube y las barras no, las marcas se están estirando.</b></div></div></div>
    <div class="card"><div class="hd"><h2>Fortalezas del estudio</h2></div>
      ${CR.slice().sort((a,b)=>critEstudio[b]-critEstudio[a]).map(c=>`<div class="crit"><span>${c}</span><div class="tr"><i style="width:${critEstudio[c]/5*100}%;background:${critEstudio[c]>=3.6?'var(--good)':critEstudio[c]>=3.1?'var(--ink)':'var(--warn)'}"></i></div><span class="score num">${f1(critEstudio[c])}</span></div>`).join('')}
      <div class="hd" style="margin:18px 0 6px"><h2 style="font-size:15px">Mejores marcas</h2></div>
      ${top.slice(0,4).map((b,i)=>`<div class="rank"><span class="pos ${i===0?'p1':''}">${i+1}</span><div class="info"><b>${b.name}</b><div>${[b.red,b.dis].filter(Boolean).join(' + ')||'domo por completar'} · ${b.rub.mes}</div></div><span class="score">${f1(b.rub.total)}</span></div>`).join('')}
    </div>
  </div>
  <div class="card"><div class="hd"><h2>Ranking del equipo</h2><div class="r"><div class="seg">${[['todos','General'],['red','Redacción'],['dis','Diseño']].map(([k,v])=>`<button class="${rkVista===k?'on':''}" onclick="RP.set('rkVista','${k}')">${v}</button>`).join('')}</div></div></div>
    <table class="rk"><tr><th></th><th>Persona</th><th class="num">Entregadas</th><th class="num">Ritmo</th><th class="num">Calificación</th><th class="num">Índice</th></tr>
    ${normales.map((p,i)=>filaPersona(p,i,true)).join('')}
    <tr><td colspan="6" class="grp">Volumen parcial</td></tr>
    ${esp.length?esp.map((p,i)=>filaPersona(p,i,false)).join(''):'<tr><td colspan="6" class="muted" style="padding:10px">—</td></tr>'}</table>
    <div class="tip"><span class="tipq">ⓘ</span><div class="tipc"><b>Ritmo</b> = cuánto avanza cada uno de sus proyectos por mes, contando solo los días que dependían del equipo (se descuentan pausas oficiales, demoras del cliente y cambios que pidió el cliente). La marca típica de Polen dura 39 días hábiles (~55% al mes): <span class="sem" style="background:var(--good)"></span>45% o más · <span class="sem" style="background:var(--gold)"></span>35–45% · <span class="sem" style="background:var(--warn)"></span>menos de 35%. Los empaques, estrategias y merch pesan menos.<br><b>Índice Polen</b> = 80% calificación individual en Best Brand + 20% puntualidad (sin pausas oficiales, sin demoras del cliente y sin marcas estiradas como Comal). Hace falta mínimo 3 marcas calificadas para entrar al ranking.</div></div>
  </div>`;
}

function vPersona(){
  const L=P(); if(!sel||!personas[sel]) sel=L[0].n; const p = personas[sel];
  const pares = {}; p.marcas.forEach(m=>{ if(!m.partner) return; const x = pares[m.partner] ||= {n:m.partner, ms:[]}; x.ms.push(m); });
  const rk = Object.values(pares).map(x=>({...x, cal:avg(x.ms.filter(m=>m.ind!=null).map(m=>m.ind)), dur:avg(x.ms.filter(m=>m.b.entregada&&!m.b.raro&&m.b.src!=='rec').map(m=>m.b.dur)), at:sum(x.ms.filter(m=>!m.b.raro).map(m=>m.b.atEq))}))
    .sort((a,b)=>(b.cal??-1)-(a.cal??-1) || (a.dur??999)-(b.dur??999));
  const lentas = p.marcas.filter(m=>m.b.entregada&&m.b.src!=='rec'&&!m.b.pausada).sort((a,b)=>b.b.dur-a.b.dur).slice(0,3);
  const mej = Object.entries(p.crit).map(([c,v])=>({c,v,d:v-critEstudio[c]}));
  const malas = mej.filter(x=>x.d<-0.05).sort((a,b)=>a.d-b.d).slice(0,2), buenas = mej.filter(x=>x.d>0.05).sort((a,b)=>b.d-a.d).slice(0,2);
  const atrasosEq = p.marcas.filter(m=>!m.b.raro).flatMap(m=>m.b.raz.map(r=>({b:m.b.name,d:r[0],r:r[1]}))).sort((a,b)=>b.d-a.d);
  const pos = ok(p)&&!p.esp? L.filter(x=>ok(x)&&!x.esp).findIndex(x=>x.n===p.n)+1 : 0;
  const desde = (p.serie.find(s=>s.par>0)||{m:D.mr[0]}).m;
  return `
  ${(()=>{ const cat = catPer || p.rol; const grupos=[['red','Redacción'],['dis','Diseño']];
    return `<div style="display:flex;gap:10px;align-items:center;margin-bottom:10px">${grupos.map(([k,v])=>`<button class="btn ${cat===k?'':'ghost'}" onclick="RP.set('catPer','${k}')">${v} <span style="opacity:.6;font-weight:400">${L.filter(x=>x.rol===k).length}</span></button>`).join('')}
      <span class="muted" style="margin-left:6px">Viendo: <b style="color:var(--ink)">${p.n}</b></span></div>
      <div class="ppl" style="animation:baja .25s ease">${L.filter(x=>x.rol===cat).map(x=>`<button class="${x.n===sel?'on':''}" onclick="RP.set('catPer','${cat}');RP.go('persona','${x.n}')">${av(x.n)}${x.n}${x.esp?' <span style="opacity:.6;font-size:11px">· '+x.esp+'</span>':''}</button>`).join('')}</div>`; })()}
  <div class="g pg" style="grid-template-columns:320px 1fr;margin-bottom:16px">
    <div class="card hero"><div class="dots"></div>
      <div style="display:flex;gap:14px;align-items:center">${av(p.n,64)}<div><div class="nm">${p.n}</div><div class="lb">${p.esp||(p.rol==='red'?'Redacción':'Diseño')} · ${p.marcas.length} marcas</div></div></div>
      <div><div class="lb">Índice Polen</div><div class="idx">${p.idx??'—'}<small> / 100</small></div>
        <div class="lb" style="margin-top:6px">${pos?`Puesto ${pos} de ${L.filter(x=>ok(x)&&!x.esp).length} en el equipo`:p.esp?'Volumen parcial: no entra al ranking de volumen':p.nCal?`Con ${p.nCal} marca${p.nCal>1?'s':''} calificada${p.nCal>1?'s':''}: aún no entra al ranking (mínimo 3)`:'Aún no tiene marcas calificadas'}</div></div>
      <div class="mini"><div><span class="lb">Calif. individual</span><b>${f1(p.cal)}</b></div><div><span class="lb">Calif. de sus marcas</span><b>${f1(p.calMarca)}</b></div>
      <div><span class="lb">Entregadas</span><b>${p.ent}</b></div><div><span class="lb">Atraso propio</span><b>${p.atEq} d</b></div></div>
    </div>
    <div class="card"><div class="hd"><h2>Productividad</h2><div class="r">${legProd(false)}</div></div>
      <div style="display:grid;grid-template-columns:1fr 190px;gap:18px;align-items:center">
        ${chartProd(p.serie,{desde})}
        <div>${p.esp?`<div class="muted" style="line-height:1.5">${p.n} es <b>${p.esp.toLowerCase()}</b>: lleva menos volumen a propósito, así que su ritmo no se compara con el del equipo.</div>`:`
          <div class="lb muted">Ritmo</div><div class="ritmo"><b style="color:${ritmoColor(p.ritmo)}">${pc(p.ritmo)}</b></div>
          <div class="muted" style="line-height:1.45;margin-top:4px">Cada proyecto suyo avanza ${pc(p.ritmo)} al mes en tiempo del equipo. La marca típica de Polen: ~55%.</div>
          <div class="nota">Produce <b>${f1(p.avMes)}</b> marcas completas al mes llevando <b>${f1(p.parMes)}</b> a la vez.</div>`}</div>
      </div></div>
  </div>
  <div class="g three" style="grid-template-columns:1fr 1fr 1fr;margin-bottom:16px">
    <div class="card"><div class="hd"><h2>Con quién rinde más</h2></div>
      ${rk.map((x,i)=>`<div class="rank"><span class="pos ${i===0&&x.cal!=null?'p1':''}">${i+1}</span>${av(x.n,30)}<div class="info"><b>${x.n}${INACTIVOS.includes(x.n)?' <span class=muted style="font-weight:400">· ya no está</span>':''}</b><div>${x.ms.length} marca${x.ms.length>1?'s':''}${x.dur?' · '+f0(x.dur)+' días prom.':''}${x.at?' · '+x.at+' d atraso':''}${x.ms.length<3?' · <span style="color:var(--gold)">poca muestra</span>':''}</div></div><span class="score">${x.cal!=null?f1(x.cal):'<span class=muted>—</span>'}</span></div>`).join('')||'<p class="muted">Sin domos registrados.</p>'}
      <div class="tip"><span class="tipq">ⓘ</span><div class="tipc">Ordenado por su calificación individual en las marcas que hicieron juntos; si empatan, gana el domo más rápido.</div></div></div>
    <div class="card"><div class="hd"><h2>Donde más tardó</h2></div>
      ${lentas.map(m=>`<div class="lento"><div class="d">${m.b.dur}<small>días</small></div><div class="info"><b>${m.b.name}</b>${!cuentaPunt(m.b)?'<b>No cuenta</b> para puntualidad':m.b.dur>medDur?`${m.b.dur-medDur} días más que una marca típica (${medDur})`:'Dentro de lo normal'}</div></div>`).join('')||'<p class="muted">Aún no tiene marcas entregadas.</p>'}
      ${atrasosEq.length?`<div class="hd" style="margin:16px 0 6px"><h2 style="font-size:14.5px">Atrasos del equipo</h2></div>${atrasosEq.slice(0,3).map(a=>`<div class="mejora"><span class="ic" style="background:rgba(232,98,42,.12)">${a.d}d</span><div><b style="font-weight:650">${a.b}</b><br><span class="muted">«${a.r}»</span></div></div>`).join('')}`:''}
    </div>
    <div class="card"><div class="hd"><h2>Fortalezas y áreas de mejora</h2></div>
      ${buenas.map(x=>`<div class="mejora"><span class="ic" style="background:rgba(30,158,106,.13);color:#127a50">↑</span><div><b style="font-weight:650">${x.c}</b> · ${f1(x.v)}<br><span class="muted">${f1(x.d)} sobre el promedio del estudio</span></div></div>`).join('')}
      ${malas.map(x=>`<div class="mejora"><span class="ic" style="background:rgba(232,98,42,.13);color:#b8481b">↓</span><div><b style="font-weight:650">${x.c}</b> · ${f1(x.v)}<br><span class="muted">${f1(-x.d)} bajo el promedio del estudio</span></div></div>`).join('')}
      ${!p.esp&&p.ritmo!=null&&p.ritmo<.35?`<div class="mejora"><span class="ic" style="background:rgba(232,98,42,.13);color:#b8481b">⏱</span><div><b style="font-weight:650">Ritmo</b> · ${pc(p.ritmo)}<br><span class="muted">Sus marcas avanzan lento; lleva ${f1(p.parMes)} a la vez pero produce ${f1(p.avMes)} al mes</span></div></div>`:''}
      ${p.atEq>10?`<div class="mejora"><span class="ic" style="background:rgba(232,98,42,.13);color:#b8481b">!</span><div><b style="font-weight:650">Puntualidad</b><br><span class="muted">${p.atEq} días de atraso por causa del equipo</span></div></div>`:''}
      ${!buenas.length&&!malas.length?'<p class="muted">La rúbrica se llena cuando tenga marcas calificadas.</p>':''}
    </div>
  </div>
  <div class="card"><div class="hd"><h2>Todas sus marcas</h2><span class="r muted">${p.marcas.length} marcas</span></div>
    <table><tr><th>Marca</th><th>Con</th><th class="num">Días</th><th class="num">Atraso</th><th class="num">Marca</th><th class="num">Su nota</th><th class="num">Ajustes</th></tr>
    ${p.marcas.slice().sort((a,b)=>b.b.fin.localeCompare(a.b.fin)).map(m=>`<tr><td><b style="font-weight:650">${m.b.name}</b> <span class="muted">${m.b.ind}</span>${!m.b.entregada?' <span class="pill">en curso</span>':''}<div class="rolito">${mesLbl(m.b.ini)} → ${mesLbl(m.b.mesEnt||m.b.fin)}</div></td>
      <td>${m.partner||'<span class=muted>—</span>'}</td>
      <td class="num">${m.b.dur}</td><td class="num">${!cuentaPunt(m.b)?'<span class=muted>—</span>':m.b.atEq?`<span style="color:var(--warn)">${m.b.atEq} d</span>`:'<span class=muted>0</span>'}</td>
      <td class="num">${m.b.rub?f1(m.b.rub.total):'<span class=muted>—</span>'}</td><td class="num"><span class="score">${m.ind!=null?f1(m.ind):'<span class=muted>—</span>'}</span></td>
      <td class="num"><div class="ajs">${selTipo(m.b)}<button class="tg ${cuentaPunt(m.b)?'on':''}" title="${cuentaPunt(m.b)?'Cuenta para puntualidad (toca para quitarla)':'No cuenta para puntualidad (toca para incluirla)'}" onclick="RP.puntMan('${m.b.id}',${!cuentaPunt(m.b)})">⏱</button><button class="tg ${m.b.complicado?'warn':''}" title="${m.b.complicado?'Cliente complicado: no cuenta para tiempos':'Marcar cliente complicado'}" onclick="RP.marcarComp('${m.b.id}')">⚑</button></div></td></tr>`).join('')}</table></div>`;
}

let domoVista=S.domoVista;
function vDomos(){
  const pares = {}; B.forEach(b=>{ if(!b.red||!b.dis) return; if(INACTIVOS.includes(b.red)||INACTIVOS.includes(b.dis)) return; if(domoSinEsp&&(ESPECIAL[b.red]||ESPECIAL[b.dis])) return; const k=b.red+'|'+b.dis; (pares[k] ||= {red:b.red,dis:b.dis,ms:[]}).ms.push(b); });
  const L = Object.values(pares).map(x=>{ const ms=x.ms.filter(b=>!b.pausada&&!b.complicado); const par=sum(ms.map(b=>peso(b)*expoNeta(b))); const avs=sum(ms.map(b=>peso(b)*sum(MR.map(k=>b.av[k]||0))));
    return {...x, cal:avg(x.ms.filter(b=>b.rub).map(b=>b.rub.total)), ritmo: par>0.2? avs/par : null, at:sum(x.ms.filter(b=>!b.raro).map(b=>b.atEq))}; })
    .sort((a,b)=>(b.cal??-1)-(a.cal??-1) || b.ms.length-a.ms.length);
  const reds=P().filter(p=>p.rol==='red'&&!(domoSinEsp&&p.esp)).map(p=>p.n), diss=P().filter(p=>p.rol==='dis'&&!(domoSinEsp&&p.esp)).map(p=>p.n);
  const color=v=>v==null?'rgba(28,31,35,.04)':`rgba(91,63,168,${Math.max(.1,(v-1.5)/3.5)})`;
  return `
  <div class="card"><div class="hd"><h2>Domos</h2><div class="r"><label class="muted" style="display:flex;align-items:center;gap:6px;cursor:pointer;margin-right:8px"><input type="checkbox" ${domoSinEsp?'checked':''} onchange="RP.set('domoSinEsp',this.checked)">Ocultar Titi, Kath y Pachi</label><div class="seg"><button class="${domoVista==='mapa'?'on':''}" onclick="RP.set('domoVista','mapa')">Mapa de calor</button><button class="${domoVista==='lista'?'on':''}" onclick="RP.set('domoVista','lista')">Ranking</button></div></div></div>
  ${domoVista==='lista'?`<table><tr><th>#</th><th>Redacción</th><th>Diseño</th><th class="num">Marcas juntos</th><th class="num">Calificación promedio</th><th class="num">Ritmo</th><th></th></tr>
   ${L.map((x,i)=>`<tr><td class="muted">${i+1}</td><td><div style="display:flex;gap:8px;align-items:center">${av(x.red,28)}${x.red}</div></td><td><div style="display:flex;gap:8px;align-items:center">${av(x.dis,28)}${x.dis}</div></td>
   <td class="num">${x.ms.length}</td><td class="num"><span class="score">${f1(x.cal)}</span></td><td class="num">${x.ritmo!=null?`<span class="sem" style="background:${ritmoColor(x.ritmo)}"></span>${pc(x.ritmo)}`:'—'}</td><td>${x.ms.length<3?'<span class="pill gold">poca muestra</span>':''}${INACTIVOS.includes(x.red)||INACTIVOS.includes(x.dis)?' <span class="pill">ya no está</span>':''}</td></tr>`).join('')}</table>`
  :heatGoo(reds,diss,pares)}
  </div>`;
}


const ICO={check:'<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.2 4.2L19 7"/></svg>',
 bolt:'<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M13 3 5 14h6l-1 7 8-11h-6z"/></svg>',
 star:'<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"><path d="m12 3.5 2.6 5.4 5.9.8-4.3 4.1 1 5.8L12 16.9l-5.2 2.7 1-5.8-4.3-4.1 5.9-.8z"/></svg>',
 clock:'<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/></svg>'};
// Mapa de calor «térmico»: manchas que se funden (filtro goo) con núcleo frío y borde caliente.
function termico(x){ // escala térmica propia: aire → agua → tierra → ámbar → fuego
  const P=[[0,[59,158,221]],[.5,[45,195,179]],[1,[90,170,53]]];
  x=Math.max(0,Math.min(1,x)); for(let i=1;i<P.length;i++){ if(x<=P[i][0]){ const [a,ca]=P[i-1],[b,cb]=P[i],k=(x-a)/(b-a); return 'rgb('+ca.map((v,j)=>Math.round(v+(cb[j]-v)*k)).join(',')+')'; } } return 'rgb(232,98,42)'; }
// Mapa de calor: cuadrícula de rectángulos; cada uno se rellena con un degradado térmico según la nota.
function heatGoo(reds,diss,pares){
  const cw=104, ch=74, gap=6, x0=118, y0=44, W=x0+diss.length*cw+8, H=y0+reds.length*ch+4;
  let defs='', celdas='', labels='';
  diss.forEach((d,j)=>{ labels+=`<text x="${x0+j*cw+cw/2}" y="26" text-anchor="middle" class="hl">${d}</text>`; });
  reds.forEach((rr,i)=>{ labels+=`<text x="${x0-18}" y="${y0+i*ch+ch/2+5}" text-anchor="end" class="hl">${rr}</text>`;
    diss.forEach((d,j)=>{ const x=pares[rr+'|'+d]; const rx=x0+j*cw+gap/2, ry=y0+i*ch+gap/2, w=cw-gap, h=ch-gap, cx=rx+w/2, cy=ry+h/2;
      if(!x){ celdas+=`<rect x="${rx}" y="${ry}" width="${w}" height="${h}" rx="12" fill="#EEF0F2"/>`; return; }
      const v=avg(x.ms.filter(b=>b.rub).map(b=>b.rub.total)); const n=x.ms.length; const id='g'+i+'_'+j;
      const info=`${rr} + ${d} · ${v!=null?f1(v):'sin rúbrica'} · ${n} marca${n>1?'s':''}${n<3?' · poca muestra':''}`;
      if(v==null){ celdas+=`<g class="cel" data-i="${info}"><rect class="core" x="${rx}" y="${ry}" width="${w}" height="${h}" rx="12" fill="#DDE0E4"/><text x="${cx}" y="${cy+5}" text-anchor="middle" class="cv" style="fill:#8d9096">—</text></g>`; return; }
      const t=Math.max(0,Math.min(1,(v-2.4)/2.4));
      defs+=`<radialGradient id="${id}" cx=".5" cy=".55" r=".75"><stop offset="0" stop-color="${termico(t)}"/><stop offset=".45" stop-color="${termico(t-.18)}"/><stop offset="1" stop-color="${termico(t-.42)}"/></radialGradient>`;
      celdas+=`<g class="cel" data-i="${info}"><rect class="core" x="${rx}" y="${ry}" width="${w}" height="${h}" rx="12" fill="url(#${id})"/><text x="${cx}" y="${cy+2}" text-anchor="middle" class="cv">${f1(v)}</text><text x="${cx}" y="${cy+17}" text-anchor="middle" class="cn">${n} marca${n>1?'s':''}</text></g>`;
    }); });
  return `<div class="goo-wrap"><svg class="goo" id="goo" viewBox="0 0 ${W} ${H}" style="max-width:${W}px"><defs>${defs}</defs>${celdas}${labels}</svg>
    <div class="goo-info" id="goo-info">Pasa el cursor sobre un domo</div>
    <div class="goo-leg"><span>baja</span><i></i><span>alta</span><span class="muted" style="margin-left:14px">· gris = sin rúbrica</span></div></div>`;
}
function activarGoo(){
  const svg=root.querySelector('#goo'); if(!svg) return; const info=root.querySelector('#goo-info');
  svg.querySelectorAll('.cel').forEach(g=>{ g.addEventListener('mouseenter',()=>{ info.textContent=g.dataset.i; }); g.addEventListener('mouseleave',()=>{ info.textContent='Pasa el cursor sobre un domo'; }); });
}

function vRubrica(){
  const CONF={ok:'Nombre rescatado',cal:'Confirmado en Calendar',prob:'Probable · confirmar',nada:'Sin identificar'};
  const filas = B.filter(b=>(b.entregada||b.src==='rec') && (!b.red||!b.dis) && b.name!=='Befrü beyu').sort((a,b)=>a.fin.localeCompare(b.fin));
  const R=P().filter(p=>p.rol==='red'||p.esp), Dz=P().filter(p=>p.rol==='dis');
  const sel=(lista,v,bid,campo)=>`<select ${bid?`onchange="RP.setMarca('${bid}','${campo}',this.value)"`:'disabled title="Sin cronograma: no se puede asignar todavía"'}><option value="">—</option>${lista.map(p=>`<option value="${D.idDe[p.n]}" ${p.n===v?'selected':''}>${p.n}</option>`).join('')}</select>`;
  return `<p class="sub">Cómo se reparte la calificación entre roles, y las marcas a las que les falta nombre o domo.</p>
  <div class="card" style="margin-bottom:16px"><div class="hd"><h2>Marcas por completar</h2><span class="r muted">${filas.length} marcas · lo pueden llenar Titi, Sebas, Pachi o Kath</span></div>
    <table><tr><th style="width:26%">Marca</th><th>Fuente</th><th>Tipo</th><th>Periodo</th><th class="num">Nota Best Brand</th><th>Redacción</th><th>Diseño</th></tr>
    ${filas.map(b=>`<tr><td>${b.conf&&b.conf!=='ok'?`<input class="nm" value="${b.name.replace(/"/g,'&quot;')}" onchange="RP.setMarca('${b.id}','nombre',this.value)">`:`<b style="font-weight:650">${b.name}</b>`}</td>
      <td><span class="conf ${b.conf||'ok'}">${b.conf?CONF[b.conf]:'Archivada sin domo'}</span></td><td>${selTipo(b)}</td><td class="muted">${mesLbl(b.ini)} → ${mesLbl(b.mesEnt||b.fin)}</td>
      <td class="num score">${b.rub?f1(b.rub.total):'<span class=muted>—</span>'}</td><td>${sel(R,b.red,b.id,'red')}</td><td>${sel(Dz,b.dis,b.id,'dis')}</td></tr>`).join('')}
    ${D.soloRub.map(x=>`<tr><td><b style="font-weight:650">${x.marca}</b></td><td><span class="conf nada">Solo rúbrica, sin cronograma</span></td><td></td><td class="muted">${x.mes}</td><td class="num score">${f1(x.total)}</td><td>${sel(R)}</td><td>${sel(Dz)}</td></tr>`).join('')}</table>
    <div class="tip"><span class="tipq">ⓘ</span><div class="tipc">Los nombres en caja se pueden corregir; todo se guarda al momento. «Confirmado en Calendar» = las fechas del cronograma coinciden con reuniones del Google Calendar de Polen.</div></div></div>
  <div class="g two" style="grid-template-columns:1fr 1fr">
  <div class="card"><div class="hd"><h2>¿De quién es cada criterio?</h2><span class="r muted">toca para cambiar</span></div>
    <table><tr><th>Criterio</th><th>Le toca a</th><th class="num">Prom. estudio</th></tr>
    ${CR.map(c=>`<tr><td>${c}</td><td class="rolecell" onclick="RP.toggleRol('${c}')"><span class="pill ${ROL[c]==='ambos'?'':ROL[c]}">${{red:'Redacción',dis:'Diseño',ambos:'Los dos (compartido)'}[ROL[c]]}</span></td><td class="num">${f1(critEstudio[c])}</td></tr>`).join('')}</table>
    <div class="tip"><span class="tipq">ⓘ</span><div class="tipc">Los criterios de su rol valen doble y los compartidos simple. Al tocarlo se guarda para todos.</div></div></div>
  <div class="card"><div class="hd"><h2>Reglas</h2></div>
    <div class="mejora"><span class="ic" style="background:rgba(142,107,216,.14)">★</span><div><b style="font-weight:650">Índice Polen = 80% calidad + 20% puntualidad</b><br><span class="muted">Mínimo 3 marcas calificadas para entrar al ranking.</span></div></div>
    <div class="mejora"><span class="ic" style="background:rgba(217,162,27,.16)">‖</span><div><b style="font-weight:650">Reloj del equipo</b><br><span class="muted">Para ritmo y puntualidad solo cuenta el tiempo que dependía del equipo. Se descuentan pausas oficiales, demoras del cliente y cambios que pidió el cliente (estos quedan visibles como rondas extra). Comal y las marcas estiradas más del doble (${medDur*2}+ días) no cuentan para puntualidad.</span></div></div>
    <div class="mejora"><span class="ic" style="background:rgba(142,107,216,.14)">⚖</span><div><b style="font-weight:650">Peso por tipo de proyecto</b><br><span class="muted">${Object.entries(PESO).map(([k,v])=>TIPO_LBL[k]+' '+String(v).replace('.',',')).join(' · ')}. Audiovisual no cuenta.</span></div></div>
    <div class="mejora"><span class="ic" style="background:rgba(232,98,42,.12)">!</span><div><b style="font-weight:650">Cliente complicado</b><br><span class="muted">Solo para casos extremos y solo lo marca un admin: esa marca deja de contar para tiempos y se evalúa por su calidad.</span></div></div>
    <div class="mejora"><span class="ic" style="background:rgba(59,158,221,.14)">◐</span><div><b style="font-weight:650">Volumen parcial</b><br><span class="muted">Titi (PM), Pachi y Kath: se mide su calidad, no se comparan en volumen ni ritmo.</span></div></div>
    <div class="mejora"><span class="ic" style="background:rgba(28,31,35,.06)">○</span><div><b style="font-weight:650">Inactivos</b><br><span class="muted">Rafa no aparece en el equipo; sus marcas siguen contando para el estudio.</span></div></div>
    <div class="mejora"><span class="ic" style="background:rgba(30,158,106,.13)">✓</span><div><b style="font-weight:650">Solo admin y PM</b><br><span class="muted">Nadie más ve Reportes, ni su propia ficha.</span></div></div>
  </div></div>`;
}
function selTipo(b){ return `<select onchange="RP.cambiarTipo('${b.id}',this.value)">${Object.keys(PESO).map(k=>`<option value="${k}" ${b.tipo===k?'selected':''}>${TIPO_LBL[k]} · ${String(PESO[k]).replace('.',',')}</option>`).join('')}</select>`; }
function cambiarTipo(id,v){ ajustar('marca:'+id,{tipo:v}); }
function puntMan(id,v){ ajustar('marca:'+id,{puntMan:v}); }
function marcarComp(id){ const b=B.find(b=>b.id===id); ajustar('marca:'+id,{complicado:!b.complicado}); }
function cambiarCausa(id,i,v){ const b=B.find(b=>b.id===id); const l=b.logs[i]; const cs=Object.assign({},(RAW.ajustes['marca:'+id]||{}).causas||{}); cs[l.id]=v; ajustar('marca:'+id,{causas:cs}); }
function vAtrasos(){
  const L=B.filter(b=>b.logs.length).sort((a,b)=>sum(b.logs.map(l=>l.d))-sum(a.logs.map(l=>l.d)));
  const tot=c=>sum(B.flatMap(b=>b.logs.filter(l=>l.c===c).map(l=>l.d)));
  return `<p class="sub">Cada vez que se movió un cronograma, con su razón. La causa la adiviné por el texto: corríjanla aquí y todos los números se recalculan. Desde ahora se elegirá al mover el cronograma.</p>
  <div class="g kpis" style="grid-template-columns:repeat(3,1fr)">
    <div class="card kpi"><div class="t">Cliente (demora, disponibilidad)</div><div class="v">${tot('cliente')}</div><div class="sub2">días · se perdonan</div></div>
    <div class="card kpi"><div class="t">Cliente pidió rehacer</div><div class="v">${tot('rehacer')}</div><div class="sub2">días · se perdonan, quedan como ronda extra</div></div>
    <div class="card kpi"><div class="t">Equipo</div><div class="v" style="color:var(--warn)">${tot('equipo')}</div><div class="sub2">días · sí cuentan</div></div>
  </div>
  <div class="card"><table><tr><th>Marca</th><th>Domo</th><th class="num">Días</th><th>Razón escrita</th><th>Causa</th></tr>
  ${L.map(b=>b.logs.map((l,i)=>`<tr><td>${i===0?`<b style="font-weight:650">${b.name}</b>`:''}</td><td class="muted">${i===0?[b.red,b.dis].filter(Boolean).join(' + '):''}</td><td class="num">${l.d}</td><td class="muted">«${l.r}»</td>
    <td><select onchange="RP.cambiarCausa('${b.id}',${i},this.value)" style="${l.c==='equipo'?'border-color:rgba(232,98,42,.5)':''}">${Object.entries(CAUSA_LBL).map(([k,v])=>`<option value="${k}" ${l.c===k?'selected':''}>${v}</option>`).join('')}</select></td></tr>`).join('')).join('')}
  </table></div>`;
}
function render(){ root.querySelectorAll('.tabs button[data-t]').forEach(b=>b.classList.toggle('on',b.dataset.t===tab)); $('#view').innerHTML = {estudio:vEstudio,persona:vPersona,domos:vDomos,atrasos:vAtrasos,rubrica:vRubrica}[tab](); if(tab==='domos') activarGoo(); }
// Datos para Match de domos (parejas redacción + diseño, calidad por criterio)
function datosMatch(){
  const pares={}; B.forEach(b=>{ if(!b.red||!b.dis) return; if(INACTIVOS.includes(b.red)||INACTIVOS.includes(b.dis)) return; const k=b.red+'|'+b.dis; (pares[k] ||= {red:b.red,dis:b.dis,ms:[]}).ms.push(b); });
  const L=Object.values(pares).map(x=>{ const ms=x.ms.filter(b=>!b.pausada&&!b.complicado); const par=sum(ms.map(b=>peso(b)*expoNeta(b))); const avs=sum(ms.map(b=>peso(b)*sum(MR.map(k=>b.av[k]||0))));
    return { red:x.red, dis:x.dis, redId:D.idDe[x.red]||null, disId:D.idDe[x.dis]||null, n:x.ms.length, cal:avg(x.ms.filter(b=>b.rub).map(b=>b.rub.total)), ritmo: par>0.2? avs/par : null,
      at:sum(x.ms.filter(b=>!b.raro).map(b=>b.atEq||0)), marcas:x.ms.map(b=>({id:b.id,name:b.name,rub:b.rub?b.rub.total:null,entregada:b.entregada,dur:b.dur})) }; });
  const crit={}; B.forEach(b=>{ if(!b.rub||!b.rub.sc) return; CR.forEach(c=>{ const v=+b.rub.sc[c]; if(!v) return; const quien=ROL[c]==='red'?[b.red]:ROL[c]==='dis'?[b.dis]:[b.red,b.dis];
    quien.filter(n=>n&&!INACTIVOS.includes(n)).forEach(n=>{ const o=(crit[n] ||= {}); (o[c] ||= []).push(v); }); }); });
  const porPersona={}; Object.entries(crit).forEach(([n,o])=>{ porPersona[n]={ id:D.idDe[n]||null, c:Object.fromEntries(Object.entries(o).map(([k,a])=>[k,avg(a)])) }; });
  const roles={}; Object.values(personas).forEach(p=>{ roles[p.n]= p.roles.red>=p.roles.dis?'red':'dis'; });
  const marcas=B.map(b=>({id:b.id,name:b.name,red:b.red,dis:b.dis,redId:D.idDe[b.red]||null,disId:D.idDe[b.dis]||null,entregada:b.entregada,mesEnt:b.mesEnt}));
  return { pares:L, crit:CR, rol:ROL, porPersona, roles, marcas };
}
return {go,set,render,cambiarTipo,cambiarCausa,puntMan,marcarComp,calcular,datosMatch};

  }

  function construir(){ const D=preparar(RAW); M=motor(D); M.render(); }
  function shell(){
    return `<style>${CSS}</style><div class="wrap"><div class="top"><div class="tabs" id="tabs">
      <button data-t="estudio">Estudio</button><button data-t="persona">Personas</button><button data-t="atrasos">Atrasos</button><button data-t="rubrica">Rúbrica y datos</button><button data-t="racha">Racha</button><button data-t="match">Match de domos</button></div>
      <button class="btn ghost vpm" onclick="RP.vistaPM()">Vista PM ↗</button></div><div id="view"><div class="cargando">Cargando reportes…</div></div></div>`;
  }
  async function abrir(){
    host=document.getElementById('rp-host'); if(!host) return;
    root = host.shadowRoot || host.attachShadow({mode:'open'});
    root.innerHTML = shell();
    { const ra=document.getElementById('racha-admin'); if(ra) ra.style.display='none'; const mh=document.getElementById('match-host'); if(mh) mh.style.display='none'; }
    root.querySelectorAll('.tabs button[data-t]').forEach(b=>b.onclick=()=>irTab(b.dataset.t));
    try{
      const cli = window.sbAuth; if(!cli) throw new Error('sin sesión');
      const {data,error} = await cli.rpc('polen_reporte_datos');
      if(error) throw error;
      RAW = data || {}; RAW.ajustes = RAW.ajustes || {};
      construir();
      if(window._rpIrA){ const t=window._rpIrA; window._rpIrA=null; irTab(t); }
    }catch(e){
      console.error('[Reportes]', e);
      const v=root.querySelector('#view'); if(v) v.innerHTML=`<div class="cargando">No se pudieron cargar los reportes. ${/permiso/.test(String(e&&e.message))?'Solo admin y PM pueden verlos.':'Recarga la página e intenta de nuevo.'}</div>`;
    }
  }
  function irTab(t){
    const ra=document.getElementById('racha-admin'), v=root&&root.querySelector('#view');
    { const w=root&&root.querySelector('.wrap'); if(w) w.style.paddingBottom = t==='racha' ? '8px' : ''; }
    const mh=document.getElementById('match-host'); if(mh) mh.style.display = t==='match' ? '' : 'none';
    if(t==='match'){
      root.querySelectorAll('.tabs button[data-t]').forEach(b=>b.classList.toggle('on',b.dataset.t==='match'));
      if(v) v.style.display='none'; if(ra) ra.style.display='none';
      try{ window.MATCH && window.MATCH.abrir(); }catch(e){ console.error('[Match]', e); }
      return;
    }
    if(t==='racha'){
      root.querySelectorAll('.tabs button[data-t]').forEach(b=>b.classList.toggle('on',b.dataset.t==='racha'));
      if(v) v.style.display='none'; if(ra){ ra.style.display=''; try{ window.RACHA && window.RACHA.admin(); }catch(e){} }
      return;
    }
    if(v) v.style.display=''; if(ra) ra.style.display='none';
    M&&M.go(t);
  }
  const aviso = t=>{ try{ (window._polenAviso||window.showStatus||function(){})(t); }catch(e){} };
  async function ajustar(clave, patch){
    const valor = Object.assign({}, RAW.ajustes[clave]||{}, patch);
    RAW.ajustes[clave] = valor; construir();
    try{
      const {error} = await window.sbAuth.from('polen_reporte_ajustes').upsert({clave, valor, updated_at:new Date().toISOString()});
      if(error) throw error; aviso('✓ Guardado');
    }catch(e){ console.error('[Reportes] guardar', e); aviso('No se pudo guardar. Revisa tu conexión.'); }
  }
  function setMarca(id, campo, v){ ajustar('marca:'+id, {[campo]: v||null}); }
  function toggleRol(c){
    const cfg = RAW.ajustes.config||{}; const rol = Object.assign({}, ROL_DEF, cfg.rol||{});
    rol[c] = {red:'dis',dis:'ambos',ambos:'red'}[rol[c]] || 'ambos';
    ajustar('config', {rol});
  }
  function vistaPM(){ try{ window._rpVistaPM = true; goTo('reportes'); }catch(e){} window._rpVistaPM = false; }
  window.RP = {
    abrir, setMarca, toggleRol, vistaPM, irTab:t=>irTab(t), datosMatch:()=>M&&M.datosMatch&&M.datosMatch(),
    go:(t,p)=>{ if(t==='racha'){ irTab(t); return; } const ra=document.getElementById('racha-admin'); if(ra) ra.style.display='none'; const v=root&&root.querySelector('#view'); if(v) v.style.display=''; return M&&M.go(t,p); }, set:(k,v)=>M&&M.set(k,v),
    cambiarTipo:(id,v)=>M&&M.cambiarTipo(id,v), cambiarCausa:(id,i,v)=>M&&M.cambiarCausa(id,i,v),
    puntMan:(id,v)=>M&&M.puntMan(id,v), marcarComp:id=>M&&M.marcarComp(id)
  };
})();
