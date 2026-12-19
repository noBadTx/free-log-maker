import {Section, Faq, Points} from '../Layout'
import type {PageContent,PageSection} from '../../lib/content'
export function Copy({text}:{text:string}){return <>{text.split(/\n+/).filter(Boolean).map((line,i)=><p key={i}>{line.split(/(\[[^\]]+\]\([^)]+\))/).map((part,j)=>{const m=part.match(/^\[([^\]]+)\]\(([^)]+)\)$/);return m?<a key={j} href={m[2]}>{m[1]}</a>:part})}</p>)}</>}
export function Entry({s}:{s:PageSection}){return <><Copy text={s.body}/>{s.items?.length?<Points items={s.items}/>:null}{s.steps?.length?<Points ordered items={s.steps}/>:null}</>}
export function Questions({content,title}:{content:PageContent;title:string}){return content.faq?.length?<Section title={title} id="faq"><Faq items={content.faq}/></Section>:null}
