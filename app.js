const state = {
  tasks: [],
  currentFilter: "all",
  editingTaskId: null,
  isDarkMode: false,
};

// Cache DOM elements for better performance - look up once, use many times
const elements = {
  // Form & Input
  taskForm: document.getElementById("task-form"),
  taskInput: document.getElementById("task-input"),

  // Task List
  taskList: document.getElementById("task-list"),
  emptyState: document.getElementById("empty-state"),

  // Filter Buttons
  filterButtons: document.querySelectorAll(".btn-filter"),

  // Stats
  totalCount: document.getElementById("total-count"),
  activeCount: document.getElementById("active-count"),
  completedCount: document.getElementById("completed-count"),

  // Quote
  quoteText: document.getElementById("quote-text"),
  quoteAuthor: document.getElementById("quote-author"),

  // Dark Mode
  darkModeToggle: document.getElementById("dark-mode-toggle"),
  body: document.body,
};
/**
 * Initialize the application
 * This runs when the DOM is fully loaded
 */
const init = () => {
  loadFromLocalStorage();
  fetchDailyQuote();
  renderTasks();
  updateStats();
  attachEventListeners();
};
/**
 * Load saved data from localStorage
 * Demonstrates: JSON.parse, destructuring, conditional logic
 */
const loadFromLocalStorage = () => {
  // Load tasks
  const savedTasks = localStorage.getItem("tasks");
  if (savedTasks) {
    state.tasks = JSON.parse(savedTasks);
  }

  // Load dark mode preference
  const savedDarkMode = localStorage.getItem("darkMode");
  if (savedDarkMode === "true") {
    state.isDarkMode = true;
    applyDarkMode();
  }
};

/**
 * Save tasks to localStorage
 * Demonstrates: JSON.stringify
 */
const saveTasks = () => {
  localStorage.setItem("tasks", JSON.stringify(state.tasks));
};

/**
 * Save dark mode preference
 */
const saveDarkMode = () => {
  localStorage.setItem("darkMode", state.isDarkMode);
};
/**
 * Add a new task
 * Demonstrates: Object creation, spread operator, Date API
 */
const addTask = (text) => {
  const newTask = {
    id: Date.now(), // Simple unique ID using timestamp
    text: text.trim(),
    completed: false,
    createdAt: new Date().toISOString(),
  };

  // Using spread operator to create a new array (immutable update)
  state.tasks = [...state.tasks, newTask];

  saveTasks();
  renderTasks();
  updateStats();
};

/**
 * Delete a task by ID
 * Demonstrates: Array.filter method
 */
const deleteTask = (id) => {
  // Filter creates a new array without the deleted task
  state.tasks = state.tasks.filter((task) => task.id !== id);

  saveTasks();
  renderTasks();
  updateStats();
};

/**
 * Toggle task completion status
 * Demonstrates: Array.map, ternary operator, object spread
 */
const toggleComplete = (id) => {
  // Map creates a new array, transforming the matching task
  state.tasks = state.tasks.map((task) =>
    task.id === id
      ? { ...task, completed: !task.completed } // Spread operator for immutable update
      : task,
  );

  saveTasks();
  renderTasks();
  updateStats();
};

/**
 * Update task text
 * Demonstrates: Array.map, object spread
 */
const updateTask = (id, newText) => {
  if (newText.trim() === "") return;

  state.tasks = state.tasks.map((task) =>
    task.id === id ? { ...task, text: newText.trim() } : task,
  );

  saveTasks();
  renderTasks();
  updateStats();
};

/**
 * Get filtered tasks based on current filter
 * Demonstrates: Switch statement, Array.filter
 */
const getFilteredTasks = () => {
  switch (state.currentFilter) {
    case "active":
      return state.tasks.filter((task) => !task.completed);
    case "completed":
      return state.tasks.filter((task) => task.completed);
    default:
      return state.tasks;
  }
};

/**
 * Calculate statistics using reduce
 * Demonstrates: Array.reduce - the most powerful array method
 */
const calculateStats = () => {
  // Reduce accumulates values, starting from an initial object
  return state.tasks.reduce(
    (stats, task) => {
      stats.total++;
      if (task.completed) {
        stats.completed++;
      } else {
        stats.active++;
      }
      return stats;
    },
    { total: 0, active: 0, completed: 0 },
  ); // Initial value
};

// ============================================
// UI RENDERING FUNCTIONS
// ============================================

/**
 * Render all tasks to the DOM
 * Demonstrates: Array.map, template literals, conditional rendering
 */
const renderTasks = () => {
  const filteredTasks = getFilteredTasks();

  // Show empty state if no tasks
  if (filteredTasks.length === 0) {
    elements.taskList.innerHTML = "";
    elements.emptyState.classList.remove("hidden");

    // Update empty state message based on filter
    const messages = {
      all: "📝 No tasks yet. Add one above!",
      active: "🎉 All caught up! No active tasks.",
      completed: "✨ No completed tasks yet.",
    };
    elements.emptyState.querySelector(".empty-message").textContent =
      messages[state.currentFilter];
    return;
  }

  elements.emptyState.classList.add("hidden");

  // Use map to transform tasks into HTML strings, then join them
  const tasksHTML = filteredTasks.map((task) => createTaskHTML(task)).join("");
  elements.taskList.innerHTML = tasksHTML;
};

/**
 * Create HTML for a single task
 * Demonstrates: Template literals, conditional classes, ternary operators
 */
const createTaskHTML = (task) => {
  const isEditing = state.editingTaskId === task.id;

  // Check if task is being edited
  if (isEditing) {
    return `
      <div class="task-item" data-id="${task.id}">
        <input 
          type="text" 
          class="task-edit-input" 
          value="${task.text}"
          data-id="${task.id}"
          autofocus
        >
        <div class="task-actions">
          <button class="btn-action btn-save" data-action="save" data-id="${task.id}">Save</button>
          <button class="btn-action btn-cancel" data-action="cancel">Cancel</button>
        </div>
      </div>
    `;
  }

  // Normal task display
  return `
    <div class="task-item ${task.completed ? "completed" : ""}" data-id="${task.id}">
      <button 
        class="btn-checkbox ${task.completed ? "checked" : ""}" 
        data-action="toggle" 
        data-id="${task.id}"
      >
        ${task.completed ? "✓" : ""}
      </button>
      <span class="task-text ${task.completed ? "completed" : ""}">${task.text}</span>
      <div class="task-actions">
        <button class="btn-action btn-edit" data-action="edit" data-id="${task.id}">Edit</button>
        <button class="btn-action btn-delete" data-action="delete" data-id="${task.id}">Delete</button>
      </div>
    </div>
  `;
};

/**
 * Update statistics display
 * Demonstrates: Destructuring
 */
const updateStats = () => {
  const { total, active, completed } = calculateStats(); // Destructuring the stats object

  elements.totalCount.textContent = total;
  elements.activeCount.textContent = active;
  elements.completedCount.textContent = completed;
};
/**
 * Fetch daily motivational quote from API
 * Demonstrates: async/await, try/catch error handling, fetch API
 */
const fetchDailyQuote = async () => {
  try {
    // Show loading state
    elements.quoteText.textContent = "Loading inspirational quote...";
    elements.quoteAuthor.textContent = "";

    // Fetch data from API
    const response = await fetch("https://api.quotable.io/random");

    // Check if request was successful
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    // Parse JSON response
    const data = await response.json();

    // Update UI with quote
    elements.quoteText.textContent = `"${data.content}"`;
    elements.quoteAuthor.textContent = `— ${data.author}`;
  } catch (error) {
    // Handle errors gracefully - show fallback message
    console.error("Failed to fetch quote:", error);
    elements.quoteText.textContent = '"Stay focused and keep building! 💪"';
    elements.quoteAuthor.textContent = "— Developer Wisdom";
  }
};
/**
 * Toggle dark mode
 */
const toggleDarkMode = () => {
  state.isDarkMode = !state.isDarkMode;
  applyDarkMode();
  saveDarkMode();
};

/**
 * Apply dark mode to UI
 */
const applyDarkMode = () => {
  const { body } = elements;
  const toggle = elements.darkModeToggle;

  if (state.isDarkMode) {
    body.classList.remove("light-mode");
    body.classList.add("dark-mode");
    toggle.innerHTML =
      '<span class="icon">☀️</span><span class="label">Light</span>';
  } else {
    body.classList.remove("dark-mode");
    body.classList.add("light-mode");
    toggle.innerHTML =
      '<span class="icon">🌙</span><span class="label">Dark</span>';
  }
};
/**
 * Handle form submission
 * Demonstrates: Event handling, preventDefault
 */
const handleFormSubmit = (e) => {
  e.preventDefault(); // Prevent page reload

  const text = elements.taskInput.value;

  if (text.trim() === "") return;

  addTask(text);
  elements.taskInput.value = ""; // Clear input
  elements.taskInput.focus(); // Keep focus on input
};

/**
 * Handle task list clicks (using event delegation)
 * Demonstrates: Event delegation, dataset API, switch statement
 *
 * Why event delegation?
 * Instead of adding a click listener to each task (expensive when you have many tasks),
 * we add ONE listener to the parent and determine which task was clicked.
 */
const handleTaskListClick = (e) => {
  const { action, id } = e.target.dataset;

  if (!action) return; // Click wasn't on an action button

  const taskId = parseInt(id);

  switch (action) {
    case "toggle":
      toggleComplete(taskId);
      break;

    case "delete":
      deleteTask(taskId);
      break;

    case "edit":
      startEditing(taskId);
      break;

    case "save":
      saveEdit(taskId);
      break;

    case "cancel":
      cancelEdit();
      break;
  }
};

/**
 * Handle filter button clicks
 * Demonstrates: Event delegation, classList manipulation
 */
const handleFilterClick = (e) => {
  const button = e.target;

  if (!button.classList.contains("btn-filter")) return;

  // Remove active class from all buttons
  elements.filterButtons.forEach((btn) => btn.classList.remove("active"));

  // Add active class to clicked button
  button.classList.add("active");

  // Update filter and re-render
  state.currentFilter = button.dataset.filter;
  renderTasks();
};

/**
 * Handle keyboard events in edit mode
 * Demonstrates: Event handling, conditional logic
 */
const handleEditKeyDown = (e) => {
  if (!e.target.classList.contains("task-edit-input")) return;

  const taskId = parseInt(e.target.dataset.id);

  if (e.key === "Enter") {
    saveEdit(taskId);
  } else if (e.key === "Escape") {
    cancelEdit();
  }
};

/**
 * Start editing a task
 */
const startEditing = (taskId) => {
  state.editingTaskId = taskId;
  renderTasks();

  // Focus on the edit input
  const editInput = document.querySelector(".task-edit-input");
  if (editInput) {
    editInput.focus();
    editInput.select(); // Select all text for easy editing
  }
};

/**
 * Save edited task
 */
const saveEdit = (taskId) => {
  const editInput = document.querySelector(".task-edit-input");
  if (editInput) {
    updateTask(taskId, editInput.value);
  }
  state.editingTaskId = null;
};

/**
 * Cancel editing
 */
const cancelEdit = () => {
  state.editingTaskId = null;
  renderTasks();
};
/**
 * Attach all event listeners
 * Demonstrates: Various event types, event delegation
 */
const attachEventListeners = () => {
  // Form submission
  elements.taskForm.addEventListener("submit", handleFormSubmit);

  // Task list interactions (event delegation!)
  elements.taskList.addEventListener("click", handleTaskListClick);

  // Keyboard events for edit mode
  document.addEventListener("keydown", handleEditKeyDown);

  // Filter buttons (event delegation!)
  document
    .querySelector(".filter-buttons")
    .addEventListener("click", handleFilterClick);

  // Dark mode toggle
  elements.darkModeToggle.addEventListener("click", toggleDarkMode);
};
// Wait for DOM to be fully loaded before initializing
// This is the modern way (vs window.onload)
document.addEventListener("DOMContentLoaded", init);
