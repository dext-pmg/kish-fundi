// ══════════════════════════════════════════════════════════════
//  FUNDILINK v2 — Full 4-Role Implementation
// ══════════════════════════════════════════════════════════════
let role = null;
let currentUser = null;
let currentTab = null;
let cart = [];
let loginTab = 'admin';
let activeMap = null; // Leaflet map instance
let fundiMoveInterval = null;

// ── ACCOUNTS ──────────────────────────────────────────────────
let accounts = [
  // Admin
  {id:'a1',name:'Amina Odhiambo',email:'amina@fundilink.co.ke',password:'admin123',role:'admin',
   av:'AO',color:'#f59e0b',jobTitle:'Platform Administrator',phone:'+254 700 111 000',
   status:'active',joined:'Jan 2023',loggedIn:false},
  // Fundis
  {id:'f1',name:'Ibrahim Abdi',email:'ibrahim@fundilink.co.ke',password:'fundi123',role:'fundi',
   av:'IA',color:'#10b981',jobTitle:'Certified Electrician',phone:'+254 712 345 678',
   status:'active',joined:'Jan 2024',loggedIn:false,
   verificationStatus:'verified',rplLevel:3,isOnline:false,
   lat:-1.2700,lng:36.7970},
  {id:'f2',name:'Leeroy Kariuki',email:'leeroy@fundilink.co.ke',password:'fundi456',role:'fundi',
   av:'LK',color:'#06d6a0',jobTitle:'Plumber',phone:'+254 723 456 789',
   status:'active',joined:'Feb 2024',loggedIn:false,
   verificationStatus:'verified',rplLevel:2,isOnline:true,
   lat:-1.2850,lng:36.7850},
  {id:'f3',name:'Grace Njeri',email:'grace@fundilink.co.ke',password:'fundi789',role:'fundi',
   av:'GN',color:'#34d399',jobTitle:'Painter',phone:'+254 734 567 890',
   status:'active',joined:'Mar 2024',loggedIn:false,
   verificationStatus:'pending_verification',rplLevel:null,isOnline:false,
   lat:-1.2600,lng:36.8200},
  // Merchants
  {id:'m1',name:'Lena Waweru',email:'lena@fundilink.co.ke',password:'merch123',role:'merchant',
   av:'LW',color:'#8b5cf6',jobTitle:'Hardware Merchant',phone:'+254 745 678 901',
   status:'active',joined:'Dec 2023',loggedIn:false,storeName:'Kaluwa Hardware',storeArea:'Westlands'},
  {id:'m2',name:'Hassan Omar',email:'hassan@fundilink.co.ke',password:'merch456',role:'merchant',
   av:'HO',color:'#a78bfa',jobTitle:'Electrical Supplier',phone:'+254 756 789 012',
   status:'active',joined:'Nov 2023',loggedIn:false,storeName:'Hassan Electrical',storeArea:'CBD'},
  {id:'m3',name:'Wanjiku Mugo',email:'wanjiku@fundilink.co.ke',password:'merch789',role:'merchant',
   av:'WM',color:'#7c3aed',jobTitle:'Plumbing Merchant',phone:'+254 767 890 123',
   status:'pending',joined:'Feb 2024',loggedIn:false,storeName:'Mugo Plumbing Supplies',storeArea:'Nakuru'},
  // Customers
  {id:'c1',name:'John Kamau',email:'john@example.com',password:'cust123',role:'customer',
   av:'JK',color:'#38bdf8',jobTitle:'Homeowner – Lavington',phone:'+254 700 222 001',
   status:'active',joined:'Mar 2024',loggedIn:false,
   lat:-1.2869,lng:36.7796},
  {id:'c2',name:'Fatuma Ali',email:'fatuma@example.com',password:'cust456',role:'customer',
   av:'FA',color:'#0ea5e9',jobTitle:'Property Manager – Runda',phone:'+254 700 333 002',
   status:'active',joined:'Feb 2024',loggedIn:false,
   lat:-1.2119,lng:36.8044},
];

// ── FUNDI PROFILES ────────────────────────────────────────────
let fundiProfiles = {
  'f1':{name:'Ibrahim Abdi',phone:'+254 712 345 678',email:'ibrahim@fundilink.co.ke',
    location:'Nairobi, Kenya',id_no:'29384756',joined:'January 2024',
    skills:['Electrical Wiring','Solar Installation','Circuit Boards','Generator Repair','Panel Upgrades'],
    areas:['Westlands','Karen','Runda','Lavington','Kilimani'],
    bio:'Certified electrician with 6+ years of experience in residential and commercial installations.',
    trust_score:94},
  'f2':{name:'Leeroy Kariuki',phone:'+254 723 456 789',email:'leeroy@fundilink.co.ke',
    location:'Nairobi, Kenya',id_no:'38495867',joined:'February 2024',
    skills:['Pipe Fitting','Water Systems','Drainage','Waterproofing','Geyser Installation'],
    areas:['Kilimani','Lavington','Hurlingham','South C','Langata'],
    bio:'Expert plumber specialising in residential and commercial water systems.',
    trust_score:88},
  'f3':{name:'Grace Njeri',phone:'+254 734 567 890',email:'grace@fundilink.co.ke',
    location:'Nairobi, Kenya',id_no:'47506978',joined:'March 2024',
    skills:['Interior Painting','Exterior Coating','Texture Finishing'],
    areas:['Nairobi CBD','Parklands','Westlands'],
    bio:'Professional painter with an eye for detail and colour.',
    trust_score:0},
};

// ── VERIFICATION SUBMISSIONS ──────────────────────────────────
let verificationSubmissions = [
  {id:'vs1',fundiId:'f3',name:'Grace Njeri',trade:'Painter',phone:'+254 734 567 890',
   idFront:'ID-GN-front.jpg',idBack:'ID-GN-back.jpg',
   poePhotos:['work1.jpg','work2.jpg','work3.jpg'],
   poeVideo:'intro-video.mp4',toolsPhoto:'tools-GN.jpg',
   submittedAt:'2 Mar 2026',status:'pending'},
  {id:'vs2',fundiId:null,name:'Moses Otieno',trade:'Mason',phone:'+254 745 111 222',
   idFront:'ID-MO-front.jpg',idBack:'ID-MO-back.jpg',
   poePhotos:['masonry1.jpg','masonry2.jpg'],
   poeVideo:null,toolsPhoto:'tools-MO.jpg',
   submittedAt:'5 Mar 2026',status:'pending'},
];

// ── JOBS ──────────────────────────────────────────────────────
let jobs = [
  {id:'JOB-001',customerId:'c1',fundiId:'f1',
   title:'Kitchen Electrical Wiring',category:'Electrical',
   description:'Some sockets in the kitchen have stopped working, need inspection and repair.',
   location:'Lavington, Nairobi',lat:-1.2869,lng:36.7796,
   calloutFee:500,estimatedLabor:2000,
   status:'COMPLETED',escrowAmount:2500,
   materialOrder:null,insuranceActive:false,
   assignedFundiName:'Ibrahim Abdi',
   createdAt:'01 Mar 2026',completedAt:'01 Mar 2026'},
  {id:'JOB-002',customerId:'c1',fundiId:null,
   title:'Water Heater Replacement',category:'Plumbing',
   description:'Old geyser needs to be replaced. House in Lavington.',
   location:'Lavington, Nairobi',lat:-1.2869,lng:36.7796,
   calloutFee:500,estimatedLabor:3500,
   status:'PAID_ESCROW',escrowAmount:4000,
   materialOrder:null,insuranceActive:false,
   assignedFundiName:null,
   createdAt:'Today',completedAt:null},
];

// ── MATERIAL ORDERS ───────────────────────────────────────────
let materialOrders = [];

// ── INVENTORY ─────────────────────────────────────────────────
let inventory = [
  {id:1,name:'MCB Circuit Breaker',category:'Electrical',price:380,stock:142,icon:'⚡',unit:'piece',merchantId:'m2',inStock:true},
  {id:2,name:'PVC Conduit Pipe 20mm',category:'Electrical',price:90,stock:380,icon:'📦',unit:'metre',merchantId:'m1',inStock:true},
  {id:3,name:'Copper Cable 2.5mm²',category:'Wiring',price:720,stock:95,icon:'🔌',unit:'roll',merchantId:'m2',inStock:true},
  {id:4,name:'Teflon Tape',category:'Plumbing',price:45,stock:620,icon:'🔧',unit:'roll',merchantId:'m1',inStock:true},
  {id:5,name:'CPVC Ball Valve ½"',category:'Plumbing',price:280,stock:76,icon:'💧',unit:'piece',merchantId:'m3',inStock:true},
  {id:6,name:'JB Weld Epoxy',category:'Adhesives',price:550,stock:44,icon:'🧪',unit:'pack',merchantId:'m1',inStock:true},
  {id:7,name:'LED Downlight 9W',category:'Lighting',price:420,stock:200,icon:'💡',unit:'piece',merchantId:'m2',inStock:true},
  {id:8,name:'Steel Drill Bit Set',category:'Tools',price:1200,stock:30,icon:'🛠️',unit:'set',merchantId:'m1',inStock:true},
  {id:9,name:'PVC Junction Box',category:'Electrical',price:95,stock:310,icon:'📦',unit:'piece',merchantId:'m2',inStock:true},
  {id:10,name:'Float Valve ½"',category:'Plumbing',price:190,stock:58,icon:'💧',unit:'piece',merchantId:'m3',inStock:true},
  {id:11,name:'Safety Gloves (Pair)',category:'Safety',price:250,stock:150,icon:'🧤',unit:'pair',merchantId:'m1',inStock:true},
  {id:12,name:'Pipe Wrench 14"',category:'Tools',price:890,stock:25,icon:'🔩',unit:'piece',merchantId:'m1',inStock:false},
  {id:13,name:'PPR Pipe 20mm',category:'Plumbing',price:120,stock:200,icon:'💧',unit:'metre',merchantId:'m3',inStock:true},
  {id:14,name:'Solvent Cement',category:'Plumbing',price:380,stock:85,icon:'🧪',unit:'tin',merchantId:'m3',inStock:true},
  {id:15,name:'Cobra Tap',category:'Plumbing',price:650,stock:42,icon:'💧',unit:'piece',merchantId:'m3',inStock:true},
];

// ── MATERIAL CART (fundi's active job materials) ──────────────
let matCart = [];

// ── ORDERS (merchant) ─────────────────────────────────────────
let orders = [
  {id:'ORD-0241',fundiId:'f1',fundiName:'Ibrahim Abdi',items:[{name:'Copper Cable 2.5mm²',qty:2,price:720}],status:'pending',date:'Today',jobId:'JOB-001',merchantId:'m2'},
  {id:'ORD-0238',fundiId:'f2',fundiName:'Leeroy Kariuki',items:[{name:'MCB Circuit Breaker',qty:5,price:380}],status:'processing',date:'Yesterday',jobId:null,merchantId:'m2'},
  {id:'ORD-0234',fundiId:'f1',fundiName:'Ibrahim Abdi',items:[{name:'PVC Conduit Pipe 20mm',qty:10,price:90},{name:'Teflon Tape',qty:3,price:45}],status:'delivered',date:'28 Feb',jobId:null,merchantId:'m1'},
];

// ── WALLETS ───────────────────────────────────────────────────
let wallets = {
  'f1':{available:18500,pending:0,totalEarned:312000},
  'f2':{available:9200,pending:4000,totalEarned:156000},
  'f3':{available:0,pending:0,totalEarned:0},
  'c1':{balance:50000,escrow:4000},
  'c2':{balance:75000,escrow:0},
};

// ── TASKS (admin-visible) ─────────────────────────────────────
let tasks = [
  {id:1,title:'Install Solar Panels',client:'Kibera Estate',location:'Nairobi',pay:4500,status:'open',icon:'⚡',urgency:'high',date:'Today',assignedTo:null},
  {id:2,title:'Plumbing Repair – Kitchen',client:'Westlands Mall',location:'Westlands',pay:2200,status:'open',icon:'🔧',urgency:'medium',date:'Today',assignedTo:null},
  {id:3,title:'Ceiling Fan Installation',client:'Runda Apartments',location:'Runda',pay:1800,status:'open',icon:'⚡',urgency:'low',date:'Tomorrow',assignedTo:null},
  {id:4,title:'Water Pump Maintenance',client:'Lavington House',location:'Lavington',pay:3500,status:'open',icon:'💧',urgency:'high',date:'Today',assignedTo:null},
  {id:5,title:'Electrical Wiring – Office',client:'CBD Tower',location:'CBD',pay:6000,status:'in-progress',icon:'⚡',urgency:'medium',date:'03 Mar',assignedTo:'Ibrahim Abdi'},
  {id:6,title:'Geyser Replacement',client:'Karen Estate',location:'Karen',pay:5200,status:'open',icon:'🔥',urgency:'low',date:'04 Mar',assignedTo:null},
  {id:7,title:'Gate Motor Installation',client:'Muthaiga Home',location:'Muthaiga',pay:7500,status:'completed',icon:'⚙️',urgency:'medium',date:'01 Mar',assignedTo:'Leeroy Kariuki'},
];

const ACCENT = {admin:'var(--admin)',fundi:'var(--fundi)',merchant:'var(--merchant)',customer:'var(--customer)'};
const fmt = n => 'KES '+n.toLocaleString();
const urgBadge = u => u==='high'?'<span class="badge br">high</span>':u==='medium'?'<span class="badge ba">medium</span>':'<span class="badge bb">low</span>';
const statusBadge = s => ({
  'open':'<span class="badge bb">open</span>',
  'in-progress':'<span class="badge ba">in-progress</span>',
  'completed':'<span class="badge bg">completed</span>',
  'pending':'<span class="badge bp">pending</span>',
  'processing':'<span class="badge ba">processing</span>',
  'delivered':'<span class="badge bg">delivered</span>',
  'active':'<span class="badge bg">active</span>',
  'inactive':'<span class="badge br">inactive</span>',
  'suspended':'<span class="badge br">suspended</span>',
  'PAID_ESCROW':'<span class="badge ba">💰 Funds in Escrow</span>',
  'ACCEPTED':'<span class="badge bb">✅ Accepted</span>',
  'FUNDI_EN_ROUTE':'<span class="badge bc">🏍 En Route</span>',
  'CLOCKED_IN':'<span class="badge bg">🔨 In Progress</span>',
  'AWAITING_RELEASE':'<span class="badge ba">⏳ Awaiting Release</span>',
  'COMPLETED':'<span class="badge bg">✓ Completed</span>',
  'review':'<span class="badge bp">review</span>',
  'verified':'<span class="badge bg">✓ Verified</span>',
  'pending_verification':'<span class="badge ba">⏳ Pending Verification</span>',
}[s]||`<span class="badge bb">${s}</span>`);

// ── TABS CONFIG ────────────────────────────────────────────────
const TABS = {
  admin:[
    {id:'overview',label:'Overview',icon:'📊'},
    {id:'verification',label:'Verification',icon:'✅'},
    {id:'users',label:'Users',icon:'👥'},
    {id:'inventory',label:'Inventory',icon:'📦'},
  ],
  fundi:[
    {id:'dashboard',label:'Dashboard',icon:'📊'},
    {id:'jobs',label:'Available Jobs',icon:'🔧'},
    {id:'map',label:'My Map',icon:'🗺️'},
    {id:'materials',label:'Material Hub',icon:'🛒'},
    {id:'wallet',label:'Wallet',icon:'💰'},
    {id:'profile',label:'Profile',icon:'👤'},
  ],
  merchant:[
    {id:'shelf',label:'Digital Shelf',icon:'📦'},
    {id:'orders',label:'Orders',icon:'🧾'},
    {id:'analytics',label:'Analytics',icon:'📈'},
  ],
  customer:[
    {id:'discover',label:'Find a Fundi',icon:'🗺️'},
    {id:'my-jobs',label:'My Jobs',icon:'📋'},
    {id:'wallet',label:'Escrow Wallet',icon:'💰'},
  ],
};

// ════════════════════════════════════════════════════════════════
//  AUTH
// ════════════════════════════════════════════════════════════════
function switchLoginTab(r){
  loginTab = r;
  ['admin','fundi','merchant','customer'].forEach(t=>{
    document.getElementById('lt-'+t).classList.toggle('active',t===r);
  });
  const btn = document.getElementById('login-btn');
  btn.className=`login-btn login-btn-${r}`;
  btn.textContent=`Sign In as ${r.charAt(0).toUpperCase()+r.slice(1)}`;
  document.getElementById('login-err').classList.remove('show');
  document.getElementById('l-email').value='';
  document.getElementById('l-pw').value='';
  document.getElementById('l-email').style.setProperty('--lc',r==='admin'?'var(--admin)':r==='fundi'?'var(--fundi)':r==='merchant'?'var(--merchant)':'var(--customer)');
  renderDemoUsers();
}

function renderDemoUsers(){
  const list=document.getElementById('demo-users-list');
  const roleAccounts=accounts.filter(a=>a.role===loginTab&&a.status!=='suspended');
  list.innerHTML=roleAccounts.map(a=>{
    // Build status indicators
    let statusChip='';
    if(a.role==='fundi'){
      if(a.verificationStatus==='verified'){
        statusChip=`<span style="font-size:.62rem;background:color-mix(in srgb,var(--fundi) 20%,transparent);color:#34d399;padding:.1rem .4rem;border-radius:99px;font-weight:600">✓ Verified</span>`;
      } else if(a.verificationStatus==='pending_verification'){
        statusChip=`<span style="font-size:.62rem;background:color-mix(in srgb,var(--admin) 20%,transparent);color:#fbbf24;padding:.1rem .4rem;border-radius:99px;font-weight:600">⏳ Pending</span>`;
      }
    }
    if(a.status==='pending'){
      statusChip=`<span style="font-size:.62rem;background:color-mix(in srgb,var(--admin) 20%,transparent);color:#fbbf24;padding:.1rem .4rem;border-radius:99px;font-weight:600">⏳ Pending</span>`;
    }
    return `
    <div class="demo-user" onclick="fillCredentials('${a.email}','${a.password}')">
      <div class="demo-av" style="background:${a.color};color:${a.role==='merchant'||a.role==='customer'?'#fff':'#0a0f1a'}">${a.av}</div>
      <div class="demo-name">${a.name}</div>
      <div style="display:flex;align-items:center;gap:.35rem">
        ${a.loggedIn?'<span style="font-size:.65rem;color:var(--fundi)">● live</span>':''}
        ${statusChip}
        <div class="demo-fill">fill</div>
      </div>
    </div>`;
  }).join('');
}

function fillCredentials(email,pw){
  document.getElementById('l-email').value=email;
  document.getElementById('l-pw').value=pw;
  document.getElementById('login-err').classList.remove('show');
}

function togglePw(){
  const inp=document.getElementById('l-pw');
  inp.type=inp.type==='password'?'text':'password';
}

function doLogin(){
  const email=document.getElementById('l-email').value.trim().toLowerCase();
  const pw=document.getElementById('l-pw').value;
  const err=document.getElementById('login-err');
  err.classList.remove('show');
  const acct=accounts.find(a=>a.email.toLowerCase()===email&&a.password===pw&&a.role===loginTab);
  if(!acct){err.textContent='Incorrect email or password.';err.classList.add('show');document.getElementById('l-pw').value='';return;}
  if(acct.status==='suspended'){err.textContent='🚫 Account suspended. Contact admin.';err.classList.add('show');return;}
  if(acct.status==='inactive'){err.textContent='⚠️ Account inactive. Contact admin.';err.classList.add('show');return;}
  if(acct.status==='pending'&&acct.role!=='customer'){err.textContent='⏳ Account pending approval.';err.classList.add('show');return;}
  acct.loggedIn=true;
  currentUser=acct;
  role=acct.role;
  cart=[];matCart=[];
  document.getElementById('login').style.display='none';
  const app=document.getElementById('app');
  app.classList.add('show');
  app.style.setProperty('--accent',ACCENT[role]);
  const av=document.getElementById('hdr-av');
  av.textContent=acct.av;
  av.style.background=acct.color;
  av.style.color=(role==='merchant'||role==='customer')?'#fff':'#0a0f1a';
  document.getElementById('hdr-name').textContent=acct.name;
  document.getElementById('hdr-role').textContent=acct.jobTitle;
  buildNav();
  goTo(TABS[role][0].id);
}

function logout(){
  if(currentUser)currentUser.loggedIn=false;
  if(fundiMoveInterval){clearInterval(fundiMoveInterval);fundiMoveInterval=null;}
  if(activeMap){activeMap.remove();activeMap=null;}
  role=null;currentUser=null;cart=[];matCart=[];
  document.getElementById('app').classList.remove('show');
  document.getElementById('login').style.display='flex';
  document.getElementById('l-email').value='';
  document.getElementById('l-pw').value='';
  document.getElementById('login-err').classList.remove('show');
  // Re-render demo list so any state changes (verified, online) are reflected
  renderDemoUsers();
}

window.addEventListener('DOMContentLoaded',()=>switchLoginTab('admin'));

// ════════════════════════════════════════════════════════════════
//  NAV
// ════════════════════════════════════════════════════════════════
function buildNav(){
  const nav=document.getElementById('app-nav');
  nav.innerHTML=TABS[role].map(t=>{
    let extra='';
    if(t.id==='materials'){
      const activeJob=getActiveFundiJob();
      if(!activeJob||activeJob.status!=='CLOCKED_IN')extra='<span style="font-size:.6rem;color:var(--muted);margin-left:3px">🔒</span>';
    }
    return `<button class="nav-tab" id="tab-${t.id}" onclick="goTo('${t.id}')">${t.icon} ${t.label}${extra}</button>`;
  }).join('');
}

function goTo(id){
  currentTab=id;
  if(activeMap){activeMap.remove();activeMap=null;}
  // Rebuild nav so lock/unlock states refresh (e.g. Materials tab)
  buildNav();
  document.querySelectorAll('.nav-tab').forEach(el=>el.classList.remove('active'));
  const tab=document.getElementById('tab-'+id);
  if(tab)tab.classList.add('active');
  document.getElementById('app-main').innerHTML='';
  renderSection(id);
  setTimeout(initMapsIfNeeded,150);
}

function renderSection(id){
  const main=document.getElementById('app-main');
  const sections={
    // admin
    'overview':adminOverview,'verification':adminVerification,'users':adminUsers,
    'inventory': role==='admin'?adminInventory:(role==='merchant'?merchantShelf:null),
    // fundi
    'dashboard':fundiDashboard,'jobs':fundiJobs,'map':fundiMap,
    'materials':fundiMaterialHub,'wallet':fundiWallet,'profile':fundiProfilePage,
    // merchant
    'shelf':merchantShelf,'orders':merchantOrders,'analytics':merchantAnalytics,
    // customer
    'discover':customerDiscover,'my-jobs':customerMyJobs,
  };
  if(id==='wallet'){
    if(role==='fundi')main.innerHTML=fundiWallet();
    else if(role==='customer')main.innerHTML=customerWallet();
    return;
  }
  const fn=sections[id];
  if(fn)main.innerHTML=fn();
  else main.innerHTML='<div class="empty"><div class="empty-ico">🚧</div><div class="empty-txt">Coming soon</div></div>';
}

// ════════════════════════════════════════════════════════════════
//  HELPER: current fundi's active job
// ════════════════════════════════════════════════════════════════
function getActiveFundiJob(){
  if(!currentUser||role!=='fundi')return null;
  return jobs.find(j=>j.fundiId===currentUser.id&&['ACCEPTED','FUNDI_EN_ROUTE','CLOCKED_IN','AWAITING_RELEASE'].includes(j.status))||null;
}
function getFundiProfile(){
  return fundiProfiles[currentUser.id]||{name:currentUser.name,phone:currentUser.phone,email:currentUser.email,location:'Kenya',id_no:'—',joined:currentUser.joined,skills:[],areas:[],bio:'',trust_score:0};
}
function setFundiProfile(p){fundiProfiles[currentUser.id]=p;}

function accountStatusBadge(s){
  return s==='active'?'<span class="badge bg">active</span>':
         s==='inactive'?'<span class="badge br">inactive</span>':
         s==='pending'?'<span class="badge ba">pending</span>':
         s==='suspended'?'<span class="badge br">suspended</span>':
         `<span class="badge bb">${s}</span>`;
}

// ════════════════════════════════════════════════════════════════
//  ADMIN – OVERVIEW
// ════════════════════════════════════════════════════════════════
function adminOverview(){
  const pendingVerif=verificationSubmissions.filter(v=>v.status==='pending').length;
  const onlineFundis=accounts.filter(a=>a.role==='fundi'&&a.isOnline).length;
  const activeJobs=jobs.filter(j=>['PAID_ESCROW','ACCEPTED','FUNDI_EN_ROUTE','CLOCKED_IN','AWAITING_RELEASE'].includes(j.status)).length;
  const escrowTotal=jobs.filter(j=>j.status!=='COMPLETED').reduce((a,j)=>a+j.escrowAmount,0);
  return `
  <div class="pg-title">Platform Overview</div>
  <div class="pg-sub">Welcome back, Amina. Here's what's happening right now.</div>
  <div class="stats">
    <div class="stat" style="--c:var(--fundi)"><div class="stat-v">${onlineFundis}</div><div class="stat-l">Fundis Online</div></div>
    <div class="stat" style="--c:var(--customer)"><div class="stat-v">${activeJobs}</div><div class="stat-l">Active Jobs</div></div>
    <div class="stat" style="--c:var(--admin)"><div class="stat-v">${fmt(escrowTotal)}</div><div class="stat-l">In Escrow</div></div>
    <div class="stat" style="--c:var(--danger)"><div class="stat-v">${pendingVerif}</div><div class="stat-l">Pending Verification</div></div>
  </div>
  ${pendingVerif>0?`<div class="card" style="border-color:color-mix(in srgb,var(--admin) 30%,transparent)">
    <div class="card-hdr">
      <div style="display:flex;align-items:center;gap:.5rem"><div class="card-title">⚠️ Action Required</div><span class="badge ba">${pendingVerif} pending</span></div>
      <button class="btn btn-a btn-sm" onclick="goTo('verification')">Review Now</button>
    </div>
    <div style="font-size:.83rem;color:var(--muted)">${pendingVerif} Fundi verification submission${pendingVerif>1?'s':''} awaiting your review. Fundis cannot go live until verified.</div>
  </div>`:''}
  <div class="two-col">
    <div class="card">
      <div class="card-title" style="margin-bottom:.75rem">Weekly Job Completions</div>
      <div class="chart-wrap">${[40,65,50,80,55,90,72].map(h=>`<div class="bar bar-f" style="height:${h}%"></div>`).join('')}</div>
      <div class="chart-lbl"><span>Mon</span><span>Tue</span><span>Wed</span><span>Thu</span><span>Fri</span><span>Sat</span><span>Sun</span></div>
    </div>
    <div class="card">
      <div class="card-title" style="margin-bottom:.75rem">Revenue by Category</div>
      <div class="chart-wrap">${[70,45,85,35,60,50].map((h,i)=>`<div class="bar ${i%2===0?'bar-a':'bar-m'}" style="height:${h}%"></div>`).join('')}</div>
      <div class="chart-lbl"><span>Elec</span><span>Plumb</span><span>HVAC</span><span>Paint</span><span>Tile</span><span>Other</span></div>
    </div>
  </div>
  <div class="card">
    <div class="card-hdr"><div class="card-title">Active Jobs</div><span class="badge bg">Live</span></div>
    <div class="tbl-wrap"><table class="tbl"><thead><tr><th>Job</th><th>Customer</th><th>Fundi</th><th>Escrow</th><th>Status</th></tr></thead><tbody>
      ${jobs.map(j=>{
        const cust=accounts.find(a=>a.id===j.customerId);
        return `<tr>
          <td>${j.title}</td>
          <td>${cust?cust.name:'—'}</td>
          <td>${j.assignedFundiName||'<span style="color:var(--muted)">Unassigned</span>'}</td>
          <td style="font-family:'Syne',sans-serif;font-weight:700;color:var(--admin)">${fmt(j.escrowAmount)}</td>
          <td>${statusBadge(j.status)}</td>
        </tr>`;
      }).join('')}
    </tbody></table></div>
  </div>`;
}

// ════════════════════════════════════════════════════════════════
//  ADMIN – VERIFICATION
// ════════════════════════════════════════════════════════════════
function adminVerification(){
  const pending=verificationSubmissions.filter(v=>v.status==='pending');
  const approved=verificationSubmissions.filter(v=>v.status==='approved');
  const rejected=verificationSubmissions.filter(v=>v.status==='rejected');
  return `
  <div class="pg-title">Fundi Verification</div>
  <div class="pg-sub">Review RPL evidence submissions before Fundis can go live.</div>
  <div class="stats">
    <div class="stat" style="--c:var(--admin)"><div class="stat-v">${pending.length}</div><div class="stat-l">Pending Review</div></div>
    <div class="stat" style="--c:var(--fundi)"><div class="stat-v">${approved.length}</div><div class="stat-l">Approved</div></div>
    <div class="stat" style="--c:var(--danger)"><div class="stat-v">${rejected.length}</div><div class="stat-l">Rejected</div></div>
  </div>
  ${pending.length===0?'<div class="card"><div style="text-align:center;padding:2rem;color:var(--muted)">✅ All submissions reviewed. No pending verifications.</div></div>':''}
  ${pending.map(v=>`
  <div class="verif-card">
    <div style="display:flex;align-items:flex-start;justify-content:space-between;gap:1rem;flex-wrap:wrap">
      <div>
        <div style="font-family:'Syne',sans-serif;font-weight:700;font-size:.95rem;margin-bottom:.2rem">${v.name}</div>
        <div style="font-size:.78rem;color:var(--muted);margin-bottom:.5rem">🔧 ${v.trade} · 📱 ${v.phone} · Submitted ${v.submittedAt}</div>
        ${v.adminCreated?`<div style="background:color-mix(in srgb,var(--admin) 12%,transparent);border:1px solid color-mix(in srgb,var(--admin) 25%,transparent);border-radius:7px;padding:.4rem .7rem;font-size:.75rem;color:#fbbf24;margin-bottom:.5rem">⚠️ Admin-created account — awaiting Fundi to self-upload documents before full review.</div>`:''}
        <div style="margin-bottom:.5rem">
          <div style="font-size:.7rem;color:var(--muted);text-transform:uppercase;letter-spacing:.05em;margin-bottom:.3rem">Uploaded Documents</div>
          ${v.idFront?`<span class="verif-doc-badge">🪪 National ID (Front)</span>`:'<span class="verif-doc-badge" style="opacity:.4">🪪 ID Front — missing</span>'}
          ${v.idBack?`<span class="verif-doc-badge">🪪 National ID (Back)</span>`:'<span class="verif-doc-badge" style="opacity:.4">🪪 ID Back — missing</span>'}
          ${(v.poePhotos||[]).map(p=>`<span class="verif-doc-badge">📸 ${p}</span>`).join('')}
          ${v.poeVideo?`<span class="verif-doc-badge">🎥 ${v.poeVideo}</span>`:''}
          ${v.toolsPhoto?`<span class="verif-doc-badge">🛠️ ${v.toolsPhoto}</span>`:'<span class="verif-doc-badge" style="opacity:.4">🛠️ Tools photo — missing</span>'}
        </div>
      </div>
      <div style="display:flex;gap:.5rem;flex-shrink:0">
        ${!v.adminCreated||v.idFront?`<button class="btn btn-f btn-sm" onclick="approveVerification('${v.id}')">✅ Approve</button>`:''}
        <button class="btn btn-danger btn-sm" onclick="rejectVerification('${v.id}')">✗ Reject</button>
      </div>
    </div>
  </div>`).join('')}
  ${approved.length>0?`
  <div class="card">
    <div class="card-hdr"><div class="card-title">Recently Approved</div></div>
    ${approved.map(v=>`
    <div style="display:flex;align-items:center;justify-content:space-between;padding:.6rem 0;border-bottom:1px solid var(--border)">
      <div>
        <span style="font-weight:600;font-size:.85rem">${v.name}</span>
        <span style="font-size:.75rem;color:var(--muted);margin-left:.5rem">${v.trade}</span>
      </div>
      <span class="badge bg">✓ Approved</span>
    </div>`).join('')}
  </div>`:''}`;}

function approveVerification(vsId){
  const vs=verificationSubmissions.find(v=>v.id===vsId);
  showModal(`
    <div class="modal-title">Approve Verification</div>
    <div style="font-size:.85rem;color:var(--muted);margin-bottom:.75rem">Approve <strong style="color:var(--text)">${vs.name}</strong> as a verified Fundi?</div>
    <div class="form-row"><label>Assign RPL Level (1–3)</label>
      <select id="rpl-level">
        <option value="1">RPL Level 1 — Junior Tradesperson</option>
        <option value="2">RPL Level 2 — Skilled Tradesperson</option>
        <option value="3" selected>RPL Level 3 — Master Tradesperson</option>
      </select>
    </div>
    <div style="font-size:.78rem;color:var(--muted);margin-bottom:1rem">They will receive an SMS notification and their status will change to VERIFIED. They can then go online on the map.</div>
    <div class="modal-actions">
      <button class="btn btn-ghost" onclick="closeModal()">Cancel</button>
      <button class="btn btn-f" onclick="doApproveVerification('${vsId}')">✅ Approve & Notify</button>
    </div>`);
}

function doApproveVerification(vsId){
  const vs=verificationSubmissions.find(v=>v.id===vsId);
  vs.status='approved';
  const rplLevel=parseInt(document.getElementById('rpl-level').value)||2;
  if(vs.fundiId){
    const acct=accounts.find(a=>a.id===vs.fundiId);
    if(acct){
      acct.verificationStatus='verified';
      acct.rplLevel=rplLevel;
      acct.status='active';
    }
  }
  closeModal();
  // Immediately refresh the demo accounts list on the login screen
  renderDemoUsers();
  toast(`✅ ${vs.name} is now Verified (RPL ${rplLevel})! SMS sent.`,'#10b981');
  goTo('verification');
}

function rejectVerification(vsId){
  const vs=verificationSubmissions.find(v=>v.id===vsId);
  showModal(`
    <div class="modal-title">Reject Submission</div>
    <div class="confirm-msg">Reject <strong>${vs.name}</strong>'s verification? They will be notified to resubmit with better evidence.</div>
    <div class="form-row"><label>Reason (optional)</label><textarea id="rej-reason" rows="2" placeholder="e.g. ID photo unclear, need better PoE photos"></textarea></div>
    <div class="modal-actions">
      <button class="btn btn-ghost" onclick="closeModal()">Cancel</button>
      <button class="btn btn-danger" onclick="doRejectVerification('${vsId}')">Reject</button>
    </div>`);
}
function doRejectVerification(vsId){
  verificationSubmissions.find(v=>v.id===vsId).status='rejected';
  closeModal();toast('Submission rejected. Fundi notified.','#ef4444');goTo('verification');
}

// ════════════════════════════════════════════════════════════════
//  ADMIN – USERS
// ════════════════════════════════════════════════════════════════
function adminUsers(){
  const fundis=accounts.filter(a=>a.role==='fundi');
  const merchants=accounts.filter(a=>a.role==='merchant');
  const customers=accounts.filter(a=>a.role==='customer');
  const online=accounts.filter(a=>a.loggedIn).length;
  return `
  <div class="pg-title">User Management</div>
  <div class="pg-sub">Manage all accounts, sessions, and access.</div>
  <div class="stats">
    <div class="stat" style="--c:var(--fundi)"><div class="stat-v">${fundis.length}</div><div class="stat-l">Fundis</div></div>
    <div class="stat" style="--c:var(--merchant)"><div class="stat-v">${merchants.length}</div><div class="stat-l">Merchants</div></div>
    <div class="stat" style="--c:var(--customer)"><div class="stat-v">${customers.length}</div><div class="stat-l">Customers</div></div>
    <div class="stat" style="--c:var(--fundi)"><div class="stat-v">${online}</div><div class="stat-l">Online Now</div></div>
  </div>
  <div class="card">
    <div class="card-hdr"><div class="card-title">🔧 Fundi Accounts</div><button class="btn btn-f btn-sm" onclick="openAddAccountModal('fundi')">+ Add Fundi</button></div>
    <div class="tbl-wrap"><table class="tbl"><thead><tr><th>Name</th><th>Trade</th><th>Verification</th><th>RPL</th><th>Status</th><th>Actions</th></tr></thead>
    <tbody>${fundis.map(a=>`
      <tr>
        <td><span style="display:inline-flex;align-items:center;justify-content:center;width:28px;height:28px;border-radius:7px;background:color-mix(in srgb,var(--fundi) 20%,transparent);color:#34d399;font-size:.7rem;font-weight:700;margin-right:.45rem">${a.av}</span>${a.name}</td>
        <td style="font-size:.78rem;color:var(--muted)">${a.jobTitle}</td>
        <td>${statusBadge(a.verificationStatus||'unverified')}</td>
        <td>${a.rplLevel?`<span class="rpl-badge rpl-${a.rplLevel}">RPL ${a.rplLevel}</span>`:'<span style="color:var(--muted);font-size:.75rem">—</span>'}</td>
        <td>${accountStatusBadge(a.status)}</td>
        <td style="display:flex;gap:.35rem;flex-wrap:wrap">
          <button class="btn btn-ghost btn-sm" onclick="openEditAccountModal('${a.id}')">✏️ Edit</button>
          <button class="btn btn-ghost btn-sm" onclick="openResetPasswordModal('${a.id}')">🔑 PW</button>
          <button class="btn btn-sm" style="background:color-mix(in srgb,${a.status==='suspended'?'var(--fundi)':'var(--danger)'} 20%,transparent);color:${a.status==='suspended'?'#34d399':'#f87171'};border:none" onclick="toggleAccountStatus('${a.id}')">${a.status==='suspended'?'Activate':'Suspend'}</button>
        </td>
      </tr>`).join('')}
    </tbody></table></div>
  </div>
  <div class="card">
    <div class="card-hdr"><div class="card-title">🏪 Merchant Accounts</div><button class="btn btn-m btn-sm" onclick="openAddAccountModal('merchant')">+ Add Merchant</button></div>
    <div class="tbl-wrap"><table class="tbl"><thead><tr><th>Name</th><th>Store</th><th>Area</th><th>Status</th><th>Actions</th></tr></thead>
    <tbody>${merchants.map(a=>`
      <tr>
        <td><span style="display:inline-flex;align-items:center;justify-content:center;width:28px;height:28px;border-radius:7px;background:color-mix(in srgb,var(--merchant) 20%,transparent);color:#a78bfa;font-size:.7rem;font-weight:700;margin-right:.45rem">${a.av}</span>${a.name}</td>
        <td>${a.storeName||'—'}</td>
        <td style="font-size:.78rem;color:var(--muted)">${a.storeArea||'—'}</td>
        <td>${accountStatusBadge(a.status)}</td>
        <td style="display:flex;gap:.35rem">
          <button class="btn btn-ghost btn-sm" onclick="openEditAccountModal('${a.id}')">✏️ Edit</button>
          <button class="btn btn-ghost btn-sm" onclick="openResetPasswordModal('${a.id}')">🔑 PW</button>
          <button class="btn btn-sm" style="background:color-mix(in srgb,${a.status==='suspended'?'var(--merchant)':'var(--danger)'} 20%,transparent);color:${a.status==='suspended'?'#a78bfa':'#f87171'};border:none" onclick="toggleAccountStatus('${a.id}')">${a.status==='suspended'?'Activate':'Suspend'}</button>
        </td>
      </tr>`).join('')}
    </tbody></table></div>
  </div>
  <div class="card">
    <div class="card-hdr"><div class="card-title">🏠 Customer Accounts</div></div>
    <div class="tbl-wrap"><table class="tbl"><thead><tr><th>Name</th><th>Email</th><th>Jobs</th><th>Escrow</th><th>Status</th><th>Actions</th></tr></thead>
    <tbody>${customers.map(a=>`
      <tr>
        <td><span style="display:inline-flex;align-items:center;justify-content:center;width:28px;height:28px;border-radius:7px;background:color-mix(in srgb,var(--customer) 20%,transparent);color:#38bdf8;font-size:.7rem;font-weight:700;margin-right:.45rem">${a.av}</span>${a.name}</td>
        <td style="font-size:.78rem;color:var(--muted)">${a.email}</td>
        <td>${jobs.filter(j=>j.customerId===a.id).length}</td>
        <td style="font-family:'Syne',sans-serif;color:var(--admin)">${fmt((wallets[a.id]||{escrow:0}).escrow)}</td>
        <td>${accountStatusBadge(a.status)}</td>
        <td><button class="btn btn-ghost btn-sm" onclick="openEditAccountModal('${a.id}')">✏️ Edit</button></td>
      </tr>`).join('')}
    </tbody></table></div>
  </div>`;
}

// Admin account management modals (abbreviated but functional)
function openResetPasswordModal(accountId){
  const a=accounts.find(a=>a.id===accountId);
  showModal(`<div class="modal-title">Reset Password</div>
    <div class="form-row"><label>New Password for ${a.name}</label><input type="text" id="rp-pw" value="${a.password}"></div>
    <div class="modal-actions"><button class="btn btn-ghost" onclick="closeModal()">Cancel</button>
    <button class="btn btn-a" onclick="submitResetPassword('${accountId}')">Set Password</button></div>`);
}
function submitResetPassword(id){const pw=document.getElementById('rp-pw').value.trim();if(pw.length<4){toast('Too short','#ef4444');return;}accounts.find(a=>a.id===id).password=pw;closeModal();toast('🔑 Password updated','#10b981');}
function toggleAccountStatus(accountId){
  const a=accounts.find(a=>a.id===accountId);const isSusp=a.status==='suspended';
  showModal(`<div class="modal-title">${isSusp?'Activate':'Suspend'} Account</div>
    <div class="confirm-msg">${isSusp?`Reactivate <strong>${a.name}</strong>?`:`Suspend <strong>${a.name}</strong>? They will be logged out.`}</div>
    <div class="modal-actions"><button class="btn btn-ghost" onclick="closeModal()">Cancel</button>
    <button class="btn ${isSusp?'btn-f':'btn-danger'}" onclick="doToggleAccountStatus('${accountId}')">${isSusp?'Activate':'Suspend'}</button></div>`);
}
function doToggleAccountStatus(id){
  const a=accounts.find(a=>a.id===id);
  if(a.status==='suspended'){a.status='active';toast(`✅ ${a.name} reactivated`,'#10b981');}
  else{a.status='suspended';a.loggedIn=false;toast(`🚫 ${a.name} suspended`,'#ef4444');}
  closeModal();goTo('users');
}
function openAddAccountModal(targetRole){
  showModal(`<div class="modal-title">Add ${targetRole==='fundi'?'Fundi':'Merchant'} Account</div>
    <div class="form-row-2"><div class="form-row"><label>First Name</label><input id="na-fname" placeholder="First"></div><div class="form-row"><label>Last Name</label><input id="na-lname" placeholder="Last"></div></div>
    <div class="form-row"><label>Email</label><input id="na-email" type="email"></div>
    <div class="form-row"><label>Password</label><input id="na-pw" type="text" placeholder="Temporary password"></div>
    <div class="form-row-2"><div class="form-row"><label>Phone</label><input id="na-phone" placeholder="+254..."></div><div class="form-row"><label>${targetRole==='fundi'?'Trade':'Business'}</label><input id="na-job"></div></div>
    <div class="modal-actions"><button class="btn btn-ghost" onclick="closeModal()">Cancel</button>
    <button class="btn ${targetRole==='fundi'?'btn-f':'btn-m'}" onclick="submitAddAccount('${targetRole}')">Create</button></div>`);
}
function submitAddAccount(targetRole){
  const fname=document.getElementById('na-fname').value.trim(),lname=document.getElementById('na-lname').value.trim(),email=document.getElementById('na-email').value.trim(),pw=document.getElementById('na-pw').value.trim();
  if(!fname||!lname||!email||!pw){toast('Fill all fields','#ef4444');return;}
  if(accounts.find(a=>a.email.toLowerCase()===email.toLowerCase())){toast('Email exists','#ef4444');return;}
  const newId=targetRole[0]+(Date.now()%10000);
  const newAcct={id:newId,name:`${fname} ${lname}`,email,password:pw,role:targetRole,av:(fname[0]+lname[0]).toUpperCase(),color:targetRole==='fundi'?'#10b981':'#8b5cf6',jobTitle:document.getElementById('na-job').value||(targetRole==='fundi'?'Fundi':'Merchant'),phone:document.getElementById('na-phone').value||'—',status:'active',joined:new Date().toLocaleDateString('en-GB',{month:'short',year:'numeric'}),loggedIn:false,verificationStatus:targetRole==='fundi'?'pending_verification':undefined,rplLevel:null};
  accounts.push(newAcct);
  if(targetRole==='fundi'){
    fundiProfiles[newId]={name:newAcct.name,phone:newAcct.phone,email:newAcct.email,location:'Kenya',id_no:'—',joined:newAcct.joined,skills:[],areas:[],bio:'',trust_score:0};
    // Automatically create a verification submission so it appears in the Verification tab
    verificationSubmissions.push({
      id:'vs'+Date.now(),
      fundiId:newId,
      name:newAcct.name,
      trade:newAcct.jobTitle,
      phone:newAcct.phone,
      idFront:null,idBack:null,
      poePhotos:[],poeVideo:null,toolsPhoto:null,
      submittedAt:'Awaiting documents',
      status:'pending',
      adminCreated:true, // flag: admin created, awaiting self-upload
    });
  }
  // Refresh demo accounts list on login screen immediately
  renderDemoUsers();
  closeModal();toast(`✅ ${newAcct.name} created`,'#10b981');goTo('users');
}

function openEditAccountModal(accountId){
  const a=accounts.find(ac=>ac.id===accountId);
  const isFundi=a.role==='fundi';
  const isMerchant=a.role==='merchant';
  showModal(`
    <div class="modal-title">✏️ Edit: ${a.name}</div>
    <div class="form-row"><label>Full Name</label><input id="ea-name" value="${a.name}"></div>
    <div class="form-row-2">
      <div class="form-row"><label>Email</label><input id="ea-email" value="${a.email}"></div>
      <div class="form-row"><label>Phone</label><input id="ea-phone" value="${a.phone||''}"></div>
    </div>
    <div class="form-row"><label>${isFundi?'Trade / Job Title':isMerchant?'Business Type':'Role / Title'}</label><input id="ea-job" value="${a.jobTitle||''}"></div>
    ${isMerchant?`
    <div class="form-row-2">
      <div class="form-row"><label>Store Name</label><input id="ea-store" value="${a.storeName||''}"></div>
      <div class="form-row"><label>Store Area</label><input id="ea-area" value="${a.storeArea||''}"></div>
    </div>`:''}
    <div class="form-row"><label>Status</label>
      <select id="ea-status">
        ${['active','inactive','pending','suspended'].map(s=>`<option ${a.status===s?'selected':''}>${s}</option>`).join('')}
      </select>
    </div>
    <div class="modal-actions">
      <button class="btn btn-ghost" onclick="closeModal()">Cancel</button>
      <button class="btn btn-a" onclick="submitEditAccount('${accountId}')">Save Changes</button>
    </div>`);
}

function submitEditAccount(accountId){
  const a=accounts.find(ac=>ac.id===accountId);
  const prevStatus=a.status;
  a.name=document.getElementById('ea-name').value.trim()||a.name;
  a.email=document.getElementById('ea-email').value.trim()||a.email;
  a.phone=document.getElementById('ea-phone').value||a.phone;
  a.jobTitle=document.getElementById('ea-job').value||a.jobTitle;
  if(a.role==='merchant'){
    const storeEl=document.getElementById('ea-store');
    const areaEl=document.getElementById('ea-area');
    if(storeEl)a.storeName=storeEl.value||a.storeName;
    if(areaEl)a.storeArea=areaEl.value||a.storeArea;
  }
  const newStatus=document.getElementById('ea-status').value;
  if(newStatus==='suspended'||newStatus==='inactive')a.loggedIn=false;
  a.status=newStatus;
  // Sync fundi profile name if changed
  if(a.role==='fundi'&&fundiProfiles[a.id]){
    fundiProfiles[a.id].name=a.name;
    fundiProfiles[a.id].phone=a.phone;
    fundiProfiles[a.id].email=a.email;
  }
  // Refresh login demo list
  renderDemoUsers();
  closeModal();
  toast(`✅ ${a.name}'s account updated`,'#10b981');
  goTo('users');
}

// ════════════════════════════════════════════════════════════════
//  ADMIN – TASKS
// ════════════════════════════════════════════════════════════════
function adminTasks(){
  return `<div class="pg-title">Task Management</div><div class="pg-sub">Platform-wide tasks.</div>
  <div class="stats">
    <div class="stat" style="--c:var(--fundi)"><div class="stat-v">${tasks.filter(t=>t.status==='open').length}</div><div class="stat-l">Open</div></div>
    <div class="stat" style="--c:var(--admin)"><div class="stat-v">${tasks.filter(t=>t.status==='in-progress').length}</div><div class="stat-l">In Progress</div></div>
    <div class="stat" style="--c:var(--merchant)"><div class="stat-v">${tasks.filter(t=>t.status==='completed').length}</div><div class="stat-l">Completed</div></div>
  </div>
  <div class="card">
    <div class="card-hdr"><div class="card-title">All Tasks</div><button class="btn btn-a btn-sm" onclick="openAddTaskModal()">+ New Task</button></div>
    <div class="tbl-wrap"><table class="tbl"><thead><tr><th>Task</th><th>Client</th><th>Location</th><th>Pay</th><th>Urgency</th><th>Status</th><th>Assigned</th><th>Actions</th></tr></thead>
    <tbody>${tasks.map(t=>`<tr>
      <td>${t.icon} ${t.title}</td><td>${t.client}</td><td>${t.location}</td>
      <td style="font-family:'Syne',sans-serif;font-weight:700;color:var(--fundi)">${fmt(t.pay)}</td>
      <td>${urgBadge(t.urgency)}</td><td>${statusBadge(t.status)}</td>
      <td>${t.assignedTo||'<span style="color:var(--muted)">—</span>'}</td>
      <td style="display:flex;gap:.35rem">
        <button class="btn btn-ghost btn-sm" onclick="openEditTaskModal(${t.id})">Edit</button>
        <button class="btn btn-sm" style="background:color-mix(in srgb,var(--danger) 20%,transparent);color:#f87171;border:none" onclick="confirmDeleteTask(${t.id})">Del</button>
      </td></tr>`).join('')}
    </tbody></table></div>
  </div>`;
}
function openAddTaskModal(){showModal(`<div class="modal-title">Create Task</div>
  <div class="form-row"><label>Title</label><input id="nt-title" placeholder="e.g. Install Solar Panels"></div>
  <div class="form-row-2"><div class="form-row"><label>Client</label><input id="nt-client"></div><div class="form-row"><label>Location</label><input id="nt-loc"></div></div>
  <div class="form-row-2"><div class="form-row"><label>Pay (KES)</label><input id="nt-pay" type="number"></div><div class="form-row"><label>Urgency</label><select id="nt-urg"><option>high</option><option>medium</option><option>low</option></select></div></div>
  <div class="modal-actions"><button class="btn btn-ghost" onclick="closeModal()">Cancel</button><button class="btn btn-a" onclick="submitAddTask()">Create</button></div>`);}
function submitAddTask(){const title=document.getElementById('nt-title').value.trim(),client=document.getElementById('nt-client').value.trim();if(!title||!client){toast('Fill required fields','#ef4444');return;}tasks.push({id:tasks.length+1,title,client,location:document.getElementById('nt-loc').value||'Kenya',pay:parseInt(document.getElementById('nt-pay').value)||0,date:'Today',urgency:document.getElementById('nt-urg').value,icon:'🔧',status:'open',assignedTo:null});closeModal();toast('✅ Task created','#10b981');goTo('tasks');}
function openEditTaskModal(id){const t=tasks.find(t=>t.id===id);showModal(`<div class="modal-title">Edit Task</div>
  <div class="form-row"><label>Title</label><input id="et-title" value="${t.title}"></div>
  <div class="form-row-2"><div class="form-row"><label>Client</label><input id="et-client" value="${t.client}"></div><div class="form-row"><label>Location</label><input id="et-loc" value="${t.location}"></div></div>
  <div class="form-row-2"><div class="form-row"><label>Pay</label><input id="et-pay" type="number" value="${t.pay}"></div><div class="form-row"><label>Status</label><select id="et-status"><option ${t.status==='open'?'selected':''}>open</option><option ${t.status==='in-progress'?'selected':''}>in-progress</option><option ${t.status==='completed'?'selected':''}>completed</option></select></div></div>
  <div class="modal-actions"><button class="btn btn-ghost" onclick="closeModal()">Cancel</button><button class="btn btn-a" onclick="submitEditTask(${id})">Save</button></div>`);}
function submitEditTask(id){const t=tasks.find(t=>t.id===id);t.title=document.getElementById('et-title').value||t.title;t.client=document.getElementById('et-client').value||t.client;t.location=document.getElementById('et-loc').value||t.location;t.pay=parseInt(document.getElementById('et-pay').value)||t.pay;t.status=document.getElementById('et-status').value;closeModal();toast('✅ Updated','#10b981');goTo('tasks');}
function confirmDeleteTask(id){showModal(`<div class="modal-title">Delete Task</div><div class="confirm-msg">Delete this task? Cannot be undone.</div><div class="modal-actions"><button class="btn btn-ghost" onclick="closeModal()">Cancel</button><button class="btn btn-danger" onclick="doDeleteTask(${id})">Delete</button></div>`);}
function doDeleteTask(id){tasks=tasks.filter(t=>t.id!==id);closeModal();toast('🗑️ Deleted','#ef4444');goTo('tasks');}

// ════════════════════════════════════════════════════════════════
//  ADMIN – INVENTORY VIEW
// ════════════════════════════════════════════════════════════════
function adminInventory(){
  return `<div class="pg-title">Platform Inventory</div><div class="pg-sub">All items listed by merchant partners.</div>
  <div class="card"><div class="tbl-wrap"><table class="tbl"><thead><tr><th>Item</th><th>Category</th><th>Merchant</th><th>Price</th><th>Stock</th><th>Status</th></tr></thead>
  <tbody>${inventory.map(i=>{const m=accounts.find(a=>a.id===i.merchantId);return`<tr>
    <td>${i.icon} ${i.name}</td><td>${i.category}</td>
    <td style="font-size:.78rem;color:var(--muted)">${m?m.storeName:'—'}</td>
    <td style="font-family:'Syne',sans-serif;font-weight:700;color:var(--merchant)">${fmt(i.price)}</td>
    <td>${i.stock}</td>
    <td>${i.inStock?'<span class="badge bg">In Stock</span>':'<span class="badge br">Out of Stock</span>'}</td>
  </tr>`}).join('')}
  </tbody></table></div></div>`;}

// ════════════════════════════════════════════════════════════════
//  CUSTOMER – DISCOVER (MAP)
// ════════════════════════════════════════════════════════════════
function customerDiscover(){
  const onlineFundis=accounts.filter(a=>a.role==='fundi'&&a.isOnline&&a.verificationStatus==='verified');
  return `
  <div class="pg-title">Find a Fundi</div>
  <div class="pg-sub">Browse verified Fundis near you. All are insured while on the job.</div>
  <div class="map-filters">
    <button class="map-filter-btn active" onclick="filterMapFundis('all',this)">All Trades</button>
    <button class="map-filter-btn" onclick="filterMapFundis('Electrician',this)">⚡ Electrician</button>
    <button class="map-filter-btn" onclick="filterMapFundis('Plumber',this)">💧 Plumber</button>
    <button class="map-filter-btn" onclick="filterMapFundis('Painter',this)">🎨 Painter</button>
    <button class="map-filter-btn" onclick="filterMapFundis('Mason',this)">🧱 Mason</button>
  </div>
  <div class="map-wrap">
    <div id="customer-map" class="map-container"></div>
  </div>
  <div style="font-size:.78rem;color:var(--muted);margin-bottom:1rem">
    <span style="background:color-mix(in srgb,var(--fundi) 15%,transparent);color:#34d399;padding:.15rem .5rem;border-radius:99px;font-size:.68rem;font-weight:600">● Online</span>
    &nbsp;${onlineFundis.length} Fundi${onlineFundis.length!==1?'s':''} available near you
  </div>
  <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:.85rem" id="fundi-cards-grid">
    ${onlineFundis.length===0?'<div class="empty" style="grid-column:1/-1"><div class="empty-ico">🔍</div><div class="empty-txt">No Fundis online right now. Check back soon.</div></div>':
    onlineFundis.map(a=>{const fp=fundiProfiles[a.id]||{};return`
      <div class="fundi-card" onclick="openFundiProfileModal('${a.id}')">
        <div style="display:flex;align-items:center;gap:.75rem;margin-bottom:.65rem">
          <div class="avatar" style="width:42px;height:42px;font-size:.9rem;background:${a.color};color:#0a0f1a">${a.av}</div>
          <div>
            <div class="fc-name">${a.name}</div>
            <div class="fc-trade">${a.jobTitle}</div>
          </div>
          <div class="fundi-card-badge"><span class="badge bg">● Online</span></div>
        </div>
        <div class="fc-meta">
          <span class="rpl-badge rpl-${a.rplLevel||1}">RPL ${a.rplLevel||1}</span>
          <span style="font-size:.75rem;color:#f59e0b">★★★★☆</span>
          <span style="font-size:.72rem;color:var(--muted)">Trust: ${fp.trust_score||0}%</span>
        </div>
        <div class="fc-meta" style="margin-top:.4rem">
          <span style="font-size:.72rem;color:var(--muted)">📍 ~2km away</span>
        </div>
      </div>`;}).join('')}
  </div>`;
}

window._customerMapFilter = 'all';
function filterMapFundis(filter,btn){
  window._customerMapFilter=filter;
  document.querySelectorAll('.map-filter-btn').forEach(b=>b.classList.remove('active'));
  btn.classList.add('active');
  // Re-render map markers
  if(activeMap){activeMap.remove();activeMap=null;}
  setTimeout(()=>initCustomerMap(),50);
}

function initCustomerMap(){
  const el=document.getElementById('customer-map');
  if(!el||!window.L)return;
  if(activeMap){activeMap.remove();activeMap=null;}
  const custLat=currentUser.lat||-1.2869;
  const custLng=currentUser.lng||36.7796;
  const map=L.map('customer-map',{center:[custLat,custLng],zoom:13,zoomControl:true});
  activeMap=map;
  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',{attribution:'© OpenStreetMap',maxZoom:18}).addTo(map);
  // Customer marker
  const custIcon=L.divIcon({className:'',html:`<div style="width:36px;height:36px;border-radius:50%;background:var(--customer);border:3px solid white;display:flex;align-items:center;justify-content:center;font-size:1.1rem;box-shadow:0 2px 8px rgba(0,0,0,.5)">🏠</div>`,iconSize:[36,36],iconAnchor:[18,18]});
  L.marker([custLat,custLng],{icon:custIcon}).addTo(map).bindPopup('<div style="font-family:sans-serif;font-size:.8rem;padding:.3rem">📍 Your location</div>');
  // Fundi markers
  const filter=window._customerMapFilter||'all';
  accounts.filter(a=>a.role==='fundi'&&a.isOnline&&a.verificationStatus==='verified').forEach(a=>{
    if(filter!=='all'&&!a.jobTitle.toLowerCase().includes(filter.toLowerCase()))return;
    const fp=fundiProfiles[a.id]||{};
    const markerHtml=`<div style="width:38px;height:38px;border-radius:50%;background:${a.color};border:2.5px solid white;display:flex;align-items:center;justify-content:center;font-size:.75rem;font-weight:800;font-family:'Syne',sans-serif;box-shadow:0 2px 8px rgba(0,0,0,.5);cursor:pointer;color:#0a0f1a">${a.av}</div>`;
    const icon=L.divIcon({className:'',html:markerHtml,iconSize:[38,38],iconAnchor:[19,19]});
    const marker=L.marker([a.lat,a.lng],{icon}).addTo(map);
    const popupHtml=`<div class="fp-card">
      <div class="fp-name">${a.name}</div>
      <div class="fp-trade">${a.jobTitle}</div>
      <div class="fp-rating">★★★★☆ 4.2</div>
      <div class="fp-trust">✓ Trust ${fp.trust_score||0}%</div>
      <span class="rpl-badge rpl-${a.rplLevel||1}" style="font-size:.67rem">RPL Level ${a.rplLevel||1}</span>
      <button class="fp-book-btn" onclick="openFundiProfileModal('${a.id}')">View & Book</button>
    </div>`;
    marker.bindPopup(popupHtml,{maxWidth:220,className:'fundi-popup'});
  });
}

function openFundiProfileModal(fundiId){
  const a=accounts.find(ac=>ac.id===fundiId);
  const fp=fundiProfiles[fundiId]||{};
  showModal(`
    <div class="modal-title">🔧 ${a.name}</div>
    <div style="display:flex;align-items:center;gap:1rem;margin-bottom:1.1rem">
      <div class="avatar av-lg" style="background:${a.color};color:#0a0f1a">${a.av}</div>
      <div>
        <div style="font-family:'Syne',sans-serif;font-weight:700;font-size:1rem">${a.name}</div>
        <div style="color:var(--fundi);font-size:.8rem">${a.jobTitle}</div>
        <div style="color:#f59e0b;font-size:.8rem;margin-top:.2rem">★★★★☆ 4.2 (38 reviews)</div>
        <div style="margin-top:.4rem;display:flex;gap:.4rem;flex-wrap:wrap">
          <span class="rpl-badge rpl-${a.rplLevel||1}">RPL Level ${a.rplLevel||1}</span>
          <span class="fp-trust" style="background:color-mix(in srgb,var(--fundi) 15%,transparent);color:#34d399;padding:.2rem .55rem;border-radius:99px;font-size:.67rem;font-weight:700">✓ Trust ${fp.trust_score||0}%</span>
        </div>
      </div>
    </div>
    <div style="font-size:.83rem;color:var(--muted);line-height:1.55;margin-bottom:1rem">${fp.bio||'Verified Fundi on the FundiLink platform.'}</div>
    <div style="display:flex;flex-wrap:wrap;gap:.4rem;margin-bottom:1rem">${(fp.skills||[]).map(s=>`<span class="badge bg">${s}</span>`).join('')}</div>
    <div style="font-size:.78rem;color:var(--muted);margin-bottom:.3rem">📍 Service Areas</div>
    <div style="display:flex;flex-wrap:wrap;gap:.3rem;margin-bottom:1.2rem">${(fp.areas||[]).map(s=>`<span class="badge bb">📍 ${s}</span>`).join('')}</div>
    <div style="background:color-mix(in srgb,var(--fundi) 8%,transparent);border:1px solid color-mix(in srgb,var(--fundi) 20%,transparent);border-radius:10px;padding:.85rem;margin-bottom:1.2rem;font-size:.82rem">
      🛡️ <strong>Fundi-Safe Guarantee</strong> — Funds are held in escrow until you release them. Fundi is insured on-site via Turaco.
    </div>
    <div class="modal-actions">
      <button class="btn btn-ghost" onclick="closeModal()">Close</button>
      <button class="btn btn-c" onclick="closeModal();openBookingFlow('${fundiId}')">📋 Request Job</button>
    </div>`);
}

function openBookingFlow(fundiId){
  const a=accounts.find(ac=>ac.id===fundiId);
  showModal(`
    <div class="modal-title">📋 Request a Job</div>
    <div style="display:flex;align-items:center;gap:.75rem;background:var(--surface2);border-radius:10px;padding:.75rem;margin-bottom:1.1rem">
      <div class="avatar" style="width:38px;height:38px;background:${a.color};color:#0a0f1a;font-size:.8rem">${a.av}</div>
      <div><div style="font-weight:600;font-size:.88rem">${a.name}</div><div style="font-size:.75rem;color:var(--muted)">${a.jobTitle}</div></div>
    </div>
    <div class="form-row"><label>Describe the Problem</label><textarea id="bk-desc" rows="3" placeholder="e.g. Three sockets in the kitchen stopped working after the power went out..."></textarea></div>
    <div class="form-row-2">
      <div class="form-row"><label>Category</label>
        <select id="bk-cat">
          <option>Electrical</option><option>Plumbing</option><option>Painting</option>
          <option>Masonry</option><option>Carpentry</option><option>Other</option>
        </select>
      </div>
      <div class="form-row"><label>Your Location</label><input id="bk-loc" placeholder="e.g. Lavington, Nairobi" value="${currentUser.jobTitle.replace('Homeowner – ','').replace('Property Manager – ','')}"></div>
    </div>
    <div class="form-row">
      <label>Upload Photos (simulated)</label>
      <div style="background:var(--surface2);border:2px dashed var(--border);border-radius:8px;padding:1.2rem;text-align:center;font-size:.82rem;color:var(--muted);cursor:pointer" onclick="toast('📸 3 photos attached (simulated)','#38bdf8')">
        📸 Tap to attach 2–3 photos of the repair area
      </div>
    </div>
    <div style="background:var(--surface2);border-radius:10px;padding:.85rem;margin-bottom:.5rem">
      <div style="font-size:.72rem;color:var(--muted);text-transform:uppercase;letter-spacing:.05em;margin-bottom:.5rem">Estimated Cost</div>
      <div style="display:flex;justify-content:space-between;font-size:.83rem;padding:.25rem 0">
        <span>Call-out Fee</span><span style="font-weight:600">KES 500</span>
      </div>
      <div style="display:flex;justify-content:space-between;font-size:.83rem;padding:.25rem 0;border-bottom:1px solid var(--border)">
        <span>Estimated Labour</span><span style="font-weight:600">KES 1,500 – 3,000</span>
      </div>
      <div style="display:flex;justify-content:space-between;font-size:.9rem;padding:.5rem 0 0;font-family:'Syne',sans-serif;font-weight:700">
        <span>Secure in Escrow</span><span style="color:var(--customer)">KES 2,000 – 3,500</span>
      </div>
    </div>
    <div style="font-size:.75rem;color:var(--muted);margin-bottom:1rem">💡 Funds are <strong>NOT</strong> sent to the Fundi. They are held in FundiLink Escrow until you confirm the job is done.</div>
    <div class="modal-actions">
      <button class="btn btn-ghost" onclick="closeModal()">Cancel</button>
      <button class="btn btn-c" onclick="submitJobRequest('${fundiId}')">💳 Secure Booking via M-Pesa</button>
    </div>`);
}

function submitJobRequest(fundiId){
  const desc=document.getElementById('bk-desc').value.trim();
  const cat=document.getElementById('bk-cat').value;
  const loc=document.getElementById('bk-loc').value.trim();
  if(!desc){toast('Please describe the problem','#ef4444');return;}
  closeModal();
  simulateMpesaSTK(fundiId,cat,desc,loc);
}

function simulateMpesaSTK(fundiId,cat,desc,loc){
  const amount=2000+Math.floor(Math.random()*1500);
  showModal(`
    <div class="mpesa-modal">
      <div class="mpesa-phone">📱</div>
      <div class="mpesa-title">M-Pesa STK Push Sent</div>
      <div class="mpesa-sub">Check your phone <strong>${currentUser.phone}</strong></div>
      <div class="mpesa-amount">${fmt(amount)}</div>
      <div class="mpesa-desc">FundiLink Escrow — ${cat} Job</div>
      <div style="margin:1.2rem 0;font-size:.8rem;color:var(--muted);line-height:1.6">
        Enter your M-Pesa PIN to <strong>secure your booking</strong>.<br>
        Funds will be held safely until you release them.
      </div>
      <div id="mpesa-status" style="font-size:.82rem;color:var(--muted)">⏳ Waiting for confirmation...</div>
    </div>`);
  setTimeout(()=>{
    const st=document.getElementById('mpesa-status');
    if(st){st.textContent='✅ Payment confirmed!';st.style.color='#10b981';}
    setTimeout(()=>{
      closeModal();
      // Create the job
      const fundiAcct=accounts.find(a=>a.id===fundiId);
      const newJob={
        id:'JOB-'+(Date.now()%10000).toString().padStart(3,'0'),
        customerId:currentUser.id,fundiId:fundiId,
        title:cat+' Job',category:cat,description:desc,
        location:loc||currentUser.jobTitle,
        lat:currentUser.lat,lng:currentUser.lng,
        calloutFee:500,estimatedLabor:amount-500,
        status:'PAID_ESCROW',escrowAmount:amount,
        materialOrder:null,insuranceActive:false,
        assignedFundiName:fundiAcct?fundiAcct.name:null,
        createdAt:'Today',completedAt:null,
      };
      jobs.push(newJob);
      if(wallets[currentUser.id]){wallets[currentUser.id].escrow+=amount;}
      // Notify fundi (simulate)
      toast(`🎉 Booking confirmed! ${fmt(amount)} secured in escrow.`,'#38bdf8');
      goTo('my-jobs');
    },1500);
  },3000);
}

// ════════════════════════════════════════════════════════════════
//  CUSTOMER – MY JOBS
// ════════════════════════════════════════════════════════════════
function customerMyJobs(){
  const myJobs=jobs.filter(j=>j.customerId===currentUser.id);
  const activeJob=myJobs.find(j=>!['COMPLETED'].includes(j.status));
  return `
  <div class="pg-title">My Jobs</div>
  <div class="pg-sub">Track your active and past service requests.</div>
  ${activeJob?renderActiveJobCard(activeJob):''}
  ${myJobs.filter(j=>j.status==='COMPLETED').length>0?`
  <div class="card">
    <div class="card-title" style="margin-bottom:.85rem">Completed Jobs</div>
    ${myJobs.filter(j=>j.status==='COMPLETED').map(j=>`
      <div style="display:flex;align-items:center;justify-content:space-between;padding:.7rem 0;border-bottom:1px solid var(--border)">
        <div>
          <div style="font-weight:600;font-size:.85rem">${j.title}</div>
          <div style="font-size:.75rem;color:var(--muted)">${j.location} · ${j.completedAt||j.createdAt}</div>
        </div>
        <div style="text-align:right">
          <div style="font-family:'Syne',sans-serif;font-weight:700;color:var(--fundi)">${fmt(j.escrowAmount)}</div>
          <span class="badge bg">✓ Done</span>
        </div>
      </div>`).join('')}
  </div>`:''}
  ${myJobs.length===0?`<div class="empty"><div class="empty-ico">🏠</div><div class="empty-txt">No jobs yet. Go to <strong>Find a Fundi</strong> to book your first service.</div></div>`:''}`;
}

function renderActiveJobCard(job){
  const fundi=job.fundiId?accounts.find(a=>a.id===job.fundiId):null;
  const steps=[
    {label:'Payment Secured in Escrow',sub:`${fmt(job.escrowAmount)} safely held`,done:true},
    {label:'Fundi Accepted Job',sub:fundi?`${fundi.name} is assigned`:'Awaiting acceptance',done:['ACCEPTED','FUNDI_EN_ROUTE','CLOCKED_IN','AWAITING_RELEASE','COMPLETED'].includes(job.status)},
    {label:'Fundi En Route',sub:'Live GPS tracking',done:['FUNDI_EN_ROUTE','CLOCKED_IN','AWAITING_RELEASE','COMPLETED'].includes(job.status)},
    {label:'Job In Progress',sub:'Insurance active · Turaco',done:['CLOCKED_IN','AWAITING_RELEASE','COMPLETED'].includes(job.status)},
    {label:'Awaiting Your Approval',sub:'Release funds to complete',done:['AWAITING_RELEASE','COMPLETED'].includes(job.status)},
  ];
  return `
  <div class="active-job-card">
    <div class="ajc-title">🔨 ${job.title}</div>
    <div class="ajc-meta">📍 ${job.location} · ${statusBadge(job.status)}</div>
    ${fundi?`<div style="display:flex;align-items:center;gap:.65rem;margin-bottom:1rem;background:var(--surface);border-radius:10px;padding:.75rem">
      <div class="avatar" style="width:38px;height:38px;background:${fundi.color};color:#0a0f1a;font-size:.8rem">${fundi.av}</div>
      <div><div style="font-weight:600;font-size:.85rem">${fundi.name}</div><div style="font-size:.74rem;color:var(--fundi)">Assigned Fundi · ${fundi.jobTitle}</div></div>
    </div>`:''}
    ${job.status==='FUNDI_EN_ROUTE'?`
    <div style="border-radius:10px;overflow:hidden;margin-bottom:1rem;border:1px solid var(--border)">
      <div id="tracking-map" style="height:220px"></div>
    </div>`:''}
    <div class="job-timeline">
      ${steps.map((s,i)=>`<div class="jt-step">
        <div class="jt-dot ${s.done?'done':(steps[i-1]&&steps[i-1].done?'active':'pending')}">${s.done?'✓':i+1}</div>
        <div class="jt-info"><div class="jt-label" style="${s.done?'':'color:var(--muted)'}">${s.label}</div><div class="jt-sub">${s.sub}</div></div>
      </div>`).join('')}
    </div>
    ${job.status==='AWAITING_RELEASE'?`
    <div style="background:color-mix(in srgb,var(--fundi) 8%,transparent);border:1px solid color-mix(in srgb,var(--fundi) 25%,transparent);border-radius:10px;padding:1rem;margin-top:.75rem">
      <div style="font-weight:600;font-size:.88rem;margin-bottom:.3rem">🎉 Job Complete!</div>
      <div style="font-size:.8rem;color:var(--muted);margin-bottom:.85rem">Tap below to release <strong>${fmt(job.escrowAmount)}</strong> from escrow to ${job.assignedFundiName}.</div>
      <button class="btn btn-f" style="width:100%" onclick="releaseFunds('${job.id}')">✅ Release Funds — ${fmt(job.escrowAmount)}</button>
    </div>`:''}
    ${job.status==='PAID_ESCROW'?`<div style="font-size:.8rem;color:var(--muted);margin-top:.75rem">⏳ Waiting for ${job.assignedFundiName||'a Fundi'} to accept your request...</div>`:''}
  </div>`;
}

function releaseFunds(jobId){
  const job=jobs.find(j=>j.id===jobId);
  showModal(`
    <div style="text-align:center;padding:.5rem 0">
      <div style="font-size:3rem;margin-bottom:.75rem">⭐</div>
      <div class="modal-title" style="text-align:center">Rate ${job.assignedFundiName}</div>
      <div style="font-size:.85rem;color:var(--muted);margin-bottom:1.1rem">How did the job go? Your rating directly affects their Trust Score.</div>
      <div id="star-rating-wrap" style="display:flex;justify-content:center;gap:.5rem;margin-bottom:1.2rem;font-size:2rem">
        ${[1,2,3,4,5].map(n=>`<span id="star-${n}" onclick="selectStar(${n})" style="cursor:pointer;transition:transform .15s;opacity:.3">★</span>`).join('')}
      </div>
      <div id="star-label" style="font-size:.82rem;color:var(--muted);margin-bottom:1.2rem;min-height:1.2rem">Tap a star to rate</div>
      <div style="font-size:.82rem;color:var(--muted);margin-bottom:1.2rem">This will release <strong>${fmt(job.escrowAmount)}</strong> from escrow to ${job.assignedFundiName}.</div>
      <div class="modal-actions" style="justify-content:center">
        <button class="btn btn-ghost" onclick="closeModal()">Not Yet</button>
        <button class="btn btn-f" id="release-btn" onclick="doReleaseFunds('${jobId}')" disabled style="opacity:.4;cursor:not-allowed">Release Funds</button>
      </div>
    </div>`);
  window._selectedStar=0;
}

function selectStar(n){
  window._selectedStar=n;
  const labels=['','Poor','Below Average','Good','Very Good','Excellent'];
  for(let i=1;i<=5;i++){
    const s=document.getElementById('star-'+i);
    if(s){s.style.opacity=i<=n?'1':'0.25';s.style.transform=i===n?'scale(1.3)':'scale(1)';}
  }
  const lbl=document.getElementById('star-label');
  if(lbl)lbl.textContent=`${n} star${n>1?'s':''} — ${labels[n]}`;
  const btn=document.getElementById('release-btn');
  if(btn){btn.disabled=false;btn.style.opacity='1';btn.style.cursor='pointer';}
}

function doReleaseFunds(jobId){
  const job=jobs.find(j=>j.id===jobId);
  const stars=window._selectedStar||3;
  job.status='COMPLETED';
  job.completedAt='Today';
  job.rating=stars;
  // Update fundi trust score (weighted average: each rating shifts score by up to ±8)
  if(job.fundiId&&fundiProfiles[job.fundiId]!==undefined){
    const fp=fundiProfiles[job.fundiId];
    const current=fp.trust_score||50;
    const ratingPct=(stars/5)*100;
    // Blend current score with new rating (15% weight to new rating)
    fp.trust_score=Math.min(100,Math.max(0,Math.round(current*0.85+ratingPct*0.15)));
  }
  // Move escrow to fundi wallet (85% after commission)
  if(job.fundiId&&wallets[job.fundiId]){
    const commission=Math.round(job.escrowAmount*0.15);
    wallets[job.fundiId].available+=job.escrowAmount-commission;
    wallets[job.fundiId].totalEarned+=job.escrowAmount-commission;
  }
  // Deduct from customer wallet: reduce both escrow AND balance
  if(wallets[currentUser.id]){
    wallets[currentUser.id].escrow=Math.max(0,wallets[currentUser.id].escrow-job.escrowAmount);
    wallets[currentUser.id].balance=Math.max(0,wallets[currentUser.id].balance-job.escrowAmount);
  }
  closeModal();
  const starStr='★'.repeat(stars)+'☆'.repeat(5-stars);
  toast(`✅ ${fmt(job.escrowAmount)} released! You rated ${job.assignedFundiName} ${starStr}`,'#10b981');
  goTo('my-jobs');
}

// ════════════════════════════════════════════════════════════════
//  CUSTOMER – WALLET
// ════════════════════════════════════════════════════════════════
function customerWallet(){
  const w=wallets[currentUser.id]||{balance:0,escrow:0};
  return `
  <div class="pg-title">Escrow Wallet</div>
  <div class="pg-sub">Track your payments and funds in escrow.</div>
  <div class="wallet-hero">
    <div class="wallet-label">Wallet Balance</div>
    <div class="wallet-amount" style="color:var(--customer)">${fmt(w.balance)}</div>
    <div class="escrow-row">
      <div><div class="escrow-label">Held in Escrow</div><div style="font-size:.72rem;color:var(--muted)">Released when job is confirmed</div></div>
      <div class="escrow-val" style="color:var(--admin)">${fmt(w.escrow)}</div>
    </div>
  </div>
  <div class="card">
    <div class="card-title" style="margin-bottom:.85rem">Transaction History</div>
    ${jobs.filter(j=>j.customerId===currentUser.id).map(j=>`
    <div style="display:flex;align-items:center;justify-content:space-between;padding:.65rem 0;border-bottom:1px solid var(--border)">
      <div style="display:flex;align-items:center;gap:.65rem">
        <div style="width:34px;height:34px;border-radius:8px;background:color-mix(in srgb,${j.status==='COMPLETED'?'var(--fundi)':'var(--admin)'} 15%,transparent);display:flex;align-items:center;justify-content:center;font-size:1rem">${j.status==='COMPLETED'?'✅':'🔒'}</div>
        <div><div style="font-size:.83rem;font-weight:500">${j.title}</div><div style="font-size:.72rem;color:var(--muted)">${j.createdAt} · ${j.location}</div></div>
      </div>
      <div style="text-align:right">
        <div style="font-family:'Syne',sans-serif;font-weight:700;color:${j.status==='COMPLETED'?'var(--danger)':'var(--admin)'}">−${fmt(j.escrowAmount)}</div>
        <div style="font-size:.7rem;color:var(--muted)">${j.status==='COMPLETED'?'Released':'In Escrow'}</div>
      </div>
    </div>`).join('')}
  </div>`;
}

// ════════════════════════════════════════════════════════════════
//  FUNDI – DASHBOARD
// ════════════════════════════════════════════════════════════════
function fundiDashboard(){
  const isOnline=currentUser.isOnline;
  const activeJob=getActiveFundiJob();
  const w=wallets[currentUser.id]||{available:0,pending:0,totalEarned:0};
  const fp=getFundiProfile();
  return `
  <div class="pg-title">Dashboard</div>
  <div class="pg-sub">Manage your availability and active jobs.</div>
  <div class="online-toggle-wrap">
    <div class="toggle-track ${isOnline?'on':'off'}" onclick="toggleOnline()" id="online-toggle">
      <div class="toggle-thumb"></div>
    </div>
    <div style="flex:1">
      <div style="font-weight:600;font-size:.88rem">${isOnline?'You are Online':'You are Offline'}</div>
      <div style="font-size:.75rem;color:${isOnline?'var(--fundi)':'var(--muted)'}">${isOnline?'Your pin is visible on the customer map. New jobs can find you.':'Toggle on to appear on the map and receive job requests.'}</div>
    </div>
    <span class="badge ${isOnline?'bg':'br'}">${isOnline?'● Live':'○ Offline'}</span>
  </div>
  ${currentUser.verificationStatus!=='verified'?`
  <div style="background:color-mix(in srgb,var(--admin) 8%,transparent);border:1px solid color-mix(in srgb,var(--admin) 25%,transparent);border-radius:12px;padding:1.1rem;margin-bottom:1rem">
    <div style="font-family:'Syne',sans-serif;font-weight:700;font-size:.9rem;margin-bottom:.3rem">⏳ Verification Pending</div>
    <div style="font-size:.8rem;color:var(--muted);margin-bottom:.75rem">Your documents are under review. You'll receive an SMS once approved. You cannot go online or receive jobs until verified.</div>
    <button class="btn btn-a btn-sm" onclick="openSubmitVerifModal()">📄 Submit Documents</button>
  </div>`:''}
  ${activeJob?renderFundiActiveJob(activeJob):''}
  <div class="stats">
    <div class="stat" style="--c:var(--fundi)"><div class="stat-v">${fmt(w.available)}</div><div class="stat-l">Available</div></div>
    <div class="stat" style="--c:var(--admin)"><div class="stat-v">${fmt(w.pending)}</div><div class="stat-l">Pending Escrow</div></div>
    <div class="stat" style="--c:var(--merchant)"><div class="stat-v">${fmt(w.totalEarned)}</div><div class="stat-l">Total Earned</div></div>
    <div class="stat" style="--c:var(--fundi)"><div class="stat-v">4.2★</div><div class="stat-l">Rating</div></div>
  </div>
  <div class="two-col">
    <div class="card">
      <div class="card-title">My Profile Summary</div>
      <div style="margin-top:.75rem">
        <div class="info-item"><div class="info-lbl">Trust Score</div><div class="info-val"><span style="color:var(--fundi);font-weight:700">${fp.trust_score||0}%</span></div></div>
        <div class="info-item"><div class="info-lbl">Skills</div><div class="info-val">${(fp.skills||[]).slice(0,3).join(', ')||'—'}</div></div>
        <div class="info-item"><div class="info-lbl">Service Areas</div><div class="info-val">${(fp.areas||[]).slice(0,3).join(', ')||'—'}</div></div>
      </div>
      <button class="btn btn-ghost btn-sm" style="margin-top:.75rem;width:100%" onclick="goTo('profile')">Edit Profile</button>
    </div>
    <div class="card">
      <div class="card-title" style="margin-bottom:.75rem">This Week</div>
      <div class="chart-wrap">${[0,1,2,3,1,0,2].map(h=>`<div class="bar bar-f" style="height:${Math.max(h*30,5)}%"></div>`).join('')}</div>
      <div class="chart-lbl"><span>M</span><span>T</span><span>W</span><span>T</span><span>F</span><span>S</span><span>S</span></div>
    </div>
  </div>`;
}

function toggleOnline(){
  if(currentUser.verificationStatus!=='verified'){
    toast('You must be verified before going online.','#ef4444');return;
  }
  currentUser.isOnline=!currentUser.isOnline;
  toast(currentUser.isOnline?'🟢 You are now Online — visible on the map!':'🔴 You are now Offline','#10b981');
  goTo('dashboard');
}

function renderFundiActiveJob(job){
  const cust=accounts.find(a=>a.id===job.customerId);
  const jobLabel={PAID_ESCROW:'💰 New Job Request',ACCEPTED:'✅ Job Accepted',FUNDI_EN_ROUTE:'🏍 En Route',CLOCKED_IN:'🔨 Job In Progress',AWAITING_RELEASE:'⏳ Awaiting Payment Release'}[job.status]||job.status;
  return `
  <div class="active-job-card">
    <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:.5rem">
      <div class="ajc-title">${jobLabel}</div>
      ${statusBadge(job.status)}
    </div>
    <div class="ajc-meta">${job.title} · 📍 ${job.location}</div>
    <div style="background:var(--surface);border-radius:8px;padding:.75rem;margin-bottom:.85rem">
      <div style="font-size:.75rem;color:var(--muted);margin-bottom:.3rem">Customer</div>
      <div style="font-size:.85rem;font-weight:600">${cust?cust.name:'Customer'}</div>
      <div style="font-size:.78rem;color:var(--muted)">${cust?cust.phone:''}</div>
    </div>
    <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:.85rem">
      <div><div style="font-size:.72rem;color:var(--muted)">Secured in Escrow</div><div style="font-family:'Syne',sans-serif;font-weight:700;font-size:1.1rem;color:var(--fundi)">${fmt(job.escrowAmount)}</div></div>
      <div style="text-align:right"><div style="font-size:.72rem;color:var(--muted)">After 15% commission</div><div style="font-family:'Syne',sans-serif;font-weight:700;color:#34d399">${fmt(Math.round(job.escrowAmount*0.85))}</div></div>
    </div>
    ${job.insuranceActive?`<div class="insurance-banner"><div class="insurance-icon">🛡️</div><div class="insurance-text"><div class="ins-title">Workplace Cover Active</div><div class="ins-sub">Turaco Insurance — Session started. You're covered.</div></div></div>`:''}
    <div style="display:flex;gap:.65rem;flex-wrap:wrap">
      ${job.status==='PAID_ESCROW'?`<button class="btn btn-f" style="flex:1" onclick="acceptJob('${job.id}')">✅ Accept Job</button>`:''}
      ${job.status==='ACCEPTED'?`<button class="btn btn-c" style="flex:1" onclick="goTo('map')">🗺️ Navigate to Customer</button>`:''}
      ${job.status==='FUNDI_EN_ROUTE'?`<button class="btn btn-a" style="flex:1" onclick="clockIn('${job.id}')">📍 I've Arrived — Clock In</button>`:''}
      ${job.status==='CLOCKED_IN'?`
        <button class="btn btn-m btn-sm" onclick="goTo('materials')">🛒 Order Materials</button>
        <button class="btn btn-f" style="flex:1" onclick="requestPayment('${job.id}')">📸 Request Payment</button>`:''}
      ${job.status==='AWAITING_RELEASE'?`<div style="flex:1;text-align:center;padding:.5rem;font-size:.82rem;color:var(--muted)">Waiting for customer to release funds...</div>`:''}
    </div>
  </div>`;
}

function acceptJob(jobId){
  const job=jobs.find(j=>j.id===jobId);
  showModal(`
    <div class="modal-title">Accept Job</div>
    <div style="background:var(--surface2);border-radius:10px;padding:1rem;margin-bottom:1.2rem">
      <div style="font-weight:700;font-size:.95rem;margin-bottom:.4rem">🔨 ${job.title}</div>
      <div style="font-size:.82rem;color:var(--muted);line-height:1.7">📍 ${job.location}<br>💰 Escrow: <span style="color:var(--fundi);font-weight:700">${fmt(job.escrowAmount)}</span><br>Your take (85%): <span style="color:#34d399;font-weight:700">${fmt(Math.round(job.escrowAmount*0.85))}</span></div>
    </div>
    <div class="confirm-msg">By accepting, your GPS will start streaming and the customer will see you en route.</div>
    <div class="modal-actions">
      <button class="btn btn-ghost" onclick="closeModal()">Cancel</button>
      <button class="btn btn-f" onclick="doAcceptJob('${jobId}')">✅ Accept & Go</button>
    </div>`);
}

function doAcceptJob(jobId){
  const job=jobs.find(j=>j.id===jobId);
  job.status='FUNDI_EN_ROUTE';
  job.fundiId=currentUser.id;
  job.assignedFundiName=currentUser.name;
  // Simulate movement
  startFundiMovement(job);
  closeModal();toast('✅ Job accepted! Navigate to customer.','#10b981');goTo('dashboard');
}

function startFundiMovement(job){
  if(fundiMoveInterval)clearInterval(fundiMoveInterval);
  let steps=0;const totalSteps=20;
  const startLat=currentUser.lat,startLng=currentUser.lng;
  const endLat=job.lat,endLng=job.lng;
  fundiMoveInterval=setInterval(()=>{
    steps++;
    const t=steps/totalSteps;
    currentUser.lat=startLat+(endLat-startLat)*t;
    currentUser.lng=startLng+(endLng-startLng)*t;
    if(steps>=totalSteps){clearInterval(fundiMoveInterval);fundiMoveInterval=null;}
  },2000);
}

function clockIn(jobId){
  const job=jobs.find(j=>j.id===jobId);
  showModal(`
    <div style="text-align:center;padding:.5rem 0">
      <div style="font-size:3rem;margin-bottom:.75rem">📍</div>
      <div class="modal-title" style="text-align:center">Clock In at Job Site</div>
      <div style="font-size:.85rem;color:var(--muted);margin-bottom:1rem">GPS confirms you're at <strong>${job.location}</strong>.</div>
      <div style="background:color-mix(in srgb,var(--fundi) 10%,transparent);border:1px solid color-mix(in srgb,var(--fundi) 25%,transparent);border-radius:10px;padding:.9rem;margin-bottom:1rem">
        <div style="font-size:.9rem;font-weight:700;color:var(--fundi)">🛡️ Turaco Insurance will activate</div>
        <div style="font-size:.78rem;color:var(--muted);margin-top:.3rem">Workplace accident cover starts the moment you clock in.</div>
      </div>
      <div class="modal-actions">
        <button class="btn btn-ghost" onclick="closeModal()">Cancel</button>
        <button class="btn btn-f" onclick="doClockIn('${jobId}')">📍 Confirm Clock-In</button>
      </div>
    </div>`);
}

function doClockIn(jobId){
  const job=jobs.find(j=>j.id===jobId);
  job.status='CLOCKED_IN';
  job.insuranceActive=true;
  if(fundiMoveInterval){clearInterval(fundiMoveInterval);fundiMoveInterval=null;}
  closeModal();
  toast('🛡️ Clocked in! Turaco insurance is now active.','#10b981');
  buildNav(); // Unlock materials tab
  goTo('dashboard');
}

function requestPayment(jobId){
  showModal(`
    <div style="text-align:center;padding:.5rem 0">
      <div style="font-size:3rem;margin-bottom:.75rem">📸</div>
      <div class="modal-title" style="text-align:center">Complete Job</div>
      <div style="font-size:.85rem;color:var(--muted);margin-bottom:1rem">Take a photo of the completed work (simulated).</div>
      <div style="background:var(--surface2);border:2px dashed var(--border);border-radius:8px;padding:1rem;cursor:pointer;margin-bottom:1rem" onclick="toast('📸 Photo attached','#10b981')">📸 Attach completion photo</div>
      <div class="modal-actions">
        <button class="btn btn-ghost" onclick="closeModal()">Cancel</button>
        <button class="btn btn-f" onclick="doRequestPayment('${jobId}')">📨 Send to Customer</button>
      </div>
    </div>`);
}

function doRequestPayment(jobId){
  const job=jobs.find(j=>j.id===jobId);
  job.status='AWAITING_RELEASE';
  closeModal();
  toast('📨 Customer notified to release funds!','#10b981');
  goTo('dashboard');
}

// ════════════════════════════════════════════════════════════════
//  FUNDI – JOBS LIST
// ════════════════════════════════════════════════════════════════
function fundiJobs(){
  if(currentUser.verificationStatus!=='verified'){
    return `<div class="pg-title">Available Jobs</div>
    <div style="background:color-mix(in srgb,var(--admin) 8%,transparent);border:1px solid color-mix(in srgb,var(--admin) 25%,transparent);border-radius:12px;padding:1.5rem;text-align:center;margin-top:1rem">
      <div style="font-size:2.5rem;margin-bottom:.75rem">⏳</div>
      <div style="font-family:'Syne',sans-serif;font-weight:700;margin-bottom:.5rem">Verification Required</div>
      <div style="font-size:.83rem;color:var(--muted);margin-bottom:1rem">You must be verified before accessing jobs. Submit your documents and the admin will review within 24 hours.</div>
      <button class="btn btn-a" onclick="openSubmitVerifModal()">📄 Submit My Documents</button>
    </div>`;
  }
  const pendingJobs=jobs.filter(j=>j.fundiId===currentUser.id&&j.status==='PAID_ESCROW');
  const openTasks=tasks.filter(t=>t.status==='open');
  return `
  <div class="pg-title">Available Jobs</div>
  <div class="pg-sub">${currentUser.isOnline?`${openTasks.length} tasks + ${pendingJobs.length} direct requests near you`:'You are offline. Toggle Online to receive jobs.'}</div>
  ${pendingJobs.length>0?`
  <div class="card" style="border-color:color-mix(in srgb,var(--fundi) 30%,transparent)">
    <div class="card-hdr"><div class="card-title">🔔 New Job Requests (${pendingJobs.length})</div></div>
    ${pendingJobs.map(j=>{const cust=accounts.find(a=>a.id===j.customerId);return`
    <div class="task-item" style="cursor:pointer" onclick="acceptJob('${j.id}')">
      <div class="t-icon" style="background:color-mix(in srgb,var(--customer) 20%,transparent)">💰</div>
      <div class="t-info">
        <div class="t-name">${j.title}</div>
        <div class="t-meta">📍 ${j.location} · 👤 ${cust?cust.name:'Customer'}</div>
        <div style="margin-top:.3rem">${statusBadge('PAID_ESCROW')}</div>
      </div>
      <div style="text-align:right;flex-shrink:0">
        <div class="t-pay">${fmt(j.escrowAmount)}</div>
        <div style="font-size:.7rem;color:var(--muted)">Escrow secured</div>
        <button class="btn btn-f btn-sm" style="margin-top:.4rem">Accept</button>
      </div>
    </div>`}).join('')}
  </div>`:''}
  <div class="card">
    <div class="card-hdr"><div class="card-title">Platform Tasks</div></div>
    <div class="task-list">
    ${openTasks.length===0?'<div class="empty"><div class="empty-ico">🎉</div><div class="empty-txt">No open tasks right now.</div></div>':
    openTasks.map(t=>`
    <div class="task-item">
      <div class="t-icon">${t.icon}</div>
      <div class="t-info">
        <div class="t-name">${t.title}</div>
        <div class="t-meta">📍 ${t.location} · 👤 ${t.client} · 📅 ${t.date}</div>
        <div style="margin-top:.35rem">${urgBadge(t.urgency)}</div>
      </div>
      <div style="text-align:right;flex-shrink:0">
        <div class="t-pay">${fmt(t.pay)}</div>
        <button class="btn btn-f btn-sm" style="margin-top:.4rem">Accept</button>
      </div>
    </div>`).join('')}
    </div>
  </div>`;
}

// ════════════════════════════════════════════════════════════════
//  FUNDI – MAP (Job Navigation)
// ════════════════════════════════════════════════════════════════
function fundiMap(){
  const activeJob=getActiveFundiJob();
  return `
  <div class="pg-title">My Map</div>
  <div class="pg-sub">${activeJob?'Navigate to job site · Your live position':'Go online and accept a job to see navigation.'}</div>
  <div class="map-wrap">
    <div id="fundi-nav-map" class="map-container"></div>
  </div>
  ${activeJob?`
  <div class="card" style="margin-top:0">
    <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:.5rem">
      <div>
        <div style="font-family:'Syne',sans-serif;font-weight:700">📍 ${activeJob.location}</div>
        <div style="font-size:.78rem;color:var(--muted);margin-top:.15rem">${activeJob.title}</div>
      </div>
      ${statusBadge(activeJob.status)}
    </div>
    ${activeJob.status==='FUNDI_EN_ROUTE'?`
    <button class="btn btn-a" style="width:100%;margin-top:.75rem" onclick="clockIn('${activeJob.id}')">📍 I've Arrived — Clock In</button>`:''}
  </div>`:
  `<div class="card"><div style="text-align:center;padding:1.5rem;color:var(--muted)"><div style="font-size:2rem;margin-bottom:.5rem">🗺️</div>Accept a job to activate navigation.</div></div>`}`;
}

// ════════════════════════════════════════════════════════════════
//  FUNDI – MATERIAL HUB
// ════════════════════════════════════════════════════════════════
function fundiMaterialHub(){
  const activeJob=getActiveFundiJob();
  if(!activeJob||activeJob.status!=='CLOCKED_IN'){
    return `<div class="pg-title">Material Hub</div>
    <div style="background:var(--surface2);border:1px solid var(--border);border-radius:12px;padding:2rem;text-align:center;margin-top:1rem">
      <div style="font-size:2.5rem;margin-bottom:.75rem">🔒</div>
      <div style="font-family:'Syne',sans-serif;font-weight:700;margin-bottom:.5rem">Active Job Required</div>
      <div style="font-size:.83rem;color:var(--muted)">The Material Hub is only accessible after you have clocked in at a customer's location. Start a job first.</div>
    </div>`;
  }
  const nearestStore=accounts.find(a=>a.id==='m1'); // Kaluwa Hardware
  const matTotal=matCart.reduce((a,c)=>a+c.price*c.qty,0);
  return `
  <div class="pg-title">Material Hub</div>
  <div class="pg-sub">Order parts from the nearest partner store. Customer pays separately.</div>
  <div class="mat-store-badge">🏪 Nearest Store: ${nearestStore?nearestStore.storeName:'Kaluwa Hardware'} · Westlands · ~1.2km</div>
  ${activeJob.insuranceActive?`<div class="insurance-banner"><div class="insurance-icon">🛡️</div><div class="insurance-text"><div class="ins-title">Insurance Active</div><div class="ins-sub">Turaco cover is running for this job session.</div></div></div>`:''}
  ${matCart.length>0?`
  <div class="card" style="border-color:color-mix(in srgb,var(--merchant) 30%,transparent)">
    <div class="card-hdr"><div class="card-title">🛒 Material Quote (${matCart.length} items)</div><span style="font-family:'Syne',sans-serif;font-weight:700;color:var(--merchant)">${fmt(matTotal)}</span></div>
    ${matCart.map(c=>`
    <div class="mat-item">
      <div class="t-icon" style="background:color-mix(in srgb,var(--merchant) 15%,transparent)">${c.icon}</div>
      <div class="t-info"><div class="t-name" style="font-size:.83rem">${c.name}</div><div class="t-meta">${fmt(c.price)}/${c.unit}</div></div>
      <div class="mat-qty">
        <button onclick="matQty(${c.id},-1)">−</button>
        <span>${c.qty}</span>
        <button onclick="matQty(${c.id},1)">+</button>
      </div>
      <div style="min-width:70px;text-align:right">
        <div style="font-family:'Syne',sans-serif;font-weight:700;color:var(--merchant);font-size:.85rem">${fmt(c.price*c.qty)}</div>
        <button onclick="removeMatItem(${c.id})" style="background:none;border:none;color:var(--muted);font-size:.8rem;cursor:pointer">✕</button>
      </div>
    </div>`).join('')}
    <div style="background:var(--surface2);border-radius:8px;padding:.75rem;margin-top:.5rem">
      <div style="display:flex;justify-content:space-between;font-size:.8rem;padding:.2rem 0"><span>Materials</span><span>${fmt(matTotal)}</span></div>
      <div style="display:flex;justify-content:space-between;font-size:.8rem;padding:.2rem 0"><span>Boda-Boda Delivery</span><span>KES 150</span></div>
      <div style="display:flex;justify-content:space-between;font-size:.8rem;padding:.2rem 0;border-bottom:1px solid var(--border)"><span>Fundi-Safe Service Fee</span><span>KES 50</span></div>
      <div style="display:flex;justify-content:space-between;font-family:'Syne',sans-serif;font-weight:700;padding:.5rem 0 0"><span>Customer Total</span><span style="color:var(--merchant)">${fmt(matTotal+200)}</span></div>
    </div>
    <div style="display:flex;gap:.65rem;margin-top:.85rem">
      <button class="btn btn-ghost btn-sm" onclick="clearMatCart()">Clear</button>
      <button class="btn btn-m" style="flex:1" onclick="submitMatQuote('${activeJob.id}')">📨 Send Quote to Customer</button>
    </div>
  </div>`:''}
  <div style="display:flex;gap:.6rem;margin-bottom:.85rem;flex-wrap:wrap">
    ${['All','Electrical','Plumbing','Tools','Safety'].map((c,i)=>`<button class="map-filter-btn ${i===0?'active':''}" onclick="filterMaterials('${c}',this)">${c}</button>`).join('')}
  </div>
  <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(200px,1fr));gap:.75rem">
    ${inventory.filter(i=>i.inStock).map(i=>`
    <div class="inv-card">
      <div class="inv-ico">${i.icon}</div>
      <div class="inv-name">${i.name}</div>
      <div class="inv-cat">${i.category}</div>
      <div class="inv-price">${fmt(i.price)} <span style="font-size:.7rem;color:var(--muted);font-weight:400">/${i.unit}</span></div>
      <div class="inv-stock">${i.stock>50?'✅':'⚠️'} ${i.stock} in stock</div>
      <button class="btn-cart" onclick="addMatItem(${i.id})">${matCart.find(c=>c.id===i.id)?'✓ Added — Add More':'+ Add to Quote'}</button>
    </div>`).join('')}
  </div>`;
}

function filterMaterials(cat,btn){
  document.querySelectorAll('.map-filter-btn').forEach(b=>b.classList.remove('active'));
  btn.classList.add('active');
}
function addMatItem(id){const item=inventory.find(i=>i.id===id);const ex=matCart.find(c=>c.id===id);if(ex)ex.qty++;else matCart.push({...item,qty:1});toast(`🛒 ${item.name} added`,'#8b5cf6');goTo('materials');}
function removeMatItem(id){matCart=matCart.filter(c=>c.id!==id);goTo('materials');}
function matQty(id,delta){const c=matCart.find(c=>c.id===id);if(!c)return;c.qty=Math.max(1,c.qty+delta);goTo('materials');}
function clearMatCart(){matCart=[];goTo('materials');}
function submitMatQuote(jobId){
  const total=matCart.reduce((a,c)=>a+c.price*c.qty,0)+200;
  const job=jobs.find(j=>j.id===jobId);
  // Create an OPEN order (no merchantId assigned) — visible to all merchants
  const newOrder={
    id:'ORD-'+(1000+orders.length+Math.floor(Math.random()*99)),
    fundiId:currentUser.id,
    fundiName:getFundiProfile().name,
    items:matCart.map(c=>({name:c.name,qty:c.qty,price:c.price,icon:c.icon})),
    status:'pending',
    date:'Today',
    jobId:jobId,
    jobLocation:job?job.location:'On-site',
    merchantId:null, // open — first merchant to claim it wins
    isOpenOrder:true,
  };
  orders.unshift(newOrder);
  showModal(`
    <div style="text-align:center;padding:.5rem 0">
      <div style="font-size:3rem;margin-bottom:.75rem">📨</div>
      <div class="modal-title" style="text-align:center">Quote Sent!</div>
      <div style="font-size:.85rem;color:var(--muted);margin-bottom:1rem">Customer M-Pesa request sent for <strong>${fmt(total)}</strong>. The order is now visible to all partner stores — the first to pack it wins.</div>
      <div style="background:var(--surface2);border-radius:10px;padding:1rem;text-align:left;margin-bottom:1rem">
        ${matCart.map(c=>`<div style="display:flex;justify-content:space-between;font-size:.8rem;padding:.2rem 0">${c.icon} ${c.name} ×${c.qty}<span style="color:var(--merchant);font-weight:600">${fmt(c.price*c.qty)}</span></div>`).join('')}
        <div style="display:flex;justify-content:space-between;font-size:.8rem;padding:.2rem 0">🛵 Delivery + Fee<span style="color:var(--muted)">KES 200</span></div>
        <div style="border-top:1px solid var(--border);margin-top:.5rem;padding-top:.5rem;display:flex;justify-content:space-between;font-weight:700;font-family:'Syne',sans-serif">Total<span style="color:var(--merchant)">${fmt(total)}</span></div>
      </div>
      <button class="btn btn-m" onclick="closeModal();matCart=[];goTo('dashboard')">Done</button>
    </div>`);
}

// ════════════════════════════════════════════════════════════════
//  FUNDI – WALLET
// ════════════════════════════════════════════════════════════════
function fundiWallet(){
  const w=wallets[currentUser.id]||{available:0,pending:0,totalEarned:0};
  return `
  <div class="pg-title">My Wallet</div>
  <div class="pg-sub">Track earnings and withdraw to M-Pesa.</div>
  <div class="wallet-hero">
    <div class="wallet-label">Available Balance</div>
    <div class="wallet-amount" style="color:var(--fundi)">${fmt(w.available)}</div>
    <div class="escrow-row">
      <div><div class="escrow-label">Pending (Escrow)</div><div style="font-size:.72rem;color:var(--muted)">Released after client approval</div></div>
      <div class="escrow-val" style="color:var(--admin)">${fmt(w.pending)}</div>
    </div>
  </div>
  <div style="display:flex;gap:.75rem;margin-bottom:1rem">
    <div class="card" style="flex:1;margin-bottom:0"><div class="stat-v" style="font-size:1.4rem;color:var(--fundi)">${fmt(w.totalEarned)}</div><div class="stat-l">Total Earned</div></div>
    <div class="card" style="flex:1;margin-bottom:0"><div class="stat-v" style="font-size:1.4rem">15%</div><div class="stat-l">Platform Fee</div></div>
  </div>
  <div class="card">
    <div class="card-hdr"><div class="card-title">Withdraw to M-Pesa</div></div>
    <div style="font-size:.8rem;color:var(--muted);margin-bottom:.9rem">15% platform commission is automatically deducted. Minimum withdrawal: KES 500.</div>
    <div class="form-row"><label>Amount (KES)</label><input type="number" id="wd-amount" placeholder="Enter amount" max="${w.available}"></div>
    <div style="font-size:.75rem;color:var(--muted);margin-bottom:.85rem">Sending to: <strong>${currentUser.phone}</strong></div>
    <button class="btn btn-f" style="width:100%" onclick="withdrawToMpesa()">💸 Withdraw via M-Pesa</button>
  </div>
  <div class="card">
    <div class="card-title" style="margin-bottom:.85rem">Recent Payouts</div>
    ${jobs.filter(j=>j.fundiId===currentUser.id&&j.status==='COMPLETED').map(j=>`
    <div style="display:flex;align-items:center;justify-content:space-between;padding:.6rem 0;border-bottom:1px solid var(--border)">
      <div>
        <div style="font-size:.83rem;font-weight:500">${j.title}</div>
        <div style="font-size:.72rem;color:var(--muted)">${j.completedAt} · ${j.location}</div>
      </div>
      <div style="text-align:right">
        <div style="font-family:'Syne',sans-serif;font-weight:700;color:var(--fundi)">+${fmt(Math.round(j.escrowAmount*0.85))}</div>
        <div style="font-size:.7rem;color:var(--muted)">After 15% fee</div>
      </div>
    </div>`).join('')}
  </div>`;
}
function withdrawToMpesa(){
  const amt=parseInt(document.getElementById('wd-amount').value)||0;
  const w=wallets[currentUser.id];
  if(amt<500){toast('Minimum withdrawal is KES 500','#ef4444');return;}
  if(amt>w.available){toast('Insufficient balance','#ef4444');return;}
  showModal(`
    <div class="mpesa-modal">
      <div class="mpesa-phone">📱</div>
      <div class="mpesa-title">M-Pesa B2C Transfer</div>
      <div class="mpesa-sub">Sending to <strong>${currentUser.phone}</strong></div>
      <div class="mpesa-amount">${fmt(amt)}</div>
      <div class="mpesa-desc">FundiLink Earnings Withdrawal</div>
      <div id="wd-status" style="margin-top:1rem;font-size:.82rem;color:var(--muted)">⏳ Processing...</div>
    </div>`);
  setTimeout(()=>{
    const st=document.getElementById('wd-status');
    if(st){st.textContent='✅ Sent successfully!';st.style.color='#10b981';}
    wallets[currentUser.id].available-=amt;
    setTimeout(()=>{closeModal();toast(`✅ ${fmt(amt)} sent to your M-Pesa!`,'#10b981');goTo('wallet');},1500);
  },3000);
}

// ════════════════════════════════════════════════════════════════
//  FUNDI – PROFILE
// ════════════════════════════════════════════════════════════════
function fundiProfilePage(){
  const fp=getFundiProfile();
  return `
  <div class="pg-title">My Profile</div>
  <div class="pg-sub">Your professional identity on FundiLink.</div>
  <div class="profile-hero">
    <div class="avatar av-lg" style="background:${currentUser.color};color:#0a0f1a">${currentUser.av}</div>
    <div>
      <div class="p-name">${fp.name}</div>
      <div class="p-title">${currentUser.jobTitle}</div>
      <div class="p-rating">★★★★☆ <span style="color:var(--muted);margin-left:5px">4.2 (38 reviews)</span></div>
      <div style="margin-top:.5rem;display:flex;gap:.5rem;flex-wrap:wrap">
        <span class="rpl-badge rpl-${currentUser.rplLevel||1}">RPL Level ${currentUser.rplLevel||1}</span>
        ${statusBadge(currentUser.verificationStatus||'pending_verification')}
      </div>
      <button class="btn btn-f btn-sm" style="margin-top:.65rem" onclick="openEditProfileModal()">✏️ Edit Profile</button>
    </div>
  </div>
  <div class="two-col">
    <div class="card">
      <div class="card-title">Personal Information</div>
      <div class="info-grid">
        <div class="info-item"><div class="info-lbl">Full Name</div><div class="info-val">${fp.name}</div></div>
        <div class="info-item"><div class="info-lbl">Phone</div><div class="info-val">${fp.phone}</div></div>
        <div class="info-item"><div class="info-lbl">Location</div><div class="info-val">${fp.location}</div></div>
        <div class="info-item"><div class="info-lbl">National ID</div><div class="info-val">${fp.id_no}</div></div>
        <div class="info-item"><div class="info-lbl">Trust Score</div><div class="info-val" style="color:var(--fundi);font-weight:700">${fp.trust_score||0}%</div></div>
      </div>
    </div>
    <div class="card">
      <div class="card-hdr"><div class="card-title">Skills</div><button class="btn btn-ghost btn-sm" onclick="openEditSkillsModal()">Edit</button></div>
      <div class="tag-wrap">${fp.skills.length?fp.skills.map(s=>`<span class="tag badge bg">${s}</span>`).join(''):'<span style="font-size:.8rem;color:var(--muted)">No skills added.</span>'}</div>
    </div>
  </div>
  <div class="card">
    <div class="card-hdr"><div class="card-title">Service Areas</div><button class="btn btn-ghost btn-sm" onclick="openEditAreasModal()">Edit</button></div>
    <div class="tag-wrap">${fp.areas.length?fp.areas.map(a=>`<span class="tag badge bb">📍 ${a}</span>`).join(''):'<span style="font-size:.8rem;color:var(--muted)">No areas added.</span>'}</div>
  </div>
  <div class="card">
    <div class="card-title" style="margin-bottom:.75rem">Certifications</div>
    <div class="info-item"><div class="info-lbl">EPRA Certificate</div><div class="info-val">✅ Verified · Exp: Dec 2025</div></div>
    <div class="info-item"><div class="info-lbl">Business Permit</div><div class="info-val">✅ Active · 2024</div></div>
  </div>`;
}

function openSubmitVerifModal(){
  showModal(`
    <div class="modal-title">📄 Submit Verification Documents</div>
    <div style="font-size:.82rem;color:var(--muted);margin-bottom:1rem">These will be reviewed by the FundiLink admin team within 24 hours.</div>
    <div class="form-row"><label>Trade / Speciality</label><input id="vf-trade" placeholder="e.g. Electrician, Plumber, Painter" value="${currentUser.jobTitle}"></div>
    <div style="margin-bottom:.9rem">
      <label>National ID (Front & Back)</label>
      <div style="background:var(--surface2);border:2px dashed var(--border);border-radius:8px;padding:1rem;text-align:center;font-size:.82rem;color:var(--muted);cursor:pointer;margin-top:4px" onclick="toast('📎 ID photos attached (simulated)','#10b981')">📎 Tap to attach ID photos</div>
    </div>
    <div style="margin-bottom:.9rem">
      <label>Past Work Photos / Intro Video (PoE)</label>
      <div style="background:var(--surface2);border:2px dashed var(--border);border-radius:8px;padding:1rem;text-align:center;font-size:.82rem;color:var(--muted);cursor:pointer;margin-top:4px" onclick="toast('📸 3 work photos attached (simulated)','#10b981')">📸 Attach 2–3 work photos or video</div>
    </div>
    <div style="margin-bottom:.9rem">
      <label>Photo of Tools</label>
      <div style="background:var(--surface2);border:2px dashed var(--border);border-radius:8px;padding:1rem;text-align:center;font-size:.82rem;color:var(--muted);cursor:pointer;margin-top:4px" onclick="toast('🛠️ Tools photo attached (simulated)','#10b981')">🛠️ Attach tools photo</div>
    </div>
    <div class="modal-actions">
      <button class="btn btn-ghost" onclick="closeModal()">Cancel</button>
      <button class="btn btn-f" onclick="doSubmitVerif()">Submit for Review</button>
    </div>`);
}
function doSubmitVerif(){
  verificationSubmissions.push({id:'vs'+Date.now(),fundiId:currentUser.id,name:currentUser.name,trade:currentUser.jobTitle,phone:currentUser.phone,idFront:'id-front.jpg',idBack:'id-back.jpg',poePhotos:['work1.jpg','work2.jpg'],poeVideo:null,toolsPhoto:'tools.jpg',submittedAt:'Today',status:'pending'});
  closeModal();toast('✅ Documents submitted! Awaiting admin review.','#10b981');
}

// profile editing modals
function openEditProfileModal(){const fp=getFundiProfile();showModal(`<div class="modal-title">Edit Profile</div><div class="form-row"><label>Full Name</label><input id="ep-name" value="${fp.name}"></div><div class="form-row-2"><div class="form-row"><label>Phone</label><input id="ep-phone" value="${fp.phone}"></div><div class="form-row"><label>Email</label><input id="ep-email" value="${fp.email}"></div></div><div class="form-row"><label>Location</label><input id="ep-loc" value="${fp.location}"></div><div class="form-row"><label>Bio</label><textarea id="ep-bio" rows="3">${fp.bio}</textarea></div><div class="modal-actions"><button class="btn btn-ghost" onclick="closeModal()">Cancel</button><button class="btn btn-f" onclick="submitEditProfile()">Save</button></div>`);}
function submitEditProfile(){const fp=getFundiProfile();fp.name=document.getElementById('ep-name').value.trim()||fp.name;fp.phone=document.getElementById('ep-phone').value||fp.phone;fp.email=document.getElementById('ep-email').value||fp.email;fp.location=document.getElementById('ep-loc').value||fp.location;fp.bio=document.getElementById('ep-bio').value;setFundiProfile(fp);closeModal();toast('✅ Profile updated','#10b981');goTo('profile');}
function openEditSkillsModal(){const fp=getFundiProfile();showModal(`<div class="modal-title">Edit Skills</div><div class="form-row"><label>Skills (comma-separated)</label><textarea id="sk-input" rows="3">${fp.skills.join(', ')}</textarea></div><div class="modal-actions"><button class="btn btn-ghost" onclick="closeModal()">Cancel</button><button class="btn btn-f" onclick="submitEditSkills()">Save</button></div>`);}
function submitEditSkills(){const fp=getFundiProfile();fp.skills=document.getElementById('sk-input').value.split(',').map(s=>s.trim()).filter(Boolean);setFundiProfile(fp);closeModal();toast('✅ Skills updated','#10b981');goTo('profile');}
function openEditAreasModal(){const fp=getFundiProfile();showModal(`<div class="modal-title">Edit Service Areas</div><div class="form-row"><label>Areas (comma-separated)</label><textarea id="ar-input" rows="3">${fp.areas.join(', ')}</textarea></div><div class="modal-actions"><button class="btn btn-ghost" onclick="closeModal()">Cancel</button><button class="btn btn-f" onclick="submitEditAreas()">Save</button></div>`);}
function submitEditAreas(){const fp=getFundiProfile();fp.areas=document.getElementById('ar-input').value.split(',').map(s=>s.trim()).filter(Boolean);setFundiProfile(fp);closeModal();toast('✅ Areas updated','#10b981');goTo('profile');}

// ════════════════════════════════════════════════════════════════
//  MERCHANT – DIGITAL SHELF
// ════════════════════════════════════════════════════════════════
function merchantShelf(){
  const myItems=inventory.filter(i=>i.merchantId===currentUser.id);
  return `
  <div class="pg-title">Digital Shelf</div>
  <div class="pg-sub">Manage your listed items. Fundis order directly from your shelf.</div>
  <div class="stats">
    <div class="stat" style="--c:var(--merchant)"><div class="stat-v">${myItems.length}</div><div class="stat-l">Listed Items</div></div>
    <div class="stat" style="--c:var(--fundi)"><div class="stat-v">${myItems.filter(i=>i.inStock).length}</div><div class="stat-l">In Stock</div></div>
    <div class="stat" style="--c:var(--danger)"><div class="stat-v">${myItems.filter(i=>!i.inStock).length}</div><div class="stat-l">Out of Stock</div></div>
  </div>
  <div class="card">
    <div class="card-hdr"><div class="card-title">My Items</div><button class="btn btn-m btn-sm" onclick="openAddItemModal()">+ Add Item</button></div>
    <div class="tbl-wrap"><table class="tbl"><thead><tr><th>Item</th><th>Category</th><th>Price</th><th>Stock</th><th>Visibility</th><th>Actions</th></tr></thead>
    <tbody>${myItems.length===0?`<tr><td colspan="6" style="text-align:center;color:var(--muted);padding:2rem">No items listed yet.</td></tr>`:
    myItems.map(i=>`<tr>
      <td>${i.icon} ${i.name}</td><td>${i.category}</td>
      <td style="font-family:'Syne',sans-serif;font-weight:700;color:var(--merchant)">${fmt(i.price)}</td>
      <td>${i.stock} ${i.unit}s</td>
      <td>
        <div style="display:flex;align-items:center;gap:.5rem">
          <div class="toggle-track ${i.inStock?'on':'off'}" style="width:36px;height:20px" onclick="toggleItemStock(${i.id})">
            <div class="toggle-thumb" style="width:14px;height:14px;top:3px"></div>
          </div>
          <span style="font-size:.75rem;color:${i.inStock?'var(--fundi)':'var(--muted)'}">${i.inStock?'In Stock':'Out of Stock'}</span>
        </div>
      </td>
      <td style="display:flex;gap:.35rem">
        <button class="btn btn-ghost btn-sm" onclick="openEditItemModal(${i.id})">Edit</button>
        <button class="btn btn-ghost btn-sm" onclick="openRestockModal(${i.id})">+Stock</button>
        <button class="btn btn-sm" style="background:color-mix(in srgb,var(--danger) 20%,transparent);color:#f87171;border:none" onclick="confirmDeleteItem(${i.id})">Del</button>
      </td>
    </tr>`).join('')}
    </tbody></table></div>
  </div>`;
}
function toggleItemStock(id){const i=inventory.find(i=>i.id===id);i.inStock=!i.inStock;toast(`${i.name} → ${i.inStock?'In Stock':'Out of Stock'}`,'#8b5cf6');goTo('shelf');}

function openAddItemModal(){showModal(`<div class="modal-title">Add Item to Shelf</div>
  <div class="form-row"><label>Item Name</label><input id="ni-name" placeholder="e.g. PPR Pipe 20mm"></div>
  <div class="form-row-2"><div class="form-row"><label>Category</label><select id="ni-cat"><option>Electrical</option><option>Plumbing</option><option>Wiring</option><option>Lighting</option><option>Tools</option><option>Safety</option><option>Adhesives</option><option>Other</option></select></div><div class="form-row"><label>Icon</label><select id="ni-icon"><option>📦</option><option>⚡</option><option>🔧</option><option>💧</option><option>🔌</option><option>💡</option><option>🛠️</option></select></div></div>
  <div class="form-row-2"><div class="form-row"><label>Unit Price (KES)</label><input id="ni-price" type="number" placeholder="250"></div><div class="form-row"><label>Stock</label><input id="ni-stock" type="number" placeholder="100"></div></div>
  <div class="form-row"><label>Unit</label><select id="ni-unit"><option>piece</option><option>metre</option><option>roll</option><option>pack</option><option>set</option><option>litre</option></select></div>
  <div class="modal-actions"><button class="btn btn-ghost" onclick="closeModal()">Cancel</button><button class="btn btn-m" onclick="submitAddItem()">Add Item</button></div>`);}
function submitAddItem(){const name=document.getElementById('ni-name').value.trim();if(!name){toast('Name required','#ef4444');return;}inventory.push({id:inventory.length+1,name,category:document.getElementById('ni-cat').value,icon:document.getElementById('ni-icon').value,price:parseInt(document.getElementById('ni-price').value)||0,stock:parseInt(document.getElementById('ni-stock').value)||0,unit:document.getElementById('ni-unit').value,merchantId:currentUser.id,inStock:true});closeModal();toast('✅ Item added','#8b5cf6');goTo('shelf');}
function openEditItemModal(id){const i=inventory.find(i=>i.id===id);showModal(`<div class="modal-title">Edit Item</div><div class="form-row"><label>Name</label><input id="ei-name" value="${i.name}"></div><div class="form-row-2"><div class="form-row"><label>Price (KES)</label><input id="ei-price" type="number" value="${i.price}"></div><div class="form-row"><label>Stock</label><input id="ei-stock" type="number" value="${i.stock}"></div></div><div class="modal-actions"><button class="btn btn-ghost" onclick="closeModal()">Cancel</button><button class="btn btn-m" onclick="submitEditItem(${id})">Save</button></div>`);}
function submitEditItem(id){const i=inventory.find(i=>i.id===id);i.name=document.getElementById('ei-name').value||i.name;i.price=parseInt(document.getElementById('ei-price').value)||i.price;i.stock=parseInt(document.getElementById('ei-stock').value)||i.stock;closeModal();toast('✅ Updated','#8b5cf6');goTo('shelf');}
function openRestockModal(id){const i=inventory.find(i=>i.id===id);showModal(`<div class="modal-title">Restock: ${i.name}</div><div style="font-size:.85rem;color:var(--muted);margin-bottom:.75rem">Current: <strong>${i.stock} ${i.unit}s</strong></div><div class="form-row"><label>Add Quantity</label><input id="rs-qty" type="number" placeholder="50"></div><div class="modal-actions"><button class="btn btn-ghost" onclick="closeModal()">Cancel</button><button class="btn btn-m" onclick="submitRestock(${id})">Add Stock</button></div>`);}
function submitRestock(id){const qty=parseInt(document.getElementById('rs-qty').value)||0;if(qty<1){toast('Enter quantity','#ef4444');return;}inventory.find(i=>i.id===id).stock+=qty;closeModal();toast('✅ Stock updated','#8b5cf6');goTo('shelf');}
function confirmDeleteItem(id){const i=inventory.find(i=>i.id===id);showModal(`<div class="modal-title">Remove Item</div><div class="confirm-msg">Remove <strong>${i.name}</strong>?</div><div class="modal-actions"><button class="btn btn-ghost" onclick="closeModal()">Cancel</button><button class="btn btn-danger" onclick="doDeleteItem(${id})">Remove</button></div>`);}
function doDeleteItem(id){inventory=inventory.filter(i=>i.id!==id);closeModal();toast('🗑️ Removed','#ef4444');goTo('shelf');}

// ════════════════════════════════════════════════════════════════
//  MERCHANT – ORDERS
// ════════════════════════════════════════════════════════════════
function merchantOrders(){
  // Show: open unclaimed orders + orders claimed by this merchant
  const openOrders=orders.filter(o=>o.isOpenOrder&&o.merchantId===null&&o.status==='pending');
  const myOrders=orders.filter(o=>o.merchantId===currentUser.id);
  const allVisible=[...openOrders,...myOrders];
  return `
  <div class="pg-title">Orders</div>
  <div class="pg-sub">Material requests from Fundis at job sites.</div>
  <div class="stats">
    <div class="stat" style="--c:var(--danger)"><div class="stat-v">${openOrders.length}</div><div class="stat-l">🔓 Open — Unclaimed</div></div>
    <div class="stat" style="--c:var(--admin)"><div class="stat-v">${myOrders.filter(o=>o.status==='pending').length}</div><div class="stat-l">My Pending</div></div>
    <div class="stat" style="--c:var(--merchant)"><div class="stat-v">${myOrders.filter(o=>o.status==='processing').length}</div><div class="stat-l">Packing</div></div>
    <div class="stat" style="--c:var(--fundi)"><div class="stat-v">${myOrders.filter(o=>o.status==='delivered').length}</div><div class="stat-l">Delivered</div></div>
  </div>
  ${openOrders.length>0?`
  <div style="background:color-mix(in srgb,var(--admin) 8%,transparent);border:1px solid color-mix(in srgb,var(--admin) 25%,transparent);border-radius:10px;padding:.75rem 1rem;margin-bottom:1rem;font-size:.82rem;color:var(--muted)">
    🔔 <strong style="color:var(--text)">${openOrders.length} open order${openOrders.length>1?'s':''}</strong> available — first merchant to claim fulfils the job.
  </div>`:''}
  ${allVisible.length===0?'<div class="empty"><div class="empty-ico">🧾</div><div class="empty-txt">No orders yet.</div></div>':
  allVisible.map(o=>{
    const isOpen=o.isOpenOrder&&o.merchantId===null;
    return `
  <div class="card" style="${isOpen?'border-color:color-mix(in srgb,var(--admin) 35%,transparent)':''}">
    <div class="card-hdr">
      <div>
        <div style="display:flex;align-items:center;gap:.5rem">
          <span style="font-family:'Syne',sans-serif;font-weight:700">${o.id}</span>
          ${isOpen?'<span class="badge ba">🔓 Open Order</span>':''}
        </div>
        <div style="font-size:.75rem;color:var(--muted)">👷 ${o.fundiName} · 📍 ${o.jobLocation||'On-site'} · ${o.date}</div>
      </div>
      ${!isOpen?statusBadge(o.status):''}
    </div>
    ${o.items.map(i=>`<div style="display:flex;justify-content:space-between;font-size:.83rem;padding:.25rem 0">${i.icon||'📦'} ${i.name} ×${i.qty}<span style="color:var(--merchant);font-weight:600">${fmt(i.price*i.qty)}</span></div>`).join('')}
    <div style="display:flex;justify-content:space-between;align-items:center;border-top:1px solid var(--border);padding-top:.75rem;margin-top:.5rem;flex-wrap:wrap;gap:.5rem">
      <span style="font-family:'Syne',sans-serif;font-weight:800;color:var(--merchant)">${fmt(o.items.reduce((a,i)=>a+i.price*i.qty,0))}</span>
      <div style="display:flex;gap:.5rem">
        ${isOpen?`<button class="btn btn-a btn-sm" onclick="claimOrder('${o.id}')">⚡ Claim This Order</button>`:''}
        ${!isOpen&&o.status==='pending'?`<button class="btn btn-m btn-sm" onclick="updateOrderStatus('${o.id}','processing')">Start Packing</button>`:''}
        ${o.status==='processing'?`<button class="btn btn-m btn-sm" onclick="readyForPickup('${o.id}')">📦 Ready for Pickup</button>`:''}
        ${o.status==='delivered'?'<span class="badge bg">✓ Delivered</span>':''}
      </div>
    </div>
  </div>`}).join('')}`;
}

function claimOrder(orderId){
  const o=orders.find(o=>o.id===orderId);
  showModal(`
    <div class="modal-title">⚡ Claim Order ${o.id}</div>
    <div style="font-size:.85rem;color:var(--muted);margin-bottom:1rem">Claim this order and start packing? You'll be responsible for fulfilling it via Boda-Boda delivery.</div>
    <div style="background:var(--surface2);border-radius:8px;padding:.85rem;margin-bottom:1rem">
      ${o.items.map(i=>`<div style="font-size:.82rem;padding:.2rem 0">${i.icon||'📦'} ${i.name} ×${i.qty}</div>`).join('')}
    </div>
    <div class="modal-actions">
      <button class="btn btn-ghost" onclick="closeModal()">Cancel</button>
      <button class="btn btn-m" onclick="doClaimOrder('${orderId}')">⚡ Claim & Pack</button>
    </div>`);
}
function doClaimOrder(orderId){
  const o=orders.find(o=>o.id===orderId);
  o.merchantId=currentUser.id;
  o.isOpenOrder=false;
  o.status='processing';
  closeModal();
  toast(`✅ Order ${o.id} claimed! Start packing.`,'#8b5cf6');
  goTo('orders');
}

// ════════════════════════════════════════════════════════════════
//  MERCHANT – ANALYTICS
// ════════════════════════════════════════════════════════════════
function merchantAnalytics(){
  const myOrders=orders.filter(o=>o.merchantId===currentUser.id);
  const totalRev=myOrders.filter(o=>o.status==='delivered').reduce((a,o)=>a+o.items.reduce((b,i)=>b+i.price*i.qty,0),0);
  return `
  <div class="pg-title">Analytics</div>
  <div class="pg-sub">Your store performance.</div>
  <div class="stats">
    <div class="stat" style="--c:var(--merchant)"><div class="stat-v">${fmt(totalRev)}</div><div class="stat-l">Total Revenue</div></div>
    <div class="stat" style="--c:var(--fundi)"><div class="stat-v">+18%</div><div class="stat-l">vs Last Month</div></div>
    <div class="stat" style="--c:var(--admin)"><div class="stat-v">${myOrders.length}</div><div class="stat-l">Total Orders</div></div>
    <div class="stat" style="--c:var(--customer)"><div class="stat-v">95%</div><div class="stat-l">Fill Rate</div></div>
  </div>
  <div class="two-col">
    <div class="card">
      <div class="card-title" style="margin-bottom:.75rem">Monthly Revenue</div>
      <div class="chart-wrap">${[45,62,55,78,68,84].map(h=>`<div class="bar bar-m" style="height:${h/84*100}%"></div>`).join('')}</div>
      <div class="chart-lbl"><span>Sep</span><span>Oct</span><span>Nov</span><span>Dec</span><span>Jan</span><span>Feb</span></div>
    </div>
    <div class="card">
      <div class="card-title" style="margin-bottom:.9rem">Top Sellers</div>
      ${[{name:'Copper Cable 2.5mm²',pct:84},{name:'LED Downlight 9W',pct:63},{name:'MCB Circuit Breaker',pct:51}].map(i=>`
      <div style="margin-bottom:.75rem">
        <div style="display:flex;justify-content:space-between;font-size:.8rem;margin-bottom:4px"><span>${i.name}</span></div>
        <div class="prog-bar-wrap"><div class="prog-bar" style="width:${i.pct}%"></div></div>
      </div>`).join('')}
    </div>
  </div>`;
}

// ════════════════════════════════════════════════════════════════
//  MAP INITIALIZATION (deferred, called after DOM ready)
// ════════════════════════════════════════════════════════════════
function initMapsIfNeeded(){
  if(currentTab==='discover'&&role==='customer'){
    initCustomerMap();
  }
  if(currentTab==='map'&&role==='fundi'){
    initFundiNavMap();
  }
  if(currentTab==='my-jobs'&&role==='customer'){
    const activeJob=jobs.find(j=>j.customerId===currentUser.id&&j.status==='FUNDI_EN_ROUTE');
    if(activeJob)initTrackingMap(activeJob);
  }
}

function initFundiNavMap(){
  const el=document.getElementById('fundi-nav-map');
  if(!el||!window.L)return;
  if(activeMap){activeMap.remove();activeMap=null;}
  const lat=currentUser.lat||-1.2850;
  const lng=currentUser.lng||36.7850;
  const map=L.map('fundi-nav-map',{center:[lat,lng],zoom:13});
  activeMap=map;
  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',{attribution:'© OpenStreetMap',maxZoom:18}).addTo(map);
  // Fundi position
  const fundiIcon=L.divIcon({className:'',html:`<div style="width:38px;height:38px;border-radius:50%;background:${currentUser.color};border:3px solid white;display:flex;align-items:center;justify-content:center;font-size:.8rem;font-weight:800;font-family:'Syne',sans-serif;box-shadow:0 2px 8px rgba(0,0,0,.5);color:#0a0f1a">${currentUser.av}</div>`,iconSize:[38,38],iconAnchor:[19,19]});
  const fundiMarker=L.marker([lat,lng],{icon:fundiIcon}).addTo(map).bindPopup('📍 Your location');
  const activeJob=getActiveFundiJob();
  if(activeJob&&activeJob.lat){
    const jobIcon=L.divIcon({className:'',html:`<div style="width:38px;height:38px;border-radius:8px;background:#38bdf8;border:3px solid white;display:flex;align-items:center;justify-content:center;font-size:1.2rem;box-shadow:0 2px 8px rgba(0,0,0,.5)">🏠</div>`,iconSize:[38,38],iconAnchor:[19,19]});
    L.marker([activeJob.lat,activeJob.lng],{icon:jobIcon}).addTo(map).bindPopup(`📍 ${activeJob.location}`);
    L.polyline([[lat,lng],[activeJob.lat,activeJob.lng]],{color:'#10b981',weight:3,opacity:.7,dashArray:'8,8'}).addTo(map);
    map.fitBounds([[lat,lng],[activeJob.lat,activeJob.lng]],{padding:[40,40]});
  }
}

function initTrackingMap(job){
  const el=document.getElementById('tracking-map');
  if(!el||!window.L)return;
  const map=L.map('tracking-map',{center:[job.lat,job.lng],zoom:13,zoomControl:false});
  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',{attribution:'© OpenStreetMap',maxZoom:18}).addTo(map);
  const custIcon=L.divIcon({className:'',html:'<div style="width:32px;height:32px;border-radius:50%;background:var(--customer);border:2px solid white;display:flex;align-items:center;justify-content:center;font-size:1rem">🏠</div>',iconSize:[32,32],iconAnchor:[16,16]});
  L.marker([job.lat,job.lng],{icon:custIcon}).addTo(map);
  const fundi=accounts.find(a=>a.id===job.fundiId);
  if(fundi&&fundi.lat){
    const fi=L.divIcon({className:'',html:`<div style="width:32px;height:32px;border-radius:50%;background:${fundi.color};border:2px solid white;display:flex;align-items:center;justify-content:center;font-size:.7rem;font-weight:800;color:#0a0f1a">${fundi.av}</div>`,iconSize:[32,32],iconAnchor:[16,16]});
    L.marker([fundi.lat,fundi.lng],{icon:fi}).addTo(map);
    L.polyline([[fundi.lat,fundi.lng],[job.lat,job.lng]],{color:'#38bdf8',weight:3,dashArray:'6,6'}).addTo(map);
    map.fitBounds([[fundi.lat,fundi.lng],[job.lat,job.lng]],{padding:[30,30]});
  }
}

// ════════════════════════════════════════════════════════════════
//  MODAL + TOAST
// ════════════════════════════════════════════════════════════════
function showModal(html){document.getElementById('modal-content').innerHTML=html;document.getElementById('modal-overlay').classList.remove('hidden');}
function closeModal(){document.getElementById('modal-overlay').classList.add('hidden');}
function closeModalOnBg(e){if(e.target===document.getElementById('modal-overlay'))closeModal();}
function toast(msg,color='#10b981'){
  const wrap=document.getElementById('toast-wrap');
  const el=document.createElement('div');el.className='toast';
  el.innerHTML=`<div class="toast-dot" style="background:${color}"></div><span>${msg}</span>`;
  wrap.appendChild(el);
  setTimeout(()=>{el.classList.add('out');setTimeout(()=>el.remove(),300)},3500);
}
document.addEventListener('keydown',e=>{if(e.key==='Escape')closeModal();});
