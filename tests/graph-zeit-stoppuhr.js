const {chromium,devices}=require('playwright'),http=require('http'),fs=require('fs');
const root=require('path').join(__dirname,'..'),S=__dirname+'/out';
const srv=http.createServer((q,r)=>{const f=q.url.split('?')[0].slice(1)||'index.html';fs.readFile(root+'/'+f,(e,d)=>{if(e){r.statusCode=404;return r.end()}r.setHeader('content-type',f.endsWith('.js')?'text/javascript':f.endsWith('.html')?'text/html':'application/octet-stream');r.end(d)})});
const at=n=>new Date(2026,11,n,18).getTime();
const set=(weight,reps,x={})=>({weight,reps,...x});
const data={types:{'klimmzüge':{weight:'extra',reps:true,dist:false,time:true,faster:true},laufen:{weight:null,reps:false,dist:true,time:true,faster:true}},
 plans:[{id:'p',name:'Push',exercises:[{id:'e',name:'Brustpresse'},{id:'k',name:'Klimmzüge'},{id:'l',name:'Laufen'}]}],drafts:{},workouts:[
 {id:'a',date:at(23),plan:'Push',entries:[{name:'Brustpresse',sets:[set('40','12',{warm:true}),set('80','10'),set('80','9')]},{name:'Klimmzüge',sets:[set('5','8',{time:'0:45'})]},{name:'Laufen',sets:[set('','',{dist:'5',time:'30:00'})]}]},
 {id:'b',date:at(25),plan:'Push',entries:[{name:'Brustpresse',sets:[set('80','11')]},{name:'Klimmzüge',sets:[set('5','10',{time:'0:45'})]}]}]};
srv.listen(0,async()=>{
 const url=`http://localhost:${srv.address().port}/`;
 const b=await chromium.launch(),c=await b.newContext({...devices['iPhone 13'],serviceWorkers:'block'}),p=await c.newPage();
 const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>m.type()==='error'&&!/favicon|404/.test(m.text())&&errs.push(m.text()));
 await p.clock.install({time:new Date(2026,11,27,12)});
 const ok=(c,t)=>console.log((c?'ok   ':'FAIL ')+t);
 const btn=n=>p.getByRole('button',{name:n,exact:true});
 const wait=()=>p.waitForTimeout(250);
 const store=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('gym-data-v1')));
 const shot=n=>p.screenshot({path:`${S}/${n}.png`});
 await p.goto(url);await p.evaluate(x=>localStorage.setItem('gym-data-v1',JSON.stringify(x)),data);await p.reload();
 const openPlan=async()=>{await btn('Pläne').click();await wait();await p.locator('button.plan').first().click();await wait()};
 const card=n=>p.locator('.card',{has:p.getByRole('heading',{name:n,exact:true})});
 const L=(e,i,f)=>p.getByLabel(`${e}, Satz ${i}, ${f}`,{exact:true});
 await openPlan();
 // Zeitfeld
 await L('Klimmzüge',1,'Minuten').click();await p.keyboard.type('1');await L('Klimmzüge',1,'Sekunden').click();await p.keyboard.type('30');
 let d=(await store()).drafts.p.k[0];ok(d.time==='1:30','Zeitfeld speichert 1:30 ('+d.time+')');
 await L('Klimmzüge',1,'Sekunden').fill('90');await L('Brustpresse',1,'Wiederholungen').click();await wait();
 console.log(await L('Klimmzüge',1,'Minuten').inputValue(),await L('Klimmzüge',1,'Sekunden').inputValue(),JSON.stringify((await store()).drafts.p.k[0]));ok(await L('Klimmzüge',1,'Minuten').inputValue()==='2'&&await L('Klimmzüge',1,'Sekunden').inputValue()==='30','1:90 wird 2:30');
 await L('Klimmzüge',1,'Minuten').fill('');await L('Klimmzüge',1,'Sekunden').fill('');await L('Brustpresse',1,'Wiederholungen').click();await wait();
 ok((await store()).drafts.p.k[0].time==='','leeres Zeitfeld');
 // Einheit
 const unit=(e,i,f)=>L(e,i,f).locator('xpath=../i').isVisible();
 ok(!await unit('Brustpresse',1,'Gewicht'),'leeres Feld ohne Einheit');
 await L('Brustpresse',1,'Gewicht').fill('82,5');await L('Brustpresse',1,'Wiederholungen').fill('10');
 ok(await unit('Brustpresse',1,'Gewicht')&&await unit('Brustpresse',1,'Wiederholungen'),'Einheit im ausgefüllten Feld');
 ok(await card('Brustpresse').locator('.row.pr').count()===1,'PR Gewicht');
 // Stoppuhr
 await card('Laufen').getByRole('button',{name:'Stoppuhr für Satz 1 starten'}).click();await wait();
 await p.clock.fastForward('12:47');await p.clock.runFor(600);
 ok(/^12:4[789]$/.test(await L('Laufen',1,'Minuten').inputValue()+':'+await L('Laufen',1,'Sekunden').inputValue()),'Stoppuhr läuft im Feld');
 await p.reload();await openPlan();ok(await card('Laufen').locator('.tf.running').count()===1,'läuft nach Neuladen weiter');
 await card('Laufen').scrollIntoViewIfNeeded();await shot('s-uhr');
 await card('Laufen').getByRole('button',{name:'Stoppuhr für Satz 1 stoppen'}).click();await wait();
 d=(await store()).drafts.p.l[0];ok(!d.started&&/^12:/.test(d.time),'gestoppte Zeit eingetragen '+d.time);
 await L('Laufen',1,'Minuten').fill('28');await L('Laufen',1,'Distanz').fill('5');ok((await store()).drafts.p.l[0].time.startsWith('28:'),'Zeit nachträglich änderbar');
 // Speichern bei laufender Uhr
 await L('Klimmzüge',1,'Wiederholungen').fill('10');await L('Klimmzüge',1,'Gewicht').fill('10');
 await card('Klimmzüge').getByRole('button',{name:'Stoppuhr für Satz 1 starten'}).click();await wait();await p.clock.fastForward('00:38');
 ok(await p.locator('.topbar button.main').count()===1,'Speichern vorhanden');
 await shot('s-plan');
 await btn('Training speichern').click();await wait();
 if(await p.locator('.dialog').count()){console.log(await p.locator('.dialog').textContent());await btn('Speichern').click();await wait()}
 const w=(await store()).workouts.at(-1);const k=w.entries.find(e=>e.name==='Klimmzüge').sets[0];
 ok(/^0:(38|39)$/.test(k.time)&&!k.started&&k.weight==='10','laufende Uhr beim Speichern übernommen '+k.time);
 console.log((await p.locator('#app').innerText()).split('\n').slice(0,3).join(' / '));
 // Schalter
 const hist=async n=>{await btn('Historie').click();await wait();await btn(n).first().click();await wait()};
 await hist('Klimmzüge');
 ok((await p.locator('.seg button').allTextContents()).join()==='Wdh.,+kg,Zeit','drei Stellungen');await shot('s-wdh');
 await btn('+kg').click();await wait();await shot('s-kg');await btn('Zeit').click();await wait();await shot('s-zeit');
 ok((await p.locator('#app').innerText()).includes('schneller ist oben'),'schneller oben');
 ok(await p.locator('.prstar').count()===2,'Sterne '+await p.locator('.prstar').count());
 await hist('Brustpresse');ok((await p.locator('.seg button').allTextContents()).join()==='kg,Wdh.'&&await p.locator('.seg button.on').textContent()==='kg','kg voreingestellt');await shot('s-brust');
 await btn('Wdh.').click();await wait();await shot('s-brust-wdh');
 await p.locator('button[aria-label^="Zeitraum"]').click();await wait();await p.getByRole('menuitemradio',{name:'30 Tage'}).click();await wait();
 await btn('‹').count();await p.locator('.chart svg').first().click({position:{x:290,y:150}});await wait();await shot('s-30');
 await p.reload();await hist('Brustpresse');
 ok(await p.locator('.seg button.on').textContent()==='Wdh.'&&await p.locator('button[aria-label="Zeitraum: 30 Tage"]').count()===1,'Schalter und Zeitraum gemerkt');
 await hist('Klimmzüge');ok(await p.locator('.seg button.on').textContent()==='Zeit'&&await p.locator('button[aria-label="Zeitraum: 30 Tage"]').count()===1,'je Übung / für alle');
 await hist('Laufen');ok((await p.locator('.seg button').allTextContents()).join()==='km,Zeit','Distanz und Zeit');
 // Scrollen zu länger/schneller bei verkleinertem Sichtfeld (Tastatur)
 await openPlan();await p.setViewportSize({width:390,height:380});
 const name=p.getByPlaceholder('Neue Übung hinzufügen');await name.click();
 await p.locator('.newex').getByRole('button',{name:'Zeit',exact:true}).click();await p.clock.runFor(1000);await p.waitForTimeout(800);
 const bb=await p.locator('.newex').getByRole('button',{name:'schneller'}).boundingBox(),nav=(await p.locator('nav').boundingBox()).y;
 ok(bb.y+bb.height<=nav,'länger/schneller sichtbar '+Math.round(bb.y+bb.height)+'/'+Math.round(nav));
 // Bearbeiten eines Trainings
 await p.setViewportSize({width:390,height:844});await hist('Klimmzüge');await btn('Übung an diesem Tag bearbeiten').first().click();await wait();await shot('s-edit');
 await btn('Änderungen speichern').click();await wait();ok((await store()).workouts.at(-1).entries.find(e=>e.name==='Klimmzüge').sets[0].time===k.time,'Bearbeiten erhält Zeit');
 console.log('Fehler:',errs);await b.close();srv.close()});
