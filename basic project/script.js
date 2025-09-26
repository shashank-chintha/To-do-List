(function(){
  const STORAGE_KEY = 'todo-app-v1';

  const form = document.getElementById('todo-form');
  const input = document.getElementById('todo-input');
  const list = document.getElementById('todo-list');
  const countEl = document.getElementById('count');
  const filterButtons = document.querySelectorAll('.filter-btn');
  const clearCompletedBtn = document.getElementById('clear-completed');

  let todos = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
  let filter = 'all';

  function save(){
    localStorage.setItem(STORAGE_KEY, JSON.stringify(todos));
  }

  function updateCount(){
    const remaining = todos.filter(t=>!t.completed).length;
    countEl.textContent = `${remaining} item${remaining!==1 ? 's' : ''}`;
  }

  function render(){
    list.innerHTML = '';
    const filtered = todos.filter(t => {
      if(filter==='active') return !t.completed;
      if(filter==='completed') return t.completed;
      return true;
    });

    if(filtered.length===0){
      const empty = document.createElement('p');
      empty.style.color = 'var(--muted)';
      empty.style.padding = '14px 0';
      empty.textContent = 'No tasks here — add something!';
      list.appendChild(empty);
    } else {
      filtered.forEach(todo => {
        const li = document.createElement('li');
        li.className = 'todo-item' + (todo.completed ? ' completed' : '');
        li.dataset.id = todo.id;

        const checkbox = document.createElement('input');
        checkbox.type = 'checkbox';
        checkbox.className = 'todo-checkbox';
        checkbox.checked = todo.completed;
        checkbox.addEventListener('change', () => toggleComplete(todo.id));

        const textWrap = document.createElement('div');
        textWrap.className = 'todo-text';

        const text = document.createElement('span');
        text.textContent = todo.text;
        text.tabIndex = 0;
        text.addEventListener('dblclick', () => startEdit(li, todo));

        textWrap.appendChild(text);

        const actions = document.createElement('div');
        actions.className = 'actions';

        const editBtn = document.createElement('button');
        editBtn.className = 'btn-icon';
        editBtn.textContent = '✏️';
        editBtn.addEventListener('click', () => startEdit(li, todo));

        const delBtn = document.createElement('button');
        delBtn.className = 'btn-icon';
        delBtn.textContent = '🗑️';
        delBtn.addEventListener('click', () => deleteTodo(todo.id));

        actions.appendChild(editBtn);
        actions.appendChild(delBtn);

        li.appendChild(checkbox);
        li.appendChild(textWrap);
        li.appendChild(actions);

        list.appendChild(li);
      });
    }

    updateCount();
  }

  function addTodo(text){
    const todo = { id: Date.now().toString(), text: text.trim(), completed:false };
    todos.unshift(todo);
    save();
    render();
  }

  function deleteTodo(id){
    todos = todos.filter(t=>t.id !== id);
    save();
    render();
  }

  function toggleComplete(id){
    todos = todos.map(t => t.id===id ? {...t, completed: !t.completed} : t);
    save();
    render();
  }

  function startEdit(li, todo){
    const textWrap = li.querySelector('.todo-text');
    textWrap.innerHTML = '';
    const inputEl = document.createElement('input');
    inputEl.className = 'edit-input';
    inputEl.value = todo.text;
    textWrap.appendChild(inputEl);
    inputEl.focus();
    inputEl.select();

    function finish(saveVal){
      if(saveVal.trim() === ''){
        deleteTodo(todo.id);
      } else {
        todos = todos.map(t => t.id===todo.id ? {...t, text: saveVal} : t);
        save();
        render();
      }
    }

    function onKey(e){
      if(e.key === 'Enter') finish(inputEl.value);
      if(e.key === 'Escape') render();
    }

    inputEl.addEventListener('blur', () => finish(inputEl.value));
    inputEl.addEventListener('keydown', onKey);
  }

  filterButtons.forEach(btn => btn.addEventListener('click', () => {
    filterButtons.forEach(b=>b.classList.remove('active'));
    btn.classList.add('active');
    filter = btn.dataset.filter;
    render();
  }));

  clearCompletedBtn.addEventListener('click', () => {
    todos = todos.filter(t => !t.completed);
    save();
    render();
  });

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const val = input.value;
    if(val && val.trim()){
      addTodo(val);
      input.value = '';
      input.focus();
    }
  });

  document.addEventListener('keydown', (e)=>{
    if(e.key === '/'){
      const active = document.activeElement;
      if(active.tagName !== 'INPUT' && active.tagName !== 'TEXTAREA'){
        e.preventDefault();
        input.focus();
      }
    }
  });

  render();
})();
