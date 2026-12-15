import{g as w,s as $,c as S,i as a,m as d,a as C,d as q,f as D,t as E,b as x}from"./ui-DK1f8SYb.js";/* empty css                 */import{g as b,i as k,c as v,e as B,h as L}from"./booking-store-tJglpECu.js";const t=w(),f=b(),N=k(t),c=f?.key===v(t)&&t.film.status==="now"?[...new Set(f.seats)]:[],h=c.map(e=>B.get(e)),u=c.some(e=>N.get(e)!=="available"),y=h.reduce((e,o)=>e+(o?.price??0),0),g=`./booking.html?${$(t)}`;S();const R=document.querySelector("#main");R.innerHTML=`<section class="shell flow">
  <a class="back-link" href="${g}">${a("arrow-left")} Back to seats</a>
  <p class="eyebrow"><span></span> STEP 2 OF 3</p><h1 class="display">Review & pay</h1>
  ${h.length&&!u?`
    <div class="checkout-grid">
      <form id="checkout-form" class="checkout-form">
        <section class="flow-card"><h2>${a("users")} Contact details</h2><p>Your name appears on the ticket. We’ll save your email with this demo booking.</p>
          <div class="form-fields">
            <label>Full name<input name="customerName" autocomplete="name" required maxlength="65" placeholder="Your full name"></label>
            <label>Email address<input name="email" type="email" autocomplete="email" required maxlength="120" placeholder="you@example.com"></label>
          </div>
        </section>
        <section class="flow-card"><h2>${a("wallet")} Payment method</h2><p class="demo-note">${a("lock-keyhole")} Demo only. No charge or payment details required.</p>
          <fieldset class="payment-options"><legend>Choose an option</legend>
            <label><input type="radio" name="payment" value="Demo card" checked> ${a("credit-card")} Demo card</label>
            <label><input type="radio" name="payment" value="Demo wallet"> ${a("wallet")} Demo wallet</label>
          </fieldset>
        </section>
        <button class="button button-primary" id="pay" type="submit">Simulate payment · ${d(y)} ${a("arrow-right")}</button>
        <p id="checkout-message" class="flow-message" role="alert"></p>
      </form>
      <aside class="flow-card checkout-summary" aria-label="Booking summary">
        <div class="checkout-film"><img src="${C(t.film)}" alt=""><div><h2>${t.film.title}</h2><p>${t.film.format} · ${t.film.language}</p></div></div>
        <p>${a("map-pin")} ${t.theatre.name} · ${t.theatre.room}</p>
        <p>${a("calendar-days")} ${q(t.date)} · ${D(t.time)}</p>
        <ul class="checkout-seats">${h.map(e=>`<li style="--tier:${E[e.tier].color}"><span>Seat <strong>${e.id}</strong> · ${e.tier}</span><span>${d(e.price)}</span></li>`).join("")}</ul>
        <div class="checkout-total"><strong>Total</strong><strong>${d(y)}</strong></div>
      </aside>
    </div>`:`<div class="empty-state flow-empty">${a("armchair")}<h2>${u?"Some seats are no longer available.":"Choose your seats first."}</h2>
      <p>${u?"Availability changed for this show. Return to the auditorium to find seats.":"Your show and seat details will appear here after selection."}</p>
      <a class="button button-primary" href="${g}">Choose seats ${a("arrow-right")}</a>
    </div>`}
</section>`;x();let l=!1;const s=document.querySelector("#checkout-form");function p(){if(!s||l)return;const e=k(t),o=c.filter(m=>e.get(m)!=="available"),i=b(),r=i?.key!==v(t)||i.seats.join(",")!==c.join(",");document.querySelector("#pay").disabled=!!(o.length||r),document.querySelector("#checkout-message").textContent=o.length?"No longer available: "+o.join(", ")+". Return to seats to update your selection.":r?"Your seat selection changed. Return to seats to review it.":""}window.addEventListener("storage",e=>{(!e.key||e.key==="cineview.bookings.v1")&&p()});window.addEventListener("pageshow",e=>{e.persisted&&(l=!1,s?.removeAttribute("aria-busy"),p())});s?.addEventListener("submit",async e=>{e.preventDefault();const o=document.querySelector("#pay");if(l||o.disabled)return;const i=document.querySelector("#checkout-message"),r=new FormData(s),m=r.get("customerName").trim();if(!m){i.textContent="Enter the name that should appear on the ticket.",s.elements.customerName.focus();return}o.disabled=!0,l=!0,s.setAttribute("aria-busy","true"),i.textContent="Saving your ticket…";try{const n=await L(t,c,{name:m,email:r.get("email").trim()},r.get("payment"));location.href=`./ticket.html?id=${encodeURIComponent(n.id)}`}catch(n){if(l=!1,s.removeAttribute("aria-busy"),p(),o.disabled)return;i.textContent=n.name==="QuotaExceededError"||n.name==="SecurityError"?"CineView could not save the ticket in this browser. Check that site storage is available.":n.message}});
