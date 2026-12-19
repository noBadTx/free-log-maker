import {HeroTool, Section, Faq} from '../Layout'
import type {NativeRouteProps} from './registry'
import {SiteHeader, SiteFooter} from '../site/SiteChrome'
import {uiStringsFor} from '../../lib/ui-strings'
import {Editor} from './Editor'
import {Entry,Copy,Questions} from './Reading'

export default function HomePage({route,config,content}:NativeRouteProps){
 const t=uiStringsFor(config.language)
 return <><SiteHeader route={route} config={config}/><main id="main"><HeroTool id="editor" title={content.h1}><Editor t={t}/></HeroTool><div className="reading"><div className="answer"><Copy text={content.heroText}/></div>
 {content.sections.map(s=><Section id={s.id==="editor"?"editor-guide":s.id} title={s.title} key={s.id} band={!!s.steps?.length}>{s.items?.length ? <><Copy text={s.body}/><Faq items={s.items.map(item=>({question:item.title,answer:item.body}))}/></> : s.body&&!s.steps?.length&&!s.body.includes("[") ? <p>{s.body}</p> : <Entry s={s}/>}</Section>)}
 <Questions content={content} title={t.questions}/><div className="return">{content.ctas.map(c=><a className="primaryLink" key={c.href} href="#editor">{c.label}</a>)}</div></div></main><SiteFooter config={config}/></>
}
