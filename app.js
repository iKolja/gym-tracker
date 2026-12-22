const KEY = 'gym-data-v1';
const empty = () => ({plans: [], workouts: [], drafts: {}});
let data = load();
let view = {name: 'plans'};

function load() {
  const raw = localStorage.getItem(KEY);
  if (!raw) return empty();
  try { return {...empty(), ...JSON.parse(raw)}; }
  catch { localStorage.setItem(KEY + '-defekt', raw); return empty(); }
}
function save() {
  try { localStorage.setItem(KEY, JSON.stringify(data)); }
  catch { alert('Speichern fehlgeschlagen. Bitte Backup erstellen.'); }
}
const id = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const same = (a, b) => a.trim().toLowerCase() === b.trim().toLowerCase();
const day = t => new Date(t).toLocaleDateString('de-DE', {weekday: 'short', day: '2-digit', month: '2-digit', year: 'numeric'});
const setText = s => (s.weight ? s.weight + ' kg' : 'Körpergewicht') + ' × ' + s.reps;

// Baut ein Element; Texte landen immer als Text im DOM, nie als HTML.
function h(tag, props = {}, ...children) {
  const el = Object.assign(document.createElement(tag), props);
  el.append(...children.flat().filter(c => c !== null && c !== false));
  return el;
}
const button = (text, onclick, className = '') => h('button', {textContent: text, onclick, className, type: 'button'});
const go = next => { view = next; render(); scrollTo(0, 0); };

function addForm(placeholder, onAdd) {
  const input = h('input', {placeholder, maxLength: 60});
  return h('form', {className: 'row', onsubmit: e => {
    e.preventDefault();
    const v = input.value.trim();
    if (v) onAdd(v);
  }}, h('div', {className: 'grow'}, input), h('button', {textContent: 'Hinzufügen'}));
}

function lastSets(name) {
  for (let i = data.workouts.length - 1; i >= 0; i--) {
    const e = data.workouts[i].entries.find(x => same(x.name, name));
    if (e) return {date: data.workouts[i].date, sets: e.sets};
  }
}

function plansView() {
  return [
    h('h1', {textContent: 'Trainingspläne'}),
    data.plans.map(p => h('div', {className: 'card row'},
      h('div', {className: 'grow'}, p.name),
      button('Öffnen', () => go({name: 'plan', id: p.id})))),
    addForm('Neuer Plan, z. B. Oberkörper', name => {
      const p = {id: id(), name, exercises: []};
      data.plans.push(p); save(); go({name: 'plan', id: p.id});
    })
  ];
}

function exerciseCard(plan, ex) {
  const draft = data.drafts[plan.id] ||= {};
  const last = lastSets(ex.name);
  const sets = draft[ex.id] ||= Array.from({length: last ? last.sets.length : 1}, () => ({weight: '', reps: ''}));
  const field = (i, key, placeholder, mode) => h('input', {
    value: sets[i][key], placeholder, inputMode: mode,
    ariaLabel: `${ex.name}, Satz ${i + 1}, ${key === 'weight' ? 'Gewicht' : 'Wiederholungen'}`,
    oninput: e => { sets[i][key] = e.target.value; save(); }
  });
  return h('div', {className: 'card'},
    h('h2', {textContent: ex.name}),
    h('div', {className: 'muted', textContent: last ? `Zuletzt (${day(last.date)}): ${last.sets.map(setText).join(', ')}` : 'Noch kein Eintrag'}),
    sets.map((s, i) => h('div', {className: 'row'},
      h('span', {textContent: i + 1 + '.'}),
      field(i, 'weight', 'kg', 'decimal'),
      field(i, 'reps', 'Wdh.', 'numeric'))),
    h('div', {className: 'row'},
      button('+ Satz', () => { const p = sets.at(-1); sets.push({weight: p ? p.weight : '', reps: ''}); save(); render(); }),
      sets.length > 1 && button('− Satz', () => { sets.pop(); save(); render(); }),
      h('div', {className: 'grow'}),
      button('Entfernen', () => {
        if (!confirm(`„${ex.name}“ aus dem Plan entfernen? Die Historie bleibt.`)) return;
        plan.exercises = plan.exercises.filter(x => x.id !== ex.id);
        delete draft[ex.id]; save(); render();
      }, 'link del')));
}

function finish(plan) {
  const draft = data.drafts[plan.id] || {};
  const entries = [];
  let incomplete = false;
  for (const ex of plan.exercises) {
    const sets = [];
    for (const s of draft[ex.id] || []) {
      const weight = s.weight.trim().replace(',', '.'), reps = s.reps.trim();
      if (!reps) { if (weight) incomplete = true; continue; }
      if (!/^\d+$/.test(reps) || (weight && !/^\d+(\.\d+)?$/.test(weight)))
        return alert(`Bitte bei „${ex.name}“ nur Zahlen eingeben.`);
      sets.push({weight: Number(weight) ? String(Number(weight)).replace('.', ',') : '', reps});
    }
    if (sets.length) entries.push({name: ex.name, sets});
  }
  if (!entries.length) return alert('Trage zuerst bei mindestens einem Satz die Wiederholungen ein.');
  if (incomplete && !confirm('Sätze ohne Wiederholungen werden nicht gespeichert. Trotzdem speichern?')) return;
  data.workouts.push({id: id(), date: Date.now(), plan: plan.name, entries});
  delete data.drafts[plan.id];
  save(); go({name: 'history'});
}

function planView() {
  const plan = data.plans.find(p => p.id === view.id);
  return [
    button('‹ Zurück', () => go({name: 'plans'}), 'link'),
    h('h1', {textContent: plan.name}),
    plan.exercises.map(ex => exerciseCard(plan, ex)),
    addForm('Neue Übung', name => {
      if (plan.exercises.some(x => same(x.name, name))) return alert('Diese Übung ist schon im Plan.');
      plan.exercises.push({id: id(), name}); save(); render();
    }),
    plan.exercises.length > 0 && button('Training speichern', () => finish(plan), 'main'),
    button('Plan löschen', () => {
      if (!confirm(`Plan „${plan.name}“ löschen? Die Historie bleibt.`)) return;
      data.plans = data.plans.filter(p => p !== plan);
      delete data.drafts[plan.id]; save(); go({name: 'plans'});
    }, 'link del')
  ];
}

function historyView() {
  const filter = view.exercise;
  const list = data.workouts.slice().reverse()
    .map(w => ({...w, shown: filter ? w.entries.filter(e => same(e.name, filter)) : w.entries}))
    .filter(w => w.shown.length);
  return [
    filter && button('‹ Alle Trainings', () => go({name: 'history'}), 'link'),
    h('h1', {textContent: filter || 'Historie'}),
    !list.length && h('p', {className: 'muted', textContent: 'Noch keine Trainings gespeichert.'}),
    list.map(w => h('div', {className: 'card'},
      h('h2', {textContent: day(w.date)}),
      h('div', {className: 'muted', textContent: w.plan}),
      w.shown.map(e => h('div', {},
        button(e.name, () => go({name: 'history', exercise: e.name}), 'link'),
        h('div', {textContent: e.sets.map(setText).join(', ')}))),
      !filter && button('Training löschen', () => {
        if (!confirm('Dieses Training wirklich löschen?')) return;
        data.workouts = data.workouts.filter(x => x.id !== w.id); save(); render();
      }, 'link del'))),
    !filter && backupCard()
  ];
}

function backupCard() {
  const file = h('input', {type: 'file', accept: '.json,application/json', hidden: true, onchange: async () => {
    try {
      const next = JSON.parse(await file.files[0].text());
      if (!Array.isArray(next.plans) || !Array.isArray(next.workouts)) throw 0;
      if (!confirm('Alle aktuellen Daten durch das Backup ersetzen?')) return;
      data = {...empty(), ...next}; save(); go({name: 'history'});
    } catch { alert('Das ist kein gültiges Backup.'); }
  }});
  return h('div', {className: 'card'},
    h('h2', {textContent: 'Backup'}),
    h('div', {className: 'row'},
      button('Speichern', async () => {
        const f = new File([JSON.stringify(data)], `gym-backup-${new Date().toISOString().slice(0, 10)}.json`, {type: 'application/json'});
        if (navigator.canShare?.({files: [f]})) {
          try { return await navigator.share({files: [f]}); }
          catch (e) { if (e.name === 'AbortError') return; }
        }
        const a = h('a', {href: URL.createObjectURL(f), download: f.name});
        a.click();
        setTimeout(() => URL.revokeObjectURL(a.href), 1000);
      }),
      button('Laden', () => file.click()),
      file));
}

function render() {
  const views = {plans: plansView, plan: planView, history: historyView};
  document.getElementById('app').replaceChildren(...views[view.name]().flat().filter(Boolean));
  document.getElementById('tab-plans').className = view.name === 'history' ? '' : 'on';
  document.getElementById('tab-history').className = view.name === 'history' ? 'on' : '';
}
document.getElementById('tab-plans').onclick = () => go({name: 'plans'});
document.getElementById('tab-history').onclick = () => go({name: 'history'});
render();
navigator.storage?.persist?.();
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js');
