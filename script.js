const list = document.getElementById('todo-list');
const itemCountSpan = document.getElementById('item-count');
const uncheckedCountSpan = document.getElementById('unchecked-count');
const loadingEl = document.getElementById('loading');
const errorEl = document.getElementById('error');

const BASE_URL = 'https://lab20todo2-default-rtdb.firebaseio.com';

let todos = [];

// Умовний рендеринг (Завдання 6)
function setLoading(isLoading) {
  loadingEl.classList.toggle('d-none', !isLoading);
  loadingEl.classList.toggle('d-flex', isLoading);
}

function setError(message) {
  if (message) {
    errorEl.textContent = message;
    errorEl.classList.remove('d-none');
  } else {
    errorEl.textContent = '';
    errorEl.classList.add('d-none');
  }
}

// Читання з БД — GET (Завдання 3)
async function getTodos() {
  setLoading(true);
  setError('');

  try {
    const response = await fetch(`${BASE_URL}/todos.json`);
    if (!response.ok) {
      throw new Error(`Помилка завантаження: ${response.status}`);
    }

    const data = await response.json();

    todos = data
      ? Object.keys(data).map(key => ({
          id: key,
          ...data[key]
        }))
      : [];

    render();
    updateCounter();
  } catch (error) {
    console.error(error);
    setError(`Не вдалося завантажити список справ: ${error.message}`);
  } finally {
    setLoading(false);
  }
}

// Додавання в БД — POST (Завдання 2)
async function addTodo(todoData) {
  setLoading(true);
  setError('');

  try {
    const response = await fetch(`${BASE_URL}/todos.json`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json; charset=UTF-8'
      },
      body: JSON.stringify(todoData)
    });

    if (!response.ok) {
      throw new Error(`Помилка додавання: ${response.status}`);
    }

    const result = await response.json();
    console.log('Відповідь Firebase (POST):', result);

    const createdTodo = {
      id: result.name,
      ...todoData
    };

    todos.push(createdTodo);
    render();
    updateCounter();
  } catch (error) {
    console.error(error);
    setError(`Не вдалося додати справу: ${error.message}`);
  } finally {
    setLoading(false);
  }
}

function newTodo() {
  const text = prompt('Введіть нову справу:');
  if (!text || !text.trim()) {
    return;
  }

  addTodo({
    text: text.trim(),
    completed: false
  });
}

// Видалення з БД — DELETE (Завдання 4)
async function deleteTodo(id) {
  setLoading(true);
  setError('');

  try {
    const response = await fetch(`${BASE_URL}/todos/${id}.json`, {
      method: 'DELETE'
    });

    if (!response.ok) {
      throw new Error(`Помилка видалення: ${response.status}`);
    }

    todos = todos.filter(todo => todo.id !== id);
    render();
    updateCounter();
  } catch (error) {
    console.error(error);
    setError(`Не вдалося видалити справу: ${error.message}`);
  } finally {
    setLoading(false);
  }
}

// Оновлення в БД — PATCH (Завдання 5)
async function checkTodo(id) {
  const currentTodo = todos.find(todo => todo.id === id);
  if (!currentTodo) {
    return;
  }

  const updatedCompleted = !currentTodo.completed;
  setLoading(true);
  setError('');

  try {
    const response = await fetch(`${BASE_URL}/todos/${id}.json`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json; charset=UTF-8'
      },
      body: JSON.stringify({ completed: updatedCompleted })
    });

    if (!response.ok) {
      throw new Error(`Помилка оновлення: ${response.status}`);
    }

    todos = todos.map(todo =>
      todo.id === id ? { ...todo, completed: updatedCompleted } : todo
    );
    render();
    updateCounter();
  } catch (error) {
    console.error(error);
    setError(`Не вдалося оновити статус справи: ${error.message}`);
  } finally {
    setLoading(false);
  }
}

// Рендеринг і лічильники
function renderTodo(todo) {
  const checkedAttr = todo.completed ? 'checked' : '';
  const textClasses = todo.completed ? 'text-success text-decoration-line-through' : '';

  return `
    <li class="list-group-item">
      <input
        type="checkbox"
        class="form-check-input me-2"
        id="${todo.id}"
        ${checkedAttr}
        onChange="checkTodo('${todo.id}')"
      />
      <label for="${todo.id}">
        <span class="${textClasses}">${todo.text}</span>
      </label>
      <button class="btn btn-danger btn-sm float-end" onClick="deleteTodo('${todo.id}')">
        delete
      </button>
    </li>
  `;
}

function render() {
  list.innerHTML = todos.map(renderTodo).join('');
}

function updateCounter() {
  itemCountSpan.textContent = todos.length;
  const uncheckedCount = todos.filter(todo => !todo.completed).length;
  uncheckedCountSpan.textContent = uncheckedCount;
}

getTodos();
