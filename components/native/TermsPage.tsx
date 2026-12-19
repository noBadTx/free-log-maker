import {Section} from '../Layout'
import type {NativeRouteProps} from './registry'
import {SiteHeader, SiteFooter} from '../site/SiteChrome'
import {uiStringsFor} from '../../lib/ui-strings'
import {Entry,Copy,Questions} from './Reading'
export default function TermsPage({route,config,content}:NativeRouteProps){
 const t=uiStringsFor(config.language)
 return <><SiteHeader route={route} config={config}/><main id="main" className="reading terms"><div className="intro"><h1>{content.h1}</h1><Copy text={content.heroText}/></div>
 <div className="paper"><nav className="policyIndex">{content.sections.map(s=><a key={s.id} href={"#"+s.id}>{s.title}</a>)}</nav><article>{content.sections.map((s,i)=><Section key={s.id} title={s.title} id={s.id} className={i===-1?'freeSheet':''}><Entry s={s}/></Section>)}<Questions content={content} title={t.questions}/></article></div>
 <div className="return"><a href="/">{t.editorLink}</a></div></main><SiteFooter config={config}/></>
}
