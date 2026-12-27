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
  catch { notify('Speichern fehlgeschlagen. Bitte Backup erstellen.'); }
}
const id = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const same = (a, b) => a.trim().toLowerCase() === b.trim().toLowerCase();
const day = t => new Date(t).toLocaleDateString('de-DE', {weekday: 'short', day: '2-digit', month: '2-digit', year: 'numeric'});

// Was eine Übung erfasst, hängt am Namen (wie die Historie). Ohne Eintrag: kg und Wdh.
const DEFAULT_TYPE = {weight: 'weight', reps: true, dist: false, time: false, faster: false};
const typeKey = name => name.trim().toLowerCase();
const typeOf = name => ({...DEFAULT_TYPE, ...data.types?.[typeKey(name)]});
function setType(name, type) {
  const types = data.types ||= {};
  if (Object.keys(DEFAULT_TYPE).every(k => type[k] === DEFAULT_TYPE[k])) delete types[typeKey(name)];
  else types[typeKey(name)] = type;
}
const FIELDS = ['weight', 'reps', 'dist', 'time'];
const FIELD_NAMES = {weight: 'Gewicht', reps: 'Wiederholungen', dist: 'Distanz', time: 'Zeit'};
const filled = s => FIELDS.some(k => s[k]);
// Die Felder, die die Übung erfasst, dazu alles, was im Satz schon steht.
const fieldsOf = (type, sets = []) => FIELDS.filter(k => type[k] || sets.some(s => s[k]));
const placeholder = (type, key) => key === 'weight' ? (type.weight === 'extra' ? '+ kg' : type.weight === 'assist' ? '− kg' : 'kg')
  : {reps: 'Wdh.', dist: 'km', time: 'min:s'}[key];
const inputMode = key => key === 'weight' || key === 'dist' ? 'decimal' : 'numeric';

// Zeit darf ohne Doppelpunkt getippt werden: 45 = 0:45, 130 = 1:30.
function seconds(v) {
  const s = String(v ?? '').trim();
  const parts = s.match(/^(\d+)[:.,](\d{1,2})$/);
  if (parts) return Number(parts[1]) * 60 + Number(parts[2]);
  return /^\d+$/.test(s) ? Math.floor(s / 100) * 60 + Number(s) % 100 : s ? NaN : 0;
}
const clock = n => `${Math.floor(Math.round(n) / 60)}:${String(Math.round(n) % 60).padStart(2, '0')}`;

const sign = type => type.weight === 'extra' ? '+' : type.weight === 'assist' ? '−' : '';
function setText(s, type) {
  const load = s.weight ? `${sign(type)}${s.weight} kg` : '';
  const plain = type.weight === 'weight' && !s.dist && !s.time && !type.dist && !type.time;
  if (s.reps && !s.dist && !s.time) return load ? `${load} × ${s.reps}` : plain ? `Körpergewicht × ${s.reps}` : `${s.reps} Wdh.`;
  return [load, s.reps && `${s.reps} Wdh.`, s.dist && `${s.dist} km`, s.time && `${s.time} min`].filter(Boolean).join(' · ');
}
function lastValue(s, type) {
  if (!s) return '–';
  const load = s.weight ? sign(type) + s.weight : '';
  if (s.reps && !s.dist && !s.time) return load ? `${load}×${s.reps}` : `${s.reps} Wdh.`;
  return [load, s.reps, s.dist && `${s.dist}km`, s.time].filter(Boolean).join(' · ') || '–';
}

// Ein Satz pro Zeile.
// Aufwärmsätze heißen „A“, die übrigen Sätze zählen ab 1.
const labels = sets => { let n = 0; return sets.map(s => s.warm ? 'A' : String(++n)); };
const setList = (sets, type) => {
  const names = labels(sets);
  return sets.map((s, i) => h('div', {className: s.warm ? 'warmtext' : ''}, `${names[i]}. ${setText(s, type)}`));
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
const depth = v => v.name === 'plans' ? 0 : v.name === 'edit' ? (v.exercise ? 3 : 2) : v.exercise ? 2 : 1;
const stack = [view];
let pending = null;
async function go(next) {
  while (layers.length) await closeLayer();
  const from = depth(view), to = depth(next);
  if (to < from) { pending = next; history.go(to - from); return; }
  stack[to] = next;
  history[to > from ? 'pushState' : 'replaceState']({depth: to}, '');
  show(next);
}
const back = () => history.back();
addEventListener('popstate', e => {
  // Zuerst schließt die Zurück-Geste, was gerade über der Seite liegt.
  const layer = layers.pop();
  if (layer) { layer.close(); layer.done?.(); return; }
  const level = e.state?.depth || 0;
  let next = pending || stack[level] || {name: 'plans'};
  pending = null;
  // Gelöschte Pläne oder Trainings nicht wieder öffnen.
  if (next.name === 'plan' && !data.plans.some(p => p.id === next.id)) next = {name: 'plans'};
  if (next.name === 'edit' && !data.workouts.some(w => w.id === next.id)) next = {name: 'history'};
  stack[level] = next;
  show(next);
});

// Eine Ebene ist etwas, das sich mit „Zurück“ schließt, ohne die Seite zu verlassen.
const layers = [];
function openLayer(close) {
  history.pushState({depth: depth(view), layer: layers.length + 1}, '');
  layers.push({close});
}
function closeLayer() {
  const layer = layers.at(-1);
  if (!layer) return Promise.resolve();
  // Ein doppelter Tipp darf nicht zweimal zurückgehen.
  return layer.closing ||= new Promise(done => { layer.done = done; history.back(); });
}

// Eigenes Fenster statt der Browser-Fenster. Ein Tipp daneben oder „Zurück“ bricht ab.
function dialog({title, text, input, extra, buttons = [], danger}) {
  return new Promise(resolve => {
    let result = null;
    const finish = value => { result = value; closeLayer(); };
    const field = input && h('input', {value: input.value ?? '', maxLength: 60, inputMode: input.mode || 'text', ariaLabel: title});
    const box = h('form', {className: `dialog${danger ? ' danger' : ''}`, role: 'dialog', ariaModal: 'true',
      onsubmit: e => { e.preventDefault(); if (field) finish(field.value.trim().slice(0, 60)); }},
      title && h('h2', {textContent: title}),
      [text].flat().filter(Boolean).map(t => typeof t === 'string' ? h('p', {textContent: t}) : t),
      field,
      extra,
      h('div', {className: 'actions'},
        buttons.map(b => button(b.label, () => b.keep ? b.run() : finish(b.value), b.className || '')),
        field && h('button', {className: 'main', textContent: 'Speichern'}),
        field && button('Abbrechen', () => finish(null))));
    const overlay = h('div', {className: 'overlay', onclick: e => { if (e.target === overlay) finish(null); }}, box);
    openLayer(() => { overlay.remove(); resolve(result); });
    document.body.append(overlay);
    // Mit Auswahl darunter nicht sofort die Tastatur öffnen.
    if (!extra) { field?.focus(); field?.select(); }
  });
}
const notify = text => dialog({text, buttons: [{label: 'OK', value: true, className: 'main'}]});
// Ruhiges Fenster; „del“ färbt nur die Schrift des Knopfs rot.
const confirmBox = (title, ok, del, text, danger) => dialog({title, text, danger,
  buttons: [{label: ok, value: true, className: del ? 'red' : 'main'}, {label: 'Abbrechen', value: false}]});

// Kleines Kästchen direkt an der angetippten Stelle (mit „over“ genau darauf). Jeder Tipp, Scrollen oder „Zurück“ schließt es.
function bubble(anchor, content, over, kind) {
  const box = h('div', {className: `bubble${kind ? ' ' + kind : ''}`, role: kind ? 'menu' : 'status'}, content);
  const overlay = h('div', {className: 'overlay clear', onclick: () => closeLayer()}, box);
  const scrolled = () => closeLayer();
  openLayer(() => { removeEventListener('scroll', scrolled); overlay.remove(); });
  document.body.append(overlay);
  const r = anchor.getBoundingClientRect(), w = box.offsetWidth, high = box.offsetHeight;
  const below = r.bottom + 4, limit = document.querySelector('nav').getBoundingClientRect().top;
  box.style.left = `${Math.max(12, Math.min(r.left + r.width / 2 - w / 2, innerWidth - w - 12))}px`;
  box.style.top = `${over ? r.top + (r.height - high) / 2 : below + high <= limit ? below : r.top - high - 4}px`;
  addEventListener('scroll', scrolled);
}
// Für alles, was Trainingsdaten endgültig entfernt.
const confirmWipe = (title, text) => dialog({title, danger: true,
  text: [text, 'Das lässt sich nicht rückgängig machen.'],
  buttons: [{label: 'Erst Backup speichern', keep: true, run: saveBackup},
    {label: 'Endgültig löschen', value: true, className: 'red'}, {label: 'Abbrechen', value: false, className: 'apart'}]});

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
// Gewicht allein zählt nur, wenn die Übung sonst nichts erfasst.
function cleanSets(sets, type) {
  const out = [];
  for (const s of sets) {
    const [weight, reps, dist, time] = FIELDS.map(k => String(s[k] ?? '').trim().replace(k === 'time' ? '' : ',', k === 'time' ? '' : '.'));
    if (!reps && !dist && !time && (type.reps || type.dist || type.time || !weight)) continue;
    const decimal = v => !v || /^\d+(\.\d+)?$/.test(v);
    if ((reps && !/^[1-9]\d*$/.test(reps)) || !decimal(weight) || !decimal(dist) || (time && !(seconds(time) > 0))) return null;
    const load = Number(weight) ? fmt(Number(weight)) : weight && type.weight === 'assist' ? '0' : '';
    out.push({weight: load, reps, ...(Number(dist) && {dist: fmt(Number(dist))}), ...(time && {time: clock(seconds(time))}), ...(s.warm && {warm: true})});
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

// Welcher Wert bestimmt die Höhe im Graphen und den Bestwert?
function metric(all, type) {
  const any = key => all.some(x => x.sets.some(s => key === 'weight' ? num(s.weight) : s[key]));
  const key = type.weight === 'assist' && all.some(x => x.sets.some(s => s.weight)) ? 'assist'
    : type.weight === 'weight' && any('weight') ? 'weight'
    : type.dist && any('dist') ? 'dist' : type.time && any('time') ? 'time'
    : any('reps') ? 'reps' : any('dist') ? 'dist' : any('time') ? 'time' : 'reps';
  const value = s => key === 'assist' ? -num(s.weight) : key === 'time' ? seconds(s.time) || 0 : num(s[key]);
  const has = s => key === 'assist' || key === 'weight' ? !!num(s.weight) || (key === 'assist' && s.weight === '0') : !!value(s);
  // Bei „schneller ist besser“ zählt die kleinste Zeit.
  const lower = key === 'time' && type.faster;
  const pick = list => lower ? Math.min(...list) : Math.max(...list);
  const format = key === 'time' ? clock : n => fmt(n).replace('-', '−');
  // Was zusätzlich am Punkt bzw. in der Kapsel steht.
  const inner = key === 'weight' || key === 'assist' ? s => s.reps || s.time || s.dist || ''
    : key === 'dist' ? (type.time ? s => s.time || '' : null)
    : type.weight === 'extra' ? s => s.weight ? '+' + s.weight : '' : null;
  return {key, value, has, lower, pick, format, inner,
    unit: {weight: 'kg', assist: 'kg', reps: 'Wdh.', time: 'min', dist: 'km'}[key],
    title: {weight: 'Gewicht', assist: 'Unterstützung', reps: 'Wiederholungen', time: 'Zeit', dist: 'Distanz'}[key],
    of: x => pick(x.sets.filter(has).map(value))};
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
function chart(all, span, m, prDays, type) {
  const value = m.value;
  // Mehrere Trainings an einem Tag teilen sich eine Spalte. Sätze ohne Gewicht
  // würden in einer kg-Kurve als 0 kg erscheinen und fehlen deshalb.
  const byDay = new Map();
  all.forEach(x => {
    const sets = x.sets.filter(m.has);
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
    : [...new Set([0, 1, 2, 3, 4].map(i => Math.round((min + i * (max - min) / 4) * 10) / 10))];
  min -= pad; max += pad;

  const length = span.last - span.first + 1;
  const stars = length === 7 || length === 30 ? shown.filter(d => prDays.has(d.n)) : [];
  // Mit Sternen rückt die Kurve etwas tiefer, damit nichts verdeckt wird.
  const W = 340, H = 340, left = 40, right = 336, top = stars.length ? 40 : 22, bottom = 310;
  const band = (right - left) / length;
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
    text({x: left - 5, y: y(t) + 4, 'text-anchor': 'end'}, m.format(t))));

  const line = svg('polyline', {points: path.map(d => `${x(d.n)},${y(d.mean)}`).join(' '), fill: 'none', stroke: '#3b82f6', 'stroke-width': 2.5});
  // Ein eigenes <svg> schneidet die Linie an den Rändern der Zeichenfläche ab.
  root.append(svg('svg', {x: left, y: 0, width: right - left, height: H, viewBox: `${left} 0 ${right - left} ${H}`}, line));

  if (length === 7 && m.inner) shown.forEach(d => capsules(d, x(d.n)));
  else dots();
  const size = length === 7 ? 19 : Math.min(12, band * 1.15);
  stars.forEach(d => root.append(svg('path', {class: 'prstar', d: ICONS.star, fill: 'none', stroke: '#4ade80',
    'stroke-width': length === 7 ? 1.8 : 2.4, 'stroke-linejoin': 'round',
    transform: `translate(${x(d.n) - size / 2} 16) scale(${size / 24})`})));

  // Eine Kapsel je Gewicht und Satzart mit den Wiederholungen darin.
  function capsules(d, cx) {
    const groups = new Map();
    d.sets.forEach(s => {
      const key = `${value(s)}${!!s.warm}`;
      if (!groups.has(key)) groups.set(key, {value: value(s), warm: s.warm, reps: []});
      groups.get(key).reps.push(m.inner(s));
    });
    const list = [...groups.values()].sort((a, b) => b.value - a.value).map(g => {
      // Ab vier Sätzen zweizeilig; keine Zeile breiter als eine Tagesspalte.
      const per = g.reps.length > 3 ? Math.ceil(g.reps.length / 2) : 3, lines = [[]];
      g.reps.forEach(r => {
        const line = lines.at(-1);
        if (line.length && (line.length === per || [...line, r].join('·').length > 7)) lines.push([r]);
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
        textContent: `${n === 'A' ? 'Aufwärmen' : 'Satz ' + n}: ${type.weight === 'weight' && !type.time && !type.dist ? open.sets[k].reps + ' Wdh.' : setText(open.sets[k], type)}`})));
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
  const type = typeOf(name), m = metric(all, type);
  head.firstChild.textContent = `${m.title} je Satz`;
  const days = view.days ?? 7, page = view.page || 0;
  const firstTrained = all.find(x => x.sets.some(m.has)) || all[0];
  const span = timeWindow(days, page, dayNo(firstTrained.date));
  const date = n => dayText(n, {day: '2-digit', month: '2-digit', year: 'numeric'});
  const range = (d, p) => { view.days = d; view.page = p; render(); };
  const arrow = (text, label, target, off) => Object.assign(button(text, () => range(days, target)), {ariaLabel: label, disabled: off});
  const choose = button(`${RANGES[days]} ▾`, () => bubble(choose, [7, 30, 91, 365, 0].map(d =>
    Object.assign(button(RANGES[d], () => closeLayer().then(() => range(d, 0)), d === days ? 'on' : ''), {role: 'menuitemradio', ariaChecked: String(d === days)})), false, 'range'));
  choose.ariaLabel = `Zeitraum: ${RANGES[days]}`;
  const prDays = new Set(allRecords().filter(r => same(r.name, name)).map(r => dayNo(r.date)));
  const graph = h('div', {className: 'swipe'}, chart(all, span, m, prDays, type));
  return h('div', {className: 'card'},
    head,
    all.some(x => x.sets.some(m.has)) && h('div', {textContent: `Bestwert: ${m.format(m.pick(all.filter(x => x.sets.some(m.has)).map(m.of)))} ${m.unit}`}),
    h('div', {className: 'row'},
      days !== 0 && arrow('‹', 'Früher', page + 1, false),
      h('div', {className: 'grow'}, choose),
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
  if (typeKey(oldName) !== typeKey(newName)) delete data.types?.[typeKey(oldName)];
  data.workouts.forEach(w => w.entries.forEach(e => { if (same(e.name, oldName)) e.name = newName; }));
  data.plans.forEach(p => p.exercises.forEach(x => { if (same(x.name, oldName)) x.name = newName; }));
}
const ask = (title, value, mode) => dialog({title, input: {value, mode}});

const CHIPS = [['weight', 'Gewicht'], ['extra', 'Zusatzgewicht'], ['assist', 'Unterstützung'], ['reps', 'Wiederholungen'], ['dist', 'Distanz'], ['time', 'Zeit']];
// Antippbare Eigenschaften; von den drei Gewichtsarten geht nur eine.
function typePicker(start) {
  const type = {...start}, el = h('div', {className: 'picker'});
  let fasterChosen = start.time, touched = false;
  const chip = (label, on, click, off) => {
    const b = button(label, () => { touched = true; click(); draw(); }, on ? 'chip on' : 'chip');
    b.ariaPressed = String(!!on);
    b.disabled = !!off;
    // Die Tastatur bleibt beim Antippen offen.
    b.onpointerdown = e => e.preventDefault();
    return b;
  };
  const draw = () => {
    if (!fasterChosen) type.faster = type.time && type.dist;
    el.replaceChildren(
      h('div', {className: 'muted', textContent: 'Was willst du erfassen?'}),
      h('div', {className: 'chips'}, CHIPS.map(([key, label]) => ['weight', 'extra', 'assist'].includes(key)
        ? chip(label, type.weight === key, () => { type.weight = type.weight === key ? null : key; }, type.weight && type.weight !== key)
        : chip(label, type[key], () => { type[key] = !type[key]; }))),
      ...(type.time ? [h('div', {className: 'muted', textContent: 'Rekord bei der Zeit:'}),
        h('div', {className: 'chips'}, [[false, 'länger'], [true, 'schneller']].map(([v, label]) =>
          chip(label, type.faster === v, () => { type.faster = v; fasterChosen = true; })))] : []));
  };
  draw();
  return {el, type: () => ({...type, faster: !!(type.time && type.faster)}), touched: () => touched,
    set: next => { Object.assign(type, next); fasterChosen = next.time; draw(); },
    valid: () => !!(type.weight || type.reps || type.dist || type.time)};
}
const NEEDS_ONE = 'Wähle mindestens eine Eigenschaft aus.';

// Feld für eine neue Übung; die Eigenschaften erscheinen beim Antippen.
function exerciseForm(plan) {
  const picker = typePicker(DEFAULT_TYPE);
  const form = addForm('Neue Übung hinzufügen', name => {
    if (plan.exercises.some(x => same(x.name, name))) return notify('Diese Übung ist schon im Plan.');
    if (!picker.valid()) return notify(NEEDS_ONE);
    setType(name, picker.type());
    plan.exercises.push({id: id(), name}); save(); render();
  });
  const input = form.querySelector('input');
  picker.el.hidden = true;
  input.onfocus = () => { picker.el.hidden = false; };
  // Bekannte Übung: ihre bisherigen Eigenschaften übernehmen.
  input.oninput = () => { if (!picker.touched()) picker.set(typeOf(input.value)); };
  return h('div', {className: 'newex'}, form, picker.el);
}
// Ein Tipp woanders klappt die Auswahl wieder zu, solange noch kein Name dasteht.
document.addEventListener('click', e => {
  const box = document.querySelector('.newex');
  if (box && !e.composedPath().includes(box) && !box.querySelector('input').value) box.querySelector('.picker').hidden = true;
});

function editView() {
  const w = data.workouts.find(x => x.id === view.id);
  const only = view.exercise;
  const mine = e => !only || same(e.name, only);
  const copy = view.copy ||= structuredClone(w.entries.filter(mine));
  return [
    button('‹ Abbrechen', back, 'back'),
    h('h1', {textContent: only || day(w.date)}),
    only && h('p', {className: 'muted', textContent: day(w.date)}),
    copy.map(e => h('div', {className: 'card'},
      !only && h('h2', {textContent: e.name}),
      e.sets.map((s, i) => h('div', {className: 'row'},
        warmButton(s, labels(e.sets)[i], render),
        h('div', {className: 'fields'}, fieldsOf(typeOf(e.name), e.sets).map(key => h('input', {value: s[key] ?? '', placeholder: placeholder(typeOf(e.name), key),
          ariaLabel: `${e.name}, Satz ${i + 1}, ${FIELD_NAMES[key]}`,
          inputMode: inputMode(key), oninput: ev => { s[key] = ev.target.value; }}))),
        e.sets.length > 1 && upButton(e.sets, i, render))))),
    h('p', {className: 'muted', textContent: 'Werte eines Satzes leeren, um ihn zu löschen.'}),
    button('Änderungen speichern', () => {
      const next = copy.map(e => ({name: e.name, sets: cleanSets(e.sets, typeOf(e.name))}));
      if (next.some(e => !e.sets)) return notify('Bitte nur gültige Zahlen eingeben.');
      // Die übrigen Übungen des Trainings bleiben, wie und wo sie sind.
      let i = 0;
      const kept = w.entries.map(e => mine(e) ? next[i++] : e).filter(e => e.sets.length);
      if (!kept.length) return notify('Zum Löschen bitte das Training in der Historie löschen.');
      w.entries = kept; save(); back();
    }, 'main')
  ];
}

// Alle Rekorde in zeitlicher Folge, gemessen wie beim Eintragen.
function allRecords() {
  const seen = new Map(), found = [];
  data.workouts.forEach(w => w.entries.forEach(e => {
    const key = e.name.trim().toLowerCase(), history = seen.get(key) || [];
    const type = typeOf(e.name), kinds = records(history, e.sets, type);
    for (const kind of FIELDS) {
      const hits = e.sets.filter((_, i) => kinds[i] === kind);
      if (!hits.length) continue;
      const values = hits.map(s => kind === 'time' ? seconds(s.time) : num(s[kind]));
      // Bei Unterstützung und „schneller“ ist der kleinere Wert der bessere.
      const best = (kind === 'weight' && type.weight === 'assist') || (kind === 'time' && type.faster) ? Math.min(...values) : Math.max(...values);
      const text = kind === 'weight' ? `${sign(type)}${fmt(best)} kg` : kind === 'reps' ? `${best} Wdh.`
        : kind === 'dist' ? `${fmt(best)} km` : `${clock(best)} min`;
      found.push({key, name: e.name, date: w.date, text});
    }
    seen.set(key, [...history, ...e.sets]);
  }));
  return found;
}

const plural = (n, one, many) => `${n} ${n === 1 ? one : many}`;

function weekCard(found) {
  const today = dayNo(Date.now()), monday = today - (new Date().getDay() + 6) % 7;
  const inWeek = data.workouts.filter(w => dayNo(w.date) >= monday && dayNo(w.date) < monday + 7);
  return h('div', {className: 'card'},
    h('div', {className: 'title'}, h('h2', {textContent: 'Diese Woche'}),
      h('span', {className: 'muted', textContent: plural(inWeek.length, 'Training', 'Trainings')})),
    h('div', {className: 'week'}, Array.from({length: 7}, (_, i) => {
      const n = monday + i, name = dayText(n, {weekday: 'short'}).replace('.', '');
      const prs = found.filter(r => dayNo(r.date) === n);
      const trained = inWeek.some(w => dayNo(w.date) === n);
      let mark = h('div', {className: `dot${trained ? ' on' : ''}`});
      if (prs.length) {
        mark = button('', e => bubble(e.currentTarget, prs.map(recordLine)), 'dot star');
        mark.ariaLabel = `Rekorde am ${dayText(n, {weekday: 'long'})} ansehen`;
        mark.append(icon('star'));
      }
      return h('div', {className: `weekday${n === today ? ' today' : ''}`}, h('div', {textContent: name}), mark);
    })));
}

const recordLine = r => h('div', {className: 'record'}, icon('star'),
  h('span', {className: 'grow', textContent: r.name}), h('b', {textContent: r.text}));

// Höchstens fünf, neueste oben, jede Übung nur einmal.
function recordCard(found) {
  const latest = new Map();
  // Rückwärts, damit je Übung der neueste zählt; „kg“ steht vor „Wdh.“ desselben Tages.
  [...found].sort((a, b) => b.date - a.date).forEach(r => { if (!latest.has(r.key)) latest.set(r.key, r); });
  if (!latest.size) return null;
  return h('div', {className: 'card'}, h('h2', {textContent: 'Letzte Rekorde'}),
    [...latest.values()].slice(0, 5).map(r => {
      const line = recordLine(r);
      const el = button('', () => bubble(el, day(r.date), true), 'plain');
      el.append(line);
      return el;
    }));
}

function planButton(p) {
  const last = data.workouts.filter(w => w.planId ? w.planId === p.id : w.plan === p.name).at(-1);
  const ago = last && dayNo(Date.now()) - dayNo(last.date);
  const when = !last ? 'noch nicht trainiert' : ago <= 0 ? 'zuletzt heute' : ago === 1 ? 'zuletzt gestern' : `zuletzt vor ${ago} Tagen`;
  // Schon etwas eingetragen, aber noch nicht gespeichert: hervorheben.
  const running = p.exercises.some(x => data.drafts[p.id]?.[x.id]?.some(filled));
  const el = button('', () => go({name: 'plan', id: p.id}), `card plan${running ? ' running' : ''}`);
  el.append(h('div', {textContent: p.name}),
    h('div', {className: 'muted', textContent: `${plural(p.exercises.length, 'Übung', 'Übungen')} · ${when}`}));
  return el;
}

// Wöchentliche Erinnerung, nur wenn es etwas zu sichern gibt.
function backupHint() {
  const today = dayNo(Date.now()), age = data.lastBackup && today - dayNo(data.lastBackup);
  if (!data.workouts.length || data.backupHidden === today || (data.lastBackup && age < 7)) return null;
  return h('div', {className: 'card hint'},
    h('span', {className: 'grow muted', textContent: data.lastBackup ? `Letztes Backup vor ${age} Tagen` : 'Noch kein Backup gespeichert'}),
    button('Sichern', saveBackup, 'save'),
    Object.assign(button('✕', () => { data.backupHidden = today; save(); render(); }, 'close'), {ariaLabel: 'Hinweis bis morgen ausblenden'}));
}

function plansView() {
  const found = allRecords();
  return [
    backupHint(),
    weekCard(found),
    h('h1', {textContent: 'Trainingspläne'}),
    data.plans.map(planButton),
    addForm('Neuer Plan, z. B. Oberkörper', name => {
      const p = {id: id(), name, exercises: []};
      data.plans.push(p); save(); go({name: 'plan', id: p.id});
    }),
    recordCard(found)
  ];
}

// Welches Feld macht den Satz zum Rekord? Verglichen wird mit allen gespeicherten
// und den früheren Sätzen von heute, ohne Aufwärmsätze. Je Übung gibt es einen
// Hauptwert (z. B. Gewicht) und einen zweiten (z. B. Wiederholungen bei mindestens so viel).
function records(history, sets, type) {
  const main = type.dist && type.time ? 'dist' : type.weight ? 'weight' : type.reps && type.time ? 'reps' : 'weight';
  const second = main === 'dist' ? 'time' : main === 'reps' ? 'time' : type.time && !type.dist ? 'time' : type.dist ? 'dist' : 'reps';
  const score = (s, key) => {
    const raw = String(s[key] ?? '').trim();
    if (key === 'time') { const t = seconds(raw); return t > 0 ? (type.faster ? -t : t) : null; }
    const v = raw.replace(',', '.');
    if (key === 'reps') return /^[1-9]\d*$/.test(v) ? Number(v) : null;
    if (!/^\d+(\.\d+)?$/.test(v)) return key === 'weight' && !v && type.weight !== 'assist' ? 0 : null;
    return key === 'weight' && type.weight === 'assist' ? -Number(v) : Number(v);
  };
  const read = s => {
    const a = score(s, main), b = score(s, second);
    return !s.warm && a !== null && b !== null ? {a, b} : null;
  };
  const done = history.map(read).filter(Boolean);
  const first = !done.length;
  return sets.map(s => {
    const now = read(s);
    if (!now || first) return null;
    // Ohne Gewicht bei einer Gewichtsübung fehlt vermutlich nur die Eingabe.
    const missing = type.weight === 'weight' && main === 'weight' && !now.a && done.some(x => x.a);
    const atLeast = done.filter(x => x.a >= now.a);
    const kind = missing ? null : !atLeast.length || now.a > Math.max(...done.map(x => x.a)) ? main
      : now.b > Math.max(...atLeast.map(x => x.b)) ? second : null;
    done.push(now);
    return kind;
  });
}

// Drei Sätze, der mittlere wird herausgezogen.
const pickIcon = () => svg('svg', {viewBox: '0 0 22 20', width: 22, height: 20, fill: 'none', 'stroke-linecap': 'round', 'aria-hidden': 'true'},
  svg('path', {d: 'M2 4.5H15M2 15.5H15', stroke: '#c3cbd6', 'stroke-width': 2}),
  svg('path', {d: 'M7 10H20', stroke: '#ff6b6b', 'stroke-width': 2.4}));

function exerciseCard(plan, ex) {
  const draft = data.drafts[plan.id] ||= {};
  const last = lastSets(ex.name), type = typeOf(ex.name), keys = fieldsOf(type);
  const sets = draft[ex.id] ||= last ? last.sets.map(s => ({weight: '', reps: '', ...(s.warm && {warm: true})})) : [{weight: '', reps: ''}];
  const names = labels(sets), redraw = () => { save(); render(); };
  const history = sessions(ex.name).flatMap(x => x.sets), rows = [];
  // Markiert Rekorde schon beim Tippen, ohne die Felder neu aufzubauen.
  const mark = () => records(history, sets, type).forEach((kind, i) => {
    rows[i].classList.toggle('pr', !!kind);
    for (const key of keys) rows[i].querySelector(`[data-key=${key}]`).classList.toggle('hit', kind === key);
  });
  const field = (i, key) => {
    const el = h('input', {
      value: sets[i][key] ?? '', placeholder: placeholder(type, key), inputMode: inputMode(key),
      ariaLabel: `${ex.name}, Satz ${i + 1}, ${FIELD_NAMES[key]}`,
      oninput: e => { sets[i][key] = e.target.value; save(); mark(); },
      // Zeigt nach dem Tippen, wie die Zeit verstanden wurde.
      onchange: e => { if (key === 'time' && seconds(e.target.value) > 0) { e.target.value = sets[i][key] = clock(seconds(e.target.value)); save(); mark(); } }
    });
    el.dataset.key = key;
    return el;
  };
  const picking = view.pick === ex.id && sets.length > 1;
  const remove = i => { sets.splice(i, 1); save(); closeLayer(); };
  const startPick = () => {
    view.pick = ex.id;
    openLayer(() => { view.pick = null; render(); });
    render();
    document.querySelector('.cancel')?.scrollIntoView({block: 'nearest'});
  };
  const card = h('div', {className: `card${picking ? ' picking' : ''}`},
    h('div', {className: 'title'}, h('h2', {textContent: ex.name}),
      plan.exercises.indexOf(ex) > 0 && iconButton('up', 'Übung nach oben', () => {
        const i = plan.exercises.indexOf(ex);
        plan.exercises.splice(i - 1, 2, ex, plan.exercises[i - 1]); save(); render();
      }),
      iconButton('pen', 'Übung bearbeiten', async () => {
        const picker = typePicker(type);
        const name = await dialog({title: 'Übung bearbeiten', input: {value: ex.name}, extra: picker.el});
        if (!name) return;
        if (!picker.valid()) return notify(NEEDS_ONE);
        if (plan.exercises.some(x => x !== ex && same(x.name, name))) return notify('Diese Übung ist schon im Plan.');
        if (!same(name, ex.name) && sessions(name).length && !await confirmBox(`Für „${name}“ gibt es schon eine Historie. Zusammenlegen?`, 'Zusammenlegen')) return;
        rename(ex.name, name); setType(name, picker.type()); save(); render();
      })),
    picking && h('div', {className: 'deltext keep', textContent: 'Welchen Satz möchtest du löschen?'}),
    h('div', {className: 'muted', textContent: last ? `Zuletzt am ${day(last.date)}` : 'Noch kein Eintrag'}),
    sets.map((s, i) => rows[i] = h('div', picking ? {className: 'row pick keep', role: 'button', tabIndex: 0,
      ariaLabel: `Satz ${names[i]} löschen`, onclick: () => remove(i)} : {className: 'row'},
      // Bei einem Rekord zeigt der Knopf statt der Nummer den Stern.
      (b => { b.append(icon('star')); return b; })(warmButton(s, names[i], redraw)),
      last && h('span', {className: 'last', textContent: lastValue(matching(last.sets, sets, i), type)}),
      h('div', {className: 'fields'}, keys.map(key => field(i, key))),
      sets.length > 1 && upButton(sets, i, redraw))),
    picking && button('Abbrechen', closeLayer, 'cancel keep'),
    h('div', {className: 'row'},
      last && button('Wie letztes Mal', () => {
        // Noch nichts eingetragen: letztes Training samt Reihenfolge übernehmen.
        if (!sets.some(filled)) sets.splice(0, sets.length, ...last.sets.map(s => ({...s})));
        else sets.forEach((s, i) => {
          const before = matching(last.sets, sets, i);
          if (before && !filled(s)) sets[i] = {...before};
        });
        save(); render();
      }),
      button('Pause', () => rest(data.restSeconds || 90))),
    h('div', {className: 'row tools'},
      button('+ Satz', () => { const p = sets.at(-1); sets.push({weight: p ? p.weight : '', reps: ''}); save(); render(); }),
      sets.length > 1 && (b => { b.prepend(pickIcon()); return b; })(button('Satz löschen', startPick, 'withicon')),
      h('div', {className: 'grow'}),
      iconButton('bucket', 'Übung entfernen', async () => {
        if (!await confirmBox(`„${ex.name}“ aus dem Plan entfernen?`, 'Entfernen', true, 'Die Historie bleibt.')) return;
        plan.exercises = plan.exercises.filter(x => x.id !== ex.id);
        delete draft[ex.id]; save(); render();
      }, 'del')));
  mark();
  return card;
}

async function finish(plan) {
  const draft = data.drafts[plan.id] || {};
  const entries = [];
  let incomplete = false;
  for (const ex of plan.exercises) {
    const raw = draft[ex.id] || [];
    const sets = cleanSets(raw, typeOf(ex.name));
    if (!sets) return notify(`Bitte bei „${ex.name}“ nur gültige Zahlen eingeben.`);
    if (raw.filter(filled).length > sets.length) incomplete = true;
    if (sets.length) entries.push({name: ex.name, sets});
  }
  if (!entries.length) return notify('Trage zuerst bei mindestens einem Satz etwas ein, z. B. die Wiederholungen.');
  if (incomplete && !await confirmBox('Trotzdem speichern?', 'Speichern', false, 'Unvollständige Sätze werden nicht gespeichert.')) return;
  const records = entries.filter(e => {
    const before = counted(sessions(e.name)), [now] = counted([e]);
    if (!before.length || !now) return false;
    const m = metric([...before, now], typeOf(e.name));
    const old = before.filter(x => x.sets.some(m.has));
    if (!old.length || !now.sets.some(m.has)) return false;
    const best = m.pick(old.map(m.of));
    return m.lower ? m.of(now) < best : m.of(now) > best;
  }).map(e => e.name);
  data.workouts.push({id: id(), date: Date.now(), plan: plan.name, planId: plan.id, entries});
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
  const done = () => closeLayer();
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
    h('div', {className: 'topbar'}, button('‹ Zurück', back, 'back'),
      plan.exercises.length > 0 && button('Training speichern', () => finish(plan), 'main')),
    h('div', {className: 'title'}, h('h1', {textContent: plan.name}),
      iconButton('pen', 'Plan umbenennen', async () => {
        const name = await ask('Neuer Name des Plans', plan.name);
        if (!name) return;
        // Ältere Trainings merken sich den Plan, damit „zuletzt“ erhalten bleibt.
        data.workouts.forEach(w => { if (w.plan === plan.name) w.planId ||= plan.id; });
        plan.name = name; save(); render();
      })),
    h('div', {className: 'row'}, button(`Pausenlänge: ${data.restSeconds || 90} s`, async () => {
      const v = Number(await ask('Pause in Sekunden', data.restSeconds || 90, 'numeric'));
      if (v > 0 && v <= 900) { data.restSeconds = Math.round(v); save(); render(); }
    })),
    plan.exercises.length > 1 && button('Reihenfolge ändern', () => {
      view.reorder = true;
      openLayer(() => { view.reorder = false; render(); scrollTo(0, 0); });
      render(); scrollTo(0, 0);
    }),
    plan.exercises.map(ex => exerciseCard(plan, ex)),
    exerciseForm(plan),
    button('Plan löschen', async () => {
      if (!await confirmBox(`Plan „${plan.name}“ löschen?`, 'Löschen', true, 'Die Historie bleibt.')) return;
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
      w.shown.map(e => h('div', {className: 'entry'},
        button(e.name, () => go({name: 'history', exercise: e.name}), 'link'),
        setList(e.sets, typeOf(e.name)))),
      iconButton('pen', filter ? 'Übung an diesem Tag bearbeiten' : 'Training bearbeiten',
        () => go({name: 'edit', id: w.id, ...(filter && {exercise: filter})}), 'corner'),
      !filter && iconButton('bucket', 'Training löschen', async () => {
        if (!await confirmBox('Dieses Training wirklich löschen?', 'Löschen', true)) return;
        data.workouts = data.workouts.filter(x => x.id !== w.id); save(); render();
      }, 'del foot'))),
    !filter && backupCard(),
    !filter && data.workouts.length > 0 && button('Alle Trainingsdaten löschen', async () => {
      const n = data.workouts.length;
      if (!await confirmWipe('Alle Trainingsdaten löschen?',
        `Deine gesamte Historie (${plural(n, 'gespeichertes Training', 'gespeicherte Trainings')}) wird endgültig gelöscht. Deine Pläne und Übungen bleiben.`)) return;
      data.workouts = []; data.drafts = {}; view.records = []; save(); render();
    }, 'wipe'),
    filter && list.length > 0 && button('Historie dieser Übung löschen', async () => {
      if (!await confirmWipe(`Historie von „${filter}“ löschen?`,
        `Die gesamte Historie von ${filter} (${plural(list.length, 'Session', 'Sessions')}) wird endgültig gelöscht. Die Übung bleibt im Plan.`)) return;
      data.workouts.forEach(w => { w.entries = w.entries.filter(e => !same(e.name, filter)); });
      data.workouts = data.workouts.filter(w => w.entries.length);
      save(); back();
    }, 'wipe')
  ];
}

async function saveBackup() {
  const f = new File([JSON.stringify(data)], `gym-backup-${new Date().toISOString().slice(0, 10)}.json`, {type: 'application/json'});
  if (navigator.canShare?.({files: [f]})) {
    try { await navigator.share({files: [f]}); return backedUp(); }
    catch (e) { if (e.name === 'AbortError') return; }
  }
  const a = h('a', {href: URL.createObjectURL(f), download: f.name});
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  backedUp();
}
function backedUp() { data.lastBackup = Date.now(); save(); render(); }

function backupCard() {
  const file = h('input', {type: 'file', accept: '.json,application/json', hidden: true, onchange: async () => {
    try {
      const next = JSON.parse(await file.files[0].text());
      if (!Array.isArray(next.plans) || !Array.isArray(next.workouts)) throw 0;
      if (!await confirmBox('Alle aktuellen Daten durch das Backup ersetzen?', 'Ersetzen', true, '', true)) return;
      data = {...empty(), ...next}; save(); go({name: 'history'});
    } catch { notify('Das ist kein gültiges Backup.'); }
  }});
  return h('div', {className: 'card'},
    h('h2', {textContent: 'Backup'}),
    h('div', {className: 'row'},
      button('Speichern', saveBackup),
      button('Laden', () => file.click()),
      file));
}

function render() {
  const views = {plans: plansView, plan: planView, history: historyView, edit: editView};
  document.getElementById('app').replaceChildren(...views[view.name]().flat().filter(Boolean));
  document.getElementById('tab-plans').className = ['history', 'edit'].includes(view.name) ? '' : 'on';
  document.getElementById('tab-history').className = ['history', 'edit'].includes(view.name) ? 'on' : '';
  dimForPick();
}

// Beim Satz-Löschen ist alles außer den Sätzen und „Abbrechen“ unscharf und gesperrt.
function dimForPick() {
  const app = document.getElementById('app'), card = app.querySelector('.card.picking');
  document.body.classList.toggle('picking', !!card);
  const dim = (el, on) => { el.inert = on; el.classList.toggle('dim', on); };
  dim(document.querySelector('nav'), !!card);
  dim(document.getElementById('rest'), !!card);
  if (card) [...app.children, ...card.children].forEach(el => { if (el !== card && !el.classList.contains('keep')) dim(el, true); });
}
// Ein Tipp ins Unscharfe beendet nur das Löschen.
document.addEventListener('click', e => {
  if (!document.body.classList.contains('picking') || e.target.closest('.keep, .overlay')) return;
  e.preventDefault(); e.stopPropagation(); closeLayer();
}, true);
document.getElementById('tab-plans').onclick = () => go({name: 'plans'});
document.getElementById('tab-history').onclick = () => go({name: 'history'});
render();
navigator.storage?.persist?.();
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js');
