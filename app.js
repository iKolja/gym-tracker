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

const lastValue = s => !s ? '–' : s.weight ? `${s.weight}×${s.reps}` : `${s.reps} Wdh.`;

// Ein Satz pro Zeile.
// Aufwärmsätze heißen „A“, die übrigen Sätze zählen ab 1.
const labels = sets => { let n = 0; return sets.map(s => s.warm ? 'A' : String(++n)); };
const setList = sets => {
  const names = labels(sets);
  return sets.map((s, i) => h('div', {className: s.warm ? 'warmtext' : ''}, `${names[i]}. ${setText(s)}`));
};
// Ohne die Einstellung zählen Aufwärmsätze nicht für Graph und Bestwert.
const counted = list => data.countWarmups ? list
  : list.map(x => ({...x, sets: x.sets.filter(s => !s.warm)})).filter(x => x.sets.length);
// Der Satz aus der Liste, der an gleicher Stelle derselben Art steht.
const matching = (list, sets, i) => list.filter(s => !s.warm === !sets[i].warm)[sets.slice(0, i).filter(s => !s.warm === !sets[i].warm).length];

// Knopf „Aufwärmsatz an/aus“ und Knopf zum Hochschieben eines Satzes.
const warmButton = (s, label, done) => Object.assign(button(label, () => { s.warm = !s.warm; done(); }, s.warm ? 'num warm' : 'num'),
  {ariaLabel: `Satz ${label}: Aufwärmsatz an oder aus`, ariaPressed: String(!!s.warm)});
const upButton = (sets, i, done) => Object.assign(button('↑', () => { [sets[i - 1], sets[i]] = [sets[i], sets[i - 1]]; done(); }, 'up'),
  {ariaLabel: 'Satz nach oben schieben', disabled: i === 0});

// Baut ein Element; Texte landen immer als Text im DOM, nie als HTML.
function h(tag, props = {}, ...children) {
  const el = Object.assign(document.createElement(tag), props);
  el.append(...children.flat(Infinity).filter(c => c !== undefined && c !== null && c !== false));
  return el;
}
const button = (text, onclick, className = '') => h('button', {textContent: text, onclick, className, type: 'button'});
// Schlichte Liniensymbole; die Farbe kommt vom Knopf.
const ICONS = {
  up: 'M12 19V5M6 11l6-6 6 6',
  down: 'M12 5v14M6 13l6 6 6-6',
  pen: 'M4 20l1-4L16 5l3 3L8 19zM14 7l3 3',
  plus: 'M12 5v14M5 12h14',
  star: 'M12 3l2.6 5.8 6.4.7-4.8 4.3 1.3 6.2L12 16.8 6.5 20l1.3-6.2L3 9.5l6.4-.7z',
  bucket: 'M5 7a7 2.6 0 1 0 14 0a7 2.6 0 1 0-14 0M5 7l2 11c0 1.3 2.2 2.2 5 2.2s5-.9 5-2.2l2-11'
};
const svg = (tag, attrs, ...children) => {
  const el = document.createElementNS('http://www.w3.org/2000/svg', tag);
  for (const k in attrs) el.setAttribute(k, attrs[k]);
  el.append(...children);
  return el;
};
const icon = name => svg('svg', {viewBox: '0 0 24 24', width: 24, height: 24, fill: 'none', stroke: 'currentColor',
    'stroke-width': 1.8, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'aria-hidden': 'true'},
    svg('path', {d: ICONS[name]}));
function iconButton(name, label, onclick, className = '') {
  const el = button('', onclick, `icon ${className}`);
  el.ariaLabel = el.title = label;
  el.append(icon(name));
  return el;
}
const show = next => { view = next; render(); scrollTo(0, 0); };

// Jede Ebene bekommt einen Eintrag im Browser-Verlauf. So geht die Zurück-Geste
// des Handys eine Seite zurück und verlässt die App erst auf der Startseite.
const depth = v => v.name === 'plans' ? 0 : v.name === 'edit' || v.exercise ? 2 : 1;
const stack = [view];
let pending = null;
function go(next) {
  const from = depth(view), to = depth(next);
  if (to < from) { pending = next; history.go(to - from); return; }
  stack[to] = next;
  history[to > from ? 'pushState' : 'replaceState']({depth: to}, '');
  show(next);
}
const back = () => history.back();
addEventListener('popstate', e => {
  const level = e.state?.depth || 0;
  let next = pending || stack[level] || {name: 'plans'};
  pending = null;
  // Gelöschte Pläne oder Trainings nicht wieder öffnen.
  if (next.name === 'plan' && !data.plans.some(p => p.id === next.id)) next = {name: 'plans'};
  if (next.name === 'edit' && !data.workouts.some(w => w.id === next.id)) next = {name: 'history'};
  stack[level] = next;
  show(next);
});

function addForm(placeholder, onAdd) {
  const input = h('input', {placeholder, maxLength: 60});
  return h('form', {className: 'row', onsubmit: e => {
    e.preventDefault();
    const v = input.value.trim();
    if (v) onAdd(v);
  }}, h('div', {className: 'grow'}, input), h('button', {className: 'add', ariaLabel: 'Hinzufügen'}, icon('plus')));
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
    out.push({weight: Number(weight) ? fmt(Number(weight)) : '', reps, ...(s.warm && {warm: true})});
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

const RANGES = {7: 'Woche', 30: '30 Tage', 91: '3 Monate', 365: '1 Jahr', 0: 'Gesamt'};

// Kalendertage als fortlaufende Zahl, unabhängig von der Zeitumstellung.
const dayNo = t => { const d = new Date(t); return Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5; };
const dayText = (n, options) => new Date(n * 864e5).toLocaleDateString('de-DE', {timeZone: 'UTC', ...options});

// Zeitfenster in Kalendertagen. Die Woche läuft von Montag bis Sonntag, die
// übrigen Zeiträume enden heute; jede Seite liegt eine Fensterlänge davor.
function timeWindow(days, page, firstDay) {
  const today = dayNo(Date.now());
  // „Gesamt“ beginnt beim ersten Training und ist mindestens eine Woche breit.
  if (!days) return {first: firstDay, last: Math.max(today, firstDay + 6)};
  const end = days === 7 ? today - (new Date().getDay() + 6) % 7 + 6 : today;
  return {first: end - page * days - days + 1, last: end - page * days};
}

// Echte Zeitachse: Linie durch den Durchschnitt je Trainingstag, Sätze als Punkte.
function chart(all, span, m) {
  const value = s => num(m.weighted ? s.weight : s.reps);
  // Mehrere Trainings an einem Tag teilen sich eine Spalte. Sätze ohne Gewicht
  // würden in einer kg-Kurve als 0 kg erscheinen und fehlen deshalb.
  const byDay = new Map();
  all.forEach(x => {
    const sets = x.sets.filter(s => value(s));
    if (sets.length) byDay.set(dayNo(x.date), [...(byDay.get(dayNo(x.date)) || []), ...sets]);
  });
  const average = p => p.reduce((sum, s) => sum + value(s), 0) / p.length;
  const trained = [...byDay].sort((a, b) => a[0] - b[0]).map(([n, sets]) => ({n, sets, mean: average(sets)}));
  const shown = trained.filter(d => d.n >= span.first && d.n <= span.last);
  // Die Linie läuft zum Training davor bzw. danach weiter, auch außerhalb des Fensters.
  const before = trained.filter(d => d.n < span.first).at(-1), after = trained.find(d => d.n > span.last);
  const path = [before, ...shown, after].filter(Boolean);
  if (!trained.length) return h('p', {className: 'muted', textContent: 'Keine Trainings in diesem Zeitraum.'});

  // Ist der Zeitraum leer, stammt die Skala vom Training davor, sonst danach.
  const values = (shown.length ? shown : [before || after]).flatMap(d => d.sets.map(value));
  const reach = [...values, ...(before ? [before.mean] : []), ...(after ? [after.mean] : [])];
  let min = Math.min(...reach), max = Math.max(...reach);
  const pad = (max - min) * 0.1 || 2.5;
  const distinct = [...new Set(values)].sort((a, b) => a - b);
  const close = distinct.some((v, i) => i && (v - distinct[i - 1]) / (max - min + 2 * pad) < 0.05);
  const ticks = distinct.length && distinct.length <= 8 && !close ? distinct
    : [0, 1, 2, 3, 4].map(i => Math.round((min + i * (max - min) / 4) * 10) / 10);
  min -= pad; max += pad;

  const W = 340, H = 340, left = 40, right = 336, top = 22, bottom = 310;
  const length = span.last - span.first + 1, band = (right - left) / length;
  const x = n => left + band * (n - span.first + 0.5);
  const y = v => bottom - (v - min) / (max - min) * (bottom - top);

  const root = svg('svg', {viewBox: `0 0 ${W} ${H}`, width: '100%', role: 'img', 'aria-label': `Verlauf mit ${shown.length} Trainingstagen in ${m.unit}`});
  const text = (attrs, content) => svg('text', {fill: '#9aa4b0', 'font-size': 11, ...attrs}, content);
  root.append(text({x: 0, y: 11}, m.unit));
  // Ein helles Feld je Trainingstag, solange die Spalten breit genug sind.
  if (length <= 31) shown.forEach(d => root.append(svg('rect', {class: 'field', x: x(d.n) - band * 0.45, y: 14,
    width: band * 0.9, height: bottom - 10, rx: Math.min(8, band * 0.3), fill: '#2a323d'})));
  ticks.forEach(t => root.append(
    svg('line', {x1: left, x2: W, y1: y(t), y2: y(t), stroke: '#3a434f'}),
    text({x: left - 5, y: y(t) + 4, 'text-anchor': 'end'}, fmt(t))));

  const line = svg('polyline', {points: path.map(d => `${x(d.n)},${y(d.mean)}`).join(' '), fill: 'none', stroke: '#3b82f6', 'stroke-width': 2.5});
  // Ein eigenes <svg> schneidet die Linie an den Rändern der Zeichenfläche ab.
  root.append(svg('svg', {x: left, y: 0, width: right - left, height: H, viewBox: `${left} 0 ${right - left} ${H}`}, line));

  if (length === 7 && m.weighted) shown.forEach(d => capsules(d, x(d.n)));
  else dots();

  // Eine Kapsel je Gewicht und Satzart mit den Wiederholungen darin.
  function capsules(d, cx) {
    const groups = new Map();
    d.sets.forEach(s => {
      const key = `${value(s)}${!!s.warm}`;
      if (!groups.has(key)) groups.set(key, {value: value(s), warm: s.warm, reps: []});
      groups.get(key).reps.push(s.reps);
    });
    const list = [...groups.values()].sort((a, b) => b.value - a.value).map(g => {
      // Ab vier Sätzen zweizeilig; keine Zeile breiter als eine Tagesspalte.
      const per = g.reps.length > 3 ? Math.ceil(g.reps.length / 2) : 3, lines = [[]];
      g.reps.forEach(r => {
        const line = lines.at(-1);
        if (line.length && (line.length === per || [...line, r].join('·').length > 6)) lines.push([r]);
        else line.push(r);
      });
      const texts = lines.map(l => l.join('·'));
      return {...g, texts, width: Math.max(18, Math.max(...texts.map(t => t.length)) * 5.6 + 8), height: texts.length * 11 + 7, y: y(g.value)};
    });
    // Überlappende Kapseln auseinanderschieben, ohne unten hinauszuragen.
    let edge = 0;
    list.forEach(c => { c.y = Math.max(c.y, edge + c.height / 2 + 1); edge = c.y + c.height / 2; });
    edge = bottom + 8;
    list.slice().reverse().forEach(c => { c.y = Math.min(c.y, edge - c.height / 2); edge = c.y - c.height / 2 - 1; });
    list.forEach(c => {
      root.append(svg('rect', {class: 'capsule', x: cx - c.width / 2, y: c.y - c.height / 2, width: c.width, height: c.height,
        rx: 9, fill: c.warm ? '#f5c542' : '#8ab4f8', stroke: '#111418'}));
      c.texts.forEach((t, i) => root.append(text({x: cx, y: c.y - c.height / 2 + 12.5 + i * 11, fill: '#111418',
        'font-size': 10.5, 'font-weight': 700, 'text-anchor': 'middle'}, t)));
    });
  }

  function dots() {
    shown.forEach(d => {
      // In schmalen Spalten reicht ein Punkt je Gewicht und Satzart.
      const points = band >= 20 ? d.sets : [...new Map(d.sets.map(s => [`${value(s)}${!!s.warm}`, s])).values()];
      const gap = band >= 20 ? Math.min(11, (band - 4) / points.length) : 0;
      const radius = band >= 20 ? Math.min(5, Math.max(2.5, gap / 2)) : Math.max(1.8, Math.min(4, band / 2));
      points.forEach((s, k) => root.append(svg('circle', {cx: x(d.n) + (k - (points.length - 1) / 2) * gap, cy: y(value(s)),
        r: radius, fill: s.warm ? '#f5c542' : '#8ab4f8', stroke: '#111418', 'stroke-width': radius > 3 ? 1 : 0})));
    });
  }

  if (!shown.length) root.append(
    svg('rect', {x: (left + right) / 2 - 105, y: (top + bottom) / 2 - 17, width: 210, height: 28, rx: 8, fill: '#1b2027'}),
    text({class: 'empty', x: (left + right) / 2, y: (top + bottom) / 2 + 1, 'text-anchor': 'middle', 'font-size': 12}, 'Kein Training in diesem Zeitraum'));

  // Beschriftung: Wochentage, Montage oder Monatsanfänge, je nach Zeitraum.
  const label = (n, content) => root.append(text({x: x(n), y: bottom + 20, 'text-anchor': 'middle', 'font-size': 10}, content));
  const calendar = Array.from({length}, (_, i) => span.first + i);
  if (length === 7) calendar.forEach(n => label(n, dayText(n, {weekday: 'short'}).replace('.', '')));
  else if (length <= 100) calendar.filter(n => new Date(n * 864e5).getUTCDay() === 1)
    .filter((_, i) => length <= 45 || i % 2 === 0)
    .forEach(n => { if (x(n) < W - 14) label(n, dayText(n, {day: '2-digit', month: '2-digit'})); });
  else {
    const months = calendar.filter(n => new Date(n * 864e5).getUTCDate() === 1);
    const step = Math.ceil(36 / (band * 30.4));
    const years = length > 366;
    months.filter((_, i) => i % step === 0).forEach(n => {
      if (x(n) < W - 14) label(n, dayText(n, years ? {month: '2-digit', year: '2-digit'} : {month: 'short'}));
    });
  }

  const popup = h('div', {className: 'popup', hidden: true});
  const box = h('div', {className: 'chart'});
  box.append(root, popup);
  // Ein Tipp auf die Spalte zeigt Datum und Wiederholungen.
  let open = null;
  root.onclick = e => {
    const at = root.createSVGPoint();
    at.x = e.clientX; at.y = e.clientY;
    const px = at.matrixTransform(root.getScreenCTM().inverse()).x;
    const near = shown.reduce((best, d) => !best || Math.abs(x(d.n) - px) < Math.abs(x(best.n) - px) ? d : best, null);
    const hit = near && Math.abs(x(near.n) - px) <= Math.max(band / 2, 12) ? near : null;
    open = hit && open !== hit ? hit : null;
    popup.hidden = !open;
    if (!open) return;
    popup.replaceChildren(
      h('div', {className: 'muted', textContent: dayText(open.n, {weekday: 'short', day: '2-digit', month: '2-digit', year: 'numeric'})}),
      ...labels(open.sets).map((n, k) => h('div', {className: n === 'A' ? 'warmtext' : '',
        textContent: `${n === 'A' ? 'Aufwärmen' : 'Satz ' + n}: ${open.sets[k].reps} Wdh.`})));
    popup.style.left = popup.style.right = '';
    const share = x(open.n) / W * 100;
    if (share < 50) popup.style.left = share + '%';
    else popup.style.right = 100 - share + '%';
  };
  return box;
}

// Schalter oben rechts am Graphen; ein Tipp auf das „A“ erklärt ihn.
function warmupToggle() {
  const text = 'Aufwärmsätze im Graph mitzählen';
  const box = h('input', {type: 'checkbox', checked: !!data.countWarmups, ariaLabel: text,
    onchange: () => { data.countWarmups = box.checked; save(); render(); }});
  const info = Object.assign(button('A', () => { view.hint = !view.hint; render(); }, 'num warm'),
    {ariaLabel: 'Erklärung: ' + text, ariaExpanded: String(!!view.hint)});
  return h('div', {className: 'toggle'}, info, h('label', {}, box),
    view.hint && h('div', {className: 'popup', textContent: text}));
}

// Wischen über den Graphen blättert: nach rechts früher, nach links später.
function swipeable(el, turn) {
  let from = null;
  el.onpointerdown = e => { from = e.isPrimary ? {x: e.clientX, y: e.clientY} : null; };
  el.onpointercancel = () => { from = null; };
  el.onpointerup = e => {
    if (!from) return;
    const dx = e.clientX - from.x, dy = e.clientY - from.y;
    from = null;
    if (Math.abs(dx) > 50 && Math.abs(dx) > 1.5 * Math.abs(dy)) turn(dx > 0 ? 1 : -1);
  };
  return el;
}

function progressCard(name) {
  const every = sessions(name);
  if (!every.length) return null;
  const head = h('div', {className: 'title'}, h('h2', {textContent: 'Fortschritt'}), warmupToggle());
  const all = counted(every);
  if (!all.length) return h('div', {className: 'card'}, head,
    h('p', {className: 'muted', textContent: 'Bisher nur Aufwärmsätze. Zum Anzeigen das Kästchen neben dem „A“ anhaken.'}));
  const m = metric(all);
  head.firstChild.textContent = m.weighted ? 'Gewicht je Satz' : 'Wiederholungen je Satz';
  const days = view.days ?? 7, page = view.page || 0;
  const firstTrained = all.find(x => x.sets.some(s => num(m.weighted ? s.weight : s.reps))) || all[0];
  const span = timeWindow(days, page, dayNo(firstTrained.date));
  const date = n => dayText(n, {day: '2-digit', month: '2-digit', year: 'numeric'});
  const range = (d, p) => { view.days = d; view.page = p; render(); };
  const arrow = (text, label, target, off) => Object.assign(button(text, () => range(days, target)), {ariaLabel: label, disabled: off});
  const select = h('select', {ariaLabel: 'Zeitraum', onchange: e => range(Number(e.target.value), 0)},
    [7, 30, 91, 365, 0].map(d => h('option', {value: d, textContent: RANGES[d], selected: d === days})));
  const graph = h('div', {className: 'swipe'}, chart(all, span, m));
  return h('div', {className: 'card'},
    head,
    h('div', {textContent: `Bestwert: ${fmt(Math.max(...all.map(m.of)))} ${m.unit}`}),
    h('div', {className: 'row'},
      days !== 0 && arrow('‹', 'Früher', page + 1, false),
      h('div', {className: 'grow'}, select),
      days !== 0 && arrow('›', 'Später', page - 1, page === 0)),
    days !== 0 && h('div', {className: 'muted', textContent: `${date(span.first)} bis ${date(span.last)}`}),
    days !== 0 ? swipeable(graph, step => { if (page + step >= 0) range(days, page + step); }) : graph);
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
    button('‹ Abbrechen', back, 'back'),
    h('h1', {textContent: day(w.date)}),
    copy.map(e => h('div', {className: 'card'},
      h('h2', {textContent: e.name}),
      e.sets.map((s, i) => h('div', {className: 'row'},
        warmButton(s, labels(e.sets)[i], render),
        ['weight', 'reps'].map(key => h('input', {value: s[key], placeholder: key === 'weight' ? 'kg' : 'Wdh.',
          ariaLabel: `${e.name}, Satz ${i + 1}, ${key === 'weight' ? 'Gewicht' : 'Wiederholungen'}`,
          inputMode: key === 'weight' ? 'decimal' : 'numeric', oninput: ev => { s[key] = ev.target.value; }})),
        e.sets.length > 1 && upButton(e.sets, i, render))))),
    h('p', {className: 'muted', textContent: 'Wiederholungen leeren, um einen Satz zu löschen.'}),
    button('Änderungen speichern', () => {
      const next = copy.map(e => ({name: e.name, sets: cleanSets(e.sets)}));
      if (next.some(e => !e.sets)) return alert('Bitte nur gültige Zahlen eingeben.');
      const kept = next.filter(e => e.sets.length);
      if (!kept.length) return alert('Zum Löschen bitte „Training löschen“ verwenden.');
      w.entries = kept; save(); back();
    }, 'main')
  ];
}

function plansView() {
  return [
    h('h1', {textContent: 'Trainingspläne'}),
    data.plans.map(p => button(p.name, () => go({name: 'plan', id: p.id}), 'card plan')),
    addForm('Neuer Plan, z. B. Oberkörper', name => {
      const p = {id: id(), name, exercises: []};
      data.plans.push(p); save(); go({name: 'plan', id: p.id});
    })
  ];
}

// Welches Feld macht den Satz zum Rekord? 'weight', 'reps' oder keines. Verglichen
// wird mit allen gespeicherten und den früheren Sätzen von heute, ohne Aufwärmsätze.
function records(history, sets) {
  const read = s => {
    const weight = s.weight.trim().replace(',', '.'), reps = s.reps.trim();
    const valid = /^[1-9]\d*$/.test(reps) && (!weight || /^\d+(\.\d+)?$/.test(weight));
    return !s.warm && valid ? {weight: Number(weight), reps: Number(reps)} : null;
  };
  const done = history.map(read).filter(Boolean);
  const first = !done.length;
  return sets.map(s => {
    const now = read(s);
    if (!now || first) return null;
    // Ohne Gewicht bei einer Gewichtsübung fehlt vermutlich nur die Eingabe.
    const missing = !now.weight && done.some(x => x.weight);
    const heavier = done.filter(x => x.weight >= now.weight);
    const kind = missing ? null : !heavier.length || now.weight > Math.max(...done.map(x => x.weight)) ? 'weight'
      : now.reps > Math.max(...heavier.map(x => x.reps)) ? 'reps' : null;
    done.push(now);
    return kind;
  });
}

function exerciseCard(plan, ex) {
  const draft = data.drafts[plan.id] ||= {};
  const last = lastSets(ex.name);
  const sets = draft[ex.id] ||= last ? last.sets.map(s => ({weight: '', reps: '', ...(s.warm && {warm: true})})) : [{weight: '', reps: ''}];
  const names = labels(sets), redraw = () => { save(); render(); };
  const history = sessions(ex.name).flatMap(x => x.sets), rows = [];
  // Markiert Rekorde schon beim Tippen, ohne die Felder neu aufzubauen.
  const mark = () => records(history, sets).forEach((kind, i) => {
    rows[i].classList.toggle('pr', !!kind);
    for (const key of ['weight', 'reps']) rows[i].querySelector(`[data-key=${key}]`).classList.toggle('hit', kind === key);
  });
  const field = (i, key, placeholder, mode) => {
    const el = h('input', {
      value: sets[i][key], placeholder, inputMode: mode,
      ariaLabel: `${ex.name}, Satz ${i + 1}, ${key === 'weight' ? 'Gewicht' : 'Wiederholungen'}`,
      oninput: e => { sets[i][key] = e.target.value; save(); mark(); }
    });
    el.dataset.key = key;
    return el;
  };
  const picking = view.pick === ex.id && sets.length > 1;
  const remove = i => { sets.splice(i, 1); view.pick = null; redraw(); };
  const card = h('div', {className: 'card'},
    h('div', {className: 'title'}, h('h2', {textContent: ex.name}),
      iconButton('pen', 'Übung umbenennen', () => {
        const name = ask('Neuer Name der Übung', ex.name);
        if (!name || name === ex.name) return;
        if (plan.exercises.some(x => x !== ex && same(x.name, name))) return alert('Diese Übung ist schon im Plan.');
        if (!same(name, ex.name) && sessions(name).length && !confirm(`Für „${name}“ gibt es schon eine Historie. Zusammenlegen?`)) return;
        rename(ex.name, name); save(); render();
      })),
    picking && h('div', {className: 'deltext', textContent: 'Welchen Satz löschen? Antippen.'}),
    h('div', {className: 'muted', textContent: last ? `Zuletzt am ${day(last.date)}` : 'Noch kein Eintrag'}),
    sets.map((s, i) => rows[i] = h('div', picking ? {className: 'row pick', role: 'button', tabIndex: 0,
      ariaLabel: `Satz ${names[i]} löschen`, onclick: () => remove(i)} : {className: 'row'},
      // Bei einem Rekord zeigt der Knopf statt der Nummer den Stern.
      (b => { b.append(icon('star')); return b; })(warmButton(s, names[i], redraw)),
      last && h('span', {className: 'last', textContent: lastValue(matching(last.sets, sets, i))}),
      field(i, 'weight', 'kg', 'decimal'),
      field(i, 'reps', 'Wdh.', 'numeric'),
      sets.length > 1 && upButton(sets, i, redraw))),
    h('div', {className: 'row'},
      last && button('Wie letztes Mal', () => {
        // Noch nichts eingetragen: letztes Training samt Reihenfolge übernehmen.
        if (sets.every(s => !s.weight && !s.reps)) sets.splice(0, sets.length, ...last.sets.map(s => ({...s})));
        else sets.forEach((s, i) => {
          const before = matching(last.sets, sets, i);
          if (before && !s.weight && !s.reps) sets[i] = {...before};
        });
        save(); render();
      }),
      button('Pause', () => rest(data.restSeconds || 90))),
    h('div', {className: 'row tools'},
      !picking && button('+ Satz', () => { const p = sets.at(-1); sets.push({weight: p ? p.weight : '', reps: ''}); save(); render(); }),
      sets.length > 1 && button(picking ? 'Abbrechen' : 'Satz löschen', () => { view.pick = picking ? null : ex.id; render(); }),
      h('div', {className: 'grow'}),
      plan.exercises.indexOf(ex) > 0 && iconButton('up', 'Übung nach oben', () => {
        const i = plan.exercises.indexOf(ex);
        plan.exercises.splice(i - 1, 2, ex, plan.exercises[i - 1]); save(); render();
      }),
      h('div', {className: 'grow'}),
      iconButton('bucket', 'Übung entfernen', () => {
        if (!confirm(`„${ex.name}“ aus dem Plan entfernen? Die Historie bleibt.`)) return;
        plan.exercises = plan.exercises.filter(x => x.id !== ex.id);
        delete draft[ex.id]; save(); render();
      }, 'del')));
  mark();
  return card;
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
    const before = counted(sessions(e.name)), [now] = counted([e]);
    if (!before.length || !now) return false;
    const m = metric([...before, now]);
    return m.of(now) > Math.max(...before.map(m.of));
  }).map(e => e.name);
  data.workouts.push({id: id(), date: Date.now(), plan: plan.name, entries});
  rest(0);
  delete data.drafts[plan.id];
  save(); go({name: 'history', records});
}

// Kompakte Liste nur mit den Namen, um die Übungen zu verschieben.
function reorderView(plan) {
  const move = (i, to) => {
    const list = plan.exercises;
    [list[i], list[to]] = [list[to], list[i]];
    save(); render();
  };
  const done = () => { view.reorder = false; render(); scrollTo(0, 0); };
  return [
    h('h1', {textContent: 'Reihenfolge'}),
    h('div', {className: 'card'}, plan.exercises.map((ex, i) => h('div', {className: 'row'},
      h('div', {className: 'grow', textContent: ex.name}),
      Object.assign(iconButton('up', `${ex.name} nach oben`, () => move(i, i - 1)), {disabled: i === 0}),
      Object.assign(iconButton('down', `${ex.name} nach unten`, () => move(i, i + 1)), {disabled: i === plan.exercises.length - 1})))),
    button('Fertig', done, 'main')
  ];
}

function planView() {
  const plan = data.plans.find(p => p.id === view.id);
  if (view.reorder) return reorderView(plan);
  return [
    button('‹ Zurück', back, 'back'),
    h('div', {className: 'title'}, h('h1', {textContent: plan.name}),
      iconButton('pen', 'Plan umbenennen', () => {
        const name = ask('Neuer Name des Plans', plan.name);
        if (name) { plan.name = name; save(); render(); }
      })),
    h('div', {className: 'row'}, button(`Pausenlänge: ${data.restSeconds || 90} s`, () => {
      const v = Number(ask('Pause in Sekunden', data.restSeconds || 90));
      if (v > 0 && v <= 900) { data.restSeconds = Math.round(v); save(); render(); }
    })),
    plan.exercises.length > 1 && button('Reihenfolge ändern', () => { view.reorder = true; view.pick = null; render(); scrollTo(0, 0); }),
    plan.exercises.map(ex => exerciseCard(plan, ex)),
    addForm('Neue Übung hinzufügen', name => {
      if (plan.exercises.some(x => same(x.name, name))) return alert('Diese Übung ist schon im Plan.');
      plan.exercises.push({id: id(), name}); save(); render();
    }),
    plan.exercises.length > 0 && button('Training speichern', () => finish(plan), 'main'),
    button('Plan löschen', () => {
      if (!confirm(`Plan „${plan.name}“ löschen? Die Historie bleibt.`)) return;
      data.plans = data.plans.filter(p => p !== plan);
      delete data.drafts[plan.id]; save(); back();
    }, 'link del')
  ];
}

// In der Gesamtliste zugeklappt, in der Übungsansicht immer offen.
function workoutCard(w, filter, ...content) {
  const head = [h('h2', {textContent: day(w.date)}), h('div', {className: 'muted', textContent: w.plan})];
  if (filter) return h('div', {className: 'card'}, head, content);
  const open = view.open ||= new Set();
  return h('details', {className: 'card', open: open.has(w.id),
    ontoggle: e => { e.target.open ? open.add(w.id) : open.delete(w.id); }},
    h('summary', {}, head), content);
}

function historyView() {
  const filter = view.exercise;
  const list = data.workouts.slice().reverse()
    .map(w => ({...w, shown: filter ? w.entries.filter(e => same(e.name, filter)) : w.entries}))
    .filter(w => w.shown.length);
  return [
    filter && button('‹ Alle Trainings', back, 'back'),
    h('h1', {textContent: filter || 'Historie'}),
    view.records?.length > 0 && h('div', {className: 'card', textContent: `🏆 Neuer Bestwert: ${view.records.join(', ')}`}),
    filter && progressCard(filter),
    !filter && list.length > 0 && h('div', {className: 'card'},
      h('h2', {textContent: 'Fortschritt je Übung'}),
      h('div', {className: 'row wrap'}, exerciseNames().map(n => button(n, () => go({name: 'history', exercise: n}))))),
    !list.length && h('p', {className: 'muted', textContent: 'Noch keine Trainings gespeichert.'}),
    list.map(w => workoutCard(w, filter,
      w.shown.map(e => h('div', {},
        button(e.name, () => go({name: 'history', exercise: e.name}), 'link'),
        setList(e.sets))),
      !filter && h('div', {className: 'row'},
        iconButton('pen', 'Training bearbeiten', () => go({name: 'edit', id: w.id})),
        h('div', {className: 'grow'}),
        button('Training löschen', () => {
          if (!confirm('Dieses Training wirklich löschen?')) return;
          data.workouts = data.workouts.filter(x => x.id !== w.id); save(); render();
        }, 'link del')))),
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
