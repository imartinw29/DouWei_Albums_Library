import qrcode from './vendor/qrcode.mjs';
// One evergreen site card; album cards use only the public work data.
const SITE='https://imartinw29.github.io/DouWei_Albums_Library/gallery/';
const nav=document.querySelector('.site-header nav');
const trigger=document.createElement('button');
trigger.type='button';trigger.dataset.shareOpen='';trigger.textContent='分享本站';
nav.append(trigger);

const dialog=document.createElement('dialog');
dialog.className='share-dialog';
dialog.setAttribute('aria-label','分享窦唯作品展');
dialog.innerHTML=`<div class="share-shell"><div class="share-head"><div><span class="eyebrow">SHARE THIS GALLERY</span><h2>把作品展，交给下一位听众。</h2></div><button type="button" class="share-close" aria-label="关闭分享">关闭 ×</button></div>
  <img class="share-card-image" alt="窦唯作品展网站名片，含可扫码访问的二维码" width="900" height="1200">
  <p class="share-help">手机长按图片保存，再发给微信好友；也可复制图片后粘贴（取决于浏览器和微信支持）。</p>
  <div class="share-styles" role="group" aria-label="名片样式" hidden></div>
  <div class="share-actions"><button type="button" data-copy-link>复制链接</button><button type="button" data-copy-image>复制图片</button><a class="share-download" download="窦唯作品展-分享名片.png">保存名片 PNG</a></div>
  <div class="share-link"><img class="share-qr" src="share-qr.png" alt="窦唯作品展入口二维码" width="70" height="70"><a href="${SITE}" target="_blank" rel="noopener noreferrer">${SITE}</a></div>
  <p class="share-status" role="status" aria-live="polite"></p></div>`;
document.body.append(dialog);
const card=dialog.querySelector('.share-card-image');
const download=dialog.querySelector('.share-download');
const status=dialog.querySelector('.share-status');
let png=null;
const picker=dialog.querySelector('.share-styles');
const styles=['馆藏版','作品版','海报版'];
let cards=[];
let current={url:SITE,album:null};
function message(text){status.textContent=text;}
function loadImage(source){return new Promise((resolve,reject)=>{
  const img=new Image();img.onload=()=>resolve(img);img.onerror=()=>reject(new Error('QR unavailable'));img.src=source;
});}
function albumUrl(album){return new URL('work.html?'+new URLSearchParams({id:album.short||album.id}),SITE).href;}
function drawQr(url,size,level='H',border=4){
  const qr=qrcode(0,level);qr.addData(url);qr.make();
  const count=qr.getModuleCount(),total=count+2*border;
  const canvas=document.createElement('canvas');canvas.width=canvas.height=size;
  const ctx=canvas.getContext('2d');
  ctx.fillStyle='#fffdf8';ctx.fillRect(0,0,size,size);ctx.fillStyle='#18211d';
  for(let y=0;y<count;y++)for(let x=0;x<count;x++)if(qr.isDark(y,x)){
    const left=Math.round((x+border)*size/total),top=Math.round((y+border)*size/total);
    ctx.fillRect(left,top,Math.round((x+border+1)*size/total)-left,Math.round((y+border+1)*size/total)-top);
  }
  return canvas;
}
function annualLabel(album){
  return Number.isInteger(album.yearNumber) ? `${album.year} 年度第 ${album.yearNumber} 张专辑` : '';
}
function makeAlbumCard(ctx,album,cover,qr){
  ctx.fillStyle='#e9e6de';ctx.font='36px "DW Gallery Serif", "Noto Serif CJK SC", serif';ctx.fillText('兴来每独往，胜事空自知',102,225,380);
  ctx.fillStyle='#b4b5ad';ctx.font='18px sans-serif';ctx.fillText('——收录窦唯自1994年以来的作品',103,281,380);
  ctx.drawImage(qr,647,53,200,200);
  ctx.fillStyle='#b4b5ad';ctx.textAlign='center';ctx.font='19px sans-serif';ctx.fillText('扫码查看本专辑',747,288);
  ctx.textAlign='left';
  ctx.fillStyle='#252722';ctx.fillRect(180,420,540,540);
  if(cover)placeCover(ctx,cover,180,420,540);
  else {ctx.fillStyle='#b4b5ad';ctx.font='32px serif';ctx.textAlign='center';ctx.fillText('封面暂未载入',450,670);}
  ctx.textAlign='center';ctx.fillStyle='#e9e6de';ctx.font='37px "DW Gallery Serif", "Noto Serif CJK SC", serif';ctx.fillText('《'+album.name+'》',450,1005,696);
  ctx.fillStyle='#b4b5ad';ctx.font='21px sans-serif';ctx.fillText(album.date.replaceAll('-','.')+'  /  '+album.group,450,1039,696);
  ctx.fillText(annualLabel(album),450,1069,696);
  ctx.textAlign='center';ctx.font='19px sans-serif';ctx.fillText('imartinw29.github.io/DouWei_Albums_Library/gallery/',450,1102,696);
  ctx.font='17px sans-serif';ctx.fillText('非官方整理 · 不提供音频或下载',450,1131,696);
  return qr;
}
function placeCover(ctx,cover,x,y,side){
  const scale=side/Math.max(cover.width,cover.height);
  const w=cover.width*scale,h=cover.height*scale;
  ctx.drawImage(cover,x+(side-w)/2,y+(side-h)/2,w,h);
}

function drawEdition(ctx,album,cover,qr,index){
  const paper='#eeeae1',muted='#b9b9ac';
  function line(text,x,y,size,width,color=paper,center=false,serif=false){
    ctx.textAlign=center?'center':'left';ctx.fillStyle=color;
    const font=serif?'"DW Gallery Serif", "Noto Serif CJK SC", serif':'sans-serif';
    ctx.font=`${size}px ${font}`;
    const fit=Math.max(24,Math.floor(size*width/Math.max(width,ctx.measureText(text).width)));
    if(fit<size)ctx.font=`${fit}px ${font}`;
    ctx.fillText(text,x,y,width);
  }
  const date=album.date.replaceAll('-','.');
  const mark='D O U  W E I   /   W O R K S';
  ctx.strokeStyle='#78796e';ctx.lineWidth=2;
  if(index===1){
    line(mark,64,94,27,740,muted);
    if(cover)placeCover(ctx,cover,64,146,772);
    line(album.name,64,986,60,568,paper,false,true);
    line(`${date}  /  ${album.group}`,66,1036,29,560,muted);
    line(annualLabel(album),66,1076,27,560,muted);
    ctx.fillStyle='#55584e';ctx.fillRect(64,1104,558,2);
    line('窦唯 · 作品展',64,1151,24,550,muted);
    ctx.drawImage(qr,636,950,200,200);
  }else{
    // Extend the upper edge into the masthead without cropping the artwork.
    if(cover){
      ctx.drawImage(cover,0,0,cover.width,1,0,0,900,80);
      placeCover(ctx,cover,0,80,900);
    }
    const pixels=ctx.getImageData(0,0,900,1).data;
    let r=0,g=0,b=0;
    for(let i=0;i<pixels.length;i+=4){r+=pixels[i];g+=pixels[i+1];b+=pixels[i+2];}
    ctx.fillStyle=`rgb(${r/900},${g/900},${b/900})`;ctx.fillRect(0,0,900,80);
    line(mark,54,50,24,790,(r*.299+g*.587+b*.114)/900>149?'#191916':'#fffdf6');
    line(album.name,52,1054,52,605,paper,false,true);
    line(`${date}  ·  窦唯作品展`,54,1105,27,600,muted);
    line(annualLabel(album),54,1147,27,600,muted);
    ctx.drawImage(qr,670,990,200,200);
  }
  if(!cover)line('封面暂未载入',450,600,32,600,muted,true);
}

async function makeCard({album},cover,code,index){
  await document.fonts.ready;
  const canvas=document.createElement('canvas');canvas.width=900;canvas.height=1200;
  const ctx=canvas.getContext('2d');
  if(!ctx)throw new Error('Canvas unavailable');
  ctx.fillStyle='#111210';ctx.fillRect(0,0,900,1200);
  if(album && index){
    drawEdition(ctx,album,cover,code,index);
    return encode(canvas);
  }
  if(album){
    try{
      const portrait=await loadImage(new URL('../photo/douwei-stage-share.jpg',import.meta.url).href);
      const height=portrait.height*900/portrait.width;
      ctx.save();ctx.globalAlpha=0.28;ctx.filter='grayscale(1)';
      ctx.drawImage(portrait,0,0,900,height);ctx.restore();
      const fade=ctx.createLinearGradient(0,180,0,820);
      fade.addColorStop(0,'rgba(17,18,16,0)');fade.addColorStop(1,'#111210');
      ctx.fillStyle=fade;ctx.fillRect(0,180,900,Math.max(height,820)-180);
    }catch(error){console.warn('[Share] Album portrait unavailable; using plain background.',error);}
  }
  if(!album){
    // Keep the portrait atmospheric; the QR and all text remain fully opaque.
    try{
      const portrait=await loadImage(new URL('../photo/douwei-recording.jpg',import.meta.url).href);
      const scale=Math.max(900/portrait.width,1200/portrait.height);
      ctx.save();ctx.beginPath();ctx.rect(53,53,794,1094);ctx.clip();
      ctx.globalAlpha=0.15;ctx.filter='grayscale(1)';
      ctx.drawImage(portrait,(900-portrait.width*scale)/2,0,portrait.width*scale,portrait.height*scale);
      ctx.restore();
      const fade=ctx.createLinearGradient(0,650,0,1148);
      fade.addColorStop(0,'rgba(17,18,16,0)');fade.addColorStop(1,'#111210');
      ctx.fillStyle=fade;ctx.fillRect(53,650,794,498);
    }catch(error){console.warn('[Share] Portrait unavailable; using plain background.',error);}
  }
  ctx.strokeStyle='#55584e';ctx.lineWidth=2;
  ctx.strokeRect(52,52,796,1096);
  ctx.fillStyle='#aeb1a4';ctx.font='25px Georgia, serif';ctx.fillText('DOU WEI  /  WORKS',102,142);
  if(album){
    makeAlbumCard(ctx,album,cover,code);
    return encode(canvas);
  }
  const qr=code;
  ctx.fillStyle='#e9e6de';ctx.font='55px "DW Gallery Serif", "Noto Serif CJK SC", serif';
  ctx.fillText('山水有声，岁月无言',102,300,696);
  ctx.fillStyle='#b4b5ad';ctx.font='28px sans-serif';
  ctx.fillText('——收录窦唯自1994年以来的作品',103,385,696);
  // Same compact QR size as album cards, centered above the scan caption.
  ctx.drawImage(qr,350,830,200,200);
  ctx.fillStyle='#b4b5ad';ctx.textAlign='center';ctx.font='21px sans-serif';ctx.fillText('扫码进入作品展',450,1058,696);
  ctx.font='19px sans-serif';ctx.fillText('imartinw29.github.io/DouWei_Albums_Library/gallery/',450,1102,696);
  ctx.font='17px sans-serif';ctx.fillText('非官方作品资料整理 · 不提供音频或下载',450,1131);
  return encode(canvas);
}
function encode(canvas){
  return new Promise((resolve,reject)=>canvas.toBlob(blob=>blob?resolve(blob):reject(new Error('PNG unavailable')),'image/png'));
}
function clearCards(){
  for(const item of cards)URL.revokeObjectURL(item.url);
  cards=[];png=null;picker.replaceChildren();picker.hidden=true;
  card.removeAttribute('src');download.removeAttribute('href');
}
function selectEdition(i){
  const item=cards[i];png=item.blob;card.src=download.href=item.url;
  const name=current.album?.name.replace(/[\\/:*?"<>|]/g,'_');
  download.download=name?`${name}-窦唯作品展${i?'-'+styles[i]:''}.png`:'窦唯作品展-分享名片.png';
  card.alt=name?`${name} · ${styles[i]}，含作品二维码`:'窦唯作品展网站名片，含可扫码访问的二维码';
  [...picker.children].forEach((button,j)=>button.setAttribute('aria-pressed',String(j===i)));
  message('名片已生成。');
}
dialog.addEventListener('close',()=>{current=null;clearCards();});
async function openShare(album=null){
  current={url:album?albumUrl(album):SITE,album};
  dialog.querySelector('.share-head h2').textContent=album?'分享《'+album.name+'》':'把作品展，交给下一位听众。';
  dialog.querySelector('.share-link a').href=current.url;
  dialog.querySelector('.share-link a').textContent=current.url;
  const request=current;
  clearCards();dialog.scrollTop=0;
  message('正在生成名片…');dialog.showModal();
  const small=dialog.querySelector('.share-qr');small.removeAttribute('src');
  try{
    const code=drawQr(request.url,200,'L',4);
    small.src=code.toDataURL('image/png');
    const file=album?.cover;
    let cover=null;
    if(typeof file==='string' && file && !/[\\/]/.test(file)){
      cover=await loadImage(new URL('../covers/'+encodeURIComponent(file),import.meta.url).href).catch(()=>null);
    }
    const blobs=await Promise.all((album?styles:['']).map((_,i)=>makeCard(request,cover,code,i)));
    if(request!==current || !dialog.open)return;
    cards=blobs.map(blob=>({blob,url:URL.createObjectURL(blob)}));
    if(album){
      cards.forEach((item,i)=>{
        const button=document.createElement('button'),thumb=new Image();
        button.type='button';thumb.alt='';thumb.src=item.url;
        button.append(thumb,styles[i]);button.onclick=()=>selectEdition(i);picker.append(button);
      });
      picker.hidden=false;
    }
    selectEdition(0);
  }catch(error){
    if(request!==current)return;
    clearCards();message('名片生成失败，请使用下方链接。');console.warn('[Share]',error);
  }
}
document.addEventListener('click',event=>{if(event.target.closest('[data-share-open]'))openShare();});
document.addEventListener('gallery:share-album',event=>openShare(event.detail));
dialog.querySelector('.share-close').addEventListener('click',()=>dialog.close());
dialog.addEventListener('click',event=>{if(event.target===dialog)dialog.close();});
dialog.querySelector('[data-copy-link]').addEventListener('click',async()=>{
  try{await navigator.clipboard.writeText(current.url);message('链接已复制。');}
  catch{message('浏览器不允许复制，请长按下方链接复制。');}
});
dialog.querySelector('[data-copy-image]').addEventListener('click',async()=>{
  if(!png){message('图片尚未生成，请用下方链接或二维码。');return;}
  try{
    if(!navigator.clipboard?.write || !window.ClipboardItem)throw new Error('Image clipboard unsupported');
    await navigator.clipboard.write([new ClipboardItem({'image/png':png})]);
    message('图片已复制；若微信不支持粘贴，请保存名片后发送。');
  }catch{message('当前浏览器不支持复制图片，请长按图片保存或点击「保存名片 PNG」。');}
});
