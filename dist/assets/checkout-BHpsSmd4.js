import{g as y,s as g,c as b,i as a,m as n,a as k,d as $,f as w,b as v}from"./ui-BY0bqMPa.js";/* empty css                 */import{g as S,i as C,a as D,b as q,e as x}from"./booking-store-CDg0N4_M.js";const e=y(),p=S(),E=C(e),d=p?.key===D(e)&&e.film.status==="now"?[...new Set(p.seats)]:[],m=d.map(t=>q.get(t)),r=d.some(t=>E.get(t)!=="available"),h=m.reduce((t,s)=>t+(s?.price??0),0),f=`./booking.html?${g(e)}`;b();const B=document.querySelector("#main");B.innerHTML=`<section class="shell flow">
  <a class="back-link" href="${f}">${a("arrow-left")} Back to seats</a>
  <p class="eyebrow"><span></span> STEP 2 OF 3</p><h1 class="display">Review & pay</h1>
  ${m.length&&!r?`
    <div class="checkout-grid">
      <form id="checkout-form" class="checkout-form">
        <section class="flow-card"><h2>Contact details</h2><p>Your name appears on the ticket. We’ll save your email with this demo booking.</p>
          <div class="form-fields">
            <label>Full name<input name="customerName" autocomplete="name" required maxlength="65" placeholder="Your full name"></label>
            <label>Email address<input name="email" type="email" autocomplete="email" required maxlength="120" placeholder="you@example.com"></label>
          </div>
        </section>
        <section class="flow-card"><h2>Payment method</h2><p class="demo-note">${a("lock-keyhole")} Demo only. No charge or payment details required.</p>
          <fieldset class="payment-options"><legend>Choose an option</legend>
            <label><input type="radio" name="payment" value="Demo card" checked> ${a("credit-card")} Demo card</label>
            <label><input type="radio" name="payment" value="Demo wallet"> ${a("wallet")} Demo wallet</label>
          </fieldset>
        </section>
        <button class="button button-primary" id="pay" type="submit">Simulate payment · ${n(h)} ${a("arrow-right")}</button>
        <p id="checkout-message" class="flow-message" role="alert"></p>
      </form>
      <aside class="flow-card checkout-summary" aria-label="Booking summary">
        <div class="checkout-film"><img src="${k(e.film)}" alt=""><div><h2>${e.film.title}</h2><p>${e.film.format} · ${e.film.language}</p></div></div>
        <p>${a("map-pin")} ${e.theatre.name} · ${e.theatre.room}</p>
        <p>${a("calendar-days")} ${$(e.date)} · ${w(e.time)}</p>
        <ul class="checkout-seats">${m.map(t=>`<li><span>Seat <strong>${t.id}</strong> · ${t.tier}</span><span>${n(t.price)}</span></li>`).join("")}</ul>
        <div class="checkout-total"><strong>Total</strong><strong>${n(h)}</strong></div>
      </aside>
    </div>`:`<div class="empty-state flow-empty"><h2>${r?"Some seats are no longer available.":"Choose your seats first."}</h2>
      <p>${r?"Availability changed for this show. Return to the auditorium to find seats.":"Your show and seat details will appear here after selection."}</p>
      <a class="button button-primary" href="${f}">Choose seats ${a("arrow-right")}</a>
    </div>`}
</section>`;v();const c=document.querySelector("#checkout-form");c?.addEventListener("submit",async t=>{t.preventDefault();const s=document.querySelector("#pay"),l=document.querySelector("#checkout-message"),i=new FormData(c),u=i.get("customerName").trim();if(!u){l.textContent="Enter the name that should appear on the ticket.",c.elements.customerName.focus();return}s.disabled=!0,l.textContent="";try{const o=await x(e,d,{name:u,email:i.get("email").trim()},i.get("payment"));location.href=`./ticket.html?id=${encodeURIComponent(o.id)}`}catch(o){l.textContent=o.name==="QuotaExceededError"||o.name==="SecurityError"?"CineView could not save the ticket in this browser. Check that site storage is available.":o.message,s.disabled=!1}});
