
(function(){
  const C = window.SHESH;
  const q = (s,root=document)=>root.querySelector(s);
  const grid = q('#grid');
  const pager = q('#pager');
  const nav = q('#cat-nav');
  const search = q('#q');
  const info = q('#filter-info');
  const refresh = q('#refresh');
  const yearEl = document.getElementById('year'); if(yearEl) yearEl.textContent = new Date().getFullYear();

  // build nav
  nav.innerHTML = C.categories.map(c=>`<a href="./?cat=${encodeURIComponent(c)}">${c}</a>`).join('');
  const params = new URLSearchParams(location.search);
  const urlCat = params.get('cat');
  if(urlCat){ [...nav.children].forEach(a=>{ if(a.textContent===urlCat) a.classList.add('active'); }); }

  // state
  let etag=null, cache=[], filtered=[], page=1;

  function skel(n=6){ grid.innerHTML = Array.from({length:n}).map(_=>`<div class="skeleton skel-card"></div>`).join(''); }
  function fmt(d){ try{ return new Date(d).toLocaleString('bn-BD',{dateStyle:'medium', timeStyle:'short'});}catch(_){return d}}
  function safe(s){ return (s||'').replace(/[&<>"']/g, m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[m])); }
  function textOnly(html){ return (html||'').replace(/<[^>]*>/g,' '); }

  async function getNews(){
    const headers = etag ? {'If-None-Match': etag} : {};
    const res = await fetch(C.dataPath,{headers});
    if(res.status===304) return cache;
    if(!res.ok) throw new Error('লোড ব্যর্থ');
    etag = res.headers.get('ETag') || etag;
    const json = await res.json();
    cache = Array.isArray(json)? json : (json.items||[]);
    cache.sort((a,b)=> new Date(b.published_at||b.date) - new Date(a.published_at||a.date));
    return cache;
  }

  function applyFilters(){
    const qv = (search?.value||'').trim();
    let items = cache;
    if(urlCat) items = items.filter(n=> (n.category||'')===urlCat);
    if(qv) items = items.filter(n=> (n.title||'').includes(qv) || (n.summary||'').includes(qv));
    filtered = items;
    page = 1;
    renderPage();
    info.textContent = `${urlCat?('ক্যাটাগরি: '+urlCat+' · '):''}${qv?('সার্চ: '+qv+' · '):''}${items.length} ফলাফল`;
  }

  function card(n){
    const id = encodeURIComponent(n.id);
    const img = n.image_url||n.img||C.imageFallback;
    const dt = n.published_at||n.date;
    const excerpt = textOnly(n.summary||n.content||n.body||'').slice(0,190) + ( (n.summary||n.content||'').length>190?'…':'' );
    return `
    <article class="card" itemscope itemtype="https://schema.org/NewsArticle">
      <a class="media" href="./news.html?id=${id}" aria-label="${safe(n.title)}"><img loading="lazy" src="${img}" alt="${safe(n.title)}"></a>
      <div class="card-body">
        <span class="chip" itemprop="articleSection">${safe(n.category||'সর্বশেষ')}</span>
        <h2 itemprop="headline"><a class="link" href="./news.html?id=${id}">${safe(n.title)}</a></h2>
        <p>${safe(excerpt)}</p>
      </div>
      <div class="card-footer">
        <time class="time" datetime="${new Date(dt).toISOString()}" itemprop="datePublished">${fmt(dt)}</time>
        <a class="link" href="./news.html?id=${id}">বিস্তারিত</a>
      </div>
    </article>`;
  }

  function renderPage(){
    const start=(page-1)*C.pageSize, end=start+C.pageSize;
    const slice = filtered.slice(start,end);
    grid.innerHTML = slice.map(card).join('') || "<p class='muted'>কোনো খবর পাওয়া যায়নি।</p>";
    const pages = Math.max(1, Math.ceil(filtered.length/C.pageSize));
    pager.innerHTML = Array.from({length: pages}).map((_,i)=>`<button ${i+1===page?'class="active"':''} data-p="${i+1}">${i+1}</button>`).join('');
  }

  pager.addEventListener('click', e=>{
    const p = e.target.getAttribute('data-p'); if(!p) return; page = +p; renderPage();
    window.scrollTo({top:0, behavior:'smooth'});
  });
  refresh?.addEventListener('click', ()=>{ etag=null; load(); });
  search?.addEventListener('input', ()=> applyFilters());

  async function load(){
    try{
      skel();
      await getNews();
      applyFilters();
    }catch(e){ grid.innerHTML = "<p class='muted'>খবর লোডে সমস্যা হচ্ছে।</p>"; console.error(e); }
  }

  load();
  setInterval(()=> getNews().then(()=>applyFilters()).catch(()=>{}), C.pollMs);
})();
