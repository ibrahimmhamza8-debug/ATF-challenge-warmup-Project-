const form=document.querySelector("#task-form");
const input=document.querySelector("#task-input");
const list=document.querySelector("#task-list");
const empty=document.querySelector("#empty-state");
const clearCompleted=document.querySelector("#clear-completed");
const themeToggle=document.querySelector("#theme-toggle");
const filterButtons=document.querySelectorAll("[data-filter]");
let tasks=[];
let filter="all";
function escapeHtml(v){return v.replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#039;"}[c]));}
async function loadTasks(){
 const {data,error}=await db.from("tasks").select("*").order("created_at",{ascending:false});
 if(error){alert("Supabase error: "+error.message);return;}
 tasks=data;renderTasks();
}
function renderTasks(){
 const visible=tasks.filter(t=>filter==="all"||(filter==="completed"?t.completed:!t.completed));
 list.innerHTML=visible.map(t=>`<li class="task ${t.completed?"completed":""}"><button class="check" data-action="toggle" data-id="${t.id}">${t.completed?"✓":""}</button><span class="task-title">${escapeHtml(t.title)}</span><button class="delete" data-action="delete" data-id="${t.id}">🗑</button></li>`).join("");
 empty.hidden=visible.length!==0;
 document.querySelector("#total-count").textContent=tasks.length;
 document.querySelector("#completed-count").textContent=tasks.filter(t=>t.completed).length;
 document.querySelector("#pending-count").textContent=tasks.filter(t=>!t.completed).length;
}
list.addEventListener("click",async e=>{
 const b=e.target.closest("button[data-action]");if(!b)return;
 const id=b.dataset.id;const task=tasks.find(t=>String(t.id)===id);
 if(b.dataset.action==="toggle")await db.from("tasks").update({completed:!task.completed}).eq("id",id);
 if(b.dataset.action==="delete")await db.from("tasks").delete().eq("id",id);
 loadTasks();
});
filterButtons.forEach(b=>b.addEventListener("click",()=>{
 filter=b.dataset.filter;
 filterButtons.forEach(x=>x.classList.toggle("active",x===b));
 renderTasks();
}));
form.addEventListener("submit",async e=>{
 e.preventDefault();
 const title=input.value.trim().slice(0,120);if(!title)return;
 const {error}=await db.from("tasks").insert({title,completed:false});
 if(error){alert("Supabase error: "+error.message);return;}
 input.value="";loadTasks();input.focus();
});
clearCompleted.addEventListener("click",async()=>{
 await db.from("tasks").delete().eq("completed",true);loadTasks();
});
themeToggle.addEventListener("click",()=>{
 document.body.classList.toggle("dark");
 localStorage.setItem("tasksecure-theme",document.body.classList.contains("dark")?"dark":"light");
});
if(localStorage.getItem("tasksecure-theme")==="dark")document.body.classList.add("dark");
loadTasks();

