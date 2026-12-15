import{c as I,i as c,b as A,a as b,o as s,f as m,e as N,u as O,d as D,m as L}from"./ui-DK1f8SYb.js";import{_ as x}from"./preload-helper-PPVm8Dsz.js";/* empty css                 */import{j as g}from"./booking-store-tJglpECu.js";const v=t=>t.toISOString().replace(/[-:]/g,"").split(".")[0]+"Z",h=t=>String(t).replace(/\\/g,"\\\\").replace(/\r\n?|\n/g,"\\n").replace(/([,;])/g,"\\$1");function C(t){const o=new TextEncoder;let n=0,e="";for(const d of t){const i=o.encode(d).length;n+i>75&&(e+=`\r
 `,n=1),n+=i,e+=d}return e}function M(t,o){if(t.currency!=="INR"||!/^\d\d:\d\d$/.test(t.time))return null;const n=new Date(t.date+"T"+t.time+":00+05:30");if(!Number.isFinite(n.valueOf()))return null;const e=["BEGIN:VCALENDAR","VERSION:2.0","PRODID:-//CineView//Cinema demo//EN","BEGIN:VEVENT","UID:"+h(t.id)+"@cineview.invalid","DTSTAMP:"+v(new Date),"DTSTART:"+v(n)];return Number.isInteger(o)&&o>0&&e.push("DURATION:PT"+o+"M"),e.push("SUMMARY:"+h(t.film+" (CineView demo)"),"LOCATION:"+h(t.theatre+" · "+t.room),"DESCRIPTION:"+h("Demo only. No cinema admission. Seats "+t.seats.join(", ")),"CLASS:PRIVATE","TRANSP:TRANSPARENT","END:VEVENT","END:VCALENDAR",""),e.map(C).join(`\r
`)}I();const T=document.querySelector("#main"),p=g(),E=new URLSearchParams(location.search).get("id"),y=p.find(t=>t.id===E);window.addEventListener("pageshow",t=>{t.persisted&&JSON.stringify(g())!==JSON.stringify(p)&&location.reload()});const $=t=>L(t.total,/^[A-Z]{3}$/.test(t.currency)?t.currency:"USD"),w=t=>D(t.date,{weekday:"short",month:"short",day:"numeric",year:"numeric"});function k(t){const o=typeof t.showKey=="string"?t.showKey.split("|")[0]:void 0;return N(t.filmId??o)??O.find(n=>n.title===t.film)}function U(t){const o=k(t);return`<a href="./ticket.html?id=${encodeURIComponent(t.id)}">
    <span class="ticket-list-icon">${c("ticket")}${o?`<img width="58" height="82" loading="lazy" src="${b(o)}" alt="">`:""}</span>
    <div><h2>${s(t.film)}</h2><p>${w(t)} · ${m(t.time)}</p>
      <p>${t.theatre?s(t.theatre)+" · ":""}Seats ${s(t.seats.join(", "))}</p></div>${c("arrow-right")}
  </a>`}y?V(y):T.innerHTML=`<section class="shell flow">
    <a class="back-link" href="./movies.html">${c("arrow-left")} Browse movies</a>
    <p class="eyebrow"><span></span> YOUR CINEMA</p><h1 class="display">My tickets</h1>
    ${E?'<p class="flow-message" role="status">That booking could not be found in this browser.</p>':""}
    ${p.length?`<div class="ticket-list">${p.map(U).join("")}</div>`:`<div class="empty-state flow-empty">${c("ticket")}<h2>No tickets yet</h2><p>Tickets booked in this browser will appear here.</p><a class="button button-primary" href="./movies.html">Find a movie ${c("arrow-right")}</a></div>`}
  </section>`;A();async function V(t){const o=k(t);T.innerHTML=`<section class="shell flow ticket-flow">
    <a href="./ticket.html" class="back-link">${c("arrow-left")} My tickets</a>
    <p class="eyebrow"><span></span> BOOKING CONFIRMED</p><h1 class="display">Your ticket</h1>
    <article class="digital-ticket">
      <div class="ticket-banner">
        ${o?`<img src="${b(o,!0)}" alt="">`:""}
        <div><span>CINEVIEW · DEMO TICKET</span><h2 class="display">${s(t.film)}</h2><p>${s(t.format)} · ${s(t.theatre)}</p></div>
      </div>
      <div class="ticket-content">
        <div class="ticket-information">
          <dl><div><dt>Showtime</dt><dd>${w(t)}<br>${m(t.time)}</dd></div>
            <div><dt>Auditorium</dt><dd>${s(t.room)}</dd></div><div><dt>Seats</dt><dd>${s(t.seats.join(", "))}</dd></div>
            <div><dt>Total</dt><dd>${$(t)}</dd></div><div><dt>Guest</dt><dd>${s(t.customer?.name??"Guest")}</dd></div>
            <div><dt>Booking ID</dt><dd>${s(t.id)}</dd></div></dl>
        </div>
        <div class="ticket-code"><img id="qr" hidden width="156" height="156" alt="QR code for booking ${s(t.id)}"><p id="qr-message" role="status"></p></div>
      </div>
    </article>
    <div class="ticket-actions">
      <button class="button button-primary" id="download" disabled>${c("download")} Download ticket</button>
      <button class="button button-outline" id="print" disabled>${c("printer")} Print ticket</button>
    </div>
  </section>`;const n=M(t,o?.minutes);if(n){const l=document.createElement("a");l.href=URL.createObjectURL(new Blob([n],{type:"text/calendar;charset=utf-8"})),window.addEventListener("pagehide",u=>{u.persisted||URL.revokeObjectURL(l.href)}),l.download="CineView-"+t.id+".ics",l.className="button button-outline",l.innerHTML=c("calendar-days")+" Add to calendar",document.querySelector(".ticket-actions").append(l)}const e=document.querySelector("#download"),d=document.querySelector("#print"),i=document.querySelector("#qr");try{const{default:l}=await x(async()=>{const{default:u}=await import("./browser-CqDbEFy1.js").then(a=>a.b);return{default:u}},[],import.meta.url);i.src=await l.toDataURL(t.id,{width:360,margin:3,errorCorrectionLevel:"M"}),await i.decode(),i.hidden=!1,e.disabled=!1,d.disabled=!1,d.addEventListener("click",()=>window.print()),e.addEventListener("click",()=>q(t,i))}catch{document.querySelector("#qr-message").textContent="The QR code could not be displayed. Your booking ID is listed on the ticket.",d.disabled=!1,d.addEventListener("click",()=>window.print())}}function q(t,o){const n=document.createElement("canvas");n.width=1050;const e=n.getContext("2d");if(!e)return;const d=525,i=[];e.font="bold 26px Arial";for(const a of t.seats){const f=i.at(-1),r=f?`${f}, ${a}`:a;!f||e.measureText(r).width>d?i.push(a):i[i.length-1]=r}n.height=825+Math.max(0,i.length-1)*31,e.fillStyle="#ffffff",e.fillRect(0,0,1050,n.height),e.fillStyle="#121318",e.fillRect(0,0,1050,239),e.fillStyle="#ff6875",e.font="bold 24px Arial",e.fillText("CINEVIEW  /  DEMO TICKET",62,66),e.fillStyle="#ffffff",e.font="bold 62px Arial",e.fillText(t.film,62,151,920),e.font="29px Arial",e.fillText(`${t.format} · ${t.theatre}`,62,201,920);const l=[["SHOWTIME",`${w(t)} · ${m(t.time)}`],["AUDITORIUM",t.room],["SEATS",t.seats.join(", ")],["DEMO TOTAL",$(t)],["GUEST",t.customer?.name??"Guest"],["BOOKING ID",t.id]];let u=300;for(const[a,f]of l){e.fillStyle="#b82034",e.font="bold 17px Arial",e.fillText(a,62,u),e.fillStyle="#111217",e.font="bold 26px Arial";const r=a==="SEATS"?i:[f];r.forEach((S,R)=>e.fillText(S,62,u+34+R*31,d)),u+=83+Math.max(0,r.length-1)*31}e.drawImage(o,645,330,325,325),e.fillStyle="#555660",e.font="23px Arial",e.textAlign="center",e.fillText(t.id,807,696),n.toBlob(a=>{if(!a){document.querySelector("#qr-message").textContent="Could not save the image. Try Print ticket.";return}const f=URL.createObjectURL(a),r=document.createElement("a");r.href=f,r.download=`CineView-${t.id}.png`,r.click(),setTimeout(()=>URL.revokeObjectURL(f),1e3)},"image/png")}
