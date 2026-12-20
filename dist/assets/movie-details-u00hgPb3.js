import{e as C,h as M,j as y,c as T,a as k,i as t,k as E,l as U,n as S,o as n,p,d as u,b as g,q as j,r as A,m as P,t as I,s as R,f as V}from"./ui-DVX34XdK.js";import{s as x,b as D}from"./saved-BXtSgBz4.js";import{c as H,w as N,t as B,e as O}from"./trailers-D7nwF9sB.js";const e=C(new URLSearchParams(location.search).get("film"))??M,o=H(e),b=o?.kind??(o?.file?"Teaser":"Trailer"),q=new URLSearchParams(location.search).get("date");let c=y().includes(q)?q:y()[0];T("movies");document.title=`${e.title} | CineView`;document.querySelector("#main").innerHTML=`
  <section class="film-hero">
    <img class="film-backdrop" src="${k(e,!0)}" alt="">
    <div class="shell">
      <div class="film-nav"><a class="back-link light" href="./movies.html${e.groups?"?status=marvel":e.status==="upcoming"?"?status=upcoming":""}">${t("arrow-left")} ${e.groups?"Marvel collection":"All movies"}</a>${x(e,!0)}</div>
      <div class="film-overview">
        <img class="details-poster" src="${k(e)}" alt="">
        <div><p class="eyebrow hero-label"><span></span> ${e.status==="now"?e.year||"FEATURED FILM":`COMING ${e.release.toUpperCase()}`}</p>
        <h1 class="display">${E(e)}</h1>
        <p class="hero-meta">${e.rating?`<span class="rating">${e.rating}</span>`:""}${U(e).map(a=>`<span>${a}</span>`).join("<b></b>")}</p>
        <p class="synopsis">${e.synopsis}</p>${e.source?`<a class="release-details" href="${e.source}" target="_blank" rel="noopener">Film details on Bollywood Hungama ${t("arrow-up-right")}</a>`:""}
        ${S(e).length>1?`<p class="film-languages">Available in ${S(e).join(", ")}</p>`:""}
        <div class="hero-actions">${e.status==="now"?`<a href="#showtimes" class="button button-primary">${t("ticket")} Book now</a>`:""}
        ${o?`<button class="button button-ghost" id="open-trailer">${t("play")} Watch ${b.toLowerCase()}</button>`:""}</div></div>
      </div>
    </div>
  </section>
  ${e.status==="now"?`<section class="shell showtimes" id="showtimes">
    <div class="city-heading"><h2 class="display">Showtimes</h2><button type="button" data-change-city>${t("map-pin")} ${n(p)} ${t("chevron-down")}</button></div>
    <div id="live-listings"></div>
    <div class="demo-heading"><div><h3>3D booking demo</h3><p>Choose a sample showtime to see the view from any seat. Demo tickets can’t be used at a cinema.</p></div>
      <a class="hero-preview" id="preview-theatre" href="./booking.html?film=${e.id}&date=${c}">${t("armchair")} Preview seats ${t("arrow-right")}</a></div>
    <div class="date-list" aria-label="Screening date">
      ${y().map((a,s)=>`<button data-date="${a}" aria-label="${u(a,{weekday:"long",month:"long",day:"numeric"})}" aria-pressed="${a===c}">
        <small>${s?u(a,{weekday:"short"}):"Today"}</small><strong>${u(a,{day:"numeric"})}</strong><span>${u(a,{month:"short"})}</span></button>`).join("")}
    </div>
    <div id="theatre-list"></div>
  </section>`:`<section class="shell showtimes"><h2 class="display">Expected ${e.release}</h2><a class="button button-outline" href="./movies.html">Browse films now showing ${t("arrow-right")}</a></section>`}
  ${o?`<dialog id="trailer" class="teaser-dialog" aria-labelledby="trailer-title"><div><h2 id="trailer-title">${e.title} · ${b}</h2><button id="close-trailer" class="icon-button" aria-label="Close ${b.toLowerCase()}">${t("x")}</button></div><div class="trailer-media" id="trailer-media"></div>${o.youtube?`<a class="trailer-source" href="${N(o)}" target="_blank" rel="noopener">Open on YouTube ${t("arrow-up-right")}</a>`:""}</dialog>`:""}`;function L(){document.querySelector("#preview-theatre").href="./booking.html?film="+e.id+"&date="+c,document.querySelector("#theatre-list").innerHTML=A.map(a=>`
    <article class="theatre-card">
      <div><h3>${a.name}</h3><p>${t("map-pin")} ${a.location} · ${a.room}</p></div>
      <div class="theatre-times"><p>${e.format} · From ${P(I.Standard.price)}</p>
        <div>${a.times.map(s=>`<a class="showtime" href="./booking.html?${R({film:e,theatre:a,date:c,time:s})}">${V(s)}</a>`).join("")}</div>
      </div>
    </article>`).join(""),g()}e.status==="now"&&(_(),document.querySelector(".date-list").addEventListener("click",a=>{const s=a.target.closest("[data-date]");if(!s)return;c=s.dataset.date;const i=new URL(location.href);i.searchParams.set("date",c),history.replaceState(history.state,"",i),document.querySelectorAll("[data-date]").forEach(r=>r.setAttribute("aria-pressed",r===s)),L()}),L());const h=document.querySelector("#trailer");if(h){const a=document.querySelector("#trailer-media"),s=()=>{if(h.showModal(),o.file){const i=document.createElement("video");i.controls=!0,i.playsInline=!0,i.src=o.file,a.append(i),i.play().catch(()=>{})}else{const i=B(e.title);i.src=O(o),a.append(i)}};document.querySelector("#open-trailer").addEventListener("click",s),document.querySelector("#close-trailer").addEventListener("click",()=>h.close()),h.addEventListener("close",()=>a.replaceChildren()),["#trailer","#teaser"].includes(location.hash)&&s()}g();D(document.querySelector(".film-nav"));location.hash==="#showtimes"&&requestAnimationFrame(()=>document.querySelector("#showtimes")?.scrollIntoView());function _(){const{venues:a,search:s,maps:i,inox:r,direct:v}=j(p,e),d=document.querySelector("#live-listings"),m=($,l,F="")=>`<a href="${n($)}" target="_blank" rel="noopener noreferrer" class="${F}">${n(l)} ${t("arrow-up-right")}</a>`;if(d.innerHTML=`
  <div class="live-actions">
   ${m(r&&v?r:s(),v?"Showtimes at PVR INOX":"Find live showtimes","button button-primary")}
   ${r?v?m(s(),"All showtimes","button button-outline"):m(r,"PVR INOX cinemas","button button-outline"):""}
   ${m(i,"View map","map-link")}
  </div>
  <p class="venue-note">Check the cinema’s website or search results for live times. Listings vary by location.</p>
  ${a.length?`<details class="venue-browser"><summary>${t("clapperboard")} Multiplexes in ${n(p)} <span>${a.length}</span>${t("chevron-down")}</summary>
  <label class="search-control">${t("search")}<input type="search" id="venue-query" aria-label="Filter cinemas" placeholder="Search by cinema or area"></label>
  <div class="venue-list"></div><p class="venue-note">Directory listings may change. Use Maps to check more locations.</p></details>`:`<p class="venue-note">Use Maps for the local cinema directory in ${n(p)}.</p>`}`,!a.length)return;const w=d.querySelector("#venue-query");function f(){const $=a.filter(l=>l.toLowerCase().includes(w.value.trim().toLowerCase()));d.querySelector(".venue-list").innerHTML=$.map(l=>`<div><span>${n(l)}</span>${m(s(l),"Check times")}</div>`).join("")||"<p>No cinemas match your search.</p>",g(d)}w.oninput=f,d.querySelector(".venue-browser").addEventListener("toggle",f,{once:!0})}
