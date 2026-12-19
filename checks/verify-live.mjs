import { chromium, webkit } from 'playwright';
import {readFile} from 'node:fs/promises';
const origin=new URL(process.env.SHIPSITE_URL).origin;
const engine=process.env.SHIPSITE_BROWSER;
const b=await ({chromium,webkit})[engine].launch();
const report={controls:[],downloads:[],overflow:[],consoleErrors:[],failedRequests:[]};
const check=(name,ok,detail='')=>{report.controls.push({name,ok:!!ok,detail});if(!ok)throw Error(`${name} ${detail}`)};
async function run(phone){
 const p=await b.newPage({viewport:phone?{width:390,height:844}:{width:1440,height:900},hasTouch:phone,isMobile:phone});
 p.setDefaultTimeout(8000);
 await p.addInitScript(()=>{delete Navigator.prototype.gpu;window.print=()=>window.printRequested=true});
 p.on('console',m=>{if(m.type()==='error'&&!/\[Report Only\]|delivered in report-only mode/i.test(m.text()))report.consoleErrors.push(m.text())});
 p.on('pageerror',e=>report.consoleErrors.push(String(e)));
 p.on('requestfailed',r=>{if(r.url().startsWith(origin))report.failedRequests.push([r.url(),r.failure()])});
 p.on('response',r=>{if(r.status()>=400&&r.url().startsWith(origin))report.failedRequests.push([r.url(),r.status()])});
 async function width(){const extra=await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth);if(extra>0)report.overflow.push([phone,p.url(),extra])}
 async function go(route){await p.goto(origin+route);await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(500);await p.waitForLoadState('networkidle');await width()}
 const btn=name=>p.getByRole('button',{name,exact:true});
 const click=name=>btn(name).click();
 const fill=async fields=>{for(const [key,value] of Object.entries(fields))await p.fill('#'+key,value)};
 const toggle=text=>p.locator('summary').filter({hasText:text}).click();
 const copy=()=>p.innerText('#copy');
 await go('/');
 check('blank',await p.locator('#copy,.exports').count()===0);
 await p.locator('#handover .ss-primary').evaluate(el=>el.click());
 check('missing details',await p.locator('#area:focus').count()&&await p.isVisible('#handover [role=alert]'));
 await fill({area:'Dock 4, outbound',date:'2026-12-18',shift:'Night'});
 await p.waitForTimeout(450);await width();
 check('live preview',(await copy()).includes('Dock 4, outbound'));
 if(!phone){const rects=await p.evaluate(()=>[...document.querySelectorAll('#area,#shift,#date,#handover .ss-primary,.exports button,#copy,#handover summary')].map(e=>[e.getBoundingClientRect().top,e.getBoundingClientRect().bottom]));check('desktop loop',rects.every(([y,b])=>y>=0&&b<=900),JSON.stringify(rects))}
 await toggle('Outgoing and incoming');await fill({outgoing:'Jon Evans',incoming:'Lea Field'});await toggle('Outgoing and incoming');
 await toggle('Status rows');await fill({object:'Conveyor B',status:'Stopped',note:'Isolation by maintenance. Do not restart until cleared.'});await p.check('#status-review');await click('Add status row');await fill({'object-1':'Scanner S2','status-1':'Available','note-1':'Battery replaced at 22:30'});
 await p.locator('#statuses .rowEdit button').last().click();check('delete status',!(await copy()).includes('Scanner'));await click('Undo deletion');check('undo',(await copy()).includes('Scanner'));await toggle('Status rows');
 await toggle('Open items');await fill({item:'Call carrier',owner:'Lea',next:'Confirm revised collection slot by 06:30'});await p.selectOption('#progress','open');await p.check('#task-review');await p.selectOption('#progress','progress');check('review reset',!await p.isChecked('#task-review'));await p.check('#task-review');await click('Add item');await fill({'item-1':'File receipt','owner-1':'Jon','next-1':'Signed at 21:50'});await p.selectOption('#progress-1','done');await p.locator('#items .rowEdit button').last().click();await click('Undo deletion');await toggle('Open items');
 await toggle('More options');await fill({title:'Outbound report',time:'05:55',notes:'Trailer 12 moved to bay 2.\nUse the "west" entrance <desk>.'});await p.selectOption('#extra-statuses','1');await p.selectOption('#extra-tasks','2');await width();
 await click('Save draft');await click('Load draft');await click('Replace current log');await toggle('More options');
 const text=await copy();check('complete sheet',['Jon Evans','Lea Field','Conveyor B','Scanner S2','Call carrier','File receipt','In progress','Done','05:55','<desk>','Reviewed'].every(x=>text.includes(x))&&await p.locator('#copy .writing').count()===3);
 if(phone){await p.locator('a[href="#copy"]').click();await p.locator('a[href="#area"]').click()}
 await click('Print log (PDF option)');check('print',await p.evaluate(()=>window.printRequested));
 for(const kind of ['HTML','CSV']){
 const [file]=await Promise.all([p.waitForEvent('download'),click('Download '+kind)]);
 const raw=await readFile(await file.path()),s=raw.toString();const type=kind==='HTML'?'<!doctype html>':'\ufeff"Log title"';
 const ok=file.suggestedFilename().endsWith('.'+kind.toLowerCase())&&s.startsWith(type)&&s.includes('File receipt')&&s.includes('Call carrier')&&s.includes('Scanner S2')&&(kind==='HTML'?s.includes('&lt;desk&gt;')&&!s.includes('<script'):s.includes('""west""')&&s.includes('"Dock 4, outbound"'));
 report.downloads.push({name:kind,ok,type,bytes:raw.length});check(kind,ok,s.slice(0,55));
 if(kind==='HTML'){
  const offline=await b.newContext({offline:true}),sheet=await offline.newPage();
  await sheet.setContent(s);
  const rendered=await sheet.locator('body').innerText();
  check('offline sheet',['Outbound report','Scanner S2','File receipt','Call carrier','Reviewed','Lea Field','<desk>'].every(x=>rendered.includes(x))&&await sheet.locator('script, form').count()===0,rendered.slice(0,90));
  await offline.close();
 }
 }
 await p.waitForTimeout(1000);await p.reload();await p.waitForSelector('#copy');check('restore',(await copy())===text);
 await toggle('More options');await click('Start next shift');await click('Cancel');await click('Start next shift');await p.check('.confirm input');await click('Replace current log');const carried=await copy();check('carry',carried.includes('Call carrier')&&!carried.includes('File receipt')&&!carried.includes('Conveyor B')&&!await p.isChecked('#task-review'));
 await click('Clear draft');await p.locator('.confirm button').first().click();check('clear',!await p.isVisible('#copy')&&await p.inputValue('#area')==='');
 await click('Try a shift example');check('example',(await copy()).includes('Late collection')&&(await copy()).includes('Label printer P3')&&!(await btn('Try a shift example').isVisible()));
 await p.waitForTimeout(1000);
 for(const path of ['about','cookies','privacy','terms','refund','pricing','contact']){await go('/'+path+'/');if(path==='pricing')check('pricing',await p.isVisible('.freeSheet a.primaryLink')&&await p.isVisible('table'))}
 if(!phone){await fill({email:'test@example.com',message:'Free Log Maker automated contact form test. No reply needed.'});await click('Send message');await p.locator('[data-shipsite-status]').filter({hasText:'stored'}).waitFor();check('contact',await p.inputValue('#message')==='')}
 await p.waitForTimeout(1000);await p.close();
}
try{await run(false);if(engine==='chromium')await run(true)}catch(e){report.controls.push({name:'flow',ok:false,detail:String(e.stack).slice(0,650)})}finally{await b.close()}
console.log('VERIFY_LIVE '+JSON.stringify(report));if(report.controls.some(c=>!c.ok)||report.consoleErrors.length||report.overflow.length||report.failedRequests.length)process.exitCode=1;
