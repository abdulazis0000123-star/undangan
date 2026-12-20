/* JanjiKita Studio — optional invitation modules and private guest management. */
const EXTRA_LIMITS={events:5,gallery:8,story:5,gifts:3};
const EXTRA_SCHEMA={
  events:{title:80,date:10,time:5,venue:180,address:300,map:800},
  gallery:{url:800,caption:100},
  story:{date:60,title:100,text:350},
  gifts:{bank:60,holder:100,number:70}
};
const GUEST_STATUSES=['belum','terkirim','hadir','tidak-hadir','ragu'];
const STATUS_NAMES={'belum':'Belum dikirim','terkirim':'Terkirim','hadir':'Hadir','tidak-hadir':'Tidak hadir','ragu':'Masih ragu'};
function freshExtras(){return {parent1:'',parent2:'',bio1:'',bio2:'',portrait1:'',portrait2:'',timezone:'WIB',startTime:'',events:[],gallery:[],story:[],gifts:[],giftEnabled:false,rsvpEnabled:true};}
function cleanExtras(raw){
  const r=freshExtras(),x=raw&&typeof raw==='object'?raw:{};
  for(const [key,max] of Object.entries({parent1:180,parent2:180,bio1:300,bio2:300,portrait1:800,portrait2:800,startTime:5}))r[key]=textValue(x[key],max).trim();
  for(const key of ['portrait1','portrait2'])r[key]=safeUrl(r[key]);
  r.timezone=['WIB','WITA','WIT'].includes(x.timezone)?x.timezone:'WIB';
  if(!validTime(r.startTime))r.startTime='';
  r.giftEnabled=x.giftEnabled===true;
  r.rsvpEnabled=x.rsvpEnabled!==false;
  for(const [key,schema] of Object.entries(EXTRA_SCHEMA)){
    if(!Array.isArray(x[key]))continue;
    r[key]=x[key].slice(0,EXTRA_LIMITS[key]).filter(a=>a&&typeof a==='object').map(a=>{
      const row={};for(const [k,max] of Object.entries(schema))row[k]=textValue(a[k],max).trim();
      if(key==='events'){if(!validDate(row.date))row.date='';if(!validTime(row.time))row.time='';row.map=safeUrl(row.map);}
      if(key==='gallery')row.url=safeUrl(row.url);
      return row;
    }).filter(row=>Object.values(row).some(Boolean));
  }
  return r;
}
function validTime(s){return /^([01]\d|2[0-3]):[0-5]\d$/.test(s);}
function validPublicId(s){return typeof s==='string'&&/^[A-Za-z0-9_-]{12,80}$/.test(s);}
function cleanGuests(raw){
  const seen=new Set();
  return (Array.isArray(raw)?raw:[]).slice(0,300).filter(g=>g&&validPublicId(g.id)&&typeof g.name==='string'&&g.name.trim()&&!seen.has(g.id)&&(seen.add(g.id),true)).map(g=>({id:g.id,name:textValue(g.name,100).trim(),status:GUEST_STATUSES.includes(g.status)?g.status:'belum'}));
}
function publicData(d){
  const clean=cleanData(d);delete clean.guests;delete clean.publishedId;delete clean.publishedActive;
  if(!clean.extras.giftEnabled)clean.extras.gifts=[];
  const defaults=freshExtras();
  for(const key of Object.keys(defaults)){
    if(Array.isArray(defaults[key])?!clean.extras[key].length:clean.extras[key]===defaults[key])delete clean.extras[key];
  }
  if(!Object.keys(clean.extras).length)delete clean.extras;
  return clean;
}
function extraField(key,label,value='',opts={}){
  if(['portrait1','portrait2','gallery_url'].includes(key))return photoUploadField('x_'+key,label,value,opts.max||800);
  const attrs='name="x_'+key+'" maxlength="'+(opts.max||300)+'" '+(opts.required?'required ':'')+'placeholder="'+esc(opts.placeholder||'')+'"';
  return '<label class="field">'+esc(label)+(opts.area?'<textarea '+attrs+' rows="2">'+esc(value)+'</textarea>':'<input type="'+(opts.type||'text')+'" '+attrs+' value="'+esc(value)+'">')+'</label>';
}
const ROW_LABELS={
  events:{title:'Nama agenda',date:'Tanggal',time:'Jam mulai',venue:'Tempat',address:'Alamat',map:'URL Google Maps'},
  gallery:{url:'Foto',caption:'Keterangan foto'},
  story:{date:'Waktu / tahun',title:'Judul momen',text:'Cerita singkat'},
  gifts:{bank:'Bank / e-wallet',holder:'Nama pemilik',number:'Nomor rekening / nomor e-wallet'}
};
function rowHtml(type,row={},event='Acara Custom'){
  return '<div class="module-row" data-module-row="'+type+'"><div class="module-row-head"><strong>'+({events:'Detail acara',gallery:'Foto',story:'Momen',gifts:'Rekening'})[type]+'</strong><button class="text-button remove-row" type="button" data-remove-row aria-label="Hapus item">Hapus</button></div><div class="form-grid">'+Object.entries(EXTRA_SCHEMA[type]).map(([key,max])=>extraField(type+'_'+key,type==='events'&&key==='title'?'Nama agenda':ROW_LABELS[type][key],row[key]||'',{max,placeholder:type==='events'&&key==='title'?eventDetailSpec(event).scheduleExample:'',type:key==='date'&&type==='events'?'date':key==='time'?'time':['map','url'].includes(key)?'url':'text',area:key==='text'||key==='address'})).join('')+'</div></div>';
}
function moduleList(type,rows,event='Acara Custom'){return '<div data-module-list="'+type+'">'+rows.map(r=>rowHtml(type,r,event)).join('')+'</div><button type="button" class="button outline module-add" data-add-row="'+type+'">+ '+({events:'Tambah acara',gallery:'Tambah foto',story:'Tambah momen',gifts:'Tambah rekening'})[type]+'</button><small class="hint">Maksimal '+EXTRA_LIMITS[type]+' item.</small>';}
function module(title,description,body,open=false){return '<details class="studio-module" '+(open?'open':'')+'><summary><span><strong>'+title+'</strong><small>'+description+'</small></span><span aria-hidden="true">+</span></summary><div class="module-content">'+body+'</div></details>';}
function eventProfileEditor(d){
  const x=cleanExtras(d.extras),spec=eventDetailSpec(d.event),second=hasSecondProfile(d);
  const profileFields=extraField('portrait1',spec.portrait,x.portrait1,{type:'url',max:800})+extraField('parent1',spec.meta1,x.parent1,{max:180,placeholder:d.event==='Ulang Tahun'?'Contoh: 7 tahun':''})+extraField('parent2',second&&d.event!=='Pernikahan'?'Keluarga / keterangan profil kedua':spec.meta2,x.parent2,{max:180})+extraField('bio1',spec.bio,x.bio1,{area:true})+(second?extraField('portrait2',d.event==='Pernikahan'?'Foto mempelai kedua':'Foto profil tambahan',x.portrait2,{type:'url',max:800})+extraField('bio2',d.event==='Pernikahan'?'Perkenalan mempelai kedua':'Perkenalan tambahan',x.bio2,{area:true}):'');
  return '<div class="detail-context-profile">'+module(spec.profile,'Informasi khusus '+esc(d.event)+' (opsional)','<div class="form-grid">'+profileFields+'</div>',true)+'</div>';
}
function extraEditor(d){
  const x=cleanExtras(d.extras),spec=eventDetailSpec(d.event);
  return '<div class="studio-modules"><h3>Perlengkapan undangan</h3><p class="hint">Pilih bagian yang diperlukan. Bagian kosong tidak tampil untuk tamu.</p>'+
  module('Jadwal & hitung mundur',spec.schedule,'<div class="form-grid">'+extraField('startTime','Jam mulai acara utama',x.startTime,{type:'time',max:5})+'<label class="field">Zona waktu<select name="x_timezone">'+['WIB','WITA','WIT'].map(z=>'<option '+(z===x.timezone?'selected':'')+'>'+z+'</option>').join('')+'</select></label></div>'+moduleList('events',x.events,d.event),true)+
  module('Galeri foto','Album foto dari galeri perangkat atau URL',moduleList('gallery',x.gallery),x.gallery.length>0)+
  module(spec.story,'Timeline momen berkesan',moduleList('story',x.story),x.story.length>0)+
  module('Amplop digital','Rekening atau e-wallet, tanpa pemrosesan pembayaran','<label class="studio-check"><input type="checkbox" name="x_giftEnabled" '+(x.giftEnabled?'checked':'')+'> Tampilkan informasi amplop digital kepada tamu</label><p class="hint">Nomor rekening yang ditampilkan menjadi informasi publik. Pastikan pemiliknya mengizinkan.</p>'+moduleList('gifts',x.gifts),x.giftEnabled||x.gifts.length>0)+
  module('RSVP & ucapan','Konfirmasi kehadiran dan pesan untuk penyelenggara','<label class="studio-check"><input type="checkbox" name="x_rsvpEnabled" '+(x.rsvpEnabled?'checked':'')+'> Aktifkan form RSVP &amp; ucapan</label><p class="hint">Terbitkan undangan online untuk menerima respons di dashboard. Tautan biasa menggunakan WhatsApp apabila nomor tersedia.</p>')+'</div>';
}
function readExtras(form){
  const x=freshExtras(),fd=new FormData(form);
  for(const key of ['parent1','parent2','bio1','bio2','portrait1','portrait2','timezone','startTime'])x[key]=String(fd.get('x_'+key)||'');
  x.giftEnabled=fd.has('x_giftEnabled');x.rsvpEnabled=fd.has('x_rsvpEnabled');
  for(const [type,schema] of Object.entries(EXTRA_SCHEMA)){
    x[type]=Array.from(form.querySelectorAll('[data-module-row="'+type+'"]')).map(row=>Object.fromEntries(Object.keys(schema).map(k=>[k,row.querySelector('[name="x_'+type+'_'+k+'"]').value])));
  }
  return x;
}
function wireExtraEditor(form){
  form.addEventListener('click',e=>{
    const add=e.target.closest('[data-add-row]'),remove=e.target.closest('[data-remove-row]');
    if(add){
      const type=add.dataset.addRow,list=form.querySelector('[data-module-list="'+type+'"]');
      if(list.children.length>=EXTRA_LIMITS[type]){toast('Batas item tercapai.');return;}
      list.insertAdjacentHTML('beforeend',rowHtml(type,{},data.event));list.lastElementChild.querySelector('input,textarea')?.focus();
    }
    if(remove){remove.closest('[data-module-row]').remove();add?.focus();}
    if(add||remove){formData(form);updatePreview();}
  });
}
function validateExtras(form){
  const x=readExtras(form);
  const fail=(message,el)=>{$('formFeedback').textContent=message;if(el){for(let node=el.parentElement;node;node=node.parentElement)if(node.tagName==='DETAILS')node.open=true;el.focus();}return false;};
  for(const el of form.querySelectorAll('.studio-module input[type=url]'))if(el.value.trim()&&!safeUrl(el.value.trim()))return fail('Gunakan URL foto atau lokasi HTTP/HTTPS yang valid.',el);
  for(const [type,schema] of Object.entries(EXTRA_SCHEMA))for(const row of form.querySelectorAll('[data-module-row="'+type+'"]')){
    const values=Object.fromEntries(Object.keys(schema).map(k=>[k,row.querySelector('[name="x_'+type+'_'+k+'"]').value.trim()]));
    if(!Object.values(values).some(Boolean))continue;
    const required=type==='events'?['title','date','venue']:type==='gallery'?['url']:type==='story'?['title','text']:x.giftEnabled?['bank','holder','number']:[];
    for(const k of required)if(!values[k])return fail('Lengkapi '+ROW_LABELS[type][k].toLowerCase()+' pada item ini.',row.querySelector('[name="x_'+type+'_'+k+'"]'));
  }
  data.extras=cleanExtras(x);return true;
}
function eventMoment(date,time,zone){
  if(!validDate(date))return NaN;
  const offset={WIB:'+07:00',WITA:'+08:00',WIT:'+09:00'}[zone]||'+07:00';
  return Date.parse(date+'T'+(validTime(time)?time:'00:00')+':00'+offset);
}
function countdownMoments(d){
  const x=cleanExtras(d.extras),events=[eventMoment(d.date,x.startTime,x.timezone),...x.events.map(e=>eventMoment(e.date,e.time,x.timezone))].filter(Number.isFinite).sort((a,b)=>a-b);
  return events;
}
function countdownMoment(d,now=Date.now()){const moments=countdownMoments(d);return moments.find(t=>t>=now)??moments.at(-1)??NaN;
}
function moduleHeading(label){return '<div class="module-heading"><span aria-hidden="true">◇</span><h3>'+esc(label)+'</h3></div>';}
function guestModules(d){
  const x=cleanExtras(d.extras);
  let out='';
  if([x.portrait1,x.portrait2,x.parent1,x.parent2,x.bio1,x.bio2].some(Boolean)){
    const spec=eventDetailSpec(d.event),second=hasSecondProfile(d);
    const profileCard=i=>'<div class="profile-card">'+(x['portrait'+i]?'<img src="'+esc(x['portrait'+i])+'" alt="Foto '+esc(d['name'+i]||'profil')+'" loading="lazy" referrerpolicy="no-referrer">':'')+(d['name'+i]?'<h4>'+esc(d['name'+i])+'</h4>':'')+(x['parent'+i]?'<p class="profile-parent">'+esc(x['parent'+i])+'</p>':'')+(!second&&i===1&&x.parent2?'<p class="profile-parent">'+esc(x.parent2)+'</p>':'')+(x['bio'+i]?'<p>'+esc(x['bio'+i])+'</p>':'')+'</div>';
    out+='<section class="invite-module">'+moduleHeading(spec.guestProfile)+'<div class="profile-grid">'+[1,...(second?[2]:[])].filter(i=>d['name'+i]||x['portrait'+i]||x['parent'+i]||x['bio'+i]||(!second&&i===1&&x.parent2)).map(profileCard).join('')+'</div></section>';
  }
  if(x.events.some(e=>e.title&&e.date&&e.venue))out+='<section class="invite-module">'+moduleHeading('Rangkaian acara')+'<div class="schedule-list">'+x.events.filter(e=>e.title&&e.date&&e.venue).map(e=>'<article class="schedule-card"><h4>'+esc(e.title)+'</h4><p>'+esc(dateText(e.date))+'</p>'+(e.time?'<p>'+esc(e.time+' '+x.timezone)+'</p>':'')+'<p><strong>'+esc(e.venue)+'</strong><br>'+esc(e.address)+'</p>'+(e.map?'<a class="guest-button" href="'+esc(e.map)+'" target="_blank" rel="noopener noreferrer">Lihat lokasi ↗</a>':'')+'</article>').join('')+'</div></section>';
  if(x.gallery.some(g=>g.url))out+='<section class="invite-module">'+moduleHeading('Galeri momen')+'<div class="photo-grid">'+x.gallery.filter(g=>g.url).map((g,i)=>'<figure><a href="'+esc(g.url)+'" target="_blank" rel="noopener noreferrer"><img src="'+esc(g.url)+'" alt="'+esc(g.caption||('Foto '+(i+1)))+'" loading="lazy" referrerpolicy="no-referrer"></a>'+(g.caption?'<figcaption>'+esc(g.caption)+'</figcaption>':'')+'</figure>').join('')+'</div></section>';
  if(x.story.some(s=>s.title&&s.text))out+='<section class="invite-module">'+moduleHeading(eventDetailSpec(d.event).guestStory)+'<ol class="story-timeline">'+x.story.filter(s=>s.title&&s.text).map(s=>'<li><small>'+esc(s.date)+'</small><h4>'+esc(s.title)+'</h4><p>'+esc(s.text)+'</p></li>').join('')+'</ol></section>';
  if(x.giftEnabled&&x.gifts.some(g=>g.number&&g.holder&&g.bank))out+='<section class="invite-module">'+moduleHeading('Amplop digital')+'<p>Doa dan kehadiran Anda adalah hadiah yang sangat berarti.</p><div class="gift-list">'+x.gifts.filter(g=>g.number&&g.holder&&g.bank).map(g=>'<article class="gift-card"><small>'+esc(g.bank)+'</small><strong>'+esc(g.number)+'</strong><p>a.n. '+esc(g.holder)+'</p><button class="guest-button" type="button" data-copy-gift="'+esc(g.number)+'">Salin nomor</button></article>').join('')+'</div></section>';
  return out;
}
function rsvpHtml(d,recipient,publicId){
  if(!cleanExtras(d.extras).rsvpEnabled)return '';
  const online=validPublicId(publicId),phone=phoneNumber(d.phone);
  if(!online&&!phone)return '<section class="invite-module">'+moduleHeading('RSVP & ucapan')+'<p>Konfirmasi kehadiran belum tersedia. Silakan hubungi penyelenggara.</p></section>';
  return '<section class="invite-module rsvp-module">'+moduleHeading('RSVP & ucapan')+'<p>Mohon konfirmasi kehadiran dan sampaikan pesan Anda.</p><form id="rsvpForm"><label class="field">Nama<input name="name" maxlength="100" required value="'+esc(textValue(recipient,100))+'"></label><label class="field">Kehadiran<select name="status" required><option value="hadir">Hadir</option><option value="tidak-hadir">Tidak hadir</option><option value="ragu">Masih ragu</option></select></label><label class="field">Jumlah tamu yang hadir<input name="partySize" type="number" min="1" max="10" value="1" required></label><label class="field">Ucapan & doa (opsional)<textarea name="message" maxlength="500" rows="3"></textarea></label><button class="guest-button" type="submit">'+(online?'Kirim konfirmasi':'Kirim melalui WhatsApp ↗')+'</button><p id="rsvpStatus" role="status"></p></form><small>'+ (online?'Respons hanya dapat dibaca oleh pemilik undangan.':'Pesan belum dikirim sampai Anda mengirimkannya di WhatsApp.')+'</small></section>';
}
function wireGuestExtras(d,publicId,guestId){
  document.querySelectorAll('#guest [data-copy-gift]').forEach(b=>b.addEventListener('click',async()=>{try{await navigator.clipboard.writeText(b.dataset.copyGift);b.textContent='Nomor disalin ✓';}catch{b.textContent='Salin nomor secara manual';}}));
  const form=$('rsvpForm');if(!form)return;
  form.elements.status.addEventListener('change',()=>{const on=form.elements.status.value==='hadir';form.elements.partySize.disabled=!on;});
  form.addEventListener('submit',async e=>{
    e.preventDefault();const status=$('rsvpStatus'),f=new FormData(form),button=form.querySelector('button');
    const response={name:textValue(f.get('name'),100).trim(),status:f.get('status'),partySize:f.get('status')==='hadir'?Number(f.get('partySize')):0,message:textValue(f.get('message'),500).trim(),guestId:validPublicId(guestId)?guestId:''};
    if(!response.name||!['hadir','tidak-hadir','ragu'].includes(response.status)||!Number.isInteger(response.partySize)||response.partySize<0||response.partySize>10||(response.status==='hadir'&&response.partySize<1)){status.textContent='Periksa kembali nama dan jumlah tamu.';return;}
    if(!validPublicId(publicId)){window.open('https://wa.me/'+phoneNumber(d.phone)+'?text='+encodeURIComponent('RSVP: '+titleFor(d)+'\nNama: '+response.name+'\nKehadiran: '+STATUS_NAMES[response.status]+'\nJumlah: '+response.partySize+'\nUcapan: '+response.message),'_blank','noopener,noreferrer');status.textContent='Lanjutkan pengiriman di WhatsApp.';return;}
    button.disabled=true;status.textContent='Mengirim…';
    try{await fbDb.collection('publishedInvites').doc(publicId).collection('responses').add({...response,createdAt:window.firebase.firestore.FieldValue.serverTimestamp()});status.textContent='Terima kasih. Konfirmasi Anda telah diterima.';button.textContent='Terkirim ✓';}
    catch{status.textContent='Konfirmasi belum tersimpan. Coba lagi ketika koneksi tersedia.';button.disabled=false;}
  });
}
/* Share links, explicit publication, RSVP inbox and print-ready QR codes. */
function onlineShareUrl(id,recipient='',guestId=''){
  const url=new URL(location.pathname,location.origin);url.searchParams.set('invite',id);
  if(recipient.trim())url.searchParams.set('to',recipient.trim().slice(0,180));
  if(validPublicId(guestId))url.searchParams.set('gid',guestId);
  return url.href;
}
function sharingLink(d,recipient='',guestId=''){
  return validPublicId(d.publishedId)&&d.publishedActive===true?onlineShareUrl(d.publishedId,recipient,guestId):makeShareUrl(d,recipient);
}
function publishPanel(){
  return '<section class="studio-panel"><h3>Publikasi online</h3><p class="hint" id="publicationHint">'+(data.publishedActive?'Tautan online tersedia. Terbitkan ulang untuk memperbarui isi publik.':'Tautan pendek yang bisa diperbarui, serta kotak masuk RSVP.')+'</p><div class="studio-buttons"><button type="button" class="button primary" id="publishInvite">'+(data.publishedActive?'Perbarui publikasi':'Terbitkan online')+'</button>'+(data.publishedActive?'<button type="button" class="button outline danger" id="unpublishInvite">Nonaktifkan</button>':'')+'</div><p class="hint">Publikasi dapat dibuka siapa saja yang memiliki tautannya. Daftar tamu dan respons tidak disertakan.</p><p role="status" class="feedback" id="publicationStatus"></p></section>';
}
let publicationBusy=false;
async function publishOnline(){
  const feedback=$('publicationStatus');
  if(publicationBusy||saving)return;
  if(!currentUser||!fbDb){feedback.textContent='Masuk ke akun terlebih dahulu untuk menerbitkan online.';return;}
  if(editing?.source==='cloud'&&editing.uid!==currentUser.uid){feedback.textContent='Masuk sebagai pemilik undangan.';return;}
  if(!data.name1.trim()||!data.venue.trim()||!validDate(data.date)){feedback.textContent='Lengkapi nama, tanggal dan lokasi sebelum menerbitkan.';return;}
  if(!confirm('Terbitkan isi undangan untuk siapa saja yang memiliki tautannya? Informasi amplop digital akan tampil jika diaktifkan.'))return;
  const snapshot=data,user=currentUser,old=editing,button=$('publishInvite');
  publicationBusy=true;button.disabled=true;feedback.textContent='Menerbitkan…';
  try{
    const ref=old?.source==='cloud'?userInvites().doc(old.id):userInvites().doc();
    const pub=validPublicId(snapshot.publishedId)&&old?.source==='cloud'?fbDb.collection('publishedInvites').doc(snapshot.publishedId):fbDb.collection('publishedInvites').doc();
    const ts=window.firebase.firestore.FieldValue.serverTimestamp(),payload=cleanData(snapshot),batch=fbDb.batch();
    payload.publishedId=pub.id;payload.publishedActive=true;
    batch.set(ref,{...payload,updatedAt:ts,...(old?.source==='cloud'?{}:{createdAt:ts})},{merge:true});
    batch.set(pub,{ownerUid:user.uid,inviteId:ref.id,content:publicData(snapshot),active:true,rsvpEnabled:cleanExtras(snapshot.extras).rsvpEnabled,updatedAt:ts});
    await batch.commit();
    if(data===snapshot&&currentUser===user&&activeView==='builder'){
      data.publishedId=pub.id;data.publishedActive=true;editing={source:'cloud',uid:user.uid,id:ref.id};
      if(stage===4){renderStage(4);$('publicationStatus').textContent='Undangan sudah terbit. Tautan online siap dibagikan.';}
    }
    toast('Undangan berhasil diterbitkan online.');
  }catch(e){console.warn('Publikasi gagal',e);if(feedback.isConnected)feedback.textContent='Publikasi gagal. Pastikan koneksi, akun, dan aturan Firebase terbaru sudah aktif.';}
  finally{publicationBusy=false;if(button.isConnected)button.disabled=false;}
}
async function unpublishOnline(){
  if(publicationBusy||saving||!data.publishedId||!currentUser||editing?.source!=='cloud'||currentUser.uid!==editing.uid)return;
  if(!confirm('Nonaktifkan tautan online? Undangan snapshot yang pernah dibagikan tetap dapat dibuka.'))return;
  const old=data,id=old.publishedId,feedback=$('publicationStatus'),button=$('unpublishInvite');
  publicationBusy=true;button.disabled=true;
  try{
    const batch=fbDb.batch(),ts=window.firebase.firestore.FieldValue.serverTimestamp();
    batch.update(fbDb.collection('publishedInvites').doc(id),{active:false,updatedAt:ts});
    // Retain publication id for reopening and retaining historical RSVP; mark private state inactive.
    batch.update(userInvites().doc(editing.id),{publishedActive:false,updatedAt:ts});
    await batch.commit();
    if(data===old&&activeView==='builder'){data.publishedActive=false;if(stage===4){renderStage(4);$('publicationStatus').textContent='Publikasi dinonaktifkan. Tautan sekarang menggunakan snapshot.';}}
  }catch{feedback.textContent='Publikasi tidak dapat dinonaktifkan.';}
  finally{publicationBusy=false;if(button.isConnected)button.disabled=false;}
}
async function loadPublicInvite(id,recipient,guestId){
  guestMode();$('guest').className='guest theme-minimal';$('guest').innerHTML='<div class="guest-error"><h1>Memuat undangan…</h1></div>';
  try{
    if(!validPublicId(id)||!window.firebase)throw new Error('invalid public invitation');
    if(!window.firebase.apps.length)window.firebase.initializeApp(FIREBASE_CONFIG);
    fbDb=window.firebase.firestore();
    const snap=await fbDb.collection('publishedInvites').doc(id).get({source:'server'});
    if(!snap.exists||snap.data().active!==true)throw new Error('inactive');
    const doc=snap.data(),d=cleanData(doc.content);
    d.extras.rsvpEnabled=doc.rsvpEnabled===true;
    showGuest(d,recipient,id,guestId);
  }catch{$('guest').innerHTML='<div class="guest-error"><h1>Undangan tidak tersedia</h1><p>Tautan belum aktif, telah dinonaktifkan, atau koneksi tidak tersedia. Hubungi pengirim untuk mendapatkan tautan terbaru.</p><a class="guest-button" href="'+esc(location.pathname)+'">Ke JanjiKita</a></div>';}
}
function guestPanel(){
  return '<section class="studio-panel"><h3>Daftar tamu</h3><p class="hint">Kelola maksimal 300 tamu secara privat. Salin tautan bernama atau kirim melalui WhatsApp. Simpan perubahan agar daftar tidak hilang.</p><form id="addGuestForm" class="studio-inline"><label class="field">Nama penerima<input name="guestName" required maxlength="100" placeholder="Contoh: Ibu Sari"></label><button class="button primary" type="submit">+ Tambah</button></form><div class="guest-stats" id="guestStats"></div><div id="guestList" class="studio-guest-list"></div><div class="studio-buttons"><button class="button outline" id="exportGuests" type="button">Unduh CSV tamu</button></div></section>'+
  '<section class="studio-panel"><h3>Respons RSVP &amp; ucapan</h3><p class="hint">Hanya pemilik akun dapat membaca respons. Nama dan status diisi oleh tamu; verifikasi sendiri jika perlu.</p><button type="button" class="button outline" id="fetchResponses">Muat respons terbaru</button><p id="responseStatus" role="status" class="hint"></p><div id="responseList" class="studio-guest-list"></div><button class="button outline" type="button" id="exportResponses" hidden>Unduh CSV respons</button></section>';
}
async function copyText(value){try{await navigator.clipboard.writeText(value);toast('Berhasil disalin.');}catch{const el=document.createElement('textarea');el.value=value;document.body.append(el);el.select();let ok=false;try{ok=document.execCommand('copy');}catch{}el.remove();toast(ok?'Berhasil disalin.':'Tidak dapat menyalin. Gunakan tautan pada bagian Bagikan.');}}
function drawGuestList(){
  const list=$('guestList'),guests=cleanGuests(data.guests);if(!list)return;
  $('guestStats').innerHTML='<span><strong>'+guests.length+'</strong> Terdaftar</span><span><strong>'+guests.filter(g=>g.status==='hadir').length+'</strong> Hadir</span><span><strong>'+guests.filter(g=>['belum','terkirim','ragu'].includes(g.status)).length+'</strong> Belum pasti</span>';
  list.innerHTML=guests.length?guests.map(g=>'<article class="guest-list-row" data-gid="'+esc(g.id)+'"><strong>'+esc(g.name)+'</strong><label class="field">Status<select data-status>'+GUEST_STATUSES.map(s=>'<option value="'+s+'" '+(s===g.status?'selected':'')+'>'+STATUS_NAMES[s]+'</option>').join('')+'</select></label><div class="studio-buttons"><button type="button" class="button outline" data-copy>Salin link</button><a class="button outline" data-send href="https://wa.me/?text='+encodeURIComponent('Halo '+g.name+', kami mengundang Anda ke '+titleFor(data)+'.\n'+sharingLink(data,g.name,g.id))+'" target="_blank" rel="noopener noreferrer">WhatsApp ↗</a><button class="text-button" type="button" data-remove>Hapus</button></div></article>').join(''):'<p class="hint">Belum ada tamu. Tambahkan nama penerima.</p>';
  for(const row of list.querySelectorAll('[data-gid]')){
    const g=guests.find(x=>x.id===row.dataset.gid);
    row.querySelector('[data-copy]').onclick=()=>{const link=sharingLink(data,g.name,g.id);if(link)copyText(link);else toast('Terbitkan online untuk tautan yang panjang.');};
    if(!sharingLink(data,g.name,g.id)){row.querySelector('[data-send]').removeAttribute('href');row.querySelector('[data-send]').setAttribute('aria-disabled','true');}
    row.querySelector('[data-status]').onchange=e=>{data.guests=guests.map(x=>x.id===g.id?{...x,status:e.target.value}:x);drawGuestList();};
    row.querySelector('[data-remove]').onclick=()=>{if(confirm('Hapus '+g.name+' dari daftar tamu?')){data.guests=guests.filter(x=>x.id!==g.id);drawGuestList();}};
  }
}
function csvCell(v){let s=String(v??'');if(/^[\s\uFEFF]*[=+@\-\t\r\n]/.test(s))s="'"+s;return '"'+s.replace(/"/g,'""')+'"';}
function exportCsv(filename,headers,rows){
  const content='\uFEFF'+[headers,...rows].map(row=>row.map(csvCell).join(',')).join('\r\n');
  const url=URL.createObjectURL(new Blob([content],{type:'text/csv;charset=utf-8'})),a=document.createElement('a');a.href=url;a.download=filename;a.click();setTimeout(()=>URL.revokeObjectURL(url),5000);
}
async function fetchResponses(){
  const msg=$('responseStatus'),list=$('responseList'),button=$('fetchResponses'),current=data;
  if(!validPublicId(data.publishedId)||editing?.source!=='cloud'||!currentUser||currentUser.uid!==editing.uid){msg.textContent='Terbitkan undangan melalui akun pemilik untuk menerima respons online.';return;}
  button.disabled=true;msg.textContent='Memuat respons…';
  try{
    const snap=await fbDb.collection('publishedInvites').doc(data.publishedId).collection('responses').orderBy('createdAt','desc').limit(500).get({source:'server'});
    if(!msg.isConnected||data!==current)return;
    const responses=snap.docs.map(doc=>({id:doc.id,...doc.data()}));
    msg.textContent=responses.length+' respons terbaru · '+responses.filter(r=>r.status==='hadir').reduce((n,r)=>n+(Number.isInteger(r.partySize)?r.partySize:0),0)+' total orang dari respons hadir (dapat termasuk duplikat).';
    list.innerHTML=responses.length?responses.map((r,i)=>'<article class="guest-list-row"><strong>'+esc(r.name)+' · '+esc(STATUS_NAMES[r.status]||'Tidak diketahui')+'</strong><small>'+esc(String(r.partySize||0))+' orang'+(r.createdAt?.toDate?' · '+esc(r.createdAt.toDate().toLocaleString('id-ID')):'')+'</small>'+(r.message?'<p>'+esc(r.message)+'</p>':'')+(data.guests.some(g=>g.id===r.guestId)?'<button class="button outline" data-apply-response="'+i+'" type="button">Terapkan status ke daftar tamu</button>':'')+'<button class="text-button" type="button" data-delete-response="'+i+'">Hapus respons</button></article>').join(''):'<p class="hint">Belum ada respons.</p>';
    list.querySelectorAll('[data-apply-response]').forEach(b=>b.onclick=()=>{const r=responses[Number(b.dataset.applyResponse)];if(!['hadir','tidak-hadir','ragu'].includes(r.status))return;data.guests=data.guests.map(g=>g.id===r.guestId?{...g,status:r.status}:g);drawGuestList();toast('Status diterapkan. Simpan perubahan daftar tamu.');});
    list.querySelectorAll('[data-delete-response]').forEach(b=>b.onclick=async()=>{if(!confirm('Hapus respons ini?'))return;try{await fbDb.collection('publishedInvites').doc(current.publishedId).collection('responses').doc(responses[Number(b.dataset.deleteResponse)].id).delete();fetchResponses();}catch{toast('Respons gagal dihapus.');}});
    $('exportResponses').hidden=!responses.length;$('exportResponses').onclick=()=>exportCsv('respons-rsvp.csv',['Nama','Status','Jumlah','Ucapan','Waktu'],responses.map(r=>[r.name,STATUS_NAMES[r.status],r.partySize,r.message,r.createdAt?.toDate?.().toISOString()||'']));
  }catch(e){msg.textContent='Respons tidak dapat dimuat. Periksa koneksi dan aturan Firebase.';}
  finally{button.disabled=false;}
}
function qrPanel(){return '<section class="studio-panel"><h3>QR Code undangan</h3><p class="hint">QR dibuat di perangkatmu tanpa mengirim tautan ke layanan lain.</p><div class="qr-layout"><canvas id="inviteQr" aria-label="QR Code undangan" role="img" hidden></canvas><div><p id="qrStatus" class="hint" role="status"></p><button class="button outline" id="downloadQr" type="button" disabled>Unduh QR PNG</button></div></div></section>';}
let qrTimer;
function scheduleQR(link){clearTimeout(qrTimer);if($('inviteQr')){$('inviteQr').hidden=true;$('downloadQr').disabled=true;$('qrStatus').textContent='Menyiapkan QR…';}qrTimer=setTimeout(()=>renderQR(link),180);}
function renderQR(link){
  const canvas=$('inviteQr'),status=$('qrStatus'),button=$('downloadQr');if(!canvas)return;
  canvas.hidden=true;button.disabled=true;
  if(!link||link.length>2900){status.textContent='Tautan terlalu panjang untuk QR. Gunakan publikasi online agar tautannya lebih singkat.';return;}
  try{
    const matrix=window.JanjiQR(link),size=matrix.length,scale=Math.max(4,Math.floor(960/(size+8)));
    canvas.width=canvas.height=(size+8)*scale;
    const c=canvas.getContext('2d');c.fillStyle='#fff';c.fillRect(0,0,canvas.width,canvas.height);c.fillStyle='#111';
    for(let r=0;r<size;r++)for(let col=0;col<size;col++)if(matrix[r][col])c.fillRect((col+4)*scale,(r+4)*scale,scale,scale);
    canvas.hidden=false;button.disabled=false;status.textContent='Pindai QR untuk membuka tautan di atas. Nama penerima mengikuti kolom Bagikan.';
  }catch(e){status.textContent='QR tidak dapat dibuat untuk tautan ini. Coba gunakan tautan online yang lebih pendek.';}
}
function wireShareFeatures(){
  $('publishInvite').onclick=publishOnline;
  $('unpublishInvite')?.addEventListener('click',unpublishOnline);
  $('addGuestForm').onsubmit=e=>{e.preventDefault();const input=e.target.elements.guestName,name=input.value.trim();if(!name)return;if(data.guests.length>=300){toast('Batas 300 tamu tercapai.');return;}data.guests.push({id:randomId(),name,status:'belum'});input.value='';drawGuestList();};
  $('exportGuests').onclick=()=>exportCsv('daftar-tamu.csv',['Nama','Status','Tautan'],data.guests.map(g=>[g.name,STATUS_NAMES[g.status],sharingLink(data,g.name,g.id)]));
  $('fetchResponses').onclick=fetchResponses;
  $('downloadQr').onclick=()=>{const a=document.createElement('a');a.href=$('inviteQr').toDataURL('image/png');a.download='qr-janjikita.png';a.click();};
  drawGuestList();
}

async function deletePublishedInvite(record){
  if(!currentUser||currentUser.uid!==record.uid)throw new Error('Akun pemilik diperlukan');
  const db=fbDb,publicRef=db.collection('publishedInvites').doc(record.data.publishedId),privateRef=userInvites().doc(record.id),ts=()=>window.firebase.firestore.FieldValue.serverTimestamp();
  // First disable writes and public reads; then delete the response subcollection in batches.
  const batch=db.batch();batch.update(publicRef,{active:false,updatedAt:ts()});batch.update(privateRef,{publishedActive:false,updatedAt:ts()});await batch.commit();
  for(let i=0;i<100;i++){
    const page=await publicRef.collection('responses').limit(400).get({source:'server'});
    if(page.empty){const finalBatch=db.batch();finalBatch.delete(publicRef);finalBatch.delete(privateRef);await finalBatch.commit();return;}
    const erase=db.batch();for(const doc of page.docs)erase.delete(doc.ref);await erase.commit();
  }
  throw new Error('Masih ada respons; ulangi penghapusan.');
}

