import{e as T,h as C,j as y,c as M,a as k,i as s,k as E,l as U,n as S,o as n,p as u,d,b as w,q as j,r as A,m as I,t as P,s as R,f as V}from"./ui-BOOj8Ro5.js";import{c as x,w as D,t as H,e as N}from"./trailers-D7nwF9sB.js";const e=T(new URLSearchParams(location.search).get("film"))??C,o=x(e),b=o?.kind??(o?.file?"Teaser":"Trailer"),L=new URLSearchParams(location.search).get("date");let h=y().includes(L)?L:y()[0];M("movies");document.title=`${e.title} | CineView`;document.querySelector("#main").innerHTML=`
  <section class="film-hero">
    <img class="film-backdrop" src="${k(e,!0)}" alt="">
    <div class="shell">
      <a class="back-link light" href="./movies.html${e.status==="upcoming"?"?status=upcoming":""}">${s("arrow-left")} All movies</a>
      <div class="film-overview">
        <img class="details-poster" src="${k(e)}" alt="">
        <div><p class="eyebrow hero-label"><span></span> ${e.status==="now"?e.year||"FEATURED FILM":`COMING ${e.release.toUpperCase()}`}</p>
        <h1 class="display">${E(e)}</h1>
        <p class="hero-meta">${e.rating?`<span class="rating">${e.rating}</span>`:""}${U(e).map(a=>`<span>${a}</span>`).join("<b></b>")}</p>
        <p class="synopsis">${e.synopsis}</p>${e.source?`<a class="release-details" href="${e.source}" target="_blank" rel="noopener">Film details on Bollywood Hungama ${s("arrow-up-right")}</a>`:""}
        ${S(e).length>1?`<p class="film-languages">Available in ${S(e).join(", ")}</p>`:""}
        <div class="hero-actions">${e.status==="now"?`<a href="#showtimes" class="button button-primary">${s("ticket")} Book now</a>`:""}
        ${o?`<button class="button button-ghost" id="open-trailer">${s("play")} Watch ${b.toLowerCase()}</button>`:""}</div></div>
      </div>
    </div>
  </section>
  ${e.status==="now"?`<section class="shell showtimes" id="showtimes">
    <div class="city-heading"><h2 class="display">Showtimes</h2><button type="button" data-change-city>${s("map-pin")} ${n(u)} ${s("chevron-down")}</button></div>
    <div id="live-listings"></div>
    <div class="demo-heading"><h3>3D booking demo</h3><p>Try a seat preview with sample showtimes. Demo tickets can’t be used at a cinema.</p></div>
    <div class="date-list" aria-label="Screening date">
      ${y().map((a,t)=>`<button data-date="${a}" aria-label="${d(a,{weekday:"long",month:"long",day:"numeric"})}" aria-pressed="${a===h}">
        <small>${t?d(a,{weekday:"short"}):"Today"}</small><strong>${d(a,{day:"numeric"})}</strong><span>${d(a,{month:"short"})}</span></button>`).join("")}
    </div>
    <div id="theatre-list"></div>
  </section>`:`<section class="shell showtimes"><h2 class="display">Expected ${e.release}</h2><a class="button button-outline" href="./movies.html">Browse films now showing ${s("arrow-right")}</a></section>`}
  ${o?`<dialog id="trailer" class="teaser-dialog" aria-labelledby="trailer-title"><div><h2 id="trailer-title">${e.title} · ${b}</h2><button id="close-trailer" class="icon-button" aria-label="Close ${b.toLowerCase()}">${s("x")}</button></div><div class="trailer-media" id="trailer-media"></div>${o.youtube?`<a class="trailer-source" href="${D(o)}" target="_blank" rel="noopener">Open on YouTube ${s("arrow-up-right")}</a>`:""}</dialog>`:""}`;function q(){document.querySelector("#theatre-list").innerHTML=A.map(a=>`
    <article class="theatre-card">
      <div><h3>${a.name}</h3><p>${s("map-pin")} ${a.location} · ${a.room}</p></div>
      <div class="theatre-times"><p>${e.format} · From ${I(P.Standard.price)}</p>
        <div>${a.times.map(t=>`<a class="showtime" href="./booking.html?${R({film:e,theatre:a,date:h,time:t})}">${V(t)}</a>`).join("")}</div>
      </div>
    </article>`).join(""),w()}e.status==="now"&&(O(),document.querySelector(".date-list").addEventListener("click",a=>{const t=a.target.closest("[data-date]");if(!t)return;h=t.dataset.date;const i=new URL(location.href);i.searchParams.set("date",h),history.replaceState(history.state,"",i),document.querySelectorAll("[data-date]").forEach(r=>r.setAttribute("aria-pressed",r===t)),q()}),q());const m=document.querySelector("#trailer");if(m){const a=document.querySelector("#trailer-media"),t=()=>{if(m.showModal(),o.file){const i=document.createElement("video");i.controls=!0,i.playsInline=!0,i.src=o.file,a.append(i),i.play().catch(()=>{})}else{const i=H(e.title);i.src=N(o),a.append(i)}};document.querySelector("#open-trailer").addEventListener("click",t),document.querySelector("#close-trailer").addEventListener("click",()=>m.close()),m.addEventListener("close",()=>a.replaceChildren()),["#trailer","#teaser"].includes(location.hash)&&t()}w();location.hash==="#showtimes"&&requestAnimationFrame(()=>document.querySelector("#showtimes")?.scrollIntoView());function O(){const{venues:a,search:t,maps:i,inox:r,direct:p}=j(u,e),$=document.querySelector("#live-listings"),c=(v,l,F="")=>`<a href="${n(v)}" target="_blank" rel="noopener noreferrer" class="${F}">${n(l)} ${s("arrow-up-right")}</a>`;if($.innerHTML=`
  <div class="live-actions">
   ${c(r&&p?r:t(),p?"Showtimes at PVR INOX":"Find live showtimes","button button-primary")}
   ${r?p?c(t(),"All showtimes","button button-outline"):c(r,"PVR INOX cinemas","button button-outline"):""}
   ${c(i,"View map","map-link")}
  </div>
  <p class="venue-note">Check the cinema’s website or search results for live times. Listings vary by location.</p>
  ${a.length?`<details class="venue-browser"><summary>${s("clapperboard")} Multiplexes in ${n(u)} <span>${a.length}</span>${s("chevron-down")}</summary>
  <label class="search-control">${s("search")}<input type="search" id="venue-query" aria-label="Filter cinemas" placeholder="Search by cinema or area"></label>
  <div class="venue-list"></div><p class="venue-note">Directory listings may change. Use Maps to check more locations.</p></details>`:`<p class="venue-note">Use Maps for the local cinema directory in ${n(u)}.</p>`}`,!a.length)return;const g=$.querySelector("#venue-query");function f(){const v=a.filter(l=>l.toLowerCase().includes(g.value.trim().toLowerCase()));$.querySelector(".venue-list").innerHTML=v.map(l=>`<div><span>${n(l)}</span>${c(t(l),"Check times")}</div>`).join("")||"<p>No cinemas match your search.</p>",w()}g.oninput=f,f()}
