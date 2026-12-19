import {Section} from '../Layout'
import type {NativeRouteProps} from './registry'
import {SiteHeader, SiteFooter} from '../site/SiteChrome'
import {uiStringsFor} from '../../lib/ui-strings'
import {Entry,Copy,Questions} from './Reading'
export default function RefundPage({route,config,content}:NativeRouteProps){
 const t=uiStringsFor(config.language)
 return <><SiteHeader route={route} config={config}/><main id="main" className="reading refund"><div className="intro"><h1>{content.h1}</h1><Copy text={content.heroText}/></div>
 <div className="paper"><article>{content.sections.map((s,i)=><Section key={s.id} title={s.title} id={s.id} className={i===0?'freeSheet':''}><Entry s={s}/>{i===0&&<a className="primaryLink" href="/contact/">{t.supportLink}</a>}</Section>)}<Questions content={content} title={t.questions}/></article></div>
 <div className="return"><a href="/">{t.editorLink}</a></div></main><SiteFooter config={config}/></>
}
