import{q as P,c as j,u as f,a as $,i as o,n as N,v as k,w as M,p as I,k as D,b as x,x as H,l as R,y as z}from"./ui-1dOIqv4L.js";import{c as G}from"./trailers-D7nwF9sB.js";const w=document.body.dataset.page==="index",U=document.querySelector("#main"),A=P(I,{id:"",title:""}),c=[f[0],f[1],f[2]];let l=0;const L=new URLSearchParams(location.search);let i=["theatres","upcoming"].includes(L.get("status"))?L.get("status"):"now";const m=new Map;j(w?"home":"movies");U.innerHTML=`
  ${w?`<section class="hero" aria-roledescription="carousel" aria-label="Featured movies">
    <div class="hero-images">${c.map((e,a)=>`<img class="hero-image" data-poster="${$(e)}" src="${$(e,!0)}" alt="" ${a?'hidden loading="lazy"':'fetchpriority="high"'}>`).join("")}</div>
    <div class="hero-veil"></div>
    <div class="shell hero-inner">
      <div id="hero-copy" class="hero-copy" aria-live="polite"></div>
      <div class="hero-controls">
        <div class="hero-dots" aria-label="Featured slides">${c.map((e,a)=>`<button class="hero-dot" data-slide="${a}" aria-label="${e.title}">
          <span class="slide-name"><small>0${a+1}</small>${e.title}</span></button>`).join("")}</div>
        <div class="hero-arrows"><span class="slide-count" aria-hidden="true"></span><button data-direction="-1" aria-label="Previous featured movie">${o("chevron-left")}</button><button data-direction="1" aria-label="Next featured movie">${o("chevron-right")}</button></div>
      </div>
    </div>
  </section>`:""}
  <section class="shell lineup" id="lineup">
    ${w?"":'<h1 class="display">Movies</h1>'}
    <div class="section-heading">
      <div class="lineup-tabs">
        <button data-status="now">Top 30</button><button data-status="theatres">In theatres</button><button data-status="upcoming">Coming soon</button>
        <span id="film-count" class="sr-only" role="status"></span>
      </div>
      <button class="filters-toggle icon-button" aria-label="Search and filter movies" aria-expanded="false" aria-controls="filters">${o("sliders-horizontal")}</button>
      <div id="filters" class="lineup-filters" aria-label="Film filters">
        <label class="search-control">${o("search")}<input type="search" id="query" placeholder="Search movies" aria-label="Search movies"></label>
        <label class="select-control"><select id="genre" aria-label="Genre"><option value="">Genres</option>${[...new Set([...f.flatMap(e=>[e.genre,e.secondary]),"New release"])].sort().map(e=>`<option>${e}</option>`).join("")}</select>${o("chevron-down")}</label>
        <label class="select-control"><select id="language" aria-label="Language"><option value="">Languages</option>${[...new Set(f.flatMap(N))].sort().map(e=>`<option>${e}</option>`).join("")}</select>${o("chevron-down")}</label>
      </div>
    </div>
    <div id="filter-summary" hidden><span></span><button type="button" id="clear-filters">Clear filters ${o("x")}</button></div>
    <div id="release-source" class="source-note" hidden><span></span><a target="_blank" rel="noopener noreferrer" href="${A.inox||A.search()}">Local showtimes ${o("arrow-up-right")}</a></div>
    <div class="poster-grid" id="posters"></div>
  </section>
  <section class="experience"><div class="shell experience-inner">
    <span class="experience-icon">${o("armchair")}</span>
    <div><p class="eyebrow"><span></span> 3D CINEMA</p><h2 class="display">Preview your seat</h2><p>Look around the auditorium and play the trailer from your chosen seat.</p></div>
    <a class="button button-primary" href="./booking.html">${o("box")} Explore in 3D ${o("arrow-up-right")}</a>
  </div></section>`;const y=document.querySelector(".filters-toggle");y.addEventListener("click",()=>{y.setAttribute("aria-expanded",y.getAttribute("aria-expanded")!=="true")});function b(){const e=c[l],a=G(e);document.querySelectorAll(".hero-image").forEach((s,n)=>s.hidden=n!==l),document.querySelectorAll(".hero-dot").forEach((s,n)=>s.setAttribute("aria-pressed",n===l)),document.querySelector(".hero").dataset.film=e.id,document.querySelector(".slide-count").innerHTML=`<b>0${l+1}</b> / 0${c.length}`,document.querySelector("#hero-copy").innerHTML=`
    <p class="hero-label"><span></span> Featured film</p>
    <h1>${e.title}${e.subtitle?` <small>${e.subtitle}</small>`:""}</h1>
    <p class="hero-meta"><span class="rating">${e.format}</span>${R(e).map(s=>`<span>${s.replace(" / ",", ")}</span>`).join("<b></b>")}</p>
    <p class="hero-story">${e.logline}</p>
    <div class="hero-actions"><a class="button button-primary" href="./movie-details.html?film=${e.id}#showtimes">${o("ticket")} Book tickets</a>
    <a class="button button-ghost" href="./movie-details.html?film=${e.id}${a?"#trailer":""}">${o(a?"play":"arrow-up-right")} ${a?"Watch trailer":"Film details"}</a></div>
    <a class="hero-preview" href="./booking.html?film=${e.id}">${o("armchair")} Preview seats in 3D ${o("arrow-right")}</a>`,x(document.querySelector("#hero-copy"))}const C=["query","genre","language"];for(const e of C){const a=document.getElementById(e);a.value=L.get(e)||"",a.value||(a.value="")}const d=document.querySelector("#posters"),F=document.querySelector("#filter-summary");document.querySelector("#clear-filters").addEventListener("click",()=>{for(const a of C)document.getElementById(a).value="";p();const e=document.querySelector("#query");(e.offsetWidth?e:y).focus()});function p(){const e=document.querySelector("#query").value.trim().toLowerCase(),a=document.querySelector("#genre").value,s=document.querySelector("#language").value;y.classList.toggle("filtered",!!(e||a||s));const n=k()[i],u=document.querySelector("#release-source");if(u.hidden=i==="now",!u.hidden){const t=M.updated?new Intl.DateTimeFormat("en-IN",{day:"numeric",month:"short",hour:"numeric",minute:"numeric"}).format(M.updated):"",r=t?"Bollywood Hungama · Checked "+t:"Saved selection · Check current availability";u.querySelector("span").textContent=r+(i==="theatres"?" · National selection. Check times in "+I+".":""),u.querySelector("a").hidden=i!=="theatres"}const S=n.filter(t=>D(t).toLowerCase().includes(e)&&(!a||[t.genre,t.secondary].includes(a))&&(!s||N(t).includes(s)));document.querySelectorAll("[data-status]").forEach(t=>t.setAttribute("aria-pressed",t.dataset.status===i)),document.querySelector("#film-count").textContent=`${S.length} ${S.length===1?"film":"films"}`;const T=[e,a,s].filter(Boolean);F.hidden=!T.length,F.querySelector("span").textContent=document.querySelector("#film-count").textContent+" · "+T.join(" / ");const h=new URL(location.href);for(const t of C){const r=document.getElementById(t).value;r?h.searchParams.set(t,r):h.searchParams.delete(t)}if(i==="now"?h.searchParams.delete("status"):h.searchParams.set("status",i),h.href!==location.href)try{history.replaceState(history.state,"",h)}catch(t){if(t.name!=="SecurityError")throw t}const q=S.map(t=>{const r=JSON.stringify([i,t.id,t.title,t.format,t.release,$(t),t.genre,t.language,t.year]);if(!m.has(r)){const g=document.createElement("template");g.innerHTML=`    <article class="poster-card">
      <a class="poster-image" href="./movie-details.html?film=${t.id}" aria-label="View ${t.title}">
        <img src="${$(t)}" alt="" decoding="async" loading="lazy" width="445" height="665">
        <span class="format-chip">${i==="upcoming"?t.release:t.format}</span>

      </a>
      <div class="poster-copy"><div><h3><a href="./movie-details.html?film=${t.id}">${t.title}</a></h3><p>${[t.genre,t.language,t.year].filter(Boolean).join(" · ")}</p></div>
      <a class="poster-action" href="./movie-details.html?film=${t.id}${i!=="upcoming"?"#showtimes":""}" aria-label="${i!=="upcoming"?"Find showtimes for":"View details for"} ${t.title}">${o("arrow-up-right")}</a></div>
    </article>`,m.set(r,g.content.firstElementChild)}return m.get(r)});if(!q.length)d.querySelector(".empty-state")||(d.innerHTML='<div class="empty-state"><h3>No films match those filters.</h3><p>Try a different title, genre or language.</p></div>');else{const t=new Set(q);for(const r of Array.from(d.children))t.has(r)||r.remove();q.forEach((r,g)=>{d.children[g]!==r&&d.insertBefore(r,d.children[g]||null)})}for(const[t,r]of m){if(m.size<=90)break;r.isConnected||m.delete(t)}x(d)}if(w){document.querySelector(".hero-controls").addEventListener("click",s=>{const n=s.target.closest("button");n&&(l=n.dataset.slide!==void 0?Number(n.dataset.slide):(l+Number(n.dataset.direction)+c.length)%c.length,b())});let e;const a=document.querySelector(".hero");a.addEventListener("keydown",s=>{!["ArrowLeft","ArrowRight"].includes(s.key)||!s.target.closest(".hero-controls")||(s.preventDefault(),l=(l+(s.key==="ArrowRight"?1:-1)+c.length)%c.length,b(),document.querySelector('[data-slide="'+l+'"]').focus({preventScroll:!0}))}),a.addEventListener("touchstart",s=>{e=s.touches.length===1?s.touches[0]:null},{passive:!0}),a.addEventListener("touchend",s=>{if(!e)return;const n=s.changedTouches[0].clientX-e.clientX,u=s.changedTouches[0].clientY-e.clientY;Math.abs(n)>55&&Math.abs(n)>2*Math.abs(u)&&(l=(l+(n<0?1:-1)+c.length)%c.length,b()),e=null},{passive:!0}),b()}document.querySelector(".lineup-tabs").addEventListener("click",e=>{e.target.dataset.status&&(i=e.target.dataset.status,p())});document.querySelector("#query").addEventListener("input",p);for(const e of["genre","language"])document.getElementById(e).addEventListener("change",p);x();p();let E,B=k();function v(){if(clearTimeout(E),document.hidden)return;const e=()=>{const a=k();a!==B&&(B=a,p())};e(),z(e),E=setTimeout(v,36e5)}window.addEventListener("storage",e=>{H(e)&&v()});window.addEventListener("pagehide",()=>clearTimeout(E));window.addEventListener("pageshow",v);document.addEventListener("visibilitychange",v);v();
