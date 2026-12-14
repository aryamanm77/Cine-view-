import{q as L,c as E,u,a as v,i,n as $,p as S,l as x,b as w,v as k,w as y,k as F,x as M}from"./ui-BY0bqMPa.js";import{c as C}from"./trailers-D7nwF9sB.js";const m=document.body.dataset.page==="index",T=document.querySelector("#main"),f=L(S,{id:"",title:""}),n=[u[0],u[1],u[2]];let l=0,r=new URLSearchParams(location.search).get("status")==="upcoming"?"upcoming":"now";E(m?"home":"movies");T.innerHTML=`
  ${m?`<section class="hero" aria-roledescription="carousel" aria-label="Featured movies">
    <div class="hero-images">${n.map((e,s)=>`<img class="hero-image" data-poster="${v(e)}" src="${v(e,!0)}" alt="" ${s?'hidden loading="lazy"':'fetchpriority="high"'}>`).join("")}</div>
    <div class="hero-veil"></div>
    <div class="shell hero-inner">
      <div id="hero-copy" class="hero-copy" aria-live="polite"></div>
      <div class="hero-controls">
        <div class="hero-dots" aria-label="Featured slides">${n.map((e,s)=>`<button class="hero-dot" data-slide="${s}" aria-label="${e.title}"></button>`).join("")}</div>
        <div class="hero-arrows"><button data-direction="-1" aria-label="Previous featured movie">${i("chevron-left")}</button><button data-direction="1" aria-label="Next featured movie">${i("chevron-right")}</button></div>
      </div>
    </div>
  </section>`:""}
  <section class="shell lineup" id="lineup">
    ${m?"":'<h1 class="display">Movies</h1>'}
    <div class="section-heading">
      <div class="lineup-tabs">
        <button data-status="now">Top 30</button><button data-status="theatres">In theatres</button><button data-status="upcoming">Coming soon</button>
        <span id="film-count" class="sr-only" role="status"></span>
      </div>
      <button class="filters-toggle icon-button" aria-label="Search and filter movies" aria-expanded="false" aria-controls="filters">${i("sliders-horizontal")}</button>
      <div id="filters" class="lineup-filters" aria-label="Film filters">
        <label class="search-control">${i("search")}<input type="search" id="query" placeholder="Search movies" aria-label="Search movies"></label>
        <label class="select-control"><select id="genre" aria-label="Genre"><option value="">Genres</option>${[...new Set([...u.flatMap(e=>[e.genre,e.secondary]),"New release"])].sort().map(e=>`<option>${e}</option>`).join("")}</select>${i("chevron-down")}</label>
        <label class="select-control"><select id="language" aria-label="Language"><option value="">Languages</option>${[...new Set(u.flatMap($))].sort().map(e=>`<option>${e}</option>`).join("")}</select>${i("chevron-down")}</label>
      </div>
    </div>
    <div id="release-source" class="source-note" hidden><span></span><a target="_blank" rel="noopener noreferrer" href="${f.inox||f.search()}">Local showtimes ${i("arrow-up-right")}</a></div>
    <div class="poster-grid" id="posters"></div>
  </section>
  <section class="experience"><div class="shell experience-inner">
    <span class="experience-icon">${i("armchair")}</span>
    <div><p class="eyebrow"><span></span> 3D CINEMA</p><h2 class="display">Preview your seat</h2><p>Look around the auditorium and play the trailer from your chosen seat.</p></div>
    <a class="button button-primary" href="./booking.html">${i("box")} Explore in 3D ${i("arrow-up-right")}</a>
  </div></section>`;const p=document.querySelector(".filters-toggle");p.addEventListener("click",()=>{p.setAttribute("aria-expanded",p.getAttribute("aria-expanded")!=="true")});function g(){const e=n[l],s=C(e);document.querySelectorAll(".hero-image").forEach((a,o)=>a.hidden=o!==l),document.querySelectorAll(".hero-dot").forEach((a,o)=>a.setAttribute("aria-pressed",o===l)),document.querySelector(".hero").dataset.film=e.id,document.querySelector("#hero-copy").innerHTML=`
    <p class="hero-label"><span></span> Featured film</p>
    <h1>${e.title}${e.subtitle?` <small>${e.subtitle}</small>`:""}</h1>
    <p class="hero-meta"><span class="rating">${e.format}</span>${x(e).map(a=>`<span>${a.replace(" / ",", ")}</span>`).join("<b></b>")}</p>
    <div class="hero-actions"><a class="button button-primary" href="./movie-details.html?film=${e.id}#showtimes">${i("ticket")} Book tickets</a>
    <a class="button button-ghost" href="./movie-details.html?film=${e.id}${s?"#trailer":""}">${i(s?"play":"arrow-up-right")} ${s?"Watch trailer":"Film details"}</a></div>`,w()}function d(){const e=document.querySelector("#query").value.trim().toLowerCase(),s=document.querySelector("#genre").value,a=document.querySelector("#language").value;p.classList.toggle("filtered",!!(e||s||a));const o=k()[r],c=document.querySelector("#release-source");if(c.hidden=r==="now",!c.hidden){const t=y.updated?new Intl.DateTimeFormat("en-IN",{day:"numeric",month:"short",hour:"numeric",minute:"numeric"}).format(y.updated):"",q=t?"Bollywood Hungama · Checked "+t:"Saved selection · Check current availability";c.querySelector("span").textContent=q+(r==="theatres"?" · National selection. Check times in "+S+".":""),c.querySelector("a").hidden=r!=="theatres"}const h=o.filter(t=>F(t).toLowerCase().includes(e)&&(!s||[t.genre,t.secondary].includes(s))&&(!a||$(t).includes(a)));document.querySelectorAll("[data-status]").forEach(t=>t.setAttribute("aria-pressed",t.dataset.status===r)),document.querySelector("#film-count").textContent=`${h.length} ${h.length===1?"film":"films"}`,document.querySelector("#posters").innerHTML=h.length?h.map(t=>`
    <article class="poster-card">
      <a class="poster-image" href="./movie-details.html?film=${t.id}" aria-label="View ${t.title}">
        <img src="${v(t)}" alt="" decoding="async" loading="lazy" width="445" height="665">
        <span class="format-chip">${r==="upcoming"?t.release:t.format}</span>

      </a>
      <div class="poster-copy"><div><h3><a href="./movie-details.html?film=${t.id}">${t.title}</a></h3><p>${[t.genre,t.language,t.year].filter(Boolean).join(" · ")}</p></div>
      <a class="poster-action" href="./movie-details.html?film=${t.id}${r!=="upcoming"?"#showtimes":""}" aria-label="${r!=="upcoming"?"Find showtimes for":"View details for"} ${t.title}">${i("arrow-up-right")}</a></div>
    </article>`).join(""):'<div class="empty-state"><h3>No films match those filters.</h3><p>Try a different title, genre or language.</p><button class="button button-outline" id="clear-filters">Reset filters</button></div>',document.querySelector("#clear-filters")?.addEventListener("click",()=>{for(const t of["query","genre","language"])document.getElementById(t).value="";d(),document.querySelector("#query").focus()}),w()}if(m){document.querySelector(".hero-controls").addEventListener("click",a=>{const o=a.target.closest("button");o&&(l=o.dataset.slide!==void 0?Number(o.dataset.slide):(l+Number(o.dataset.direction)+n.length)%n.length,g())});let e;const s=document.querySelector(".hero");s.addEventListener("touchstart",a=>{e=a.touches.length===1?a.touches[0]:null},{passive:!0}),s.addEventListener("touchend",a=>{if(!e)return;const o=a.changedTouches[0].clientX-e.clientX,c=a.changedTouches[0].clientY-e.clientY;Math.abs(o)>55&&Math.abs(o)>2*Math.abs(c)&&(l=(l+(o<0?1:-1)+n.length)%n.length,g()),e=null},{passive:!0}),g()}document.querySelector(".lineup-tabs").addEventListener("click",e=>{e.target.dataset.status&&(r=e.target.dataset.status,d())});document.querySelector("#query").addEventListener("input",d);for(const e of["genre","language"])document.getElementById(e).addEventListener("change",d);d();function b(){document.hidden||M(d)}b();document.addEventListener("visibilitychange",b);setInterval(b,3600*1e3);
