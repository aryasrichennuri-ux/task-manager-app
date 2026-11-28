const taskForm = document.getElementById("taskForm");
const taskInput = document.getElementById("taskInput");
const priorityInput = document.getElementById("priority");
const taskList = document.getElementById("taskList");
const emptyMessage = document.getElementById("emptyMessage");
const totalCount = document.getElementById("totalCount");
const remainingCount = document.getElementById("remainingCount");
const saveButton = document.getElementById("saveButton");
const formTitle = document.getElementById("formTitle");
const cancelEdit = document.getElementById("cancelEdit");

let tasks = JSON.parse(localStorage.getItem("myTasks")) || [];
let editingId = null;
let currentFilter = "all";

function saveTasks() {
  localStorage.setItem("myTasks", JSON.stringify(tasks));
}

function renderTasks() {
  taskList.innerHTML = "";
  const visibleTasks = tasks.filter(task => {
    if (currentFilter === "active") return !task.completed;
    if (currentFilter === "completed") return task.completed;
    return true;
  });

  visibleTasks.forEach(task => {
    const li = document.createElement("li");
    li.className = "task-item";

    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.checked = task.completed;
    checkbox.setAttribute("aria-label", "Mark task complete");
    checkbox.addEventListener("change", () => {
      task.completed = checkbox.checked;
      saveTasks();
      renderTasks();
    });

    const text = document.createElement("span");
    text.className = "task-text" + (task.completed ? " done" : "");
    text.textContent = task.name;

    const priority = document.createElement("span");
    priority.className = "priority " + task.priority;
    priority.textContent = task.priority;

    const actions = document.createElement("div");
    actions.className = "actions";

    const editButton = document.createElement("button");
    editButton.className = "edit";
    editButton.textContent = "Edit";
    editButton.addEventListener("click", () => startEdit(task.id));

    const deleteButton = document.createElement("button");
    deleteButton.className = "delete";
    deleteButton.textContent = "Delete";
    deleteButton.addEventListener("click", () => {
      tasks = tasks.filter(item => item.id !== task.id);
      saveTasks();
      renderTasks();
      if (editingId === task.id) resetForm();
    });

    actions.append(editButton, deleteButton);
    li.append(checkbox, text, priority, actions);
    taskList.appendChild(li);
  });

  const remaining = tasks.filter(task => !task.completed).length;
  totalCount.textContent = tasks.length;
  remainingCount.textContent = `${remaining} remaining`;
  emptyMessage.style.display = visibleTasks.length ? "none" : "block";
}

taskForm.addEventListener("submit", event => {
  event.preventDefault();
  const name = taskInput.value.trim();
  if (!name) return;

  if (editingId !== null) {
    const task = tasks.find(item => item.id === editingId);
    if (task) {
      task.name = name;
      task.priority = priorityInput.value;
    }
  } else {
    tasks.push({
      id: Date.now(),
      name,
      priority: priorityInput.value,
      completed: false
    });
  }

  saveTasks();
  resetForm();
  renderTasks();
});

function startEdit(id) {
  const task = tasks.find(item => item.id === id);
  if (!task) return;
  editingId = id;
  taskInput.value = task.name;
  priorityInput.value = task.priority;
  formTitle.textContent = "Edit task";
  saveButton.textContent = "Update Task";
  cancelEdit.classList.remove("hidden");
  taskInput.focus();
}

function resetForm() {
  editingId = null;
  taskForm.reset();
  priorityInput.value = "Medium";
  formTitle.textContent = "Add a task";
  saveButton.textContent = "Add Task";
  cancelEdit.classList.add("hidden");
}

cancelEdit.addEventListener("click", resetForm);

document.querySelectorAll(".filter").forEach(button => {
  button.addEventListener("click", () => {
    currentFilter = button.dataset.filter;
    document.querySelectorAll(".filter").forEach(item => item.classList.remove("active"));
    button.classList.add("active");
    renderTasks();
  });
});

renderTasks();
