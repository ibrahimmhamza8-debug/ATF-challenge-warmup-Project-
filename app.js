const form=document.querySelector("#task-form");
const input=document.querySelector("#task-input");
const list=document.querySelector("#task-list");
const clearCompleted=document.querySelector("#clear-completed");
const themeToggle=document.querySelector("#theme-toggle");
let tasks=[];
function escapeHtml(v){return v.replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#039;"}[c]));}
async function loadTasks(){
 const {data,error}=await db.from("tasks").select("*").order("created_at",{ascending:false});
 if(error){alert("Supabase error: "+error.message);return;}
 tasks=data;renderTasks();
}
function renderTasks(){
 list.innerHTML=tasks.map(t=>`<li class="task-item ${t.completed?"completed":""}"><label class="task-check"><input class="task-checkbox" type="checkbox" data-action="toggle" data-id="${t.id}" ${t.completed?"checked":""}><span class="checkmark"></span></label><span class="task-title">${escapeHtml(t.title)}</span><div class="task-actions"><button class="edit-task" data-action="edit" data-id="${t.id}">Edit</button><button class="delete-task" data-action="delete" data-id="${t.id}">Delete</button></div></li>`).join("");
 document.querySelector("#total-count").textContent=tasks.length;
 document.querySelector("#completed-count").textContent=tasks.filter(t=>t.completed).length;
 document.querySelector("#pending-count").textContent=tasks.filter(t=>!t.completed).length;
 document.querySelector("#task-count").textContent=tasks.length+(tasks.length===1?" task":" tasks");
}
list.addEventListener("click",async e=>{
 const b=e.target.closest("[data-action]");if(!b)return;
 const id=b.dataset.id;const task=tasks.find(t=>String(t.id)===id);
 if(b.dataset.action==="toggle")await db.from("tasks").update({completed:b.checked}).eq("id",id);
 if(b.dataset.action==="delete")await db.from("tasks").delete().eq("id",id);
 if(b.dataset.action==="edit"){
  const title=prompt("Edit task",task.title);
  if(title&&title.trim())await db.from("tasks").update({title:title.trim().slice(0,120)}).eq("id",id);
 }
 loadTasks();
});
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

