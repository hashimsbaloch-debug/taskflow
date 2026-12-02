function load(key, fallback) {
  try {
    return JSON.parse(localStorage.getItem(key)) ?? fallback;
  } catch {
    return fallback;
  }
}

function save(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}

function element(tag, content, className) {
  const node = document.createElement(tag);
  if (content) node.textContent = content;
  if (className) node.className = className;
  return node;
}

function button(label, action) {
  const node = element('button', label, 'secondary');
  node.type = 'button';
  node.addEventListener('click', action);
  return node;
}

function picker(label, values, current, update) {
  const field = element('label', label);
  const select = element('select');
  for (const value of values) select.add(new Option(value, value));
  select.value = current;
  select.addEventListener('change', () => update(select.value));
  field.append(select);
  return field;
}

const key = 'hashim-taskflow-v1';
const lanes = ['To do', 'In progress', 'Done'];
let tasks = load(key, [
  {title: 'Sketch dashboard layout', priority: 'High', lane: 'To do'},
  {title: 'Build responsive navigation', priority: 'Normal', lane: 'In progress'},
  {title: 'Define project scope', priority: 'Normal', lane: 'Done'}
]);
const board = document.querySelector('#board');

function render() {
  board.replaceChildren();
  for (const lane of lanes) {
    const column = element('section', '', 'card');
    const cards = tasks.filter(task => task.lane === lane);
    column.append(element('h2', lane));
    if (!cards.length) column.append(element('p', 'No tasks'));
    for (const task of cards) {
      const card = element('article', '', 'item');
      card.append(element('h3', task.title), element('p', task.priority + ' priority'));
      card.append(picker('Move to', lanes, task.lane, next => {
        task.lane = next;
        commit();
      }), button('Remove task', () => {
        tasks = tasks.filter(item => item !== task);
        commit();
      }));
      column.append(card);
    }
    board.append(column);
  }
  document.querySelector('#summary').textContent =
    tasks.filter(task => task.lane === 'Done').length + ' of ' + tasks.length + ' complete';
}

function commit() {
  save(key, tasks);
  render();
}

document.querySelector('#add').addEventListener('submit', event => {
  event.preventDefault();
  const fields = new FormData(event.currentTarget);
  const title = fields.get('title').trim();
  if (!title) return;
  tasks.push({title, priority: fields.get('priority'), lane: 'To do'});
  event.currentTarget.reset();
  commit();
});
render();
