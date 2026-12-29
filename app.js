// Das Design steht hier und nicht in index.html, damit App und Aussehen
// immer aus derselben Version stammen.
document.head.append(Object.assign(document.createElement('style'), {textContent: String.raw`
:root{color-scheme:dark}
*{box-sizing:border-box}
html,body{overscroll-behavior-y:contain}
body{margin:0;background:#111418;color:#eef1f4;font:16px/1.4 system-ui,sans-serif;
  padding:env(safe-area-inset-top) 16px calc(90px + env(safe-area-inset-bottom))}
main{max-width:520px;margin:auto}
h1{font-size:24px;overflow-wrap:anywhere}h2{font-size:17px;margin:0 0 8px;overflow-wrap:anywhere}
.card{background:#1b2027;border-radius:12px;padding:14px;margin:12px 0}
button,input,select{font:inherit;border-radius:8px;border:1px solid #333b46;background:#252c35;color:inherit;min-height:44px;padding:8px 12px}
input{width:100%;min-width:0;background:#111418}
button.main{background:#3b82f6;border-color:#3b82f6;color:#fff;font-weight:600;width:100%}
button.link{background:none;border:0;padding:4px 0;min-height:36px;color:#8ab4f8;text-align:left}
button.del{color:#f28b82}
.row{display:flex;gap:8px;align-items:center;margin:8px 0}
.row>.grow{flex:1;min-width:0;overflow-wrap:anywhere}
.muted{color:#9aa4b0;font-size:14px}
nav{position:fixed;left:0;right:0;bottom:0;display:flex;gap:8px;background:#1b2027;
  padding:10px 16px calc(10px + env(safe-area-inset-bottom))}
.wrap{flex-wrap:wrap}
#rest{position:fixed;left:16px;right:16px;bottom:calc(76px + env(safe-area-inset-bottom));background:#3b82f6;color:#fff;font-weight:600}
body:has(#rest:not([hidden])){padding-bottom:calc(140px + env(safe-area-inset-bottom))}
button.plan{display:block;width:100%;border:0;background:#1b2027;text-align:left;min-height:72px;overflow-wrap:anywhere}
button:disabled{opacity:.35}
.chart{position:relative;margin-top:8px}.chart svg{display:block}
.popup{position:absolute;top:0;background:#252c35;border:1px solid #3b82f6;border-radius:8px;padding:8px 10px;font-size:14px;white-space:nowrap}
.popup[hidden]{display:none}
button.back{min-height:48px;padding:10px 18px;margin-top:12px;font-size:17px;color:#8ab4f8}
summary{cursor:pointer;position:relative;padding-right:28px;min-height:44px}
summary::-webkit-details-marker{display:none}summary{list-style:none}
summary::after{content:'▸';position:absolute;right:4px;top:8px;font-size:20px;color:#9aa4b0}
details[open]>summary::after{content:'▾'}details[open]>summary{margin-bottom:8px}
.row>.num{flex:0 0 38px;padding:0;font-weight:700}
.num.warm{color:#f5c542;border-color:#f5c542}.warmtext{color:#f5c542}
.row>.up{flex:0 0 32px;padding:0}
.fields{display:flex;flex-wrap:wrap;gap:6px;flex:1;min-width:0}
.field{position:relative;flex:1 1 64px;width:64px;min-width:0;container-type:inline-size}.field>input{width:100%;padding:8px}
.field>i,.tf>i{font-style:normal;font-size:13px;color:#6b7280;pointer-events:none}
.field>i{position:absolute;right:8px;top:50%;transform:translateY(-50%)}
.field>input:not(:placeholder-shown){padding-right:38px}.field>input:placeholder-shown~i,.tf.empty>i{display:none}
.tf{flex:1 1 76px;width:76px;min-width:0;display:flex;align-items:center;justify-content:center;border:1px solid #333b46;border-radius:8px;background:#111418;container-type:inline-size}
.tf>input{flex:1;width:0;min-height:42px;border:0;background:none;padding:0 2px;text-align:right;font-variant-numeric:tabular-nums}.tf>input~input{text-align:left}
.tf>input:focus{outline:none;background:#3b82f644}.tf>b{font-weight:600}.tf>i{padding-right:6px}
.tf.running{border-color:#3b82f6}
@container (max-width:80px){.field>i{display:none}.field>input:not(:placeholder-shown){padding-right:8px}}
@container (max-width:100px){.tf>i{display:none}}
.row>.watch.icon{flex:0 0 36px;width:36px;border-color:#333b46;background:#252c35}.row>.watch.icon.on{background:#3b82f6;border-color:#3b82f6;color:#fff}.watch.on path{fill:currentColor}
.seg{display:inline-flex;gap:2px;padding:2px;margin-top:10px;border:1px solid #333b46;border-radius:9px;background:#111418}
.seg>button{min-height:32px;padding:2px 12px;border:0;border-radius:7px;background:none;color:#9aa4b0;font-size:13px}.seg>button.on{background:#3b82f6;color:#fff}
.grow>button{width:100%}
.chips{display:flex;flex-wrap:wrap;gap:8px;margin:8px 0 12px}.chip{padding:8px 12px;font-size:14px}.chip.on{background:#3b82f6;border-color:#3b82f6;color:#fff}
.picker{margin:12px 0}.picker[hidden]{display:none}
.bubble.range{width:170px;padding:4px 0}.range button{display:flex;justify-content:space-between;width:100%;border:0;background:none;padding:8px 14px;font-size:15px}
.range button.on{color:#8ab4f8;font-weight:600}.range button.on::after{content:'✓'}
.row{gap:6px}
.row>.last{flex:0 0 60px;font-size:14px;color:#9aa4b0;overflow-wrap:anywhere}
button.icon{display:grid;place-items:center;flex:0 0 48px;width:48px;padding:0;color:#8ab4f8;background:none}
button.icon.del{color:#f28b82}
.row.pick{cursor:pointer;background:#252c35;border-radius:10px;padding:4px;scroll-margin-bottom:100px}.row.pick>*{pointer-events:none}
.row.pick>.up{visibility:hidden;position:relative;opacity:1}
.row.pick>.up::after{content:'✕';visibility:visible;position:absolute;inset:0;display:grid;place-items:center;color:#f28b82}
.deltext{font-size:15px}
.title{display:flex;gap:8px;align-items:center;justify-content:space-between}
.title>.icon{flex:0 0 48px}
.title>h1,.title>h2{flex:1;min-width:0;margin:0}main>.title{margin:16px 0 8px}
.toggle{position:relative;display:flex;align-items:center;gap:2px}
.toggle .num{width:38px;padding:0;font-weight:700}
.toggle label{display:grid;place-items:center;min-width:40px;min-height:44px}
.toggle input{width:22px;height:22px;min-height:0;padding:0;margin:0}
.toggle .popup{top:48px;right:0;z-index:1;border-color:#f5c542}
button.add{display:grid;place-items:center;flex:0 0 88px;color:#8ab4f8}
.row.tools>.icon{flex-basis:42px;width:42px}
.num>svg{display:none}
.row.pr{position:relative;border-radius:8px;background:#4ade8012;box-shadow:0 0 0 4px #4ade8012;outline:1px solid #4ade80;outline-offset:4px;margin:14px 0}
.row.pr::after{content:'PR';position:absolute;top:-13px;right:44px;background:#4ade80;color:#111418;font-size:11px;font-weight:800;line-height:1;border-radius:6px;padding:3px 8px}
.row.pr>.num{font-size:0;background:none;border-color:transparent;color:#4ade80;display:grid;place-items:center}
.row.pr>.num>svg{display:block;width:26px;height:26px}
.field>input.hit,.tf.hit{border:2px solid #4ade80;background:#14532d;font-weight:800}
.swipe,.chart svg{touch-action:pan-y}
button.plan .muted{margin-top:4px}
button.plan.running{box-shadow:inset 4px 0 0 #3b82f6}
.dim{filter:blur(1.5px);opacity:.5}body.picking{cursor:pointer}
/* Ohne Aufleuchten beim Antippen der Fläche. */
body.picking,.overlay{-webkit-tap-highlight-color:transparent}
button.cancel{display:block;width:100%;min-height:44px;margin:2px 0 6px;border:0;background:none;color:#8ab4f8;scroll-margin-bottom:100px}
button.withicon{display:flex;align-items:center;gap:8px}
.overlay{position:fixed;inset:0;z-index:20;display:flex;align-items:center;justify-content:center;padding:20px;background:#0000008c;overflow:auto}
.dialog{width:100%;max-width:300px;margin:auto;background:#1b2027;border:1px solid #333b46;border-radius:16px;padding:14px}
.dialog h2{font-size:16px;margin:0 0 10px}.dialog p{margin:0 0 8px;font-size:14px;color:#9aa4b0}
.dialog>input{display:block;width:100%;min-height:44px}.dialog>input:focus{outline:none;border-color:#3b82f6}
.actions{display:flex;flex-direction:row-reverse;gap:8px;margin-top:6px}
.actions>button,.actions>button.main{width:auto;border:0;background:none;color:#8ab4f8;font-weight:400}
.actions>button.main{font-weight:600}.actions>button.red{color:#f28b82;font-weight:600}
/* Deutlich warnend: nur wenn viele Daten verloren gehen. */
body:has(.dialog.danger) :is(main,nav,#rest){filter:blur(3px);opacity:.45}
.overlay:has(.danger){background:#0006}
.dialog.danger{max-width:420px;border:2px solid #ff6b6b;padding:18px;box-shadow:0 12px 40px #000a}
.danger h2{font-size:19px}.danger p{font-size:16px;color:inherit}
.danger .actions{display:block}
.danger .actions>button{display:block;width:100%;min-height:50px;margin-top:10px;border:1px solid #333b46;background:#252c35;color:inherit;font-weight:400}
.danger .actions>button.red{background:#d64545;border-color:#d64545;color:#fff;font-weight:700}
.danger .actions>button.apart{margin-top:22px}
.overlay.clear,.overlay.clear:has(.danger){background:none;padding:0;display:block}
.bubble{position:fixed;width:max-content;max-width:min(260px,calc(100vw - 24px));background:#2b333e;border:1px solid #3d4654;border-radius:10px;padding:6px 12px;font-size:14px;box-shadow:0 6px 18px #0008}
.bubble .record{min-width:200px}
.hint{display:flex;align-items:center;gap:4px;padding:6px 6px 6px 14px}.hint>.grow{flex:1;min-width:0}
.hint>button{border:0;background:none}.hint>.save{color:#8ab4f8;font-weight:600}.hint>.close{color:#9aa4b0}
.topbar{display:flex;justify-content:space-between;align-items:center;gap:8px;margin-top:12px}
.topbar>button.back{margin-top:0}.topbar>button.main{width:auto;min-height:48px}
button.wipe{display:block;width:100%;min-height:48px;margin:20px 0 8px;background:none;border-color:#ff6b6b;color:#ff8a80}
.week{display:flex;margin-top:10px}
.weekday{flex:1;min-width:0;text-align:center;font-size:12px;color:#9aa4b0}
.weekday.today{color:#eef1f4;font-weight:700}
.dot{box-sizing:border-box;width:30px;height:30px;margin:8px auto 2px;border-radius:50%;border:2px solid #333c48}
.dot.on{border:0;background:#3b82f6}
button.dot.empty{display:block;min-height:0;padding:0;background:none}
button.past{display:block;width:100%;color:#8ab4f8}
.pastdate{display:block;margin:6px 0 12px}
.pastnote{border:1px solid #f5c542;border-radius:10px;padding:10px 14px;margin:12px 0;color:#f5c542;font-weight:600}
.today>.dot:not(.star){outline:2px solid #eef1f4;outline-offset:2px}
button.dot.star{display:grid;place-items:center;min-height:0;padding:0;border:0;background:none;color:#4ade80;overflow:visible}
.dot.star>svg{width:44px;height:44px;stroke-width:1.4;margin:-7px}
.record{display:flex;gap:8px;align-items:center;margin:6px 0}.record>.grow{flex:1;min-width:0;text-align:left;overflow-wrap:anywhere}
.record>svg{flex:none;width:20px;height:20px;color:#4ade80}.record>b{color:#4ade80;font-weight:400;white-space:nowrap}
button.plain{display:block;width:100%;border:0;background:none;padding:0;min-height:40px}
details.card{position:relative}
details.card[open]{min-height:178px}
div.card>.corner{position:absolute;right:12px;top:12px}
details.card>.corner{position:absolute;right:12px;top:60px}
.card>.foot{position:absolute;right:12px;bottom:12px}
div.card:has(>.corner){position:relative;min-height:70px}
.card:has(>.corner)>.entry{padding-right:56px}
.lastline{display:flex;justify-content:space-between;align-items:center;gap:8px}
/* Sichtbar klein, aber mit größerer Tippfläche; die Karte wird dadurch nicht höher. */
button.addnote{position:relative;flex:none;min-height:0;padding:0 2px;border:0;background:none;color:#8ab4f8;font-size:14px;line-height:20px}
button.addnote::after{content:'';position:absolute;inset:-8px -14px -10px -36px}
button.note{display:flex;gap:7px;align-items:flex-start;width:100%;min-height:0;padding:6px 0 4px;border:0;background:none;text-align:left;font-size:15px}
.note>svg{flex:none;width:18px;height:18px;margin-top:2px;color:#9aa4b0}.note>span{min-width:0;overflow-wrap:anywhere;white-space:pre-wrap}
.dialog textarea{display:block;width:100%;font:inherit;border-radius:8px;border:1px solid #333b46;background:#111418;color:inherit;padding:8px 12px;resize:none}
.dialog textarea:focus{outline:none;border-color:#3b82f6}
nav button{flex:1}nav button.on{border-color:#3b82f6}
`}));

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
const filled = s => FIELDS.some(k => s[k]) || !!s.started;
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
  note: 'M6 3.5h12v12l-5 5H6zM18 15.5h-5v5',
  pen: 'M4 20l1-4L16 5l3 3L8 19zM14 7l3 3',
  plus: 'M12 5v14M5 12h14',
  watch: 'M4.5 14a7.5 7.5 0 1 0 15 0a7.5 7.5 0 1 0-15 0M12 14v-4M9.5 2.5h5M12 2.5v4M18 7l1.5-1.5',
  stop: 'M7 7h10v10H7z',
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
const depth = v => v.name === 'plans' ? 0 : v.name === 'edit' ? (v.exercise ? 3 : 2) : v.exercise || v.past ? 2 : 1;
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

function lastSets(name, before = Infinity) {
  for (let i = data.workouts.length - 1; i >= 0; i--) {
    if (data.workouts[i].date >= before) continue;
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

// Die erfassten Eigenschaften in der Reihenfolge ihrer Wichtigkeit. Jede ist eine
// Stellung des Schalters am Graphen und zählt für Rekorde.
function viewsOf(type) {
  const main = type.weight && type.weight !== 'extra';
  return [main && 'weight', type.dist && 'dist', type.reps && 'reps', type.weight === 'extra' && 'weight', type.time && 'time'].filter(Boolean);
}
const hasValue = (s, key, type) => key === 'time' ? seconds(s.time) > 0
  : key === 'weight' && type.weight === 'extra' ? filled(s)
  : key === 'weight' && type.weight === 'assist' ? s.weight !== '' && s.weight !== undefined : num(s[key]) > 0;
const anyValue = (all, key, type) => all.some(x => x.sets.some(s => key === 'weight' ? !!s.weight : hasValue(s, key, type)));
const viewName = (type, key) => key === 'weight' ? sign(type) + 'kg' : {reps: 'Wdh.', dist: 'km', time: 'Zeit'}[key];
const labelled = (s, key, type) => !s[key] ? '' : key === 'weight' ? `${sign(type)}${s.weight} kg`
  : key === 'reps' ? `${s.reps} Wdh` : key === 'dist' ? `${s.dist} km` : s.time;

// Höhe, Beschriftung und Bestwert für die gewählte Eigenschaft.
function metric(all, type, key) {
  const assist = key === 'weight' && type.weight === 'assist';
  const value = s => assist ? -num(s.weight) : key === 'time' ? seconds(s.time) || 0 : num(s[key]);
  const has = s => hasValue(s, key, type);
  // Bei „schneller ist besser“ zählt die kleinste Zeit.
  const lower = key === 'time' && type.faster;
  const pick = list => lower ? Math.min(...list) : Math.max(...list);
  const extra = key === 'weight' && type.weight === 'extra';
  const format = key === 'time' ? clock : n => (extra && n > 0 ? '+' : '') + fmt(n).replace('-', '−');
  // Was am Punkt steht. Gewicht mit Wiederholungen bleibt wie gewohnt, sonst mit Kennzeichnung.
  const others = viewsOf(type).filter(k => k !== key);
  const plain = key === 'weight' && type.weight === 'weight' && others.join() === 'reps';
  const inner = !others.length ? null : plain ? s => s.reps || '' : s => others.map(k => labelled(s, k, type)).filter(Boolean);
  return {key, value, has, lower, pick, format, inner, plain,
    unit: {weight: 'kg', reps: 'Wdh.', time: 'min', dist: 'km'}[key],
    title: key === 'weight' ? {weight: 'Gewicht', assist: 'Unterstützung', extra: 'Zusatzgewicht'}[type.weight]
      : {reps: 'Wiederholungen', time: 'Zeit', dist: 'Distanz'}[key],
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
function chart(all, span, m, prDays, type, noUnit) {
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
  // Bei „schneller“ steht die kleinere Zeit oben.
  const y = v => m.lower ? top + (v - min) / (max - min) * (bottom - top) : bottom - (v - min) / (max - min) * (bottom - top);

  const root = svg('svg', {viewBox: `0 0 ${W} ${H}`, width: '100%', role: 'img', 'aria-label': `Verlauf mit ${shown.length} Trainingstagen in ${m.unit}`});
  const text = (attrs, content) => svg('text', {fill: '#9aa4b0', 'font-size': 11, ...attrs}, content);
  if (!noUnit) root.append(text({x: 0, y: 11}, m.unit));
  // Ein helles Feld je Trainingstag, solange die Spalten breit genug sind.
  if (length <= 31) shown.forEach(d => root.append(svg('rect', {class: 'field', x: x(d.n) - band * 0.45, y: 14,
    width: band * 0.9, height: bottom - 10, rx: Math.min(8, band * 0.3), fill: '#2a323d'})));
  ticks.forEach(t => root.append(
    svg('line', {x1: left, x2: W, y1: y(t), y2: y(t), stroke: '#3a434f'}),
    text({x: left - 5, y: y(t) + 4, 'text-anchor': 'end'}, m.format(t))));

  const line = svg('polyline', {points: path.map(d => `${x(d.n)},${y(d.mean)}`).join(' '), fill: 'none', stroke: '#3b82f6', 'stroke-width': 2.5});
  // Ein eigenes <svg> schneidet die Linie an den Rändern der Zeichenfläche ab.
  root.append(svg('svg', {x: left, y: 0, width: right - left, height: H, viewBox: `${left} 0 ${right - left} ${H}`}, line));

  // Zu viele verschiedene Werte an einem Tag: dann nur Punkte, Werte beim Antippen.
  const crowded = !m.plain && shown.some(d => {
    const groups = new Map();
    d.sets.forEach(s => {
      const key = `${value(s)}${!!s.warm}`;
      groups.set(key, (groups.get(key) || new Set()).add(m.inner?.(s).join('|')));
    });
    const lines = [...groups.values()].map(g => [...g].join('|').split('|').length);
    return Math.max(...lines) > 4 || lines.reduce((a, b) => a + b, 0) > 8;
  });
  if (length === 7 && m.inner && !crowded) shown.forEach(d => capsules(d, x(d.n)));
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
      let texts;
      if (m.plain) {
        // Ab vier Sätzen zweizeilig; keine Zeile breiter als eine Tagesspalte.
        const per = g.reps.length > 3 ? Math.ceil(g.reps.length / 2) : 3, lines = [[]];
        g.reps.forEach(r => {
          const line = lines.at(-1);
          if (line.length && (line.length === per || [...line, r].join('·').length > 7)) lines.push([r]);
          else line.push(r);
        });
        texts = lines.map(l => l.join('·'));
      } else texts = [...new Set(g.reps.map(r => r.join('|')))].join('|').split('|');
      return {...g, texts, width: Math.max(18, Math.max(...texts.map(t => t.length)) * 5.6 + 8), height: texts.length * 11 + 7, y: y(g.value)};
    });
    // Überlappende Kapseln auseinanderschieben, ohne unten hinauszuragen.
    let edge = 0;
    list.forEach(c => { c.y = Math.max(c.y, edge + c.height / 2 + 1); edge = c.y + c.height / 2; });
    edge = bottom + 8;
    list.slice().reverse().forEach(c => { c.y = Math.min(c.y, edge - c.height / 2); edge = c.y - c.height / 2 - 1; });
    list.forEach(c => {
      if (!c.texts.join('')) return root.append(svg('circle', {cx, cy: c.y, r: 6, fill: c.warm ? '#f5c542' : '#8ab4f8', stroke: '#111418'}));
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
        textContent: `${n === 'A' ? 'Aufwärmen' : 'Satz ' + n}: ${setText(open.sets[k], type)}`})));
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
  const type = typeOf(name), views = viewsOf(type), saved = data.show?.[typeKey(name)];
  // Gemerkte Stellung, sonst die wichtigste Eigenschaft, zu der es Werte gibt.
  const key = views.includes(saved) ? saved : views.find(k => anyValue(all, k, type)) || FIELDS.find(k => anyValue(all, k, type)) || views[0];
  const m = metric(all, type, key), rated = all.filter(x => x.sets.some(m.has));
  head.firstChild.textContent = `${m.title} je Satz`;
  const toggle = views.length > 1 && h('div', {className: 'seg'}, views.map(k => Object.assign(
    button(viewName(type, k), () => { (data.show ||= {})[typeKey(name)] = k; save(); render(); }, k === key ? 'on' : ''),
    {ariaPressed: String(k === key)})));
  const days = RANGES[data.range] ? Number(data.range) : 7, page = view.page || 0;
  const firstTrained = rated[0] || all[0];
  const span = timeWindow(days, page, dayNo(firstTrained.date));
  const date = n => dayText(n, {day: '2-digit', month: '2-digit', year: 'numeric'});
  const range = (d, p) => { if (d !== days) { data.range = d; save(); } view.page = p; render(); };
  const arrow = (text, label, target, off) => Object.assign(button(text, () => range(days, target)), {ariaLabel: label, disabled: off});
  const choose = button(`${RANGES[days]} ▾`, () => bubble(choose, [7, 30, 91, 365, 0].map(d =>
    Object.assign(button(RANGES[d], () => closeLayer().then(() => range(d, 0)), d === days ? 'on' : ''), {role: 'menuitemradio', ariaChecked: String(d === days)})), false, 'range'));
  choose.ariaLabel = `Zeitraum: ${RANGES[days]}`;
  const prDays = new Set(allRecords().filter(r => same(r.name, name)).map(r => dayNo(r.date)));
  const graph = h('div', {className: 'swipe'}, chart(all, span, m, prDays, type, !!toggle));
  return h('div', {className: 'card'},
    head,
    rated.length > 0 && h('div', {textContent: `Bestwert: ${m.format(m.pick(rated.map(m.of)))} ${m.unit}${m.lower ? ' (schneller ist oben)' : ''}`}),
    h('div', {className: 'row'},
      days !== 0 && arrow('‹', 'Früher', page + 1, false),
      h('div', {className: 'grow'}, choose),
      days !== 0 && arrow('›', 'Später', page - 1, page === 0)),
    days !== 0 && h('div', {className: 'muted', textContent: `${date(span.first)} bis ${date(span.last)}`}),
    toggle,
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
  if (typeKey(oldName) !== typeKey(newName)) {
    delete data.types?.[typeKey(oldName)];
    if (data.show?.[typeKey(oldName)]) data.show[typeKey(newName)] = data.show[typeKey(oldName)];
    delete data.show?.[typeKey(oldName)];
    // Beim Zusammenlegen bleiben beide Notizen erhalten.
    if (noteOf(oldName)) {
      setNote(newName, [...new Set([noteOf(newName), noteOf(oldName)])].filter(Boolean).join('\n'));
      setNote(oldName, '');
    }
  }
  data.workouts.forEach(w => w.entries.forEach(e => { if (same(e.name, oldName)) e.name = newName; }));
  data.plans.forEach(p => p.exercises.forEach(x => { if (same(x.name, oldName)) x.name = newName; }));
}
const ask = (title, value, mode) => dialog({title, input: {value, mode}});

// Feld mit der Einheit am rechten Rand, sobald etwas drinsteht.
const unitField = (input, unit) => h('div', {className: 'field'}, input, h('i', {textContent: unit, ariaHidden: 'true'}));

// Zeitfeld mit festem Doppelpunkt: davor Minuten, dahinter Sekunden.
const splitTime = v => !v ? ['', ''] : (String(v).includes(':') ? String(v) : clock(seconds(v) || 0)).split(':');
function timeField(value, label, onValue) {
  const part = (name, max) => h('input', {inputMode: 'numeric', maxLength: max, placeholder: '00', ariaLabel: `${label}, ${name}`});
  const min = part('Minuten', 3), sec = part('Sekunden', 2);
  const el = h('div', {className: 'tf'}, min, h('b', {textContent: ':'}), sec, h('i', {textContent: 'min', ariaHidden: 'true'}));
  const show = v => {
    [min.value, sec.value] = splitTime(v);
    el.classList.toggle('empty', !v);
  };
  const read = () => min.value || sec.value ? `${min.value || 0}:${sec.value || '00'}` : '';
  for (const input of [min, sec]) {
    input.oninput = () => {
      input.value = input.value.replace(/\D/g, '');
      el.classList.toggle('empty', !read());
      onValue(read());
    };
    // Antippen markiert die Zahl, sodass man sie gleich überschreibt.
    input.onfocus = () => input.select();
    input.onmouseup = e => e.preventDefault();
  }
  // Erst beim Verlassen des ganzen Felds aufräumen, z. B. 0:90 wird zu 1:30.
  el.addEventListener('focusout', e => {
    if (el.contains(e.relatedTarget) || min.readOnly) return;
    const total = seconds(read()), v = total > 0 ? clock(total) : '';
    show(v); onValue(v);
  });
  show(value);
  return Object.assign(el, {show, lock: () => { min.readOnly = sec.readOnly = true; }});
}

// Stoppuhr: Der Satz merkt sich die Startzeit, so läuft sie auch bei gesperrtem Handy weiter.
const elapsed = s => clock(Math.max(1, Math.round((Date.now() - s.started) / 1000)));
function stopWatches(drafts = data.drafts) {
  Object.values(drafts).forEach(plan => Object.values(plan).forEach(sets => sets.forEach(s => {
    if (s.started) { s.time = elapsed(s); delete s.started; }
  })));
}
setInterval(() => document.querySelectorAll('.tf.running').forEach(el => el.show(elapsed(el.set))), 250);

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
  // „länger / schneller“ soll über der Tastatur zu sehen sein.
  const reveal = () => {
    const last = el.lastElementChild;
    if (el.closest('.overlay')) return last.scrollIntoView({block: 'nearest'});
    const screen = window.visualViewport;
    const limit = (screen ? screen.offsetTop + screen.height : innerHeight) - document.querySelector('nav').offsetHeight - 8;
    const over = last.getBoundingClientRect().bottom - limit;
    if (over > 0) scrollBy({top: over, behavior: 'smooth'});
  };
  const draw = () => {
    if (!fasterChosen) type.faster = type.time && type.dist;
    el.replaceChildren(
      h('div', {className: 'muted', textContent: 'Was willst du erfassen?'}),
      h('div', {className: 'chips'}, CHIPS.map(([key, label]) => ['weight', 'extra', 'assist'].includes(key)
        ? chip(label, type.weight === key, () => { type.weight = type.weight === key ? null : key; }, type.weight && type.weight !== key)
        : chip(label, type[key], () => {
          type[key] = !type[key];
          if (key === 'time' && type.time) requestAnimationFrame(reveal);
        }))),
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

// Alle Übungen eines Trainings zum Bearbeiten. Was aus dem Plan fehlt, steht leer
// an seiner Stelle, damit Vergessenes nachgetragen werden kann.
function withMissing(w) {
  const list = structuredClone(w.entries);
  const plan = data.plans.find(p => p.id === w.planId) || data.plans.find(p => p.name === w.plan);
  plan?.exercises.forEach((ex, i, all) => {
    if (list.some(e => same(e.name, ex.name))) return;
    const last = lastSets(ex.name, w.date);
    const sets = last ? last.sets.map(s => ({weight: '', reps: '', ...(s.warm && {warm: true})})) : [{weight: '', reps: ''}];
    const after = i ? list.findLastIndex(e => same(e.name, all[i - 1].name)) : -1;
    list.splice(after + 1, 0, {name: ex.name, sets, missing: true});
  });
  return list;
}

function editView() {
  const w = data.workouts.find(x => x.id === view.id);
  const only = view.exercise;
  const mine = e => !only || same(e.name, only);
  const copy = view.copy ||= only ? structuredClone(w.entries.filter(mine)) : withMissing(w);
  return [
    button('‹ Abbrechen', back, 'back'),
    h('h1', {textContent: only || day(w.date)}),
    only && h('p', {className: 'muted', textContent: day(w.date)}),
    copy.map(e => h('div', {className: 'card'},
      !only && h('h2', {textContent: e.name}),
      e.missing && h('div', {className: 'muted', textContent: 'Nicht eingetragen'}),
      e.sets.map((s, i) => h('div', {className: 'row'},
        warmButton(s, labels(e.sets)[i], render),
        h('div', {className: 'fields'}, fieldsOf(typeOf(e.name), e.sets).map(key => {
          const type = typeOf(e.name), label = `${e.name}, Satz ${i + 1}`;
          if (key === 'time') return timeField(s.time, label, v => { s.time = v; });
          return unitField(h('input', {value: s[key] ?? '', placeholder: placeholder(type, key), ariaLabel: `${label}, ${FIELD_NAMES[key]}`,
            inputMode: inputMode(key), oninput: ev => { s[key] = ev.target.value; }}), key === 'weight' ? sign(type) + 'kg' : {reps: 'Wdh.', dist: 'km'}[key]);
        })),
        e.sets.length > 1 && upButton(e.sets, i, render))),
      !only && h('div', {className: 'row'}, button('+ Satz', () => {
        e.sets.push({weight: e.sets.at(-1)?.weight || '', reps: ''}); render();
      })))),
    h('p', {className: 'muted', textContent: 'Werte eines Satzes leeren, um ihn zu löschen.'}),
    button('Änderungen speichern', async () => {
      const next = copy.map(e => ({name: e.name, sets: cleanSets(e.sets, typeOf(e.name))}));
      if (next.some(e => !e.sets)) return notify('Bitte nur gültige Zahlen eingeben.');
      // Die übrigen Übungen des Trainings bleiben, wie und wo sie sind.
      let i = 0;
      const kept = (only ? w.entries.map(e => mine(e) ? next[i++] : e) : next).filter(e => e.sets.length);
      if (!kept.length) return notify('Zum Löschen bitte das Training in der Historie löschen.');
      const incomplete = copy.some((e, n) => e.missing && e.sets.filter(filled).length > next[n].sets.length);
      if (incomplete && !await confirmBox('Trotzdem speichern?', 'Speichern', false, 'Unvollständige Sätze werden nicht gespeichert.')) return;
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

// Nachtragen: Datum und Plan wählen, danach wie gewohnt eintragen.
const isoDay = n => new Date(n * 864e5).toISOString().slice(0, 10);
const noon = iso => { const [y, m, d] = iso.split('-').map(Number); return new Date(y, m - 1, d, 12).getTime(); };
async function addPast(dayNumber) {
  if (!data.plans.length) return notify('Lege zuerst einen Trainingsplan an.');
  const yesterday = dayNo(Date.now()) - 1;
  // Angefangene, aber leer gebliebene Nachträge nicht aufheben.
  for (const [key, draft] of Object.entries(data.drafts)) {
    if (key.includes('@') && !Object.values(draft).some(sets => sets.some(filled))) delete data.drafts[key];
  }
  save();
  let planId = data.plans[0].id;
  const date = h('input', {type: 'date', value: isoDay(dayNumber ?? yesterday), max: isoDay(yesterday), ariaLabel: 'Datum', className: 'pastdate'});
  const chips = h('div', {className: 'chips'});
  const draw = () => chips.replaceChildren(...data.plans.map(p => Object.assign(
    button(p.name, () => { planId = p.id; draw(); }, p.id === planId ? 'chip on' : 'chip'), {ariaPressed: String(p.id === planId)})));
  draw();
  const next = await dialog({title: 'Training nachtragen',
    extra: h('div', {}, h('div', {className: 'muted', textContent: 'Wann?'}), date,
      h('div', {className: 'muted', textContent: 'Welcher Plan?'}), chips),
    buttons: [{label: 'Weiter', value: true, className: 'main'}, {label: 'Abbrechen', value: false}]});
  if (!next) return;
  if (!date.value || dayNo(noon(date.value)) > yesterday) return notify('Bitte wähle einen Tag vor heute.');
  // „Zurück“ führt von dort zur Historie.
  if (view.name !== 'history' || view.exercise) await go({name: 'history'});
  go({name: 'plan', id: planId, past: date.value});
}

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
      if (!trained && n < today) mark = Object.assign(button('', () => addPast(n), 'dot empty'),
        {ariaLabel: `Training für ${dayText(n, {weekday: 'long'})} nachtragen`});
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
// und den früheren Sätzen von heute, ohne Aufwärmsätze. Jede Eigenschaft zählt:
// mehr als je zuvor bei mindestens so guten Werten in den wichtigeren.
function records(history, sets, type) {
  const dims = viewsOf(type);
  const score = (s, key) => {
    const raw = String(s[key] ?? '').trim();
    if (key === 'time') { const t = seconds(raw); return t > 0 ? (type.faster ? -t : t) : null; }
    const v = raw.replace(',', '.');
    if (key === 'reps') return /^[1-9]\d*$/.test(v) ? Number(v) : null;
    if (!/^\d+(\.\d+)?$/.test(v)) return key === 'weight' && !v && type.weight !== 'assist' ? 0 : null;
    return key === 'weight' && type.weight === 'assist' ? -Number(v) : Number(v);
  };
  // Heute müssen alle Werte dastehen; ältere Sätze dürfen Lücken haben.
  const read = (s, complete) => {
    const values = dims.map(k => score(s, k));
    if (s.warm || values.every(v => v === null) || (complete && values.includes(null))) return null;
    return values.map(v => v ?? -Infinity);
  };
  const done = history.map(s => read(s)).filter(Boolean);
  const first = !done.length;
  return sets.map(s => {
    const now = read(s, true);
    if (!now || first) return null;
    // Ohne Gewicht bei einer Gewichtsübung fehlt vermutlich nur die Eingabe.
    const missing = type.weight === 'weight' && !now[0] && done.some(x => x[0] > 0);
    const found = !missing && dims.find((_, i) => {
      const atLeast = done.filter(x => now.slice(0, i).every((v, j) => x[j] >= v));
      const best = Math.max(...atLeast.map(x => x[i]));
      return best > -Infinity && now[i] > best;
    });
    done.push(now);
    return found || null;
  });
}

// Drei Sätze, der mittlere wird herausgezogen.
const pickIcon = () => svg('svg', {viewBox: '0 0 22 20', width: 22, height: 20, fill: 'none', 'stroke-linecap': 'round', 'aria-hidden': 'true'},
  svg('path', {d: 'M2 4.5H15M2 15.5H15', stroke: '#c3cbd6', 'stroke-width': 2}),
  svg('path', {d: 'M7 10H20', stroke: '#ff6b6b', 'stroke-width': 2.4}));

// Notiz zur Übung, z. B. die Sitzeinstellung. Hängt wie die Historie am Namen und gilt in jedem Plan.
const noteOf = name => data.notes?.[typeKey(name)] || '';
function setNote(name, text) {
  const notes = data.notes ||= {};
  if (text.trim()) notes[typeKey(name)] = text.trim();
  else delete notes[typeKey(name)];
}
async function editNote(name) {
  const area = h('textarea', {value: noteOf(name), rows: 3, maxLength: 200, placeholder: 'z. B. Sitz auf Stufe 4', ariaLabel: `Notiz zu ${name}`});
  const answer = dialog({title: `Notiz zu ${name}`, text: [area],
    buttons: [{label: 'Speichern', value: true, className: 'main'}, {label: 'Abbrechen', value: false}]});
  area.focus(); area.setSelectionRange(area.value.length, area.value.length);
  if (await answer) { setNote(name, area.value); save(); render(); }
}
function noteLine(name) {
  const el = button('', () => editNote(name), 'note');
  el.title = 'Notiz ändern';
  el.append(icon('note'), h('span', {textContent: noteOf(name)}));
  return el;
}

function exerciseCard(plan, ex, past) {
  // Ein Nachtrag hat eigene Entwürfe, das laufende Training bleibt unberührt.
  const draft = data.drafts[past ? `${plan.id}@${past}` : plan.id] ||= {};
  const before = past ? noon(past) - 432e5 : Infinity;
  const last = lastSets(ex.name, before), type = typeOf(ex.name), keys = fieldsOf(type);
  const sets = draft[ex.id] ||= last ? last.sets.map(s => ({weight: '', reps: '', ...(s.warm && {warm: true})})) : [{weight: '', reps: ''}];
  const names = labels(sets), redraw = () => { save(); render(); };
  const history = sessions(ex.name).filter(x => x.date < before).flatMap(x => x.sets), rows = [];
  // Markiert Rekorde schon beim Tippen, ohne die Felder neu aufzubauen.
  const mark = () => records(history, sets, type).forEach((kind, i) => {
    rows[i].classList.toggle('pr', !!kind);
    for (const key of keys) rows[i].querySelector(`[data-key=${key}]`).classList.toggle('hit', kind === key);
  });
  const unit = key => key === 'weight' ? sign(type) + 'kg' : {reps: 'Wdh.', dist: 'km'}[key];
  const field = (i, key) => {
    if (key === 'time') {
      const el = timeField(sets[i].time, `${ex.name}, Satz ${i + 1}`, v => { sets[i].time = v; save(); mark(); });
      el.dataset.key = key;
      if (sets[i].started) { el.set = sets[i]; el.lock(); el.classList.add('running'); el.show(elapsed(sets[i])); }
      return el;
    }
    const el = h('input', {
      value: sets[i][key] ?? '', placeholder: placeholder(type, key), inputMode: inputMode(key),
      ariaLabel: `${ex.name}, Satz ${i + 1}, ${FIELD_NAMES[key]}`,
      oninput: e => { sets[i][key] = e.target.value; save(); mark(); }
    });
    el.dataset.key = key;
    return unitField(el, unit(key));
  };
  // Es läuft immer nur eine Stoppuhr.
  const watch = (s, label) => {
    const on = !!s.started;
    const el = iconButton(on ? 'stop' : 'watch', `Stoppuhr für Satz ${label} ${on ? 'stoppen' : 'starten'}`, () => {
      stopWatches();
      if (!on) s.started = Date.now();
      save(); render();
    });
    el.classList.add('watch');
    if (on) el.classList.add('on');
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
      !past && plan.exercises.indexOf(ex) > 0 && iconButton('up', 'Übung nach oben', () => {
        const i = plan.exercises.indexOf(ex);
        plan.exercises.splice(i - 1, 2, ex, plan.exercises[i - 1]); save(); render();
      }),
      !past && iconButton('pen', 'Übung bearbeiten', async () => {
        const picker = typePicker(type);
        const name = await dialog({title: 'Übung bearbeiten', input: {value: ex.name}, extra: picker.el});
        if (!name) return;
        if (!picker.valid()) return notify(NEEDS_ONE);
        if (plan.exercises.some(x => x !== ex && same(x.name, name))) return notify('Diese Übung ist schon im Plan.');
        if (!same(name, ex.name) && sessions(name).length && !await confirmBox(`Für „${name}“ gibt es schon eine Historie. Zusammenlegen?`, 'Zusammenlegen')) return;
        rename(ex.name, name); setType(name, picker.type()); save(); render();
      })),
    picking && h('div', {className: 'deltext keep', textContent: 'Welchen Satz möchtest du löschen?'}),
    h('div', {className: 'lastline'},
      h('div', {className: 'muted', textContent: last ? `Zuletzt am ${day(last.date)}` : 'Noch kein Eintrag'}),
      !noteOf(ex.name) && button('+ Notiz', () => editNote(ex.name), 'addnote')),
    noteOf(ex.name) && noteLine(ex.name),
    sets.map((s, i) => rows[i] = h('div', picking ? {className: 'row pick keep', role: 'button', tabIndex: 0,
      ariaLabel: `Satz ${names[i]} löschen`, onclick: () => remove(i)} : {className: 'row'},
      // Bei einem Rekord zeigt der Knopf statt der Nummer den Stern.
      (b => { b.append(icon('star')); return b; })(warmButton(s, names[i], redraw)),
      last && h('span', {className: 'last', textContent: lastValue(matching(last.sets, sets, i), type)}),
      h('div', {className: 'fields'}, keys.map(key => field(i, key))),
      type.time && !picking && !past && watch(s, names[i]),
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
      !past && button('Pause', () => rest(data.restSeconds || 90))),
    h('div', {className: 'row tools'},
      button('+ Satz', () => { const p = sets.at(-1); sets.push({weight: p ? p.weight : '', reps: ''}); save(); render(); }),
      sets.length > 1 && (b => { b.prepend(pickIcon()); return b; })(button('Satz löschen', startPick, 'withicon')),
      h('div', {className: 'grow'}),
      !past && iconButton('bucket', 'Übung entfernen', async () => {
        if (!await confirmBox(`„${ex.name}“ aus dem Plan entfernen?`, 'Entfernen', true, 'Die Historie bleibt.')) return;
        plan.exercises = plan.exercises.filter(x => x.id !== ex.id);
        delete draft[ex.id]; save(); render();
      }, 'del')));
  mark();
  return card;
}

async function finish(plan, past) {
  const key = past ? `${plan.id}@${past}` : plan.id;
  if (data.drafts[key]) { stopWatches({[key]: data.drafts[key]}); save(); render(); }
  const draft = data.drafts[key] || {};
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
  // Nachträge liegen um die Mittagszeit; die Liste bleibt nach Datum sortiert.
  const date = past ? noon(past) + Date.now() % 36e5 : Date.now();
  data.workouts.push({id: id(), date, plan: plan.name, planId: plan.id, entries});
  data.workouts.sort((a, b) => a.date - b.date);
  const records = [...new Set(allRecords().filter(r => r.date === date).map(r => r.name))];
  if (!past) rest(0);
  delete data.drafts[key];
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
  const past = view.past;
  return [
    h('div', {className: 'topbar'}, button('‹ Zurück', back, 'back'),
      plan.exercises.length > 0 && button(past ? 'Nachtragen' : 'Training speichern', () => finish(plan, past), 'main')),
    past && h('div', {className: 'pastnote', textContent: `Nachtragen für ${day(noon(past))}`}),
    h('div', {className: 'title'}, h('h1', {textContent: plan.name}),
      !past && iconButton('pen', 'Plan umbenennen', async () => {
        const name = await ask('Neuer Name des Plans', plan.name);
        if (!name) return;
        // Ältere Trainings merken sich den Plan, damit „zuletzt“ erhalten bleibt.
        data.workouts.forEach(w => { if (w.plan === plan.name) w.planId ||= plan.id; });
        plan.name = name; save(); render();
      })),
    !past && h('div', {className: 'row'}, button(`Pausenlänge: ${data.restSeconds || 90} s`, async () => {
      const v = Number(await ask('Pause in Sekunden', data.restSeconds || 90, 'numeric'));
      if (v > 0 && v <= 900) { data.restSeconds = Math.round(v); save(); render(); }
    })),
    !past && plan.exercises.length > 1 && button('Reihenfolge ändern', () => {
      view.reorder = true;
      openLayer(() => { view.reorder = false; render(); scrollTo(0, 0); });
      render(); scrollTo(0, 0);
    }),
    plan.exercises.map(ex => exerciseCard(plan, ex, past)),
    exerciseForm(plan),
    !past && button('Plan löschen', async () => {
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
    !filter && data.plans.length > 0 && button('+ Training nachtragen', () => addPast(), 'past'),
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
