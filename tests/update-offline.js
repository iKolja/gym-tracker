const {chromium,devices}=require('playwright'),http=require('http'),fs=require('fs'),cp=require('child_process');
const root=require('path').join(__dirname,'..');// "Alt" ist der Stand vor der letzten Änderung an sw.js.
const rev=cp.execSync(`git -C ${root} log -2 --format=%H -- sw.js`).toString().trim().split('\n').pop();
const old=f=>cp.execSync(`git -C ${root} show ${rev}:${f}`);
const cache=fs.readFileSync(root+'/sw.js','utf8').match(/gym-v\d+/)[0];
let mode='old';
const s=http.createServer((q,r)=>{const f=q.url.split('?')[0].slice(1)||'index.html';const send=d=>{r.setHeader('content-type',f.endsWith('.js')?'text/javascript':f.endsWith('.html')?'text/html':f.endsWith('.webmanifest')?'application/manifest+json':'image/png');r.end(d)};
 if(mode==='old'||(mode==='oldhtml'&&f==='index.html'))return send(old(f));fs.readFile(root+'/'+f,(e,d)=>{if(e){r.statusCode=404;return r.end()}send(d)})});
const data={drafts:{},plans:[{id:'p',name:'Push',exercises:[{id:'e',name:'Brustpresse'}]}],workouts:[]};
s.listen(0,async()=>{const url=`http://localhost:${s.address().port}/`;const b=await chromium.launch(),c=await b.newContext({...devices['iPhone 13']}),p=await c.newPage();
 const errs=[];p.on('pageerror',e=>errs.push(e.message));const ok=(c,t)=>console.log((c?'ok   ':'FAIL ')+t);
 const styled=async()=>{await p.locator('button.plan').first().click();await p.waitForTimeout(300);const r=await p.evaluate(()=>{const f=document.querySelector('.fields');return new Set([...f.children].map(x=>x.getBoundingClientRect().top)).size});await p.locator('#tab-plans').click();await p.waitForTimeout(300);return r===1};
 await p.goto(url);await p.evaluate(x=>localStorage.setItem('gym-data-v1',JSON.stringify(x)),data);await p.reload();await p.evaluate(()=>navigator.serviceWorker.ready);await p.waitForTimeout(800);
 mode='new';await p.reload();await p.waitForTimeout(1500);await p.reload();await p.waitForTimeout(800);ok(await styled(),'Update von alter Version');
 ok((await p.evaluate(()=>caches.keys())).join()===cache,'neuer Zwischenspeicher');
 await c.setOffline(true);await p.reload();await p.waitForTimeout(800);ok(await styled(),'offline mit Design');await c.setOffline(false);
 mode='oldhtml';await p.reload();await p.waitForTimeout(800);ok(await styled(),'altes index.html + neue App');
 console.log('Fehler:',errs);await b.close();s.close()});
