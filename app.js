function renderTasks() {
  list.replaceChildren();

  tasks.forEach((task) => {
    const item = template.content.firstElementChild.cloneNode(true);
    item.dataset.id = task.id;
    item.classList.toggle("completed", task.completed);

    const checkbox = item.querySelector(".task-checkbox");
    const title = item.querySelector(".task-title");

    checkbox.checked = task.completed;
    checkbox.setAttribute(
      "aria-label",
      `Mark ${task.title} ${task.completed ? "pending" : "completed"}`
    );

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
      tasks = tasks.filter(
        candidate => candidate.id !== task.id
      );
      saveTasks();
      renderTasks();
    });

    list.append(item);
  });

  const remaining = tasks.filter(task => !task.completed).length;

  count.textContent =
    `${remaining} ${remaining === 1 ? "task" : "tasks"} remaining`;

  clearCompleted.disabled =
    !tasks.some(task => task.completed);

  document.querySelector("#total-count").textContent = tasks.length;

  document.querySelector("#completed-count").textContent =
    tasks.filter(task => task.completed).length;

  document.querySelector("#pending-count").textContent =
    remaining;
}
