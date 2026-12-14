import{q as I,c as N,u as f,a as y,i as n,n as T,v as A,w as C,p as B,k as j,b as L,l as P,x as H}from"./ui-BOOj8Ro5.js";import{c as z}from"./trailers-D7nwF9sB.js";const b=document.body.dataset.page==="index",D=document.querySelector("#main"),M=I(B,{id:"",title:""}),l=[f[0],f[1],f[2]];let c=0;const q=new URLSearchParams(location.search);let i=["theatres","upcoming"].includes(q.get("status"))?q.get("status"):"now";const h=new Map;N(b?"home":"movies");D.innerHTML=`
  ${b?`<section class="hero" aria-roledescription="carousel" aria-label="Featured movies">
    <div class="hero-images">${l.map((e,a)=>`<img class="hero-image" data-poster="${y(e)}" src="${y(e,!0)}" alt="" ${a?'hidden loading="lazy"':'fetchpriority="high"'}>`).join("")}</div>
    <div class="hero-veil"></div>
    <div class="shell hero-inner">
      <div id="hero-copy" class="hero-copy" aria-live="polite"></div>
      <div class="hero-controls">
        <div class="hero-dots" aria-label="Featured slides">${l.map((e,a)=>`<button class="hero-dot" data-slide="${a}" aria-label="${e.title}"></button>`).join("")}</div>
        <div class="hero-arrows"><button data-direction="-1" aria-label="Previous featured movie">${n("chevron-left")}</button><button data-direction="1" aria-label="Next featured movie">${n("chevron-right")}</button></div>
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
      <button class="filters-toggle icon-button" aria-label="Search and filter movies" aria-expanded="false" aria-controls="filters">${n("sliders-horizontal")}</button>
      <div id="filters" class="lineup-filters" aria-label="Film filters">
        <label class="search-control">${n("search")}<input type="search" id="query" placeholder="Search movies" aria-label="Search movies"></label>
        <label class="select-control"><select id="genre" aria-label="Genre"><option value="">Genres</option>${[...new Set([...f.flatMap(e=>[e.genre,e.secondary]),"New release"])].sort().map(e=>`<option>${e}</option>`).join("")}</select>${n("chevron-down")}</label>
        <label class="select-control"><select id="language" aria-label="Language"><option value="">Languages</option>${[...new Set(f.flatMap(T))].sort().map(e=>`<option>${e}</option>`).join("")}</select>${n("chevron-down")}</label>
      </div>
    </div>
    <div id="filter-summary" hidden><span></span><button type="button" id="clear-filters">Clear filters ${n("x")}</button></div>
    <div id="release-source" class="source-note" hidden><span></span><a target="_blank" rel="noopener noreferrer" href="${M.inox||M.search()}">Local showtimes ${n("arrow-up-right")}</a></div>
    <div class="poster-grid" id="posters"></div>
  </section>
  <section class="experience"><div class="shell experience-inner">
    <span class="experience-icon">${n("armchair")}</span>
    <div><p class="eyebrow"><span></span> 3D CINEMA</p><h2 class="display">Preview your seat</h2><p>Look around the auditorium and play the trailer from your chosen seat.</p></div>
    <a class="button button-primary" href="./booking.html">${n("box")} Explore in 3D ${n("arrow-up-right")}</a>
  </div></section>`;const v=document.querySelector(".filters-toggle");v.addEventListener("click",()=>{v.setAttribute("aria-expanded",v.getAttribute("aria-expanded")!=="true")});function w(){const e=l[c],a=z(e);document.querySelectorAll(".hero-image").forEach((s,r)=>s.hidden=r!==c),document.querySelectorAll(".hero-dot").forEach((s,r)=>s.setAttribute("aria-pressed",r===c)),document.querySelector(".hero").dataset.film=e.id,document.querySelector("#hero-copy").innerHTML=`
    <p class="hero-label"><span></span> Featured film</p>
    <h1>${e.title}${e.subtitle?` <small>${e.subtitle}</small>`:""}</h1>
    <p class="hero-meta"><span class="rating">${e.format}</span>${P(e).map(s=>`<span>${s.replace(" / ",", ")}</span>`).join("<b></b>")}</p>
    <div class="hero-actions"><a class="button button-primary" href="./movie-details.html?film=${e.id}#showtimes">${n("ticket")} Book tickets</a>
    <a class="button button-ghost" href="./movie-details.html?film=${e.id}${a?"#trailer":""}">${n(a?"play":"arrow-up-right")} ${a?"Watch trailer":"Film details"}</a></div>`,L()}const E=["query","genre","language"];for(const e of E){const a=document.getElementById(e);a.value=q.get(e)||"",a.value||(a.value="")}const m=document.querySelector("#posters"),F=document.querySelector("#filter-summary");document.querySelector("#clear-filters").addEventListener("click",()=>{for(const a of E)document.getElementById(a).value="";p();const e=document.querySelector("#query");(e.offsetWidth?e:v).focus()});function p(){const e=document.querySelector("#query").value.trim().toLowerCase(),a=document.querySelector("#genre").value,s=document.querySelector("#language").value;v.classList.toggle("filtered",!!(e||a||s));const r=A()[i],d=document.querySelector("#release-source");if(d.hidden=i==="now",!d.hidden){const t=C.updated?new Intl.DateTimeFormat("en-IN",{day:"numeric",month:"short",hour:"numeric",minute:"numeric"}).format(C.updated):"",o=t?"Bollywood Hungama · Checked "+t:"Saved selection · Check current availability";d.querySelector("span").textContent=o+(i==="theatres"?" · National selection. Check times in "+B+".":""),d.querySelector("a").hidden=i!=="theatres"}const $=r.filter(t=>j(t).toLowerCase().includes(e)&&(!a||[t.genre,t.secondary].includes(a))&&(!s||T(t).includes(s)));document.querySelectorAll("[data-status]").forEach(t=>t.setAttribute("aria-pressed",t.dataset.status===i)),document.querySelector("#film-count").textContent=`${$.length} ${$.length===1?"film":"films"}`;const x=[e,a,s].filter(Boolean);F.hidden=!x.length,F.querySelector("span").textContent=document.querySelector("#film-count").textContent+" · "+x.join(" / ");const u=new URL(location.href);for(const t of E){const o=document.getElementById(t).value;o?u.searchParams.set(t,o):u.searchParams.delete(t)}i==="now"?u.searchParams.delete("status"):u.searchParams.set("status",i),u.href!==location.href&&history.replaceState(history.state,"",u);const S=$.map(t=>{const o=JSON.stringify([i,t.id,t.title,t.format,t.release,y(t),t.genre,t.language,t.year]);if(!h.has(o)){const g=document.createElement("template");g.innerHTML=`    <article class="poster-card">
      <a class="poster-image" href="./movie-details.html?film=${t.id}" aria-label="View ${t.title}">
        <img src="${y(t)}" alt="" decoding="async" loading="lazy" width="445" height="665">
        <span class="format-chip">${i==="upcoming"?t.release:t.format}</span>

      </a>
      <div class="poster-copy"><div><h3><a href="./movie-details.html?film=${t.id}">${t.title}</a></h3><p>${[t.genre,t.language,t.year].filter(Boolean).join(" · ")}</p></div>
      <a class="poster-action" href="./movie-details.html?film=${t.id}${i!=="upcoming"?"#showtimes":""}" aria-label="${i!=="upcoming"?"Find showtimes for":"View details for"} ${t.title}">${n("arrow-up-right")}</a></div>
    </article>`,h.set(o,g.content.firstElementChild)}return h.get(o)});if(!S.length)m.innerHTML='<div class="empty-state"><h3>No films match those filters.</h3><p>Try a different title, genre or language.</p></div>';else{const t=new Set(S);for(const o of Array.from(m.children))t.has(o)||o.remove();S.forEach((o,g)=>{m.children[g]!==o&&m.insertBefore(o,m.children[g]||null)})}for(const[t,o]of h){if(h.size<=90)break;o.isConnected||h.delete(t)}L(m)}if(b){document.querySelector(".hero-controls").addEventListener("click",s=>{const r=s.target.closest("button");r&&(c=r.dataset.slide!==void 0?Number(r.dataset.slide):(c+Number(r.dataset.direction)+l.length)%l.length,w())});let e;const a=document.querySelector(".hero");a.addEventListener("touchstart",s=>{e=s.touches.length===1?s.touches[0]:null},{passive:!0}),a.addEventListener("touchend",s=>{if(!e)return;const r=s.changedTouches[0].clientX-e.clientX,d=s.changedTouches[0].clientY-e.clientY;Math.abs(r)>55&&Math.abs(r)>2*Math.abs(d)&&(c=(c+(r<0?1:-1)+l.length)%l.length,w()),e=null},{passive:!0}),w()}document.querySelector(".lineup-tabs").addEventListener("click",e=>{e.target.dataset.status&&(i=e.target.dataset.status,p())});document.querySelector("#query").addEventListener("input",p);for(const e of["genre","language"])document.getElementById(e).addEventListener("change",p);L();p();function k(){document.hidden||H(p)}k();document.addEventListener("visibilitychange",k);setInterval(k,3600*1e3);
