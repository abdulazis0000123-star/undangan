'use strict';

const EVENTS = [['💍','Pernikahan'],['🎂','Ulang Tahun'],['👶','Aqiqah'],['✂️','Khitanan'],['🎓','Wisuda'],['🏡','Syukuran'],['🎉','Perayaan'],['🏢','Peresmian'],['🕌','Pengajian'],['✨','Acara Custom']];
const THEMES = [
  ['floral','Floral Romance','❦'],['minimal','Simple Minimal','✧'],['rustic','Rustic Garden','❧'],['dark','Royal Night','✦'],
  ['greenish','Garden Blessing','✿'],['blue','Blue Serenity','❋'],['lav','Lavender Love','✿'],['terracotta','Terracotta','❁']
];
const FIREBASE_CONFIG = {apiKey:"AIzaSyBkl-6IyFPto7ZEgVAF0rCHZ_h03KWdSsA",authDomain:"undangan-f6eea.firebaseapp.com",projectId:"undangan-f6eea",appId:"1:53377017532:web:417e81f4b290c4c17592b9"};
const STORAGE_KEY = 'janjikita_invites';
const FIELDS = {eventTitle:120,name1:100,name2:100,date:10,time:100,venue:180,address:500,message:1000,phone:30,map:1000,photo:1000,music:1000};
const $ = id => document.getElementById(id);
const esc = value => String(value ?? '').replace(/[&<>"']/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[ch]);
const textValue = (v, n) => typeof v === 'string' ? v.slice(0,n) : '';
const themeFor = name => THEMES.find(t => t[0] === name) || THEMES[0];
const fresh = () => ({event:'Pernikahan',theme:'floral',eventTitle:'',name1:'',name2:'',date:'',time:'',venue:'',address:'',message:'Dengan penuh kebahagiaan, kami mengundang Bapak/Ibu/Saudara/i untuk hadir di acara kami.',phone:'',map:'',photo:'',music:''});
let data = fresh(), editing = null, stage = 1, fbAuth = null, fbDb = null, currentUser = null, authMode = 'login', authBusy = false, saving = false, dashboardVersion = 0, toastTimer;
let activeView = 'home';

function cleanData(raw) {
  const result = fresh();
  if (!raw || typeof raw !== 'object') return result;
  result.event = EVENTS.some(e => e[1] === raw.event) ? raw.event : 'Acara Custom';
  result.theme = themeFor(raw.theme)[0];
  for (const [key, max] of Object.entries(FIELDS)) {
    if (typeof raw[key] === 'string') result[key] = textValue(raw[key],max);
  }
  if (!validDate(result.date)) result.date = '';
  return result;
}
function validDate(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(value+'T00:00:00Z');
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0,10) === value;
}
function dateText(date) {
  return validDate(date) ? new Intl.DateTimeFormat('id-ID',{weekday:'long',day:'numeric',month:'long',year:'numeric',timeZone:'UTC'}).format(new Date(date+'T12:00:00Z')) : 'Tanggal acara belum ditentukan';
}
function safeUrl(value) {
  if (!value || typeof value !== 'string') return '';
  try {
    const url = new URL(value);
    return /^(https?):$/.test(url.protocol) && !url.username && !url.password ? url.href : '';
  } catch { return ''; }
}
function phoneNumber(value) {
  let digits = String(value||'').replace(/\D/g,'');
  if (digits.startsWith('00')) digits = digits.slice(2);
  else if (digits.startsWith('0')) digits = '62'+digits.slice(1);
  return /^[1-9]\d{7,14}$/.test(digits) ? digits : '';
}
function titleFor(d) {
  return d.eventTitle.trim() || [d.name1.trim(),d.name2.trim()].filter(Boolean).join(' & ') || d.event;
}
function toast(message) {
  const el = $('toast');
  clearTimeout(toastTimer);
  el.textContent = message;
  el.hidden = false;
  toastTimer = setTimeout(() => {el.hidden=true;},4400);
}
function closeMenu() {
  $('mobileMenu').hidden = true;
  $('menuBtn').setAttribute('aria-expanded','false');
  $('menuBtn').setAttribute('aria-label','Buka menu');
}
function view(name, scroll=true) {
  activeView = name;
  for (const id of ['home','builder','dashboard']) $(id).hidden = id !== name;
  closeMenu();
  if (scroll) window.scrollTo({top:0,behavior:'instant'});
}
function themeArt(t) {
  return '<div class="theme-art theme-'+t[0]+'"><span class="ornament" aria-hidden="true">'+t[2]+'</span><small>YOU ARE INVITED</small><strong>A &amp; R</strong><small>12 · 06 · 2027</small></div>';
}
function eventCards(selected='') {
  return EVENTS.map(([emoji,name]) => '<button type="button" class="event-card'+(selected===name?' selected':'')+'" data-event="'+esc(name)+'" aria-pressed="'+(selected===name)+'"><span aria-hidden="true">'+emoji+'</span><strong>'+esc(name)+'</strong></button>').join('');
}
function renderHome() {
  $('eventGrid').innerHTML = eventCards();
  $('themeGrid').innerHTML = THEMES.map(t => '<article class="theme-card">'+themeArt(t)+'<div class="theme-card-info"><h3>'+esc(t[1])+'</h3><button type="button" class="button outline" data-theme="'+t[0]+'">Gunakan tema →</button></div></article>').join('');
  $('eventGrid').addEventListener('click',e => {const button=e.target.closest('[data-event]');if(button)startNew({event:button.dataset.event});});
  $('themeGrid').addEventListener('click',e => {const button=e.target.closest('[data-theme]');if(button)startNew({theme:button.dataset.theme},2);});
}
function startNew(overrides={},step=1) {
  data = {...fresh(),...overrides};
  editing = null;
  openBuilder(step);
}
function openBuilder(step=1) {
  $('builderTitle').textContent = editing ? 'Edit undangan' : 'Buat undanganmu';
  $('builderSubtitle').textContent = editing ? 'Perbarui detail undangan yang sudah tersimpan.' : 'Sesuaikan undanganmu hingga siap dibagikan.';
  $('preview').hidden = false;
  $('previewToggle').setAttribute('aria-pressed','true');
  $('previewToggle').textContent='Sembunyikan';
  view('builder');
  renderStage(step);
}
function setStage(n) {
  renderStage(n);
  if(window.innerWidth<=820) $('stage').scrollIntoView({block:'start',behavior:'smooth'});
}
function stageActions(back,nextLabel) {
  return '<div class="editor-actions">'+(back?'<button type="button" class="button outline" data-back="'+back+'">← Kembali</button>':'<span></span>')+'<div><button type="button" class="text-button" data-preview>Lihat pratinjau</button><button type="submit" class="button primary">'+nextLabel+' →</button></div></div>';
}
function field(key,label,opts={}) {
  const value = esc(data[key]);
  const required = opts.required?' required':'';
  const common = 'name="'+key+'" maxlength="'+FIELDS[key]+'" '+required+' placeholder="'+esc(opts.placeholder||'')+'"';
  const input=opts.textarea?'<textarea '+common+' rows="3">'+value+'</textarea>':'<input '+(opts.type ? 'type="'+opts.type+'"' : 'type="text"')+' '+common+' value="'+value+'" '+(opts.extra||'')+'>';
  return '<label class="field'+(opts.wide?' wide':'')+'">'+esc(label)+input+(opts.help?'<small>'+esc(opts.help)+'</small>':'')+'</label>';
}
function formData(form) {
  for(const [key,value] of new FormData(form)) if(Object.hasOwn(FIELDS,key)) data[key]=textValue(value,FIELDS[key]);
}
function renderStage(n) {
  stage = n;
  $('stepTrack').innerHTML = ['Acara','Desain','Detail','Bagikan'].map((label,i) => '<span class="step-chip '+(i+1===n?'active':i+1<n?'complete':'')+'" '+(i+1===n?'aria-current="step"':'')+'><b>'+(i+1<n?'✓':i+1)+'</b>'+label+'</span>').join('');
  const section = $('stage');
  if(n===1) {
    section.innerHTML = '<form id="editorForm"><h2>Pilih jenis acara</h2><p>Mulai dengan acara yang ingin kamu rayakan.</p><div class="event-grid editor-events">'+eventCards(data.event)+'</div><div style="margin-top:18px">'+field('eventTitle','Judul acara (opsional)',{placeholder:'Contoh: Pernikahan Alya & Rizky'})+'</div>'+stageActions(0,'Pilih desain')+'</form>';
  } else if(n===2) {
    section.innerHTML = '<form id="editorForm"><h2>Pilih desain undangan</h2><p>Pilih tema yang sesuai. Kamu bisa menggantinya kapan saja.</p><div class="editor-themes">'+THEMES.map(t=>'<button type="button" class="pick-card'+(data.theme===t[0]?' selected':'')+'" data-theme="'+t[0]+'" aria-pressed="'+(data.theme===t[0])+'">'+themeArt(t)+'<strong>'+esc(t[1])+'</strong></button>').join('')+'</div>'+stageActions(1,'Isi detail')+'</form>';
  } else if(n===3) {
    section.innerHTML='<form id="editorForm"><h2>Lengkapi detail acara</h2><p>Pratinjau diperbarui saat kamu mengisi informasi di bawah ini.</p><div class="form-grid">'+
      field('name1',data.event==='Pernikahan'?'Nama mempelai pertama':'Nama penyelenggara',{required:true,placeholder:'Nama lengkap'})+
      field('name2',data.event==='Pernikahan'?'Nama mempelai kedua (opsional)':'Nama kedua (opsional)',{placeholder:'Nama lengkap'})+
      field('date','Tanggal acara',{type:'date',required:true})+field('time','Waktu acara (opsional)',{placeholder:'09.00 WIB – selesai'})+
      field('venue','Nama tempat',{required:true,wide:true,placeholder:'Nama gedung atau tempat acara'})+field('address','Alamat acara (opsional)',{wide:true,textarea:true,placeholder:'Alamat lengkap'})+
      field('message','Kalimat undangan',{wide:true,textarea:true})+field('phone','Nomor WhatsApp RSVP (opsional)',{type:'tel',placeholder:'0812… atau 62812…',help:'Tamu dapat menghubungimu melalui WhatsApp.'})+
      field('map','Tautan lokasi (opsional)',{type:'url',placeholder:'https://maps.google.com/…'})+field('photo','URL foto (opsional)',{wide:true,type:'url',placeholder:'https://…',help:'Gunakan tautan foto publik yang dapat dibuka tamu.'})+
      field('music','URL musik (opsional)',{wide:true,type:'url',placeholder:'https://…',help:'Gunakan tautan langsung ke file audio yang kamu punya izin untuk bagikan.'})+
      '</div><p id="formFeedback" class="feedback" role="status"></p>'+stageActions(2,'Lanjut bagikan')+'</form>';
  } else {
    section.innerHTML='<h2>Undangan siap dibagikan</h2><p>Periksa detailnya, simpan undangan, lalu kirim tautan ke tamu.</p><div class="save-summary"><h3>'+esc(titleFor(data))+'</h3><p>'+esc(data.event)+' · '+esc(dateText(data.date))+'</p></div>'+
      '<button type="button" class="button primary full" id="saveBtn">'+(editing?'Simpan perubahan':currentUser&&fbDb?'Simpan ke akun':'Simpan di perangkat')+'</button>'+
      '<p class="hint" id="saveHint">'+esc(editing&&editing.source==='local'?'Perubahan akan disimpan di perangkat ini.':editing&&editing.source==='cloud'||currentUser&&fbDb?'Undangan disimpan di akun setelah penyimpanan berhasil.':'Simpan lokal pada browser ini. Masuk untuk menggunakan penyimpanan online.')+'</p>'+
      '<div class="share-panel"><h3>Bagikan undangan</h3><label class="field">Nama penerima (opsional)<input id="recipient" maxlength="180" placeholder="Contoh: Bapak/Ibu Andi"></label><label class="field">Tautan undangan<input id="shareUrl" readonly aria-label="Tautan undangan" type="url"></label><div class="share-buttons"><button type="button" class="button primary" id="copyBtn">Salin tautan</button><a class="button outline" id="whatsappShare" target="_blank" rel="noopener noreferrer">WhatsApp ↗</a><a class="button outline" id="guestPreview" target="_blank" rel="noopener noreferrer">Buka undangan ↗</a></div><p class="hint">Tautan menyertakan isi undangan. Jangan memasukkan data sensitif. Link yang sudah dibagikan tidak berubah saat kamu mengedit undangan.</p></div>'+
      '<div class="editor-actions"><button type="button" class="button outline" data-back="3">← Edit detail</button><button type="button" class="button outline" data-go="dashboard">Undangan saya</button></div>';
  }
  if(n<4) {
    const form = $('editorForm');
    form.addEventListener('input',()=>{formData(form);updatePreview();});
    form.addEventListener('submit',e=>{
      e.preventDefault();
      formData(form);
      if(n===3&&!validateEditor(form))return;
      setStage(n+1);
    });
    for (const button of section.querySelectorAll('[data-event]')) button.addEventListener('click',()=>{
      data.event=button.dataset.event;
      section.querySelectorAll('[data-event]').forEach(b=>{const on=b===button;b.classList.toggle('selected',on);b.setAttribute('aria-pressed',String(on));});
      updatePreview();
    });
    for (const button of section.querySelectorAll('[data-theme]')) button.addEventListener('click',()=>{
      data.theme=button.dataset.theme;
      section.querySelectorAll('[data-theme]').forEach(b=>{const on=b===button;b.classList.toggle('selected',on);b.setAttribute('aria-pressed',String(on));});
      updatePreview();
    });
  } else {
    $('saveBtn').addEventListener('click',saveInvite);
    $('recipient').addEventListener('input',updateShare);
    $('copyBtn').addEventListener('click',copyLink);
    $('shareUrl').addEventListener('click',e=>e.target.select());
    updateShare();
  }
  section.querySelectorAll('[data-back]').forEach(button=>button.addEventListener('click',()=>setStage(Number(button.dataset.back))));
  section.querySelector('[data-preview]')?.addEventListener('click',()=>{
    $('preview').hidden=false;$('previewToggle').textContent='Sembunyikan';$('previewToggle').setAttribute('aria-pressed','true');$('previewPanel').scrollIntoView({block:'start',behavior:'smooth'});
  });
  updatePreview();
}
function validateEditor(form) {
  $('formFeedback').textContent='';
  for(const key of ['name1','venue']) {
    if(!data[key].trim()){form.elements[key].focus();$('formFeedback').textContent='Lengkapi nama dan tempat acara.';return false;}
  }
  if(!validDate(data.date)){form.elements.date.focus();$('formFeedback').textContent='Masukkan tanggal acara yang valid.';return false;}
  for(const key of ['map','photo','music']) {
    if(data[key].trim()&&!safeUrl(data[key].trim())){form.elements[key].focus();$('formFeedback').textContent='Gunakan tautan HTTP atau HTTPS yang valid.';return false;}
  }
  if(data.phone.trim()&&!phoneNumber(data.phone)){form.elements.phone.focus();$('formFeedback').textContent='Masukkan nomor WhatsApp yang valid, misalnya 0812… atau +62812….';return false;}
  for(const key of Object.keys(FIELDS))data[key]=data[key].trim();
  return true;
}
function namesHtml(d,placeholder=false,heading='h2') {
  const name1 = d.name1 || (placeholder?'Nama pertama':d.eventTitle||d.event);
  return '<'+heading+'>'+esc(name1)+'</'+heading+'>'+
    (d.name2?'<span class="amp">&amp;</span><'+heading+'>'+esc(d.name2)+'</'+heading+'>':placeholder&&d.event==='Pernikahan'?'<span class="amp">&amp;</span><'+heading+'>Nama kedua</'+heading+'>':'');
}
function invitationHtml(d,placeholder=false) {
  const t=themeFor(d.theme), photo=safeUrl(d.photo);
  const kicker=d.eventTitle || (d.event==='Pernikahan'?'The Wedding Of':d.event);
  return '<article class="invitation-card theme-'+t[0]+'"><div class="ornament" aria-hidden="true">'+t[2]+'</div><p class="invite-kicker">'+esc(kicker)+'</p>'+namesHtml(d,placeholder)+
    '<p class="invite-message">'+esc(d.message)+'</p>'+(photo?'<img class="invite-photo" src="'+esc(photo)+'" alt="Foto acara" loading="lazy">':'')+
    '<p class="invite-date">'+esc(dateText(d.date))+'</p>'+(d.time?'<p class="invite-meta">'+esc(d.time)+'</p>':'')+
    '<div class="countdown" data-countdown="'+esc(d.date)+'" aria-label="Hitung mundur menuju hari acara"></div>'+
    '<p class="invite-meta"><strong>'+esc(d.venue||(placeholder?'Nama tempat':''))+'</strong>'+(d.address?'<br>'+esc(d.address):'')+'</p></article>';
}
function updatePreview() {
  $('preview').innerHTML=invitationHtml(data,true);
  updateCountdowns();
}
function updateCountdowns() {
  for(const el of document.querySelectorAll('[data-countdown]')) {
    const value=el.dataset.countdown;
    if(!validDate(value)){el.hidden=true;continue;}
    el.hidden=false;
    // Hitung menuju awal hari acara dalam zona waktu perangkat.
    const diff=new Date(value+'T00:00:00').getTime()-Date.now();
    if(diff<=0){el.innerHTML='<p>Hari acara telah tiba.</p>';continue;}
    const seconds=Math.floor(diff/1000);
    const parts=[[Math.floor(seconds/86400),'Hari'],[Math.floor(seconds/3600)%24,'Jam'],[Math.floor(seconds/60)%60,'Menit'],[seconds%60,'Detik']];
    el.innerHTML=parts.map(([v,label])=>'<span><strong>'+String(v).padStart(2,'0')+'</strong>'+label+'</span>').join('');
  }
}
function encodeInvite(d) {
  const bytes=new TextEncoder().encode(JSON.stringify(cleanData(d)));
  let binary='';
  for(const b of bytes)binary+=String.fromCharCode(b);
  return btoa(binary).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
}
function decodeInvite(q) {
  if(typeof q!=='string'||q.length>40000||!/^[A-Za-z0-9_-]+$/.test(q))throw new Error('invalid invitation');
  const b=q.replace(/-/g,'+').replace(/_/g,'/');
  const raw=atob(b+'='.repeat((4-b.length%4)%4));
  const parsed=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(Uint8Array.from(raw,c=>c.charCodeAt(0))));
  if(!parsed||typeof parsed!=='object'||Array.isArray(parsed)||(!textValue(parsed.name1,100).trim()&&!textValue(parsed.eventTitle,120).trim()))throw new Error('invalid invitation');
  return cleanData(parsed);
}
function makeShareUrl(d,recipient='') {
  const url=new URL(location.pathname,location.origin);
  url.searchParams.set('undangan',encodeInvite(d));
  if(recipient.trim())url.searchParams.set('to',recipient.slice(0,180).trim());
  return url.href;
}
function updateShare() {
  const recipient=$('recipient').value;
  const link=makeShareUrl(data,recipient);
  $('shareUrl').value=link;
  $('guestPreview').href=link;
  $('whatsappShare').href='https://wa.me/?text='+encodeURIComponent('Halo'+(recipient.trim()?' '+recipient.trim():'')+', kami mengundang Anda ke '+titleFor(data)+'.\nSilakan buka undangan: '+link);
}
async function copyLink() {
  const input=$('shareUrl');
  try{
    if(navigator.clipboard&&window.isSecureContext)await navigator.clipboard.writeText(input.value);
    else {input.select();if(!document.execCommand('copy'))throw new Error('copy');}
    toast('Tautan berhasil disalin.');
  }catch{input.focus();input.select();toast('Salin tautan yang sudah dipilih secara manual.');}
}
function localInvites() {
  try{
    const list=JSON.parse(localStorage.getItem(STORAGE_KEY)||'[]');
    return Array.isArray(list)?list.filter(d=>d&&typeof d==='object'&&d.id!=null):[];
  }catch{return [];}
}
function saveLocal(list) { localStorage.setItem(STORAGE_KEY,JSON.stringify(list)); }
function randomId(){return globalThis.crypto?.randomUUID?.()||String(Date.now())+'-'+Math.random().toString(36).slice(2);}
function userInvites() {return fbDb.collection('users').doc(currentUser.uid).collection('invites');}
async function saveInvite() {
  if(saving)return;
  const button=$('saveBtn');
  const sourceData=data, sourceEditing=editing, sourceUser=currentUser;
  const isCurrent=()=>data===sourceData&&activeView==='builder';
  saving=true;button.disabled=true;button.textContent='Menyimpan…';
  try{
    const payload=cleanData(data);
    const target=sourceEditing?.source || (sourceUser&&fbDb?'cloud':'local');
    if(target==='cloud'){
      if(!sourceUser||!fbDb||(sourceEditing&&sourceUser.uid!==sourceEditing.uid))throw new Error('Silakan masuk ke akun pemilik undangan.');
      const ref=sourceEditing?userInvites().doc(sourceEditing.id):userInvites().doc();
      const timestamp=window.firebase.firestore.FieldValue.serverTimestamp();
      await ref.set({...payload,updatedAt:timestamp,...(!sourceEditing?{createdAt:timestamp}:{})},{merge:true});
      if(isCurrent())editing={source:'cloud',id:ref.id,uid:sourceUser.uid};
      toast('Undangan tersimpan di akun.');
    }else{
      const list=localInvites();
      const id=sourceEditing?.id||randomId();
      const index=list.findIndex(item=>String(item.id)===String(id));
      const record={...payload,id,updatedAt:Date.now()};
      if(index>=0)list[index]={...list[index],...record};
      else list.unshift(record);
      saveLocal(list);
      if(isCurrent())editing={source:'local',id};
      toast('Undangan tersimpan di perangkat.');
    }
    if(isCurrent()){
      if($('saveHint'))$('saveHint').textContent='Perubahan sudah disimpan. Kamu bisa mengedit atau membagikannya kembali.';
      $('builderTitle').textContent='Edit undangan';
    }
    if(activeView==='dashboard')renderSaved();
  }catch(e){console.warn('Simpan undangan gagal',e);toast('Gagal menyimpan undangan. Periksa akun, koneksi, dan penyimpanan browser.');}
  finally{saving=false;if(button.isConnected){button.disabled=false;button.textContent=editing?'Simpan perubahan':currentUser&&fbDb?'Simpan ke akun':'Simpan di perangkat';}}
}
async function showDashboard() {view('dashboard');await renderSaved();}
async function renderSaved() {
  const version=++dashboardVersion;
  const userAtStart=currentUser;
  let list=localInvites().map(item=>({data:cleanData(item),id:item.id,source:'local'}));
  $('accountStatus').textContent=currentUser&&fbDb?'Akun + lokal':'Lokal';
  $('dashboardStatus').textContent=currentUser&&fbDb?'Memuat undangan online…':'';
  if(currentUser&&fbDb){
    try{
      const snap=await userInvites().orderBy('createdAt','desc').get();
      if(version!==dashboardVersion||userAtStart!==currentUser)return;
      list=list.concat(snap.docs.map(doc=>({data:cleanData(doc.data()),id:doc.id,source:'cloud',uid:userAtStart.uid})));
      $('dashboardStatus').textContent='';
    }catch(e){if(version!==dashboardVersion)return;$('dashboardStatus').textContent='Undangan online tidak dapat dimuat. Undangan lokal tetap tersedia.';}
  }
  if(version!==dashboardVersion)return;
  $('inviteTotal').textContent=String(list.length);
  $('savedList').innerHTML='';
  if(!list.length){$('savedList').innerHTML='<div class="empty"><h3>Belum ada undangan</h3><p>Mulai buat undangan pertamamu.</p><button class="button primary" data-go="new" type="button">+ Buat undangan</button></div>';return;}
  for(const record of list){
    const t=themeFor(record.data.theme);
    const card=document.createElement('article');
    card.className='saved-card';
    card.innerHTML='<div class="saved-thumb theme-'+t[0]+'" aria-hidden="true">'+t[2]+'</div><div class="saved-main"><h3>'+esc(titleFor(record.data))+'</h3><p>'+esc(dateText(record.data.date))+' · '+(record.source==='cloud'?'Akun online':'Perangkat ini')+'</p></div><div class="saved-actions"><button class="button outline" type="button" data-edit>Edit</button><button class="button outline" type="button" data-open>Lihat ↗</button><button class="button outline danger" type="button" data-delete>Hapus</button></div>';
    card.querySelector('[data-edit]').addEventListener('click',()=>{data={...record.data};editing={source:record.source,id:record.id,uid:record.uid};openBuilder(3);});
    card.querySelector('[data-open]').addEventListener('click',()=>{window.open(makeShareUrl(record.data),'_blank','noopener,noreferrer');});
    card.querySelector('[data-delete]').addEventListener('click',async()=>{
      if(!confirm('Hapus undangan "'+titleFor(record.data)+'" dari '+(record.source==='cloud'?'akun':'perangkat ini')+'?'))return;
      try{
        if(record.source==='cloud'){
          if(!currentUser||currentUser.uid!==record.uid)throw new Error('Tidak terhubung');
          await userInvites().doc(record.id).delete();
        }else saveLocal(localInvites().filter(x=>String(x.id)!==String(record.id)));
        toast('Undangan dihapus.');await renderSaved();
      }catch{toast('Undangan tidak dapat dihapus. Coba lagi.');}
    });
    $('savedList').append(card);
  }
}
function authError(code) {
  return ({'auth/email-already-in-use':'Email sudah terdaftar.','auth/invalid-email':'Format email tidak valid.','auth/weak-password':'Kata sandi terlalu lemah.','auth/user-not-found':'Email atau kata sandi salah.','auth/wrong-password':'Email atau kata sandi salah.','auth/invalid-credential':'Email atau kata sandi salah.','auth/too-many-requests':'Terlalu banyak percobaan. Coba lagi nanti.','auth/network-request-failed':'Koneksi bermasalah. Coba lagi.'})[code]||'Akun tidak dapat diproses. Periksa konfigurasi Firebase.';
}
function initFirebase() {
  if(!window.firebase){$('accountBtn').title='Firebase tidak tersedia';return;}
  try{
    window.firebase.initializeApp(FIREBASE_CONFIG);
    fbAuth=window.firebase.auth();fbDb=window.firebase.firestore();
    fbAuth.onAuthStateChanged(user=>{
      currentUser=user;
      $('accountBtn').textContent=user?'Akun':'Masuk';
      $('mobileAccount').textContent=user?'Akun saya':'Masuk / Daftar';
      if($('accountModal').open)renderAuth();
      if(activeView==='dashboard')renderSaved();
      if(activeView==='builder'&&stage===4&&!editing&&!saving) {
        $('saveBtn').textContent=user&&fbDb?'Simpan ke akun':'Simpan di perangkat';
        $('saveHint').textContent=user&&fbDb?'Undangan akan disimpan ke akun.':'Undangan akan disimpan di browser ini.';
      }
    });
  }catch(e){console.warn('Firebase tidak dapat dimuat',e);}
}
function renderAuth() {
  $('authTitle').textContent=currentUser?'Akun saya':authMode==='login'?'Masuk':'Buat akun';
  $('authDesc').textContent=currentUser?'Masuk sebagai '+(currentUser.email||'pengguna'):'Simpan undangan secara online dan akses dari perangkat lain.';
  $('authFields').hidden=!!currentUser;
  $('authEmail').disabled=!!currentUser;
  $('authPassword').disabled=!!currentUser;
  $('authSubmit').hidden=!!currentUser;
  $('authSubmit').textContent=authMode==='login'?'Masuk':'Daftar';
  $('authToggle').hidden=!!currentUser;
  $('authLogout').hidden=!currentUser;
  $('authToggle').textContent=authMode==='login'?'Buat akun baru':'Sudah punya akun? Masuk';
  $('authPassword').autocomplete=authMode==='login'?'current-password':'new-password';
  $('authState').textContent=fbAuth?'':'Firebase tidak dapat diakses. Penyimpanan lokal tetap dapat digunakan.';
  $('authSubmit').disabled=!fbAuth||authBusy;
}
function openAccount(){closeMenu();authMode='login';renderAuth();$('accountModal').showModal();}
async function submitAuth(e) {
  e.preventDefault();if(authBusy||!fbAuth||currentUser)return;
  authBusy=true;$('authSubmit').disabled=true;$('authState').textContent='Memproses…';
  try{
    const email=$('authEmail').value.trim(),password=$('authPassword').value;
    if(authMode==='register')await fbAuth.createUserWithEmailAndPassword(email,password);
    else await fbAuth.signInWithEmailAndPassword(email,password);
    $('authPassword').value='';$('accountModal').close();toast('Akun berhasil terhubung.');
  }catch(e){$('authState').textContent=authError(e.code);}
  finally{authBusy=false;$('authSubmit').disabled=!fbAuth;}
}
async function logoutAccount() {
  try{await fbAuth.signOut();$('accountModal').close();toast('Berhasil keluar.');}catch{toast('Tidak dapat keluar dari akun.');}
}
function calendarEscape(s) {return String(s||'').replace(/\\/g,'\\\\').replace(/\r\n|\r|\n/g,'\\n').replace(/,/g,'\\,').replace(/;/g,'\\;');}
function addCalendar(d) {
  if(!validDate(d.date))return;
  const next=new Date(d.date+'T00:00:00Z');next.setUTCDate(next.getUTCDate()+1);
  const eventDate=d.date.replace(/-/g,''), endDate=next.toISOString().slice(0,10).replace(/-/g,'');
  const stamp=new Date().toISOString().replace(/[-:]/g,'').replace(/\.\d{3}Z$/,'Z');
  const lines=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//JanjiKita//Undangan//ID','BEGIN:VEVENT','UID:'+randomId()+'@janjikita','DTSTAMP:'+stamp,'DTSTART;VALUE=DATE:'+eventDate,'DTEND;VALUE=DATE:'+endDate,'SUMMARY:'+calendarEscape(titleFor(d)),'LOCATION:'+calendarEscape([d.venue,d.address].filter(Boolean).join(', ')),'DESCRIPTION:'+calendarEscape([d.time,d.message].filter(Boolean).join('\n')),'END:VEVENT','END:VCALENDAR'];
  // Fold content lines to at most 75 UTF-8 octets, per iCalendar.
  const fold=line=>{let output='',count=0;for(const ch of line){const size=new TextEncoder().encode(ch).length;if(count+size>75){output+='\r\n ';count=1;}output+=ch;count+=size;}return output;};
  const url=URL.createObjectURL(new Blob([lines.map(fold).join('\r\n')+'\r\n'],{type:'text/calendar;charset=utf-8'}));
  const a=document.createElement('a');a.href=url;a.download='acara-janjikita.ics';a.click();setTimeout(()=>URL.revokeObjectURL(url),5000);
}
function guestMode() {
  activeView='guest';$('header').hidden=true;$('main').hidden=true;$('footer').hidden=true;$('guest').hidden=false;document.querySelector('.skip').hidden=true;
}
function showGuest(d,recipient) {
  guestMode();const t=themeFor(d.theme),guest=$('guest'),map=safeUrl(d.map),phone=phoneNumber(d.phone),audio=safeUrl(d.music);
  document.title=titleFor(d)+' — JanjiKita';
  guest.className='guest theme-'+t[0];
  const who=textValue(recipient,180).trim();
  guest.innerHTML='<section class="guest-cover" id="guestCover"><div class="ornament" aria-hidden="true">'+t[2]+'</div><p class="invite-kicker">'+esc(d.eventTitle||d.event)+'</p>'+namesHtml(d,false,'h1')+
    '<p class="invite-date">'+esc(dateText(d.date))+'</p><div class="guest-to">Kepada Yth.<strong>'+esc(who||'Bapak/Ibu/Saudara/i')+'</strong></div><button type="button" id="openInviteBtn" class="guest-button">Buka undangan ↓</button></section>'+
    '<section class="guest-body" id="guestBody" hidden>'+invitationHtml(d)+
    '<div class="guest-actions">'+(map?'<a class="guest-button" href="'+esc(map)+'" target="_blank" rel="noopener noreferrer">Lihat lokasi ↗</a>':'')+
    (validDate(d.date)?'<button type="button" class="guest-button" id="calendarBtn">Simpan tanggal</button>':'')+
    (phone?'<a class="guest-button" href="https://wa.me/'+phone+'?text='+encodeURIComponent('Halo, saya'+(who?' '+who:'')+' ingin mengonfirmasi kehadiran di acara '+titleFor(d))+ '" target="_blank" rel="noopener noreferrer">Konfirmasi WhatsApp ↗</a>':'')+'</div>'+
    (audio?'<div class="music-controls"><button class="guest-button" type="button" id="musicBtn">Putar musik ♫</button><audio id="guestAudio" src="'+esc(audio)+'" preload="none" loop></audio><span id="musicStatus" role="status"></span></div>':'')+
    '<p class="guest-credit">Dibuat dengan JanjiKita.</p></section>';
  $('openInviteBtn').addEventListener('click',()=>{
    $('guestCover').hidden=true;$('guestBody').hidden=false;window.scrollTo({top:0,behavior:'instant'});
    if(audio)$('guestAudio').play().catch(()=>{});
  });
  $('calendarBtn')?.addEventListener('click',()=>addCalendar(d));
  if(audio){
    const player=$('guestAudio'),button=$('musicBtn');
    button.addEventListener('click',()=>{if(player.paused)player.play().catch(()=>{$('musicStatus').textContent='Musik tidak dapat diputar.';});else player.pause();});
    player.addEventListener('play',()=>{button.textContent='Jeda musik';$('musicStatus').textContent='';});
    player.addEventListener('pause',()=>{button.textContent='Putar musik ♫';});
    player.addEventListener('error',()=>{$('musicStatus').textContent='Sumber musik tidak tersedia.';});
  }
  updateCountdowns();
}
function init() {
  const query=new URLSearchParams(location.search);
  if(query.has('undangan')){
    try{showGuest(decodeInvite(query.get('undangan')),query.get('to'));}
    catch{guestMode();$('guest').className='guest theme-minimal';$('guest').innerHTML='<div class="guest-error"><h1>Undangan tidak dapat dibuka</h1><p>Tautan mungkin tidak lengkap atau sudah rusak. Minta pengirim membagikan tautannya kembali.</p><a class="guest-button" href="'+esc(location.pathname)+'">Ke JanjiKita</a></div>';}
  }else{
    renderHome();initFirebase();
    document.addEventListener('click',e=>{
      const btn=e.target.closest('[data-go]');
      if(btn){e.preventDefault();if(btn.dataset.go==='home')view('home');if(btn.dataset.go==='dashboard')showDashboard();if(btn.dataset.go==='new')startNew();}
      const link=e.target.closest('[data-section]');
      if(link){e.preventDefault();view('home',false);$(link.dataset.section).scrollIntoView({behavior:'smooth'});}
    });
    $('menuBtn').addEventListener('click',()=>{if(!$('mobileMenu').hidden){closeMenu();return;}$('mobileMenu').hidden=false;$('menuBtn').setAttribute('aria-expanded','true');$('menuBtn').setAttribute('aria-label','Tutup menu');});
    $('leaveBuilder').addEventListener('click',()=>editing?showDashboard():view('home'));
    $('previewToggle').addEventListener('click',()=>{$('preview').hidden=!$('preview').hidden;$('previewToggle').textContent=$('preview').hidden?'Tampilkan':'Sembunyikan';$('previewToggle').setAttribute('aria-pressed',String(!$('preview').hidden));});
    $('accountBtn').addEventListener('click',openAccount);
    $('mobileAccount').addEventListener('click',openAccount);
    $('closeAccount').addEventListener('click',()=>$('accountModal').close());
    $('authToggle').addEventListener('click',()=>{authMode=authMode==='login'?'register':'login';renderAuth();});
    $('authLogout').addEventListener('click',logoutAccount);
    $('authForm').addEventListener('submit',submitAuth);
  }
  setInterval(updateCountdowns,1000);
}
init();

