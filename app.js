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
  {title: 'Sketch dashboard layout', priority: 'High', lane: 'To do', steps: [{title: 'Map the navigation', done: true}, {title: 'Sketch the mobile board', done: false}]},
  {title: 'Build responsive navigation', priority: 'Normal', lane: 'In progress'},
  {title: 'Define project scope', priority: 'Normal', lane: 'Done'}
]);
const board = document.querySelector('#board');

function checklist(task) {
  const steps = task.steps ??= [];
  const panel = element('details', '', 'checklist');
  const summary = element('summary');
  const progress = element('progress');
  const list = element('div');
  function update() {
    const done = steps.filter(step => step.done).length;
    summary.textContent = steps.length ? 'Checklist · ' + done + ' / ' + steps.length : 'Add a checklist';
    progress.max = steps.length || 1;
    progress.value = done;
    progress.hidden = !steps.length;
    progress.setAttribute('aria-label', 'Checklist progress');
  }
  function addRow(step) {
    const label = element('label');
    const check = element('input');
    check.type = 'checkbox';
    check.checked = step.done;
    check.addEventListener('change', () => {
      step.done = check.checked;
      save(key, tasks);
      update();
    });
    label.append(check, element('span', step.title));
    list.append(label);
  }
  for (const step of steps) addRow(step);
  const form = element('form');
  const input = element('input');
  input.placeholder = 'New checklist item';
  input.setAttribute('aria-label', 'New checklist item');
  input.required = true;
  input.maxLength = 120;
  form.append(input, element('button', 'Add'));
  form.addEventListener('submit', event => {
    event.preventDefault();
    if (!input.value.trim()) return;
    const step = {title: input.value.trim(), done: false};
    steps.push(step);
    save(key, tasks);
    addRow(step);
    update();
    form.reset();
    input.focus();
  });
  update();
  panel.append(summary, progress, list, form);
  return panel;
}

function render() {
  board.replaceChildren();
  for (const lane of lanes) {
    const column = element('section', '', 'card');
    const cards = tasks.filter(task => task.lane === lane);
    const title = element('h2', lane);
    title.append(element('small', String(cards.length)));
    column.append(title);
    if (!cards.length) column.append(element('p', 'No tasks'));
    for (const task of cards) {
      const card = element('article', '', 'item');
      card.append(element('h3', task.title), element('p', task.priority + ' priority'));
      card.append(checklist(task));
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
  const meter = document.querySelector('#lane-meter');
  meter.replaceChildren();
  for (const lane of lanes) {
    const segment = element('span');
    segment.style.flexGrow = tasks.filter(task => task.lane === lane).length;
    meter.append(segment);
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
