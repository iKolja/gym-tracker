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

const num = v => Number(String(v).replace(',', '.')) || 0;
const fmt = n => String(Math.round(n * 100) / 100).replace('.', ',');

// Prüft Eingaben und liefert gespeicherte Sätze, oder null bei ungültigen Zahlen.
function cleanSets(sets) {
  const out = [];
  for (const s of sets) {
    const weight = s.weight.trim().replace(',', '.'), reps = s.reps.trim();
    if (!reps) continue;
    if (!/^[1-9]\d*$/.test(reps) || (weight && !/^\d+(\.\d+)?$/.test(weight))) return null;
    out.push({weight: Number(weight) ? fmt(Number(weight)) : '', reps});
  }
  return out;
}

// Alle Trainings einer Übung, ältestes zuerst.
function sessions(name) {
  return data.workouts.flatMap(w => {
    const sets = w.entries.filter(e => same(e.name, name)).flatMap(e => e.sets);
    return sets.length ? [{date: w.date, sets}] : [];
  });
}
const exerciseNames = () => [...new Map(data.workouts.flatMap(w => w.entries).map(e => [e.name.toLowerCase(), e.name])).values()]
  .sort((a, b) => a.localeCompare(b, 'de'));

// Mit Gewicht zählt das schwerste Gewicht, sonst die meisten Wiederholungen.
function metric(all) {
  const weighted = all.some(x => x.sets.some(s => num(s.weight)));
  return {weighted, unit: weighted ? 'kg' : 'Wdh.', of: x => Math.max(...x.sets.map(s => num(weighted ? s.weight : s.reps)))};
}

function chart(values, unit) {
  const svg = (tag, attrs, text) => {
    const el = document.createElementNS('http://www.w3.org/2000/svg', tag);
    for (const k in attrs) el.setAttribute(k, attrs[k]);
    if (text) el.textContent = text;
    return el;
  };
  const min = Math.min(...values), max = Math.max(...values);
  const x = i => values.length < 2 ? 160 : 12 + i * 296 / (values.length - 1);
  const y = v => max === min ? 60 : 96 - (v - min) * 72 / (max - min);
  const root = svg('svg', {viewBox: '0 0 320 120', width: '100%', role: 'img', 'aria-label': `Verlauf von ${fmt(values[0])} auf ${fmt(values.at(-1))} ${unit}`});
  root.append(svg('polyline', {points: values.map((v, i) => `${x(i)},${y(v)}`).join(' '), fill: 'none', stroke: '#3b82f6', 'stroke-width': 3}));
  values.forEach((v, i) => root.append(svg('circle', {cx: x(i), cy: y(v), r: 4, fill: '#8ab4f8'})));
  root.append(svg('text', {x: 0, y: 12, fill: '#9aa4b0', 'font-size': 12}, `max. ${fmt(max)} ${unit}`));
  root.append(svg('text', {x: 0, y: 116, fill: '#9aa4b0', 'font-size': 12}, `min. ${fmt(min)} ${unit}`));
  return root;
}

function progressCard(name) {
  const all = sessions(name);
  if (!all.length) return null;
  const m = metric(all), values = all.map(m.of), diff = values.at(-1) - values[0];
  return h('div', {className: 'card'},
    h('h2', {textContent: m.weighted ? 'Höchstes Gewicht je Training' : 'Meiste Wiederholungen je Training'}),
    h('div', {textContent: `Bestwert: ${fmt(Math.max(...values))} ${m.unit}`}),
    values.length > 1 && h('div', {className: 'muted', textContent: `Seit dem ersten Training: ${diff > 0 ? '+' : ''}${fmt(diff)} ${m.unit}`}),
    chart(values, m.unit));
}

// Pausentimer: rechnet mit der Endzeit, stimmt also auch nach Bildschirmsperre.
let restEnd = 0, restTick;
function rest(seconds) {
  clearInterval(restTick);
  const bar = document.getElementById('rest');
  restEnd = seconds ? Date.now() + seconds * 1000 : 0;
  bar.hidden = !seconds;
  if (!seconds) return;
  const tick = () => {
    const left = Math.max(0, Math.ceil((restEnd - Date.now()) / 1000));
    bar.textContent = left ? `Pause ${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')} · Stopp` : 'Pause vorbei · OK';
    if (!left) { clearInterval(restTick); navigator.vibrate?.([300, 150, 300]); }
  };
  restTick = setInterval(tick, 250);
  tick();
}
document.getElementById('rest').onclick = () => rest(0);

function rename(oldName, newName) {
  data.workouts.forEach(w => w.entries.forEach(e => { if (same(e.name, oldName)) e.name = newName; }));
  data.plans.forEach(p => p.exercises.forEach(x => { if (same(x.name, oldName)) x.name = newName; }));
}
const ask = (question, old) => (prompt(question, old) || '').trim().slice(0, 60);

function editView() {
  const w = data.workouts.find(x => x.id === view.id);
  const copy = view.copy ||= structuredClone(w.entries);
  return [
    button('‹ Abbrechen', () => go({name: 'history'}), 'link'),
    h('h1', {textContent: day(w.date)}),
    copy.map(e => h('div', {className: 'card'},
      h('h2', {textContent: e.name}),
      e.sets.map((s, i) => h('div', {className: 'row'},
        h('span', {textContent: i + 1 + '.'}),
        ['weight', 'reps'].map(key => h('input', {value: s[key], placeholder: key === 'weight' ? 'kg' : 'Wdh.',
          ariaLabel: `${e.name}, Satz ${i + 1}, ${key === 'weight' ? 'Gewicht' : 'Wiederholungen'}`,
          inputMode: key === 'weight' ? 'decimal' : 'numeric', oninput: ev => { s[key] = ev.target.value; }})))))),
    h('p', {className: 'muted', textContent: 'Wiederholungen leeren, um einen Satz zu löschen.'}),
    button('Änderungen speichern', () => {
      const next = copy.map(e => ({name: e.name, sets: cleanSets(e.sets)}));
      if (next.some(e => !e.sets)) return alert('Bitte nur gültige Zahlen eingeben.');
      const kept = next.filter(e => e.sets.length);
      if (!kept.length) return alert('Zum Löschen bitte „Training löschen“ verwenden.');
      w.entries = kept; save(); go({name: 'history'});
    }, 'main')
  ];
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
      last && button('Wie letztes Mal', () => {
        last.sets.forEach((s, i) => {
          sets[i] ||= {weight: '', reps: ''};
          if (!sets[i].weight && !sets[i].reps) sets[i] = {...s};
        });
        save(); render();
      }),
      button('Pause', () => rest(data.restSeconds || 90))),
    h('div', {className: 'row'},
      button('+ Satz', () => { const p = sets.at(-1); sets.push({weight: p ? p.weight : '', reps: ''}); save(); render(); }),
      sets.length > 1 && button('− Satz', () => { sets.pop(); save(); render(); }),
      h('div', {className: 'grow'})),
    h('div', {className: 'row'},
      plan.exercises.indexOf(ex) > 0 && button('↑ Nach oben', () => {
        const i = plan.exercises.indexOf(ex);
        plan.exercises.splice(i - 1, 2, ex, plan.exercises[i - 1]); save(); render();
      }, 'link'),
      button('Umbenennen', () => {
        const name = ask('Neuer Name der Übung', ex.name);
        if (!name || name === ex.name) return;
        if (plan.exercises.some(x => x !== ex && same(x.name, name))) return alert('Diese Übung ist schon im Plan.');
        if (!same(name, ex.name) && sessions(name).length && !confirm(`Für „${name}“ gibt es schon eine Historie. Zusammenlegen?`)) return;
        rename(ex.name, name); save(); render();
      }, 'link'),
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
    const raw = draft[ex.id] || [];
    const sets = cleanSets(raw);
    if (!sets) return alert(`Bitte bei „${ex.name}“ nur gültige Zahlen eingeben.`);
    if (raw.some(x => x.weight.trim() && !x.reps.trim())) incomplete = true;
    if (sets.length) entries.push({name: ex.name, sets});
  }
  if (!entries.length) return alert('Trage zuerst bei mindestens einem Satz die Wiederholungen ein.');
  if (incomplete && !confirm('Sätze ohne Wiederholungen werden nicht gespeichert. Trotzdem speichern?')) return;
  const records = entries.filter(e => {
    const before = sessions(e.name);
    if (!before.length) return false;
    const m = metric([...before, e]);
    return m.of(e) > Math.max(...before.map(m.of));
  }).map(e => e.name);
  data.workouts.push({id: id(), date: Date.now(), plan: plan.name, entries});
  rest(0);
  delete data.drafts[plan.id];
  save(); go({name: 'history', records});
}

function planView() {
  const plan = data.plans.find(p => p.id === view.id);
  return [
    button('‹ Zurück', () => go({name: 'plans'}), 'link'),
    h('h1', {textContent: plan.name}),
    h('div', {className: 'row'},
      h('div', {className: 'grow muted', textContent: `Pausenlänge: ${data.restSeconds || 90} s`}),
      button('Ändern', () => {
        const v = Number(ask('Pause in Sekunden', data.restSeconds || 90));
        if (v > 0 && v <= 900) { data.restSeconds = Math.round(v); save(); render(); }
      }, 'link'),
      button('Plan umbenennen', () => {
        const name = ask('Neuer Name des Plans', plan.name);
        if (name) { plan.name = name; save(); render(); }
      }, 'link')),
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
    view.records?.length > 0 && h('div', {className: 'card', textContent: `🏆 Neuer Bestwert: ${view.records.join(', ')}`}),
    filter && progressCard(filter),
    !filter && list.length > 0 && h('div', {className: 'card'},
      h('h2', {textContent: 'Fortschritt je Übung'}),
      h('div', {className: 'row wrap'}, exerciseNames().map(n => button(n, () => go({name: 'history', exercise: n}))))),
    !list.length && h('p', {className: 'muted', textContent: 'Noch keine Trainings gespeichert.'}),
    list.map(w => h('div', {className: 'card'},
      h('h2', {textContent: day(w.date)}),
      h('div', {className: 'muted', textContent: w.plan}),
      w.shown.map(e => h('div', {},
        button(e.name, () => go({name: 'history', exercise: e.name}), 'link'),
        h('div', {textContent: e.sets.map(setText).join(', ')}))),
      !filter && button('Bearbeiten', () => go({name: 'edit', id: w.id}), 'link'),
      !filter && ' · ',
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
  const views = {plans: plansView, plan: planView, history: historyView, edit: editView};
  document.getElementById('app').replaceChildren(...views[view.name]().flat().filter(Boolean));
  document.getElementById('tab-plans').className = ['history', 'edit'].includes(view.name) ? '' : 'on';
  document.getElementById('tab-history').className = ['history', 'edit'].includes(view.name) ? 'on' : '';
}
document.getElementById('tab-plans').onclick = () => go({name: 'plans'});
document.getElementById('tab-history').onclick = () => go({name: 'history'});
render();
navigator.storage?.persist?.();
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js');
