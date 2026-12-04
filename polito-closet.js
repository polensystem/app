/* ═══════════════════════════════════════════════════════════════════════
   Polito · Mi closet y tienda (v618)
   - Mi closet: lo tuyo arriba, lo que puedes conseguir abajo (por categoría).
   - Premio: a los 5 días dorados y luego cada 10 ganas una prenda gratis.
   - Tienda: 1 comodín por prenda, Rodolfo 2. Un comodín dorado vale por 2.
   - Colección Navidad: hasta el 6 de enero, solo con comodines.
   Datos: RPC polen_closet_mio / _todos / _comprar / _elegir / _guardar (sbAuth).
   Necesita polito-engine.js ≥ 1.1 (gorro/bufanda/botas de Santa y Rodolfo).
   ═══════════════════════════════════════════════════════════════════════ */
(function(){
  const sb = () => window.sbAuth;
  const esc = s => String(s==null?'':s).replace(/[&<>"']/g, c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const ZONAS = [['hat','Cabeza'],['eye','Ojos'],['neck','Cuello'],['bag','Cartera'],['shoe','Zapatos'],['tat','Tatuaje']];
  const VB = { hat:'-135 -120 270 230', eye:'-105 -60 210 120', neck:'-95 -25 190 110', bag:'-110 70 250 200', shoe:'-70 -95 140 110', tat:'-34 -34 68 68' };
  const NAV_HASTA = new Date('2027-01-06T23:59:00');
  const navActiva = () => new Date() <= NAV_HASTA;
  const navDias = () => Math.max(0, Math.ceil((NAV_HASTA - new Date())/864e5));
  const precio = id => id==='pet.reno.rodolfo' ? 2 : 1;
  const RENO_THUMB = `<svg viewBox="-10 -30 150 120"><g stroke="#c99a62" stroke-width="7" fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="M40,30C30,10 20,0 6,-4M28,12L20,-12M20,2L0,6"/><path d="M80,30C86,8 96,-2 112,-4M92,10L90,-14M100,0L118,6"/></g><ellipse cx="60" cy="52" rx="40" ry="32" fill="#9b5a33"/><path d="M22,40C10,30 8,18 16,16C24,18 30,28 30,38Z M98,40C110,30 112,18 104,16C96,18 90,28 90,38Z" fill="#6f3c1e"/><path d="M44,48Q50,43 56,48M64,48Q70,43 76,48" stroke="#191919" stroke-width="4" fill="none" stroke-linecap="round"/><ellipse cx="60" cy="70" rx="20" ry="13" fill="#b87346"/><circle cx="60" cy="64" r="15" fill="#ff4b52" opacity=".25"/><circle cx="60" cy="64" r="9.5" fill="#e8242f"/><circle cx="57" cy="61" r="3" fill="#fff" opacity=".8"/><g transform="translate(60,22)"><path d="M0,0V-12" stroke="#4fb51a" stroke-width="4" stroke-linecap="round"/><path d="M0,-10C-4,-22 -18,-24 -22,-17C-17,-8 -7,-6 0,-10Z M0,-12C4,-28 19,-31 26,-22C21,-12 9,-8 0,-12Z" fill="#77e239"/></g></svg>`;

  // Mascota guardada como texto: null | 'reno' | 'cat.naranja' | 'dog.negro'
  const petObj = s => !s ? null : s==='reno' ? {kind:'reno'} : {kind:s.split('.')[0], color:s.split('.')[1]};

  let YO = null;          // fila de mi closet (de la base)
  let S = null;           // estado de la ventana
  let P = null;           // Polito montado en el probador
  let opts = {};          // { entrada:()=>input de stateFor, maxDorados, onCambio }

  const catalogo = () => (window.Polito && window.Polito.CATALOG) || [];
  const nombreDe = id => (catalogo().find(i=>i.id===id)||{}).nombre || id;
  const esNav = id => !!(catalogo().find(i=>i.id===id)||{}).coleccion;
  const items = z => catalogo().filter(i => i.slot===z && (!i.coleccion || YO.duenio.includes(i.id)));
  const NAV = () => catalogo().filter(i => i.coleccion==='navidad');
  const ganadas = () => window.Polito ? window.Polito.eleccionesGanadas(YO.max_dorados) : 0;
  const porUsar = () => YO && YO.ilimitado ? 0 : Math.max(0, ganadas() - (YO.usadas|0));
  const normales = () => ((YO.disp && YO.disp.mes)|0) + ((YO.disp && YO.disp.ganados)|0);   // del mes + regalados por admin/PM
  const dorados = () => ((YO.disp && YO.disp.dorado_mes)|0) + ((YO.disp && YO.disp.dorado_ganados)|0);
  const saldo = () => normales() + (YO.media|0) + 2*dorados();
  const maxD = () => (YO && YO.max_dorados)|0;

  function thumb(id){
    if(id.startsWith('pet.')) return RENO_THUMB;
    const it = window.Polito.item(id); if(!it) return '';
    const z = id.split('.')[0];
    const fondo = z==='eye' ? '<ellipse class="bg" cx="0" cy="0" rx="120" ry="70" fill="#77e239"/>' : '';
    const arte = it.img ? `<g transform="translate(${-it.img.w/2},${-it.img.h/2})">${it.img.svg}</g>` : it.svg;
    return `<svg viewBox="${VB[z]}" class="${z==='tat'?'tat':''}">${fondo}<g class="c">${arte}</g></svg>`;
  }

  /* ───────── Estilos (todo dentro de #pc-ov para no chocar con el sistema) ───────── */
  function css(){
    if(document.getElementById('pc-css')) return;
    const st = document.createElement('style'); st.id = 'pc-css';
    const R = '#pc-ov ';
    st.textContent = `
#pc-ov{position:fixed;inset:0;z-index:10060;display:flex;align-items:center;justify-content:center;padding:16px;background:rgba(20,24,40,.28);backdrop-filter:blur(6px);-webkit-backdrop-filter:blur(6px);animation:pcIn .25s ease;font-family:var(--font);color:#1C1F23}
@keyframes pcIn{from{opacity:0}to{opacity:1}}
${R}*{box-sizing:border-box}
${R}.pop{position:relative;width:min(1060px,100%);max-height:calc(100vh - 32px);overflow:auto;padding:26px 28px 22px;border-radius:38px;background:rgba(255,255,255,.72);backdrop-filter:blur(26px) saturate(1.6);-webkit-backdrop-filter:blur(26px) saturate(1.6);border:1px solid rgba(255,255,255,.9);box-shadow:inset 0 1px 0 #fff,0 24px 60px rgba(60,70,140,.22);animation:pcUp .35s cubic-bezier(.22,.8,.24,1)}
@keyframes pcUp{from{transform:translateY(16px) scale(.97);opacity:0}to{transform:none;opacity:1}}
${R}.x{position:absolute;top:18px;right:18px;width:34px;height:34px;border-radius:999px;border:0;background:rgba(255,255,255,.8);font-size:14px;color:#5B6170;cursor:pointer;z-index:2}
${R}.wrap{display:flex;gap:22px}
${R}.left{flex:none;width:400px;display:flex;flex-direction:column;align-items:center;gap:10px}
${R}.stage{position:relative;width:400px;height:440px;border-radius:32px;background:radial-gradient(80% 70% at 50% 35%,#fff,rgba(255,255,255,.35));border:1px solid rgba(255,255,255,.9)}
${R}.stage .pol{position:absolute;inset:0}
${R}.probando{position:absolute;top:12px;left:12px;font-weight:700;font-size:11px;padding:5px 10px;border-radius:999px;background:#1C1F23;color:#fff;opacity:0;transition:opacity .25s}
${R}.probando.on{opacity:1}
${R}.puesto{display:flex;flex-wrap:wrap;gap:6px;justify-content:center;min-height:28px}
${R}.puesto span{font-weight:600;font-size:11.5px;padding:5px 10px;border-radius:999px;background:rgba(255,255,255,.85);border:1px solid rgba(28,31,35,.08);display:flex;align-items:center;gap:6px}
${R}.puesto span b{cursor:pointer;color:#8A90A0;font-weight:700}
${R}.right{flex:1;min-width:0;display:flex;flex-direction:column;gap:12px}
${R}.pill{display:inline-flex;align-items:center;gap:6px;height:26px;padding:0 12px;border-radius:999px;font-weight:700;font-size:12px;align-self:flex-start;white-space:nowrap}
${R}h2{margin:0;font-size:26px;font-weight:650;letter-spacing:-.02em;line-height:1.1;color:#1C1F23}
${R}p.sub{margin:0;font-size:13.5px;line-height:1.45;color:#4A505C}
${R}.tabs{display:flex;gap:6px;flex-wrap:wrap}
${R}.tab{height:32px;padding:0 13px;border-radius:999px;border:1px solid rgba(28,31,35,.1);background:rgba(255,255,255,.75);font-family:var(--font);font-weight:650;font-size:12.5px;color:#4A505C;cursor:pointer;display:flex;align-items:center;gap:6px}
${R}.tab.on{background:#1C1F23;color:#fff;border-color:#1C1F23}
${R}.tab small{font-size:10.5px;opacity:.7;font-weight:700}
${R}.tab.nav{border-color:#f3c4c9;background:linear-gradient(180deg,#fff,#fff1f2);color:#B4202F}
${R}.tab.nav.on{background:#B4202F;border-color:#B4202F;color:#fff}
${R}.grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:9px}
${R}.scroll > *{flex:none}
${R}.scroll{height:340px;flex:none;overflow:auto;align-content:start;padding:2px 4px 6px 2px;display:flex;flex-direction:column;gap:10px}
${R}.it{position:relative;border-radius:18px;background:rgba(255,255,255,.82);border:1.5px solid rgba(28,31,35,.06);padding:6px 6px 8px;text-align:center;cursor:pointer;transition:transform .2s cubic-bezier(.3,1.4,.5,1),border-color .2s,box-shadow .2s}
${R}.it:hover{transform:translateY(-2px);box-shadow:0 8px 18px -10px rgba(40,50,110,.35)}
${R}.it.sel{border-color:#1C1F23;box-shadow:0 0 0 3px rgba(28,31,35,.1)}
${R}.it svg{display:block;width:100%;aspect-ratio:5/4}
${R}.it .nm{font-weight:650;font-size:11.5px;line-height:1.2;min-height:28px;display:flex;align-items:center;justify-content:center;color:#1C1F23}
${R}.it .tag{position:absolute;top:7px;right:7px;font-weight:700;font-size:9.5px;padding:3px 7px;border-radius:999px}
${R}.it .tag.tuya{background:#EAF8EF;color:#1F7A45}
${R}.it .tag.puesta{background:#1C1F23;color:#fff}
${R}.it.lock svg{filter:grayscale(1) opacity(.45)}
${R}.it.lock .nm{color:#7C828D}
${R}.it .precio{position:absolute;top:7px;right:7px;font-weight:700;font-size:10px;padding:3px 7px;border-radius:999px;background:#F1EEFF;color:#5B4BC4}
${R}.tat{background:#191919;border-radius:14px}
${R}.sec{display:flex;align-items:center;gap:8px;font-weight:650;font-size:12px;color:#1C1F23;margin-top:2px}
${R}.sec small{font-weight:600;font-size:11px;color:#7C828D}
${R}.sec::after{content:"";flex:1;height:1px;background:rgba(28,31,35,.08)}
${R}.grid.mias .it{background:#fff;border-color:rgba(28,31,35,.08);box-shadow:0 6px 16px -12px rgba(40,50,110,.4)}
${R}.grid.tienda{grid-template-columns:repeat(5,minmax(0,1fr));gap:7px}
${R}.grid.tienda .it{background:rgba(255,255,255,.45);border-style:dashed;border-color:rgba(28,31,35,.12);padding:4px 4px 6px}
${R}.grid.tienda .it .nm{font-size:10.5px;min-height:24px}
${R}.grid.tienda .it.sel{border-style:solid;border-color:#5B4BC4;background:#fff;box-shadow:0 0 0 3px rgba(91,75,196,.15)}
${R}.grid.navg .it{background:#fff;border-color:#f3d2d6}
${R}.grid.navg .it.lock svg{filter:none;opacity:.92}
${R}.grid.navg .it.lock .nm{color:#1C1F23}
${R}.grid.navg .it.sel{border-color:#B4202F;box-shadow:0 0 0 3px rgba(180,32,47,.14)}
${R}.navban{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:14px 16px;border-radius:20px;color:#fff;background:radial-gradient(120% 140% at 100% 0%,#2f9e4a 0%,transparent 55%),linear-gradient(120deg,#B4202F,#7d1220);position:relative;overflow:hidden}
${R}.navban::after{content:"";position:absolute;inset:0;background-image:radial-gradient(circle,rgba(255,255,255,.55) 1.2px,transparent 1.6px);background-size:22px 22px;opacity:.35;pointer-events:none}
${R}.navban b{font-weight:650;font-size:16px;display:block}
${R}.navban span{font-size:12px;opacity:.9}
${R}.navban .cd{flex:none;font-weight:650;font-size:12px;background:rgba(255,255,255,.18);border:1px solid rgba(255,255,255,.35);padding:6px 11px;border-radius:999px;white-space:nowrap;opacity:1}
${R}.vacio{padding:14px;border-radius:16px;background:rgba(255,255,255,.55);font-size:12.5px;color:#4A505C;text-align:center}
${R}.wals{display:flex;gap:6px;flex-wrap:wrap;justify-content:center}
${R}.wal{font-weight:600;font-size:11.5px;padding:5px 10px;border-radius:999px;background:#F1EEFF;color:#5B4BC4;display:flex;gap:4px;align-items:center}
${R}.wal.oro{background:linear-gradient(180deg,#FFF1BD,#FFE08A);color:#6A4A00}
${R}.wal small{font-size:10px;opacity:.75}
${R}.foot{display:flex;align-items:center;justify-content:space-between;gap:12px;margin-top:4px;flex-wrap:wrap;min-height:48px}
${R}.foot .info{font-size:12.5px;color:#4A505C;flex:1 1 220px;min-width:0;line-height:1.4}
${R}.foot > span:last-child{display:flex;gap:8px;align-items:center;flex-wrap:nowrap}
${R}.btn{height:44px;padding:0 22px;border-radius:999px;border:0;background:#1C1F23;color:#fff;font-family:var(--font);font-weight:650;font-size:14px;cursor:pointer;white-space:nowrap}
${R}.btn:disabled{opacity:.35;cursor:default}
${R}.btn.sec{background:transparent;color:#4A505C;padding:0 12px}
${R}.btn.morado{background:#5B4BC4}
${R}.cols{display:flex;gap:8px;flex-wrap:wrap;justify-content:center}
${R}.cols button{width:34px;height:34px;border-radius:50%;border:3px solid #fff;box-shadow:0 0 0 1px rgba(28,31,35,.12);cursor:pointer;padding:0}
${R}.cols button.sel{box-shadow:0 0 0 2px #1C1F23}
${R}.bloq{padding:22px;border-radius:22px;background:rgba(255,255,255,.7);text-align:center;font-size:13.5px;color:#4A505C;line-height:1.5}
${R}.bar{height:8px;border-radius:999px;background:rgba(28,31,35,.08);overflow:hidden;margin:10px auto 0;width:220px}
${R}.bar i{display:block;height:100%;background:linear-gradient(90deg,#FFE27A,#F2B630)}
${R}.opc{display:flex;gap:8px;justify-content:center;margin:10px 0}
#pc-toast{position:fixed;bottom:24px;left:50%;transform:translateX(-50%) translateY(20px);background:#1C1F23;color:#fff;font-family:var(--font);font-weight:650;font-size:13px;padding:12px 18px;border-radius:999px;opacity:0;transition:.3s;z-index:10070;pointer-events:none;max-width:calc(100vw - 32px);text-align:center}
#pc-toast.on{opacity:1;transform:translateX(-50%)}
@media (max-width:860px){${R}.wrap{flex-direction:column;align-items:center}${R}.left,${R}.stage{width:min(400px,100%)}${R}.stage{height:auto;aspect-ratio:400/440}${R}.grid{grid-template-columns:repeat(3,minmax(0,1fr))}${R}.grid.tienda{grid-template-columns:repeat(4,minmax(0,1fr))}${R}.pop{padding:22px 16px 18px;border-radius:30px}${R}.foot > span:last-child{flex-wrap:wrap}}
`;
    document.head.appendChild(st);
  }

  function toast(t){
    let e = document.getElementById('pc-toast'); if(!e){ e=document.createElement('div'); e.id='pc-toast'; document.body.appendChild(e); }
    e.textContent = t; e.classList.add('on'); clearTimeout(toast._t); toast._t = setTimeout(()=>e.classList.remove('on'), 2600);
  }

  /* ───────── Datos ───────── */
  // Closet ilimitado (Sebas, Kath y Pachi): todo el catálogo es suyo, sin comodines.
  function ilimitar(){
    if(!YO || !YO.ilimitado) return;
    YO.duenio = catalogo().filter(i=>i.slot!=='pet' || i.id==='pet.reno.rodolfo').map(i=>i.id);
    YO.max_dorados = Math.max(YO.max_dorados|0, 50);
  }
  async function cargarMio(){
    const r = await sb().rpc('polen_closet_mio', { p_max_dorados: Math.max(0, (opts.maxDorados && opts.maxDorados())|0) });
    if(r.error) throw r.error;
    YO = r.data; if(YO){ YO.duenio = YO.duenio || []; YO.look = YO.look || {}; ilimitar(); }
    return YO;
  }
  async function cargarTodos(){
    try{
      const r = await sb().rpc('polen_closet_todos');
      if(r.error) throw r.error;
      const out = {};
      Object.entries(r.data || {}).forEach(([id,a])=>{ out[id] = { look: a.look||{}, duenio: a.duenio||[], pet: a.pet||null }; });
      window._politoArmario = out;
      return out;
    }catch(e){ console.warn('[Closet]', e && e.message); return window._politoArmario || {}; }
  }
  function publicarMio(){
    if(!YO) return;
    window._politoArmario = window._politoArmario || {};
    window._politoArmario[YO.yo] = { look: YO.look||{}, duenio: YO.duenio||[], pet: YO.pet||null };
    try{ opts.onCambio && opts.onCambio(); }catch(e){}
  }
  let _guardarT = null;
  function guardarLuego(){
    clearTimeout(_guardarT);
    _guardarT = setTimeout(async ()=>{
      const look = {}; Object.keys(S.look).forEach(k=>{ if(k!=='pet' && S.look[k]) look[k]=S.look[k]; });
      try{
        const r = await sb().rpc('polen_closet_guardar', { p_look: look, p_pet: S.pet || null });
        if(r.error) throw r.error;
        YO = Object.assign(YO, r.data); ilimitar(); publicarMio();
      }catch(e){ toast('No se pudo guardar tu look. Revisa tu conexión.'); }
    }, 500);
  }

  /* ───────── Polito en el probador ───────── */
  const base = () => (opts.entrada ? opts.entrada() : { dias: 1, contadoHoy: true });
  function reaccion(){   // se pone algo nuevo → contento 2 s y vuelve a su mood real
    if(!P) return; P.mostrar('contento'); clearTimeout(reaccion._t); reaccion._t = setTimeout(()=>{ try{ P && P.set(base()); }catch(e){} }, 2000);
  }
  function petEnEscena(){
    if(S.zona==='pet' && S.petPrueba) return petObj(S.petPrueba);
    if((S.probando||'').startsWith('pet.reno')) return {kind:'reno'};
    return petObj(S.pet);
  }
  function vestir(){
    if(!P) return;
    const look = {...S.look}; if(S.probando && !S.probando.startsWith('pet.')) look[S.probando.split('.')[0]] = S.probando;
    P.vestir(look, { probar: true });
    P.mascota(petEnEscena(), { probar: true });
    const pr = document.querySelector('#pc-ov .probando'); if(pr) pr.classList.toggle('on', !!S.probando || !!(S.zona==='pet' && S.petPrueba && S.petPrueba!==S.pet));
  }
  function montarPolito(){
    const st = document.querySelector('#pc-ov .stage .pol'); if(!st) return;
    if(P){ try{ P.destroy(); }catch(e){} P = null; }
    P = window.Polito.mount(st, { modo:'completo', viewBox:'-20 -150 564 620' });
    try{ P.set(base()); }catch(e){}
    setTimeout(vestir, 950);
  }

  /* ───────── Pintar ───────── */
  function puesto(){
    const ls = Object.entries(S.look).filter(([z,id])=>id).map(([z,id])=>`<span>${esc(nombreDe(id))}${S.vista==='armario'?` <b data-quitar="${z}" title="Quitar">✕</b>`:''}</span>`);
    if(S.pet) ls.push(`<span>${S.pet==='reno'?'Rodolfo':'Mascota'}${S.vista==='armario'?' <b data-quitar="pet" title="Quitar">✕</b>':''}</span>`);
    return ls.join('') || '<span style="opacity:.6">Sin ropa</span>';
  }
  function billetera(){
    return `<span class="wal"><b>${normales()}</b> ◈ normales</span><span class="wal oro"><b>${dorados()}</b> ★ dorados <small>×2</small></span>${YO.media?`<span class="wal oro"><b>${YO.media}</b> prenda guardada</span>`:''}`;
  }
  function mascotaHTML(){
    const libre = maxD() >= 50, tieneReno = YO.duenio.includes('pet.reno.rodolfo');
    const pr = petObj(S.petPrueba || S.pet) || {kind:'cat', color:'naranja'};
    const kinds = [['cat','Gato'],['dog','Perro']].concat(tieneReno?[['reno','Rodolfo']]:[]);
    const sel = `<div class="opc">${kinds.map(([k,n])=>`<button class="tab ${pr.kind===k?'on':''}" data-pet="${k}">${n}</button>`).join('')}${S.pet?'<button class="tab" data-pet="">Sin mascota</button>':''}</div>`
      + (pr.kind==='reno' ? '' : `<div class="cols">${window.Polito.PET_COLS.map(c=>`<button class="${pr.color===c.id?'sel':''}" style="background:${c.color}" data-col="${c.id}" title="${esc(c.nombre)}"></button>`).join('')}</div>`);
    if(!libre){
      const f = 50 - maxD();
      return `<div class="bloq"><b style="color:#1C1F23;font-size:15px">El perro y el gato llegan a los 50 días dorados</b><br>Una mascota con su plantita que acompaña a tu Polito. Te faltan <b>${f} días dorados</b>.<div class="bar"><i style="width:${Math.min(100,maxD()/50*100)}%"></i></div><div style="margin-top:14px;font-size:12px">Mientras tanto puedes verlo: así se vería.${tieneReno?' Rodolfo ya es tuyo: elígelo cuando quieras.':''}</div>${sel}</div>`;
    }
    return `<div class="bloq"><b style="color:#1C1F23;font-size:15px">Tu mascota</b><br>Elige perro o gato y su color. Se queda junto a tu Polito.${sel}</div>`;
  }
  function render(soloDerecha){
    const ov = document.getElementById('pc-ov'); if(!ov) return;
    const prem = S.vista==='premio';
    const cuenta = z => prem ? items(z).length : items(z).filter(i=>YO.duenio.includes(i.id)).length+'/'+items(z).length;
    const tabs = (!prem && navActiva() ? `<button class="tab nav ${S.zona==='nav'?'on':''}" data-z="nav">Navidad <small>${navDias()} ${navDias()===1?'día':'días'}</small></button>` : '')
      + ZONAS.map(([z,n])=>`<button class="tab ${S.zona===z?'on':''}" data-z="${z}">${n} <small>${cuenta(z)}</small></button>`).join('')
      + (prem ? '' : `<button class="tab ${S.zona==='pet'?'on':''}" data-z="pet">Mascota</button>`);
    let grid;
    if(S.zona==='pet') grid = `<div class="scroll">${mascotaHTML()}</div>`;
    else if(S.zona==='nav'){
      const cards = NAV().map(i=>{
        const tuya = YO.duenio.includes(i.id), sel = S.probando===i.id, puesta = i.slot==='pet' ? S.pet==='reno' : S.look[i.slot]===i.id;
        const tag = tuya ? (puesta?'<span class="tag puesta">Puesta</span>':'<span class="tag tuya">Tuya</span>') : `<span class="precio">◈ ${precio(i.id)}</span>`;
        return `<div class="it ${sel?'sel':''} ${tuya?'':'lock'}" data-id="${i.id}">${tag}${thumb(i.id)}<div class="nm">${esc(i.nombre)}${i.slot==='pet'?' · mascota':''}</div></div>`;
      }).join('');
      grid = `<div class="scroll"><div class="navban"><div><b>Colección Navidad</b><span>Solo hasta el 6 de enero. Lo que consigas se queda tuyo para siempre.</span></div><span class="cd">Quedan ${navDias()} ${navDias()===1?'día':'días'}</span></div><div class="grid navg">${cards}</div></div>`;
    }
    else if(!prem){
      const card = (i, lock) => {
        const puesta = S.look[i.slot]===i.id, sel = S.probando===i.id;
        const tag = lock ? `<span class="precio">◈ 1</span>` : (puesta ? '<span class="tag puesta">Puesta</span>' : '');
        return `<div class="it ${sel?'sel':''} ${lock?'lock':''}" data-id="${i.id}">${tag}${thumb(i.id)}<div class="nm">${esc(i.nombre)}</div></div>`;
      };
      const mias = items(S.zona).filter(i=>YO.duenio.includes(i.id)), resto = items(S.zona).filter(i=>!YO.duenio.includes(i.id));
      const nombreZ = (ZONAS.find(z=>z[0]===S.zona)||[])[1]||'';
      grid = `<div class="scroll">
        <div class="sec">En tu closet <small>${mias.length}</small></div>
        ${mias.length ? `<div class="grid mias">${mias.map(i=>card(i,false)).join('')}</div>` : `<div class="vacio">Todavía no tienes nada de ${nombreZ.toLowerCase()}. Pruébate algo de abajo.</div>`}
        ${resto.length ? `<div class="sec">Para conseguir <small>${resto.length} · ◈ 1 c/u</small></div><div class="grid tienda">${resto.map(i=>card(i,true)).join('')}</div>` : ''}
      </div>`;
    }
    else grid = `<div class="scroll"><div class="grid">` + items(S.zona).map(i=>{
      const tuya = YO.duenio.includes(i.id), sel = S.sel===i.id;
      return `<div class="it ${sel?'sel':''}" data-id="${i.id}">${tuya?'<span class="tag tuya">Ya es tuya</span>':''}${thumb(i.id)}<div class="nm">${esc(i.nombre)}</div></div>`;
    }).join('') + `</div></div>`;

    const proxima = (()=>{ const m = maxD(); return m < 5 ? 5 : (Math.floor(m/10)+1)*10; })();
    const der = prem ? `
      <span class="pill" style="background:linear-gradient(180deg,#FFE27A,#F2B630);color:#5A3D00">★ ${maxD()} días dorados</span>
      <h2>¡Ganaste una prenda!</h2>
      <p class="sub">Elige una. Pruébatela tocándola: Polito te la muestra puesta. Es tuya para siempre y la cambias cuando quieras desde Mi closet.${porUsar()>1?` Tienes <b>${porUsar()}</b> por elegir.`:''}</p>
      <div class="tabs">${tabs}</div>${grid}
      <div class="foot"><span class="info">Ganas otra a los ${proxima} días dorados.</span>
        <span><button class="btn sec" data-a="luego">Elegir después</button><button class="btn" data-a="elegir" ${S.sel?'':'disabled'}>${S.sel?'Me quedo con '+esc(nombreDe(S.sel).toLowerCase()):'Elige una prenda'}</button></span></div>`
    : `
      <span class="pill" style="background:#1C1F23;color:#fff">${YO.duenio.length} ${YO.duenio.length===1?'prenda tuya':'prendas tuyas'}</span>
      <h2>Mi closet</h2>
      <p class="sub">Arriba está lo tuyo: tócalo para ponértelo o quitártelo. Abajo, lo que puedes probarte y conseguir con comodines.</p>
      <div class="tabs">${tabs}</div>${grid}
      <div class="foot">${pie()}</div>`;

    if(soloDerecha && ov.querySelector('.right')){ ov.querySelector('.right').innerHTML = der; ov.querySelector('.puesto').innerHTML = puesto(); const w=ov.querySelector('.wals-box'); if(w) w.innerHTML = wallet(); bind(); vestir(); return; }
    ov.querySelector('.pop').innerHTML = `<button class="x" title="Cerrar">✕</button><div class="wrap">
      <div class="left"><div class="stage"><div class="pol"></div><span class="probando">Probando</span></div>
        <div class="puesto">${puesto()}</div>
        ${prem?'':`<div class="wals-box" style="display:flex;flex-direction:column;gap:6px;align-items:center">${wallet()}</div>`}</div>
      <div class="right">${der}</div></div>`;
    bind(); montarPolito();
  }
  function wallet(){
    if(YO.ilimitado) return `<div class="wals"><span class="wal oro"><b>∞</b> Closet ilimitado</span></div>`;
    return `<div class="wals">${billetera()}</div><div style="font-size:12px;color:#4A505C;text-align:center">${porUsar()?`Elecciones por usar: <b>${porUsar()}</b> · `:''}Te alcanza para <b>${saldo()}</b> ${saldo()===1?'prenda':'prendas'}</div>`;
  }
  function pie(){
    const p = S.probando;
    if(p && !YO.duenio.includes(p)){
      const libre = porUsar()>0 && !esNav(p);
      const pr = precio(p);
      return `<span class="info">Te estás probando <b>${esc(nombreDe(p))}</b>. ${libre?'Puedes usar una elección que tienes guardada o pagar con comodines.':`Cuesta ${pr} ${pr===1?'comodín':'comodines'} (un dorado vale por 2). Te alcanza para ${saldo()}.`}</span>
        <span><button class="btn sec" data-a="soltar">Quitar</button>${libre?'<button class="btn" data-a="usar">Usar mi elección</button>':''}<button class="btn morado" data-a="comprar" ${saldo()<pr?'disabled':''}>Comprar · ◈ ${pr}</button></span>`;
    }
    if(S.zona==='pet' && S.petPrueba && S.petPrueba!==S.pet){
      const puede = S.petPrueba==='reno' ? YO.duenio.includes('pet.reno.rodolfo') : maxD()>=50;
      return `<span class="info">${puede?'¿Te quedas con esta mascota?':'Así se vería. La desbloqueas a los 50 días dorados.'}</span><span><button class="btn sec" data-a="soltarPet">Volver</button>${puede?'<button class="btn" data-a="usarPet">Usar esta mascota</button>':''}</span>`;
    }
    return `<span class="info">Toca una prenda tuya para ponértela o quitártela. Se guarda sola.</span><button class="btn" data-a="cerrar">Listo</button>`;
  }
  function encuadrar(){
    document.querySelectorAll('#pc-ov .it svg').forEach(sv=>{
      const g = sv.querySelector('g.c'); if(!g) return; let b; try{ b = g.getBBox(); }catch(e){ return; }
      if(!b.width) return;
      const z = sv.closest('.it').dataset.id.split('.')[0];
      const pad = z==='tat' ? .28 : z==='eye' ? .16 : z==='neck' ? .2 : .1, L = Math.max(b.width, b.height*1.25)*(1+pad*2), cx=b.x+b.width/2, cy=b.y+b.height/2;
      sv.setAttribute('viewBox', `${cx-L/2} ${cy-L/2.5} ${L} ${L/1.25}`);
      const bg = sv.querySelector('.bg'); if(bg){ bg.setAttribute('rx', b.width*.47); bg.setAttribute('ry', b.height*.78); bg.setAttribute('cx',cx); bg.setAttribute('cy',cy); }
    });
  }
  let ocupado = false;
  async function rpc(nombre, args){
    if(ocupado) return null; ocupado = true;
    try{ const r = await sb().rpc(nombre, args); if(r.error) throw r.error; return r.data; }
    catch(e){ toast((e && e.message) || 'Algo salió mal. Intenta de nuevo.'); return null; }
    finally{ ocupado = false; }
  }
  function bind(){
    encuadrar();
    const ov = document.getElementById('pc-ov');
    ov.querySelectorAll('.tab[data-z]').forEach(b=>b.onclick=()=>{ S.zona=b.dataset.z; S.petPrueba=null; render(true); });
    ov.querySelectorAll('[data-quitar]').forEach(b=>b.onclick=()=>{ const z=b.dataset.quitar; if(z==='pet') S.pet=null; else delete S.look[z]; guardarLuego(); render(true); });
    ov.querySelectorAll('.it').forEach(c=>c.onclick=()=>{
      const id=c.dataset.id, z=id.split('.')[0];
      if(S.vista==='premio'){ if(YO.duenio.includes(id)) return toast('Esa ya es tuya: está en tu closet'); S.sel = S.sel===id?null:id; S.probando = S.sel; if(S.sel) reaccion(); }
      else if(YO.duenio.includes(id)){
        S.probando=null;
        if(id==='pet.reno.rodolfo'){ S.pet = S.pet==='reno' ? null : 'reno'; if(S.pet) reaccion(); }
        else if(S.look[z]===id) delete S.look[z]; else { S.look[z]=id; reaccion(); }
        guardarLuego();
      }
      else { S.probando = S.probando===id?null:id; if(S.probando) reaccion(); }
      render(true);
    });
    ov.querySelectorAll('[data-pet]').forEach(b=>b.onclick=()=>{
      const k=b.dataset.pet;
      if(!k){ S.pet=null; S.petPrueba=null; guardarLuego(); render(true); return; }
      const actual = petObj(S.petPrueba||S.pet);
      S.petPrueba = k==='reno' ? 'reno' : k+'.'+((actual && actual.color) || 'naranja');
      reaccion(); render(true);
    });
    ov.querySelectorAll('[data-col]').forEach(b=>b.onclick=()=>{ const a=petObj(S.petPrueba||S.pet); const k=(a && a.kind!=='reno')?a.kind:'cat'; S.petPrueba=k+'.'+b.dataset.col; render(true); });
    ov.querySelectorAll('[data-a]').forEach(b=>b.onclick=async ()=>{
      const a=b.dataset.a, p=S.probando;
      if(a==='cerrar' || a==='luego'){ if(a==='luego') toast('Tu elección queda guardada: úsala desde Mi closet'); cerrar(); return; }
      if(a==='soltar'){ S.probando=null; render(true); return; }
      if(a==='soltarPet'){ S.petPrueba=null; render(true); return; }
      if(a==='usarPet'){ S.pet=S.petPrueba; S.petPrueba=null; guardarLuego(); toast('¡Listo! Tu mascota acompaña a tu Polito'); render(true); return; }
      if(a==='elegir' || a==='usar'){
        const id = a==='elegir' ? S.sel : p; if(!id) return;
        const d = await rpc('polen_closet_elegir', { p_item: id }); if(!d) return;
        YO = Object.assign(YO, d); S.look[id.split('.')[0]] = id; S.sel=null; S.probando=null;
        try{ P && P.set(Object.assign(base(), { evento:'premio' })); }catch(e){}
        toast('¡'+nombreDe(id)+' es tuya! Ya la tienes puesta'); guardarLuego();
        if(a==='elegir' && porUsar()===0){ S.vista='armario'; render(); } else render(true);
        return;
      }
      if(a==='comprar'){
        if(!p) return;
        const d = await rpc('polen_closet_comprar', { p_item: p }); if(!d) return;
        YO = Object.assign(YO, d);
        if(p==='pet.reno.rodolfo') S.pet='reno'; else S.look[p.split('.')[0]] = p;
        S.probando=null; guardarLuego(); reaccion();
        const usoDorado = (d.pago||[]).some(x=>x.startsWith('dorado'));
        toast(nombreDe(p)+(p.startsWith('pet.')?' ya es tuyo':' ya es tuya')+(usoDorado?' · te queda 1 prenda guardada del dorado':''));
        render(true); return;
      }
    });
    ov.querySelector('.x').onclick = cerrar;
  }

  /* ───────── Abrir / cerrar ───────── */
  function cerrar(){
    if(P){ try{ P.destroy(); }catch(e){} P = null; }
    const ov = document.getElementById('pc-ov'); if(ov) ov.remove();
    document.removeEventListener('keydown', alEsc);
  }
  function alEsc(e){ if(e.key==='Escape') cerrar(); }
  async function abrir(o){
    o = o || {};
    if(!window.Polito || !window.Polito.CATALOG){ toast('Cargando a Polito… intenta en un segundo'); return; }
    css(); cerrar();
    const ov = document.createElement('div'); ov.id='pc-ov';
    ov.innerHTML = '<div class="pop"><div style="padding:60px;text-align:center;color:#4A505C">Abriendo tu closet…</div></div>';
    ov.addEventListener('click', e=>{ if(e.target===ov) cerrar(); });
    document.body.appendChild(ov); document.addEventListener('keydown', alEsc);
    try{ await cargarMio(); }catch(e){ ov.querySelector('.pop').innerHTML = '<button class="x">✕</button><div style="padding:50px;text-align:center;color:#4A505C">No se pudo abrir el closet. Revisa tu conexión e intenta de nuevo.</div>'; ov.querySelector('.x').onclick=cerrar; return; }
    if(!YO){ cerrar(); toast('El closet es para el equipo que juega la racha.'); return; }
    const vista = o.vista==='premio' && porUsar()>0 ? 'premio' : 'armario';
    S = { vista, zona: o.zona || (vista==='armario' && navActiva() ? 'nav' : 'hat'), sel:null, look:{...(YO.look||{})}, pet: YO.pet||null, probando:null, petPrueba:null };
    render();
  }
  // Premio pendiente: se ofrece una vez por cada elección nueva.
  async function revisarPremio(){
    try{
      await cargarMio(); if(!YO) return;
      const n = ganadas(), k = 'pc-premio-'+YO.yo+'-'+n;
      if(porUsar()>0 && !localStorage.getItem(k)){ localStorage.setItem(k,'1'); abrir({ vista:'premio' }); }
    }catch(e){}
  }

  window.PolitoCloset = {
    config(o){ opts = Object.assign(opts, o||{}); },
    abrir, cerrar, cargarTodos, revisarPremio,
    petObj,
    get mio(){ return YO; }
  };
})();
