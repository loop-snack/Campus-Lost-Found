let reports = JSON.parse(localStorage.getItem("campusReports")) || [];
const form = document.getElementById("item-form");
const items = document.getElementById("items");
const search = document.getElementById("search");

function save(){
 localStorage.setItem("campusReports",JSON.stringify(reports));
 render();
}
function render(){
 items.innerHTML="";
 const query=search.value.toLowerCase();
 const filtered=reports.filter(r=>
  (r.name+" "+r.location+" "+r.description+" "+r.type).toLowerCase().includes(query)
 );
 if(!filtered.length){
  items.innerHTML='<p class="empty">No matching reports yet.</p>';
  return;
 }
 filtered.forEach(r=>{
  const card=document.createElement("div");
  card.className="item";
  const heading=document.createElement("h3");
  heading.textContent=r.name;
  const tag=document.createElement("p");
  tag.className="tag";
  tag.textContent=r.type+" • "+r.location;
  const desc=document.createElement("p");
  desc.textContent=r.description;
  const del=document.createElement("button");
  del.textContent="Delete";
  del.onclick=()=>{reports=reports.filter(x=>x.id!==r.id);save();};
  card.append(heading,tag,desc,del);
  items.append(card);
 });
}
form.addEventListener("submit",e=>{
 e.preventDefault();
 reports.unshift({
  id:Date.now(),
  name:document.getElementById("item-name").value.trim(),
  type:document.getElementById("item-type").value,
  location:document.getElementById("item-location").value.trim(),
  description:document.getElementById("item-description").value.trim()
 });
 form.reset();
 save();
});
search.addEventListener("input",render);
render();
