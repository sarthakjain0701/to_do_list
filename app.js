// DOM Elements
const tasksList = document.getElementById('tasks-list');
const addTaskBtn = document.getElementById('add-task-btn');
const addTaskModal = document.getElementById('add-task-modal');
const editTaskModal = document.getElementById('edit-task-modal');
const themeModal = document.getElementById('theme-modal');
const themeToggleBtn = document.getElementById('theme-toggle-btn');
const addTaskForm = document.getElementById('add-task-form');
const editTaskForm = document.getElementById('edit-task-form');
const closeButtons = document.querySelectorAll('.close');
const themeOptions = document.querySelectorAll('.theme-option');
const searchInput = document.getElementById('search-input');
const searchBtn = document.getElementById('search-btn');
const categoryFilter = document.getElementById('category-filter');
const priorityFilter = document.getElementById('priority-filter');
const statusFilter = document.getElementById('status-filter');
const progressBar = document.getElementById('progress-bar');
const completedTasksCount = document.getElementById('completed-tasks');
const totalTasksCount = document.getElementById('total-tasks');
const quoteText = document.getElementById('quote-text');

// Quotes array for motivational quotes
const quotes = [
    "The secret of getting ahead is getting started.",
    "Don't wait. The time will never be just right.",
    "Start where you are. Use what you have. Do what you can.",
    "It always seems impossible until it's done.",
    "You don't have to be great to start, but you have to start to be great.",
    "The way to get started is to quit talking and begin doing.",
    "Small progress is still progress.",
    "Focus on progress, not perfection.",
    "Your only limit is you.",
    "The harder you work for something, the greater you'll feel when you achieve it."
];

// Task data
let tasks = JSON.parse(localStorage.getItem('tasks')) || [];
let currentTaskId = parseInt(localStorage.getItem('currentTaskId')) || 1;

// Initialize the application
function init() {
    renderTasks();
    updateProgressBar();
    setRandomQuote();
    
    // Check for saved theme preference
    const savedTheme = localStorage.getItem('theme') || 'light';
    document.body.className = savedTheme + '-mode';
    updateThemeToggleIcon();
}

// Set a random motivational quote
function setRandomQuote() {
    const randomIndex = Math.floor(Math.random() * quotes.length);
    quoteText.textContent = `"${quotes[randomIndex]}"`;
}

// Render tasks to the DOM
function renderTasks() {
    // Clear the tasks list
    tasksList.innerHTML = '';
    
    // Filter tasks based on current filters
    const filteredTasks = filterTasks();
    
    if (filteredTasks.length === 0) {
        tasksList.innerHTML = '<div class="no-tasks">No tasks found. Add a new task to get started!</div>';
        return;
    }
    
    // Sort tasks: incomplete first, then by due date, then by priority
    filteredTasks.sort((a, b) => {
        // Completed tasks go to the bottom
        if (a.completed !== b.completed) {
            return a.completed ? 1 : -1;
        }
        
        // If both have due dates, sort by date
        if (a.dueDate && b.dueDate) {
            return new Date(a.dueDate) - new Date(b.dueDate);
        }
        
        // If only one has a due date, it comes first
        if (a.dueDate) return -1;
        if (b.dueDate) return 1;
        
        // Sort by priority (high to low)
        const priorityOrder = { high: 1, medium: 2, low: 3 };
        return priorityOrder[a.priority] - priorityOrder[b.priority];
    });
    
    // Create task elements
    filteredTasks.forEach(task => {
        const taskElement = createTaskElement(task);
        tasksList.appendChild(taskElement);
    });
    
    // Update progress
    updateProgressBar();
}

// Filter tasks based on current filter settings
function filterTasks() {
    const categoryValue = categoryFilter.value;
    const priorityValue = priorityFilter.value;
    const statusValue = statusFilter.value;
    const searchValue = searchInput.value.toLowerCase();
    
    return tasks.filter(task => {
        // Category filter
        if (categoryValue !== 'all' && task.category !== categoryValue) {
            return false;
        }
        
        // Priority filter
        if (priorityValue !== 'all' && task.priority !== priorityValue) {
            return false;
        }
        
        // Status filter
        if (statusValue === 'pending' && task.completed) {
            return false;
        }
        if (statusValue === 'completed' && !task.completed) {
            return false;
        }
        
        // Search filter
        if (searchValue && !task.title.toLowerCase().includes(searchValue) && 
            !task.description.toLowerCase().includes(searchValue)) {
            return false;
        }
        
        return true;
    });
}

// Create a task element
function createTaskElement(task) {
    const taskElement = document.createElement('div');
    taskElement.className = `task-item ${task.completed ? 'task-completed' : ''}`;
    taskElement.dataset.id = task.id;
    
    // Format due date if exists
    let dueDateText = '';
    if (task.dueDate) {
        const dueDate = new Date(task.dueDate);
        dueDateText = `Due: ${dueDate.toLocaleDateString()} ${dueDate.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}`;
    }
    
    taskElement.innerHTML = `
        <div class="task-content">
            <div class="task-header">
                <input type="checkbox" class="task-checkbox" ${task.completed ? 'checked' : ''}>
                <span class="task-title">${task.title}</span>
                <div class="task-badges">
                    <span class="task-badge category-badge">${task.category}</span>
                    <span class="task-badge priority-badge priority-${task.priority}">${task.priority}</span>
                </div>
            </div>
            <div class="task-description">${task.description}</div>
            <div class="task-meta">
                <span>${dueDateText}</span>
                <span>${task.reminder ? 'Reminder set' : ''}</span>
            </div>
        </div>
        <div class="task-actions">
            <button class="task-action-btn edit-btn"><i class="fas fa-edit"></i></button>
            <button class="task-action-btn delete-btn"><i class="fas fa-trash"></i></button>
        </div>
    `;
    
    // Add event listeners
    const checkbox = taskElement.querySelector('.task-checkbox');
    checkbox.addEventListener('change', () => toggleTaskCompletion(task.id));
    
    const editBtn = taskElement.querySelector('.edit-btn');
    editBtn.addEventListener('click', () => openEditTaskModal(task.id));
    
    const deleteBtn = taskElement.querySelector('.delete-btn');
    deleteBtn.addEventListener('click', () => deleteTask(task.id));
    
    return taskElement;
}

// Toggle task completion status
function toggleTaskCompletion(taskId) {
    const taskIndex = tasks.findIndex(task => task.id === taskId);
    if (taskIndex !== -1) {
        tasks[taskIndex].completed = !tasks[taskIndex].completed;
        saveTasks();
        renderTasks();
        
        // Add points for completing a task
        if (tasks[taskIndex].completed) {
            addPoints(10);
        }
    }
}

// Add points to user's score
function addPoints(points) {
    let currentPoints = parseInt(localStorage.getItem('userPoints')) || 0;
    currentPoints += points;
    localStorage.setItem('userPoints', currentPoints);
}

// Delete a task
function deleteTask(taskId) {
    if (confirm('Are you sure you want to delete this task?')) {
        tasks = tasks.filter(task => task.id !== taskId);
        saveTasks();
        renderTasks();
    }
}

// Open the edit task modal
function openEditTaskModal(taskId) {
    const task = tasks.find(task => task.id === taskId);
    if (!task) return;
    
    document.getElementById('edit-task-id').value = task.id;
    document.getElementById('edit-task-title').value = task.title;
    document.getElementById('edit-task-description').value = task.description;
    document.getElementById('edit-task-category').value = task.category;
    document.getElementById('edit-task-priority').value = task.priority;
    document.getElementById('edit-task-due-date').value = task.dueDate ? task.dueDate.replace('Z', '') : '';
    document.getElementById('edit-task-reminder').checked = task.reminder;
    
    editTaskModal.style.display = 'block';
}

// Update progress bar
function updateProgressBar() {
    const totalTasks = tasks.length;
    const completedTasks = tasks.filter(task => task.completed).length;
    
    totalTasksCount.textContent = totalTasks;
    completedTasksCount.textContent = completedTasks;
    
    const progressPercentage = totalTasks > 0 ? (completedTasks / totalTasks) * 100 : 0;
    progressBar.style.width = `${progressPercentage}%`;
}

// Save tasks to localStorage
function saveTasks() {
    localStorage.setItem('tasks', JSON.stringify(tasks));
    localStorage.setItem('currentTaskId', currentTaskId);
}

// Update theme toggle icon
function updateThemeToggleIcon() {
    const isDarkMode = document.body.classList.contains('dark-mode');
    themeToggleBtn.innerHTML = isDarkMode ? '<i class="fas fa-sun"></i>' : '<i class="fas fa-moon"></i>';
}

// Event Listeners
// Add task form submission
addTaskForm.addEventListener('submit', function(e) {
    e.preventDefault();
    
    const newTask = {
        id: currentTaskId++,
        title: document.getElementById('task-title').value,
        description: document.getElementById('task-description').value,
        category: document.getElementById('task-category').value,
        priority: document.getElementById('task-priority').value,
        dueDate: document.getElementById('task-due-date').value,
        reminder: document.getElementById('task-reminder').checked,
        completed: false,
        createdAt: new Date().toISOString()
    };
    
    tasks.push(newTask);
    saveTasks();
    renderTasks();
    
    // Reset form and close modal
    addTaskForm.reset();
    addTaskModal.style.display = 'none';
});

// Edit task form submission
editTaskForm.addEventListener('submit', function(e) {
    e.preventDefault();
    
    const taskId = parseInt(document.getElementById('edit-task-id').value);
    const taskIndex = tasks.findIndex(task => task.id === taskId);
    
    if (taskIndex !== -1) {
        tasks[taskIndex] = {
            ...tasks[taskIndex],
            title: document.getElementById('edit-task-title').value,
            description: document.getElementById('edit-task-description').value,
            category: document.getElementById('edit-task-category').value,
            priority: document.getElementById('edit-task-priority').value,
            dueDate: document.getElementById('edit-task-due-date').value,
            reminder: document.getElementById('edit-task-reminder').checked
        };
        
        saveTasks();
        renderTasks();
        
        // Close modal
        editTaskModal.style.display = 'none';
    }
});

// Open add task modal
addTaskBtn.addEventListener('click', function() {
    addTaskModal.style.display = 'block';
});

// Theme toggle button
themeToggleBtn.addEventListener('click', function() {
    themeModal.style.display = 'block';
});

// Theme options
themeOptions.forEach(option => {
    option.addEventListener('click', function() {
        const theme = this.dataset.theme;
        document.body.className = theme + '-mode';
        localStorage.setItem('theme', theme);
        updateThemeToggleIcon();
        themeModal.style.display = 'none';
    });
});

// Close buttons for modals
closeButtons.forEach(button => {
    button.addEventListener('click', function() {
        addTaskModal.style.display = 'none';
        editTaskModal.style.display = 'none';
        themeModal.style.display = 'none';
    });
});

// Close modal when clicking outside
window.addEventListener('click', function(e) {
    if (e.target === addTaskModal) {
        addTaskModal.style.display = 'none';
    }
    if (e.target === editTaskModal) {
        editTaskModal.style.display = 'none';
    }
    if (e.target === themeModal) {
        themeModal.style.display = 'none';
    }
});

// Search functionality
searchBtn.addEventListener('click', function() {
    renderTasks();
});

searchInput.addEventListener('keyup', function(e) {
    if (e.key === 'Enter') {
        renderTasks();
    }
});

// Filter change events
categoryFilter.addEventListener('change', renderTasks);
priorityFilter.addEventListener('change', renderTasks);
statusFilter.addEventListener('change', renderTasks);

// Initialize the app
init();

// Register Service Worker for PWA
if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
        navigator.serviceWorker.register('service-worker.js')
            .then(registration => {
                console.log('ServiceWorker registration successful with scope: ', registration.scope);
            })
            .catch(error => {
                console.log('ServiceWorker registration failed: ', error);
            });
    });
}