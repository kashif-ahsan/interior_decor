// ===== MOCK DATA =====
const PRODUCTS = [
  {id:1, name:"Golden Dome Table Lamp", price:129, cat:"table", isNew:true, img:"https://images.pexels.com/photos/34200624/pexels-photo-34200624.jpeg"},
  {id:2, name:"Aura Ring Pendant", price:189, cat:"pendant", isNew:false, img:"https://images.pexels.com/photos/28912914/pexels-photo-28912914.jpeg"},
  {id:3, name:"Tripod Floor Lamp", price:149, cat:"floor", isNew:false, img:"https://images.pexels.com/photos/19925080/pexels-photo-19925080.jpeg"},
  {id:4, name:"Ribbed Glass Table Lamp", price:99, cat:"table", isNew:false, img:"https://images.pexels.com/photos/5662139/pexels-photo-5662139.jpeg"},
  {id:5, name:"Arc Wall Sconce", price:79, cat:"wall", isNew:true, img:"https://images.pexels.com/photos/30455215/pexels-photo-30455215.jpeg"},
  {id:6, name:"Lantern Outdoor Light", price:159, cat:"outdoor", isNew:false, img:"https://images.pexels.com/photos/34297986/pexels-photo-34297986.jpeg"},
  {id:7, name:"Nordic Pendant Cluster", price:175, cat:"pendant", isNew:true, img:"https://images.pexels.com/photos/986735/pexels-photo-986735.jpeg"},
  {id:8, name:"Industrial Cage Pendant", price:139, cat:"pendant", isNew:false, img:"https://images.pexels.com/photos/3324435/pexels-photo-3324435.jpeg"},
];

const REVIEWS = [
  {name:"Sarah J.", quote:"The lamp is absolutely stunning! It adds such a warm and cozy vibe to my living room.", img:"https://images.pexels.com/photos/6263039/pexels-photo-6263039.jpeg"},
  {name:"Daniel K.", quote:"Build quality is excellent and it arrived faster than expected. Looks even better in person.", img:"https://images.pexels.com/photos/28912914/pexels-photo-28912914.jpeg"},
  {name:"Priya M.", quote:"Exactly the modern-meets-warm aesthetic I wanted for my studio. Highly recommend Lamply.", img:"https://images.pexels.com/photos/30455215/pexels-photo-30455215.jpeg"},
];

const CATEGORIES = [
  {name:"Table Lamps", count:12, cat:"table", img:"https://wahageg.com/wp-content/uploads/2025/05/266.jpg"},
  {name:"Floor Lamps", count:8, cat:"floor", img:"https://images.pexels.com/photos/10821415/pexels-photo-10821415.jpeg"},
  {name:"Pendant Lights", count:15, cat:"pendant", img:"https://images.pexels.com/photos/28912914/pexels-photo-28912914.jpeg"},
  {name:"Wall Lights", count:10, cat:"wall", img:"https://images.pexels.com/photos/30455215/pexels-photo-30455215.jpeg"},
];

// ===== STATE =====
let activeCat = "all";
let searchTerm = "";
let cart = JSON.parse(localStorage.getItem("lamply_cart") || "[]");
let reviewIndex = 0;

// ===== PRODUCT GRID =====
function renderProducts(){
  const grid = document.getElementById("productGrid");
  const empty = document.getElementById("emptyState");
  const filtered = PRODUCTS.filter(p => {
    const matchesCat = activeCat === "all" || p.cat === activeCat;
    const matchesSearch = !searchTerm || p.name.toLowerCase().includes(searchTerm);
    return matchesCat && matchesSearch;
  });

  grid.innerHTML = "";
  empty.hidden = filtered.length > 0;

  filtered.forEach(p => {
    const inCart = cart.some(c => c.id === p.id);
    const card = document.createElement("div");
    card.className = "product-card";
    card.innerHTML = `
      <div class="card-img">
        <img src="${p.img}" alt="${p.name}" loading="lazy">
        ${p.isNew ? '<span class="new-badge">New</span>' : ''}
      </div>
      <div class="card-body">
        <div class="card-info">
          <h4>${p.name}</h4>
          <p>$${p.price.toFixed(2)}</p>
        </div>
        <button class="add-cart-btn ${inCart ? 'added':''}" data-id="${p.id}" aria-label="Add to cart">🛒</button>
      </div>
    `;
    grid.appendChild(card);
  });

  document.querySelectorAll(".add-cart-btn").forEach(btn => {
    btn.addEventListener("click", () => addToCart(Number(btn.dataset.id)));
  });
}

// ===== CATEGORY PILLS =====
document.getElementById("categoryPills").addEventListener("click", e => {
  const btn = e.target.closest(".pill");
  if(!btn) return;
  document.querySelectorAll(".pill").forEach(p => p.classList.remove("active"));
  btn.classList.add("active");
  activeCat = btn.dataset.cat;
  renderProducts();
  document.getElementById("shop").scrollIntoView({behavior:"smooth"});
});

// ===== CATEGORY CIRCLES =====
function renderCategoryCircles(){
  const wrap = document.getElementById("categoryCircles");
  wrap.innerHTML = CATEGORIES.map(c => `
    <div class="cat-circle" data-cat="${c.cat}">
      <div class="circle-img"><img src="${c.img}" alt="${c.name}"></div>
      <h5>${c.name}</h5>
      <p>${c.count} items</p>
    </div>
  `).join("");

  wrap.querySelectorAll(".cat-circle").forEach(el => {
    el.addEventListener("click", () => {
      activeCat = el.dataset.cat;
      document.querySelectorAll(".pill").forEach(p => p.classList.toggle("active", p.dataset.cat === activeCat));
      renderProducts();
      document.getElementById("shop").scrollIntoView({behavior:"smooth"});
    });
  });
}

// ===== SEARCH =====
document.getElementById("searchToggle").addEventListener("click", () => {
  document.getElementById("searchBar").classList.toggle("open");
  document.getElementById("searchInput").focus();
});
document.getElementById("searchInput").addEventListener("input", e => {
  searchTerm = e.target.value.trim().toLowerCase();
  renderProducts();
});

// ===== CART =====
function saveCart(){
  localStorage.setItem("lamply_cart", JSON.stringify(cart));
}

function addToCart(id){
  const product = PRODUCTS.find(p => p.id === id);
  const existing = cart.find(c => c.id === id);
  if(existing){
    existing.qty += 1;
  } else {
    cart.push({...product, qty:1});
  }
  saveCart();
  renderProducts();
  renderCart();
  openCart();
}

function updateQty(id, delta){
  const item = cart.find(c => c.id === id);
  if(!item) return;
  item.qty += delta;
  if(item.qty <= 0){
    cart = cart.filter(c => c.id !== id);
  }
  saveCart();
  renderCart();
  renderProducts();
}

function removeItem(id){
  cart = cart.filter(c => c.id !== id);
  saveCart();
  renderCart();
  renderProducts();
}

function renderCart(){
  const wrap = document.getElementById("cartItems");
  const countEl = document.getElementById("cartCount");
  const totalEl = document.getElementById("cartTotal");

  const totalItems = cart.reduce((sum, c) => sum + c.qty, 0);
  const totalPrice = cart.reduce((sum, c) => sum + c.qty * c.price, 0);
  countEl.textContent = totalItems;
  totalEl.textContent = `$${totalPrice.toFixed(2)}`;

  if(cart.length === 0){
    wrap.innerHTML = `<p class="cart-empty">Your cart is empty. Start adding some light to your life ✨</p>`;
    return;
  }

  wrap.innerHTML = cart.map(item => `
    <div class="cart-item">
      <img src="${item.img}" alt="${item.name}">
      <div class="cart-item-info">
        <h5>${item.name}</h5>
        <p>$${item.price.toFixed(2)}</p>
        <div class="qty-controls">
          <button data-action="dec" data-id="${item.id}">−</button>
          <span>${item.qty}</span>
          <button data-action="inc" data-id="${item.id}">+</button>
          <button class="remove-item" data-action="remove" data-id="${item.id}">Remove</button>
        </div>
      </div>
    </div>
  `).join("");

  wrap.querySelectorAll("button").forEach(btn => {
    const id = Number(btn.dataset.id);
    const action = btn.dataset.action;
    btn.addEventListener("click", () => {
      if(action === "inc") updateQty(id, 1);
      else if(action === "dec") updateQty(id, -1);
      else if(action === "remove") removeItem(id);
    });
  });
}

function openCart(){
  document.getElementById("cartDrawer").classList.add("open");
  document.getElementById("cartOverlay").classList.add("open");
}
function closeCart(){
  document.getElementById("cartDrawer").classList.remove("open");
  document.getElementById("cartOverlay").classList.remove("open");
}
document.getElementById("cartToggle").addEventListener("click", openCart);
document.getElementById("cartClose").addEventListener("click", closeCart);
document.getElementById("cartOverlay").addEventListener("click", closeCart);

// ===== REVIEWS CAROUSEL =====
function renderReviews(){
  const track = document.getElementById("reviewTrack");
  const dots = document.getElementById("reviewDots");
  track.innerHTML = REVIEWS.map((r,i) => `
    <div class="review-slide ${i===0 ? 'active':''}">
      <div>
        <p class="quote">"${r.quote}"</p>
        <p class="stars">★★★★★</p>
        <p class="author">— ${r.name}</p>
      </div>
      <div class="review-img"><img src="${r.img}" alt="Review from ${r.name}"></div>
    </div>
  `).join("");
  dots.innerHTML = REVIEWS.map((_,i) => `<button class="${i===0?'active':''}" data-i="${i}"></button>`).join("");

  dots.querySelectorAll("button").forEach(btn => {
    btn.addEventListener("click", () => showReview(Number(btn.dataset.i)));
  });
}
function showReview(i){
  reviewIndex = i;
  document.querySelectorAll(".review-slide").forEach((el,idx) => el.classList.toggle("active", idx===i));
  document.querySelectorAll(".review-dots button").forEach((el,idx) => el.classList.toggle("active", idx===i));
}
document.getElementById("reviewNext").addEventListener("click", () => {
  reviewIndex = (reviewIndex + 1) % REVIEWS.length;
  showReview(reviewIndex);
});
setInterval(() => {
  reviewIndex = (reviewIndex + 1) % REVIEWS.length;
  showReview(reviewIndex);
}, 5000);

// ===== NEWSLETTER =====
document.getElementById("newsletterForm").addEventListener("submit", e => {
  e.preventDefault();
  const email = document.getElementById("newsletterEmail").value.trim();
  const msg = document.getElementById("newsletterMsg");
  if(!email || !email.includes("@")){
    msg.textContent = "Please enter a valid email address.";
    msg.hidden = false;
    return;
  }
  msg.textContent = `Thanks! We'll send lighting inspiration to ${email}.`;
  msg.hidden = false;
  document.getElementById("newsletterEmail").value = "";
});

// ===== MOBILE NAV =====
document.getElementById("hamburger").addEventListener("click", () => {
  document.getElementById("navLinks").classList.toggle("open");
});

// ===== INIT =====
renderProducts();
renderCategoryCircles();
renderCart();
renderReviews();