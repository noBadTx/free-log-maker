// The words the site's own code writes, in every language the site serves.
//
// Page copy lives in content/*.json. Everything else a visitor reads comes
// from here: a tool's labels, buttons, placeholders, progress and result
// states, error messages and their fixes, aria-labels, the header's and the
// footer's own words. A component never writes a sentence inline.
//
// How a page uses it: the page (a server component) knows its language
// (the resolved locale's code, or siteConfig.language) and passes
// `uiStringsFor(language)` to its "use client" tool as a prop; the tool
// renders `t.someKey`. This module imports nothing, so a client component
// that does import it ships only these strings, never lib/site-config.json.
// A new language is then a data change: add its entry below and its pages
// under /{code}/, and no component changes.
//
// The site's to write and extend: the starter ships it empty.

/** Every string the site's code uses, in the primary language. */
const primary = {
  reply:'Reply email',messageLabel:'Message',sendMessage:'Send message',sending:'Sending…',sent:'Message sent and stored for the site owner.',contactFailed:'Could not confirm delivery. Check your connection and try again.',rateLimit:'Too many messages. Try again in ten minutes.',badMessage:'Enter a message and a valid reply email.',shorter:'Shorten your message and try again.',
  brandName:'Free Log Maker', skipContent:'Skip to content', menuName:'Menu', questions:'Frequently asked questions', credit:'Made with ShipSite', freePrice:'$0',
  editorLink:'Open the shift handover editor',supportLink:'Contact support',privacyLink:'Read the privacy policy',area:'Work area', areaHint:'West returns desk', date:'Date',shift:'Shift',shiftHint:'Early',title:'Log title',defaultTitle:'Shift handover log',edit:'Your handover log',leads:'Outgoing and incoming leads',outgoing:'Outgoing lead',incoming:'Incoming lead',time:'Confirmation time',notes:'Handover notes',statuses:'Status rows',tasks:'Open items',rowType:'Row type',details:'Shift details',object:'Equipment or area',status:'Status',note:'Notes',item:'Task',owner:'Owner',next:'Next step',progress:'Progress',open:'Open',inProgress:'In progress',done:'Done',unset:'Not selected', reviewed:'Reviewed',unreviewed:'Not reviewed',addStatus:'Add status row',addTask:'Add item',remove:'Delete row',undo:'Undo deletion',example:'Try a shift example',exampleCredit:'Dispatch handover by Free Log Maker (CC0)',sampleLead:'Jules',sampleArea:'Dispatch bay 3',sampleShift:'Night',sampleTitle:'Dispatch handover',sampleObject:'Label printer P3',sampleStatus:'Running',sampleNote:'Changed ribbon at 05:10. Test label scanned correctly.',sampleItem:'Late collection',sampleOwner:'Morgan',sampleNext:'Confirm arrival time with carrier by 06:30. Pallets staged in lane 2.',print:'Print log (PDF option)',html:'Download HTML',csv:'Download CSV',options:'More options',save:'Save draft',load:'Load draft',clear:'Clear draft',start:'Start next shift',cancel:'Cancel',replace:'Replace current log',confirmClear:'Delete this log from this browser?',retain:'Save or print a copy first. Only the title, area and unfinished items will carry over.',copied:'I have kept a copy of this shift.',confirmLoad:'Replace your edits with the saved draft?',local:'Drafts save in this browser. Clear yours on shared devices.',conflict:'The draft changed in another tab. Download your edits before loading that draft or overwriting it.',overwrite:'Overwrite saved draft',bad:'Cannot read the saved draft. Download your work before replacing it.',failed:'Draft not saved. Check site storage or download a copy before refreshing.',retry:'Retry',saved:'Draft saved in this browser.',loaded:'Draft loaded.',none:'No saved draft in this browser.',cleared:'Draft cleared.',carried:'New shift started. Check the items carried over.',missing:'Enter a work area or another shift detail first.',enter:'Add shift details to print',extraStatus:'Blank status rows for paper',extraTask:'Blank task rows for paper',preview:'View log',back:'Edit log',exportError:'Could not export. Try again or print a copy.',skip:'Skip to content',menu:'Menu',nav:'Main navigation',faq:'Frequently asked questions',returnTool:'Make a handover log',
  // toolErrorTooLarge: "This file is over {limit}. Trim it or pick a smaller one.",
} satisfies Record<string, string>;

export type UiStringKey = keyof typeof primary;
export type UiStrings = Record<UiStringKey, string>;

/** Each secondary language, keyed by its locale code ("es", "pt"). Written
 * for that market, not translated word for word: its examples, units and
 * genres are the ones its visitors know. A key left out shows the primary
 * text, which QA reports on that locale's pages. */
const translations: Record<string, Partial<UiStrings>> = {
};

/** The strings of one language, the primary text filling any key it lacks. */
export function uiStringsFor(language: string): UiStrings {
  const code = (language || "").trim().toLowerCase();
  const own = translations[code] ?? translations[code.split("-")[0]] ?? {};
  return { ...primary, ...own } as UiStrings;
}

/** Fill "{name}" slots: formatMessage(t.toolErrorTooLarge, { limit: "50 MB" }). */
export function formatMessage(template: string, values: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (slot, name: string) => (name in values ? String(values[name]) : slot));
}

/** A number as this language writes it (1,234.5 or 1.234,5). */
export function formatNumber(value: number, language: string, options?: Intl.NumberFormatOptions): string {
  return new Intl.NumberFormat(language || "en", options).format(value);
}

/** A price in its own currency, as this language writes it (R$ 29,90, 9,99 €). */
export function formatPrice(amount: number, currency: string, language: string): string {
  return new Intl.NumberFormat(language || "en", { style: "currency", currency }).format(amount);
}
