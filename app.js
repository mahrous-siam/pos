(function(){
'use strict';
const SB_URL='https://dlpmovqakyblphhhweku.supabase.co';
const SB_KEY='eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImRscG1vdnFha3libHBoaGh3ZWt1Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTY0MTk1MDYsImV4cCI6MjExMTk5NTUwNn0.3i5Ef9xwA0eA37ynOhT7W4A0sqgNO0ZBHY0r6hBjeco';
const sb=supabase.createClient(SB_URL,SB_KEY,{auth:{persistSession:true,autoRefreshToken:true}});
const LOCAL=!!window.__LOCAL;
const $=(s,r=document)=>r.querySelector(s);
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const ICONS={
pos:'<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M8 7h8M8 11h2M12 11h2M8 15h2M12 15h2M16 11v4"/>',
orders:'<rect x="3" y="4" width="5" height="16" rx="1.5"/><rect x="10" y="4" width="5" height="10" rx="1.5"/><rect x="17" y="4" width="4" height="13" rx="1.5"/>',
box:'<path d="M21 8l-9-5-9 5v8l9 5 9-5z"/><path d="M3 8l9 5 9-5M12 13v8"/>',
users:'<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c0-3.6 2.9-6 6.5-6s6.5 2.4 6.5 6"/><path d="M16 4.6a3.5 3.5 0 0 1 0 6.8M18 14.4c2 .7 3.5 2.4 3.5 5.6"/>',
clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
cash:'<rect x="2.5" y="6.5" width="19" height="11" rx="2"/><circle cx="12" cy="12" r="2.8"/><path d="M6 10.5v3M18 10.5v3"/>',
gear:'<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M4.9 19.1L7 17M17 7l2.1-2.1"/><circle cx="12" cy="12" r="7.5"/>',
print:'<path d="M6 9V3h12v6M6 18H4a1 1 0 0 1-1-1v-6a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v6a1 1 0 0 1-1 1h-2"/><rect x="6" y="14" width="12" height="7" rx="1"/>',
plus:'<path d="M12 5v14M5 12h14"/>',minus:'<path d="M5 12h14"/>',
trash:'<path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/>',
note:'<path d="M5 3h10l4 4v14H5z"/><path d="M14 3v5h5M8 13h8M8 17h5"/>',
search:'<circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/>',
out:'<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9"/>',
check:'<path d="M5 13l4 4L19 7"/>',x:'<path d="M6 6l12 12M18 6L6 18"/>',
edit:'<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M13.5 6.5l4 4"/>',
cart:'<circle cx="9" cy="20" r="1.5"/><circle cx="18" cy="20" r="1.5"/><path d="M2 3h3l2.7 12.4a1 1 0 0 0 1 .8h8.8a1 1 0 0 0 1-.8L20 7H6"/>',
vol:'<path d="M11 5L6 9H2v6h4l5 4zM15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13"/>',
mute:'<path d="M11 5L6 9H2v6h4l5 4zM22 9l-6 6M16 9l6 6"/>',
key:'<circle cx="8" cy="15" r="4"/><path d="M11 12l9-9M16 7l3 3"/>',
img:'<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="10" r="2"/><path d="M21 16l-5-5-8 9"/>',
chart:'<path d="M4 20V11M10 20V5M16 20v-6"/><path d="M2 20h20"/>',
screen:'<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4"/>',
dl:'<path d="M12 3v12M7 11l5 5 5-5M4 21h16"/>'
};
const ic=n=>`<svg class="i" viewBox="0 0 24 24">${ICONS[n]||''}</svg>`;
const UNITS=['قطعة','كيلو','جرام'];
const isWeighted=u=>u==='كيلو'||u==='جرام';
const altUnit=u=>u==='كيلو'?'جرام':(u==='جرام'?'كيلو':'قطعة');
const q3=v=>Math.round(Number(v||0)*1000)/1000;
const toBase=(v,mode,pu)=>q3(Number(v||0)*(mode===pu?1:(pu==='كيلو'&&mode==='جرام'?0.001:(pu==='جرام'&&mode==='كيلو'?1000:1))));
const qtyLabel=(q,u)=>`${money(q)} ${esc(u||'')}`;
const cairoDay=d=>new Date(d).toLocaleDateString('en-CA',{timeZone:TZ});
const PAY={cash:'نقدي',card:'بطاقة',wallet:'محفظة'};
const DEF_SET={paper:'80',show_logo:true,show_name:true,show_contact:true,show_tax_number:true,show_order_no:true,show_date:true,show_cashier:true,show_customer:true,show_item_notes:true,show_unit:true,show_totals_breakdown:true,header_text:'',footer_text:'شكراً لزيارتكم',phone:'',address:'',tax_number:'',tax_percent:0,currency:'ج.م'};
const S={session:null,profile:null,rest:null,products:[],orders:[],staff:[],route:'pos',cart:[],pos:{customer:'',notes:'',discount:'',payment:'cash',cat:'all',q:''},sales:{q:'',p:'today'},sound:localStorage.getItem('snd')!=='0',autoPrint:localStorage.getItem('ap')==='1',cartOpen:false,att:{open:null,mine:[],day:null,team:[],tab:'me'},rep:{p:'7',from:'',to:'',data:null},shift:null,shifts:[],inv:{q:'',low:false},busy:false};
const cfg=()=>Object.assign({},DEF_SET,(S.rest&&S.rest.settings)||{});
const isAdmin=()=>S.profile&&S.profile.role==='admin';
const money=v=>{const n=Number(v||0);return (Math.round(n*100)/100).toLocaleString('en-US',{minimumFractionDigits:Math.round(n*100)%100?2:0,maximumFractionDigits:2})};
const cur=()=>cfg().currency||'ج.م';
const M=v=>`<span class="num">${money(v)}</span> ${esc(cur())}`;
const TZ='Africa/Cairo';
const fTime=t=>new Date(t).toLocaleTimeString('ar-EG-u-nu-latn',{hour:'numeric',minute:'2-digit',timeZone:TZ});
const fDate=t=>new Date(t).toLocaleDateString('ar-EG-u-nu-latn',{day:'numeric',month:'short',year:'numeric',timeZone:TZ});
const fDateN=t=>new Date(t).toLocaleDateString('en-GB',{timeZone:TZ});
const fDay=t=>new Date(t).toLocaleDateString('ar-EG-u-nu-latn',{weekday:'long',day:'numeric',month:'long',timeZone:TZ});
const cairoToday=()=>new Date().toLocaleDateString('en-CA',{timeZone:TZ});
const startOfTodayISO=()=>{const d=cairoToday();const off=new Date().toLocaleString('en-US',{timeZone:TZ,timeZoneName:'longOffset'}).match(/GMT([+-]\d\d:\d\d)/);return new Date(d+'T00:00:00'+(off?off[1]:'+02:00')).toISOString()};
function toast(msg,kind){const t=document.createElement('div');t.className='toast '+(kind||'');t.textContent=msg;$('#toasts').appendChild(t);setTimeout(()=>t.remove(),kind==='err'?5000:2600)}
function errMsg(e){return (e&&e.message)||'حصل خطأ، حاول تاني'}
function modal(html,opts={}){close_modal();const m=document.createElement('div');m.className='mback';m.innerHTML=`<div class="modal ${opts.wide?'w':''}" role="dialog">${html}</div>`;m.addEventListener('mousedown',e=>{if(e.target===m&&!opts.sticky)close_modal()});$('#modal-root').appendChild(m);const f=m.querySelector('[autofocus]');if(f)setTimeout(()=>f.focus(),50);return m}
function close_modal(){$('#modal-root').innerHTML=''}
window.__closeModal=close_modal;
function confirmBox(title,msg,okLabel,danger){return new Promise(res=>{const m=modal(`<header>${esc(title)}</header><div class="body">${esc(msg)}</div><footer><button class="btn ${danger?'danger':''}" id="cy">${esc(okLabel||'تأكيد')}</button><button class="btn ghost" id="cn">إلغاء</button></footer>`);m.querySelector('#cy').onclick=()=>{close_modal();res(true)};m.querySelector('#cn').onclick=()=>{close_modal();res(false)}})}
async function rpc(name,args){const {data,error}=await sb.rpc(name,args||{});if(error)throw error;return data}
let beepCtx;function beep(){if(!S.sound)return;try{beepCtx=beepCtx||new (window.AudioContext||window.webkitAudioContext)();const o=beepCtx.createOscillator(),g=beepCtx.createGain();o.connect(g);g.connect(beepCtx.destination);o.type='sine';o.frequency.setValueAtTime(880,beepCtx.currentTime);o.frequency.setValueAtTime(1175,beepCtx.currentTime+.15);g.gain.setValueAtTime(.18,beepCtx.currentTime);g.gain.exponentialRampToValueAtTime(.001,beepCtx.currentTime+.5);o.start();o.stop(beepCtx.currentTime+.5)}catch(e){}}

/* ---------- signup ---------- */
const slugify=s=>String(s||'').toLowerCase().trim().replace(/[^a-z0-9-]+/g,'-').replace(/-+/g,'-').replace(/^-|-$/g,'').slice(0,40);
function renderSignup(msg){
  $('#root').innerHTML=`<div class="login"><form class="box wide" id="sf">
  <h1>افتح حساب المحل</h1><p class="s">${LOCAL?'دقيقة واحدة وتكون جاهز تشتغل':'دقيقة واحدة وتطلع بلينك منيو خاص بيك'}</p>
  ${msg?`<div class="err">${esc(msg)}</div>`:''}
  <div class="fld"><label class="f">اسم المحل</label><input class="inp" id="sn" placeholder="مثال: محل نقشة" autocomplete="organization"></div>
  <div class="fld" id="sfield"><label class="f">لينك المنيو</label>
    <div style="display:flex;gap:6px;align-items:center;direction:ltr">
      <span style="color:var(--muted);font-size:13px">/menu/</span>
      <input class="inp" id="ss" placeholder="elite-cafe" dir="ltr" style="text-align:left" autocomplete="off">
    </div>
    <div id="smsg" style="font-size:12.5px;margin-top:4px;color:var(--muted)">حروف إنجليزي صغيرة وأرقام وشرطات، من ٣ لـ ٤٠ حرف</div>
  </div>
  <div class="row2"><div class="fld"><label class="f">اسمك</label><input class="inp" id="sfn" placeholder="اسم المسؤول" autocomplete="name"></div>
  <div class="fld"><label class="f">اسم المستخدم</label><input class="inp" id="su" placeholder="admin" dir="ltr" style="text-align:right" autocomplete="username" autocapitalize="none"></div></div>
  <div class="row2"><div class="fld"><label class="f">كلمة السر</label><input class="inp" id="spw" type="password" dir="ltr" style="text-align:right" autocomplete="new-password"></div>
  <div class="fld"><label class="f">تأكيد كلمة السر</label><input class="inp" id="spw2" type="password" dir="ltr" style="text-align:right" autocomplete="new-password"></div></div>
  <button class="btn accent lg block" id="sb">إنشاء الحساب</button>
  <button type="button" class="btn ghost block" id="sback" style="margin-top:8px">عندي حساب بالفعل</button>
  <p class="s" style="margin:12px 0 0;font-size:12px;line-height:1.6">الحساب بيبدأ فاضي: تضيف المنتجات من المخزون، والموظفين من صفحة الموظفين، وتظبط اسم المحل والفاتورة من الإعدادات.</p>
  </form></div>`;
  $('#sback').onclick=()=>renderLogin();
  let lastCheck=0,okSlug=false;
  const sMsg=(t,kind)=>{const el=$('#smsg');el.textContent=t;el.style.color=kind==='ok'?'var(--ok)':(kind==='bad'?'var(--danger)':'var(--muted)')};
  const checkSlug=async(v,force)=>{
    if(LOCAL){okSlug=true;return true}
    const s=slugify(v);
    if(s!==v)$('#ss').value=s;
    if(!s){okSlug=false;sMsg('حروف إنجليزي صغيرة وأرقام وشرطات، من ٣ لـ ٤٠ حرف');return false}
    if(s.length<3||s.length>40){okSlug=false;sMsg('اللينك لازم يكون من ٣ لـ ٤٠ حرف','bad');return false}
    const mine=++lastCheck;
    try{
      const {data,error}=await sb.rpc('slug_available',{p_slug:s});
      if(mine!==lastCheck)return okSlug;
      if(error)throw error;
      okSlug=!!data;
      if(data)sMsg('اللينك متاح: /menu/'+s,'ok');else sMsg('اللينك ده محجوز، جرّب حاجة تانية','bad');
      return okSlug;
    }catch(e){okSlug=false;sMsg('تعذر التأكد من اللينك، حاول تاني','bad');return false}
  };
  let t=null;
  $('#ss').oninput=e=>{e.target.value=slugify(e.target.value);clearTimeout(t);t=setTimeout(()=>checkSlug(e.target.value),450)};
  $('#su').oninput=e=>{e.target.value=String(e.target.value||'').toLowerCase().replace(/[^a-z0-9._-]/g,'');if(!$('#ss').value&&e.target.value)$('#ss').value=slugify(e.target.value)};
  $('#sf').onsubmit=async ev=>{
    ev.preventDefault();
    const name=$('#sn').value.trim(),slug=slugify($('#ss').value),full=$('#sfn').value.trim(),user=$('#su').value.trim().toLowerCase(),pw=$('#spw').value,pw2=$('#spw2').value;
    if(name.length<2)return sMsg('اكتب اسم المحل','bad');
    if(full.length<2)return toast('اكتب اسمك','err');
    if(user.length<3)return toast('اسم المستخدم ٣ حروف على الأقل','err');
    if(pw.length<6)return toast('كلمة السر ٦ حروف على الأقل','err');
    if(pw!==pw2)return toast('كلمتين السر مش متطابقتين','err');
    const b=$('#sb');b.disabled=true;b.textContent='بنجهز المحل...';
    const avail=await checkSlug(slug,true);
    if(!avail){b.disabled=false;b.textContent='إنشاء الحساب';return}
    const {data,error}=await sb.auth.signUp({email:user+'@rstpos.app',password:pw});
    if(error){
      b.disabled=false;b.textContent='إنشاء الحساب';
      const m=/already|registered|exists/i.test(error.message)?'اسم المستخدم ده محجوز، جرّب اسم تاني':errMsg(error);
      return renderSignup(m);
    }
    if(!data||!data.session){
      b.disabled=false;b.textContent='إنشاء الحساب';
      return renderSignup('الحساب اتعمل بس محتاج تأكيد. كلمنا على الرقم اللي في الموقع.');
    }
    const {data:res,error:e2}=await sb.rpc('create_restaurant',{p_name:name,p_slug:slug,p_full_name:full});
    if(e2){
      await sb.auth.signOut();
      b.disabled=false;b.textContent='إنشاء الحساب';
      return renderSignup(e2.message||errMsg(e2));
    }
    toast('تم إنشاء الحساب، أهلاً بيك','ok');
    boot();
  };
}

/* ---------- auth ---------- */
async function boot(){
  const {data}=await sb.auth.getSession();
  S.session=data.session;
  if(!S.session){
    if(LOCAL&&window.LocalDB){const has=await LocalDB.hasUsers();if(!has){renderSignup();return}}
    renderLogin();return}
  try{await loadAll()}catch(e){console.error(e);await sb.auth.signOut();S.session=null;renderLogin('تعذر تحميل بيانات الحساب. سجل الدخول تاني.');return}
  startRealtime();routeInit();
}
function renderLogin(err){
  $('#root').innerHTML=`<div class="login"><form class="box" id="lf">
  <svg class="lg-logo" viewBox="0 0 120 120"><circle cx="60" cy="60" r="58" fill="#1f3d36"/><circle cx="60" cy="60" r="52" fill="none" stroke="#e8b04a" stroke-width="2"/><path d="M34 52h44v14c0 12-9 21-22 21s-22-9-22-21z" fill="#e8b04a"/><path d="M78 56h6a7 7 0 0 1 0 14h-7" fill="none" stroke="#e8b04a" stroke-width="5" stroke-linecap="round"/><path d="M48 46c0-6 6-6 6-12M60 46c0-6 6-6 6-12" fill="none" stroke="#f3e3bd" stroke-width="3.5" stroke-linecap="round"/></svg>
  <h1>تسجيل الدخول</h1><p class="s">نقطة بيع — إدارة المحل</p>
  ${err?`<div class="err">${esc(err)}</div>`:''}
  <div class="fld"><label class="f">اسم المستخدم</label><input class="inp" id="lu" autocomplete="username" autocapitalize="none" dir="ltr" style="text-align:right" required autofocus></div>
  <div class="fld"><label class="f">كلمة السر</label><input class="inp" id="lp" type="password" autocomplete="current-password" dir="ltr" style="text-align:right" required></div>
  <button class="btn lg block" id="lb">دخول</button>
  <button type="button" class="btn ghost block" id="lgo" style="margin-top:8px">محل جديد؟ افتح حساب</button></form></div>`;
  $('#lgo').onclick=()=>renderSignup();
  $('#lf').onsubmit=async e=>{e.preventDefault();const b=$('#lb');b.disabled=true;b.textContent='جاري الدخول...';
    let u=$('#lu').value.trim().toLowerCase();if(!u.includes('@'))u+='@rstpos.app';
    const {error}=await sb.auth.signInWithPassword({email:u,password:$('#lp').value});
    if(error){renderLogin('اسم المستخدم أو كلمة السر غير صحيحة');return}
    boot()}
}
async function logout(){stopRealtime();await sb.auth.signOut();S.session=null;S.profile=null;S.rest=null;S.cart=[];history.replaceState(null,'',location.pathname);renderLogin()}
async function loadAll(){
  const uid=S.session.user.id;
  const {data:p,error}=await sb.from('profiles').select('*').eq('id',uid).single();
  if(error||!p||!p.active)throw error||new Error('inactive');
  S.profile=p;
  const {data:r}=await sb.from('restaurants').select('*').eq('id',p.restaurant_id).single();
  S.rest=r;
  await Promise.all([loadProducts(),loadOrders(),loadStaff(),loadMyAttendance(),loadShifts()]);
}
async function loadProducts(){const {data}=await sb.from('products').select('*').order('category').order('name');S.products=data||[]}
async function loadOrders(){
  const from=dAdd(cairoToday(),-60);
  const {data,error}=await sb.from('orders').select('*, order_items(*)').gte('created_at',from).order('created_at',{ascending:false}).limit(600);
  if(error){console.error(error);return}
  S.orders=data||[];
}
async function loadStaff(){const {data}=await sb.from('profiles').select('*').order('created_at');S.staff=data||[]}
async function loadMyAttendance(){
  const {data}=await sb.from('attendance').select('*').eq('user_id',S.profile.id).order('check_in',{ascending:false}).limit(45);
  S.att.mine=data||[];S.att.open=(data||[]).find(a=>!a.check_out)||null;
}
async function loadShifts(){
  const {data,error}=await sb.from('shifts').select('*').order('opened_at',{ascending:false}).limit(30);
  if(error){console.error(error);return}
  S.shifts=data||[];
  S.shift=(data||[]).find(x=>x.status==='open')||null;
}
/* ---------- realtime ---------- */
let chan,rtTimer;
function startRealtime(){
  stopRealtime();
  chan=sb.channel('rt-'+S.profile.restaurant_id)
   .on('postgres_changes',{event:'*',schema:'public',table:'orders'},p=>{
      if(p.eventType==='INSERT'&&p.new.created_by!==S.profile.id)beep();
      clearTimeout(rtTimer);rtTimer=setTimeout(async()=>{await loadOrders();if(S.route==='sales')renderSalesPage();updateBadges()},250)})
   .on('postgres_changes',{event:'*',schema:'public',table:'products'},async()=>{await loadProducts();if(S.route==='pos')renderPOSGrid();if(S.route==='inventory')renderInventory()})
   .on('postgres_changes',{event:'*',schema:'public',table:'attendance'},async()=>{await loadMyAttendance();if(S.route==='attendance'){if(S.att.tab==='team')await loadTeam();renderAttendance()}})
   .on('postgres_changes',{event:'*',schema:'public',table:'shifts'},async()=>{await loadShifts();if(S.route==='shift')renderShift()})
   .subscribe();
}
function stopRealtime(){if(chan){sb.removeChannel(chan);chan=null}}
/* ---------- shell/router ---------- */
const NAV=[['pos','نقطة البيع','pos',0],['sales','المبيعات','orders',0],['inventory','المخزون','box',0],['attendance','الحضور','clock',0],['shift','الشيفت','cash',1],['reports','التقارير','chart',1],['staff','الموظفين','users',1],['settings','الإعدادات','gear',1]];
function navItems(){return NAV.filter(n=>!n[3]||isAdmin())}
function routeInit(){window.onhashchange=route;
  if(!location.hash)location.hash='#/pos';
  renderShell();route();}
function route(){
  if(!S.profile)return;
  let r=(location.hash||'#/pos').replace('#/','').split('?')[0];
  const ok=navItems().map(n=>n[0]);if(!ok.includes(r)){r='pos';try{history.replaceState(null,'','#/pos')}catch(e){}}
  S.route=r;
  document.querySelectorAll('[data-nav]').forEach(a=>a.classList.toggle('on',a.dataset.nav===r));
  const m=$('#main');m.scrollTop=0;
  ({pos:renderPOS,sales:renderSalesPage,inventory:renderInventory,attendance:renderAttendancePage,staff:renderStaffPage,shift:renderShift,reports:renderReports,settings:renderSettings})[r]();
  updateBadges();
}
function logoImg(){const r=S.rest;return r&&r.logo?`<img src="${esc(r.logo)}" alt="">`:`<div class="logo-ph">🍽</div>`}
function renderShell(){
  const nav=navItems();const initials=(S.profile.full_name||'?').trim().charAt(0);
  const badge=n=>n[0]==='orders'?'<span class="badge" data-badge style="display:none"></span>':'';
  $('#root').innerHTML=`<div class="app">
  <aside class="side"><div class="brand">${logoImg()}<div><b id="bname">${esc(S.rest.name)}</b><small>${isAdmin()?'مدير':'موظف'}</small></div></div>
   <nav class="nav">${nav.map(n=>`<a href="#/${n[0]}" data-nav="${n[0]}">${ic(n[2])}<span>${n[1]}</span>${badge(n)}</a>`).join('')}</nav>
   <div class="me"><div class="av">${esc(initials)}</div><div><b>${esc(S.profile.full_name)}</b><small>${esc(S.profile.username)}</small></div><div class="btns"><button title="كلمة السر" id="pw">${ic('key')}<span>كلمة السر</span></button><button title="خروج" id="lo">${ic('out')}<span>خروج</span></button></div></div></aside>
  <div class="mtop">${logoImg()}<b>${esc(S.rest.name)}</b><button id="pw2">${ic('key')}</button><button id="lo2">${ic('out')}</button></div>
  <main id="main"></main>
  <nav class="bnav">${nav.map(n=>`<a href="#/${n[0]}" data-nav="${n[0]}">${ic(n[2])}<span>${n[1]}</span>${badge(n)}</a>`).join('')}</nav></div>`;
  $('#lo').onclick=$('#lo2').onclick=logout;$('#pw').onclick=$('#pw2').onclick=pwModal;
}
function updateBadges(){}
function pwModal(){
  const m=modal(`<header>تغيير كلمة السر<button class="icon-btn" onclick="__closeModal()">${ic('x')}</button></header><div class="body"><div class="fld"><label class="f">كلمة السر الجديدة</label><input class="inp" id="np" type="password" dir="ltr" style="text-align:right" autofocus></div><div class="fld"><label class="f">تأكيد كلمة السر</label><input class="inp" id="np2" type="password" dir="ltr" style="text-align:right"></div></div><footer><button class="btn" id="sv">حفظ</button><button class="btn ghost" onclick="__closeModal()">إلغاء</button></footer>`);
  m.querySelector('#sv').onclick=async()=>{const a=m.querySelector('#np').value,b=m.querySelector('#np2').value;if(a.length<6)return toast('كلمة السر 6 حروف على الأقل','err');if(a!==b)return toast('كلمتين السر مش متطابقتين','err');
    const {error}=await sb.auth.updateUser({password:a});if(error)return toast(errMsg(error),'err');close_modal();toast('تم تغيير كلمة السر','ok')}
}
/* ---------- receipt ---------- */
function receiptHTML(o,items){
  const c=cfg(),r=S.rest,cu=esc(c.currency||'ج.م');
  const p58=c.paper==='58';
  const lines=items.map(i=>{
    const u=i.disp_unit||i.unit||'',q=i.disp_qty!=null?i.disp_qty:i.qty;
    const pu=c.show_unit&&i.unit?` <span class="u">/ ${esc(i.unit)}</span>`:'';
    return `<tr><td>${esc(i.name)}<div class="it-sub"><span class="num">${money(i.price)}</span>${pu}</div>${c.show_item_notes&&i.notes?`<div class="it-note">- ${esc(i.notes)}</div>`:''}</td><td class="n"><span class="num">${money(q)}</span>${u?` <span class="u">${esc(u)}</span>`:''}</td><td class="n"><span class="num">${money(i.price*i.qty)}</span></td></tr>`}).join('');
  const kv=(k,v)=>`<div class="kv"><span>${k}</span><b>${v}</b></div>`;
  let meta='';
  if(c.show_order_no)meta+=kv('رقم الفاتورة',`<span class="num">#${o.number}</span>`);
  if(c.show_date)meta+=kv('التاريخ',`<span class="num">${fDateN(o.created_at)}</span> <span class="num">${fTime(o.created_at)}</span>`);
  if(c.show_customer&&o.customer_name)meta+=kv('العميل',esc(o.customer_name));
  if(c.show_cashier&&o.created_by_name)meta+=kv('الكاشير',esc(o.created_by_name));
  const showBreak=c.show_totals_breakdown&&(Number(o.discount)>0||Number(o.tax)>0);
  let tot='';
  if(showBreak){tot+=kv('الإجمالي الفرعي',`<span class="num">${money(o.subtotal)}</span>`);
    if(Number(o.discount)>0)tot+=kv('خصم',`<span class="num">-${money(o.discount)}</span>`);
    if(Number(o.tax)>0)tot+=kv(`ضريبة ${money(c.tax_percent)}%`,`<span class="num">${money(o.tax)}</span>`)}
  return `<div class="rcpt ${p58?'p58':''}">
   ${c.show_logo&&r.logo?`<img class="lg" src="${esc(r.logo)}" alt="">`:''}
   ${c.show_name?`<h2>${esc(r.name)}</h2>`:''}
   ${c.header_text?`<div class="c" style="white-space:pre-line">${esc(c.header_text)}</div>`:''}
   ${c.show_contact&&(c.phone||c.address)?`<div class="c">${c.address?esc(c.address):''}${c.phone&&c.address?'<br>':''}${c.phone?`<span class="num">${esc(c.phone)}</span>`:''}</div>`:''}
   ${c.show_tax_number&&c.tax_number?`<div class="c">الرقم الضريبي: <span class="num">${esc(c.tax_number)}</span></div>`:''}
   <hr>${meta}${meta?'<hr>':''}
   <table><thead><tr><th>الصنف</th><th class="n">الكمية</th><th class="n">الإجمالي</th></tr></thead><tbody>${lines}</tbody></table>
   <hr>${tot}${kv('<span class="grand">الإجمالي</span>',`<span class="grand"><span class="num">${money(o.total)}</span> ${cu}</span>`)}
   <div class="kv"><span>الدفع</span><span>${PAY[o.payment_method]||''}</span></div>
   <hr><div class="foot">${esc(c.footer_text||'')}</div></div>`;
}
function printOrder(o,rest){
  const keep=S.rest;if(rest)S.rest=rest;
  $('#print-area').className='';$('#print-area').innerHTML=receiptHTML(o,o.order_items||[]);
  const c=cfg();S.rest=keep;
  let st=$('#pg-style');if(!st){st=document.createElement('style');st.id='pg-style';document.head.appendChild(st)}
  st.textContent=`@media print{@page{size:${c.paper==='58'?'58':'80'}mm auto;margin:0}}`;
  setTimeout(()=>window.print(),80);
}
function receiptModal(o){
  const m=modal(`<header>معاينة الإيصال #${o.number}<button class="icon-btn" onclick="__closeModal()">${ic('x')}</button></header><div class="body" style="background:#d9d4c5;display:flex;justify-content:center">${receiptHTML(o,o.order_items||[])}</div><footer><button class="btn" id="pr">${ic('print')} طباعة</button><button class="btn ghost" onclick="__closeModal()">إغلاق</button></footer>`);
  m.querySelector('#pr').onclick=()=>printOrder(o);
}
/* ---------- POS ---------- */
function cartCalc(){
  const c=cfg();let sub=0;S.cart.forEach(l=>sub+=Number(l.price)*Number(l.qty));
  const disc=Math.min(Math.max(Number(S.pos.discount)||0,0),sub),base=sub-disc;
  const tx=Math.round(base*Number(c.tax_percent||0)*100)/100;
  return {sub,disc,tx,total:Math.round((base+tx)*100)/100,count:S.cart.length};
}
function renderPOS(){
  $('#main').innerHTML=`<div class="page pospage">
  <div class="pos"><section><div class="pos-tools"><input class="inp" id="pq" placeholder="ابحث عن صنف..." value="${esc(S.pos.q)}"></div><div class="cats" id="cats"></div><div class="grid" id="pgrid"></div></section>
  <aside class="card cart" id="cartp"><h3><span>الفاتورة الحالية</span><span style="display:flex;gap:6px"><button class="btn ghost sm" id="clr">مسح</button><button class="icon-btn cart-close" id="cc">${ic('x')}</button></span></h3><div class="meta" id="meta"></div><div class="lines" id="lines"></div><div class="tot" id="tot"></div></aside></div>
  <button class="cartbar" id="cbar"></button></div>`;
  $('#pq').oninput=e=>{S.pos.q=e.target.value;renderPOSGrid()};
  $('#clr').onclick=()=>{S.cart=[];renderCart();renderPOSGrid()};
  $('#cc').onclick=()=>{S.cartOpen=false;$('#cartp').classList.remove('open');renderTotals()};
  $('#cbar').onclick=()=>{S.cartOpen=true;$('#cartp').classList.add('open');renderTotals()};
  renderPOSGrid();renderMeta();renderCart();
  $('#cartp').classList.toggle('open',S.cartOpen);
}
function renderPOSGrid(){
  const g=$('#pgrid');if(!g)return;
  const cats=['all',...new Set(S.products.filter(p=>p.active).map(p=>p.category))];
  $('#cats').innerHTML=cats.map(c=>`<button class="chip ${S.pos.cat===c?'on':''}" data-c="${esc(c)}">${c==='all'?'الكل':esc(c)}</button>`).join('');
  $('#cats').querySelectorAll('.chip').forEach(b=>b.onclick=()=>{S.pos.cat=b.dataset.c;renderPOSGrid()});
  const q=S.pos.q.trim();
  const list=S.products.filter(p=>p.active&&(S.pos.cat==='all'||p.category===S.pos.cat)&&(!q||p.name.includes(q)));
  g.innerHTML=list.length?list.map(p=>{const inCart=S.cart.filter(l=>l.pid===p.id).length;const u=p.unit||'قطعة';
    const low=p.track_stock&&Number(p.stock)>0&&Number(p.stock)<=Number(p.low_stock);
    return `<button class="prod ${p.track_stock&&Number(p.stock)<=0?'out':''}" data-id="${p.id}">${inCart?`<span class="qb">${inCart}</span>`:''}${p.image?`<img class="pimg" src="${esc(p.image)}" alt="">`:''}<b>${esc(p.name)}</b><span class="st">${p.track_stock?(Number(p.stock)<=0?'نفد':(low?`<span style="color:#b42f27">باقي ${qtyLabel(p.stock,u)}</span>`:`متاح ${qtyLabel(p.stock,u)}`)):esc(p.category)}</span><span class="pr">${M(p.price)}<span class="un">/ ${esc(u)}</span></span></button>`}).join(''):`<div class="empty" style="grid-column:1/-1">مفيش أصناف — ضيف منتجاتك من <a href="#/inventory">المخزون</a></div>`;
  g.querySelectorAll('.prod').forEach(b=>b.onclick=()=>{const p=S.products.find(x=>x.id===b.dataset.id);if(p)qtyModal(p)});
}
function qtyModal(p,editIdx){
  const pu=p.unit||'قطعة',weighted=isWeighted(pu),alt=altUnit(pu);
  const line=editIdx!=null?S.cart[editIdx]:null;
  let mode=line?line.dispUnit:(weighted?pu:'قطعة');
  let buf=line?String(line.dispQty):'';
  const m=modal(`<header>${esc(p.name)}<button class="icon-btn" onclick="__closeModal()">${ic('x')}</button></header><div class="body">
   <div style="color:var(--muted);font-size:13px;margin-bottom:10px">${M(p.price)} / ${esc(pu)}${p.track_stock?` · متاح ${qtyLabel(p.stock,pu)}`:''}</div>
   ${weighted?`<div class="seg" id="qm" style="margin-bottom:12px"><button data-m="${pu}" class="${mode===pu?'on':''}">${pu}</button><button data-m="${alt}" class="${mode===alt?'on':''}">${alt}</button></div>`:''}
   <div class="qtybox"><span>الكمية</span><span class="val" id="qv">0<small>${esc(mode)}</small></span></div>
   <div class="quick" id="quick"></div>
   <div class="keypad" id="kp">${['1','2','3','4','5','6','7','8','9','.','0','⌫'].map(k=>`<button data-k="${k}">${k}</button>`).join('')}</div>
   <div class="sumline"><span>الإجمالي</span><b id="qt">0</b></div></div>
   <footer><button class="btn accent" id="qadd">${line?'تعديل الكمية':'أضف للفاتورة'}</button><button class="btn ghost" onclick="__closeModal()">إلغاء</button></footer>`);
  const baseQ=()=>toBase(parseFloat(buf||'0')||0,mode,pu);
  const quickHTML=()=>{
    if(mode==='جرام')return [50,100,250,500,750,1000].map(g=>`<button class="chip" data-q="${g}">${g} جم</button>`).join('');
    if(mode==='كيلو')return ['0.25','0.5','0.75','1','1.5','2'].map(k=>`<button class="chip" data-q="${k}">${k} كجم</button>`).join('');
    return [1,2,3,5,10,12].map(n=>`<button class="chip" data-q="${n}">${n}</button>`).join('');
  };
  const upd=()=>{
    m.querySelector('#qv').innerHTML=`${(buf||'0')} <small>${esc(mode)}</small>`;
    m.querySelector('#qt').innerHTML=M(baseQ()*Number(p.price));
  };
  const bindQuick=()=>m.querySelectorAll('#quick .chip').forEach(b=>b.onclick=()=>{buf=b.dataset.q;upd()});
  if(weighted)m.querySelectorAll('#qm button').forEach(b=>b.onclick=()=>{
    const v=parseFloat(buf||'0')||0;const bq=toBase(v,mode,pu);mode=b.dataset.m;
    const nv=(pu==='كيلو'&&mode==='جرام')?bq*1000:((pu==='جرام'&&mode==='كيلو')?bq/1000:bq);
    buf=bq?String(q3(nv)):'';
    m.querySelectorAll('#qm button').forEach(x=>x.classList.toggle('on',x===b));
    m.querySelector('#quick').innerHTML=quickHTML();bindQuick();upd()});
  m.querySelectorAll('#kp button').forEach(b=>b.onclick=()=>{const k=b.dataset.k;
    if(k==='⌫')buf=buf.slice(0,-1);
    else if(k==='.'){if(mode==='قطعة')return;if(!buf.includes('.'))buf=(buf||'0')+'.'}
    else buf+=k;
    upd()});
  m.querySelector('#qadd').onclick=()=>{
    const q=baseQ();
    if(!(q>0))return toast('ادخل كمية','err');
    if(p.track_stock&&q>Number(p.stock)+1e-9)return toast(`المخزون غير كافي — متاح ${qtyLabel(p.stock,pu)}`,'err');
    const rec={pid:p.id,qty:q,dispQty:q3(parseFloat(buf||'0')||0),dispUnit:mode,price:Number(p.price),notes:line?line.notes:''};
    if(line)S.cart[editIdx]=rec;else S.cart.push(rec);
    close_modal();renderCart();renderPOSGrid();
  };
  m.querySelector('#quick').innerHTML=quickHTML();bindQuick();upd();
}
function renderMeta(){
  const P=S.pos;
  $('#meta').innerHTML=`<input class="inp" id="mc" placeholder="اسم العميل (اختياري)" value="${esc(P.customer)}">`;
  const c=$('#mc');if(c)c.oninput=()=>{P.customer=c.value};
}
function renderCart(){
  const L=$('#lines');if(!L)return;
  L.innerHTML=S.cart.length?S.cart.map((l,i)=>{const p=S.products.find(x=>x.id===l.pid)||{name:'صنف',unit:''};
    return `<div class="line"><div class="nm">${esc(p.name)}<div class="lu">${M(l.price)} / ${esc(p.unit||'قطعة')}</div></div><div style="text-align:end;font-weight:800">${M(l.price*l.qty)}</div>
   <div style="display:flex;gap:6px;align-items:center"><button class="qbtn" data-a="e" data-i="${i}" title="تعديل الكمية">${ic('edit')}<b>${money(l.dispQty)}</b> ${esc(l.dispUnit)}</button><button class="icon-btn" style="width:32px;height:32px" data-a="n" data-i="${i}" title="ملاحظة">${ic('note')}</button></div>
   <div style="text-align:end"><button class="icon-btn" style="width:32px;height:32px;color:var(--danger)" data-a="d" data-i="${i}">${ic('trash')}</button></div>${l.notes?`<div class="nt">${esc(l.notes)}</div>`:''}</div>`}).join(''):`<div class="empty">${ic('cart')}<div>اضغط على صنف عشان تضيفه</div></div>`;
  L.querySelectorAll('[data-a]').forEach(b=>b.onclick=()=>{const i=+b.dataset.i,a=b.dataset.a;
    if(a==='e'){const p=S.products.find(x=>x.id===S.cart[i].pid);if(p)qtyModal(p,i);return}
    if(a==='n'){noteModal(S.cart[i]);return}
    if(a==='d')S.cart.splice(i,1);
    renderCart();renderPOSGrid()});
  renderTotals();
}
function noteModal(l){
  const m=modal(`<header>ملاحظة على الصنف</header><div class="body"><input class="inp" id="nt" value="${esc(l.notes)}" placeholder="مثال: من غير كسر" autofocus></div><footer><button class="btn" id="sv">حفظ</button><button class="btn ghost" onclick="__closeModal()">إلغاء</button></footer>`);
  const go=()=>{l.notes=m.querySelector('#nt').value.trim();close_modal();renderCart()};m.querySelector('#sv').onclick=go;m.querySelector('#nt').onkeydown=e=>{if(e.key==='Enter')go()};
}
function renderTotals(){
  const t=cartCalc(),c=cfg(),P=S.pos;const el=$('#tot');if(!el)return;
  el.innerHTML=`<div class="r"><span>الإجمالي الفرعي</span><b>${M(t.sub)}</b></div>
  <div class="r" style="align-items:center"><span>خصم</span><input class="inp" id="dc" inputmode="decimal" placeholder="0" value="${esc(P.discount)}" style="width:100px;min-height:34px;padding:4px 10px;text-align:center"></div>
  ${t.tx?`<div class="r"><span>ضريبة ${money(c.tax_percent)}%</span><b>${M(t.tx)}</b></div>`:''}
  <div class="r big"><span>الإجمالي</span><b>${M(t.total)}</b></div>
  <div class="seg" id="pay" style="margin-bottom:10px">${Object.entries(PAY).map(([k,v])=>`<button data-p="${k}" class="${P.payment===k?'on':''}">${v}</button>`).join('')}</div>
  <textarea class="inp" id="on" placeholder="ملاحظات على الفاتورة (اختياري)" style="min-height:44px;height:44px;margin-bottom:10px">${esc(P.notes)}</textarea>
  <button class="btn lg block accent" id="place" ${S.cart.length?'':'disabled'}>${ic('check')} تأكيد البيع</button>`;
  const d=$('#dc');d.oninput=()=>{P.discount=d.value;const pos=d.selectionStart;renderTotals();const n=$('#dc');n.focus();try{n.setSelectionRange(pos,pos)}catch(e){}};
  $('#pay').querySelectorAll('button').forEach(b=>b.onclick=()=>{P.payment=b.dataset.p;$('#pay').querySelectorAll('button').forEach(x=>x.classList.toggle('on',x===b))});
  $('#on').oninput=e=>{P.notes=e.target.value};
  $('#place').onclick=placeOrder;
  const bar=$('#cbar');if(bar){bar.innerHTML=`<span>${ic('cart')} الفاتورة (<span class="num">${t.count}</span>)</span><span>${M(t.total)}</span>`;bar.style.display=S.cart.length&&!S.cartOpen?'':'none'}
}
async function placeOrder(){
  if(S.busy||!S.cart.length)return;const P=S.pos;
  S.busy=true;const b=$('#place');b.disabled=true;b.textContent='جاري الحفظ...';
  try{
    const items=S.cart.map(l=>({product_id:l.pid,qty:l.qty,disp_qty:l.dispQty,disp_unit:l.dispUnit,notes:l.notes}));
    const id=await rpc('place_sale',{p_customer:P.customer,p_notes:P.notes,p_discount:Number(P.discount)||0,p_payment:P.payment,p_items:items});
    S.cart=[];Object.assign(P,{customer:'',notes:'',discount:''});S.cartOpen=false;
    await Promise.all([loadOrders(),loadProducts()]);
    const o=S.orders.find(x=>x.id===id);
    toast(`تم تسجيل الفاتورة #${o?o.number:''}`,'ok');
    if(S.route==='pos')renderPOS();updateBadges();
    if(o&&S.autoPrint)printOrder(o);else if(o)offerPrint(o);
  }catch(e){toast(errMsg(e),'err');await loadProducts();if(S.route==='pos'){renderPOSGrid();renderTotals()}}
  S.busy=false;
}
function offerPrint(o){
  const t=document.createElement('div');t.className='toast ok';t.style.pointerEvents='auto';t.innerHTML=`<span>طباعة الإيصال؟</span><button class="btn sm accent" style="min-height:30px">طباعة</button>`;
  t.querySelector('button').onclick=()=>{t.remove();printOrder(o)};$('#toasts').appendChild(t);setTimeout(()=>t.remove(),7000);
}
/* ---------- sales ---------- */
function saleRange(){
  const t=cairoToday(),p=S.sales.p;
  if(p==='yest')return [dAdd(t,-1),t];
  if(p==='7')return [dAdd(t,-6),dAdd(t,1)];
  if(p==='all')return null;
  return [t,dAdd(t,1)];
}
function salesIn(range){
  const list=S.orders.filter(o=>o.status!=='cancelled');
  if(!range)return list;
  return list.filter(o=>{const d=cairoDay(o.created_at);return d>=range[0]&&d<range[1]});
}
function renderSalesPage(){
  const range=saleRange();
  const list=salesIn(range).slice().sort((a,b)=>a.created_at<b.created_at?1:-1);
  const q=S.sales.q.trim();
  const shown=q?list.filter(o=>String(o.number).includes(q)||String(o.customer_name||'').includes(q)||(o.order_items||[]).some(i=>String(i.name).includes(q))):list;
  const total=list.reduce((a,o)=>a+Number(o.total),0);
  const todayList=salesIn([cairoToday(),dAdd(cairoToday(),1)]);
  $('#main').innerHTML=`<div class="page"><div class="ph"><div><h1>المبيعات</h1><p>فواتير المحل — عرض وإعادة طباعة</p></div>
   <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap"><button class="icon-btn" id="snd" title="صوت">${ic(S.sound?'vol':'mute')}</button><a class="btn accent" href="#/pos">${ic('plus')} بيع جديد</a></div></div>
   <div class="stats">
     <div class="card stat"><small>عدد الفواتير</small><b class="num">${list.length}</b></div>
     ${isAdmin()?`<div class="card stat"><small>إجمالي المبيعات</small><b>${M(total)}</b></div><div class="card stat"><small>متوسط الفاتورة</small><b>${M(list.length?total/list.length:0)}</b></div>`:`<div class="card stat"><small>فواتير النهاردة</small><b class="num">${todayList.length}</b></div>`}
   </div>
   <div class="toolbar"><input class="inp" id="sq" placeholder="ابحث برقم الفاتورة أو العميل أو الصنف" value="${esc(S.sales.q)}">${[['today','اليوم'],['yest','أمس'],['7','آخر ٧ أيام'],['all','الكل']].map(([k,l])=>`<button class="chip ${S.sales.p===k?'on':''}" data-sp="${k}">${l}</button>`).join('')}</div>
   <div class="card" style="overflow:hidden">
   ${shown.length?shown.map(o=>{const its=o.order_items||[];const names=its.slice(0,2).map(i=>esc(i.name)).join('، ')+(its.length>2?` +${its.length-2}`:'');
     return `<button class="sale-row" data-view="${o.id}"><div class="sr-top"><b class="num">#${o.number}</b><span class="sr-tot">${M(o.total)}</span></div>
       <div class="sr-sub"><span><span class="num">${fTime(o.created_at)}</span></span><span>${PAY[o.payment_method]||''}</span>${o.customer_name?`<span>${esc(o.customer_name)}</span>`:''}<span>${its.length} صنف</span></div>
       <div class="sr-items">${names||'—'}</div></button>`}).join(''):`<div class="empty">مفيش فواتير في الفترة دي</div>`}
   </div></div>`;
  $('#snd').onclick=()=>{S.sound=!S.sound;localStorage.setItem('snd',S.sound?'1':'0');$('#snd').innerHTML=ic(S.sound?'vol':'mute');if(S.sound)beep()};
  $('#sq').oninput=e=>{S.sales.q=e.target.value;const pos=e.target.selectionStart;renderSalesPage();const n=$('#sq');n.focus();try{n.setSelectionRange(pos,pos)}catch(er){}};
  document.querySelectorAll('[data-sp]').forEach(b=>b.onclick=()=>{S.sales.p=b.dataset.sp;renderSalesPage()});
  document.querySelectorAll('[data-view]').forEach(b=>b.onclick=()=>saleModal(b.dataset.view));
}
function saleModal(id){
  const o=S.orders.find(x=>x.id===id);if(!o)return;
  const items=o.order_items||[];
  const m=modal(`<header><span>فاتورة #${o.number}</span><button class="icon-btn" onclick="__closeModal()">${ic('x')}</button></header>
  <div class="body"><p style="margin:0 0 10px;color:var(--muted);font-size:13px"><span class="num">${fDateN(o.created_at)}</span> ${fTime(o.created_at)}${o.created_by_name?` · ${esc(o.created_by_name)}`:''}${o.customer_name?` · ${esc(o.customer_name)}`:''}</p>
  <table class="tbl"><tbody>${items.map(i=>`<tr><td><b>${esc(i.name)}</b>${i.notes?`<div style="color:#a2641b;font-size:13px">${esc(i.notes)}</div>`:''}</td><td><span class="num">${money(i.disp_qty!=null?i.disp_qty:i.qty)}</span> ${esc(i.disp_unit||i.unit||'')}</td><td style="text-align:end">${M(i.price*i.qty)}</td></tr>`).join('')}
  ${Number(o.discount)>0?`<tr><td>خصم</td><td></td><td style="text-align:end">-${M(o.discount)}</td></tr>`:''}${Number(o.tax)>0?`<tr><td>ضريبة</td><td></td><td style="text-align:end">${M(o.tax)}</td></tr>`:''}
  <tr><td><b>الإجمالي (${PAY[o.payment_method]||''})</b></td><td></td><td style="text-align:end"><b>${M(o.total)}</b></td></tr></tbody></table>
  ${o.notes?`<div class="onote" style="margin-top:10px">${esc(o.notes)}</div>`:''}</div>
  <footer><button class="btn" id="pv">${ic('print')} إيصال</button>${isAdmin()?`<button class="btn danger ghost" id="cx">إلغاء الفاتورة</button>`:''}<button class="btn ghost" onclick="__closeModal()">إغلاق</button></footer>`);
  m.querySelector('#pv').onclick=()=>{close_modal();receiptModal(o)};
  const cx=m.querySelector('#cx');
  if(cx)cx.onclick=async()=>{
    if(!await confirmBox('إلغاء الفاتورة',`هتلغي الفاتورة #${o.number} وترجع الكميات للمخزون. متأكد؟`,'إلغاء الفاتورة',true))return;
    try{await rpc('cancel_sale',{p_id:o.id});await Promise.all([loadOrders(),loadProducts()]);close_modal();renderSalesPage();toast('تم إلغاء الفاتورة','ok')}catch(e){toast(errMsg(e),'err')}
  };
}
/* ---------- inventory ---------- */
/* ---------- inventory ---------- */
function renderInventory(){
  const adm=isAdmin();const q=S.inv.q.trim();
  let list=S.products.filter(p=>(!q||p.name.includes(q)||p.category.includes(q))&&(!S.inv.low||(p.track_stock&&Number(p.stock)<=Number(p.low_stock))));
  const low=S.products.filter(p=>p.active&&p.track_stock&&Number(p.stock)<=Number(p.low_stock)).length;
  const val=S.products.filter(p=>p.track_stock).reduce((a,p)=>a+Number(p.stock)*Number(p.cost),0);
  $('#main').innerHTML=`<div class="page"><div class="ph"><div><h1>المخزون</h1><p>الأصناف وأسعارها وكمياتها — كل صنف بوحدته</p></div>${adm?`<button class="btn accent" id="addp">${ic('plus')} صنف جديد</button>`:''}</div>
  <div class="stats"><div class="card stat"><small>عدد الأصناف</small><b class="num">${S.products.filter(p=>p.active).length}</b></div><div class="card stat"><small>مخزون منخفض</small><b class="num" style="color:${low?'var(--danger)':'inherit'}">${low}</b></div>${adm?`<div class="card stat"><small>قيمة المخزون (بالتكلفة)</small><b>${M(val)}</b></div>`:''}</div>
  <div class="toolbar"><input class="inp" id="iq" placeholder="ابحث..." value="${esc(S.inv.q)}"><button class="chip ${S.inv.low?'on':''}" id="ilow">المخزون المنخفض فقط</button></div>
  <div class="card scroll-x"><table class="tbl"><thead><tr><th>الصنف</th><th class="hide-m">التصنيف</th><th>الوحدة</th><th>سعر البيع</th>${adm?'<th class="hide-m">التكلفة</th>':''}<th>المخزون</th><th></th></tr></thead><tbody>
  ${list.map(p=>{const lowp=p.track_stock&&Number(p.stock)<=Number(p.low_stock);const u=p.unit||'قطعة';return `<tr style="${p.active?'':'opacity:.5'}"><td><div class="prow">${p.image?`<img class="thumb" src="${esc(p.image)}" alt="">`:''}<div><b>${esc(p.name)}</b>${p.active?'':' <span class="pill">موقوف</span>'}</div></div></td><td class="hide-m">${esc(p.category)}</td><td><span class="pill info">${esc(u)}</span></td><td>${M(p.price)}</td>${adm?`<td class="hide-m">${M(p.cost)}</td>`:''}
   <td>${p.track_stock?`<span class="pill ${Number(p.stock)<=0?'bad':lowp?'warn':'ok'} num">${money(p.stock)}</span> <span style="font-size:12px;color:var(--muted)">${esc(u)}</span>`:'<span class="pill">غير محسوب</span>'}</td>
   <td style="text-align:end;white-space:nowrap">${adm?`${p.track_stock?`<button class="btn ghost sm" data-adj="${p.id}">تعديل الكمية</button> `:''}<button class="icon-btn" data-edit="${p.id}">${ic('edit')}</button>`:''}</td></tr>`}).join('')||`<tr><td colspan="7" class="empty">مفيش أصناف</td></tr>`}</tbody></table></div></div>`;
  $('#iq').oninput=e=>{S.inv.q=e.target.value;const pos=e.target.selectionStart;renderInventory();const n=$('#iq');n.focus();n.setSelectionRange(pos,pos)};
  $('#ilow').onclick=()=>{S.inv.low=!S.inv.low;renderInventory()};
  if(adm){$('#addp').onclick=()=>productModal();document.querySelectorAll('[data-edit]').forEach(b=>b.onclick=()=>productModal(S.products.find(p=>p.id===b.dataset.edit)));document.querySelectorAll('[data-adj]').forEach(b=>b.onclick=()=>adjustModal(S.products.find(p=>p.id===b.dataset.adj)))}
}
function productModal(p){
  const e=!!p;p=p||{name:'',category:'',unit:'قطعة',price:'',cost:'',stock:0,track_stock:true,low_stock:5,active:true,image:''};
  const cats=[...new Set(S.products.map(x=>x.category))];
  let unit=p.unit||'قطعة';
  const m=modal(`<header>${e?'تعديل صنف':'صنف جديد'}<button class="icon-btn" onclick="__closeModal()">${ic('x')}</button></header><div class="body">
  <div class="fld"><label class="f">اسم الصنف</label><input class="inp" id="pn" value="${esc(p.name)}" autofocus></div>
  <div class="fld"><label class="f">التصنيف</label><input class="inp" id="pc" list="cl" value="${esc(p.category)}" placeholder="مثال: منظفات"><datalist id="cl">${cats.map(c=>`<option value="${esc(c)}">`).join('')}</datalist></div>
  <div class="fld"><label class="f">الوحدة اللي بتتباع بيها</label><div class="seg" id="pu">${UNITS.map(u=>`<button data-u="${u}" class="${unit===u?'on':''}">${u}</button>`).join('')}</div>
   <div style="font-size:12px;color:var(--muted);margin-top:6px">السعر والتكلفة والمخزون كلهم بالوحدة دي. لو الوحدة كيلو تقدر تبيع بالجرام كمان من غير ما تغيّر حاجة.</div></div>
  <div class="fld"><label class="f">صورة الصنف (اختياري)</label>
   <div class="imgpick"><div class="imgbox" id="pib">${p.image?`<img src="${esc(p.image)}">`:`<div class="ph0">${ic('img')}</div>`}</div>
   <div style="display:flex;flex-direction:column;gap:6px"><button type="button" class="btn ghost sm" id="pch">${ic('img')} اختار صورة أو صوّرها</button><button type="button" class="btn ghost sm" id="pdel">حذف الصورة</button></div></div>
   <input type="file" id="pfile" accept="image/*" hidden><div style="font-size:12px;color:var(--muted);margin-top:4px">الصورة بتتخزن على الجهاز وبتظهر في شاشة البيع والمخزون.</div></div>
  <div class="row2"><div class="fld"><label class="f">سعر البيع <span class="ul">(للوحدة)</span></label><input class="inp" id="pp" inputmode="decimal" value="${esc(p.price)}"></div><div class="fld"><label class="f">التكلفة <span class="ul">(للوحدة)</span></label><input class="inp" id="pk" inputmode="decimal" value="${esc(p.cost)}"></div></div>
  <div class="tog"><span>تتبع المخزون (ينقص مع كل بيع)</span><label class="switch"><input type="checkbox" id="pt" ${p.track_stock?'checked':''}><span></span></label></div>
  <div class="row2" id="stk" style="margin-top:12px"><div class="fld"><label class="f">${e?'الكمية الحالية (من زر تعديل الكمية)':'الكمية الافتتاحية'} <span class="ul">(<span id="u1">${esc(unit)}</span>)</span></label><input class="inp" id="ps" inputmode="decimal" step="0.001" value="${esc(p.stock)}" ${e?'disabled':''}></div><div class="fld"><label class="f">تنبيه عند أقل من <span class="ul">(<span id="u2">${esc(unit)}</span>)</span></label><input class="inp" id="pl" inputmode="decimal" value="${esc(p.low_stock)}"></div></div>
  ${e?`<div class="tog"><span>الصنف متاح للبيع</span><label class="switch"><input type="checkbox" id="pa" ${p.active?'checked':''}><span></span></label></div>`:''}</div>
  <footer><button class="btn" id="sv">حفظ</button><button class="btn ghost" onclick="__closeModal()">إلغاء</button></footer>`);
  m.querySelectorAll('#pu button').forEach(b=>b.onclick=()=>{unit=b.dataset.u;m.querySelectorAll('#pu button').forEach(x=>x.classList.toggle('on',x===b));m.querySelector('#u1').textContent=unit;m.querySelector('#u2').textContent=unit});
  const tg=()=>m.querySelector('#stk').style.display=m.querySelector('#pt').checked?'':'none';m.querySelector('#pt').onchange=tg;tg();
  let img=p.image||'';
  const setImg=v=>{img=v;m.querySelector('#pib').innerHTML=v?`<img src="${v}">`:`<div class="ph0">${ic('img')}</div>`};
  m.querySelector('#pch').onclick=()=>m.querySelector('#pfile').click();
  m.querySelector('#pdel').onclick=()=>setImg('');
  m.querySelector('#pfile').onchange=async ev=>{const f=ev.target.files&&ev.target.files[0];if(!f)return;try{setImg(await resizePhoto(f,720))}catch(er){toast('تعذر قراءة الصورة','err')}};
  m.querySelector('#sv').onclick=async()=>{
    const name=m.querySelector('#pn').value.trim(),price=Number(m.querySelector('#pp').value),cost=Number(m.querySelector('#pk').value||0);
    if(!name)return toast('اكتب اسم الصنف','err');if(!(price>=0)||m.querySelector('#pp').value==='')return toast('اكتب السعر','err');
    const row={name,category:m.querySelector('#pc').value.trim()||'عام',unit,price,cost,track_stock:m.querySelector('#pt').checked,low_stock:Number(m.querySelector('#pl').value||0),image:img||null};
    let r;
    if(e){row.active=m.querySelector('#pa').checked;r=await sb.from('products').update(row).eq('id',p.id)}
    else{row.restaurant_id=S.profile.restaurant_id;row.stock=q3(m.querySelector('#ps').value||0);r=await sb.from('products').insert(row)}
    if(r.error)return toast(errMsg(r.error),'err');
    close_modal();await loadProducts();renderInventory();toast('تم الحفظ','ok')};
}
async function adjustModal(p){
  const u=p.unit||'قطعة';
  const {data:mv}=await sb.from('stock_movements').select('*').eq('product_id',p.id).order('created_at',{ascending:false}).limit(8);
  const m=modal(`<header>تعديل كمية: ${esc(p.name)}<button class="icon-btn" onclick="__closeModal()">${ic('x')}</button></header><div class="body">
  <p>الكمية الحالية: <b class="num">${money(p.stock)}</b> ${esc(u)}</p>
  <div class="seg" id="ad" style="margin-bottom:12px"><button class="on" data-s="1">إضافة (توريد)</button><button data-s="-1">خصم (تالف/جرد)</button></div>
  <div class="row2"><div class="fld"><label class="f">الكمية (${esc(u)})</label><input class="inp" id="aq" inputmode="decimal" step="0.001" autofocus></div><div class="fld"><label class="f">السبب</label><input class="inp" id="ar" placeholder="توريد جديد"></div></div>
  <div class="quick" id="aq2">${[0.25,0.5,1,2,5].map(v=>`<button class="chip" data-q="${v}">${v}</button>`).join('')}</div>
  ${mv&&mv.length?`<h4 style="margin:10px 0 4px">آخر الحركات</h4><ul class="timeline">${mv.map(x=>`<li><i style="background:${x.delta>0?'var(--ok)':'var(--danger)'}"></i><span><b class="num" dir="ltr">${x.delta>0?'+':''}${money(x.delta)}</b> ${esc(u)} · ${esc(x.reason||'')} · ${fDate(x.created_at)} ${fTime(x.created_at)}</span></li>`).join('')}</ul>`:''}</div>
  <footer><button class="btn" id="sv">حفظ</button><button class="btn ghost" onclick="__closeModal()">إلغاء</button></footer>`);
  let sign=1;m.querySelectorAll('#ad button').forEach(b=>b.onclick=()=>{sign=+b.dataset.s;m.querySelectorAll('#ad button').forEach(x=>x.classList.toggle('on',x===b))});
  m.querySelectorAll('#aq2 .chip').forEach(b=>b.onclick=()=>{m.querySelector('#aq').value=b.dataset.q});
  m.querySelector('#sv').onclick=async()=>{const q=Number(m.querySelector('#aq').value);if(!(q>0))return toast('اكتب كمية صحيحة','err');
    try{await rpc('adjust_stock',{p_product:p.id,p_delta:sign*q,p_reason:m.querySelector('#ar').value.trim()||(sign>0?'توريد':'خصم يدوي')});close_modal();await loadProducts();renderInventory();toast('تم تعديل الكمية','ok')}catch(e){toast(errMsg(e),'err')}};
}
/* ---------- staff ---------- */
function renderStaffPage(){
  $('#main').innerHTML=`<div class="page"><div class="ph"><div><h1>الموظفين</h1><p>إضافة الموظفين وتحديد الصلاحيات</p></div><button class="btn accent" id="adds">${ic('plus')} موظف جديد</button></div>
  <div class="card scroll-x"><table class="tbl"><thead><tr><th>الاسم</th><th>اسم المستخدم</th><th>الصلاحية</th><th>الحالة</th><th></th></tr></thead><tbody>
  ${S.staff.map(s=>`<tr style="${s.active?'':'opacity:.55'}"><td><b>${esc(s.full_name)}</b>${s.id===S.profile.id?' <span class="pill info">أنت</span>':''}</td><td><span class="num">${esc(s.username)}</span></td><td><span class="pill ${s.role==='admin'?'warn':''}">${s.role==='admin'?'مدير':'موظف'}</span></td><td><span class="pill ${s.active?'ok':'bad'}">${s.active?'نشط':'موقوف'}</span></td><td style="text-align:end"><button class="icon-btn" data-es="${s.id}">${ic('edit')}</button></td></tr>`).join('')}</tbody></table></div></div>`;
  $('#adds').onclick=()=>staffModal();document.querySelectorAll('[data-es]').forEach(b=>b.onclick=()=>staffModal(S.staff.find(s=>s.id===b.dataset.es)));
}
function staffModal(s){
  const e=!!s;s=s||{full_name:'',username:'',role:'staff',active:true};
  const m=modal(`<header>${e?'تعديل موظف':'موظف جديد'}<button class="icon-btn" onclick="__closeModal()">${ic('x')}</button></header><div class="body">
  <div class="fld"><label class="f">الاسم</label><input class="inp" id="sn" value="${esc(s.full_name)}" autofocus></div>
  <div class="fld"><label class="f">اسم المستخدم (إنجليزي، بدون مسافات)</label><input class="inp" id="su" dir="ltr" style="text-align:right" value="${esc(s.username)}" ${e?'disabled':''} autocapitalize="none"></div>
  <div class="fld"><label class="f">${e?'كلمة سر جديدة (سيبها فاضية لو مش هتغيرها)':'كلمة السر (6 حروف على الأقل)'}</label><input class="inp" id="sp" dir="ltr" style="text-align:right" type="text" autocomplete="new-password"></div>
  <div class="fld"><label class="f">الصلاحية</label><div class="seg" id="sr"><button data-r="staff" class="${s.role==='staff'?'on':''}">موظف</button><button data-r="admin" class="${s.role==='admin'?'on':''}">مدير</button></div></div>
  ${e?`<div class="tog"><span>الحساب نشط</span><label class="switch"><input type="checkbox" id="sa" ${s.active?'checked':''}><span></span></label></div>`:''}</div>
  <footer><button class="btn" id="sv">حفظ</button><button class="btn ghost" onclick="__closeModal()">إلغاء</button></footer>`);
  let role=s.role;m.querySelectorAll('#sr button').forEach(b=>b.onclick=()=>{role=b.dataset.r;m.querySelectorAll('#sr button').forEach(x=>x.classList.toggle('on',x===b))});
  m.querySelector('#sv').onclick=async()=>{const name=m.querySelector('#sn').value.trim();if(!name)return toast('اكتب الاسم','err');
    try{
      if(e)await rpc('update_staff',{p_id:s.id,p_name:name,p_role:role,p_active:m.querySelector('#sa').checked,p_password:m.querySelector('#sp').value||null});
      else await rpc('create_staff',{p_username:m.querySelector('#su').value,p_password:m.querySelector('#sp').value,p_name:name,p_role:role});
      close_modal();await loadStaff();renderStaffPage();toast('تم الحفظ','ok')}catch(er){toast(errMsg(er),'err')}};
}
/* ---------- attendance ---------- */
const hrs=(a,b)=>{const ms=(b?new Date(b):new Date())-new Date(a);const m=Math.max(0,Math.round(ms/60000));return `${Math.floor(m/60)}:${String(m%60).padStart(2,'0')}`};
async function loadTeam(){
  const {data}=await sb.from('attendance').select('*').eq('work_date',S.att.day).order('check_in');S.att.team=data||[];
}
async function renderAttendancePage(){
  S.att.day=S.att.day||cairoToday();
  $('#main').innerHTML=`<div class="page"><div class="ph"><div><h1>الحضور والانصراف</h1><p>${fDay(new Date())}</p></div></div>
  <div id="shift"></div>${isAdmin()?`<div class="seg" style="max-width:340px;margin:18px 0"><button data-t="me" class="${S.att.tab==='me'?'on':''}">سجلي</button><button data-t="team" class="${S.att.tab==='team'?'on':''}">الفريق</button></div>`:''}<div id="attbody"></div></div>`;
  document.querySelectorAll('.seg [data-t]').forEach(b=>b.onclick=()=>{S.att.tab=b.dataset.t;renderAttendancePage()});
  if(isAdmin()&&S.att.tab==='team')await loadTeam();
  renderAttendance();
}
function renderAttendance(){
  const sh=$('#shift');if(!sh)return;const o=S.att.open;
  sh.innerHTML=`<div class="card shift"><div style="flex:1;min-width:200px"><small style="color:var(--muted);font-weight:700">حالتك الآن</small><div class="big">${o?`<span class="dot" style="background:var(--ok)"></span>حاضر`:`<span class="dot" style="background:#b8b29f"></span>غير مسجل`}</div>${o?`<div style="color:var(--muted)">من الساعة <b class="num">${fTime(o.check_in)}</b> · <span class="num">${hrs(o.check_in)}</span> ساعة</div>`:''}</div>
  <button class="btn lg ${o?'danger':''}" id="ci">${o?'تسجيل انصراف':'تسجيل حضور'}</button></div>`;
  $('#ci').onclick=async()=>{const b=$('#ci');b.disabled=true;try{await rpc(o?'check_out':'check_in');await loadMyAttendance();if(S.att.tab==='team')await loadTeam();toast(o?'تم تسجيل الانصراف':'تم تسجيل الحضور','ok');renderAttendance()}catch(e){toast(errMsg(e),'err');b.disabled=false}};
  const body=$('#attbody');
  if(S.att.tab==='team'&&isAdmin()){
    const recs=S.att.team;
    body.innerHTML=`<div class="toolbar"><input class="inp" type="date" id="ad" value="${S.att.day}" style="max-width:200px"><button class="chip" id="td">اليوم</button></div>
    <div class="card scroll-x"><table class="tbl"><thead><tr><th>الموظف</th><th>الحالة</th><th>حضور</th><th>انصراف</th><th>الساعات</th></tr></thead><tbody>
    ${S.staff.filter(s=>s.active||recs.some(r=>r.user_id===s.id)).map(s=>{const rs=recs.filter(r=>r.user_id===s.id);const openR=rs.find(r=>!r.check_out);
      const mins=rs.reduce((a,r)=>a+Math.round(((r.check_out?new Date(r.check_out):new Date())-new Date(r.check_in))/60000),0);
      return `<tr><td><b>${esc(s.full_name)}</b><div style="font-size:12px;color:var(--muted)">${s.role==='admin'?'مدير':'موظف'}</div></td><td><span class="pill ${openR?'ok':rs.length?'info':'bad'}">${openR?'حاضر الآن':rs.length?'انصرف':'غائب'}</span></td>
      <td>${rs.map(r=>`<div class="num">${fTime(r.check_in)}</div>`).join('')||'—'}</td><td>${rs.map(r=>r.check_out?`<div class="num">${fTime(r.check_out)}</div>`:'<div>—</div>').join('')||'—'}</td><td>${rs.length?`<b class="num">${Math.floor(mins/60)}:${String(mins%60).padStart(2,'0')}</b>`:'—'}</td></tr>`}).join('')}</tbody></table></div>`;
    $('#ad').onchange=async e=>{S.att.day=e.target.value||cairoToday();await loadTeam();renderAttendance()};$('#td').onclick=async()=>{S.att.day=cairoToday();await loadTeam();renderAttendance()};
  }else{
    body.innerHTML=`<h3 style="margin:6px 0 10px">سجل حضوري</h3><div class="card scroll-x"><table class="tbl"><thead><tr><th>اليوم</th><th>حضور</th><th>انصراف</th><th>الساعات</th></tr></thead><tbody>
    ${S.att.mine.map(a=>`<tr><td>${fDay(a.check_in)}</td><td class="num">${fTime(a.check_in)}</td><td>${a.check_out?`<span class="num">${fTime(a.check_out)}</span>`:'<span class="pill ok">حاضر</span>'}</td><td><b class="num">${hrs(a.check_in,a.check_out)}</b></td></tr>`).join('')||'<tr><td colspan="4" class="empty">لا يوجد سجل بعد</td></tr>'}</tbody></table></div>`;
  }
}
/* ---------- shift close ---------- */
function shiftWindowOrders(){
  if(!S.shift)return [];
  const from=new Date(S.shift.opened_at).getTime();
  return S.orders.filter(o=>o.status!=='cancelled'&&new Date(o.created_at).getTime()>=from);
}
function shiftLive(){
  const os=shiftWindowOrders();const map=new Map();
  let sub=0,disc=0,tax=0,total=0;
  os.forEach(o=>{
    sub+=Number(o.subtotal)||0;disc+=Number(o.discount)||0;tax+=Number(o.tax)||0;total+=Number(o.total)||0;
    (o.order_items||[]).forEach(i=>{
      const u=i.unit||'قطعة';const k=i.name+'|'+i.price+'|'+u;
      const l=map.get(k)||{name:i.name,price:Number(i.price)||0,qty:0,unit:u};
      l.qty=q3(l.qty+Number(i.qty||0));map.set(k,l);
    });
  });
  const lines=[...map.values()].map(l=>({name:l.name,price:l.price,qty:l.qty,unit:l.unit,total:Math.round(l.qty*l.price*100)/100}))
    .sort((a,b)=>b.total-a.total||String(a.name).localeCompare(String(b.name),'ar'));
  return {count:os.length,sub,disc,tax,total,lines};
}
function renderShift(){
  const live=shiftLive();
  const closed=S.shifts.filter(x=>x.status==='closed').slice(0,15);
  const head=`<div class="ph"><div><h1>الشيفت</h1><p>${S.shift?'الشيفت شغال — الأرقام بتتحدث مع كل فاتورة':'مفيش شيفت مفتوح'}</p></div>${S.shift?`<button class="btn accent" id="sclose">${ic('print')} تقفيل الشيفت وطباعة</button>`:''}</div>`;
  const statusCard=S.shift?`<div class="card pad sec">
    <div class="sh-hd"><div><span class="pill ok">مفتوح</span> <b>${esc(S.shift.opened_by_name||'')}</b> <span class="sh-meta">فتح ${fDate(S.shift.opened_at)} · ${fTime(S.shift.opened_at)}</span></div><button class="btn ghost sm" id="srefresh">تحديث</button></div>
    <div class="stats" style="margin:14px 0 0">
      <div class="card stat"><small>فواتير</small><b class="num">${live.count}</b></div>
      <div class="card stat"><small>أنواع الأصناف</small><b class="num">${live.lines.length}</b></div>
      <div class="card stat"><small>إجمالي الشيفت</small><b>${M(live.total)}</b></div>
    </div>
    ${live.lines.length?`<div class="scroll-x" style="margin-top:16px"><table class="tbl"><thead><tr><th>الصنف</th><th>الكمية</th><th>الوحدة</th><th>سعر الواحد</th><th>الإجمالي</th></tr></thead><tbody>${live.lines.map(l=>`<tr><td><b>${esc(l.name)}</b></td><td><span class="num">${money(l.qty)}</span></td><td><span class="pill info">${esc(l.unit||'')}</span></td><td>${M(l.price)}</td><td><b>${M(l.total)}</b></td></tr>`).join('')}</tbody></table></div>`:`<p class="note">لسه مفيش مبيعات في الشيفت ده.</p>`}
    <p class="note">التقفيل بيحسب الفترة من ${fTime(S.shift.opened_at)} لحد وقت التقفيل، ويطبع فاتورة A4 بكل صنف وكميته وسعره وإجمالي المبلغ.</p>
  </div>`:`<div class="card pad sec"><div class="sh-hd"><div><span class="pill bad">مقفول</span> <span class="sh-meta">افتح شيفت قبل ما تبدأ تبيع، عشان المبيعات تتجمع في فاتورة واحدة.</span></div><button class="btn accent" id="sopen">${ic('cash')} فتح شيفت</button></div></div>`;
  const hist=`<div class="card sec" style="overflow:hidden"><div class="pad" style="padding-bottom:14px"><h3 style="margin:0">شيفتات مقفولة</h3></div>${closed.length?`<div class="scroll-x"><table class="tbl"><thead><tr><th>الفترة</th><th>المسؤول</th><th>فواتير</th><th>الإجمالي</th><th></th></tr></thead><tbody>${closed.map(x=>{const sm=x.summary||{};return `<tr><td><span class="num">${fDateN(x.opened_at)}</span> ${fTime(x.opened_at)} → ${fTime(x.closed_at)}</td><td>${esc(x.closed_by_name||x.opened_by_name||'')}</td><td><span class="num">${sm.orders||0}</span></td><td><b>${M(sm.total||0)}</b></td><td style="text-align:end"><button class="btn ghost sm" data-ps="${x.id}">${ic('print')} طباعة</button></td></tr>`}).join('')}</tbody></table></div>`:`<p class="note" style="padding:0 18px 18px">مفيش شيفتات مقفولة بعد.</p>`}</div>`;
  $('#main').innerHTML=`<div class="page">${head}${statusCard}${hist}</div>`;
  const bOpen=$('#sopen');if(bOpen)bOpen.onclick=openShiftNow;
  const bCls=$('#sclose');if(bCls)bCls.onclick=closeShiftNow;
  const bRef=$('#srefresh');if(bRef)bRef.onclick=async()=>{await loadOrders();renderShift()};
  document.querySelectorAll('[data-ps]').forEach(b=>b.onclick=()=>{const x=S.shifts.find(y=>y.id===b.dataset.ps);if(x&&x.summary)printShift(x.summary);else toast('مفيش ملخص محفوظ للشيفت ده','err')});
}
async function openShiftNow(){
  try{await rpc('open_shift');await loadShifts();renderShift();toast('تم فتح الشيفت','ok')}catch(e){toast(errMsg(e),'err')}
}
async function closeShiftNow(){
  if(!S.shift)return;
  const live=shiftLive();
  const ok=await confirmBox('تقفيل الشيفت',`هيتقفل الشيفت وتطلع فاتورة فيها ${live.count} عملية بيع بإجمالي ${money(live.total)} ${cur()}. متأكد؟`,'اقفل واطبع');
  if(!ok)return;
  const b=$('#sclose');if(b){b.disabled=true;b.textContent='جاري التقفيل...'}
  try{
    const sum=await rpc('close_shift',{p_id:S.shift.id});
    await loadShifts();renderShift();printShift(sum);toast('تم تقفيل الشيفت','ok');
  }catch(e){toast(errMsg(e),'err');const b2=$('#sclose');if(b2){b2.disabled=false;b2.innerHTML=ic('print')+' تقفيل الشيفت وطباعة'}}
}
function a4HTML(s){
  const c=cfg(),r=S.rest,cu=esc(c.currency||'ج.م');
  const rows=(s.lines||[]).map((l,i)=>`<tr><td class="c">${i+1}</td><td>${esc(l.name)}</td><td class="n">${money(l.qty)}</td><td class="c">${esc(l.unit||'')}</td><td class="n">${money(l.price)}</td><td class="n">${money(l.total)}</td></tr>`).join('');
  const payRow=Object.entries(s.pay||{}).map(([k,v])=>`<span class="a4-chip">${PAY[k]||esc(k)}: <b class="num">${money(v)}</b> ${cu}</span>`).join(' ');
  return `<div class="a4doc">
  <header class="a4-h">
    <div class="a4-brand">${r.logo?`<img src="${esc(r.logo)}" alt="">`:''}<div><h1>${esc(s.restaurant||r.name)}</h1>${c.address?`<div>${esc(c.address)}</div>`:''}${c.phone?`<div class="num">${esc(c.phone)}</div>`:''}${c.tax_number?`<div>الرقم الضريبي: <span class="num">${esc(c.tax_number)}</span></div>`:''}</div></div>
    <div class="a4-t"><div class="a4-title">فاتورة تقفيل شيفت</div><div class="a4-sub">ملخص الأصناف المباعة</div></div>
  </header>
  <div class="a4-meta">
    <div><span>من</span><b><span class="num">${fDateN(s.from)}</span> ${fTime(s.from)}</b></div>
    <div><span>إلى</span><b><span class="num">${fDateN(s.to)}</span> ${fTime(s.to)}</b></div>
    <div><span>فتح الشيفت</span><b>${esc(s.opened_by||'')}</b></div>
    <div><span>قفل الشيفت</span><b>${esc(s.closed_by||'')}</b></div>
    <div><span>عدد الفواتير</span><b class="num">${s.orders||0}</b></div>
    <div><span>أنواع الأصناف</span><b class="num">${(s.lines||[]).length}</b></div>
  </div>
  <table class="a4-tbl"><thead><tr><th class="c">#</th><th>الصنف</th><th class="n">الكمية</th><th class="c">الوحدة</th><th class="n">سعر الوحدة (${cu})</th><th class="n">الإجمالي (${cu})</th></tr></thead>
  <tbody>${rows||'<tr><td colspan="6" class="c">مفيش مبيعات في الشيفت ده</td></tr>'}</tbody></table>
  <div class="a4-bottom">
    <div class="a4-side"><div class="a4-box"><div class="a4-boxh">الدفع</div><div>${payRow||'—'}</div>${Number(s.cancelled)>0?`<div style="margin-top:2mm">فواتير ملغية (مش محسوبة): <b class="num">${s.cancelled}</b></div>`:''}</div></div>
    <div class="a4-tot">
      <div><span>إجمالي الأصناف</span><b class="num">${money(s.subtotal)} ${cu}</b></div>
      ${Number(s.discount)>0?`<div><span>الخصم</span><b class="num">- ${money(s.discount)} ${cu}</b></div>`:''}
      ${Number(s.tax)>0?`<div><span>ضريبة ${money(c.tax_percent)}%</span><b class="num">${money(s.tax)} ${cu}</b></div>`:''}
      <div class="a4-grand"><span>الإجمالي العام</span><b class="num">${money(s.total)} ${cu}</b></div>
    </div>
  </div>
  <div class="a4-sign"><div>توقيع الكاشير</div><div>توقيع المدير</div></div>
  <footer class="a4-foot">فاتورة تقفيل شيفت · تقرير داخلي · طُبعت ${fDateN(new Date().toISOString())} ${fTime(new Date().toISOString())}</footer>
  </div>`;
}
function printShift(sum){
  const pa=$('#print-area');pa.className='a4';pa.innerHTML=a4HTML(sum);
  let st=$('#pg-style');if(!st){st=document.createElement('style');st.id='pg-style';document.head.appendChild(st)}
  st.textContent='@media print{@page{size:A4 portrait;margin:12mm}}';
  setTimeout(()=>window.print(),150);
}

/* ---------- settings ---------- */
function renderSettings(){
  const c=cfg();const D=S._draft={name:S.rest.name,logo:S.rest.logo||'',settings:JSON.parse(JSON.stringify(c))};
  const T=(k,l)=>`<div class="tog"><span>${l}</span><label class="switch"><input type="checkbox" data-k="${k}" ${c[k]?'checked':''}><span></span></label></div>`;
  $('#main').innerHTML=`<div class="page"><div class="ph"><div><h1>الإعدادات</h1><p>بيانات المحل وتصميم الفاتورة</p></div><button class="btn accent" id="save">حفظ الإعدادات</button></div>
  <div class="set"><div>
   <div class="card pad sec"><h3>بيانات المحل</h3><div class="logo-up fld"><div id="lgp">${D.logo?`<img src="${esc(D.logo)}">`:`<div class="ph0">${ic('img')}</div>`}</div><div><button class="btn ghost sm" id="lgb">${ic('img')} رفع اللوجو</button> <button class="btn ghost sm" id="lgx">حذف</button><input type="file" id="lgf" accept="image/*" hidden><div style="font-size:12px;color:var(--muted);margin-top:4px">يظهر في الإيصال وفي الشاشة</div></div></div>
    <div class="fld"><label class="f">اسم المحل</label><input class="inp" id="rn" value="${esc(S.rest.name)}"></div>
    <div class="row2"><div class="fld"><label class="f">رقم التليفون</label><input class="inp" data-t="phone" value="${esc(c.phone)}"></div><div class="fld"><label class="f">الرقم الضريبي</label><input class="inp" data-t="tax_number" value="${esc(c.tax_number)}"></div></div>
    <div class="fld"><label class="f">العنوان</label><input class="inp" data-t="address" value="${esc(c.address)}"></div></div>
   <div class="card pad sec"><h3>الضريبة والعملة</h3><div class="row2"><div class="fld"><label class="f">نسبة الضريبة %</label><input class="inp" data-n="tax_percent" inputmode="decimal" value="${esc(c.tax_percent)}"></div><div class="fld"><label class="f">العملة</label><input class="inp" data-t="currency" value="${esc(c.currency)}"></div></div>
    <p class="note" style="margin:0">الخصم بيتكتب في شاشة البيع لكل فاتورة. الضريبة بتتحسب على الإجمالي بعد الخصم.</p></div>
   <div class="card pad sec"><h3>تصميم الفاتورة</h3>
    <div class="fld"><label class="f">نص أعلى الفاتورة</label><textarea class="inp" data-t="header_text" placeholder="مثال: أهلاً بيك">${esc(c.header_text)}</textarea></div>
    <div class="fld"><label class="f">نص أسفل الفاتورة</label><textarea class="inp" data-t="footer_text">${esc(c.footer_text)}</textarea></div>
    <div class="fld"><label class="f">عرض الورق</label><div class="seg" id="pp" style="max-width:260px"><button data-v="80" class="${c.paper!=='58'?'on':''}">80 مم</button><button data-v="58" class="${c.paper==='58'?'on':''}">58 مم</button></div></div>
    ${T('show_logo','إظهار اللوجو')}${T('show_name','إظهار اسم المحل')}${T('show_contact','إظهار العنوان والتليفون')}${T('show_tax_number','إظهار الرقم الضريبي')}${T('show_order_no','رقم الفاتورة')}${T('show_date','التاريخ والوقت')}${T('show_customer','اسم العميل')}${T('show_cashier','اسم الكاشير')}${T('show_unit','إظهار الوحدة مع الكمية')}${T('show_item_notes','ملاحظات الأصناف')}${T('show_totals_breakdown','تفصيل الخصم والضريبة')}
   </div>
   <div class="card pad sec"><h3>الطباعة</h3><div class="tog"><span>طباعة الإيصال تلقائياً بعد كل بيع (على هذا الجهاز)</span><label class="switch"><input type="checkbox" id="ap" ${S.autoPrint?'checked':''}><span></span></label></div></div>
  </div>
  <div class="preview"><div class="pvt">معاينة الإيصال</div><div class="paper-wrap" id="pv"></div><button class="btn ghost sm" id="ptest">${ic('print')} طباعة تجريبية</button></div></div></div>`;
  const draftRest=()=>Object.assign({},S.rest,{name:D.name,logo:D.logo||null,settings:D.settings});
  const sample=()=>{const now=new Date().toISOString();const tx=Number(D.settings.tax_percent)||0;const sub=215,dis=15,base=sub-dis,t=Math.round(base*tx*100)/100;
    return {number:128,customer_name:'أحمد',created_at:now,created_by_name:S.profile.full_name,subtotal:sub,discount:dis,tax:t,total:Math.round((base+t)*100)/100,payment_method:'cash',
      order_items:[{name:'كابتشينو',qty:2,disp_qty:2,disp_unit:'قطعة',unit:'قطعة',price:55,notes:'سكر زيادة'},{name:'مسحوق غسيل',qty:0.75,disp_qty:750,disp_unit:'جرام',unit:'كيلو',price:160},{name:'كرواسون جبنة',qty:1,disp_qty:1,disp_unit:'قطعة',unit:'قطعة',price:30}]}};
  const prev=()=>{const keep=S.rest;S.rest=draftRest();const o=sample();$('#pv').innerHTML=receiptHTML(o,o.order_items);S.rest=keep};
  document.querySelectorAll('[data-k]').forEach(i=>i.onchange=()=>{D.settings[i.dataset.k]=i.checked;prev()});
  document.querySelectorAll('[data-t]').forEach(i=>i.oninput=()=>{D.settings[i.dataset.t]=i.value;prev()});
  document.querySelectorAll('[data-n]').forEach(i=>i.oninput=()=>{D.settings[i.dataset.n]=Number(i.value)||0;prev()});
  $('#rn').oninput=e=>{D.name=e.target.value;prev()};
  $('#pp').querySelectorAll('button').forEach(b=>b.onclick=()=>{D.settings.paper=b.dataset.v;$('#pp').querySelectorAll('button').forEach(x=>x.classList.toggle('on',x===b));prev()});
  $('#lgb').onclick=()=>$('#lgf').click();
  $('#lgx').onclick=()=>{D.logo='';$('#lgp').innerHTML=`<div class="ph0">${ic('img')}</div>`;prev()};
  $('#lgf').onchange=async e=>{const f=e.target.files[0];if(!f)return;try{D.logo=await resizeLogo(f);$('#lgp').innerHTML=`<img src="${D.logo}">`;prev()}catch(er){toast('تعذر قراءة الصورة','err')}};
  $('#ap').onchange=e=>{S.autoPrint=e.target.checked;localStorage.setItem('ap',S.autoPrint?'1':'0')};
  $('#ptest').onclick=()=>printOrder(sample(),draftRest());
  $('#save').onclick=async()=>{
    if(!D.name.trim())return toast('اكتب اسم المحل','err');
    const b=$('#save');b.disabled=true;
    const {error}=await sb.from('restaurants').update({name:D.name.trim(),logo:D.logo||null,settings:D.settings}).eq('id',S.rest.id);
    b.disabled=false;if(error)return toast(errMsg(error),'err');
    S.rest.name=D.name.trim();S.rest.logo=D.logo||null;S.rest.settings=D.settings;renderShell();route();toast('تم حفظ الإعدادات','ok');
  };
  prev();
}
function resizePhoto(file,max){return new Promise((res,rej)=>{const img=new Image();const u=URL.createObjectURL(file);img.onload=()=>{try{const r=Math.min(1,(max||720)/Math.max(img.width,img.height));const c=document.createElement('canvas');c.width=Math.max(1,Math.round(img.width*r));c.height=Math.max(1,Math.round(img.height*r));const ctx=c.getContext('2d');ctx.fillStyle='#fff';ctx.fillRect(0,0,c.width,c.height);ctx.drawImage(img,0,0,c.width,c.height);URL.revokeObjectURL(u);res(c.toDataURL('image/jpeg',0.82))}catch(e){rej(e)}};img.onerror=rej;img.src=u})}
function resizeLogo(file){return new Promise((res,rej)=>{const img=new Image();const u=URL.createObjectURL(file);img.onload=()=>{const max=256,r=Math.min(1,max/Math.max(img.width,img.height));const c=document.createElement('canvas');c.width=Math.round(img.width*r);c.height=Math.round(img.height*r);c.getContext('2d').drawImage(img,0,0,c.width,c.height);URL.revokeObjectURL(u);res(c.toDataURL('image/png'))};img.onerror=rej;img.src=u})}
/* ---------- reports ---------- */
const dAdd=(d,n)=>{const x=new Date(d+'T12:00:00Z');x.setUTCDate(x.getUTCDate()+n);return x.toISOString().slice(0,10)};
const dShort=d=>new Date(d+'T12:00:00Z').toLocaleDateString('ar-EG-u-nu-latn',{weekday:'short',day:'numeric',month:'short',timeZone:'UTC'});
function repRange(){
  const t=cairoToday(),R=S.rep;
  const m={today:[t,dAdd(t,1)],yest:[dAdd(t,-1),t],'7':[dAdd(t,-6),dAdd(t,1)],'30':[dAdd(t,-29),dAdd(t,1)],month:[t.slice(0,8)+'01',dAdd(t,1)]};
  if(R.p==='custom'){const f=R.from||dAdd(t,-6),to=R.to||t;return f<=to?[f,dAdd(to,1)]:[to,dAdd(f,1)]}
  return m[R.p]||m['7'];
}
async function renderReports(){
  const R=S.rep;
  const chips=[['today','اليوم'],['yest','أمس'],['7','آخر ٧ أيام'],['30','آخر ٣٠ يوم'],['month','الشهر ده'],['custom','فترة مخصصة']];
  $('#main').innerHTML=`<div class="page"><div class="ph"><div><h1>التقارير</h1><p>مبيعات وأرباح أي فترة — للمدير فقط</p></div>
    <button class="btn ghost" id="rcsv">${ic('dl')} تصدير CSV</button></div>
    <div class="toolbar" style="margin-bottom:12px">${chips.map(([k,l])=>`<button class="chip${R.p===k?' on':''}" data-rp="${k}">${l}</button>`).join('')}</div>
    ${R.p==='custom'?`<div class="card pad" style="display:flex;gap:10px;align-items:flex-end;flex-wrap:wrap;margin-bottom:12px">
      <div class="fld" style="flex:1;min-width:150px"><label class="f">من</label><input class="inp" type="date" id="rfrom" value="${esc(R.from||dAdd(cairoToday(),-6))}"></div>
      <div class="fld" style="flex:1;min-width:150px"><label class="f">إلى</label><input class="inp" type="date" id="rto" value="${esc(R.to||cairoToday())}"></div>
      <button class="btn accent" id="rgo">اعرض</button></div>`:''}
    <div id="repBody"><div class="card pad note">جاري تحميل التقرير...</div></div></div>`;
  document.querySelectorAll('[data-rp]').forEach(b=>b.onclick=()=>{R.p=b.dataset.rp;renderReports()});
  const go=$('#rgo');if(go)go.onclick=()=>{R.from=$('#rfrom').value;R.to=$('#rto').value;renderReports()};
  $('#rcsv').onclick=repCSV;
  const [from,to]=repRange();
  try{R.data=await rpc('report_data',{p_from:from,p_to:to})}catch(e){R.data=null;toast(errMsg(e),'err')}
  renderRepBody(from,to);
}
function renderRepBody(from,to){
  const B=$('#repBody');if(!B)return;
  const D=S.rep.data;
  if(!D){B.innerHTML=`<div class="card pad note">مش قادر أجيب التقرير دلوقتي. جرّب تحدّث الصفحة.</div>`;return}
  const t=D.totals||{},days=D.days||[],items=D.items||[],hours=D.hours||[];
  const period=`من <span class="num">${dShort(from)}</span> إلى <span class="num">${dShort(dAdd(to,-1))}</span>`;
  if(!Number(t.orders)){B.innerHTML=`<div class="card pad"><h3 style="margin:0 0 6px">مفيش فواتير في الفترة دي</h3><p class="note" style="margin:0">${period}. جرّب فترة أوسع.</p></div>`;return}
  const maxD=Math.max(1,...days.map(d=>Number(d.total)));
  const maxI=Math.max(1,...items.map(i=>Number(i.total)));
  const maxH=Math.max(1,...hours.map(h=>Number(h.total)));
  const sub=Math.max(1,Number(t.subtotal));
  const margin=Number(t.subtotal)>0?Math.round(Number(t.profit)/Number(t.subtotal)*1000)/10:0;
  const kvRow=(k,v,strong)=>`<tr><td>${strong?`<b>${k}</b>`:k}</td><td style="text-align:end">${strong?`<b>${v}</b>`:v}</td></tr>`;
  const byTotal=o=>Object.entries(o||{}).sort((a,b)=>Number(b[1].total)-Number(a[1].total));
  B.innerHTML=`<p class="note" style="margin:0 0 12px">${period} · الفواتير الملغية مش محسوبة</p>
  <div class="stats">
    <div class="card stat"><small>إجمالي المبيعات</small><b>${M(t.total)}</b></div>
    <div class="card stat"><small>عدد الفواتير</small><b class="num">${t.orders}</b></div>
    <div class="card stat"><small>متوسط الفاتورة</small><b>${M(t.avg)}</b></div>
    <div class="card stat"><small>أنواع الأصناف</small><b class="num">${items.length}</b></div>
    <div class="card stat"><small>ربح الأصناف</small><b>${M(t.profit)}</b><small class="num">${margin}% من قيمة الأصناف</small></div>
  </div>
  <div class="rgrid">
    <div class="card sec" style="overflow:hidden"><div class="pad" style="padding-bottom:10px"><h3 style="margin:0">التفاصيل المالية</h3></div>
      <table class="tbl"><tbody>
        ${kvRow('إجمالي الأصناف',M(t.subtotal))}
        ${Number(t.discount)?kvRow('الخصومات','- '+M(t.discount)):''}
        ${Number(t.service)?kvRow('الخدمة',M(t.service)):''}
        ${Number(t.tax)?kvRow('الضريبة',M(t.tax)):''}
        ${kvRow('الإجمالي',M(t.total),true)}
        ${kvRow('تكلفة الأصناف',M(t.cogs))}
        ${kvRow('ربح الأصناف',M(t.profit),true)}
      </tbody></table></div>
    <div class="card sec" style="overflow:hidden"><div class="pad" style="padding-bottom:10px"><h3 style="margin:0">المبيعات يوم بيوم</h3></div>
      <div class="scroll-x"><table class="tbl"><thead><tr><th>اليوم</th><th>فواتير</th><th>الإجمالي</th><th style="width:30%"></th></tr></thead><tbody>
      ${days.map(d=>`<tr><td><span class="num">${dShort(d.d)}</span></td><td><span class="num">${d.orders}</span></td><td><b>${M(d.total)}</b></td><td><div class="rbar"><i style="width:${Math.round(Number(d.total)/maxD*100)}%"></i></div></td></tr>`).join('')}
      </tbody></table></div></div>
  </div>
  <div class="card sec" style="overflow:hidden;margin-bottom:16px"><div class="pad" style="padding-bottom:10px"><h3 style="margin:0">الأصناف الأكثر مبيعاً</h3><p class="note" style="margin:4px 0 0">${items.length} صنف في الفترة · معروض أول ${Math.min(12,items.length)}</p></div>
    <div class="scroll-x"><table class="tbl"><thead><tr><th>الصنف</th><th>الكمية</th><th>القيمة</th><th>النسبة</th><th style="width:24%"></th></tr></thead><tbody>
    ${items.slice(0,12).map(i=>`<tr><td><b>${esc(i.name)}</b></td><td><span class="num">${money(i.qty)}</span></td><td>${M(i.total)}</td><td><span class="num">${Math.round(Number(i.total)/sub*100)}%</span></td><td><div class="rbar"><i style="width:${Math.round(Number(i.total)/maxI*100)}%"></i></div></td></tr>`).join('')}
    </tbody></table></div></div>
  <div class="rgrid">
    <div class="card sec" style="overflow:hidden"><div class="pad" style="padding-bottom:10px"><h3 style="margin:0">طرق الدفع</h3></div>
      <table class="tbl"><tbody>${byTotal(D.pay).map(([k,v])=>`<tr><td>${PAY[k]||esc(k)}</td><td style="text-align:end"><span class="num">${v.orders}</span> طلب</td><td style="text-align:end"><b>${M(v.total)}</b></td></tr>`).join('')}</tbody></table></div>
  </div>
  <div class="card sec" style="overflow:hidden"><div class="pad" style="padding-bottom:6px"><h3 style="margin:0">أوقات الذروة</h3><p class="note" style="margin:4px 0 0">مبيعات كل ساعة في الفترة</p></div>
    <div class="pad" style="padding-top:4px">${hours.map(h=>`<div class="rrow" style="margin:7px 0"><b class="num" style="min-width:62px">${String(h.h).padStart(2,'0')}:00</b><div class="rbar" style="flex:1"><i style="width:${Math.round(Number(h.total)/maxH*100)}%"></i></div><b style="min-width:96px;text-align:end">${M(h.total)}</b></div>`).join('')}</div></div>`;
}
function repCSV(){
  const D=S.rep.data;if(!D)return toast('مفيش تقرير محمّل','err');
  const [from,to]=repRange();const t=D.totals||{};
  const q=v=>{const s=String(v==null?'':v);return /[",\n]/.test(s)?'"'+s.replace(/"/g,'""')+'"':s};
  const L=[];
  L.push(['تقرير مبيعات',from,dAdd(to,-1)].map(q).join(','));
  L.push('');
  L.push(['المؤشر','القيمة'].join(','));
  [['إجمالي المبيعات',t.total],['عدد الفواتير',t.orders],['متوسط الفاتورة',t.avg],['أصناف مباعة',t.qty],['إجمالي الأصناف',t.subtotal],['الخصومات',t.discount],['الضريبة',t.tax],['تكلفة الأصناف',t.cogs],['ربح الأصناف',t.profit]].forEach(r=>L.push(r.map(q).join(',')));
  L.push('');
  L.push(['اليوم','فواتير','الإجمالي'].join(','));
  (D.days||[]).forEach(d=>L.push([d.d,d.orders,d.total].map(q).join(',')));
  L.push('');
  L.push(['الصنف','الكمية','القيمة','التكلفة'].join(','));
  (D.items||[]).forEach(i=>L.push([i.name,i.qty,i.total,i.cogs].map(q).join(',')));
  L.push('');
  L.push(['طريقة الدفع','فواتير','الإجمالي'].join(','));
  Object.entries(D.pay||{}).forEach(([k,v])=>L.push([PAY[k]||k,v.orders,v.total].map(q).join(',')));
  const csv='\ufeff'+L.join('\r\n');
  const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([csv],{type:'text/csv;charset=utf-8'}));a.download=`report-${from}.csv`;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),1500);
  toast('تم تصدير التقرير','ok');
}


window.__app={S,sb};
if(!window.__MENU)boot();
})();
