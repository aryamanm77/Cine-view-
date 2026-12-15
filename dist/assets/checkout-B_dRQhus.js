import{g as w,s as v,c as $,i as o,m,a as S,d as C,f as q,t as D,b as E}from"./ui-B5_2vkOm.js";/* empty css                 */import{g,i as y,a as b,b as x,e as B}from"./booking-store-DJ7LMgxm.js";const t=w(),p=g(),L=y(t),l=p?.key===b(t)&&t.film.status==="now"?[...new Set(p.seats)]:[],u=l.map(e=>x.get(e)),d=l.some(e=>L.get(e)!=="available"),h=u.reduce((e,a)=>e+(a?.price??0),0),f=`./booking.html?${v(t)}`;$();const N=document.querySelector("#main");N.innerHTML=`<section class="shell flow">
  <a class="back-link" href="${f}">${o("arrow-left")} Back to seats</a>
  <p class="eyebrow"><span></span> STEP 2 OF 3</p><h1 class="display">Review & pay</h1>
  ${u.length&&!d?`
    <div class="checkout-grid">
      <form id="checkout-form" class="checkout-form">
        <section class="flow-card"><h2>Contact details</h2><p>Your name appears on the ticket. We’ll save your email with this demo booking.</p>
          <div class="form-fields">
            <label>Full name<input name="customerName" autocomplete="name" required maxlength="65" placeholder="Your full name"></label>
            <label>Email address<input name="email" type="email" autocomplete="email" required maxlength="120" placeholder="you@example.com"></label>
          </div>
        </section>
        <section class="flow-card"><h2>Payment method</h2><p class="demo-note">${o("lock-keyhole")} Demo only. No charge or payment details required.</p>
          <fieldset class="payment-options"><legend>Choose an option</legend>
            <label><input type="radio" name="payment" value="Demo card" checked> ${o("credit-card")} Demo card</label>
            <label><input type="radio" name="payment" value="Demo wallet"> ${o("wallet")} Demo wallet</label>
          </fieldset>
        </section>
        <button class="button button-primary" id="pay" type="submit">Simulate payment · ${m(h)} ${o("arrow-right")}</button>
        <p id="checkout-message" class="flow-message" role="alert"></p>
      </form>
      <aside class="flow-card checkout-summary" aria-label="Booking summary">
        <div class="checkout-film"><img src="${S(t.film)}" alt=""><div><h2>${t.film.title}</h2><p>${t.film.format} · ${t.film.language}</p></div></div>
        <p>${o("map-pin")} ${t.theatre.name} · ${t.theatre.room}</p>
        <p>${o("calendar-days")} ${C(t.date)} · ${q(t.time)}</p>
        <ul class="checkout-seats">${u.map(e=>`<li style="--tier:${D[e.tier].color}"><span>Seat <strong>${e.id}</strong> · ${e.tier}</span><span>${m(e.price)}</span></li>`).join("")}</ul>
        <div class="checkout-total"><strong>Total</strong><strong>${m(h)}</strong></div>
      </aside>
    </div>`:`<div class="empty-state flow-empty"><h2>${d?"Some seats are no longer available.":"Choose your seats first."}</h2>
      <p>${d?"Availability changed for this show. Return to the auditorium to find seats.":"Your show and seat details will appear here after selection."}</p>
      <a class="button button-primary" href="${f}">Choose seats ${o("arrow-right")}</a>
    </div>`}
</section>`;E();const c=document.querySelector("#checkout-form");function k(){if(!c)return;const e=y(t),a=l.filter(r=>e.get(r)!=="available"),s=g(),n=s?.key!==b(t)||s.seats.join(",")!==l.join(",");document.querySelector("#pay").disabled=!!(a.length||n),document.querySelector("#checkout-message").textContent=a.length?"No longer available: "+a.join(", ")+". Return to seats to update your selection.":n?"Your seat selection changed. Return to seats to review it.":""}window.addEventListener("storage",e=>{(!e.key||e.key==="cineview.bookings.v1")&&k()});window.addEventListener("pageshow",e=>{e.persisted&&k()});c?.addEventListener("submit",async e=>{e.preventDefault();const a=document.querySelector("#pay"),s=document.querySelector("#checkout-message"),n=new FormData(c),r=n.get("customerName").trim();if(!r){s.textContent="Enter the name that should appear on the ticket.",c.elements.customerName.focus();return}a.disabled=!0,s.textContent="";try{const i=await B(t,l,{name:r,email:n.get("email").trim()},n.get("payment"));location.href=`./ticket.html?id=${encodeURIComponent(i.id)}`}catch(i){s.textContent=i.name==="QuotaExceededError"||i.name==="SecurityError"?"CineView could not save the ticket in this browser. Check that site storage is available.":i.message,a.disabled=!1}});
