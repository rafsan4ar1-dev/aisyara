/* AISYARA shared site behaviour: chrome, cart, checkout, sale, animations */
(function(){
const A = window.AIS;
const $ = (s,r=document)=>r.querySelector(s);
const $$ = (s,r=document)=>[...r.querySelectorAll(s)];
A.$=$;A.$$=$$;
const IMG = 'assets/img/';
A.img = f => IMG + f;
A.fmt = n => 'Rp ' + Math.round(n).toLocaleString('id-ID');
A.byId = id => A.products.find(p=>p.id===id);
A.col = id => A.collections.find(c=>c.id===id);

/* ---------- sale ---------- */
A.saleLive = () => {
  const s=A.sale; if(!s||!s.active) return false;
  const now=Date.now();
  return now>=Date.parse(s.start) && now<=Date.parse(s.end);
};
A.priceOf = p => {
  let off=0;
  if(A.saleLive()){ off = A.sale.items[p.id] || A.sale.items['*'] || 0; }
  const price = off ? Math.round(p.price*(1-off/100)/1000)*1000 : p.price;
  return {price, was: off? p.price : null, off};
};
A.priceHTML = p => {
  const r=A.priceOf(p);
  return r.was ? `<s>${A.fmt(r.was)}</s><span class="now">${A.fmt(r.price)}</span>` : A.fmt(r.price);
};

/* ---------- storage ---------- */
const KEY='aisyara_bag_v1';
let bag=[];
try{ bag=JSON.parse(localStorage.getItem(KEY)||'[]').filter(l=>A.byId(l.id)); }catch(e){ bag=[]; }
const save=()=>{ try{ localStorage.setItem(KEY,JSON.stringify(bag)); }catch(e){} };

/* ---------- chrome ---------- */
const page=document.body.dataset.page||'';
const solid=document.body.dataset.header==='solid';
const colLinks=A.collections.map(c=>`<a href="collection.html?c=${c.id}">${c.name}<span>${c.num}</span></a>`).join('');

const chrome=`
<div class="loader"><img src="assets/brand/monogram-dark.png" alt=""></div>
<div class="salebar" id="salebar"></div>
<header class="header ${solid?'always':''}" id="header">
  <div class="hl"><button class="menu-btn" aria-label="Menu" id="menuBtnM"><span></span><span></span></button>
  <nav class="nav">
    <div class="dd"><a href="shop.html" class="${page==='shop'||page==='collection'?'active':''}">Collections</a><div class="dd-panel">${colLinks}<a href="shop.html">Shop all<span>&rarr;</span></a></div></div>
    <a href="shop.html" class="${page==='shop'?'active':''}">Shop</a>
    <a href="about.html" class="${page==='about'?'active':''}">Our Story</a>
  </nav></div>
  <a href="index.html" class="logo" aria-label="AISYARA home">
    <img class="l-light" src="assets/brand/logo-light.png" alt="AISYARA">
    <img class="l-dark" src="assets/brand/logo-dark.png" alt="">
  </a>
  <nav class="nav nav--right m">
    <a href="about.html#community" class="hide-s">ALady Club</a>
    <button class="bag-btn" id="bagBtn" aria-label="Open bag"><span class="bag-label">Bag</span><span class="bag-count" id="bagCount">0</span></button>
  </nav>
</header>
<div class="mmenu" id="mmenu">
  <button class="close" id="mClose">Close</button>
  ${A.collections.map(c=>`<a href="collection.html?c=${c.id}">${c.name}<small>${c.num}</small></a>`).join('')}
  <a href="shop.html">Shop all<small>&rarr;</small></a>
  <a href="about.html">Our Story<small>&rarr;</small></a>
</div>
<div class="scrim" id="scrim"></div>
<aside class="drawer" id="drawer" aria-label="Shopping bag">
  <div class="hd"><h3>Your Bag</h3><button id="drawerClose">Close</button></div>
  <div class="bd" id="bagBody"></div>
  <div class="ft" id="bagFoot"></div>
</aside>
<div class="modal" id="checkout">
  <form class="box" id="coForm">
    <button type="button" class="x" id="coClose">Close</button>
    <p class="eyebrow">Checkout</p>
    <h3>Delivery details</h3>
    <p class="sub">Your order is confirmed personally by our team on WhatsApp, with payment details and shipping cost.</p>
    <div class="field"><label>Full name</label><input name="name" required autocomplete="name"></div>
    <div class="two">
      <div class="field"><label>WhatsApp number</label><input name="phone" required inputmode="tel" autocomplete="tel" placeholder="08..."></div>
      <div class="field"><label>Email (optional)</label><input name="email" type="email" autocomplete="email"></div>
    </div>
    <div class="field"><label>Address</label><textarea name="address" rows="2" required autocomplete="street-address"></textarea></div>
    <div class="two">
      <div class="field"><label>City</label><input name="city" required autocomplete="address-level2"></div>
      <div class="field"><label>Postal code</label><input name="postal" inputmode="numeric" autocomplete="postal-code"></div>
    </div>
    <label class="eyebrow" style="display:block;margin-top:6px">Preferred payment</label>
    <div class="paysel">
      <label><input type="radio" name="pay" value="Bank transfer" checked><span>Bank transfer<small>BCA · Mandiri · BNI</small></span></label>
      <label><input type="radio" name="pay" value="QRIS"><span>QRIS<small>Any banking app</small></span></label>
      <label><input type="radio" name="pay" value="E-wallet"><span>E-wallet<small>GoPay · OVO · DANA</small></span></label>
      <label><input type="radio" name="pay" value="Card"><span>Card<small>Visa · Mastercard</small></span></label>
    </div>
    <div class="field"><label>Notes (optional)</label><input name="notes" placeholder="Gift wrap, size questions..."></div>
    <div id="coSummary" style="margin:18px 0 22px;font-size:14px"></div>
    <button class="btn btn--solid btn--block" type="submit">Place order via WhatsApp</button>
  </form>
</div>
<div class="lightbox" id="lightbox"><img alt=""></div>
<div class="toast" id="toast"></div>`;
document.body.insertAdjacentHTML('afterbegin',chrome);

const footer=`
<footer class="footer">
  <div class="container">
    <div class="top">
      <div><img src="assets/brand/logo-light.png" alt="AISYARA"><p class="tagline">Elegant, dignified Muslim wear, with a story behind every design.</p></div>
      <div><h6>Collections</h6><ul>${A.collections.map(c=>`<li><a href="collection.html?c=${c.id}">${c.name}</a></li>`).join('')}<li><a href="shop.html">Shop all</a></li></ul></div>
      <div><h6>The House</h6><ul><li><a href="about.html">Our Story</a></li><li><a href="about.html#vision">Vision &amp; Mission</a></li><li><a href="about.html#community">ALady Club</a></li><li><a href="about.html#care">Every purchase means you care</a></li></ul></div>
      <div><h6>Client Care</h6><ul><li><a href="https://wa.me/${A.config.whatsapp}" target="_blank" rel="noopener">WhatsApp</a></li><li><a href="${A.config.instagram}" target="_blank" rel="noopener">Instagram</a></li><li><a href="mailto:${A.config.email}">${A.config.email}</a></li><li>East Jakarta, Indonesia</li></ul></div>
    </div>
    <div class="bottom"><span>&copy; ${new Date().getFullYear()} A I S Y A R A. All rights reserved.</span><div class="pay"><span>BCA</span><span>MANDIRI</span><span>QRIS</span><span>GOPAY</span><span>OVO</span><span>VISA</span></div></div>
  </div>
</footer>`;
document.body.insertAdjacentHTML('beforeend',footer);

/* header & menu */
const header=$('#header');
const onScroll=()=>{ if(!solid) header.classList.toggle('solid', scrollY>40); };
addEventListener('scroll',onScroll,{passive:true}); onScroll();
const mm=$('#mmenu');
$('#menuBtnM').onclick=()=>mm.classList.add('open');
$('#mClose').onclick=()=>mm.classList.remove('open');
const hs=document.createElement('style');hs.textContent='@media(max-width:860px){.hide-s,.bag-label{display:none}}';document.head.appendChild(hs);

/* sale bar */
const sb=$('#salebar');
function renderBar(){
  if(!A.saleLive()){ document.body.classList.add('no-bar'); return; }
  const left=Date.parse(A.sale.end)-Date.now();
  if(left<=0){ document.body.classList.add('no-bar'); return; }
  const d=Math.floor(left/864e5), h=Math.floor(left/36e5)%24, m=Math.floor(left/6e4)%60, s=Math.floor(left/1e3)%60;
  const pad=n=>String(n).padStart(2,'0');
  sb.innerHTML=`<b>${A.sale.name}</b><span>${A.sale.message}</span><span class="count hide-m">Ends in ${d}d ${pad(h)}:${pad(m)}:${pad(s)}</span><a href="shop.html?sale=1">Shop the edit</a>`;
}
renderBar(); setInterval(renderBar,1000);

/* toast */
let tt;
A.toast=(html)=>{ const t=$('#toast'); t.innerHTML=html; t.classList.add('on'); clearTimeout(tt); tt=setTimeout(()=>t.classList.remove('on'),3200); };

/* ---------- bag ---------- */
const drawer=$('#drawer'), scrim=$('#scrim');
A.openBag=()=>{ renderBag(); drawer.classList.add('on'); scrim.classList.add('on'); };
A.closeAll=()=>{ drawer.classList.remove('on'); scrim.classList.remove('on'); $('#checkout').classList.remove('on'); };
$('#bagBtn').onclick=A.openBag; $('#drawerClose').onclick=A.closeAll; scrim.onclick=A.closeAll;
addEventListener('keydown',e=>{ if(e.key==='Escape'){ A.closeAll(); $('#lightbox').classList.remove('on'); mm.classList.remove('open'); } });

function totals(){
  let sub=0, full=0, n=0;
  bag.forEach(l=>{ const p=A.byId(l.id); const r=A.priceOf(p); sub+=r.price*l.qty; full+=p.price*l.qty; n+=l.qty; });
  return {sub, save: full-sub, n};
}
function count(){ const c=$('#bagCount'); c.textContent=totals().n; c.classList.remove('bump'); void c.offsetWidth; c.classList.add('bump'); }
A.add=(id,color,size,qty=1,silent)=>{
  const ex=bag.find(l=>l.id===id&&l.color===color&&l.size===size);
  if(ex) ex.qty+=qty; else bag.push({id,color,size,qty});
  save(); count();
  if(!silent){ const p=A.byId(id); A.toast(`${p.name} added to your bag <a href="#" onclick="AIS.openBag();return false">View bag</a>`); }
};
A.buyNow=(id,color,size,qty=1)=>{ A.add(id,color,size,qty,true); A.openCheckout(); };

function renderBag(){
  const body=$('#bagBody'), foot=$('#bagFoot');
  if(!bag.length){
    body.innerHTML=`<div class="empty"><p>Your bag is waiting.</p><a class="btn" href="shop.html">Discover the collections</a></div>`;
    foot.innerHTML=''; return;
  }
  body.innerHTML=bag.map((l,i)=>{ const p=A.byId(l.id); const r=A.priceOf(p); return `
    <div class="line-item">
      <img src="${A.img(p.images[(A.colorImages[p.id]||{})[l.color]||0])}" alt="${p.name}">
      <div><h4>${p.name}</h4><div class="v">${l.color} · ${l.size}</div>
        <div class="qty"><button data-q="${i}" data-d="-1" aria-label="Decrease">&minus;</button><span>${l.qty}</span><button data-q="${i}" data-d="1" aria-label="Increase">+</button></div>
        <button class="rm" data-rm="${i}">Remove</button></div>
      <div class="price">${r.was?`<s>${A.fmt(r.was*l.qty)}</s><span class="now">${A.fmt(r.price*l.qty)}</span>`:A.fmt(r.price*l.qty)}</div>
    </div>`;}).join('');
  const t=totals();
  foot.innerHTML=`${t.save?`<div class="row save"><span>${A.sale.name} savings</span><span>&minus; ${A.fmt(t.save)}</span></div>`:''}
    <div class="row total"><span>Subtotal</span><span>${A.fmt(t.sub)}</span></div>
    <button class="btn btn--solid btn--block" id="toCheckout">Checkout</button>
    <p class="note">Shipping calculated at confirmation · Complimentary signature packaging</p>`;
  $('#toCheckout').onclick=A.openCheckout;
  $$('[data-q]',body).forEach(b=>b.onclick=()=>{ const l=bag[b.dataset.q]; l.qty+=+b.dataset.d; if(l.qty<1) bag.splice(b.dataset.q,1); save(); count(); renderBag(); });
  $$('[data-rm]',body).forEach(b=>b.onclick=()=>{ bag.splice(b.dataset.rm,1); save(); count(); renderBag(); });
}

/* ---------- checkout ---------- */
A.openCheckout=()=>{
  if(!bag.length){ A.openBag(); return; }
  drawer.classList.remove('on'); scrim.classList.add('on');
  const t=totals();
  $('#coSummary').innerHTML=bag.map(l=>{const p=A.byId(l.id);return `<div class="row" style="display:flex;justify-content:space-between"><span>${l.qty} × ${p.name} <small style="color:var(--taupe)">(${l.color}, ${l.size})</small></span><span>${A.fmt(A.priceOf(p).price*l.qty)}</span></div>`}).join('')+
    `<div style="display:flex;justify-content:space-between;border-top:1px solid var(--line);margin-top:10px;padding-top:10px"><b style="font-weight:400">Subtotal</b><b style="font-weight:400">${A.fmt(t.sub)}</b></div>`;
  $('#checkout').classList.add('on');
};
$('#coClose').onclick=A.closeAll;
$('#checkout').addEventListener('click',e=>{ if(e.target.id==='checkout') A.closeAll(); });
$('#coForm').onsubmit=e=>{
  e.preventDefault();
  const f=Object.fromEntries(new FormData(e.target));
  const t=totals();
  const lines=bag.map(l=>{const p=A.byId(l.id);return `• ${l.qty} x ${p.name} (${l.color}, ${l.size}) - ${A.fmt(A.priceOf(p).price*l.qty)}`;}).join('\n');
  const msg=`Assalamu'alaikum AISYARA, I would like to place an order:\n\n${lines}\n\nSubtotal: ${A.fmt(t.sub)}${t.save?`\n(${A.sale.name} savings: ${A.fmt(t.save)})`:''}\n\nName: ${f.name}\nWhatsApp: ${f.phone}${f.email?`\nEmail: ${f.email}`:''}\nAddress: ${f.address}, ${f.city} ${f.postal||''}\nPayment: ${f.pay}${f.notes?`\nNotes: ${f.notes}`:''}`;
  window.open(`https://wa.me/${A.config.whatsapp}?text=${encodeURIComponent(msg)}`,'_blank');
  bag=[]; save(); count(); A.closeAll();
  A.toast('Thank you. We will confirm your order on WhatsApp.');
};

/* ---------- lightbox ---------- */
A.zoom=src=>{ const lb=$('#lightbox'); lb.querySelector('img').src=src; lb.classList.add('on'); };
$('#lightbox').onclick=()=>$('#lightbox').classList.remove('on');

/* ---------- product card ---------- */
A.card=(p,i=0)=>{
  const r=A.priceOf(p);
  const tag = r.off ? `<span class="tag">${A.sale.name} · −${r.off}%</span>` : (p.type.includes('Limited')?`<span class="tag tag--gold">Limited</span>`:'');
  return `<article class="p-card" style="animation-delay:${Math.min(i,12)*60}ms">
    <a class="media" href="collection.html?c=${p.collection}&p=${p.id}">${tag}
      <img src="${A.img(p.images[0])}" alt="${p.name}" loading="lazy">
      ${p.images[1]?`<img class="alt" src="${A.img(p.images[1])}" alt="" loading="lazy">`:''}
    </a>
    <button class="quick" data-quick="${p.id}">Add to bag · ${p.sizes[0]==='One Size'?'One size':'Select size'}</button>
    <div class="info"><div><h4>${p.name}</h4><div class="type">${p.type}</div></div><div class="price">${A.priceHTML(p)}</div></div>
  </article>`;
};
document.addEventListener('click',e=>{
  const b=e.target.closest('[data-quick]'); if(!b) return;
  const p=A.byId(b.dataset.quick);
  if(p.sizes[0]==='One Size'){ A.add(p.id,p.colors[0],'One Size'); }
  else location.href=`collection.html?c=${p.collection}&p=${p.id}`;
});

/* ---------- reveal on scroll ---------- */
A.observe=()=>{
  // clip-path hides an element from IntersectionObserver, so image reveals watch their parent
  const io=new IntersectionObserver(es=>es.forEach(en=>{ if(en.isIntersecting){ const t=en.target; (t._kids||[t]).forEach(k=>k.classList.add('in')); io.unobserve(t);} }),{threshold:.12,rootMargin:'0px 0px -6% 0px'});
  $$('.reveal:not(.in),.words:not(.in)').forEach(el=>io.observe(el));
  $$('.reveal-img:not(.in)').forEach(el=>{ const p=el.parentElement; (p._kids=p._kids||[]).push(el); io.observe(p); });
};
A.splitWords=el=>{
  el.innerHTML=el.textContent.trim().split(/\s+/).map((w,i)=>`<span class="w" style="transition-delay:${i*45}ms">${w}</span>`).join(' ');
};

count();
addEventListener('load',()=>document.body.classList.add('loaded'));
setTimeout(()=>document.body.classList.add('loaded'),2500);
document.addEventListener('DOMContentLoaded',()=>{ $$('.words').forEach(A.splitWords); A.observe(); });
})();
