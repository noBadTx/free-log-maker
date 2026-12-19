export type Words = Record<string,string>
export const meta = ['area','date','shift','outgoing','incoming','time','notes'] as const
export const groups = ['statuses','tasks'] as const
export type Group = typeof groups[number]
export const columns = { statuses:['object','status','note'],tasks:['item','owner','next','progress'] } as const
export type Row = {object:string;status:string;note:string;item:string;owner:string;next:string;progress:string;reviewed:boolean}
export type Log = Record<typeof meta[number]|'title',string> & Record<Group, Row[]> & {extra:Record<Group,number>}
export function blankRow():Row {return {object:'',status:'',note:'',item:'',owner:'',next:'',progress:'',reviewed:false}}
export function blank():Log {return {area:'',date:'',shift:'',outgoing:'',incoming:'',time:'',notes:'',title:'',statuses:[blankRow()],tasks:[blankRow()],extra:{statuses:0,tasks:0}}}
export function populated(row:Row,g:Group){return columns[g].some(k=>row[k].trim())}
export function used(log:Log){return log.title.trim() || meta.some(k=>log[k].trim()) || groups.some(g=>log[g].some(r=>populated(r,g)))}
export function nextLog(log:Log){
 const next=blank();next.title=log.title;next.area=log.area
 const keep=log.tasks.filter(r=>populated(r,'tasks')&&r.progress!=='done').map(r=>({...r,reviewed:false}))
 if(keep.length) next.tasks=keep
 return next
}
export const storageKey='handover.v1'
export function decode(raw:string|null):Log {
 if(raw===null)return blank()
 const d:Log=JSON.parse(raw)
 if([...meta,'title' as const].some(k=>typeof d[k]!=='string')||groups.some(g=>!Number.isInteger(d.extra[g])||d.extra[g]<0||d.extra[g]>50||!Array.isArray(d[g])||!d[g].length||d[g].some(r=>typeof r.reviewed!=='boolean'||columns[g].some(k=>typeof r[k]!=='string')||!['','open','progress','done'].includes(r.progress))))throw Error('format')
 return d
}
export function progress(r:Row,t:Words){return r.progress==='progress'?t.inProgress:r.progress==='done'?t.done:r.progress==='open'?t.open:t.unset}
export function csv(d:Log,t:Words){
 const lines=[[t.title,...meta.map(k=>t[k]),t.rowType,...[...columns.statuses,...columns.tasks].map(k=>t[k]),t.reviewed]]
 for(const g of groups)for(const r of d[g].filter(r=>populated(r,g))){
 lines.push([d.title,...meta.map(k=>d[k]),t[g],...columns.statuses.map(k=>g==='statuses'?r[k]:''),...columns.tasks.map(k=>g==='tasks'?k==='progress'?progress(r,t):r[k]:''),r.reviewed?t.reviewed:t.unreviewed])
 }
 if(lines.length===1)lines.push([d.title,...meta.map(k=>d[k]),t.details,...Array(8).fill('')])
 return '\ufeff'+lines.map(line=>line.map(value=>'"'+(/^(?:\s*[=@+\-]|[\r\n\t])/.test(value)?"'":'')+value.replaceAll('"','""')+'"').join(',')).join('\r\n')
}
export function download(kind:'csv'|'html',d:Log,t:Words){
 const heading=(d.title.trim()||t.defaultTitle).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
 const body=kind==='csv'?csv(d,t):`<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${heading}</title><style>body{max-width:52rem;margin:auto;padding:1rem;font:16px/1.55 system-ui;color:#082d40;overflow-wrap:anywhere}h2,h3{color:#005779}b{margin-right:.5em}.entry{padding:.65em 0;border-bottom:1px solid #517482;break-inside:avoid}.entry div{white-space:pre-wrap}.writing{min-height:6em}h2,h3{break-after:avoid}</style><main>${document.querySelector('[data-log-sheet]')!.innerHTML}</main></html>`
 const url=URL.createObjectURL(new Blob([body],{type:`text/${kind};charset=utf-8`}))
 const a=document.createElement('a'); a.href=url
 a.download=[d.title.trim()||t.defaultTitle,d.date,d.shift].filter(Boolean).map(v=>v.replace(/[^\p{L}\p{N}_-]+/gu,'-').slice(0,42)).join('_')+'.'+kind
 document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),30000)
}
