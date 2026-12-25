
const STORAGE_KEY = "tasksecure.tasks";
const THEME_KEY = "tasksecure.theme";

const form = document.querySelector("#task-form");
const input = document.querySelector("#task-input");
const list = document.querySelector("#task-list");
const count = document.querySelector("#task-count");
const clearCompleted = document.querySelector("#clear-completed");
const themeToggle = document.querySelector("#theme-toggle");
const template = document.querySelector("#task-template");

let tasks = loadTasks();

function loadTasks() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    return Array.isArray(saved) ? saved : [];
  } catch {
    return [];
  }
}

function saveTasks() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
}

function renderTasks() {
  list.replaceChildren();

  tasks.forEach((task) => {
    const item = template.content.firstElementChild.cloneNode(true);
    item.dataset.id = task.id;
    item.classList.toggle("completed", task.completed);

    const checkbox = item.querySelector(".task-checkbox");
    const title = item.querySelector(".task-title");
    checkbox.checked = task.completed;
    checkbox.setAttribute("aria-label", `Mark ${task.title} ${task.completed ? "pending" : "completed"}`);
    title.textContent = task.title;

    checkbox.addEventListener("change", () => {
      task.completed = checkbox.checked;
      saveTasks();
      renderTasks();
    });

    item.querySelector(".edit-task").addEventListener("click", () => {
      const nextTitle = window.prompt("Edit task", task.title);
      if (nextTitle === null) return;

      const trimmedTitle = nextTitle.trim();
      if (!trimmedTitle) return;

      task.title = trimmedTitle;
      saveTasks();
      renderTasks();
    });

    item.querySelector(".delete-task").addEventListener("click", () => {
      tasks = tasks.filter((candidate) => candidate.id !== task.id);
      saveTasks();
      renderTasks();
    });

    list.append(item);
  });

  const remaining = tasks.filter((task) => !task.completed).length;
  count.textContent = `${remaining} ${remaining === 1 ? "task" : "tasks"} remaining`;
clearCompleted.disabled = !tasks.some((task) => task.completed);
  document.querySelector("#total-count").textContent = tasks.length;
  document.querySelector("#completed-count").textContent = tasks.filter(t => t.completed).length;
  document.querySelector("#pending-count").textContent = tasks.filter(t => !t.completed).length;
};clearCompleted.disabled = !tasks.some((task) => task.completed);
//}

  

//};

form.addEventListener("submit", (event) => {
  event.preventDefault();

  const title = input.value.trim();
  if (!title) return;

  tasks.unshift({
    id: `${Date.now()}-${Math.random().toString(16).slice(2)}`,
    title,
    completed: false,
  });

  input.value = "";
  saveTasks();
  renderTasks();
  input.focus();
});

clearCompleted.addEventListener("click", () => {
  tasks = tasks.filter((task) => !task.completed);
  saveTasks();
  renderTasks();
});

themeToggle.addEventListener("click", () => {
  document.body.classList.toggle("dark");
  localStorage.setItem(THEME_KEY, document.body.classList.contains("dark") ? "dark" : "light");
});

if (localStorage.getItem(THEME_KEY) === "dark") {
  document.body.classList.add("dark");
}

renderTasks();
