import './counter.mjs';
import {prepare, summary, selectWorks} from './data.mjs';
const main=document.querySelector('main');
const page=document.body.dataset.page;
let albums=[];
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const url=a=>'work.html?'+new URLSearchParams({id:a.short||a.id});
const medium=v=>({D:'数字发行',CD:'CD',LP:'黑胶',DVD:'DVD',DLT:'数字录音带','磁带':'磁带'}[v]||v||'未注明');
const date=a=>a.date.replaceAll('-','.');
const storage={get(k){try{return sessionStorage.getItem(k);}catch{return null;}},set(k,v){try{sessionStorage.setItem(k,v);}catch{/* Storage is optional. */}}};
function image(a,{eager=false,full=false,cls=''}={}) {
  const file=typeof a.cover==='string' && !/[\\/]/.test(a.cover) ? a.cover : '';
  if (!file) return `<span class="image-missing">${esc(a.name)}<small>封面尚未收录</small></span>`;
  const original='../covers/'+encodeURIComponent(file);
  return `<img class="${cls}" src="${full?original:'thumbs/'+encodeURIComponent(file)+'.webp'}" data-original="${esc(original)}" alt="《${esc(a.name)}》封面" loading="${eager?'eager':'lazy'}" ${eager?'fetchpriority="high"':''} decoding="async" width="640" height="640">`;
}
// A newly added work does not need a thumbnail to become visible.
document.addEventListener('error',e=>{
  const img=e.target;
  if (!(img instanceof HTMLImageElement)) return;
  if (img.dataset.original && img.getAttribute('src')!==img.dataset.original) {img.src=img.dataset.original;return;}
  const text=document.createElement('span');text.className='image-missing';text.textContent='封面暂未载入';img.replaceWith(text);
},true);
function rating(a,detail=false) {
  const raw=a.rating, num=typeof raw==='number'||typeof raw==='string'&&raw.trim()!==''?Number(raw):NaN;
  const valid=Number.isFinite(num)&&num>=0&&num<=10;
  if(!valid&&!detail)return '';
  const stars=Array.from({length:5},(_,i)=>`<span class="star ${valid&&num>=(i+1)*2?'full':valid&&num>=i*2+0.01?'half':'empty'}"></span>`).join('');
  return `<div class="work-rating${valid?'':' unrated'}" role="img" aria-label="${valid?'豆瓣评分 '+num.toFixed(1)+' 分，满分 10 分':'暂无评分'}">${detail&&valid?'<span class="rating-source">豆瓣评分</span>':''}<span class="rating-stars" aria-hidden="true">${stars}</span>${valid?`<span class="rating-num">${num.toFixed(1)}</span>`:'<span class="rating-empty">暂无评分</span>'}</div>`;
}
function card(a,i=0) {
  return `<a class="work-card" href="${esc(url(a))}" aria-label="查看《${esc(a.name)}》"><div class="cover-box">${image(a,{eager:i<4})}<span class="cover-enter" aria-hidden="true">查看作品 <span class="rise">↗</span></span></div><div class="card-caption"><h3>${esc(a.name)}</h3><span class="card-year">${date(a)}</span><p>${esc(a.group)}</p>${rating(a)}</div></a>`;
}
function home() {
  const s=summary(albums), latest=albums[0];
  if (!latest) {main.innerHTML='<div class="empty-state"><h1>作品展</h1><p>作品资料尚未收录。</p></div>';return;}
  const recent=albums.slice(1,5);
  const ascending=[...albums].reverse();
  const decades=[...new Set(ascending.map(a=>Math.floor(a.year/10)*10))];
  main.innerHTML=`
    <section class="home-hero section-wrap">
      <div class="hero-intro"><p class="eyebrow">非官方作品档案 <span> / </span> DOU WEI GALLERY</p><h1>窦唯<span>作品展</span></h1><p class="hero-note">作品还在继续，故事未有终章。</p><a class="text-link hero-link" href="works.html?sort=asc">从最初的作品开始 <span>↗</span></a><div class="hero-meta"><span><b data-count>${s.count}</b> 部已收录作品</span><span>${s.first} — ${s.last}</span></div></div>
      <figure class="feature"><div class="feature-label"><span class="eyebrow">最新发行</span><span class="serial">${date(latest)}</span></div><a class="feature-link" href="${esc(url(latest))}"><div class="feature-cover">${image(latest,{eager:true})}</div><figcaption><div><h2 data-latest>${esc(latest.name)}</h2><p>${esc(latest.group)} · ${esc(latest.type||'作品')} · ${esc(medium(latest.medium))}</p></div><span class="feature-arrow" aria-hidden="true">↗</span></figcaption></a></figure>
    </section>
    <section class="recent section-wrap" aria-labelledby="recent-title"><div class="section-heading"><div><span class="eyebrow">01 / RECENT RELEASES</span><h2 id="recent-title">近作</h2></div><a class="text-link" href="works.html?sort=desc">查看全部作品 ↗</a></div><div class="recent-grid">${recent.map(card).join('')}</div></section>
    <section class="time-exhibit section-wrap" aria-labelledby="time-title"><div class="section-heading"><div><span class="eyebrow">02 / THROUGH THE YEARS</span><div class="time-title-row"><h2 id="time-title">往年作品</h2><button type="button" class="album-share decade-refresh" data-refresh-decades><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M20 7h-5m5 0V2M4 17h5m-5 0v5"/><path d="M20 7a8 8 0 0 0-14-2M4 17a8 8 0 0 0 14 2"/></svg><span>换一批</span></button></div></div><p class="section-note">每个年代，随手翻一张。</p></div><div class="decades">${decades.map(d=>{
      const items=ascending.filter(a=>a.year>=d&&a.year<d+10), a=items[0];
      return `<a class="decade" href="works.html?${new URLSearchParams({year:String(d)+'s',sort:'asc'})}"><div class="decade-head"><h3>${d}<small>s</small></h3><span>${items.length} 部作品 <span class="rise" aria-hidden="true">↗</span></span></div><div class="decade-image">${image(a)}</div><p>${esc(a.name)} <span>${a.year}</span></p></a>`;
    }).join('')}</div><p class="small-note">年代封面可点击「换一批」随机切换；数量按当前档案统计。</p></section>
    <section class="about section-wrap" id="about"><div><span class="eyebrow">03 / ABOUT THIS GALLERY</span><h2>记录窦唯历年<br>公开发行的作品。</h2></div><div class="about-body"><blockquote>未能尽数收录，亦无所憾。</blockquote><p>许多作品没有说明、评分或歌词，我们也无从得知创作的动机与背后的故事。也许听众能得到的，本就只有作品本身。这里不替那些留白作解释。</p><p>这些年，作品仍在陆续发布，发布的地方却未必固定。每次发布时，及时记录一笔。毕竟今日俯拾即是的信息，来日未必还有迹可循。</p><p>也很感谢窦先生，让我看到了某种生活状态的可能性。</p><hr><p class="about-boundary">本页面为非官方、非商业性的作品展示，不提供音频、试听、下载或流媒体跳转。封面与原始作品介绍的权利归相应权利人。</p></div></section>`;
  const decadeItems=decades.map(d=>ascending.filter(a=>a.year>=d&&a.year<d+10));
  const displayed=decadeItems.map(items=>items[0]);
  const decadeCards=main.querySelectorAll('.decade');
  main.querySelector('[data-refresh-decades]').addEventListener('click',()=>{
    decadeItems.forEach((items,i)=>{
      const choices=items.filter(a=>a.id!==displayed[i].id);
      if(!choices.length)return;
      const a=choices[Math.floor(Math.random()*choices.length)];
      displayed[i]=a;
      const card=decadeCards[i];
      card.querySelectorAll('.previous-art').forEach(el=>el.remove());
      const art=card.querySelector('.decade-image'), caption=card.querySelector('p');
      const fade=!matchMedia('(prefers-reduced-motion: reduce)').matches;
      const previous=[];
      if(fade){
        const label=document.createElement('div');
        label.className='old-caption';
        label.innerHTML=caption.innerHTML;
        previous.push(art.cloneNode(true),label);
      }
      art.innerHTML=image(a,{eager:true});
      caption.innerHTML=`${esc(a.name)} <span>${a.year}</span>`;
      previous.forEach((old,j)=>{
        const current=j?caption:art;
        old.classList.add('previous-art');
        old.setAttribute('aria-hidden','true');
        current.after(old);
        old.style.top=current.offsetTop+'px';
        old.style.left=current.offsetLeft+'px';
        old.addEventListener('animationend',()=>old.remove(),{once:true});
      });
    });
  });
}
function works() {
  const s=summary(albums), params=new URLSearchParams(location.search);
  const state={q:params.get('q')||'',year:params.get('year')||'',group:params.get('group')||'',sort:params.get('sort')==='asc'?'asc':'desc',view:params.get('view')==='wall'?'wall':'gallery'};
  const years=[...new Set(albums.map(a=>String(a.year)))];
  const groups=[...new Set(albums.map(a=>a.group))].sort((a,b)=>a.localeCompare(b,'zh-CN'));
  main.innerHTML=`<section class="collection-intro section-wrap"><div><p class="eyebrow">THE COLLECTION / ${s.first} — ${s.last}</p><h1>以年为序，作品为章。</h1></div><p><b data-count>${s.count}</b> 部已收录作品<br><span>每一张，都曾经出现。</span></p></section>
    <div class="tools-shell"><form class="tools section-wrap" role="search"><label class="search-field"><span>搜索作品 / 曲目</span><input type="search" name="q" placeholder="输入名称…" value="${esc(state.q)}" autocomplete="off"></label><label>发行年份<select name="year"><option value="">全部年份</option>${years.map(y=>`<option value="${y}" ${state.year===y?'selected':''}>${y}</option>`).join('')}</select></label><label>艺术家 / 组合<select name="group"><option value="">全部艺术家</option>${groups.map(g=>`<option value="${esc(g)}" ${state.group===g?'selected':''}>${esc(g)}</option>`).join('')}</select></label><label>排列<select name="sort"><option value="desc" ${state.sort==='desc'?'selected':''}>由近及远</option><option value="asc" ${state.sort==='asc'?'selected':''}>由远及近</option></select></label><div class="view-switch" role="group" aria-label="展示方式"><button type="button" data-view="gallery">画册</button><button type="button" data-view="wall">封面墙</button></div></form></div>
    <div class="results-bar section-wrap"><p id="result-count" role="status" aria-live="polite"></p><button type="button" class="reset" data-reset>清除筛选 ↺</button></div><div id="collection" class="section-wrap"></div>`;
  const form=main.querySelector('form');
  // Preserve unknown URL filters as explicit no-result scopes, not silently all works.
  for (const key of ['year','group']) {
    if (state[key] && ![...form.elements[key].options].some(o=>o.value===state[key])) {
      const option=new Option(state[key],state[key],true,true);form.elements[key].add(option);
    }
  }
  const render=()=>{
    const selected=selectWorks(albums,state), byYear=new Map();
    for(const a of selected) {if(!byYear.has(a.year))byYear.set(a.year,[]);byYear.get(a.year).push(a);}
    const holder=document.querySelector('#collection');holder.className='section-wrap '+(state.view==='wall'?'wall':'album-gallery');
    document.querySelector('#result-count').textContent=`正在展示 ${selected.length} / ${s.count} 部作品`;
    holder.innerHTML=selected.length?[...byYear].map(([year,items])=>`<section class="year-section" id="year-${year}"><div class="year-heading"><h2>${year}</h2><p>${items.length} 部作品</p><span class="year-line"></span></div><div class="works-grid">${items.map(card).join('')}</div></section>`).join(''):'<div class="empty-state"><h2>这里暂时没有作品。</h2><p>换一个关键词，或清除筛选重新浏览。</p></div>';
    main.querySelectorAll('[data-view]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.view===state.view)));
    const query=new URLSearchParams();for(const [k,v]of Object.entries(state))if(v)query.set(k,v);
    history.replaceState(null,'','works.html?'+query);
  };
  form.addEventListener('submit',e=>e.preventDefault());
  form.addEventListener('input',e=>{if(e.target.name==='q'){state.q=e.target.value;render();}});
  form.addEventListener('change',e=>{if(e.target.name && e.target.name!=='q'){state[e.target.name]=e.target.value;render();}});
  main.querySelectorAll('[data-view]').forEach(b=>b.addEventListener('click',()=>{state.view=b.dataset.view;render();}));
  main.querySelector('[data-reset]').addEventListener('click',()=>{Object.assign(state,{q:'',year:'',group:''});for(const k of ['q','year','group'])form.elements[k].value='';render();});
  main.addEventListener('click',e=>{
    if(!e.target.closest('.work-card'))return;
    history.replaceState({listY:scrollY},'');
    storage.set('dw-gallery-return',location.href);
    storage.set('dw-gallery-scroll',String(scrollY));
  });
  const y=history.state?.listY??Number(params.get('restoreY'));
  render();
  if(Number.isFinite(y)&&y>0){
    history.replaceState({listY:y},'');
    requestAnimationFrame(()=>scrollTo({top:y,behavior:'instant'}));
  }
}
function detail() {
  const id=new URLSearchParams(location.search).get('id'), a=albums.find(a=>a.short===id||a.id===id);
  if(!a){main.innerHTML='<section class="empty-state"><p class="eyebrow">WORK NOT FOUND</p><h1>该详情页面已失效</h1><p>作品资料可能已更正，请回到主页检索。</p><a class="text-link" href="index.html">返回作品展首页 ↗</a></section>';return;}
  document.title=a.name+' · 窦唯作品展';
  const from=document.referrer?new URL(document.referrer):null;
  const list=new URL('works.html',location.href);
  const fromList=from?.origin===list.origin&&from.pathname===list.pathname;
  const adjacent=from?.origin===location.origin&&from.pathname===location.pathname;
  const saved=history.state?.listBack||(fromList?from.href:adjacent?storage.get('dw-detail-back'):null);
  let back='works.html';
  if(saved){
    const target=new URL(saved,location.href);
    if(target.origin===list.origin&&target.pathname===list.pathname){
      if(fromList&&from.href===storage.get('dw-gallery-return'))target.searchParams.set('restoreY',storage.get('dw-gallery-scroll')||'0');
      back=target.pathname+target.search;
    }
  }
  history.replaceState({listBack:back},'');
  storage.set('dw-detail-back',back);
  const i=albums.indexOf(a), earlier=albums[i+1], later=albums[i-1];
  main.innerHTML=`<div class="detail-nav section-wrap"><a class="text-link" data-back href="${esc(back)}">← 返回作品展</a><span class="serial">${a.year} / ${esc(a.group)}</span></div><article class="work-detail section-wrap"><div class="detail-art"><button class="detail-cover" type="button" aria-label="放大《${esc(a.name)}》封面">${image(a,{eager:true,full:true})}<span>查看完整封面 ↗</span></button><p class="art-note">原始封面 · 保留原貌</p></div><div class="detail-copy"><p class="eyebrow">${esc(a.type||'作品')} / ${date(a)}</p><div class="detail-title-row"><h1>${esc(a.name)}</h1><button type="button" class="album-share" aria-label="分享本专辑" title="分享本专辑"><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><circle cx="18" cy="5" r="2"/><circle cx="6" cy="12" r="2"/><circle cx="18" cy="19" r="2"/><path d="m8 11 8-5m-8 7 8 5"/></svg><span>分享</span></button></div><p class="detail-artist">${esc(a.group)}</p>${rating(a,true)}<dl class="metadata"><div><dt>发行日期</dt><dd>${date(a)}</dd></div><div><dt>发行介质</dt><dd>${esc(medium(a.medium))}</dd></div>${Number.isFinite(a.neteaseDigitalPrice)&&a.neteaseDigitalPrice>0?`<div data-digital-price><dt>网易云数字版定价</dt><dd>${a.neteaseDigitalPrice} 元</dd></div>`:''}${a.artist&&a.artist!==a.group?`<div><dt>参与艺术家</dt><dd>${esc(a.artist)}</dd></div>`:''}</dl>
      ${a.tracks.length?`<section class="track-section"><div class="minor-heading"><h2>曲目</h2><span>${a.tracks.length} TRACK${a.tracks.length===1?'':'S'}</span></div><ol class="track-list">${a.tracks.map((t,n)=>`<li><span class="track-no">${esc(t.no??n+1).padStart(2,'0')}</span><span class="track-title">${esc(t.title||'未注明曲名')}</span><time>${esc(t.duration||'—')}</time></li>`).join('')}</ol></section>`:'<p class="small-note">曲目资料尚未收录。</p>'}
      ${a.description?.trim()?`<details class="credits fold"><summary class="minor-heading"><h2>作品资料</h2><span>NOTES &amp; CREDITS</span></summary><div class="credits-text">${esc(a.description.trim())}</div></details>`:''}
      ${a.interpretation?.trim()?`<details class="notes fold"><summary class="minor-heading"><h2>题解</h2><span>READING</span></summary><div class="notes-text">${esc(a.interpretation.trim())}</div></details>`:''}<p class="source-note">以上按现有作品档案整理。原始介绍的具体出处尚待逐条核对；未补写未经证实的创作故事。</p></div></article>
      <nav class="adjacent section-wrap" aria-label="相邻发行作品">${earlier?`<a href="${esc(url(earlier))}"><span>← 较早收录的发行</span><h2>${esc(earlier.name)}</h2><p>${date(earlier)}</p></a>`:'<div></div>'}${later?`<a href="${esc(url(later))}"><span>较晚收录的发行 →</span><h2>${esc(later.name)}</h2><p>${date(later)}</p></a>`:'<div></div>'}</nav>
      <dialog class="lightbox" aria-label="完整封面"><button class="lightbox-close" type="button" aria-label="关闭封面">关闭 ×</button>${image(a,{full:true})}<p>${esc(a.name)}</p></dialog>`;
  const dialog=main.querySelector('dialog');
  main.querySelector('.detail-cover').addEventListener('click',()=>{dialog.showModal();document.body.classList.add('lightbox-open');});
  main.querySelector('.album-share').addEventListener('click',()=>document.dispatchEvent(new CustomEvent('gallery:share-album',{detail:a})));
  main.querySelector('.lightbox-close').addEventListener('click',()=>dialog.close());
  dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close();});
  dialog.addEventListener('close',()=>document.body.classList.remove('lightbox-open'));
}
async function init() {
  try {
    const response=await fetch('../albums.json',{cache:'no-cache'});
    if(!response.ok)throw new Error('HTTP '+response.status);
    albums=prepare(await response.json());
    if(page==='home')home();else if(page==='works')works();else detail();
    if(location.hash==='#about')document.getElementById('about')?.scrollIntoView();
  } catch(error) {
    console.warn('[Gallery] '+error.message);
    main.innerHTML='<section class="empty-state"><p class="eyebrow">ARCHIVE UNAVAILABLE</p><h1>资料暂时未能载入</h1><p>没有用旧数字或占位作品替代。请检查网络后重试。</p><button type="button" class="retry" data-retry>重新载入</button></section>';
    main.querySelector('[data-retry]').addEventListener('click',init);
  }
}
init();
