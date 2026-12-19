'use client'
import {usePathname} from 'next/navigation'
import {Header, Footer} from '../Layout'
import type {SiteConfig,Route} from '../../lib/site-config'
import {uiStringsFor} from '../../lib/ui-strings'

function Brand({config}:{config:SiteConfig}){
 return <a className="logBrand" href="/">{config.brandLogo&&<img src={config.brandLogo} width="36" height="36" alt=""/>}{uiStringsFor(config.language).brandName}</a>
}
export function SiteHeader({config,route,currentPath}:{config:SiteConfig;route?:Route;currentPath?:string}){
 const pathname=usePathname()
 const active=currentPath || pathname || route?.path
 const t=uiStringsFor(config.language)
 return <><a href="#main" className="skip">{t.skipContent}</a><Header brand={<Brand config={config}/>} menuLabel={t.menuName} links={config.nav.map(link=><a key={link.href} href={link.href} aria-current={link.href===active?'page':undefined}>{link.label}</a>)}/></>
}
export function SiteFooter({config}:{config:SiteConfig}){
 return <Footer smallprint={<>{config.footerNote} <a href="https://shipsite.ai/">{uiStringsFor(config.language).credit}</a></>}><Brand config={config}/>{(config.footerGroups ?? []).map(g=><div className="linkGroup" key={g.title}><strong>{g.title}</strong>{g.links.map(l=><a key={l.href} href={l.href}>{l.label}</a>)}</div>)}</Footer>
}
