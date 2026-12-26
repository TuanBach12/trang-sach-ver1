/* Installable GitHub Pages PWA; works at a repository subpath. */
(function(){
  const footer=document.querySelector('#library .footer');
  const row=document.createElement('div');
  row.style.cssText='display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin-top:12px';
  const btn=document.createElement('button');
  btn.textContent='Cài ứng dụng';btn.type='button';
  btn.style.cssText='padding:8px 12px;border-width:1px;font-size:14px;font-weight:650';
  const status=document.createElement('span');
  status.style.cssText='font-size:13px;color:var(--muted)';
  status.textContent='Đang chuẩn bị chế độ ngoại tuyến…';
  row.append(btn,status);footer?.after(row);
  let pendingInstall=null;
  const standalone=()=>window.matchMedia('(display-mode: standalone)').matches||window.navigator.standalone===true;
  function updateInstalled(){if(standalone()){btn.hidden=true}}
  updateInstalled();
  window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();pendingInstall=e;btn.hidden=false;});
  window.addEventListener('appinstalled',()=>{pendingInstall=null;btn.hidden=true;});
  btn.addEventListener('click',async()=>{
    if(pendingInstall){
      const prompt=pendingInstall;pendingInstall=null;
      try{await prompt.prompt();const result=await prompt.userChoice;if(result.outcome==='accepted')btn.hidden=true}catch{}
      return;
    }
    modal('Cài Trang Sách',
      '<p><strong>iPhone / iPad:</strong> Mở bằng Safari, chọn Chia sẻ rồi Thêm vào màn hình chính.</p>'+
      '<p><strong>Android / máy tính:</strong> Mở bằng Chrome hoặc Edge, chọn Cài đặt ứng dụng hoặc Thêm vào màn hình chính trong menu trình duyệt.</p>'+
      '<p class="note">Để dùng ngoại tuyến, hãy đợi ứng dụng báo đã sẵn sàng ngoại tuyến sau lần mở đầu tiên.</p>');
  });
  if('serviceWorker' in navigator && window.isSecureContext){
    navigator.serviceWorker.register('./sw.js',{scope:'./',updateViaCache:'none'})
      .then(()=>navigator.serviceWorker.ready)
      .then(()=>{status.textContent='Sẵn sàng ngoại tuyến.';})
      .catch(()=>{status.textContent='Chưa thể bật chế độ ngoại tuyến. Hãy mở qua HTTPS.';});
  }else{status.textContent='Cần mở qua HTTPS để dùng ngoại tuyến.';}
})();
