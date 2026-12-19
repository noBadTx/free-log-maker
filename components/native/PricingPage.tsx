import {Section} from '../Layout'
import type {NativeRouteProps} from './registry'
import {SiteHeader, SiteFooter} from '../site/SiteChrome'
import {uiStringsFor} from '../../lib/ui-strings'
import {Entry,Copy,Questions} from './Reading'
export default function PricingPage({route,config,content}:NativeRouteProps){
 const t=uiStringsFor(config.language)
 return <><SiteHeader route={route} config={config}/><main id="main" className="pricing"><div className="intro"><h1>{content.h1}</h1><Copy text={content.heroText}/></div>
 {content.sections.map((s,i)=><Section key={s.id} id={s.id} title={s.title} className={i===0?'freeSheet':''}>{i===0&&<strong className="cost">{t.freePrice}</strong>}<Entry s={s}/>{i===0&&content.ctas.map(c=><a key={c.href} className="primaryLink" href={c.href}>{c.label}</a>)}</Section>)}<Questions content={content} title={t.questions}/></main><SiteFooter config={config}/></>
}
