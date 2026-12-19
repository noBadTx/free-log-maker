// Module resolution falls back to this directory only on scaffolds missing the generated .js file.
export const eventAliases = Object.freeze({ checkout_click: 'cta_click', upgrade_click: 'cta_click', paywall_view: 'paywall_shown' });
let installed = false;
export function installShipsiteFunnel(track,mayReport = () => true) {
  if(installed || typeof document === 'undefined') return;
  installed = true;
  function send(name,node){
    if(!mayReport())return;
    const d=node.dataset;
    const props={moment:d.shipsiteMoment || d.shipsitePaywall || 'page',offer:d.shipsiteOffer,product:d.product,experiment:d.experiment,variant:d.variant};
    track(name,Object.fromEntries(Object.entries(props).filter(([,v])=>v)));
  }
  document.addEventListener('click', e=>{
    const node=e.target.closest?.('[data-shipsite-cta]');
    if(node)send('cta_click',node);
  },true);
  const observed=new WeakSet();
  const watch=new IntersectionObserver(entries=>{
    for(const entry of entries)if(entry.isIntersecting){
      send('paywall_shown',entry.target);watch.unobserve(entry.target);
    }
  });
  function scan(root){
    if(!root.querySelectorAll)return;
    const selector='[data-shipsite-paywall]';
    for(const el of [...(root.matches?.(selector)?[root]:[]),...root.querySelectorAll(selector)])if(!observed.has(el)){
      observed.add(el);watch.observe(el);
    }
  }
  scan(document);
  new MutationObserver(list=>list.forEach(item=>item.addedNodes.forEach(scan))).observe(document.body,{subtree:true,childList:true});
}
