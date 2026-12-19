import {Section} from '../Layout'
import type {NativeRouteProps} from './registry'
import {SiteHeader, SiteFooter} from '../site/SiteChrome'
import {uiStringsFor} from '../../lib/ui-strings'
import {Entry,Copy,Questions} from './Reading'
export default function CookiesPage({route,config,content}:NativeRouteProps){
 const t=uiStringsFor(config.language)
 return <><SiteHeader route={route} config={config}/><main id="main" className="reading cookies"><div className="intro"><h1>{content.h1}</h1><Copy text={content.heroText}/></div>
 <div className="paper"><article>{content.sections.map((s,i)=><Section key={s.id} title={s.title} id={s.id} className={i===0?'freeSheet':''}><Entry s={s}/>{i===0&&<a href="/privacy/">{t.privacyLink}</a>}</Section>)}<Questions content={content} title={t.questions}/></article></div>
 <div className="return"><a href="/">{t.editorLink}</a></div></main><SiteFooter config={config}/></>
}
