/* Gallery uploads. Only durable HTTPS download URLs enter invitation data. */
const MEDIA_STORAGE_BUCKET='undangan-f6eea.firebasestorage.app'; // Verify in Firebase Console before release.
const MEDIA_INPUT_LIMIT=20*1024*1024;
const MEDIA_OUTPUT_LIMIT=700*1024;
const MEDIA_TYPES=['image/jpeg','image/png','image/webp'];
function checkPhoto(file){
  if(!file||!MEDIA_TYPES.includes(file.type))throw new Error('Pilih foto JPG, PNG, atau WebP. Untuk HEIC, ekspor dahulu sebagai JPG.');
  if(!file.size||file.size>MEDIA_INPUT_LIMIT)throw new Error('Ukuran foto harus di bawah 20 MB.');
}
function photoUploadField(name,label,value='',max=800,wide=false){
  const url=safeUrl(value);
  return '<div class="field photo-upload'+(wide?' wide':'')+'" data-photo-upload><span class="photo-label">'+esc(label)+'</span>'+
    '<img class="photo-upload-preview" alt="Pratinjau '+esc(label)+'" '+(url?'src="'+esc(url)+'"':'hidden')+'>'+
    '<label class="photo-picker button outline"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="4"/><circle cx="8.5" cy="8.5" r="1.5"/><path d="m3 17 5-5 4 4 4-6 5 7"/></svg><span>Pilih foto dari galeri</span><input class="photo-file" type="file" accept="image/jpeg,image/png,image/webp" aria-label="Pilih '+esc(label)+' dari galeri"></label>'+
    '<small>JPG, PNG, WebP · maks. 20 MB. Foto dikompresi; masuk ke akun untuk upload. Foto bisa dilihat pemegang tautannya.</small>'+
    '<progress class="photo-progress" max="100" value="0" hidden></progress><small class="photo-status" role="status" aria-live="polite"></small>'+
    '<div class="photo-actions"><button type="button" class="text-button" data-photo-cancel hidden>Batalkan upload</button><button type="button" class="text-button" data-photo-clear '+(url?'':'hidden')+'>Lepas foto</button></div>'+
    '<details class="photo-url" '+(value&&!url?'open':'')+'><summary>Gunakan URL foto (opsional)</summary><input type="url" name="'+esc(name)+'" maxlength="'+max+'" value="'+esc(value)+'" placeholder="https://…" aria-label="URL '+esc(label)+'"></details></div>';
}
async function compressPhoto(file){
  checkPhoto(file);
  const objectUrl=URL.createObjectURL(file);
  try{
    const img=await new Promise((resolve,reject)=>{const image=new Image();image.onload=()=>resolve(image);image.onerror=()=>reject(new Error('Foto tidak dapat dibaca.'));image.src=objectUrl;});
    const width=img.naturalWidth,height=img.naturalHeight;
    if(!width||!height||width*height>60e6)throw new Error('Resolusi foto terlalu besar atau tidak valid.');
    const canvas=document.createElement('canvas');
    for(const max of [1600,1200,900,640]){
      const scale=Math.min(1,max/Math.max(width,height));
      canvas.width=Math.max(1,Math.round(width*scale));canvas.height=Math.max(1,Math.round(height*scale));
      const ctx=canvas.getContext('2d');if(!ctx)throw new Error('Kompresi tidak didukung perangkat ini.');
      ctx.fillStyle='#fff';ctx.fillRect(0,0,canvas.width,canvas.height);ctx.drawImage(img,0,0,canvas.width,canvas.height);
      for(const quality of [.84,.70,.55]){
        const blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/jpeg',quality));
        if(blob&&blob.type==='image/jpeg'&&blob.size<=MEDIA_OUTPUT_LIMIT)return blob;
      }
    }
    throw new Error('Foto belum bisa dikompresi. Pilih foto yang lebih kecil.');
  }finally{URL.revokeObjectURL(objectUrl);}
}
function mediaError(error){
  return ({'storage/unauthorized':'Upload ditolak. Periksa izin Storage atau akun.',
    'storage/canceled':'Upload dibatalkan.','storage/bucket-not-found':'Storage belum dikonfigurasi.',
    'storage/project-not-found':'Project Storage belum tersedia.',
    'storage/quota-exceeded':'Kuota Storage terlampaui.','storage/retry-limit-exceeded':'Koneksi terputus. Coba lagi.',
    'storage/unknown':'Upload gagal. Periksa konfigurasi Storage dan koneksi.'})[error?.code]||(error?.code?'Upload gagal. Periksa koneksi dan konfigurasi Storage.':error?.message||'Upload gagal.');
}
function uploadPhotoBlob(storage,uid,blob,onProgress,onTask){
  if(!uid||blob.type!=='image/jpeg'||!blob.size||blob.size>MEDIA_OUTPUT_LIMIT)throw new Error('Foto upload tidak valid.');
  const id=Array.from(crypto.getRandomValues(new Uint8Array(16)),b=>b.toString(16).padStart(2,'0')).join('');
  const ref=storage.ref('invitation-media/'+uid+'/'+id+'.jpg');
  const task=ref.put(blob,{contentType:'image/jpeg',cacheControl:'public,max-age=3600'});
  onTask(task);
  return new Promise((resolve,reject)=>task.on('state_changed',s=>onProgress(Math.round(s.bytesTransferred/Math.max(1,s.totalBytes)*100)),reject,async()=>{
    try{const url=await ref.getDownloadURL();if(!safeUrl(url)||!url.startsWith('https://')||url.length>800)throw new Error('URL penyimpanan tidak valid.');resolve(url);}
    catch(err){reject(err);}
  }));
}
function syncPhotoPreview(box){
  const url=safeUrl(box.querySelector('input[type=url]').value),img=box.querySelector('img');
  img.hidden=!url;if(url)img.src=url;else img.removeAttribute('src');
  box.querySelector('[data-photo-clear]').hidden=!box.querySelector('input[type=url]').value;
}
function wirePhotoUploads(form){
  const jobs=new Map();
  const stillCurrent=(box,job)=>form.isConnected&&box.isConnected&&activeView==='builder'&&stage===3&&currentUser?.uid===job.uid&&!job.canceled;
  function cancel(box){const job=jobs.get(box);if(job){job.canceled=true;job.task?.cancel();}}
  // Cancel unfinished work if the user leaves or removes a gallery row.
  const observer=new MutationObserver(()=>{
    for(const box of jobs.keys())if(!form.isConnected||!box.isConnected||activeView!=='builder')cancel(box);
    if(!form.isConnected)observer.disconnect();
  });
  observer.observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:['hidden']});
  form.addEventListener('click',e=>{
    const box=e.target.closest('[data-photo-upload]');
    if(e.target.closest('[data-photo-cancel]')&&box)cancel(box);
    if(e.target.closest('[data-photo-clear]')&&box&&!jobs.has(box)){
      const input=box.querySelector('input[type=url]');input.value='';input.dispatchEvent(new Event('input',{bubbles:true}));box.querySelector('.photo-status').textContent='Foto dilepas dari undangan.';
    }
  });
  form.addEventListener('input',e=>{
    if(e.target.matches('.photo-upload input[type=url]'))syncPhotoPreview(e.target.closest('[data-photo-upload]'));
  });
  form.addEventListener('change',async e=>{
    if(!e.target.matches('.photo-file'))return;
    const input=e.target,box=input.closest('[data-photo-upload]'),file=input.files?.[0];input.value='';
    if(!file||jobs.has(box))return;
    const status=box.querySelector('.photo-status'),progress=box.querySelector('progress'),urlInput=box.querySelector('input[type=url]'),cancelButton=box.querySelector('[data-photo-cancel]');
    try{checkPhoto(file);}catch(err){status.textContent=mediaError(err);return;}
    if(!currentUser){status.textContent='Masuk ke akun terlebih dahulu, lalu pilih kembali foto.';openAccount();return;}
    if(!window.firebase?.storage||!MEDIA_STORAGE_BUCKET){status.textContent='Penyimpanan foto belum tersedia. Gunakan URL sebagai cadangan.';return;}
    const job={uid:currentUser.uid,canceled:false,task:null};jobs.set(box,job);box.dataset.uploading='true';
    input.disabled=true;urlInput.readOnly=true;cancelButton.hidden=false;box.querySelector('[data-photo-clear]').disabled=true;progress.hidden=false;progress.removeAttribute('value');
    status.textContent='Mengompresi foto…';
    let localPreview;
    try{
      const blob=await compressPhoto(file);
      if(!stillCurrent(box,job))return;
      localPreview=URL.createObjectURL(blob);const img=box.querySelector('img');img.hidden=false;img.src=localPreview;
      status.textContent='Mengunggah foto…';progress.value=0;
      const storage=window.firebase.app().storage('gs://'+MEDIA_STORAGE_BUCKET);
      const url=await uploadPhotoBlob(storage,job.uid,blob,p=>{progress.value=p;status.textContent='Mengunggah foto… '+p+'%';},task=>job.task=task);
      if(!stillCurrent(box,job))return;
      urlInput.value=url;urlInput.dispatchEvent(new Event('input',{bubbles:true}));status.textContent='Foto berhasil diunggah.';
    }catch(err){if(box.isConnected)status.textContent=mediaError(err);}
    finally{
      if(localPreview)URL.revokeObjectURL(localPreview);
      jobs.delete(box);delete box.dataset.uploading;input.disabled=false;urlInput.readOnly=false;cancelButton.hidden=true;box.querySelector('[data-photo-clear]').disabled=false;progress.hidden=true;
      if(box.isConnected){if(job.canceled)status.textContent='Upload dibatalkan.';syncPhotoPreview(box);}
    }
  });
}
