'use strict';

// Original, reusable vector artwork — each category is recognizable at small sizes.
const EVENTS = [['wedding','Pernikahan'],['birthday','Ulang Tahun'],['aqiqah','Aqiqah'],['khitanan','Khitanan'],['graduation','Wisuda'],['thanksgiving','Syukuran'],['celebration','Perayaan'],['opening','Peresmian'],['pengajian','Pengajian'],['custom','Acara Custom']];
const EVENT_ICONS = Object.freeze({
  wedding:'<circle class="icon-tint" cx="12.5" cy="20" r="7.2"/><circle cx="12.5" cy="20" r="7.2"/><circle cx="23.5" cy="20" r="7.2"/><path class="icon-tint" d="m12.5 12.8-4.2-4.1 2.1-2.6h4.2l2.1 2.6Z"/><path d="m12.5 12.8-4.2-4.1 2.1-2.6h4.2l2.1 2.6Z M9 8.7h7 M26.5 5v6 M23.5 8h6"/>',
  birthday:'<path class="icon-tint" d="M7 20a3 3 0 0 1 3-3h16a3 3 0 0 1 3 3v10H7Z"/><path d="M7 20a3 3 0 0 1 3-3h16a3 3 0 0 1 3 3v10H7Z M5 30h26 M7 22c2.8 0 2.8 3 5.5 3s2.8-3 5.5-3 2.8 3 5.5 3 2.8-3 5.5-3 M12 17v-5 M18 17V9 M24 17v-5 M12 8c-2 2-2 3 0 4 2-1 2-2 0-4 M18 4c-2.5 2.8-2.2 4 0 5 2.2-1 2.5-2.2 0-5 M24 8c-2 2-2 3 0 4 2-1 2-2 0-4"/>',
  aqiqah:'<path class="icon-tint" d="M5 16h26v4a12 12 0 0 1-12 12h-2A12 12 0 0 1 5 20Z"/><path d="M5 16h26v4a12 12 0 0 1-12 12h-2A12 12 0 0 1 5 20Z M5 16V7a11 11 0 0 1 13 9 M9 32h18 M9 22h18 M18 16l-5-6"/><path d="M25 4v6 M22 7h6 M31 11v4 M29 13h4"/>',
  khitanan:'<path class="icon-tint" d="M10 14V9l8-4 8 4v5Z M9 15h18v4a9 9 0 0 1-18 0Z"/><path d="M10 14V9l8-4 8 4v5 M9 15h18v4a9 9 0 0 1-18 0Z M7 32c.4-4.2 4.5-6 11-6s10.6 1.8 11 6 M16 21c1.1 1.3 2.9 1.3 4 0 M31 7v6 M28 10h6"/><circle cx="14.5" cy="17.7" r=".7" fill="currentColor" stroke="none"/><circle cx="21.5" cy="17.7" r=".7" fill="currentColor" stroke="none"/>',
  graduation:'<path class="icon-tint" d="m3 13 15-7 15 7-15 7Z M9 16v9c4.5 4.5 13.5 4.5 18 0v-9L18 20Z"/><path d="m3 13 15-7 15 7-15 7Z M9 16v9c4.5 4.5 13.5 4.5 18 0v-9 M18 13l13 2.7V25 M31 25l-2 5h4Z"/>',
  thanksgiving:'<path class="icon-tint" d="m6 16 12-10 12 10v15H6Z"/><path d="m3 18 15-12 15 12 M6 16v15h24V16 M24 10V7h4v6 M18 27l-5.2-5.1a3.1 3.1 0 0 1 4.4-4.3l.8.8.8-.8a3.1 3.1 0 0 1 4.4 4.3Z"/>',
  celebration:'<path class="icon-tint" d="m6 30 5-18 13 13Z"/><path d="m6 30 5-18 13 13Z M8.2 23l7.8 4.5 M10 17l11 7 M15 9l2-4 M22 8l3-3 M24 14l7-3 M27 23l4 1 M20 16c2-4 2-6 1-8 M29 5v4 M27 7h4"/><circle cx="27" cy="17" r="1" fill="currentColor" stroke="none"/>',
  opening:'<path class="icon-tint" d="M5 6h26v5H5Z M6 11h4v20H6Z M26 11h4v20h-4Z"/><path d="M5 6h26v5H5Z M6 11v20h4V11 M26 11v20h4V11 M3 31h10 M23 31h10 M10 20h16 M18 20c-4 0-7-2-6-4 1-2 4-1 6 4 2-5 5-6 6-4 1 2-2 4-6 4Z M18 20l-4 6 M18 20l4 6"/><circle cx="18" cy="20" r="1.2" fill="currentColor" stroke="none"/>',
  pengajian:'<path class="icon-tint" d="M9 19c0-5.5 9-8.5 9-12 0 3.5 9 6.5 9 12v12H9Z"/><path d="M9 19c0-5.5 9-8.5 9-12 0 3.5 9 6.5 9 12 M9 19h18v12H9Z M4 31V13l2-3 2 3v18 M28 31V13l2-3 2 3v18 M3 31h30 M15 31v-6a3 3 0 0 1 6 0v6 M22 3a3.7 3.7 0 1 0 4.5 4.5A4 4 0 0 1 22 3Z"/>',
  custom:'<path class="icon-tint" d="M17 4c1.7 8 4 10.3 12 12-8 1.7-10.3 4-12 12C15.3 20 13 17.7 5 16 13 14.3 15.3 12 17 4Z"/><path d="M17 4c1.7 8 4 10.3 12 12-8 1.7-10.3 4-12 12C15.3 20 13 17.7 5 16 13 14.3 15.3 12 17 4Z M29 3v8 M25 7h8 M28 25v7 M24.5 28.5h7"/>'
});
function eventIcon(key){
  return '<span class="event-icon" aria-hidden="true"><svg viewBox="0 0 36 36" width="36" height="36" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" focusable="false" aria-hidden="true" data-icon="'+key+'">'+EVENT_ICONS[key]+'</svg></span>';
}
// ID template lama dipertahankan agar tautan dan undangan tersimpan tetap kompatibel.
const THEMES = [
  ['floral','Rose & Ivory','❦','Pernikahan','Mawar watercolor dan tipografi klasik di atas kertas ivory.',{event:'Pernikahan',name1:'Alya',name2:'Rizky'}],
  ['minimal','Modern Editorial','✧','Pernikahan','Komposisi minimal, kontras lembut, dan judul editorial.',{event:'Pernikahan',name1:'Sarah',name2:'Dimas'}],
  ['rustic','Rustic Linen','❧','Keluarga','Warna linen, garis klasik, dan nuansa hangat natural.',{event:'Syukuran',eventTitle:'Syukuran Rumah Baru',name1:'Keluarga Pratama'}],
  ['dark','Midnight Gala','✦','Formal','Hitam elegan dengan bingkai geometris dan aksen emas.',{event:'Peresmian',eventTitle:'Grand Opening',name1:'Aruna Studio'}],
  ['greenish','Sage Botanica','✿','Pernikahan','Botanical artwork hijau sage dengan bunga dan dedaunan.',{event:'Pernikahan',name1:'Naya',name2:'Raka'}],
  ['blue','Azure Ceremony','◇','Formal','Palet biru malam, detail garis halus, dan komposisi seremonial.',{event:'Peresmian',eventTitle:'Annual Gathering',name1:'Aruna Creative'}],
  ['lav','Lilac Atelier','✿','Perayaan','Lilac lembut, pita tipografis, dan bentuk lengkung feminin.',{event:'Ulang Tahun',eventTitle:'Ulang Tahun Ke-21',name1:'Nadia'}],
  ['terracotta','Terra Studio','✺','Keluarga','Bentuk arsitektural modern, tanah liat, dan aksen peach.',{event:'Aqiqah',name1:'Aisha Zahra'}],
  ['nusantara','Nusantara Regalia','❖','Tradisional','Ornamen terinspirasi batik dengan warna hijau dan emas.',{event:'Pernikahan',name1:'Kirana',name2:'Aditya'}],
  ['islamic','Emerald Mihrab','✧','Religi','Lengkung mihrab dan detail geometris bernuansa emerald.',{event:'Pengajian',eventTitle:'Pengajian & Doa Bersama',name1:'Majelis Al-Hikmah'}],
  ['birthday','Confetti Studio','✷','Perayaan','Pop editorial dengan warna ceria dan aksen konfeti abstrak.',{event:'Ulang Tahun',eventTitle:'Ulang Tahun Ke-5',name1:'Keira'}],
  ['graduation','Graduation Archive','✦','Formal','Tipografi tegas, komposisi modern, dan aksen navy-merah.',{event:'Wisuda',eventTitle:'Graduation Day',name1:'Nadia Putri'}],
  // Koleksi per jenis acara: dua desain baru untuk masing-masing dari sepuluh jenis.
  ['pearl-vow','Pearl Vow','❧','Pernikahan','Ivory, lengkung mutiara, dan bingkai emas tipis untuk suasana romantis.',{event:'Pernikahan',name1:'Dinda',name2:'Fajar'}],
  ['noir-vow','Noir & Champagne','◇','Pernikahan','Komposisi art deco hitam dengan aksen champagne dan tipografi dramatis.',{event:'Pernikahan',name1:'Maya',name2:'Reza'}],
  ['candy-party','Candy Carnival','✷','Perayaan','Warna pastel, konfeti, dan lingkaran playful untuk pesta anak.',{event:'Ulang Tahun',eventTitle:'Ulang Tahun Ke-7',name1:'Kaila'}],
  ['starlight-party','Starlight Soirée','✦','Perayaan','Bintang, gradasi ungu malam dan palet metalik untuk perayaan dewasa.',{event:'Ulang Tahun',eventTitle:'Sweet Seventeen',name1:'Amara'}],
  ['little-moon','Little Moon','☾','Keluarga','Bulan sabit dan bintang lembut dalam nuansa biru susu untuk aqiqah.',{event:'Aqiqah',name1:'Adam Rayyan'}],
  ['blush-baby','Blush Blessing','✿','Keluarga','Lengkung scallop, peach dan rose pastel untuk menyambut buah hati.',{event:'Aqiqah',name1:'Maryam Zahra'}],
  ['safari-hero','Safari Hero','✺','Keluarga','Siluet daun dan bentuk organik hijau untuk khitanan yang ceria.',{event:'Khitanan',name1:'Fathan Malik'}],
  ['royal-boys','Royal Little Prince','♛','Keluarga','Biru kerajaan, garis medali emas dan gaya seremonial bersih.',{event:'Khitanan',name1:'Rafi Alfarizi'}],
  ['honors','Honors Ceremony','✦','Formal','Burgundy, cream dan aksen medali untuk penghargaan akademik.',{event:'Wisuda',name1:'Aulia Rahma'}],
  ['future-class','Future Class','↗','Formal','Tipografi modern, pola grid dan warna cobalt untuk lulusan masa kini.',{event:'Wisuda',name1:'Raka Mahendra'}],
  ['home-haven','Home Haven','⌂','Keluarga','Bingkai rumah dan palet olive hangat untuk syukuran rumah baru.',{event:'Syukuran',eventTitle:'Syukuran Rumah Baru',name1:'Keluarga Hakim'}],
  ['harvest-table','Harvest Table','❧','Keluarga','Kertas cream, guratan linen dan aksen terracotta yang akrab.',{event:'Syukuran',eventTitle:'Syukuran Keluarga',name1:'Keluarga Wijaya'}],
  ['fiesta','Fiesta Pop','✸','Perayaan','Blok warna cerah dan aksen diagonal untuk reuni atau pesta komunitas.',{event:'Perayaan',eventTitle:'Reuni Sahabat',name1:'Sahabat 2015'}],
  ['gilded-night','Gilded Evening','✧','Formal','Garis emas berirama dan gradasi plum untuk malam apresiasi.',{event:'Perayaan',eventTitle:'Malam Apresiasi',name1:'Aruna Community'}],
  ['opening-line','Opening Line','◇','Formal','Desain editorial hitam-putih, garis geometris dan ruang lapang.',{event:'Peresmian',eventTitle:'Grand Opening',name1:'Linea Gallery'}],
  ['ribbon-launch','Ribbon Launch','✦','Formal','Pita diagonal dan aksen merah untuk pembukaan usaha atau kantor.',{event:'Peresmian',eventTitle:'Grand Opening',name1:'Kirana Studio'}],
  ['safiya','Safiya Lantern','☪','Religi','Lengkung mihrab, pola lentera abstrak dan aksen emas lembut.',{event:'Pengajian',eventTitle:'Pengajian & Doa Bersama',name1:'Majelis Safiya'}],
  ['sand-mihrab','Sand Mihrab','✧','Religi','Pasir hangat, garis lengkung bertingkat, dan tekstur geometris halus.',{event:'Pengajian',eventTitle:'Kajian Islami',name1:'Majelis An-Nur'}],
  ['atelier-grid','Atelier Grid','✳','Formal','Poster grid asimetris dengan garis tipis dan tipografi kontemporer.',{event:'Acara Custom',eventTitle:'Creative Workshop',name1:'Aruna Collective'}],
  ['aurora','Aurora Bloom','✺','Perayaan','Gradasi aurora, lapisan organik dan warna lembut untuk acara personal.',{event:'Acara Custom',eventTitle:'Momen Istimewa',name1:'Sahabat Kirana'}]
];
const TEMPLATE_CATEGORIES = ['Semua',...EVENTS.map(e=>e[1])];
function themesForEvent(event){return event==='Semua'?THEMES:THEMES.filter(t=>t[5].event===event);}
function recommendedTheme(event){return themesForEvent(event)[0]?.[0]||THEMES[0][0];}
function editorThemes(event,selected,showAll=false){const matches=themesForEvent(event);if(showAll)return [...matches,...THEMES.filter(t=>t[5].event!==event)];const current=THEMES.find(t=>t[0]===selected);return current&&!matches.includes(current)?[current,...matches]:matches;}
const FIREBASE_CONFIG = {apiKey:"AIzaSyBkl-6IyFPto7ZEgVAF0rCHZ_h03KWdSsA",authDomain:"undangan-f6eea.firebaseapp.com",projectId:"undangan-f6eea",appId:"1:53377017532:web:417e81f4b290c4c17592b9"};
const STORAGE_KEY = 'janjikita_invites';
// Labels adapt to the event while retaining the existing share/database field schema.
// For a single host, parent1/parent2 are two contextual profile lines (not necessarily parents).
const EVENT_DETAIL_SPECS={
  'Pernikahan':{name:'Nama mempelai pertama',example:'Alya Putri',second:'Nama mempelai kedua',secondExample:'Rizky Pratama',title:'Undangan Pernikahan Alya & Rizky',venue:'Gedung / lokasi akad atau resepsi',profile:'Profil mempelai',guestProfile:'Mempelai',portrait:'Foto mempelai pertama',meta1:'Nama orang tua mempelai pertama',meta2:'Nama orang tua mempelai kedua',bio:'Perkenalan mempelai pertama',story:'Kisah cinta',guestStory:'Kisah kami',schedule:'Akad, resepsi, atau acara tambahan',scheduleExample:'Akad nikah, resepsi',message:'Dengan penuh kebahagiaan, kami mengundang Anda untuk merayakan pernikahan kami.'},
  'Ulang Tahun':{name:'Nama yang berulang tahun',example:'Keira',title:'Ulang Tahun Keira ke-7',venue:'Lokasi pesta ulang tahun',profile:'Profil yang berulang tahun',guestProfile:'Yang berulang tahun',portrait:'Foto yang berulang tahun',meta1:'Usia yang dirayakan',meta2:'Nama orang tua / tuan rumah',bio:'Cerita singkat tentang yang berulang tahun',story:'Momen ulang tahun',guestStory:'Momen berkesan',schedule:'Acara utama, tiup lilin, permainan',scheduleExample:'Tiup lilin, permainan, makan bersama',message:'Yuk, rayakan hari ulang tahun yang istimewa ini bersama kami!'},
  'Aqiqah':{name:'Nama anak',example:'Aisha Zahra',title:'Tasyakuran Aqiqah Aisha Zahra',venue:'Rumah / tempat tasyakuran',profile:'Profil anak & keluarga',guestProfile:'Anak & keluarga',portrait:'Foto anak (dengan izin keluarga)',meta1:'Nama ayah',meta2:'Nama ibu',bio:'Doa atau cerita kelahiran',story:'Perjalanan kelahiran',guestStory:'Perjalanan kelahiran',schedule:'Tasyakuran, doa bersama, jamuan',scheduleExample:'Doa bersama, tasyakuran, jamuan',message:'Dengan penuh rasa syukur, kami mengundang Anda untuk menghadiri tasyakuran aqiqah anak kami.'},
  'Khitanan':{name:'Nama anak yang dikhitan',example:'Fathan Malik',title:'Walimatul Khitan Fathan Malik',venue:'Rumah / lokasi walimatul khitan',profile:'Profil anak & keluarga',guestProfile:'Anak & keluarga',portrait:'Foto anak (dengan izin keluarga)',meta1:'Nama ayah',meta2:'Nama ibu',bio:'Doa atau pesan keluarga',story:'Momen keluarga',guestStory:'Momen keluarga',schedule:'Walimatul khitan, doa bersama, jamuan',scheduleExample:'Doa bersama, ramah tamah',message:'Kami mengundang Anda untuk hadir dalam walimatul khitan anak kami dan memohon doa restu.'},
  'Wisuda':{name:'Nama wisudawan/wisudawati',example:'Nadia Putri',title:'Wisuda Nadia Putri',venue:'Kampus / gedung wisuda',profile:'Profil wisudawan/wisudawati',guestProfile:'Wisudawan/wisudawati',portrait:'Foto wisuda',meta1:'Sekolah / universitas',meta2:'Program studi / gelar / angkatan',bio:'Pencapaian atau ucapan terima kasih',story:'Perjalanan pendidikan',guestStory:'Perjalanan pendidikan',schedule:'Prosesi wisuda, foto bersama, perayaan',scheduleExample:'Prosesi wisuda, foto bersama',message:'Mari berbagi kebahagiaan dalam perayaan pencapaian pendidikan ini.'},
  'Syukuran':{name:'Nama keluarga / tuan rumah',example:'Keluarga Pratama',title:'Syukuran Rumah Baru',venue:'Rumah / tempat syukuran',profile:'Profil tuan rumah',guestProfile:'Tuan rumah',portrait:'Foto keluarga / rumah',meta1:'Nama anggota keluarga / penyelenggara',meta2:'Alasan syukuran',bio:'Ungkapan rasa syukur',story:'Cerita syukuran',guestStory:'Cerita syukuran',schedule:'Doa bersama, ramah tamah, makan bersama',scheduleExample:'Doa bersama, ramah tamah',message:'Dengan rasa syukur, kami mengundang Anda untuk hadir dan berbagi kebahagiaan bersama.'},
  'Perayaan':{name:'Nama penyelenggara / komunitas',example:'Sahabat Aruna',title:'Reuni Sahabat 2015',venue:'Lokasi perayaan',profile:'Profil penyelenggara',guestProfile:'Penyelenggara',portrait:'Foto komunitas / acara',meta1:'Tema perayaan',meta2:'Komunitas / organisasi',bio:'Tujuan dan informasi perayaan',story:'Momen perayaan',guestStory:'Momen perayaan',schedule:'Pembukaan, hiburan, acara utama',scheduleExample:'Pembukaan, hiburan, penutupan',message:'Mari berkumpul dan berbagi momen istimewa dalam perayaan ini.'},
  'Peresmian':{name:'Nama usaha / instansi yang diresmikan',example:'Aruna Studio',title:'Grand Opening Aruna Studio',venue:'Alamat usaha / lokasi peresmian',profile:'Profil usaha / instansi',guestProfile:'Tentang usaha / instansi',portrait:'Foto atau logo usaha',meta1:'Nama pemilik / penanggung jawab',meta2:'Bidang usaha / instansi',bio:'Deskripsi usaha atau sambutan',story:'Perjalanan usaha',guestStory:'Perjalanan usaha',schedule:'Sambutan, potong pita, kunjungan',scheduleExample:'Sambutan, potong pita',message:'Kami mengundang Anda untuk turut menyaksikan dan merayakan peresmian usaha kami.'},
  'Pengajian':{name:'Nama majelis / penyelenggara',example:'Majelis Al-Hikmah',title:'Pengajian & Doa Bersama',venue:'Masjid / tempat pengajian',profile:'Informasi kajian',guestProfile:'Informasi kajian',portrait:'Foto masjid / penyelenggara',meta1:'Nama penceramah / ustaz',meta2:'Tema kajian',bio:'Informasi kajian atau pesan penyelenggara',story:'Momen kegiatan',guestStory:'Momen kegiatan',schedule:'Pembukaan, kajian, doa bersama',scheduleExample:'Pembacaan Al-Qur’an, kajian, doa',message:'Dengan hormat, kami mengundang Anda untuk menghadiri pengajian dan doa bersama.'},
  'Acara Custom':{name:'Nama penyelenggara / peserta utama',example:'Aruna Collective',title:'Workshop Kreatif',venue:'Lokasi kegiatan',profile:'Profil acara / penyelenggara',guestProfile:'Tentang acara',portrait:'Foto atau logo acara',meta1:'Nama penyelenggara / narahubung',meta2:'Tema / tujuan acara',bio:'Deskripsi kegiatan',story:'Momen kegiatan',guestStory:'Momen kegiatan',schedule:'Agenda sesuai kebutuhan acara',scheduleExample:'Pembukaan, sesi utama, penutupan',message:'Kami mengundang Anda untuk bergabung dalam kegiatan istimewa ini.'}
};
function eventDetailSpec(event){return Object.hasOwn(EVENT_DETAIL_SPECS,event)?EVENT_DETAIL_SPECS[event]:EVENT_DETAIL_SPECS['Acara Custom'];}
function hasSecondProfile(d){const x=d.extras||{};return d.event==='Pernikahan'||!!(d.name2||x.portrait2||x.bio2);}
const DEFAULT_MESSAGE='Dengan penuh kebahagiaan, kami mengundang Bapak/Ibu/Saudara/i untuk hadir di acara kami.';
function previewName(event){return ({'Pernikahan':'Nama mempelai','Ulang Tahun':'Nama yang berulang tahun','Aqiqah':'Nama anak','Khitanan':'Nama anak','Wisuda':'Nama wisudawan','Syukuran':'Nama keluarga','Perayaan':'Nama penyelenggara','Peresmian':'Nama usaha','Pengajian':'Nama majelis','Acara Custom':'Nama acara'})[event]||'Nama acara';}

const FIELDS = {eventTitle:120,name1:100,name2:100,date:10,time:100,venue:180,address:500,message:1000,phone:30,map:1000,photo:1000,music:1000};
const $ = id => document.getElementById(id);
const esc = value => String(value ?? '').replace(/[&<>"']/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[ch]);
const textValue = (v, n) => typeof v === 'string' ? v.slice(0,n) : '';
const themeFor = name => THEMES.find(t => t[0] === name) || THEMES[0];
const fresh = () => ({event:'Pernikahan',theme:'floral',eventTitle:'',name1:'',name2:'',date:'',time:'',venue:'',address:'',message:DEFAULT_MESSAGE,phone:'',map:'',photo:'',music:'',extras:freshExtras(),guests:[],publishedId:'',publishedActive:false});
let data = fresh(), editing = null, stage = 1, fbAuth = null, fbDb = null, currentUser = null, authMode = 'login', authBusy = false, saving = false, dashboardVersion = 0, toastTimer;
let activeView = 'home', previewMode = 'cover', selectedCategory = 'Semua', modalTheme = null, showAllThemes = false;

function cleanData(raw) {
  const result = fresh();
  if (!raw || typeof raw !== 'object') return result;
  result.event = EVENTS.some(e => e[1] === raw.event) ? raw.event : 'Acara Custom';
  result.theme = themeFor(raw.theme)[0];
  for (const [key, max] of Object.entries(FIELDS)) {
    if (typeof raw[key] === 'string') result[key] = textValue(raw[key],max);
  }
  if (!validDate(result.date)) result.date = '';
  result.extras=cleanExtras(raw.extras);result.guests=cleanGuests(raw.guests);
  result.publishedId=validPublicId(raw.publishedId)?raw.publishedId:'';result.publishedActive=!!result.publishedId&&raw.publishedActive===true;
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
// Hash-based routes work on static GitHub Pages and preserve old #tema links.
const PAGE_ROUTES={home:'beranda',acara:'acara',tema:'tema',fitur:'fitur',dashboard:'undangan',builder:'buat'};
const PAGE_TITLES={home:'Beranda',acara:'Jenis acara',tema:'Koleksi template',fitur:'Fitur',dashboard:'Undangan saya',builder:'Buat undangan'};
let builderInitialized=false,builderReturnPage='home';
function pageForHash(hash){
  const slug=String(hash||'').replace(/^#/, '').toLowerCase();
  if(!slug||slug==='main'||slug==='home')return 'home';
  return Object.keys(PAGE_ROUTES).find(name=>PAGE_ROUTES[name]===slug)||null;
}
function setNavCurrent(name){
  document.querySelectorAll('[data-nav]').forEach(el=>{if(el.dataset.nav===name)el.setAttribute('aria-current','page');else el.removeAttribute('aria-current');});
}
function view(name,mode='push'){
  if(!Object.hasOwn(PAGE_ROUTES,name))name='home';
  activeView=name;
  for(const id of Object.keys(PAGE_ROUTES))$('page-'+id).hidden=id!==name;
  closeMenu();setNavCurrent(name);
  document.title=PAGE_TITLES[name]+' — JanjiKita Studio';
  const hash='#'+PAGE_ROUTES[name];
  if(mode!=='none'&&location.hash!==hash)window.history[mode==='replace'?'replaceState':'pushState'](null,'',hash);
  window.scrollTo({top:0,behavior:'instant'});
}
function navigatePage(name,mode='push'){
  if(name==='builder'){
    if(!builderInitialized)return startNew({},1,mode);
    view('builder',mode);
  }else if(name==='dashboard')return showDashboard(mode);
  else view(name,mode);
}
function handleLocation(initial=false){
  const found=pageForHash(location.hash),name=found||'home';
  if(!initial&&found&&activeView===name)return;
  navigatePage(name,found?'none':'replace');
}
function sampleData(t) {
  return {...fresh(),...t[5],theme:t[0],date:'2027-06-12',time:'10.00 WIB',venue:'Aula Taman Aruna',address:'Bandung, Jawa Barat'};
}
function coverDate(date) {
  if(!validDate(date))return 'Tanggal acara';
  const [y,m,d]=date.split('-');
  return d+' · '+m+' · '+y;
}
function coverKicker(d) {
  return d.eventTitle || (d.event==='Pernikahan'?'Undangan Pernikahan':d.event);
}
function initials(d) {
  const names=[d.name1,d.name2].filter(v=>v&&v.trim());
  const a=names.map(n=>Array.from(n.trim())[0]).join('').toUpperCase();
  return a || 'JK';
}
function coverNames(d,placeholder=false,heading='div') {
  const first=d.name1 || (placeholder?previewName(d.event):d.eventTitle||d.event);
  const second=d.name2 || (placeholder&&!d.name1&&d.event==='Pernikahan'?'Nama kedua':'');
  return '<'+heading+' class="cover-names"><span>'+esc(first)+'</span>'+(second?'<span class="cover-amp">&amp;</span><span>'+esc(second)+'</span>':'')+'</'+heading+'>';
}
// Satu komponen sampul untuk katalog, editor, demo, dan tamu. Teks selalu HTML yang bisa diedit.
function coverHtml(d,opts={}) {
  const t=themeFor(d.theme),mode=opts.mode||'thumb';
  const thumb=mode==='thumb',guest=mode==='guest';
  const recipient=textValue(opts.recipient,180).trim();
  const klass='template-cover theme-'+t[0]+' cover-'+mode+(guest?' guest-cover':'')+(thumb?' theme-art':'');
  const tag=guest?'section':'div';
  return '<'+tag+' class="'+klass+'"'+(guest?' id="guestCover"':'')+'>'+
    '<div class="cover-decoration" aria-hidden="true"><span></span><span></span><span></span><span></span></div>'+
    '<div class="cover-content"><div class="cover-mark" aria-hidden="true"><span class="cover-symbol">'+t[2]+'</span><span class="cover-initials">'+esc(initials(d))+'</span></div>'+
    '<p class="cover-kicker">'+esc(coverKicker(d))+'</p>'+
    coverNames(d,opts.placeholder,guest?'h1':'div')+
    '<div class="cover-divider" aria-hidden="true"><span></span><b>◇</b><span></span></div>'+
    '<p class="cover-date">'+esc(coverDate(d.date))+'</p>'+
    (thumb?'':'<div class="cover-recipient">Kepada Yth.<strong>'+esc(recipient||'Bapak/Ibu/Saudara/i')+'</strong></div>'+
      (guest?'<button type="button" id="openInviteBtn" class="cover-cta">Buka undangan <span aria-hidden="true">↓</span></button>':'<span class="cover-cta" aria-hidden="true">Buka undangan ↓</span>'))+
    '</div></'+tag+'>';
}
function themeArt(t,d=null) {
  const examples={'Pernikahan':'Alya','Ulang Tahun':'Keira','Aqiqah':'Aisha Zahra','Khitanan':'Rayyan','Wisuda':'Nadia Putri','Syukuran':'Keluarga Pratama','Perayaan':'Sahabat Aruna','Peresmian':'Aruna Studio','Pengajian':'Majelis Al-Hikmah','Acara Custom':'Acara Istimewa'};
  const item=d?{...d,theme:t[0],date:d.date||'2027-06-12',name1:d.name1||examples[d.event]||'Nama acara',name2:d.name2||(!d.name1&&d.event==='Pernikahan'?'Rizky':'')}:sampleData(t);
  return coverHtml(item,{mode:'thumb'});
}
function applyTheme(id) {
  const t=themeFor(id);
  startNew({theme:t[0],event:t[5].event},2);
}
function renderThemeGrid() {
  const items=themesForEvent(selectedCategory);
  $('themeCount').textContent=items.length+' template';
  $('themeFilters').innerHTML=TEMPLATE_CATEGORIES.map(c=>'<button type="button" class="filter-chip'+(c===selectedCategory?' active':'')+'" data-category="'+esc(c)+'" aria-pressed="'+(c===selectedCategory)+'">'+esc(c)+'</button>').join('');
  $('themeGrid').innerHTML=items.map(t=>'<article class="theme-card premium-card"><button type="button" class="template-thumb-button" data-demo="'+t[0]+'" aria-label="Pratinjau '+esc(t[1])+'">'+themeArt(t)+'<span class="thumb-preview">Pratinjau <span aria-hidden="true">↗</span></span></button><div class="theme-card-info"><span class="theme-category">'+esc(t[5].event)+'</span><h3>'+esc(t[1])+'</h3><button type="button" class="button outline" data-theme="'+t[0]+'">Gunakan template <span aria-hidden="true">→</span></button></div></article>').join('');
}
function openTemplateDemo(id) {
  modalTheme=themeFor(id);
  const t=modalTheme,d=sampleData(t);
  $('templateDialogTitle').textContent=t[1];
  $('templateDialogCategory').textContent=t[5].event+' · '+t[3];
  $('templateDialogDescription').textContent=t[4];
  $('templateDialogPreview').innerHTML=coverHtml(d,{mode:'demo',recipient:'Bapak/Ibu Tamu'});
  $('templateDemoLink').href=makeShareUrl(d,'Bapak/Ibu Tamu');
  $('templateModal').showModal();
}
function eventCards(selected='') {
  return EVENTS.map(([icon,name]) => '<button type="button" class="event-card'+(selected===name?' selected':'')+'" data-event="'+esc(name)+'" aria-pressed="'+(selected===name)+'">'+eventIcon(icon)+'<strong>'+esc(name)+'</strong></button>').join('');
}
function renderHome() {
  $('eventGrid').innerHTML = eventCards();
  renderThemeGrid();
  $('heroTemplateBack').innerHTML=themeArt(themeFor('lav'));
  $('heroTemplateFront').innerHTML=themeArt(themeFor('pearl-vow'));
  $('eventGrid').addEventListener('click',e => {const button=e.target.closest('[data-event]');if(button)startNew({event:button.dataset.event},2);});
  $('themeFilters').addEventListener('click',e=>{const button=e.target.closest('[data-category]');if(button){selectedCategory=button.dataset.category;renderThemeGrid();$('themeFilters').querySelector('[aria-pressed="true"]')?.focus();}});
  $('themeGrid').addEventListener('click',e=>{
    const demo=e.target.closest('[data-demo]');if(demo){openTemplateDemo(demo.dataset.demo);return;}
    const button=e.target.closest('[data-theme]');if(button)applyTheme(button.dataset.theme);
  });
  $('templateClose').addEventListener('click',()=>$('templateModal').close());
  $('templateUse').addEventListener('click',()=>{if(!modalTheme)return;$('templateModal').close();applyTheme(modalTheme[0]);});
}
function startNew(overrides={},step=1,mode='push') {
  data = {...fresh(),...overrides};
  if(!overrides.theme)data.theme=recommendedTheme(data.event);
  if(!Object.hasOwn(overrides,'message'))data.message=eventDetailSpec(data.event).message;
  showAllThemes=false;
  editing = null;
  openBuilder(step,mode);
}
function openBuilder(step=1,mode='push') {
  if(activeView!=='builder')builderReturnPage=Object.hasOwn(PAGE_ROUTES,activeView)?activeView:'home';
  builderInitialized=true;
  $('builderTitle').textContent = editing ? 'Edit undangan' : 'Buat undanganmu';
  $('builderSubtitle').textContent = editing ? 'Perbarui detail undangan yang sudah tersimpan.' : 'Sesuaikan undanganmu hingga siap dibagikan.';
  previewMode='cover';
  $('preview').hidden = false;
  $('previewToggle').setAttribute('aria-pressed','true');
  $('previewToggle').textContent='Sembunyikan';
  view('builder',mode);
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
  if(form.querySelector('.studio-modules'))data.extras=readExtras(form);
}
function detailFormHtml(){
  const spec=eventDetailSpec(data.event),second=hasSecondProfile(data);
  return '<form id="editorForm" novalidate><h2>Detail '+esc(data.event)+'</h2><p>Isi informasi sesuai acaramu. Pratinjau diperbarui langsung.</p><div class="detail-form-group"><h3>Identitas acara</h3><div class="form-grid">'+
      field('eventTitle','Judul undangan (opsional)',{wide:true,placeholder:spec.title})+
      field('name1',spec.name,{required:true,wide:!second,placeholder:spec.example})+
      (second?field('name2',(spec.second||'Nama tambahan')+' (opsional)',{placeholder:spec.secondExample||'Nama lengkap'}):'')+
      '</div></div>'+eventProfileEditor(data)+'<div class="detail-form-group"><h3>Waktu &amp; lokasi</h3><div class="form-grid">'+
      field('date','Tanggal acara',{type:'date',required:true})+field('time','Keterangan waktu (opsional)',{placeholder:'09.00 WIB – selesai',help:'Teks waktu untuk ditampilkan pada undangan.'})+
      field('venue','Nama tempat',{required:true,wide:true,placeholder:spec.venue})+
      field('address','Alamat acara (opsional)',{wide:true,textarea:true,placeholder:'Alamat lengkap'})+
      field('map','Tautan lokasi (opsional)',{wide:true,type:'url',placeholder:'https://maps.google.com/…'})+
      '</div></div><div class="detail-form-group"><h3>Pesan &amp; media</h3><div class="form-grid">'+
      field('message','Kalimat undangan',{wide:true,textarea:true,placeholder:spec.message})+
      field('phone','Nomor WhatsApp RSVP (opsional)',{wide:true,type:'tel',placeholder:'0812… atau 62812…',help:'Tamu dapat menghubungimu melalui WhatsApp.'})+
      photoUploadField('photo','Foto acara (opsional)',data.photo,1000,true)+
      field('music','URL musik (opsional)',{wide:true,type:'url',placeholder:'https://…',help:'Gunakan tautan langsung ke file audio yang kamu punya izin untuk bagikan.'})+
      '</div></div>'+extraEditor(data)+'<p id="formFeedback" class="feedback" role="status"></p>'+stageActions(2,'Lanjut bagikan')+'</form>';
}
function switchEvent(next){
  if(next===data.event)return true;
  const x=data.extras||freshExtras(),old=eventDetailSpec(data.event);
  const customMessage=data.message&&data.message!==DEFAULT_MESSAGE&&data.message!==old.message;
  const hasIdentity=[data.eventTitle,data.name1,data.name2,x.parent1,x.parent2,x.bio1,x.bio2,x.portrait1,x.portrait2].some(Boolean);
  if(hasIdentity&&!confirm('Mengganti jenis acara akan mengosongkan judul, nama, dan profil acara sebelumnya. Jadwal, lokasi, pesan khusus dan perlengkapan lainnya tetap tersimpan. Lanjutkan?'))return false;
  if(hasIdentity){data.eventTitle='';data.name1='';data.name2='';for(const key of ['parent1','parent2','bio1','bio2','portrait1','portrait2'])x[key]='';data.extras=x;}
  data.event=next;data.theme=recommendedTheme(next);showAllThemes=false;
  if(!customMessage)data.message=eventDetailSpec(next).message;
  return true;
}
function renderStage(n) {
  stage = n;
  $('stepTrack').innerHTML = ['Acara','Desain','Detail','Bagikan'].map((label,i) => '<span class="step-chip '+(i+1===n?'active':i+1<n?'complete':'')+'" '+(i+1===n?'aria-current="step"':'')+'><b>'+(i+1<n?'✓':i+1)+'</b>'+label+'</span>').join('');
  const section = $('stage');
  if(n===1) {
    section.innerHTML = '<form id="editorForm"><h2>Pilih jenis acara</h2><p>Mulai dengan acara yang ingin kamu rayakan.</p><div class="event-grid editor-events">'+eventCards(data.event)+'</div><div style="margin-top:18px">'+field('eventTitle','Judul acara (opsional)',{placeholder:'Contoh: '+eventDetailSpec(data.event).title})+'</div>'+stageActions(0,'Pilih desain')+'</form>';
  } else if(n===2) {
    section.innerHTML = '<form id="editorForm"><h2>Pilih desain undangan</h2><p>Desain yang cocok untuk '+esc(data.event)+'. Kamu tetap bisa memilih desain lainnya.</p><div class="editor-theme-toolbar"><strong>'+ (showAllThemes?THEMES.length:themesForEvent(data.event).length)+' desain '+(showAllThemes?'semua acara':'rekomendasi')+'</strong><button type="button" id="toggleAllThemes" class="button outline" aria-pressed="'+showAllThemes+'">'+(showAllThemes?'Lihat rekomendasi':'Lihat semua desain')+'</button></div><div class="editor-themes">'+editorThemes(data.event,data.theme,showAllThemes).map(t=>'<button type="button" class="pick-card'+(data.theme===t[0]?' selected':'')+'" data-theme="'+t[0]+'" aria-pressed="'+(data.theme===t[0])+'">'+themeArt(t,data)+'<strong>'+esc(t[1])+'</strong></button>').join('')+'</div>'+stageActions(1,'Isi detail')+'</form>';
  } else if(n===3) {
    section.innerHTML=detailFormHtml();
  } else {
    section.innerHTML='<h2>Undangan siap dibagikan</h2><p>Periksa detailnya, simpan undangan, lalu kirim tautan ke tamu.</p><div class="save-summary"><h3>'+esc(titleFor(data))+'</h3><p>'+esc(data.event)+' · '+esc(dateText(data.date))+'</p></div>'+
      '<button type="button" class="button primary full" id="saveBtn">'+(editing?'Simpan perubahan':currentUser&&fbDb?'Simpan ke akun':'Simpan di perangkat')+'</button>'+
      '<p class="hint" id="saveHint">'+esc(editing&&editing.source==='local'?'Perubahan akan disimpan di perangkat ini.':editing&&editing.source==='cloud'||currentUser&&fbDb?'Undangan disimpan di akun setelah penyimpanan berhasil.':'Simpan lokal pada browser ini. Masuk untuk menggunakan penyimpanan online.')+'</p>'+
      '<div class="share-panel"><h3>Bagikan undangan</h3><label class="field">Nama penerima (opsional)<input id="recipient" maxlength="180" placeholder="Contoh: Bapak/Ibu Andi"></label><label class="field">Tautan undangan<input id="shareUrl" readonly aria-label="Tautan undangan" type="url"></label><div class="share-buttons"><button type="button" class="button primary" id="copyBtn">Salin tautan</button><a class="button outline" id="whatsappShare" target="_blank" rel="noopener noreferrer">WhatsApp ↗</a><a class="button outline" id="guestPreview" target="_blank" rel="noopener noreferrer">Buka undangan ↗</a></div><p class="hint">Jangan memasukkan data sensitif. Tautan snapshot tidak berubah ketika isi diedit. Untuk tautan online, gunakan Perbarui publikasi.</p></div>'+publishPanel()+qrPanel()+guestPanel()+
      '<div class="editor-actions"><button type="button" class="button outline" data-back="3">← Edit detail</button><button type="button" class="button outline" data-go="dashboard">Undangan saya</button></div>';
  }
  if(n<4) {
    const form = $('editorForm');
    if(n===3){wireExtraEditor(form);wirePhotoUploads(form);}
    form.addEventListener('input',()=>{formData(form);updatePreview();});
    form.addEventListener('submit',e=>{
      e.preventDefault();
      formData(form);
      if(n===3&&form.querySelector('[data-uploading]')){$('formFeedback').textContent='Tunggu upload foto selesai atau batalkan terlebih dahulu.';return;}
      if(n===3&&!validateEditor(form))return;
      setStage(n+1);
    });
    $('toggleAllThemes')?.addEventListener('click',()=>{showAllThemes=!showAllThemes;renderStage(2);$('toggleAllThemes')?.focus();});
    for (const button of section.querySelectorAll('[data-event]')) button.addEventListener('click',()=>{
      if(!switchEvent(button.dataset.event))return;
      const title=form.elements.eventTitle;if(title){title.value=data.eventTitle;title.placeholder='Contoh: '+eventDetailSpec(data.event).title;}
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
    $('recipient').addEventListener('input',()=>{updateShare();updatePreview();});
    $('copyBtn').addEventListener('click',copyLink);
    $('shareUrl').addEventListener('click',e=>e.target.select());
    wireShareFeatures();updateShare();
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
    if(!data[key].trim()){form.elements[key].focus();$('formFeedback').textContent=key==='name1'?'Lengkapi '+eventDetailSpec(data.event).name.toLowerCase()+'.':'Lengkapi nama tempat acara.';return false;}
  }
  if(!validDate(data.date)){form.elements.date.focus();$('formFeedback').textContent='Masukkan tanggal acara yang valid.';return false;}
  for(const key of ['map','photo','music']) {
    if(data[key].trim()&&!safeUrl(data[key].trim())){form.elements[key].closest?.('details')?.setAttribute('open','');form.elements[key].focus();$('formFeedback').textContent='Gunakan tautan HTTP atau HTTPS yang valid.';return false;}
  }
  if(data.phone.trim()&&!phoneNumber(data.phone)){form.elements.phone.focus();$('formFeedback').textContent='Masukkan nomor WhatsApp yang valid, misalnya 0812… atau +62812….';return false;}
  if(!validateExtras(form))return false;
  for(const key of Object.keys(FIELDS))data[key]=data[key].trim();
  return true;
}
function namesHtml(d,placeholder=false,heading='h2') {
  const name1 = d.name1 || (placeholder?previewName(d.event):d.eventTitle||d.event);
  return '<'+heading+'>'+esc(name1)+'</'+heading+'>'+
    (d.name2?'<span class="amp">&amp;</span><'+heading+'>'+esc(d.name2)+'</'+heading+'>':placeholder&&!d.name1&&d.event==='Pernikahan'?'<span class="amp">&amp;</span><'+heading+'>Nama kedua</'+heading+'>':'');
}
function invitationHtml(d,placeholder=false) {
  const t=themeFor(d.theme), photo=safeUrl(d.photo);
  const kicker=coverKicker(d),x=cleanExtras(d.extras);
  return '<article class="invitation-card premium-invite theme-'+t[0]+'"><header class="invite-intro"><div class="cover-mark" aria-hidden="true"><span class="cover-symbol">'+t[2]+'</span><span class="cover-initials">'+esc(initials(d))+'</span></div><p class="invite-kicker">'+esc(kicker)+'</p>'+namesHtml(d,placeholder)+
    '<div class="cover-divider" aria-hidden="true"><span></span><b>◇</b><span></span></div></header>'+
    '<p class="invite-message">'+esc(d.message)+'</p>'+(photo?'<img class="invite-photo" src="'+esc(photo)+'" alt="Foto acara" loading="lazy">':'')+
    '<section class="invite-detail"><p class="detail-label">Waktu &amp; tempat</p><p class="invite-date">'+esc(dateText(d.date))+'</p>'+((x.startTime||d.time)?'<p class="invite-meta">'+esc(x.startTime?x.startTime+' '+x.timezone:d.time)+'</p>':'')+
    '<div class="countdown" data-countdown="'+esc(countdownMoments(d).join(','))+'" aria-label="Hitung mundur menuju hari acara"></div>'+
    '<div class="venue-rule"></div><p class="invite-meta"><strong>'+esc(d.venue||(placeholder?'Nama tempat':''))+'</strong>'+(d.address?'<br>'+esc(d.address):'')+'</p></section>'+guestModules(d)+'</article>';
}
function updatePreview() {
  $('preview').innerHTML=previewMode==='cover'?coverHtml(data,{mode:'editor',placeholder:true,recipient:$('recipient')?.value}):invitationHtml(data,true);
  $('previewCover')?.setAttribute('aria-pressed',String(previewMode==='cover'));
  $('previewDetails')?.setAttribute('aria-pressed',String(previewMode==='details'));
  updateCountdowns();
}
function updateCountdowns() {
  for(const el of document.querySelectorAll('[data-countdown]')) {
    const value=el.dataset.countdown;
    const moments=value?value.split(',').map(Number).filter(Number.isFinite):[];
    if(!moments.length){el.hidden=true;continue;}
    el.hidden=false;
    const now=Date.now(),diff=(moments.find(t=>t>=now)??moments.at(-1))-now;
    if(diff<=0){el.innerHTML='<p>Hari acara telah tiba.</p>';continue;}
    const seconds=Math.floor(diff/1000);
    const parts=[[Math.floor(seconds/86400),'Hari'],[Math.floor(seconds/3600)%24,'Jam'],[Math.floor(seconds/60)%60,'Menit'],[seconds%60,'Detik']];
    el.innerHTML=parts.map(([v,label])=>'<span><strong>'+String(v).padStart(2,'0')+'</strong>'+label+'</span>').join('');
  }
}
function encodeInvite(d) {
  const bytes=new TextEncoder().encode(JSON.stringify(publicData(d)));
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
  return cleanData({...parsed,guests:[],publishedId:'',publishedActive:false});
}
function makeShareUrl(d,recipient='') {
  const url=new URL(location.pathname,location.origin);
  const encoded=encodeInvite(d);
  if(encoded.length>40000)return '';
  url.searchParams.set('undangan',encoded);
  if(recipient.trim())url.searchParams.set('to',recipient.slice(0,180).trim());
  return url.href;
}
function updateShare() {
  const recipient=$('recipient').value;
  const link=sharingLink(data,recipient);
  $('shareUrl').value=link;
  if(link)$('guestPreview').href=link;else $('guestPreview').removeAttribute('href');
  if(link)$('whatsappShare').href='https://wa.me/?text='+encodeURIComponent('Halo'+(recipient.trim()?' '+recipient.trim():'')+', kami mengundang Anda ke '+titleFor(data)+'.\nSilakan buka undangan: '+link);else $('whatsappShare').removeAttribute('href');
  $('copyBtn').disabled=!link;
  $('shareUrl').placeholder=link?'':'Isi terlalu panjang — terbitkan online.';scheduleQR(link);
}
async function copyLink() {
  const input=$('shareUrl');
  if(!input.value){toast('Terbitkan online untuk membagikan isi undangan yang panjang.');return;}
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
  if(saving||publicationBusy)return;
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
async function showDashboard(mode='push') {view('dashboard',mode);await renderSaved();}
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
    card.innerHTML='<div class="saved-thumb theme-'+t[0]+'" aria-hidden="true">'+t[2]+'</div><div class="saved-main"><h3>'+esc(titleFor(record.data))+'</h3><p>'+esc(dateText(record.data.date))+' · '+(record.source==='cloud'?'Akun online':'Perangkat ini')+'</p></div><div class="saved-actions"><button class="button outline" type="button" data-edit>Edit</button><button class="button outline" type="button" data-manage>Tamu &amp; RSVP</button><button class="button outline" type="button" data-open>Lihat ↗</button><button class="button outline danger" type="button" data-delete>Hapus</button></div>';
    card.querySelector('[data-edit]').addEventListener('click',()=>{data=cleanData(record.data);editing={source:record.source,id:record.id,uid:record.uid};openBuilder(3);});
    card.querySelector('[data-manage]').addEventListener('click',()=>{data=cleanData(record.data);editing={source:record.source,id:record.id,uid:record.uid};openBuilder(4);});
    card.querySelector('[data-open]').addEventListener('click',()=>{const link=sharingLink(record.data);if(link)window.open(link,'_blank','noopener,noreferrer');else toast('Undangan terlalu panjang. Terbitkan online dari editor.');});
    card.querySelector('[data-delete]').addEventListener('click',async()=>{
      if(!confirm('Hapus undangan "'+titleFor(record.data)+'" dari '+(record.source==='cloud'?'akun':'perangkat ini')+'?'+(record.data.publishedId?' Publikasi online dan respons RSVP juga akan dihapus. Tautan snapshot tetap bisa dibuka.':'')))return;
      const deleting=card.querySelector('[data-delete]');if(deleting.disabled)return;deleting.disabled=true;
      try{
        if(record.source==='cloud'){
          if(!currentUser||currentUser.uid!==record.uid)throw new Error('Tidak terhubung');
          if(validPublicId(record.data.publishedId)){
            await deletePublishedInvite(record);
          }else await userInvites().doc(record.id).delete();
        }else saveLocal(localInvites().filter(x=>String(x.id)!==String(record.id)));
        toast('Undangan dihapus.');await renderSaved();
      }catch{toast('Penghapusan belum selesai. Jika pernah terbit, publikasi mungkin telah dinonaktifkan. Coba lagi.');await renderSaved();}
      finally{deleting.disabled=false;}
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
      $('accountLabel').textContent=user?'Akun':'Masuk';
      $('mobileAccountLabel').textContent=user?'Akun saya':'Masuk / Daftar';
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
  const x=cleanExtras(d.extras),stamp=new Date().toISOString().replace(/[-:]/g,'').replace(/\.\d{3}Z$/,'Z');
  const lines=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//JanjiKita//Undangan//ID'];
  const events=[{title:titleFor(d),date:d.date,time:x.startTime,venue:d.venue,address:d.address},...x.events.filter(e=>e.date&&e.title&&e.venue)];
  for(const event of events){
    lines.push('BEGIN:VEVENT','UID:'+randomId()+'@janjikita','DTSTAMP:'+stamp);
    if(validTime(event.time))lines.push('DTSTART:'+new Date(eventMoment(event.date,event.time,x.timezone)).toISOString().replace(/[-:]/g,'').replace(/\.\d{3}Z$/,'Z'));
    else{const next=new Date(event.date+'T00:00:00Z');next.setUTCDate(next.getUTCDate()+1);lines.push('DTSTART;VALUE=DATE:'+event.date.replace(/-/g,''),'DTEND;VALUE=DATE:'+next.toISOString().slice(0,10).replace(/-/g,''));}
    lines.push('SUMMARY:'+calendarEscape(event.title),'LOCATION:'+calendarEscape([event.venue,event.address].filter(Boolean).join(', ')),'DESCRIPTION:'+calendarEscape(d.message),'END:VEVENT');
  }
  lines.push('END:VCALENDAR');
  // Fold content lines to at most 75 UTF-8 octets, per iCalendar.
  const fold=line=>{let output='',count=0;for(const ch of line){const size=new TextEncoder().encode(ch).length;if(count+size>75){output+='\r\n ';count=1;}output+=ch;count+=size;}return output;};
  const url=URL.createObjectURL(new Blob([lines.map(fold).join('\r\n')+'\r\n'],{type:'text/calendar;charset=utf-8'}));
  const a=document.createElement('a');a.href=url;a.download='acara-janjikita.ics';a.click();setTimeout(()=>URL.revokeObjectURL(url),5000);
}
function guestMode() {
  activeView='guest';$('header').hidden=true;$('main').hidden=true;$('footer').hidden=true;$('guest').hidden=false;document.querySelector('.skip').hidden=true;
}
function showGuest(d,recipient,publicId='',guestId='') {
  guestMode();const t=themeFor(d.theme),guest=$('guest'),map=safeUrl(d.map),phone=phoneNumber(d.phone),audio=safeUrl(d.music);
  document.title=titleFor(d)+' — JanjiKita';
  guest.className='guest theme-'+t[0];
  const who=textValue(recipient,180).trim();
  guest.innerHTML=coverHtml(d,{mode:'guest',recipient:who})+
    '<section class="guest-body" id="guestBody" hidden>'+invitationHtml(d)+
    '<div class="guest-actions">'+(map?'<a class="guest-button" href="'+esc(map)+'" target="_blank" rel="noopener noreferrer">Lihat lokasi ↗</a>':'')+
    (validDate(d.date)?'<button type="button" class="guest-button" id="calendarBtn">Simpan jadwal</button>':'')+
    '</div>'+rsvpHtml(d,who,publicId)+
    (audio?'<div class="music-controls"><button class="guest-button" type="button" id="musicBtn">Putar musik ♫</button><audio id="guestAudio" src="'+esc(audio)+'" preload="none" loop></audio><span id="musicStatus" role="status"></span></div>':'')+
    '<p class="guest-credit">Dibuat dengan JanjiKita.</p></section>';
  $('openInviteBtn').addEventListener('click',()=>{
    $('guestCover').hidden=true;$('guestBody').hidden=false;window.scrollTo({top:0,behavior:'instant'});
    if(audio)$('guestAudio').play().catch(()=>{});
  });
  $('calendarBtn')?.addEventListener('click',()=>addCalendar(d));
  wireGuestExtras(d,publicId,guestId);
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
  if(query.has('invite')){loadPublicInvite(query.get('invite'),query.get('to'),query.get('gid'));}
  else if(query.has('undangan')){
    try{showGuest(decodeInvite(query.get('undangan')),query.get('to'));}
    catch{guestMode();$('guest').className='guest theme-minimal';$('guest').innerHTML='<div class="guest-error"><h1>Undangan tidak dapat dibuka</h1><p>Tautan mungkin tidak lengkap atau sudah rusak. Minta pengirim membagikan tautannya kembali.</p><a class="guest-button" href="'+esc(location.pathname)+'">Ke JanjiKita</a></div>';}
  }else{
    renderHome();initFirebase();
    if('scrollRestoration' in window.history)window.history.scrollRestoration='manual';
    window.addEventListener('popstate',()=>handleLocation());
    window.addEventListener('hashchange',()=>handleLocation());
    handleLocation(true);
    document.addEventListener('click',e=>{
      const skip=e.target.closest('.skip');
      if(skip){e.preventDefault();$('main').focus();return;}
      if(e.defaultPrevented||e.button!==0||e.ctrlKey||e.metaKey||e.altKey||e.shiftKey)return;
      const control=e.target.closest('[data-go],[data-section]');
      if(!control)return;
      const target=control.dataset.go||control.dataset.section;
      e.preventDefault();
      if(target==='new')startNew();
      else if(Object.hasOwn(PAGE_ROUTES,target))navigatePage(target);
    });
    $('menuBtn').addEventListener('click',()=>{if(!$('mobileMenu').hidden){closeMenu();return;}$('mobileMenu').hidden=false;$('menuBtn').setAttribute('aria-expanded','true');$('menuBtn').setAttribute('aria-label','Tutup menu');});
    $('leaveBuilder').addEventListener('click',()=>navigatePage(editing?'dashboard':builderReturnPage));
    $('previewCover').addEventListener('click',()=>{previewMode='cover';$('preview').hidden=false;$('previewToggle').textContent='Sembunyikan';$('previewToggle').setAttribute('aria-pressed','true');updatePreview();});
    $('previewDetails').addEventListener('click',()=>{previewMode='details';$('preview').hidden=false;$('previewToggle').textContent='Sembunyikan';$('previewToggle').setAttribute('aria-pressed','true');updatePreview();});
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


