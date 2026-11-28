const STORAGE_KEY = "oibsip-todo-tasks";
const MAX_TASK_LENGTH = 100;
const LOCALE = "en-GB";
const DATE_OPTIONS = {
  day: "numeric",
  month: "short",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit"
};

const LABEL_PENDING = "pending";
const LABEL_COMPLETED = "completed";
const BUTTON_COMPLETE = "Mark Complete";
const BUTTON_UNDO = "Mark Pending";
const BUTTON_EDIT = "Edit";
const BUTTON_DELETE = "Delete";
const BUTTON_SAVE = "Save";
const BUTTON_CANCEL = "Cancel";
const TEXT_ADDED = "Added: ";
const TEXT_COMPLETED = "Completed: ";
const MESSAGE_EMPTY_PENDING = "No pending tasks. Add one above!";
const MESSAGE_EMPTY_COMPLETED = "Nothing completed yet. You can do it!";
const ERROR_EMPTY = "Please type a task first.";
const ERROR_EMPTY_EDIT = "A task cannot be empty.";
const CONFIRM_DELETE = "Delete this task permanently?";

// ---------- Get the elements from the page ----------
const taskInput = document.getElementById("task-input");
const addButton = document.getElementById("add-button");
const errorMessage = document.getElementById("error");
const pendingList = document.getElementById("pending-list");
const completedList = document.getElementById("completed-list");
const pendingCount = document.getElementById("pending-count");
const completedCount = document.getElementById("completed-count");

// ---------- Variables that remember what is happening ----------
let tasks = [];          // every task, pending and completed
let editingId = null;    // the id of the task being edited, or null
let inputToFocus = null; // the edit box that should get the cursor

taskInput.maxLength = MAX_TASK_LENGTH;

// ---------- Save and load (localStorage) ----------
function saveTasks() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
  } catch (error) {
    // Saving can fail in private browsing mode, the app still works
  }
}

function loadTasks() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved !== null) {
      tasks = JSON.parse(saved);
    }
    if (!Array.isArray(tasks)) {
      tasks = [];
    }
  } catch (error) {
    tasks = [];
  }
}

// ---------- Small helper functions ----------
function formatDate(timestamp) {
  return new Date(timestamp).toLocaleString(LOCALE, DATE_OPTIONS);
}

function showError(message) {
  errorMessage.textContent = message;
}

function clearError() {
  errorMessage.textContent = "";
}

// Makes an element with a class name and some text
function makeElement(tag, className, text) {
  const element = document.createElement(tag);
  element.className = className;
  if (text !== undefined) {
    element.textContent = text;
  }
  return element;
}

// Makes a button and connects its click event listener
function makeButton(label, className, onClick) {
  const button = makeElement("button", className, label);
  button.type = "button";
  button.addEventListener("click", onClick);
  return button;
}

function findTask(id) {
  for (let i = 0; i < tasks.length; i++) {
    if (tasks[i].id === id) {
      return tasks[i];
    }
  }
  return null;
}

// ---------- What each action does ----------
function addTask() {
  const text = taskInput.value.trim();

  if (text === "") {
    showError(ERROR_EMPTY);
    taskInput.focus();
    return;
  }

  clearError();

  const newTask = {
    id: Date.now(),
    text: text,
    completed: false,
    addedAt: Date.now(),
    completedAt: null
  };

  tasks.push(newTask);
  taskInput.value = "";
  saveTasks();
  renderTasks();
}

function toggleTask(id) {
  const task = findTask(id);
  if (task === null) {
    return;
  }

  task.completed = !task.completed;
  if (task.completed) {
    task.completedAt = Date.now();
  } else {
    task.completedAt = null;
  }

  saveTasks();
  renderTasks();
}

function startEdit(id) {
  editingId = id;
  clearError();
  renderTasks();
}

function cancelEdit() {
  editingId = null;
  renderTasks();
}

function saveEdit(id, newText) {
  const task = findTask(id);
  if (task !== null) {
    task.text = newText;
  }

  editingId = null;
  saveTasks();
  renderTasks();
}

function deleteTask(id) {
  if (!confirm(CONFIRM_DELETE)) {
    return;
  }

  const remainingTasks = [];
  for (let i = 0; i < tasks.length; i++) {
    if (tasks[i].id !== id) {
      remainingTasks.push(tasks[i]);
    }
  }
  tasks = remainingTasks;

  if (editingId === id) {
    editingId = null;
  }

  saveTasks();
  renderTasks();
}

// ---------- Building one task on the screen ----------
function createEditRow(task) {
  const row = makeElement("div", "task-edit");

  const input = document.createElement("input");
  input.type = "text";
  input.className = "edit-input";
  input.value = task.text;
  input.maxLength = MAX_TASK_LENGTH;
  input.setAttribute("aria-label", "Edit task text");

  const editError = makeElement("p", "edit-error");

  function trySave() {
    const newText = input.value.trim();
    if (newText === "") {
      editError.textContent = ERROR_EMPTY_EDIT;
      input.focus();
      return;
    }
    saveEdit(task.id, newText);
  }

  input.addEventListener("keydown", function (event) {
    if (event.key === "Enter") {
      trySave();
    }
    if (event.key === "Escape") {
      cancelEdit();
    }
  });

  row.appendChild(input);
  row.appendChild(makeButton(BUTTON_SAVE, "button button-save", trySave));
  row.appendChild(makeButton(BUTTON_CANCEL, "button button-cancel", cancelEdit));

  inputToFocus = input;

  return { row: row, error: editError };
}

function createTaskItem(task) {
  const item = makeElement("li", "task-item");
  if (task.completed) {
    item.classList.add("task-item-done");
  }

  // Editing mode: show a text box with Save and Cancel
  if (task.id === editingId) {
    const edit = createEditRow(task);
    item.appendChild(edit.row);
    item.appendChild(edit.error);
    item.appendChild(makeElement("p", "task-time", TEXT_ADDED + formatDate(task.addedAt)));
    return item;
  }

  // Normal mode: show the text, the times and the buttons
  item.appendChild(makeElement("p", "task-text", task.text));
  item.appendChild(makeElement("p", "task-time", TEXT_ADDED + formatDate(task.addedAt)));
  if (task.completed) {
    item.appendChild(makeElement("p", "task-time", TEXT_COMPLETED + formatDate(task.completedAt)));
  }

  let toggleLabel = BUTTON_COMPLETE;
  if (task.completed) {
    toggleLabel = BUTTON_UNDO;
  }

  const buttons = makeElement("div", "task-buttons");
  buttons.appendChild(makeButton(toggleLabel, "button button-complete", function () {
    toggleTask(task.id);
  }));
  buttons.appendChild(makeButton(BUTTON_EDIT, "button button-edit", function () {
    startEdit(task.id);
  }));
  buttons.appendChild(makeButton(BUTTON_DELETE, "button button-delete", function () {
    deleteTask(task.id);
  }));

  item.appendChild(buttons);
  return item;
}

// ---------- Drawing both lists ----------
function renderTasks() {
  pendingList.innerHTML = "";
  completedList.innerHTML = "";
  inputToFocus = null;

  let pendingTotal = 0;
  let completedTotal = 0;

  for (let i = 0; i < tasks.length; i++) {
    const item = createTaskItem(tasks[i]);

    if (tasks[i].completed) {
      completedList.appendChild(item);
      completedTotal++;
    } else {
      pendingList.appendChild(item);
      pendingTotal++;
    }
  }

  // Friendly messages when a list is empty
  if (pendingTotal === 0) {
    pendingList.appendChild(makeElement("li", "empty-message", MESSAGE_EMPTY_PENDING));
  }
  if (completedTotal === 0) {
    completedList.appendChild(makeElement("li", "empty-message", MESSAGE_EMPTY_COMPLETED));
  }

  // Task counters above each list
  pendingCount.textContent = pendingTotal + " " + LABEL_PENDING;
  completedCount.textContent = completedTotal + " " + LABEL_COMPLETED;

  if (inputToFocus !== null) {
    inputToFocus.focus();
  }
}

// ---------- Connect the events ----------
addButton.addEventListener("click", addTask);

taskInput.addEventListener("keydown", function (event) {
  if (event.key === "Enter") {
    addTask();
  }
});

taskInput.addEventListener("input", clearError);

// ---------- Start the app ----------
loadTasks();
renderTasks();
