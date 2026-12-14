import{e as F,h as T,j as S,c as C,a as g,i as s,k as M,l as E,n as f,o as r,p as u,d,b,q as j,r as A,m as U,t as I,s as V,f as H}from"./ui-BY0bqMPa.js";import{c as N,w as x,t as D,e as O}from"./trailers-D7nwF9sB.js";const e=F(new URLSearchParams(location.search).get("film"))??T,o=N(e),v=o?.kind??(o?.file?"Teaser":"Trailer");let L=S()[0];C("movies");document.title=`${e.title} | CineView`;document.querySelector("#main").innerHTML=`
  <section class="film-hero">
    <img class="film-backdrop" src="${g(e,!0)}" alt="">
    <div class="shell">
      <a class="back-link light" href="./movies.html${e.status==="upcoming"?"?status=upcoming":""}">${s("arrow-left")} All movies</a>
      <div class="film-overview">
        <img class="details-poster" src="${g(e)}" alt="">
        <div><p class="eyebrow hero-label"><span></span> ${e.status==="now"?e.year||"FEATURED FILM":`COMING ${e.release.toUpperCase()}`}</p>
        <h1 class="display">${M(e)}</h1>
        <p class="hero-meta">${e.rating?`<span class="rating">${e.rating}</span>`:""}${E(e).map(a=>`<span>${a}</span>`).join("<b></b>")}</p>
        <p class="synopsis">${e.synopsis}</p>${e.source?`<a class="release-details" href="${e.source}" target="_blank" rel="noopener">Film details on Bollywood Hungama ${s("arrow-up-right")}</a>`:""}
        ${f(e).length>1?`<p class="film-languages">Available in ${f(e).join(", ")}</p>`:""}
        <div class="hero-actions">${e.status==="now"?`<a href="#showtimes" class="button button-primary">${s("ticket")} Book now</a>`:""}
        ${o?`<button class="button button-ghost" id="open-trailer">${s("play")} Watch ${v.toLowerCase()}</button>`:""}</div></div>
      </div>
    </div>
  </section>
  ${e.status==="now"?`<section class="shell showtimes" id="showtimes">
    <div class="city-heading"><h2 class="display">Showtimes</h2><button type="button" data-change-city>${s("map-pin")} ${r(u)} ${s("chevron-down")}</button></div>
    <div id="live-listings"></div>
    <div class="demo-heading"><h3>3D booking demo</h3><p>Try a seat preview with sample showtimes. Demo tickets can’t be used at a cinema.</p></div>
    <div class="date-list" aria-label="Screening date">
      ${S().map((a,t)=>`<button data-date="${a}" aria-label="${d(a,{weekday:"long",month:"long",day:"numeric"})}" aria-pressed="${!t}">
        <small>${t?d(a,{weekday:"short"}):"Today"}</small><strong>${d(a,{day:"numeric"})}</strong><span>${d(a,{month:"short"})}</span></button>`).join("")}
    </div>
    <div id="theatre-list"></div>
  </section>`:`<section class="shell showtimes"><h2 class="display">Expected ${e.release}</h2><a class="button button-outline" href="./movies.html">Browse films now showing ${s("arrow-right")}</a></section>`}
  ${o?`<dialog id="trailer" class="teaser-dialog" aria-labelledby="trailer-title"><div><h2 id="trailer-title">${e.title} · ${v}</h2><button id="close-trailer" class="icon-button" aria-label="Close ${v.toLowerCase()}">${s("x")}</button></div><div class="trailer-media" id="trailer-media"></div>${o.youtube?`<a class="trailer-source" href="${x(o)}" target="_blank" rel="noopener">Open on YouTube ${s("arrow-up-right")}</a>`:""}</dialog>`:""}`;function k(){document.querySelector("#theatre-list").innerHTML=A.map(a=>`
    <article class="theatre-card">
      <div><h3>${a.name}</h3><p>${s("map-pin")} ${a.location} · ${a.room}</p></div>
      <div class="theatre-times"><p>${e.format} · From ${U(I.Standard.price)}</p>
        <div>${a.times.map(t=>`<a class="showtime" href="./booking.html?${V({film:e,theatre:a,date:L,time:t})}">${H(t)}</a>`).join("")}</div>
      </div>
    </article>`).join(""),b()}e.status==="now"&&(P(),document.querySelector(".date-list").addEventListener("click",a=>{const t=a.target.closest("[data-date]");t&&(L=t.dataset.date,document.querySelectorAll("[data-date]").forEach(i=>i.setAttribute("aria-pressed",i===t)),k())}),k());const m=document.querySelector("#trailer");if(m){const a=document.querySelector("#trailer-media"),t=()=>{if(m.showModal(),o.file){const i=document.createElement("video");i.controls=!0,i.playsInline=!0,i.src=o.file,a.append(i),i.play().catch(()=>{})}else{const i=D(e.title);i.src=O(o),a.append(i)}};document.querySelector("#open-trailer").addEventListener("click",t),document.querySelector("#close-trailer").addEventListener("click",()=>m.close()),m.addEventListener("close",()=>a.replaceChildren()),["#trailer","#teaser"].includes(location.hash)&&t()}b();location.hash==="#showtimes"&&requestAnimationFrame(()=>document.querySelector("#showtimes")?.scrollIntoView());function P(){const{venues:a,search:t,maps:i,inox:c,direct:p}=j(u,e),h=document.querySelector("#live-listings"),n=($,l,q="")=>`<a href="${r($)}" target="_blank" rel="noopener noreferrer" class="${q}">${r(l)} ${s("arrow-up-right")}</a>`;if(h.innerHTML=`
  <div class="live-actions">
   ${n(c&&p?c:t(),p?"Showtimes at PVR INOX":"Find live showtimes","button button-primary")}
   ${c?p?n(t(),"All showtimes","button button-outline"):n(c,"PVR INOX cinemas","button button-outline"):""}
   ${n(i,"View map","map-link")}
  </div>
  <p class="venue-note">Check the cinema’s website or search results for live times. Listings vary by location.</p>
  ${a.length?`<details class="venue-browser"><summary>${s("clapperboard")} Multiplexes in ${r(u)} <span>${a.length}</span>${s("chevron-down")}</summary>
  <label class="search-control">${s("search")}<input type="search" id="venue-query" aria-label="Filter cinemas" placeholder="Search by cinema or area"></label>
  <div class="venue-list"></div><p class="venue-note">Directory listings may change. Use Maps to check more locations.</p></details>`:`<p class="venue-note">Use Maps for the local cinema directory in ${r(u)}.</p>`}`,!a.length)return;const y=h.querySelector("#venue-query");function w(){const $=a.filter(l=>l.toLowerCase().includes(y.value.trim().toLowerCase()));h.querySelector(".venue-list").innerHTML=$.map(l=>`<div><span>${r(l)}</span>${n(t(l),"Check times")}</div>`).join("")||"<p>No cinemas match your search.</p>",b()}y.oninput=w,w()}
