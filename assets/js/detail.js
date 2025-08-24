
(function(){
  const C = window.SHESH;
  const params = new URLSearchParams(location.search);
  const id = params.get('id');
  const wrap = document.getElementById('detail');
  const nav = document.getElementById('cat-nav');
  nav.innerHTML = C.categories.map(c=>`<a href="./?cat=${encodeURIComponent(c)}">${c}</a>`).join('');
  const yearEl = document.getElementById('year'); if(yearEl) yearEl.textContent = new Date().getFullYear();

  function fmt(d){ try{ return new Date(d).toLocaleString('bn-BD',{dateStyle:'medium', timeStyle:'short'});}catch(_){return d}}
  function safe(s){ return (s||'').replace(/[&<>"']/g, m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[m])); }
  function sanitize(html){
    return (html||'').replace(/<(script|style|iframe)[^>]*>.*?<\/\1>/gsi,'').replace(/on\w+\s*=\s*"[^"]*"/gi,'');
  }

  async function load(){
    try{
      const res = await fetch(C.dataPath);
      const data = await res.json();
      const n = data.find(x=> String(x.id)===String(id));
      if(!n){ wrap.innerHTML = "<div class='content'><h1>খবর পাওয়া যায়নি</h1></div>"; return; }
      const img = n.image_url||n.img||C.imageFallback;
      const dt = n.published_at||n.date;
      const canonical = location.origin + location.pathname.replace('news.html','news.html') + `?id=${encodeURIComponent(n.id)}`;

      wrap.innerHTML = `
        <div class="hero"><img src="${img}" alt="${safe(n.title)}" loading="eager"></div>
        <div class="content">
          <h1 itemprop="headline">${safe(n.title)}</h1>
          <div class="meta">
            <time itemprop="datePublished" datetime="${new Date(dt).toISOString()}">${fmt(dt)}</time>
            <span>·</span>
            <span class="chip">${safe(n.category||'সর্বশেষ')}</span>
          </div>
          <div itemprop="articleBody">${sanitize(n.content||n.body||'')}</div>
          ${n.source_url? `<p><a class="link" href="${n.source_url}" target="_blank" rel="noopener">মূল সূত্র</a></p>`:''}
          <script type="application/ld+json">${JSON.stringify({
            "@context":"https://schema.org",
            "@type":"NewsArticle",
            "headline": n.title,
            "datePublished": dt,
            "dateModified": n.updated_at||dt,
            "articleSection": n.category,
            "image": n.image_url?[n.image_url]:undefined,
            "mainEntityOfPage": canonical,
            "author": {"@type":"Organization","name":"Shesh News"},
            "publisher": {"@type":"Organization","name":"Shesh News"}
          })}</script>
        </div>
      `;

      // share links
      const fb = document.getElementById('share-fb');
      const x = document.getElementById('share-x');
      const wa = document.getElementById('share-wa');
      if(fb) fb.href = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(canonical)}`;
      if(x) x.href = `https://twitter.com/intent/tweet?url=${encodeURIComponent(canonical)}&text=${encodeURIComponent(n.title)}`;
      if(wa) wa.href = `https://api.whatsapp.com/send?text=${encodeURIComponent(n.title+' '+canonical)}`;
    }catch(e){
      wrap.innerHTML = "<div class='content'><p>লোডে ত্রুটি</p></div>"; console.error(e);
    }
  }

  load();
})();
