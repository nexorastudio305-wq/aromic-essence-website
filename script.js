const money = n => "₹" + Number(n).toLocaleString("en-IN");
const products = window.AROMIC_PRODUCTS || [];
const cart = new Map();
const masalaGrid = document.getElementById("masalaGrid");
const honeyGrid = document.getElementById("honeyGrid");
let activeFilter = "All";

function card(p){
  return `<article class="product-card">
    <div class="product-image ${p.size.toLowerCase().includes("pouch") ? "pouch-photo" : ""}"><img src="${p.image}" alt="${p.name} ${p.size}" loading="lazy"><span class="product-size">${p.size}</span></div>
    <div class="product-info"><div class="product-meta">${p.category}</div><h3>${p.name}</h3>
      <div class="product-bottom"><span class="price">${money(p.price)}</span><button class="add-btn" data-add="${p.id}">ADD TO CART +</button></div>
    </div>
  </article>`;
}
function render(){
  masalaGrid.innerHTML = products.filter(p=>p.category==="Masalas" && (activeFilter==="All" || p.name===activeFilter)).map(card).join("");
  honeyGrid.innerHTML = products.filter(p=>p.category==="Honey").map(card).join("");
}
document.getElementById("masalaFilters").addEventListener("click",e=>{
  const b=e.target.closest("[data-filter]"); if(!b)return;
  activeFilter=b.dataset.filter;
  document.querySelectorAll(".filter").forEach(x=>x.classList.toggle("active",x===b));
  render();
});
document.addEventListener("click",e=>{
  const b=e.target.closest("[data-add]"); if(!b)return;
  const id=b.dataset.add; cart.set(id,(cart.get(id)||0)+1); updateCart();
  toast("Added to your cart");
});
function updateCart(){
  const count=[...cart.values()].reduce((a,b)=>a+b,0);
  document.getElementById("cartCount").textContent=count;
  const chosen=products.filter(p=>cart.has(p.id));
  const wrap=document.getElementById("cartItems");
  if(!chosen.length){wrap.innerHTML='<div class="empty-cart">Your cart is waiting for something lovely.</div>';}
  else wrap.innerHTML=chosen.map(p=>`<div class="cart-line">
    <img src="${p.image}" alt=""><div><h4>${p.name}</h4><small>${p.size} · ${money(p.price)}</small>
    <div class="qty-controls"><button data-qty="${p.id}" data-change="-1">−</button><span>${cart.get(p.id)}</span><button data-qty="${p.id}" data-change="1">+</button></div></div>
    <span class="cart-line-price">${money(p.price*cart.get(p.id))}</span></div>`).join("");
  const total=chosen.reduce((sum,p)=>sum+p.price*cart.get(p.id),0);
  document.getElementById("subtotal").textContent=money(total);
}
document.getElementById("cartItems").addEventListener("click",e=>{
  const b=e.target.closest("[data-qty]");if(!b)return;
  const id=b.dataset.qty,next=(cart.get(id)||0)+Number(b.dataset.change);
  if(next<=0)cart.delete(id);else cart.set(id,next);updateCart();
});
const drawer=document.getElementById("cartDrawer"),overlay=document.getElementById("overlay");
function openCart(){drawer.classList.add("open");overlay.classList.add("open");drawer.setAttribute("aria-hidden","false");}
function closeCart(){drawer.classList.remove("open");overlay.classList.remove("open");drawer.setAttribute("aria-hidden","true");}
document.getElementById("cartOpen").addEventListener("click",openCart);
document.getElementById("cartClose").addEventListener("click",closeCart);
overlay.addEventListener("click",closeCart);
document.getElementById("checkoutBtn").addEventListener("click",()=>{
  if(!cart.size){toast("Your cart is empty");return;}
  const lines=products.filter(p=>cart.has(p.id)).map(p=>`${p.name} (${p.size}) x ${cart.get(p.id)} — ${money(p.price*cart.get(p.id))}`);
  const total=products.filter(p=>cart.has(p.id)).reduce((s,p)=>s+p.price*cart.get(p.id),0);
  const msg=`Hello Aromic Essence! I'd like to enquire about this order:\n\n${lines.join("\n")}\n\nSubtotal: ${money(total)}\n\nPlease share the delivery details.`;
  window.open("https://wa.me/917085920589?text="+encodeURIComponent(msg),"_blank","noopener");
});
document.getElementById("menuToggle").addEventListener("click",()=>document.getElementById("mainNav").classList.toggle("open"));
document.querySelectorAll("#mainNav a").forEach(a=>a.addEventListener("click",()=>document.getElementById("mainNav").classList.remove("open")));
let toastTimer;function toast(s){const el=document.getElementById("toast");el.textContent=s;el.classList.add("show");clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.classList.remove("show"),1800);}
document.getElementById("year").textContent=new Date().getFullYear();
render();updateCart();
