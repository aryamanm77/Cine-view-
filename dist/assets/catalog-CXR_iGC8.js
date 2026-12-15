import{q as I,c as N,u as f,a as y,i as o,n as T,v as A,w as C,p as B,k as P,b as E,l as j,x as D}from"./ui-B5_2vkOm.js";import{c as H}from"./trailers-D7nwF9sB.js";const b=document.body.dataset.page==="index",z=document.querySelector("#main"),M=I(B,{id:"",title:""}),l=[f[0],f[1],f[2]];let c=0;const q=new URLSearchParams(location.search);let i=["theatres","upcoming"].includes(q.get("status"))?q.get("status"):"now";const h=new Map;N(b?"home":"movies");z.innerHTML=`
  ${b?`<section class="hero" aria-roledescription="carousel" aria-label="Featured movies">
    <div class="hero-images">${l.map((e,a)=>`<img class="hero-image" data-poster="${y(e)}" src="${y(e,!0)}" alt="" ${a?'hidden loading="lazy"':'fetchpriority="high"'}>`).join("")}</div>
    <div class="hero-veil"></div>
    <div class="shell hero-inner">
      <div id="hero-copy" class="hero-copy" aria-live="polite"></div>
      <div class="hero-controls">
        <div class="hero-dots" aria-label="Featured slides">${l.map((e,a)=>`<button class="hero-dot" data-slide="${a}" aria-label="${e.title}"></button>`).join("")}</div>
        <div class="hero-arrows"><button data-direction="-1" aria-label="Previous featured movie">${o("chevron-left")}</button><button data-direction="1" aria-label="Next featured movie">${o("chevron-right")}</button></div>
      </div>
    </div>
  </section>`:""}
  <section class="shell lineup" id="lineup">
    ${b?"":'<h1 class="display">Movies</h1>'}
    <div class="section-heading">
      <div class="lineup-tabs">
        <button data-status="now">Top 30</button><button data-status="theatres">In theatres</button><button data-status="upcoming">Coming soon</button>
        <span id="film-count" class="sr-only" role="status"></span>
      </div>
      <button class="filters-toggle icon-button" aria-label="Search and filter movies" aria-expanded="false" aria-controls="filters">${o("sliders-horizontal")}</button>
      <div id="filters" class="lineup-filters" aria-label="Film filters">
        <label class="search-control">${o("search")}<input type="search" id="query" placeholder="Search movies" aria-label="Search movies"></label>
        <label class="select-control"><select id="genre" aria-label="Genre"><option value="">Genres</option>${[...new Set([...f.flatMap(e=>[e.genre,e.secondary]),"New release"])].sort().map(e=>`<option>${e}</option>`).join("")}</select>${o("chevron-down")}</label>
        <label class="select-control"><select id="language" aria-label="Language"><option value="">Languages</option>${[...new Set(f.flatMap(T))].sort().map(e=>`<option>${e}</option>`).join("")}</select>${o("chevron-down")}</label>
      </div>
    </div>
    <div id="filter-summary" hidden><span></span><button type="button" id="clear-filters">Clear filters ${o("x")}</button></div>
    <div id="release-source" class="source-note" hidden><span></span><a target="_blank" rel="noopener noreferrer" href="${M.inox||M.search()}">Local showtimes ${o("arrow-up-right")}</a></div>
    <div class="poster-grid" id="posters"></div>
  </section>
  <section class="experience"><div class="shell experience-inner">
    <span class="experience-icon">${o("armchair")}</span>
    <div><p class="eyebrow"><span></span> 3D CINEMA</p><h2 class="display">Preview your seat</h2><p>Look around the auditorium and play the trailer from your chosen seat.</p></div>
    <a class="button button-primary" href="./booking.html">${o("box")} Explore in 3D ${o("arrow-up-right")}</a>
  </div></section>`;const v=document.querySelector(".filters-toggle");v.addEventListener("click",()=>{v.setAttribute("aria-expanded",v.getAttribute("aria-expanded")!=="true")});function S(){const e=l[c],a=H(e);document.querySelectorAll(".hero-image").forEach((s,n)=>s.hidden=n!==c),document.querySelectorAll(".hero-dot").forEach((s,n)=>s.setAttribute("aria-pressed",n===c)),document.querySelector(".hero").dataset.film=e.id,document.querySelector("#hero-copy").innerHTML=`
    <p class="hero-label"><span></span> Featured film</p>
    <h1>${e.title}${e.subtitle?` <small>${e.subtitle}</small>`:""}</h1>
    <p class="hero-meta"><span class="rating">${e.format}</span>${j(e).map(s=>`<span>${s.replace(" / ",", ")}</span>`).join("<b></b>")}</p>
    <div class="hero-actions"><a class="button button-primary" href="./movie-details.html?film=${e.id}#showtimes">${o("ticket")} Book tickets</a>
    <a class="button button-ghost" href="./movie-details.html?film=${e.id}${a?"#trailer":""}">${o(a?"play":"arrow-up-right")} ${a?"Watch trailer":"Film details"}</a></div>
    <a class="hero-preview" href="./booking.html?film=${e.id}">${o("armchair")} Preview seats in 3D ${o("arrow-right")}</a>`,E()}const L=["query","genre","language"];for(const e of L){const a=document.getElementById(e);a.value=q.get(e)||"",a.value||(a.value="")}const m=document.querySelector("#posters"),F=document.querySelector("#filter-summary");document.querySelector("#clear-filters").addEventListener("click",()=>{for(const a of L)document.getElementById(a).value="";p();const e=document.querySelector("#query");(e.offsetWidth?e:v).focus()});function p(){const e=document.querySelector("#query").value.trim().toLowerCase(),a=document.querySelector("#genre").value,s=document.querySelector("#language").value;v.classList.toggle("filtered",!!(e||a||s));const n=A()[i],d=document.querySelector("#release-source");if(d.hidden=i==="now",!d.hidden){const t=C.updated?new Intl.DateTimeFormat("en-IN",{day:"numeric",month:"short",hour:"numeric",minute:"numeric"}).format(C.updated):"",r=t?"Bollywood Hungama · Checked "+t:"Saved selection · Check current availability";d.querySelector("span").textContent=r+(i==="theatres"?" · National selection. Check times in "+B+".":""),d.querySelector("a").hidden=i!=="theatres"}const $=n.filter(t=>P(t).toLowerCase().includes(e)&&(!a||[t.genre,t.secondary].includes(a))&&(!s||T(t).includes(s)));document.querySelectorAll("[data-status]").forEach(t=>t.setAttribute("aria-pressed",t.dataset.status===i)),document.querySelector("#film-count").textContent=`${$.length} ${$.length===1?"film":"films"}`;const x=[e,a,s].filter(Boolean);F.hidden=!x.length,F.querySelector("span").textContent=document.querySelector("#film-count").textContent+" · "+x.join(" / ");const u=new URL(location.href);for(const t of L){const r=document.getElementById(t).value;r?u.searchParams.set(t,r):u.searchParams.delete(t)}if(i==="now"?u.searchParams.delete("status"):u.searchParams.set("status",i),u.href!==location.href)try{history.replaceState(history.state,"",u)}catch(t){if(t.name!=="SecurityError")throw t}const w=$.map(t=>{const r=JSON.stringify([i,t.id,t.title,t.format,t.release,y(t),t.genre,t.language,t.year]);if(!h.has(r)){const g=document.createElement("template");g.innerHTML=`    <article class="poster-card">
      <a class="poster-image" href="./movie-details.html?film=${t.id}" aria-label="View ${t.title}">
        <img src="${y(t)}" alt="" decoding="async" loading="lazy" width="445" height="665">
        <span class="format-chip">${i==="upcoming"?t.release:t.format}</span>

      </a>
      <div class="poster-copy"><div><h3><a href="./movie-details.html?film=${t.id}">${t.title}</a></h3><p>${[t.genre,t.language,t.year].filter(Boolean).join(" · ")}</p></div>
      <a class="poster-action" href="./movie-details.html?film=${t.id}${i!=="upcoming"?"#showtimes":""}" aria-label="${i!=="upcoming"?"Find showtimes for":"View details for"} ${t.title}">${o("arrow-up-right")}</a></div>
    </article>`,h.set(r,g.content.firstElementChild)}return h.get(r)});if(!w.length)m.innerHTML='<div class="empty-state"><h3>No films match those filters.</h3><p>Try a different title, genre or language.</p></div>';else{const t=new Set(w);for(const r of Array.from(m.children))t.has(r)||r.remove();w.forEach((r,g)=>{m.children[g]!==r&&m.insertBefore(r,m.children[g]||null)})}for(const[t,r]of h){if(h.size<=90)break;r.isConnected||h.delete(t)}E(m)}if(b){document.querySelector(".hero-controls").addEventListener("click",s=>{const n=s.target.closest("button");n&&(c=n.dataset.slide!==void 0?Number(n.dataset.slide):(c+Number(n.dataset.direction)+l.length)%l.length,S())});let e;const a=document.querySelector(".hero");a.addEventListener("touchstart",s=>{e=s.touches.length===1?s.touches[0]:null},{passive:!0}),a.addEventListener("touchend",s=>{if(!e)return;const n=s.changedTouches[0].clientX-e.clientX,d=s.changedTouches[0].clientY-e.clientY;Math.abs(n)>55&&Math.abs(n)>2*Math.abs(d)&&(c=(c+(n<0?1:-1)+l.length)%l.length,S()),e=null},{passive:!0}),S()}document.querySelector(".lineup-tabs").addEventListener("click",e=>{e.target.dataset.status&&(i=e.target.dataset.status,p())});document.querySelector("#query").addEventListener("input",p);for(const e of["genre","language"])document.getElementById(e).addEventListener("change",p);E();p();function k(){document.hidden||D(p)}k();document.addEventListener("visibilitychange",k);setInterval(k,3600*1e3);
