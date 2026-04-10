const fs = require('fs');
const path = require('path');
const TASK_FILE_PATH = path.join(__dirname, '..', 'api-data', 'tasks.json');

function loadTasks() {
    if (fs.existsSync(TASK_FILE_PATH)) {
        const data = fs.readFileSync(TASK_FILE_PATH, 'utf-8');
        try {
            return JSON.parse(data);
        } catch (error) {
            console.warn('Failed to parse tasks.json:', error.message);
            return {};
        }
    }
    return {};
}

function saveTasks(tasks) {
    fs.writeFileSync(TASK_FILE_PATH, JSON.stringify(tasks, null, 2), 'utf-8');
}

function addTask(generationId, prompt, status) {
    const tasks = loadTasks();
    tasks[generationId] = { prompt, status, createdAt: new Date().toISOString() };
    saveTasks(tasks);
}

function updateTaskStatus(generationId, status) {
    const tasks = loadTasks();
    if (tasks[generationId]) {
        tasks[generationId].status = status;
        saveTasks(tasks);
    }
}

function removeTask(generationId) {
    const tasks = loadTasks();
    if (tasks[generationId]) {
        delete tasks[generationId];
        saveTasks(tasks);
    }
}

function getPendingTasks() {
    const tasks = loadTasks();
    return Object.entries(tasks)
        .filter(([_, task]) => task.status !== 'succeed' && task.status !== 'failed')
        .map(([id, task]) => ({ generationId: id, ...task }));
}

module.exports = {
    addTask,
    updateTaskStatus,
    removeTask,
    getPendingTasks,
    loadTasks,
};
