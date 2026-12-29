const {chromium,devices}=require('playwright'),http=require('http'),fs=require('fs');
const root=require('path').join(__dirname,'..');
const s=http.createServer((q,r)=>{const f=q.url.split('?')[0].slice(1)||'index.html';fs.readFile(root+'/'+f,(e,d)=>{if(e){r.statusCode=404;return r.end()}r.setHeader('content-type',f.endsWith('.js')?'text/javascript':f.endsWith('.html')?'text/html':'image/png');r.end(d)})});
const at=n=>new Date(2026,11,n,18).getTime(),set=(weight,reps)=>({weight,reps});
const ex=(...n)=>n.map(name=>({id:name,name}));
const data={drafts:{},plans:[{id:'p',name:'Push',exercises:ex('Dips','Brustpresse','Schulterdrücken','Trizeps')}],workouts:[
 {id:'a',date:at(22),plan:'Push',planId:'p',entries:[{name:'Schulterdrücken',sets:[set('30','10'),set('30','9')]}]},
 {id:'b',date:at(26),plan:'Push',planId:'p',entries:[{name:'Brustpresse',sets:[set('85','8')]},{name:'Curls',sets:[set('12','10')]}]},
 {id:'c',date:at(20),plan:'Alt',planId:'weg',entries:[{name:'Rudern',sets:[set('50','10')]}]}].sort((x,y)=>x.date-y.date)};
s.listen(0,async()=>{const b=await chromium.launch(),c=await b.newContext({...devices['iPhone 13'],serviceWorkers:'block'}),p=await c.newPage();
 const errs=[];p.on('pageerror',e=>errs.push(e.message));const ok=(c,t)=>console.log((c?'ok   ':'FAIL ')+t);
 await p.clock.setFixedTime(new Date(2026,11,27,12));
 await p.goto(`http://localhost:${s.address().port}/`);await p.evaluate(x=>localStorage.setItem('gym-data-v1',JSON.stringify(x)),data);await p.reload();
 const w=()=>p.waitForTimeout(300),btn=n=>p.getByRole('button',{name:n,exact:true}),store=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('gym-data-v1'))),
  names=()=>p.locator('#app .card h2').allTextContents().then(x=>x.join()),card=n=>p.locator('#app .card',{has:p.getByRole('heading',{name:n,exact:true})}),
  field=(n,i,k)=>p.getByLabel(`${n}, Satz ${i}, ${k}`),entries=async id=>(await store()).workouts.find(x=>x.id===id).entries,
  edit=async i=>{const d=p.locator('details.card').nth(i);if(!await d.evaluate(e=>e.open))await d.locator('summary').click();await d.getByRole('button',{name:'Training bearbeiten'}).click();await w()};
 await btn('Historie').click();await w();await edit(0);
 ok(await names()==='Dips,Brustpresse,Curls,Schulterdrücken,Trizeps'||await names()==='Dips,Brustpresse,Schulterdrücken,Trizeps,Curls','alle Übungen des Plans, planfremde bleibt: '+await names());
 ok(await p.getByText('Nicht eingetragen').count()===3,'fehlende gekennzeichnet');
 ok(await field('Schulterdrücken',2,'Gewicht').inputValue()==='','leere Sätze wie beim letzten Mal');
 await p.screenshot({path:__dirname+'/out/training-bearbeiten.png',fullPage:true});
 await btn('Änderungen speichern').click();await w();
 ok(JSON.stringify(await entries('b'))===JSON.stringify(data.workouts.find(x=>x.id==='b').entries),'ohne Eingabe bleibt alles gleich');
 await edit(0);await field('Schulterdrücken',1,'Gewicht').fill('32,5');await field('Schulterdrücken',1,'Wiederholungen').fill('8');
 await card('Trizeps').getByRole('button',{name:'+ Satz'}).click();await field('Trizeps',2,'Gewicht').fill('20');
 await btn('Änderungen speichern').click();await w();ok(await p.getByText('Unvollständige Sätze werden nicht gespeichert.').count()===1,'Rückfrage bei unvollständigem Satz');
 await btn('Abbrechen').click();await w();await field('Trizeps',2,'Wiederholungen').fill('12');
 await btn('Änderungen speichern').click();await w();
 const e=await entries('b');ok(e.length===4&&e.find(x=>x.name==='Schulterdrücken').sets.length===1&&e.find(x=>x.name==='Trizeps').sets[0].reps==='12','nachgetragen: '+JSON.stringify(e));
 ok(e.every(x=>!('missing' in x)),'keine Hilfsfelder gespeichert');ok((await store()).workouts.length===3,'kein zusätzliches Training');
 await edit(2);ok(await names()==='Rudern','Plan gelöscht: nur Eingetragenes');await btn('‹ Abbrechen').click();await w();
 await p.locator('details.card').nth(0).getByRole('button',{name:'Brustpresse'}).click();await w();await btn('Übung an diesem Tag bearbeiten').first().click();await w();
 ok(await p.locator('#app .card').count()===1&&await btn('+ Satz').count()===0,'einzelne Übung wie bisher');
 console.log('Fehler:',errs);await b.close();s.close()});
