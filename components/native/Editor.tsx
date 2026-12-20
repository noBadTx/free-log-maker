'use client'
import {useState,useEffect,useRef} from 'react'
import {Field,Fields,PrimaryAction,ToolFrame} from '@/components/Layout'
import {track} from '@/lib/shipsite-events'
import {blank,blankRow,columns,decode,download,groups,meta,nextLog,populated,progress,storageKey,used,type Log,type Group,type Row,type Words} from './log'

function Sheet({d,t}:{d:Log;t:Words}){
 return <article data-tool-output="" id="copy" data-log-sheet="">
 <h2 className="text-heading">{d.title.trim()||t.defaultTitle}</h2>
 <div className="entry">{meta.map(k=>d[k].trim()?<div key={k}><b>{t[k]}: </b>{d[k]}</div>:null)}</div>
 {groups.map(g=>{
 const rows=d[g].filter(r=>populated(r,g))
 return rows.length+d.extra[g] ? <section key={g}><h3>{t[g]}</h3>{rows.map((r,i)=><div className="entry" key={i}>{columns[g].map(k=>r[k].trim()||k==='progress'?<div key={k}><b>{t[k]}: </b>{k==='progress'?progress(r,t):r[k]}</div>:null)}<div className={r.reviewed?'checked':''}>{r.reviewed?t.reviewed:t.unreviewed}</div></div>)}{Array.from({length:d.extra[g]},(_,i)=><div className="entry writing" key={'e'+i}>{columns[g].map(k=><div key={k}>{t[k]}: </div>)}<div>□ {t.reviewed}</div></div>)}</section>:null
 })}</article>
}
export function Editor({t}:{t:Words}){
 const [d,set]=useState(blank), [problem,warn]=useState(''), [message,say]=useState(''), [action,ask]=useState(''),[kept,confirm]=useState(false), [error,alert]=useState('')
 const [undo,remember]=useState<{g:Group,r:Row,i:number,sole:boolean}|null>(null)
 const raw=useRef<string|null>(null),dirty=useRef(false),current=useRef(d)
 const ready=!!used(d)
 function restore(initial=false){
 try{const value=localStorage.getItem(storageKey); if(!initial&&!value){say(t.none);return}
 const data=decode(value);raw.current=value;current.current=data;set(data);dirty.current=false;warn('');remember(null);if(!initial)say(t.loaded)
 }catch{warn('bad')}
 }
 function store(data:Log,force=false,clear=false){
 try{
 const value=clear?null:JSON.stringify(data)
 if(!force&&raw.current!==localStorage.getItem(storageKey)){warn('conflict');return false}
 if(value===null)localStorage.removeItem(storageKey);else localStorage.setItem(storageKey,value)
 raw.current=value;dirty.current=false;warn('');return true
 }catch{warn('failed');return false}
 }
 useEffect(()=>{
 restore(true)
 const change=(e:StorageEvent)=>{if((!e.key||e.key===storageKey)&&raw.current!==e.newValue)warn('conflict')}
 const flush=()=>{if(dirty.current)store(current.current)}
 window.addEventListener('storage',change);window.addEventListener('pagehide',flush)
 return ()=>{window.removeEventListener('storage',change);window.removeEventListener('pagehide',flush)}
 },[])
 useEffect(()=>{if(!dirty.current||problem)return;const id=setTimeout(()=>store(d),250);return ()=>clearTimeout(id)},[d,problem])
 function update(p:Partial<Log>){
 const data={...d,...p};current.current=data;dirty.current=true;set(data);say('');ask('');confirm(false);alert('')
 if(!ready&&used(data)){track('task_start',{tool:'handover'});track('task_complete',{tool:'handover'})}
 }
 function example(){
 if(ready||problem)return
 remember(null)
 update({...blank(),title:t.sampleTitle,area:t.sampleArea,date:'2026-12-18',shift:t.sampleShift,outgoing:t.sampleLead,incoming:t.sampleOwner,time:'05:50',statuses:[{...blankRow(),object:t.sampleObject,status:t.sampleStatus,note:t.sampleNote}],tasks:[{...blankRow(),item:t.sampleItem,owner:t.sampleOwner,next:t.sampleNext,progress:'open'}]})
 }
 function act(which:string){ask(which);confirm(false);say('')}
 function proceed(){
 if(action==='load'){restore();ask('');return}
 if(action==='overwrite'){if(store(d,true))say(t.saved);ask('');return}
 const clear=action==='clear', data=clear?blank():nextLog(d)
 if(store(data,false,clear)){set(data);current.current=data;remember(null);ask('');say(clear?t.cleared:t.carried);document.getElementById('area')?.focus()}
 }
 function exportLog(kind:'csv'|'html'|'print'){
 if(!ready){alert(t.missing);document.getElementById('area')?.focus();return}
 alert('');try{if(kind==='print')window.print();else download(kind,d,t)}catch{alert(t.exportError)}
 }
 function field(k:typeof meta[number]|'title',type='text'){
 const props={id:k,'data-tool-input':k,value:d[k],placeholder:t[k+'Hint'],onChange:(e:{target:{value:string}})=>update({[k]:e.target.value})}
 return <Field label={t[k]} htmlFor={k} key={k}>{k==='notes'?<textarea {...props}/>:<input {...props} type={type}/>}</Field>
 }
 function editor(g:Group){
 const tasks=g==='tasks'
 function add(){const n=d[g].length;update({[g]:[...d[g],blankRow()]});requestAnimationFrame(()=>document.getElementById(columns[g][0]+'-'+n)?.focus())}
 return <details key={g} id={tasks?'items':'statuses'}><summary>{t[g]}</summary>
 {d[g].map((r,i)=>{
 const suffix=i?'-'+i:''
 function edit(changes:Partial<Row>){const rows=[...d[g]];rows[i]={...r,...changes};if(changes.reviewed===undefined||!populated(rows[i],g))rows[i].reviewed=false;update({[g]:rows})}
 function remove(){const rows=d[g].filter((_,n)=>n!==i);remember({g,r,i,sole:!rows.length});update({[g]:rows.length?rows:[blankRow()]})}
 return <div className="rowEdit" key={i}><Fields columns={2}>{columns[g].map(k=>{
 const id=k+suffix,props={id,value:r[k],onChange:(e:{target:{value:string}})=>edit({[k]:e.target.value})}
 return <Field key={k} htmlFor={id} label={t[k]}>{k==='progress'?<select {...props}><option value="">{t.unset}</option><option value="open">{t.open}</option><option value="progress">{t.inProgress}</option><option value="done">{t.done}</option></select>:k==='note'||k==='next'?<textarea {...props}/>:<input {...props}/>}</Field>
 })}</Fields><div className="ss-cluster"><label><input id={(tasks?'task':'status')+'-review'+suffix} type="checkbox" checked={r.reviewed} disabled={!populated(r,g)} onChange={e=>edit({reviewed:e.target.checked})}/> {t.reviewed}</label><button type="button" onClick={remove}>{t.remove}</button></div></div>
 })}
 <div className="ss-cluster"><button type="button" onClick={add}>{tasks?t.addTask:t.addStatus}</button>{undo?.g===g&&<button type="button" onClick={()=>{const rows=[...d[g]];rows.splice(undo.i,undo.sole&&!populated(rows[0],g)?1:0,undo.r);update({[g]:rows});remember(null)}}>{t.undo}</button>}</div></details>
 }
 const options=<>
 {field('date','date')}
 {!ready&&!problem&&JSON.stringify(d)===JSON.stringify(blank())&&<div className="ss-cluster"><button type="button" data-shipsite-example="handover" onClick={example}>{t.example}</button><small data-shipsite-example-credit="handover">{t.exampleCredit}</small></div>}
 <details><summary>{t.leads}</summary><Fields columns={2}>{field('outgoing')}{field('incoming')}</Fields></details>
 <Fields columns={2}>{field('title')}{field('time','time')}</Fields>{field('notes')}
 <Fields columns={2}>{groups.map(g=><Field key={g} label={g==='statuses'?t.extraStatus:t.extraTask} htmlFor={'extra-'+g}><select id={'extra-'+g} value={d.extra[g]} onChange={e=>update({extra:{...d.extra,[g]:Number(e.target.value)}})}>{Array.from({length:11},(_,i)=><option key={i}>{i}</option>)}</select></Field>)}</Fields>
 <p>{t.local}</p><div className="ss-cluster"><button onClick={()=>{act('');if(store(d))say(t.saved)}}>{t.save}</button><button onClick={()=>act('load')}>{t.load}</button>{ready&&<button onClick={()=>act('start')}>{t.start}</button>}<button onClick={()=>act('clear')}>{t.clear}</button></div>
 {action&&action!=='overwrite'&&<div className="confirm"><p>{action==='start'?t.retain:action==='clear'?t.confirmClear:t.confirmLoad}</p>{action==='start'&&<label><input type="checkbox" checked={kept} onChange={e=>confirm(e.target.checked)}/> {t.copied}</label>}<div className="ss-cluster"><button disabled={action==='start'&&!kept} onClick={proceed}>{action==='clear'?t.clear:t.replace}</button><button onClick={()=>act('')}>{t.cancel}</button></div></div>}<p role="status">{message}</p></>
 return <div data-capability="handover" data-operation="handover" data-state={ready?'ready':'idle'}><ToolFrame label={t.edit} id="handover" optionsLabel={t.options} options={options} input={<>
 <h2 className="text-heading">{t.edit}</h2><Fields columns={2}>{field('area')}{field('shift')}</Fields>
 {groups.map(editor)}
 {ready?<PrimaryAction onClick={()=>exportLog('print')}>{t.print}</PrimaryAction>:<PrimaryAction onClick={()=>document.getElementById("area")?.focus()}>{t.enter}</PrimaryAction>}
 {error&&<p role="alert">{error}</p>}
 {ready&&<div className="ss-cluster exports"><button data-shipsite-export="html" onClick={()=>exportLog('html')}>{t.html}</button><button data-shipsite-export="csv" onClick={()=>exportLog('csv')}>{t.csv}</button><a className="jump" href="#copy">{t.preview}</a></div>}
 {problem&&<aside role="alert">{t[problem]} <button onClick={()=>{if(problem==='failed'){store(d)}else if(action==='overwrite')proceed();else act('overwrite')}}>{problem==='failed'?t.retry:action==='overwrite'?t.replace:t.overwrite}</button>{action==='overwrite'&&<button onClick={()=>act('')}>{t.cancel}</button>}</aside>}
 </>} result={ready?<><Sheet d={d} t={t}/><a className="jump" href="#area">{t.back}</a></>:null}/></div>
}
