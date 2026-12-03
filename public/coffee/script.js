const RATE = 4100; // 1 USD = 4100 KHR
const MENU = [
  {id:1,name:"Iced Latte",kh:"ឡាតេទឹកកក",price:2.0,emoji:"🧊"},
  {id:2,name:"Cappuccino",kh:"កាពូឈីណូ",price:2.25,emoji:"☕"},
  {id:3,name:"Americano",kh:"អាមេរិកាណូ",price:1.75,emoji:"🖤"},
  {id:4,name:"Khmer Iced Coffee",kh:"កាហ្វេទឹកដោះគោ",price:1.5,emoji:"🥛"},
  {id:5,name:"Matcha Latte",kh:"តែបៃតង",price:2.5,emoji:"🍵"},
  {id:6,name:"Caramel Macchiato",kh:"ការ៉ាមែល",price:2.75,emoji:"🍮"}
];
const SIZE = {S:0,M:0.5,L:1};
const $ = id => document.getElementById(id);
const usd = n => "$" + n.toFixed(2);
function fmtKhr(n){return (Math.round(n*RATE/100)*100).toLocaleString()+"៛";}

// Output: menu
$("menuGrid").innerHTML = MENU.map(m=>`<div class="item"><div class="emoji">${m.emoji}</div><h3>${m.name}</h3><div>${m.kh}</div><div class="price">${usd(m.price)} · ${fmtKhr(m.price)}</div><button class="btn" data-id="${m.id}">Order</button></div>`).join("");
$("drink").innerHTML = MENU.map(m=>`<option value="${m.id}">${m.name} – ${usd(m.price)}</option>`).join("");
$("menuGrid").addEventListener("click",e=>{const id=e.target.dataset.id;if(id){$("drink").value=id;calc();$("order").scrollIntoView();}});

// Business logic: total
function calc(){
  const m = MENU.find(x=>x.id==$("drink").value);
  const qty = Math.max(1, parseInt($("qty").value)||1);
  const total = (m.price + SIZE[$("size").value]) * qty;
  $("totalUsd").textContent = usd(total); $("totalKhr").textContent = fmtKhr(total);
  return {m,qty,total};
}
["drink","size","qty"].forEach(id=>$(id).addEventListener("input",calc));
calc();

// Business logic: validation + save
const load = () => JSON.parse(localStorage.getItem("orders")||"[]");
const save = o => localStorage.setItem("orders", JSON.stringify(o));
$("orderForm").addEventListener("submit",e=>{
  e.preventDefault();
  const name=$("name").value.trim(), phone=$("phone").value.replace(/\s/g,""), pickup=$("pickup").value;
  let err="";
  if(!name) err="សូមបញ្ចូលឈ្មោះ / Please enter your name.";
  else if(!/^0\d{8,9}$/.test(phone)) err="លេខទូរស័ព្ទមិនត្រឹមត្រូវ / Phone must be 9–10 digits starting with 0.";
  else if(!pickup) err="សូមជ្រើសម៉ោងមកយក / Please choose a pickup time.";
  else if(!(parseInt($("qty").value)>=1)) err="Quantity must be at least 1.";
  $("error").textContent=err; if(err) return;
  const {m,qty,total}=calc();
  const order={id:Date.now(),name,phone,pickup,drink:m.name,size:$("size").value,sugar:$("sugar").value,ice:$("ice").value,qty,note:$("note").value.trim(),total};
  const orders=load(); orders.push(order); save(orders);
  $("confirm").classList.remove("hidden");
  $("confirm").innerHTML=`<h3>✅ ការបញ្ជាក់ Order #${order.id.toString().slice(-5)}</h3><p>Thank you <b>${esc(name)}</b>! ${qty} × ${m.name} (${order.size}, sugar ${order.sugar}, ${order.ice})<br>Pickup at <b>${pickup}</b> · Total <b>${usd(total)} / ${fmtKhr(total)}</b></p>`;
  e.target.reset(); calc(); renderOrders();
});
function esc(s){return s.replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}

// Sort orders by pickup time
function renderOrders(){
  const orders=load().sort((a,b)=>a.pickup.localeCompare(b.pickup));
  $("orderList").innerHTML = orders.length ? orders.map(o=>`<div class="order"><div><div class="time">${o.pickup}</div>${esc(o.name)} · ${esc(o.phone)}</div><div>${o.qty} × ${o.drink} (${o.size})<br>Sugar ${o.sugar}, ${o.ice}${o.note?`<br><i>${esc(o.note)}</i>`:""}</div><div><b>${usd(o.total)}</b><br>${fmtKhr(o.total)}</div></div>`).join("") : "<p>No orders yet.</p>";
}
$("clearOrders").addEventListener("click",()=>{save([]);renderOrders();});
renderOrders();

// Open / closed status
(function(){
  const d=new Date(), day=d.getDay(), mins=d.getHours()*60+d.getMinutes();
  const [o,c]= (day===0||day===6)?[420,1260]:[390,1200];
  const open=mins>=o&&mins<c;
  $("openStatus").textContent = open?"🟢 Open now / កំពុងបើក":"🔴 Closed now / បិទ";
})();
