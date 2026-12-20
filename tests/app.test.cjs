'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

function app() {
  const store = new Map();
  const elements = new Map();
  const element = id => {
    if (!elements.has(id)) elements.set(id,{id,isConnected:true,textContent:'',hidden:false,disabled:false});
    return elements.get(id);
  };
  const context = vm.createContext({
    console, URL, URLSearchParams, TextEncoder, TextDecoder, Date, Intl, setTimeout:()=>0, clearTimeout:()=>{}, setInterval:()=>0,
    atob,btoa, crypto:require('node:crypto').webcrypto,
    localStorage:{getItem:key=>store.get(key)||null,setItem:(key,value)=>store.set(key,value)},
    document:{getElementById:element},window:{},
    location:{origin:'https://example.com',pathname:'/undangan/'}
  });
  vm.runInContext(fs.readFileSync(path.join(__dirname,'../assets/media.js'),'utf8'),context);
  vm.runInContext(fs.readFileSync(path.join(__dirname,'../assets/features.js'),'utf8'),context);
  const source = fs.readFileSync(path.join(__dirname,'../assets/app.js'),'utf8');
  // Test browser-independent helpers without starting the actual UI.
  vm.runInContext(source.replace(/\ninit\(\);\s*$/,'\n'),context);
  return { run:src=>vm.runInContext(src,context), context, store, elements };
}

test('theme and event defaults, old dates, and allowed fields',()=>{
  const {run}=app();
  assert.equal(run("THEMES.length"),32);
  assert.equal(run("EVENTS.length"),10);
  assert.equal(run("cleanData({name1:'Alya',theme:'unknown',event:'unknown',id:'private'}).theme"),'floral');
  assert.equal(run("Object.hasOwn(cleanData({id:'private'}),'id')"),false);
  assert.equal(run("validDate('2027-02-29')"),false);
  assert.equal(run("validDate('2028-02-29')"),true);
});
test('URL and phone validation',()=>{
  const {run}=app();
  assert.equal(run("phoneNumber('0812 3456 7890')"),'6281234567890');
  assert.equal(run("phoneNumber('+62 812 3456 7890')"),'6281234567890');
  assert.equal(run("phoneNumber('006281234567890')"),'6281234567890');
  assert.equal(run("phoneNumber('123')"),'');
  assert.equal(run("safeUrl('javascript:alert(1)')"),'');
  assert.equal(run("safeUrl('https://example.com/picture.png')"),'https://example.com/picture.png');
  assert.equal(run("safeUrl('https://user:pass@example.com')"),'');
});
test('share link round trip, Unicode and personalized recipient; no IDs',()=>{
  const {run}=app();
  run("data={...fresh(),name1:'Alya & Bima ✨',date:'2028-07-01',id:'secret-id'}");
  assert.equal(run("decodeInvite(encodeInvite(data)).name1"),'Alya & Bima ✨');
  assert.equal(run("Object.hasOwn(decodeInvite(encodeInvite(data)),'id')"),false);
  assert.equal(run("new URL(makeShareUrl(data,'Bapak Andi')).searchParams.get('to')"),'Bapak Andi');
  assert.equal(run("new URL(makeShareUrl(data)).pathname"),'/undangan/');
  assert.throws(()=>run("decodeInvite('broken')"));
});
test('legacy link accepted and inserted HTML safely escaped',()=>{
  const {run,context}=app();
  context.legacy=Buffer.from(JSON.stringify({name1:'<img src=x onerror=alert(1)>',event:'Pernikahan',theme:'dark',date:'2027-06-12',photo:'javascript:alert(1)'})).toString('base64url');
  const result=run("invitationHtml(decodeInvite(legacy))");
  assert(result.includes('theme-dark'));
  assert(result.includes('&lt;img src=x onerror=alert(1)&gt;'));
  assert(!result.includes('<img src=x'));
  assert(!result.includes('src="javascript:'));
});
test('local saving updates existing record instead of inserting duplicates',async()=>{
  const {run,store}=app();
  run("activeView='builder';stage=4;data={...fresh(),name1:'Alya',date:'2028-07-01',venue:'Aula'}");
  await run("saveInvite()");
  const before=JSON.parse(store.get('janjikita_invites'));
  assert.equal(before.length,1);
  run("data.name1='Alya revisi'");
  await run("saveInvite()");
  const after=JSON.parse(store.get('janjikita_invites'));
  assert.equal(after.length,1);
  assert.equal(after[0].id,before[0].id);
  assert.equal(after[0].name1,'Alya revisi');
});
test('Firestore calls use owner collection and same doc for edits (mock)',async()=>{
  const {run,context}=app();
  const records=new Map();
  const db={collection(collectionName){assert.equal(collectionName,'users');return{doc(uid){assert.equal(uid,'owner');return{collection(name){assert.equal(name,'invites');return{doc(id='doc1'){return{id,async set(value,opts){assert.equal(opts.merge,true);records.set(id,{...records.get(id),...value});}}}}}}}}}};
  context.fakeDb=db;
  context.window.firebase={firestore:{FieldValue:{serverTimestamp:()=>42}}};
  run("activeView='builder';stage=4;currentUser={uid:'owner'};fbDb=fakeDb;data={...fresh(),name1:'Alya',date:'2028-07-01',venue:'Aula'}");
  await run("saveInvite()");
  assert.equal(records.size,1);
  assert.equal(records.get('doc1').createdAt,42);
  run("data.name1='Alya revisi'");
  await run("saveInvite()");
  assert.equal(records.size,1);
  assert.equal(records.get('doc1').name1,'Alya revisi');
});

test('all 32 original styles are renderable in gallery, editor, guest and detail',()=>{
  const {run}=app();
  const ids=JSON.parse(run("JSON.stringify(THEMES.map(t=>t[0]))"));
  assert.equal(new Set(ids).size,32);
  for(const oldId of ['floral','minimal','rustic','dark','greenish','blue','lav','terracotta'])assert(ids.includes(oldId));
  for(const id of ids){
    const theme=JSON.stringify(id);
    assert.equal(run("cleanData({theme:"+theme+"}).theme"),id);
    for(const mode of ['thumb','editor','demo','guest']){
      const html=run("coverHtml(sampleData(themeFor("+theme+")),{mode:"+JSON.stringify(mode)+"})");
      assert(html.includes("theme-"+id));
      assert(html.includes("cover-names"));
      assert(html.includes("12 · 06 · 2027"));
      if(mode==='guest')assert(html.includes('id="openInviteBtn"'));
    }
    assert(run("invitationHtml(sampleData(themeFor("+theme+")))").includes("theme-"+id));
    assert(run("decodeInvite(encodeInvite(sampleData(themeFor("+theme+")))).theme")===id);
  }
});
test('real cover renders escaped personalization without fake second name',()=>{
  const {run}=app();
  const html=run("coverHtml({...fresh(),name1:'Alya <script>',eventTitle:'<img>',date:'2028-07-01'},{mode:'guest',recipient:'<img src=x onerror=alert(1)>'})");
  assert(html.includes("Alya &lt;script&gt;"));
  assert(html.includes("&lt;img"));
  assert(!html.includes("<img src=x"));
  assert(!html.includes("Nama kedua"));
  assert(html.includes("01 · 07 · 2028"));
});

test('privacy: snapshot strips guest list, publication identifiers and disabled gift details',()=>{
  const {run}=app();
  run("data={...fresh(),name1:'Alya',publishedId:'abcdefghijklmnop',publishedActive:true,guests:[{id:'abcdefghijklmnop',name:'Tamu rahasia',status:'hadir'}],extras:{...freshExtras(),gifts:[{bank:'Bank privat',holder:'Alya',number:'112233'}]}}");
  const result=JSON.parse(run("JSON.stringify(publicData(data))"));
  assert(!('guests' in result));assert(!('publishedId' in result));assert(!('publishedActive' in result));assert(!JSON.stringify(result).includes('112233'));
  run("data.extras.giftEnabled=true");
  assert.equal(run("decodeInvite(encodeInvite(data)).extras.gifts[0].number"),'112233');
  assert.equal(run("decodeInvite(encodeInvite(data)).guests.length"),0);
  assert.equal(run("decodeInvite(encodeInvite(data)).publishedActive"),false);
});
test('optional module caps, escaped strings, valid photo URLs and output for all 32 styles',()=>{
  const {run}=app();
  run("data={...fresh(),name1:'Alya',date:'2028-06-12',venue:'Aula',extras:{...freshExtras(),parent1:'<script>alert(1)</script>',portrait1:'javascript:alert(1)',events:[{title:'Akad',date:'2028-06-12',time:'09:00',venue:'Aula',map:'https://maps.example.com/'},{title:'Rusak',date:'bad'}],gallery:Array.from({length:20},()=>({url:'https://example.com/foto.png',caption:'<img src=x>'})),story:[{date:'2022',title:'Bertemu',text:'Kenangan'}],giftEnabled:true,gifts:[{bank:'Bank',holder:'Alya',number:'123'}]}}");
  assert.equal(run("cleanData(data).extras.gallery.length"),8);
  assert.equal(run("cleanData(data).extras.portrait1"),'');
  assert.equal(run("cleanData(data).extras.events[1].date"),'');
  assert.equal(run("guestModules(fresh())"),'');
  for(const id of JSON.parse(run("JSON.stringify(THEMES.map(t=>t[0]))"))){
    const html=run("invitationHtml({...data,theme:"+JSON.stringify(id)+"})");
    for(const section of ['Rangkaian acara','Galeri momen','Kisah kami','Amplop digital','Mempelai'])assert(html.includes(section),section);
    assert(html.includes('&lt;script&gt;'));assert(html.includes('&lt;img src=x&gt;'));assert(!html.includes('javascript:'));assert(!html.includes('<script>'));
  }
});
test('countdown uses Indonesian timezone and advances to next scheduled event',()=>{
  const {run}=app();
  run("data={...fresh(),date:'2028-01-01',extras:{...freshExtras(),timezone:'WITA',startTime:'09:30',events:[{title:'Resepsi',date:'2028-01-01',time:'13:30',venue:'Aula'}]}}");
  assert.equal(run("eventMoment('2028-01-01','09:30','WITA')"),Date.parse('2028-01-01T01:30:00Z'));
  assert.equal(run("eventMoment('2028-01-01','09:30','WIT')"),Date.parse('2028-01-01T00:30:00Z'));
  assert.equal(run("countdownMoment(data,Date.parse('2028-01-01T01:00:00Z'))"),Date.parse('2028-01-01T01:30:00Z'));
  assert.equal(run("countdownMoment(data,Date.parse('2028-01-01T02:00:00Z'))"),Date.parse('2028-01-01T05:30:00Z'));
});
test('public link has stable short ID and per-guest identity only for active publications',()=>{
  const {run}=app();
  run("data={...fresh(),name1:'Alya',publishedId:'abcdefghijklmnopqrst',publishedActive:true}");
  const url=new URL(run("sharingLink(data,'Bapak Sari','ABCDEFGHIJKLMNOPQRST')"));
  assert.equal(url.searchParams.get('invite'),'abcdefghijklmnopqrst');
  assert.equal(url.searchParams.get('to'),'Bapak Sari');assert.equal(url.searchParams.get('gid'),'ABCDEFGHIJKLMNOPQRST');
  assert(!url.searchParams.has('undangan'));
  run("data.publishedActive=false");
  const snapshot=new URL(run("sharingLink(data,'Bapak Sari','ABCDEFGHIJKLMNOPQRST')"));
  assert(snapshot.searchParams.has('undangan'));assert(!snapshot.searchParams.has('gid'));
});
test('publication is atomic, owner-scoped and separates public from private data (mock)',async()=>{
  const {run,context}=app(),operations=[];
  context.confirm=()=>true;
  context.window.firebase={firestore:{FieldValue:{serverTimestamp:()=>42}}};
  const privateCollection={doc:(id='privateDoc123')=>({id,path:'users/owner/invites/'+id})};
  const privateUser={collection(name){assert.equal(name,'invites');return privateCollection;}};
  context.fakeDb={
    collection(name){
      if(name==='users')return {doc(uid){assert.equal(uid,'owner');return privateUser;}};
      assert.equal(name,'publishedInvites');return {doc:(id='abcdefghijklmnopqrst')=>({id,path:'publishedInvites/'+id})};
    },
    batch(){return {set(ref,payload,options){operations.push({ref,payload,options})},async commit(){operations.push({committed:true})}}}
  };
  run("activeView='builder';stage=4;renderStage=()=>{};currentUser={uid:'owner'};fbDb=fakeDb;data={...fresh(),name1:'Alya',date:'2028-06-12',venue:'Aula',guests:[{id:'ABCDEFGHIJKLMNO',name:'Rahasia',status:'belum'}]}");
  await run("publishOnline()");
  assert.equal(operations.length,3);
  assert.equal(operations[0].ref.path,'users/owner/invites/privateDoc123');
  assert.equal(operations[0].payload.guests[0].name,'Rahasia');
  assert.equal(operations[0].payload.publishedActive,true);
  assert.equal(operations[1].ref.path,'publishedInvites/abcdefghijklmnopqrst');
  assert.equal(operations[1].payload.ownerUid,'owner');assert.equal(operations[1].payload.inviteId,'privateDoc123');
  assert(!('guests' in operations[1].payload.content));assert(operations[2].committed);
  assert.equal(run("data.publishedActive"),true);
  await run("publishOnline()");
  assert.equal(operations[4].ref.path,operations[1].ref.path);
});
test('RSVP form correctly chooses private online response, WhatsApp or disabled mode',()=>{
  const {run}=app();
  assert(run("rsvpHtml({...fresh(),phone:'08123456789'},'Nama','')").includes('Kirim melalui WhatsApp'));
  assert(run("rsvpHtml(fresh(),'Nama','abcdefghijklmnopqrst')").includes('Kirim konfirmasi'));
  assert(run("rsvpHtml({...fresh(),extras:{rsvpEnabled:false}},'Nama','abcdefghijklmnopqrst')")==='');
  assert(run("rsvpHtml(fresh(),'Nama','')").includes('belum tersedia'));
  assert(run("rsvpHtml(fresh(),'<x>','abcdefghijklmnopqrst')").includes('&lt;x&gt;'));
});
test('private guests capped, deduplicated and malformed records rejected; CSV formulas neutralized',()=>{
  const {run}=app();
  assert.equal(run("cleanGuests([{id:'abcdefghijklmnop',name:'A',status:'bad'},{id:'abcdefghijklmnop',name:'Duplicate'},{id:'x',name:'Bad'}]).length"),1);
  assert.equal(run("cleanGuests([{id:'abcdefghijklmnop',name:'A',status:'bad'}])[0].status"),'belum');
  assert.equal(run("csvCell('=SUM(1,1)')"),'"\'=SUM(1,1)"');
  assert.equal(run("csvCell('He said \"yes\"')"),'"He said ""yes"""');
});
test('vendored QR generates local matrix with finder patterns and supports long ASCII URLs',()=>{
  const context=vm.createContext({window:{}});
  vm.runInContext(fs.readFileSync(path.join(__dirname,'../assets/qr.js'),'utf8'),context);
  for(const link of ['https://example.com/undangan/?invite=abcdefghijklmnopqrst','https://example.com/?undangan='+'A'.repeat(1800)]){
    const matrix=context.window.JanjiQR(link),size=matrix.length;
    assert(size>=21&&size<=177&&(size-21)%4===0);
    assert(matrix.every(row=>row.length===size&&row.every(x=>typeof x==='boolean')));
    for(let i=0;i<7;i++){assert(matrix[0][i]);assert(matrix[i][0]);assert(matrix[0][size-7+i]);assert(matrix[size-1][i]);}
    assert(matrix[3][3]);assert.equal(matrix[1][1],false);
  }
});

test('every event has at least two dedicated templates and catalog filters match their event',()=>{
  const {run}=app();
  const events=JSON.parse(run("JSON.stringify(EVENTS.map(e=>e[1]))"));
  assert.equal(run("TEMPLATE_CATEGORIES.length"),11);
  assert.equal(run("themesForEvent('Semua').length"),32);
  for(const event of events){
    const key=JSON.stringify(event);
    assert(run("themesForEvent("+key+").length")>=2,event);
    assert(run("themesForEvent("+key+").every(t=>t[5].event==="+key+")"),event);
    assert.equal(run("themeFor(recommendedTheme("+key+"))[5].event"),event);
  }
  assert.equal(run("editorThemes('Khitanan','floral',false)[0][0]"),'floral');
  assert.equal(run("editorThemes('Khitanan','safari-hero',true).length"),32);
});
test('each template has theme CSS and unique IDs',()=>{
  const {run}=app();
  const css=fs.readFileSync(path.join(__dirname,'../assets/templates.css'),'utf8');
  const ids=JSON.parse(run("JSON.stringify(THEMES.map(t=>t[0]))"));
  for(const id of ids)assert(css.includes('.theme-'+id+'{'),id);
});

test('each navbar route opens only its own page and marks the active link',()=>{
  const {run,context,elements}=app();
  const names=['home','acara','tema','fitur','dashboard','builder'];
  const nav=names.map(nav=>({dataset:{nav},attrs:{},setAttribute(k,v){this.attrs[k]=v},removeAttribute(k){delete this.attrs[k]}}));
  const calls=[];
  context.document.querySelectorAll=selector=>{assert.equal(selector,'[data-nav]');return nav};
  context.window.scrollTo=()=>{};
  context.window.history={
    pushState(_state,_title,hash){calls.push(['push',hash]);context.location.hash=hash},
    replaceState(_state,_title,hash){calls.push(['replace',hash]);context.location.hash=hash}
  };
  run("$('menuBtn')");elements.get('menuBtn').setAttribute=()=>{};
  const paths=['beranda','acara','tema','fitur','undangan','buat'];
  for(let i=0;i<names.length;i++){
    run("view("+JSON.stringify(names[i])+")");
    assert.equal(context.location.hash,'#'+paths[i]);
    assert.equal(run("activeView"),names[i]);
    assert.equal(run("pageForHash(location.hash)"),names[i]);
    names.forEach((name,j)=>{
      assert.equal(elements.get("page-"+name).hidden,j!==i);
      assert.equal(nav[j].attrs['aria-current'],j===i?'page':undefined);
    });
  }
  assert.equal(calls.length,6);
  context.location.hash='#tema';run("handleLocation()");
  assert.equal(run("activeView"),'tema');
  assert.equal(calls.length,6);
  context.location.hash='#acara';run("handleLocation()");
  assert.equal(run("activeView"),'acara');
  run("handleLocation()");
  assert.equal(calls.length,6);
  context.location.hash='#unknown';run("handleLocation()");
  assert.equal(run("activeView"),'home');
  assert.deepEqual(calls.at(-1),['replace','#beranda']);
  assert.equal(run("pageForHash('')"),'home');
  assert.equal(run("pageForHash('#main')"),'home');
  assert.equal(run("pageForHash('#theme')"),null);
});
test('route markup keeps the six views separate and every mobile navbar destination linkable',()=>{
  const html=fs.readFileSync(path.join(__dirname,'../index.html'),'utf8');
  const main=html.slice(html.indexOf('<main'),html.indexOf('</main>'));
  assert(main.includes('id="page-home" data-page>'));
  for(const id of ['acara','tema','fitur','dashboard','builder'])assert(main.includes('id="page-'+id+'" data-page hidden>'));
  const bottom=html.slice(html.indexOf('class="bottom-navbar"'),html.indexOf('</nav>',html.indexOf('class="bottom-navbar"')));
  for(const route of ['beranda','acara','tema','fitur','undangan'])assert(bottom.includes('href="#'+route+'"'));
});
test('glass stylesheet and responsive navigation are wired with release-versioned assets',()=>{
  const html=fs.readFileSync(path.join(__dirname,'../index.html'),'utf8');
  const css=fs.readFileSync(path.join(__dirname,'../assets/studio-glass.css'),'utf8');
  assert(html.includes('assets/studio-glass.css?v=studio-media-8'));
  assert(html.includes('assets/app.js?v=studio-media-8'));
  assert(html.includes('class="navigation"')&&html.includes('class="bottom-navbar"'));
  assert(css.includes('backdrop-filter:blur')&&css.includes('prefers-reduced-motion'));
  assert(css.includes('--accent:#7445b4'));
});


test('all ten categories use distinct decorative vector icons, with accessible button labels',()=>{
  const {run}=app();
  const events=JSON.parse(run("JSON.stringify(EVENTS)"));
  assert.equal(events.length,10);
  assert.equal(new Set(events.map(e=>e[0])).size,10);
  const html=run("eventCards('Pernikahan')");
  assert.equal((html.match(/<svg /g)||[]).length,10);
  assert.equal((html.match(/aria-pressed="true"/g)||[]).length,1);
  for(const [key,name] of events){
    assert(html.includes('data-icon="'+key+'"'));
    assert(html.includes('data-event="'+name+'"'));
    assert(html.includes('<strong>'+name+'</strong>'));
    assert(run("eventIcon("+JSON.stringify(key)+")").includes('focusable="false" aria-hidden="true"'));
  }
  assert(!html.includes('undefined'));
});
test('route fragments never target actual page elements and cause native anchor scrolling',()=>{
  const html=fs.readFileSync(path.join(__dirname,'../index.html'),'utf8');
  for(const slug of ['home','beranda','acara','tema','fitur','undangan','buat']){
    assert(!html.includes('id="'+slug+'"'),slug);
  }
});


test('all primary, mobile and quick navigation links use accessible matching vector icons',()=>{
  const html=fs.readFileSync(path.join(__dirname,'../index.html'),'utf8');
  const header=html.slice(html.indexOf('<header'),html.indexOf('</header>'));
  const links=Array.from(header.matchAll(/<a[^>]*data-nav="([^"]+)"[^>]*>(.*?)<\/a>/g));
  assert.equal(links.length,15);
  const byKey=new Map();
  for(const [,key,body] of links){
    assert(body.includes('data-nav-icon="'+key+'"'),key);
    assert(body.includes('aria-hidden="true" focusable="false"'),key);
    const svg=body.match(/<svg.*?<\/svg>/)[0];
    if(byKey.has(key))assert.equal(svg,byKey.get(key));else byKey.set(key,svg);
  }
  assert.equal(byKey.size,6);
  assert(header.includes('data-nav-icon="menu"')&&header.includes('data-nav-icon="close"'));
  assert(header.includes('data-nav-icon="account"'));
  assert(header.includes('id="accountLabel"')&&header.includes('id="mobileAccountLabel"'));
  const js=fs.readFileSync(path.join(__dirname,'../assets/app.js'),'utf8');
  assert(js.includes("$('accountLabel').textContent")&&js.includes("$('mobileAccountLabel').textContent"));
  const css=fs.readFileSync(path.join(__dirname,'../assets/studio-glass.css'),'utf8');
  assert(css.includes('.bottom-navbar .nav-icon{width:25px;height:25px}'));
  assert(css.includes('.menu-button[aria-expanded="true"] .menu-close-icon{display:block}'));
});

test('detail form adapts all ten events with event-specific identity, profile, agenda and optional second names',()=>{
  const {run}=app();
  const samples=[
    ['Pernikahan','Nama mempelai pertama','Nama orang tua mempelai pertama','Nama orang tua mempelai kedua','Akad, resepsi'],
    ['Ulang Tahun','Nama yang berulang tahun','Usia yang dirayakan','Nama orang tua / tuan rumah','tiup lilin'],
    ['Aqiqah','Nama anak','Nama ayah','Nama ibu','Tasyakuran'],
    ['Khitanan','Nama anak yang dikhitan','Nama ayah','Nama ibu','Walimatul khitan'],
    ['Wisuda','Nama wisudawan/wisudawati','Sekolah / universitas','Program studi / gelar / angkatan','Prosesi wisuda'],
    ['Syukuran','Nama keluarga / tuan rumah','Nama anggota keluarga / penyelenggara','Alasan syukuran','Doa bersama'],
    ['Perayaan','Nama penyelenggara / komunitas','Tema perayaan','Komunitas / organisasi','Pembukaan'],
    ['Peresmian','Nama usaha / instansi yang diresmikan','Nama pemilik / penanggung jawab','Bidang usaha / instansi','potong pita'],
    ['Pengajian','Nama majelis / penyelenggara','Nama penceramah / ustaz','Tema kajian','kajian'],
    ['Acara Custom','Nama penyelenggara / peserta utama','Nama penyelenggara / narahubung','Tema / tujuan acara','Agenda sesuai kebutuhan']
  ];
  for(const [event,name,meta1,meta2,schedule] of samples){
    run("data={...fresh(),event:"+JSON.stringify(event)+"}");
    const html=run("detailFormHtml()");
    for(const label of [name,meta1,meta2,schedule,'Judul undangan (opsional)','Waktu &amp; lokasi','RSVP & ucapan'])assert(html.includes(label),event+' / '+label);
    assert.equal(html.includes('name="name2"'),event==='Pernikahan',event);
    assert(html.includes('name="date"')&&html.includes('name="venue"'));
    assert(run("rowHtml('events',{},data.event)").includes('placeholder="'+run("esc(eventDetailSpec(data.event).scheduleExample)")+'"'));
  }
});
test('single-person event metadata reaches guest profile and snapshot, safely escaped and using existing schema',()=>{
  const {run}=app();
  run("data={...fresh(),event:'Wisuda',name1:'Nadia',extras:{...freshExtras(),parent1:'Universitas <Demo>',parent2:'Sarjana Teknik',bio1:'Terima kasih',story:[{title:'Lulus',date:'2027',text:'Selesai'}]}}");
  const html=run("guestModules(decodeInvite(encodeInvite(data)))");
  for(const text of ['Wisudawan/wisudawati','Universitas &lt;Demo&gt;','Sarjana Teknik','Terima kasih','Perjalanan pendidikan'])assert(html.includes(text),text);
  assert.equal((html.match(/class="profile-card"/g)||[]).length,1);
  assert(!html.includes('<Demo>'));
  assert.equal(run("decodeInvite(encodeInvite(data)).extras.parent2"),'Sarjana Teknik');
  run("data={...data,name2:'Bima',extras:{...data.extras,bio2:'Profil kedua'}}");
  assert(run("detailFormHtml()").includes('name="name2"'));
  assert(run("guestModules(data)").includes('Profil kedua'));
  assert.equal((run("guestModules(data)").match(/class="profile-card"/g)||[]).length,2);
});
test('changing an existing event requires confirmation and preserves shared details and custom message',()=>{
  const {run,context}=app();
  run("data={...fresh(),event:'Pernikahan',eventTitle:'Pernikahan A & B',name1:'A',name2:'B',date:'2028-06-12',venue:'Aula',message:'Pesan khusus',extras:{...freshExtras(),parent1:'Ayah A',events:[{title:'Agenda',date:'2028-06-12',venue:'Aula'}]}}");
  context.confirm=()=>false;
  assert.equal(run("switchEvent('Wisuda')"),false);
  assert.equal(run("data.name2"),'B');
  context.confirm=()=>true;
  assert.equal(run("switchEvent('Wisuda')"),true);
  assert.equal(run("data.event"),'Wisuda');
  assert.equal(run("data.name1"),'');
  assert.equal(run("data.name2"),'');
  assert.equal(run("data.eventTitle"),'');
  assert.equal(run("data.extras.parent1"),'');
  assert.equal(run("data.date"),'2028-06-12');
  assert.equal(run("data.venue"),'Aula');
  assert.equal(run("data.message"),'Pesan khusus');
  assert.equal(run("data.extras.events.length"),1);
  run("data={...fresh(),message:eventDetailSpec('Pernikahan').message}");
  assert.equal(run("switchEvent('Aqiqah')"),true);
  assert.equal(run("data.message"),run("eventDetailSpec('Aqiqah').message"));
});


test('gallery file picker is available for main, profiles, and album; existing URL remains',()=>{
  const {run}=app();
  run("data={...fresh(),name1:'Alya',photo:'https://example.com/old.jpg'}");
  const html=run("detailFormHtml()");
  assert.equal((html.match(/type="file"/g)||[]).length,3);
  assert(html.includes('name="photo"')&&html.includes('name="x_portrait1"')&&html.includes('name="x_portrait2"'));
  assert(html.includes('value="https://example.com/old.jpg"'));
  assert(run("rowHtml('gallery',{url:'https://example.com/album.jpg'})").includes('type="file"'));
  assert(run("rowHtml('gallery',{})").includes('name="x_gallery_url"'));
  assert.equal(run("decodeInvite(encodeInvite(data)).photo"),'https://example.com/old.jpg');
});
test('photo validation rejects non-raster formats, empty and oversized files',()=>{
  const {run}=app();
  for(const mime of ['image/svg+xml','image/heic','text/html','video/mp4'])assert.throws(()=>run("checkPhoto({type:"+JSON.stringify(mime)+",size:100})"));
  assert.throws(()=>run("checkPhoto({type:'image/jpeg',size:0})"));
  assert.throws(()=>run("checkPhoto({type:'image/jpeg',size:MEDIA_INPUT_LIMIT+1})"));
  assert.doesNotThrow(()=>run("checkPhoto({type:'image/webp',size:400})"));
});
test('upload uses UID and random filename, JPEG, progress and durable HTTPS URL (mock)',async()=>{
  const {run,context}=app();
  let filePath,metadata,progress,taskSet;
  const url='https://firebasestorage.googleapis.com/v0/b/test/o/photo?alt=media&token=abc';
  context.fakeStorage={ref(path){filePath=path;return{put(blob,meta){metadata=meta;return{on(event,update,error,finish){assert.equal(event,'state_changed');update({bytesTransferred:50,totalBytes:100});finish();}}},async getDownloadURL(){return url;}}}};
  context.progress=p=>progress=p;context.task=t=>taskSet=t;
  assert.equal(await run("uploadPhotoBlob(fakeStorage,'owner',{type:'image/jpeg',size:100},progress,task)"),url);
  assert.match(filePath,/^invitation-media\/owner\/[a-f0-9]{32}\.jpg$/);
  assert.equal(metadata.contentType,'image/jpeg');assert.equal(progress,50);assert(taskSet);
  assert.throws(()=>run("uploadPhotoBlob(fakeStorage,'owner',{type:'image/svg+xml',size:100},progress,task)"));
  assert.throws(()=>run("uploadPhotoBlob(fakeStorage,'owner',{type:'image/jpeg',size:MEDIA_OUTPUT_LIMIT+1},progress,task)"));
});
test('photo storage access rules default deny and prevent cross-account writes',()=>{
  const rules=fs.readFileSync(path.join(__dirname,'../storage.rules'),'utf8');
  assert(rules.includes('request.auth.uid == uid'));
  assert(rules.includes('allow list: if false'));
  assert(rules.includes("request.resource.contentType == 'image/jpeg'"));
  assert(rules.includes('request.resource.size <= 700 * 1024'));
  assert(rules.includes('allow update: if false'));
});
