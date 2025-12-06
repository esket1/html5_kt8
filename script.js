const todoColumn = document.getElementById('todo-cards')
const progressColumn = document.getElementById('progress-cards')
const doneColumn = document.getElementById('done-cards')
const newTaskInput = document.getElementById('newTaskInput')
const addTaskBtn = document.getElementById('addTaskBtn')

let tasks = []
let nextId = 1

const columns = {
    'todo-cards': todoColumn,
    'progress-cards': progressColumn,
    'done-cards': doneColumn
}

function createCard(text, id, columnId) {
    const card = document.createElement('div')
    card.className = 'card'
    card.draggable = true
    card.dataset.id = id
    card.dataset.column = columnId
    card.textContent = text

    card.addEventListener('dragstart', function(e) {
        this.classList.add('dragging')
        e.dataTransfer.setData('text/plain', id)
    })
    
    card.addEventListener('dragend', function() {
        this.classList.remove('dragging')
    })
    
    return card
}

function setupColumnEvents() {
    for (const [columnId, columnElement] of Object.entries(columns)) {
        columnElement.addEventListener('dragover', function(e) {
            e.preventDefault()
            this.parentElement.classList.add('drag-over')
        })
        
        columnElement.addEventListener('dragleave', function() {
            this.parentElement.classList.remove('drag-over')
        })
        
        columnElement.addEventListener('drop', function(e) {
            e.preventDefault()
            this.parentElement.classList.remove('drag-over')
            
            const taskId = e.dataTransfer.getData('text/plain')
            if (!taskId) return
            
            moveTaskToColumn(parseInt(taskId), this.id)
        })
    }
}

function moveTaskToColumn(taskId, newColumnId) {
    const taskIndex = tasks.findIndex(task => task.id === taskId)
    if (taskIndex === -1) return
    
    tasks[taskIndex].column = newColumnId
    renderTasks()
    saveTasks()
}

function addNewTask() {
    const text = newTaskInput.value.trim()
    if (!text) return
    
    tasks.push({
        id: nextId++,
        text: text,
        column: 'todo-cards'
    })
    
    newTaskInput.value = ''
    renderTasks()
    saveTasks()
}

function renderTasks() {
    Object.values(columns).forEach(col => col.innerHTML = '')

    tasks.forEach(task => {
        const card = createCard(task.text, task.id, task.column)
        columns[task.column].appendChild(card)
    })
}

function saveTasks() {
    localStorage.setItem('kanbanTasks', JSON.stringify(tasks))
    localStorage.setItem('kanbanNextId', nextId)
}

function loadTasks() {
    const savedTasks = localStorage.getItem('kanbanTasks')
    const savedId = localStorage.getItem('kanbanNextId')
    
    if (savedTasks) {
        tasks = JSON.parse(savedTasks)
        nextId = savedId ? parseInt(savedId) : tasks.length + 1
    }
}

function initApp() {
    loadTasks()
    setupColumnEvents()
    renderTasks()
    
    addTaskBtn.addEventListener('click', addNewTask)
    newTaskInput.addEventListener('keypress', function(e) {
        if (e.key === 'Enter') addNewTask()
    })
}

initApp()