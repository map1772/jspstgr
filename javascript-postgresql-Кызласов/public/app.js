const form = document.querySelector('#task-form');
const titleInput = document.querySelector('#title');
const descriptionInput = document.querySelector('#description');
const formError = document.querySelector('#form-error');
const listMessage = document.querySelector('#list-message');
const taskList = document.querySelector('#task-list');
const taskCount = document.querySelector('#task-count');

function showFormError(message) {
  formError.textContent = message || '';
  formError.hidden = !message;
}

function renderTasks(tasks) {
  taskList.replaceChildren();
  taskCount.textContent = String(tasks.filter((task) => !task.completed).length);
  listMessage.hidden = tasks.length > 0;
  listMessage.textContent = tasks.length ? '' : 'Пока нет задач. Добавьте первую выше.';
  tasks.forEach((task) => {
    const item = document.createElement('li');
    item.className = `task${task.completed ? ' completed' : ''}`;
    const main = document.createElement('div');
    main.className = 'task-main';
    const title = document.createElement('p');
    title.className = 'task-title';
    title.textContent = task.title;
    main.append(title);
    if (task.description) {
      const description = document.createElement('p');
      description.className = 'task-description';
      description.textContent = task.description;
      main.append(description);
    }
    const actions = document.createElement('div');
    actions.className = 'task-actions';
    if (!task.completed) {
      const complete = document.createElement('button');
      complete.type = 'button';
      complete.textContent = 'Готово';
      complete.addEventListener('click', () => updateTask(task.id));
      actions.append(complete);
    }
    const remove = document.createElement('button');
    remove.type = 'button';
    remove.className = 'delete';
    remove.textContent = 'Удалить';
    remove.addEventListener('click', () => deleteTask(task.id));
    actions.append(remove);
    item.append(main, actions);
    taskList.append(item);
  });
}

async function loadTasks() {
  try {
    const response = await fetch('/api/tasks');
    if (!response.ok) throw new Error('Не удалось загрузить задачи.');
    renderTasks(await response.json());
  } catch (error) {
    listMessage.hidden = false;
    listMessage.textContent = error.message;
    listMessage.className = 'message error';
  }
}

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  showFormError('');
  const button = form.querySelector('button');
  button.disabled = true;
  try {
    const response = await fetch('/api/tasks', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title: titleInput.value, description: descriptionInput.value }),
    });
    const result = await response.json();
    if (!response.ok) throw new Error(result.error || 'Не удалось добавить задачу.');
    form.reset();
    await loadTasks();
    titleInput.focus();
  } catch (error) { showFormError(error.message); } finally { button.disabled = false; }
});

async function updateTask(id) {
  const response = await fetch(`/api/tasks/${id}/complete`, { method: 'PATCH' });
  if (response.ok) await loadTasks();
}

async function deleteTask(id) {
  const response = await fetch(`/api/tasks/${id}`, { method: 'DELETE' });
  if (response.ok) await loadTasks();
}

loadTasks();
