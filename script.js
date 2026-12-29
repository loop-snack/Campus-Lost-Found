let reports=JSON.parse(localStorage.getItem("campusReports"))||[];
const $=id=>document.getElementById(id);
let editingId=null;

function save(){
 localStorage.setItem("campusReports",JSON.stringify(reports));
 render();
}
function render(){
 $("total").textContent=reports.length;
 $("lost").textContent=reports.filter(r=>r.type==="Lost").length;
 $("found").textContent=reports.filter(r=>r.type==="Found").length;
 $("items").innerHTML="";
 const q=$("search").value.toLowerCase();
 const f=$("filter").value;
 const filtered=reports.filter(r=>
  (f==="All"||r.type===f)&&
  [r.name,r.location,r.description,r.category].join(" ").toLowerCase().includes(q)
 );
 if(!filtered.length){
  $("items").innerHTML="<p>No matching reports found.</p>";
  return;
 }
 filtered.forEach(r=>{
  const card=document.createElement("article");
  card.className="item";
  const title=document.createElement("h3");
  title.textContent=r.name;
  const tag=document.createElement("p");
  tag.className="tag";
  tag.textContent=r.type+" • "+r.category+" • "+r.location;
  const desc=document.createElement("p");
  desc.textContent=r.description;
  const date=document.createElement("small");
  date.textContent="Reported: "+r.date;
  const edit=document.createElement("button");
  edit.textContent="Edit";
  edit.onclick=()=>{
   $("item-name").value=r.name;
   $("item-type").value=r.type;
   $("category").value=r.category;
   $("item-location").value=r.location;
   $("item-description").value=r.description;
   editingId=r.id;
   window.scrollTo({top:0,behavior:"smooth"});
  };
  const del=document.createElement("button");
  del.textContent="Delete";
  del.onclick=()=>{
   if(confirm("Delete this report?")){
    reports=reports.filter(x=>x.id!==r.id);
    save();
   }
  };
  card.append(title,tag,desc,date,edit,del);
  $("items").append(card);
 });
}
$("item-form").addEventListener("submit",e=>{
 e.preventDefault();
 const data={
  name:$("item-name").value.trim(),
  type:$("item-type").value,
  category:$("category").value,
  location:$("item-location").value.trim(),
  description:$("item-description").value.trim()
 };
 if(!data.name||!data.location||!data.description)return;
 if(editingId!==null){
  reports=reports.map(r=>r.id===editingId?{...r,...data}:r);
  editingId=null;
 }else{
  reports.unshift({...data,id:Date.now(),date:new Date().toLocaleString()});
 }
 $("item-form").reset();
 save();
});
$("search").addEventListener("input",render);
$("filter").addEventListener("change",render);
render();

// Export all campus reports as a JSON backup
function exportReports() {
    const data = localStorage.getItem("campusReports") || "[]";
    const blob = new Blob([data], {type: "application/json"});
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "campus-reports-backup.json";
    link.click();
    URL.revokeObjectURL(url);
}

// Calculate statistics for campus reports
function getReportStatistics() {
    return {
        total: reports.length,
        lost: reports.filter(r => r.type === "Lost").length,
        found: reports.filter(r => r.type === "Found").length
    };
}

// Calculate statistics for campus reports
function getReportStatistics() {
    return {
        total: reports.length,
        lost: reports.filter(r => r.type === "Lost").length,
        found: reports.filter(r => r.type === "Found").length
    };
}
