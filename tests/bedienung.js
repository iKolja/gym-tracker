const {chromium,devices}=require('playwright'),http=require('http'),fs=require('fs');
const root=require('path').join(__dirname,'..'),S=__dirname+'/out';
const srv=http.createServer((q,r)=>{const f=q.url.split('?')[0].slice(1)||'index.html';fs.readFile(root+'/'+f,(e,d)=>{if(e){r.statusCode=404;return r.end()}r.setHeader('content-type',f.endsWith('.js')?'text/javascript':f.endsWith('.html')?'text/html':'application/octet-stream');r.end(d)})});
const at=n=>new Date(2026,11,n,18).getTime();
const set=(weight,reps,warm)=>({weight,reps,...(warm&&{warm:true})});
const data={plans:[{id:'p',name:'Push',exercises:[{id:'e',name:'Brustpresse'},{id:'f',name:'Rudern'}]},{id:'q',name:'Pull',exercises:[{id:'g',name:'Latzug'}]}],drafts:{},workouts:[
 {id:'w1',date:at(14),plan:'Push',entries:[{name:'Brustpresse',sets:[set('75','10')]},{name:'Rudern',sets:[set('50','10')]}]},
 {id:'w2',date:at(22),plan:'Pull',entries:[{name:'Latzug',sets:[set('40','10')]}]},
 {id:'w3',date:at(24),plan:'Push',entries:[{name:'Brustpresse',sets:[set('40','12',1),set('80','10'),set('80','9')]},{name:'Rudern',sets:[set('50','12')]}]}]};
srv.listen(0,async()=>{
 const url=`http://localhost:${srv.address().port}/`;
 const b=await chromium.launch(),c=await b.newContext({...devices['iPhone 13'],serviceWorkers:'block'}),p=await c.newPage();
 const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>m.type()==='error'&&!/favicon|404/.test(m.text())&&errs.push(m.text()));
 p.on('dialog',d=>{errs.push('BROWSERDIALOG '+d.message());d.dismiss()});
 await p.clock.setFixedTime(new Date(2026,11,27,12));
 const ok=(c,t)=>console.log((c?'ok   ':'FAIL ')+t);
 const btn=n=>p.getByRole('button',{name:n,exact:true});
 const wait=()=>p.waitForTimeout(250);
 const back=async()=>{await p.evaluate(()=>history.back());await wait()};
 const h1=()=>p.locator('#app h1').first().textContent();
 const overlay=()=>p.locator('.overlay').count();
 const store=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('gym-data-v1')));
 const shot=n=>p.screenshot({path:`${S}/${n}.png`});
 await p.goto(url);await p.evaluate(x=>localStorage.setItem('gym-data-v1',JSON.stringify(x)),data);await p.reload();

 const run=()=>p.locator('button.plan.running').count();
 ok(await run()===0,'ohne Eintrag kein Streifen');
 await p.locator('button.plan').first().click();await wait();
 await p.locator('#app input[data-key=reps]').first().fill('8');await btn('Historie').click();await wait();await btn('Pläne').click();await wait();
 ok(await run()===1&&(await p.locator('button.plan.running').textContent()).startsWith('Push'),'Streifen am laufenden Plan');await shot('o-home');
 const row=p.locator('button.plain').first();await row.scrollIntoViewIfNeeded();await wait();await row.click();await wait();
 const r=await row.boundingBox(),bx=await p.locator('.bubble').boundingBox();
 ok(Math.abs((r.y+r.height/2)-(bx.y+bx.height/2))<1.5&&Math.abs((r.x+r.width/2)-(bx.x+bx.width/2))<1.5,'Datum mittig auf der Zeile');await shot('o-rec');await back();
 await p.locator('button.dot.star').scrollIntoViewIfNeeded();await wait();await p.locator('button.dot.star').click();await wait();
 const s=await p.locator('button.dot.star').boundingBox(),sb=await p.locator('.bubble').boundingBox();ok(sb.y>=s.y+s.height,'Stern-Kästchen weiter darunter');await back();
 await p.locator('button.plan').first().click();await wait();await btn('Training speichern').click();await wait();
 if(await overlay()){await btn('Speichern').click();await wait();}
 await btn('Pläne').click();await wait();ok(await run()===0,'nach Speichern weg');
 console.log('Fehler:',errs);await b.close();srv.close()});
