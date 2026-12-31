// The guides that live at their own address. Without this script they can still be read from start to finish.
const remember = {
  get: (k) => { try { return localStorage.getItem(k) ?? ''; } catch { return ''; } },
  set: (k, v) => { try { localStorage.setItem(k, v); } catch { /* private window */ } },
};
const words = document.body.dataset;

async function copy(text, button) {
  try {
    await navigator.clipboard.writeText(text);
  } catch {
    const area = Object.assign(document.createElement('textarea'), { value: text });
    document.body.append(area);
    area.select();
    document.execCommand('copy');
    area.remove();
  }
  const label = button.textContent;
  button.textContent = words.copied;
  setTimeout(() => (button.textContent = label), 1600);
}

/** The user name and the address are written once and appear in every command. */
function fill(key, value) {
  for (const box of document.querySelectorAll(`[data-fill="${key}"]`)) if (box.value !== value) box.value = value;
  for (const mark of document.querySelectorAll(`[data-put="${key}"]`)) mark.textContent = value || mark.dataset.word;
}
for (const key of ['user', 'ip']) fill(key, remember.get(key));

const ticks = [...document.querySelectorAll('[data-step]')];
const doneKey = `done:${words.job}`;
const done = new Set(remember.get(doneKey).split(',').filter(Boolean));
const paint = (box) => box.closest('li').classList.toggle('did', box.checked);
for (const box of ticks) {
  box.checked = done.has(box.dataset.step);
  paint(box);
}

document.addEventListener('input', (e) => {
  const key = e.target.dataset?.fill;
  if (!key) return;
  const value = e.target.value.trim().replace(/[^\w.:-]/g, '');
  remember.set(key, value);
  fill(key, value);
});

document.addEventListener('change', (e) => {
  if (!e.target.dataset?.step) return;
  done[e.target.checked ? 'add' : 'delete'](e.target.dataset.step);
  remember.set(doneKey, [...done].join());
  paint(e.target);
});

document.addEventListener('click', (e) => {
  const b = e.target.closest('button');
  if (!b) return;
  if ('cmd' in b.dataset) copy(b.previousElementSibling.textContent, b);
  else if (b.id === 'copy-guide') copy(location.origin + location.pathname, b);
  else if (b.id === 'print-guide') print();
});

// What is written after the # stays in the browser, so the laptop's details are not sent anywhere.
document.querySelector('.try')?.addEventListener('submit', (e) => {
  e.preventDefault();
  const typed = e.target.elements.laptop.value.trim();
  location.href = e.target.action + (typed ? `#laptop=${encodeURIComponent(typed)}` : '');
});
