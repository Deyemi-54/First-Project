// Aura Tasks - Premium Todo Application Logic

// 1. Initial State & Defaults
const DEFAULT_CATEGORIES = [
  { name: 'Work', icon: '💼' },
  { name: 'Personal', icon: '👤' },
  { name: 'Shopping', icon: '🛒' },
  { name: 'Health', icon: '❤️' },
  { name: 'Finance', icon: '💰' }
];

const DEFAULT_TASKS = [
  {
    id: 'demo-1',
    text: '🚀 Welcome to Aura Tasks! Try editing me inline by clicking on this text.',
    completed: false,
    category: 'Personal',
    priority: 'low',
    dueDate: '',
    createdAt: Date.now() - 3600000 * 2 // 2 hours ago
  },
  {
    id: 'demo-2',
    text: '💼 Design review with team members',
    completed: false,
    category: 'Work',
    priority: 'high',
    dueDate: new Date().toISOString().split('T')[0], // Today
    createdAt: Date.now() - 3600000
  },
  {
    id: 'demo-3',
    text: '🛒 Purchase groceries for the week',
    completed: true,
    category: 'Shopping',
    priority: 'medium',
    dueDate: '',
    createdAt: Date.now() - 3600000 * 5
  }
];

let state = {
  tasks: [],
  categories: [],
  filters: {
    status: 'all',
    category: 'all',
    priority: 'all',
    search: '',
    sortBy: 'createdAt-desc'
  }
};

// 2. DOM Elements
const elements = {
  taskForm: document.getElementById('taskForm'),
  taskInput: document.getElementById('taskInput'),
  taskCategory: document.getElementById('taskCategory'),
  taskPriority: document.getElementById('taskPriority'),
  taskDueDate: document.getElementById('taskDueDate'),
  
  // Custom Category Modal
  customCategoryModal: document.getElementById('customCategoryModal'),
  customCategoryInput: document.getElementById('customCategoryInput'),
  btnCancelCategory: document.getElementById('btnCancelCategory'),
  btnSaveCategory: document.getElementById('btnSaveCategory'),
  emojiBtns: document.querySelectorAll('.emoji-btn'),

  // Filters & Search
  searchInput: document.getElementById('searchInput'),
  clearSearch: document.getElementById('clearSearch'),
  statusFilters: document.getElementById('statusFilters'),
  filterCategory: document.getElementById('filterCategory'),
  filterPriority: document.getElementById('filterPriority'),
  sortBy: document.getElementById('sortBy'),

  // Task List
  todoList: document.getElementById('todoList'),
  emptyState: document.getElementById('emptyState'),
  btnClearCompleted: document.getElementById('btnClearCompleted'),
  listTitle: document.getElementById('listTitle'),

  // Stats
  statsCompleted: document.getElementById('statsCompleted'),
  statsPending: document.getElementById('statsPending'),
  statsTotal: document.getElementById('statsTotal'),
  progressPercentage: document.getElementById('progressPercentage'),
  progressBarFill: document.getElementById('progressBarFill'),

  // Date time
  datetimeDisplay: document.getElementById('datetimeDisplay')
};

// 3. Initialize App
function init() {
  loadLocalStorage();
  setupDateTime();
  setupEventListeners();
  populateCategoryDropdowns();
  render();
}

// Load tasks & categories from LocalStorage
function loadLocalStorage() {
  const storedTasks = localStorage.getItem('aura_tasks');
  const storedCategories = localStorage.getItem('aura_categories');

  if (storedTasks) {
    state.tasks = JSON.parse(storedTasks);
  } else {
    state.tasks = [...DEFAULT_TASKS];
    saveTasksToStorage();
  }

  if (storedCategories) {
    state.categories = JSON.parse(storedCategories);
  } else {
    state.categories = [...DEFAULT_CATEGORIES];
    saveCategoriesToStorage();
  }
}

function saveTasksToStorage() {
  localStorage.setItem('aura_tasks', JSON.stringify(state.tasks));
}

function saveCategoriesToStorage() {
  localStorage.setItem('aura_categories', JSON.stringify(state.categories));
}

// 4. Time and Date Clock
function setupDateTime() {
  const updateClock = () => {
    const now = new Date();
    // Format Time: 12-hour clock with AM/PM
    const hours = now.getHours();
    const minutes = String(now.getMinutes()).padStart(2, '0');
    const ampm = hours >= 12 ? 'PM' : 'AM';
    const formattedHours = hours % 12 || 12;
    
    // Format Date: Mon, 13 Jul
    const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    
    const dayName = days[now.getDay()];
    const dateNum = now.getDate();
    const monthName = months[now.getMonth()];

    elements.datetimeDisplay.querySelector('.time').textContent = `${formattedHours}:${minutes} ${ampm}`;
    elements.datetimeDisplay.querySelector('.date').textContent = `${dayName}, ${dateNum} ${monthName}`;
  };

  updateClock();
  setInterval(updateClock, 1000 * 60); // Update every minute
}

// 5. Category Populators
function populateCategoryDropdowns() {
  // Clear options except Custom trigger in form Category selector
  const formSelect = elements.taskCategory;
  formSelect.innerHTML = '';
  state.categories.forEach(cat => {
    const opt = document.createElement('option');
    opt.value = cat.name;
    opt.textContent = `${cat.icon} ${cat.name}`;
    formSelect.appendChild(opt);
  });
  
  const customOpt = document.createElement('option');
  customOpt.value = 'Custom';
  customOpt.textContent = '➕ Add Custom...';
  formSelect.appendChild(customOpt);

  // Populate filter Category selector
  const filterSelect = elements.filterCategory;
  filterSelect.innerHTML = '<option value="all">All Categories</option>';
  state.categories.forEach(cat => {
    const opt = document.createElement('option');
    opt.value = cat.name;
    opt.textContent = `${cat.icon} ${cat.name}`;
    filterSelect.appendChild(opt);
  });
}

// 6. Setup Event Listeners
function setupEventListeners() {
  // Form submission
  elements.taskForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const text = elements.taskInput.value.trim();
    const category = elements.taskCategory.value;
    const priority = elements.taskPriority.value;
    const dueDate = elements.taskDueDate.value;

    if (!text) return;

    // Custom Category trigger handles separately via modal
    if (category === 'Custom') {
      openCustomCategoryModal();
      return;
    }

    createTask(text, category, priority, dueDate);
    elements.taskForm.reset();
    // Default selectors after reset
    elements.taskPriority.value = 'medium';
  });

  // Handle Custom Category option selected via form
  elements.taskCategory.addEventListener('change', (e) => {
    if (e.target.value === 'Custom') {
      openCustomCategoryModal();
    }
  });

  // Modal actions
  elements.btnCancelCategory.addEventListener('click', closeCustomCategoryModal);
  
  elements.emojiBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      elements.emojiBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
    });
  });

  elements.btnSaveCategory.addEventListener('click', handleSaveCustomCategory);

  // Close modal clicking outside content
  elements.customCategoryModal.addEventListener('click', (e) => {
    if (e.target === elements.customCategoryModal) {
      closeCustomCategoryModal();
    }
  });

  // Search logic
  elements.searchInput.addEventListener('input', (e) => {
    state.filters.search = e.target.value.toLowerCase().trim();
    if (state.filters.search) {
      elements.clearSearch.style.display = 'block';
    } else {
      elements.clearSearch.style.display = 'none';
    }
    render();
  });

  elements.clearSearch.addEventListener('click', () => {
    elements.searchInput.value = '';
    state.filters.search = '';
    elements.clearSearch.style.display = 'none';
    render();
  });

  // Status Filter Tabs
  elements.statusFilters.addEventListener('click', (e) => {
    const tab = e.target.closest('.tab-btn');
    if (!tab) return;
    
    elements.statusFilters.querySelectorAll('.tab-btn').forEach(btn => {
      btn.classList.remove('active');
    });
    tab.classList.add('active');
    
    state.filters.status = tab.dataset.status;
    render();
  });

  // Dropdown filter changes
  elements.filterCategory.addEventListener('change', (e) => {
    state.filters.category = e.target.value;
    render();
  });

  elements.filterPriority.addEventListener('change', (e) => {
    state.filters.priority = e.target.value;
    render();
  });

  elements.sortBy.addEventListener('change', (e) => {
    state.filters.sortBy = e.target.value;
    render();
  });

  // Clear completed action
  elements.btnClearCompleted.addEventListener('click', handleClearCompleted);
}

// 7. Custom Category Handlers
function openCustomCategoryModal() {
  elements.customCategoryModal.classList.add('show');
  elements.customCategoryInput.focus();
}

function closeCustomCategoryModal() {
  elements.customCategoryModal.classList.remove('show');
  elements.customCategoryInput.value = '';
  // Reset form category dropdown back to the first standard option
  if (elements.taskCategory.value === 'Custom') {
    elements.taskCategory.selectedIndex = 0;
  }
}

function handleSaveCustomCategory() {
  const name = elements.customCategoryInput.value.trim();
  if (!name) {
    elements.customCategoryInput.focus();
    return;
  }

  // Check if name already exists case-insensitively
  const exists = state.categories.some(cat => cat.name.toLowerCase() === name.toLowerCase());
  if (exists) {
    alert('This category already exists!');
    elements.customCategoryInput.focus();
    return;
  }

  const activeEmojiBtn = document.querySelector('.emoji-grid .emoji-btn.active');
  const emoji = activeEmojiBtn ? activeEmojiBtn.dataset.emoji : '📝';

  const newCategory = { name, icon: emoji };
  state.categories.push(newCategory);
  saveCategoriesToStorage();
  
  populateCategoryDropdowns();
  
  // Set the form category dropdown selection to the new category
  elements.taskCategory.value = name;
  closeCustomCategoryModal();
}

// 8. CRUD Actions
function createTask(text, category, priority, dueDate) {
  const newTask = {
    id: 'task-' + Date.now() + '-' + Math.random().toString(36).substr(2, 4),
    text,
    completed: false,
    category,
    priority,
    dueDate,
    createdAt: Date.now()
  };

  state.tasks.push(newTask);
  saveTasksToStorage();
  render();
}

function handleToggleTask(id) {
  state.tasks = state.tasks.map(task => {
    if (task.id === id) {
      return { ...task, completed: !task.completed };
    }
    return task;
  });
  saveTasksToStorage();
  render();
}

function handleDeleteTask(id) {
  const taskEl = document.querySelector(`[data-id="${id}"]`);
  if (taskEl) {
    taskEl.classList.add('removing');
    // Wait for the slide-out keyframe animation to finish
    taskEl.addEventListener('animationend', () => {
      state.tasks = state.tasks.filter(task => task.id !== id);
      saveTasksToStorage();
      render();
    });
  }
}

function handleEditTask(id, textEl) {
  const originalText = textEl.textContent;
  const input = document.createElement('input');
  input.type = 'text';
  input.className = 'task-text-input';
  input.value = originalText;
  
  // Replace span with input
  textEl.replaceWith(input);
  input.focus();

  const saveEdit = () => {
    const newText = input.value.trim();
    if (newText && newText !== originalText) {
      state.tasks = state.tasks.map(task => {
        if (task.id === id) {
          return { ...task, text: newText };
        }
        return task;
      });
      saveTasksToStorage();
    }
    // Convert input back to span
    const span = document.createElement('span');
    span.className = 'task-text';
    span.textContent = newText || originalText;
    // Enable double-click / single click edit again
    span.addEventListener('click', () => handleEditTask(id, span));
    input.replaceWith(span);
    
    // Quick re-render to keep list updated
    render();
  };

  // Save on blur or enter key
  input.addEventListener('blur', saveEdit);
  input.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      saveEdit();
    } else if (e.key === 'Escape') {
      // Revert edit
      input.value = originalText;
      saveEdit();
    }
  });
}

function handleClearCompleted() {
  const completedCount = state.tasks.filter(t => t.completed).length;
  if (completedCount === 0) return;

  // Add removing classes to completed task elements for visual transition
  const completedTaskEls = document.querySelectorAll('.task-item.completed');
  let transitionCount = 0;

  if (completedTaskEls.length > 0) {
    completedTaskEls.forEach(el => {
      el.classList.add('removing');
      el.addEventListener('animationend', () => {
        transitionCount++;
        if (transitionCount === completedTaskEls.length) {
          state.tasks = state.tasks.filter(task => !task.completed);
          saveTasksToStorage();
          render();
        }
      });
    });
  } else {
    state.tasks = state.tasks.filter(task => !task.completed);
    saveTasksToStorage();
    render();
  }
}

// 9. Filtering and Sorting
function getFilteredAndSortedTasks() {
  const { status, category, priority, search, sortBy } = state.filters;
  
  let result = [...state.tasks];

  // Search filter
  if (search) {
    result = result.filter(task => 
      task.text.toLowerCase().includes(search) || 
      task.category.toLowerCase().includes(search)
    );
  }

  // Status Filter
  if (status === 'active') {
    result = result.filter(task => !task.completed);
  } else if (status === 'completed') {
    result = result.filter(task => task.completed);
  }

  // Category Filter
  if (category !== 'all') {
    result = result.filter(task => task.category === category);
  }

  // Priority Filter
  if (priority !== 'all') {
    result = result.filter(task => task.priority === priority);
  }

  // Sorting logic
  result.sort((a, b) => {
    if (sortBy === 'createdAt-desc') {
      return b.createdAt - a.createdAt;
    }
    if (sortBy === 'createdAt-asc') {
      return a.createdAt - b.createdAt;
    }
    if (sortBy === 'dueDate-asc') {
      // Tasks without due date go to the end
      if (!a.dueDate) return 1;
      if (!b.dueDate) return -1;
      return new Date(a.dueDate) - new Date(b.dueDate);
    }
    if (sortBy === 'priority-desc') {
      const priorityWeights = { high: 3, medium: 2, low: 1 };
      return priorityWeights[b.priority] - priorityWeights[a.priority];
    }
    return 0;
  });

  return result;
}

// 10. UI Rendering Functions
function render() {
  const filteredTasks = getFilteredAndSortedTasks();
  
  // Render list items
  elements.todoList.innerHTML = '';
  
  if (filteredTasks.length === 0) {
    elements.emptyState.style.display = 'flex';
  } else {
    elements.emptyState.style.display = 'none';
    
    filteredTasks.forEach(task => {
      const taskEl = createTaskDOMElement(task);
      elements.todoList.appendChild(taskEl);
    });
  }

  // Update statistics
  renderStats();

  // Trigger Lucide SVG replacements
  lucide.createIcons();
}

function createTaskDOMElement(task) {
  const li = document.createElement('li');
  li.className = `task-item ${task.completed ? 'completed' : ''}`;
  li.dataset.id = task.id;

  // Find category icon
  const catObj = state.categories.find(cat => cat.name === task.category);
  const catIcon = catObj ? catObj.icon : '📝';

  // Format Due Date Display
  let dueDateHTML = '';
  if (task.dueDate) {
    const today = new Date().toISOString().split('T')[0];
    const isOverdue = !task.completed && task.dueDate < today;
    const isToday = task.dueDate === today;
    
    let dueClass = 'task-due';
    let dueLabel = formatDateString(task.dueDate);

    if (isOverdue) {
      dueClass += ' overdue';
      dueLabel = `Overdue: ${dueLabel}`;
    } else if (isToday) {
      dueClass += ' today';
      dueLabel = 'Today';
    }

    dueDateHTML = `
      <div class="${dueClass}">
        <i data-lucide="calendar"></i>
        <span>${dueLabel}</span>
      </div>
    `;
  }

  li.innerHTML = `
    <label class="checkbox-container">
      <input type="checkbox" ${task.completed ? 'checked' : ''}>
      <span class="checkmark">
        <i data-lucide="check"></i>
      </span>
    </label>
    <div class="task-content">
      <div class="task-title-row">
        <span class="task-text">${escapeHTML(task.text)}</span>
      </div>
      <div class="task-meta">
        <span class="badge badge-category">${catIcon} ${task.category}</span>
        <span class="badge badge-priority-${task.priority}">${task.priority}</span>
        ${dueDateHTML}
      </div>
    </div>
    <div class="task-actions">
      <button class="btn-icon btn-edit" aria-label="Edit task">
        <i data-lucide="edit-3"></i>
      </button>
      <button class="btn-icon btn-icon-danger btn-delete" aria-label="Delete task">
        <i data-lucide="trash-2"></i>
      </button>
    </div>
  `;

  // Attach event handlers to the generated elements
  const checkbox = li.querySelector('.checkbox-container input');
  checkbox.addEventListener('change', () => handleToggleTask(task.id));

  const deleteBtn = li.querySelector('.btn-delete');
  deleteBtn.addEventListener('click', () => handleDeleteTask(task.id));

  const editBtn = li.querySelector('.btn-edit');
  const taskTextSpan = li.querySelector('.task-text');
  
  // Both button and text click trigger edit
  editBtn.addEventListener('click', () => handleEditTask(task.id, taskTextSpan));
  taskTextSpan.addEventListener('click', () => handleEditTask(task.id, taskTextSpan));

  return li;
}

function renderStats() {
  const total = state.tasks.length;
  const completed = state.tasks.filter(t => t.completed).length;
  const pending = total - completed;
  const percentage = total > 0 ? Math.round((completed / total) * 100) : 0;

  elements.statsCompleted.textContent = completed;
  elements.statsPending.textContent = pending;
  elements.statsTotal.textContent = total;
  elements.progressPercentage.textContent = `${percentage}%`;
  elements.progressBarFill.style.width = `${percentage}%`;

  // Enable/disable Clear Completed button
  if (completed > 0) {
    elements.btnClearCompleted.style.display = 'flex';
  } else {
    elements.btnClearCompleted.style.display = 'none';
  }
}

// Helper: Format YYYY-MM-DD to "Mon, 13 Jul"
function formatDateString(dateStr) {
  const parts = dateStr.split('-');
  if (parts.length !== 3) return dateStr;
  
  // Use UTC values to prevent timezone shift issues
  const date = new Date(Date.UTC(parts[0], parts[1] - 1, parts[2]));
  const options = { weekday: 'short', day: 'numeric', month: 'short', timeZone: 'UTC' };
  return date.toLocaleDateString('en-US', options);
}

// Helper: Escape HTML to prevent injection
function escapeHTML(str) {
  return str.replace(/[&<>'"]/g, 
    tag => ({
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      "'": '&#39;',
      '"': '&quot;'
    }[tag] || tag)
  );
}

// 11. Run Application
document.addEventListener('DOMContentLoaded', init);
