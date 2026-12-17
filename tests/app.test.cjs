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
  const source = fs.readFileSync(path.join(__dirname,'../assets/app.js'),'utf8');
  // Test browser-independent helpers without starting the actual UI.
  vm.runInContext(source.replace(/\ninit\(\);\s*$/,'\n'),context);
  return { run:src=>vm.runInContext(src,context), context, store, elements };
}

test('theme and event defaults, old dates, and allowed fields',()=>{
  const {run}=app();
  assert.equal(run("THEMES.length"),12);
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

test('all 12 original styles are renderable in gallery, editor, guest and detail',()=>{
  const {run}=app();
  const ids=JSON.parse(run("JSON.stringify(THEMES.map(t=>t[0]))"));
  assert.equal(new Set(ids).size,12);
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
