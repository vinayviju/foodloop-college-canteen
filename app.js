const STORAGE_KEY = "foodloop_college_canteen_v1";
const form = document.getElementById("foodForm");
const grid = document.getElementById("listingGrid");
const empty = document.getElementById("emptyState");
const search = document.getElementById("searchInput");
let listings = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");

function save(){ localStorage.setItem(STORAGE_KEY, JSON.stringify(listings)); render(); }
function safeText(value){ return String(value).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c])); }
function render(){
  document.getElementById("totalListings").textContent = listings.length;
  const kg = listings.reduce((sum,item)=>sum + Number(item.quantity),0);
  document.getElementById("totalKg").textContent = `${kg.toFixed(1)} kg`;
  document.getElementById("claimedCount").textContent = listings.filter(x=>x.status==="Redistributed").length;
  const term = search.value.trim().toLowerCase();
  const filtered = listings.filter(x => `${x.food} ${x.category}`.toLowerCase().includes(term));
  grid.innerHTML = filtered.map(item => `<article class="listing">
    <span class="pill">${safeText(item.category)}</span>
    <h3>${safeText(item.food)}</h3>
    <p><strong>${Number(item.quantity).toFixed(1)} kg</strong> recorded · Prepared at ${safeText(item.prepared)}</p>
    <p>Handling: ${safeText(item.handling)}</p><p>Contact: ${safeText(item.contact)}</p>
    <p>Status: <strong>${safeText(item.status)}</strong></p>
    <button data-id="${item.id}" ${item.status==="Redistributed"?"disabled":""}>${item.status==="Redistributed"?"Marked redistributed":"Mark as redistributed"}</button>
  </article>`).join("");
  empty.hidden = filtered.length !== 0;
  if(listings.length && !filtered.length) empty.textContent = "No matching food listings found.";
  else empty.textContent = "No listings yet. Add the first surplus food entry above.";
}
form.addEventListener("submit", event=>{
  event.preventDefault();
  const data = Object.fromEntries(new FormData(form).entries());
  listings.unshift({...data,id:Date.now(),status:"Available"});
  save(); form.reset();
  document.getElementById("listings").scrollIntoView({behavior:"smooth"});
});
grid.addEventListener("click",event=>{
  const button = event.target.closest("button[data-id]");
  if(!button) return;
  const item = listings.find(x=>x.id===Number(button.dataset.id));
  if(item){item.status="Redistributed";save();}
});
search.addEventListener("input",render);
render();
