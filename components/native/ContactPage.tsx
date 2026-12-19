'use client'
import { useState, type FormEvent } from 'react'
import {Section,Field,PrimaryAction} from '../Layout'
import type {NativeRouteProps} from './registry'
import {SiteHeader, SiteFooter} from '../site/SiteChrome'
import {uiStringsFor} from '../../lib/ui-strings'
import {Entry,Copy} from './Reading'
export default function ContactPage({route,config,content}:NativeRouteProps){
 const t=uiStringsFor(config.language)
 const [status,show]=useState(''), [busy,setBusy]=useState(false)
 async function submit(e:FormEvent<HTMLFormElement>){
  e.preventDefault(); if(busy)return
  const form=e.currentTarget
  setBusy(true);show(t.sending)
  try{
   const res=await fetch('/api/_site/contact',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(Object.fromEntries(new FormData(form)))})
   if(res.ok&&(await res.json()).ok){form.reset();show(t.sent)}
   else show(res.status===429?t.rateLimit:res.status===413?t.shorter:res.status===400?t.badMessage:t.contactFailed)
  }catch{show(t.contactFailed)}finally{setBusy(false)}
 }
 return <><SiteHeader route={route} config={config}/><main id="main" className="reading"><div className="intro"><h1>{content.h1}</h1><Copy text={content.heroText}/></div>
 <div className="support"><form data-shipsite-contact onSubmit={submit}>
 <Field label={t.reply} htmlFor="email"><input type="email" name="email" id="email" autoComplete="email" required maxLength={254} readOnly={busy}/></Field>
 <Field label={t.messageLabel} htmlFor="message"><textarea name="message" id="message" rows={6} maxLength={6000} required readOnly={busy}/></Field>
 <PrimaryAction className="primaryLink" type="submit" aria-busy={busy} disabled={busy}>{busy?t.sending:t.sendMessage}</PrimaryAction>
 <p data-shipsite-status role="status" aria-live="polite">{status}</p></form>
 <div>{content.sections.map(s=><Section key={s.id} id={s.id} title={s.title}><Entry s={s}/></Section>)}{content.ctas.map(c=><a key={c.href} href={c.href}>{c.label}</a>)}</div></div></main><SiteFooter config={config}/></>
}
