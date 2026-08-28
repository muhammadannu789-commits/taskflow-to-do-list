const STORAGE_KEY="taskflow_tasks";
let tasks=JSON.parse(localStorage.getItem(STORAGE_KEY))||[];
let currentFilter="all",searchTerm="";

const taskForm=document.getElementById("taskForm");
const taskInput=document.getElementById("taskInput");
const taskList=document.getElementById("taskList");
const emptyState=document.getElementById("emptyState");
const searchInput=document.getElementById("searchInput");
const progressBar=document.getElementById("progressBar");
const progressText=document.getElementById("progressText");
const taskCount=document.getElementById("taskCount");
const remainingText=document.getElementById("remainingText");
const clearCompletedBtn=document.getElementById("clearCompletedBtn");
const filters=document.querySelectorAll(".filter");

function saveTasks(){localStorage.setItem(STORAGE_KEY,JSON.stringify(tasks));}

function addTask(text){
  tasks.unshift({id:Date.now(),text:text.trim(),completed:false});
  saveTasks();render();
}

function deleteTask(id){
  tasks=tasks.filter(task=>task.id!==id);
  saveTasks();render();
}

function toggleTask(id){
  tasks=tasks.map(task=>task.id===id?{...task,completed:!task.completed}:task);
  saveTasks();render();
}

function editTask(id){
  const task=tasks.find(item=>item.id===id);
  if(!task)return;
  const row=document.querySelector(`[data-id="${id}"]`);
  const textElement=row.querySelector(".task-text");
  const input=document.createElement("input");
  input.className="edit-input";input.value=task.text;input.maxLength=120;
  textElement.replaceWith(input);input.focus();input.select();

  let finished=false;
  const finishEdit=()=>{
    if(finished)return;
    finished=true;
    const newText=input.value.trim();
    if(newText){task.text=newText;saveTasks();}
    render();
  };
  input.addEventListener("keydown",e=>{if(e.key==="Enter")finishEdit();if(e.key==="Escape"){finished=true;render();}});
  input.addEventListener("blur",finishEdit);
}

function getVisibleTasks(){
  return tasks.filter(task=>{
    const filterMatch=currentFilter==="all"||(currentFilter==="active"&&!task.completed)||(currentFilter==="completed"&&task.completed);
    const searchMatch=task.text.toLowerCase().includes(searchTerm.toLowerCase());
    return filterMatch&&searchMatch;
  });
}

function render(){
  const visible=getVisibleTasks();
  taskList.innerHTML="";
  visible.forEach(task=>{
    const li=document.createElement("li");
    li.className=`task-item ${task.completed?"completed":""}`;
    li.dataset.id=task.id;
    li.innerHTML=`
      <button class="check-btn" type="button" aria-label="Complete task">${task.completed?"✓":""}</button>
      <span class="task-text"></span>
      <div class="task-actions">
        <button class="action-btn edit" type="button" title="Edit">✎</button>
        <button class="action-btn delete" type="button" title="Delete">×</button>
      </div>`;
    li.querySelector(".task-text").textContent=task.text;
    li.querySelector(".check-btn").addEventListener("click",()=>toggleTask(task.id));
    li.querySelector(".edit").addEventListener("click",()=>editTask(task.id));
    li.querySelector(".delete").addEventListener("click",()=>deleteTask(task.id));
    taskList.appendChild(li);
  });

  const completed=tasks.filter(task=>task.completed).length;
  const remaining=tasks.length-completed;
  const percent=tasks.length?Math.round(completed/tasks.length*100):0;
  progressBar.style.width=`${percent}%`;
  progressText.textContent=`${percent}% completed`;
  taskCount.textContent=`${tasks.length} ${tasks.length===1?"task":"tasks"}`;
  remainingText.textContent=`${remaining} ${remaining===1?"task":"tasks"} remaining`;
  emptyState.style.display=visible.length?"none":"block";
}

taskForm.addEventListener("submit",e=>{
  e.preventDefault();
  if(!taskInput.value.trim())return;
  addTask(taskInput.value);taskInput.value="";taskInput.focus();
});

filters.forEach(filter=>filter.addEventListener("click",()=>{
  filters.forEach(button=>button.classList.remove("active"));
  filter.classList.add("active");currentFilter=filter.dataset.filter;render();
}));

searchInput.addEventListener("input",e=>{searchTerm=e.target.value;render();});

clearCompletedBtn.addEventListener("click",()=>{
  tasks=tasks.filter(task=>!task.completed);saveTasks();render();
});

render();