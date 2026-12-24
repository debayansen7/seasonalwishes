import { SETTINGS } from "@/lib/settings";

/**
 * Runtime config for the static cards in public/play: the GA4 id, and the links under each card.
 * Every card gets a "More cards" button to the site. While paid cards are closed, it replaces the
 * card's "Personalise it" button; once open, both show. Links carry UTM tags so GA shows card traffic.
 */
function cardLinks(paidOpen: boolean) {
  return `(function(){function go(){
var cta=document.querySelector('.cta');if(!cta||cta.getAttribute('data-sw-links'))return;cta.setAttribute('data-sw-links','1');
var slug=(location.pathname.split('/').pop()||'').replace(/\\.html$/,'');
var utm='utm_source=card&utm_medium=card_cta&utm_campaign='+encodeURIComponent(slug);
var p=cta.querySelector('a[href^="/make"]');
var more=document.createElement('a');more.className='ghost';more.target='_top';more.href='/cards?'+utm;more.textContent='More cards';
more.onclick=function(e){e.stopPropagation();if(window.swTrack)swTrack('more_cards_click')};
if(p&&${paidOpen}){p.href=p.getAttribute('href')+'?'+utm;cta.appendChild(more)}
else if(p){p.parentNode.replaceChild(more,p)}else{cta.appendChild(more)}
if(window.self!==window.top)return;
// Full-screen card: keep the buttons clear of the phone's gesture bar, and put "More cards" at the top too.
var st=document.createElement('style');st.textContent='.cta{bottom:calc(3.4cqh + 44px + env(safe-area-inset-bottom,0px))!important}'
+'.sw-top{position:fixed;top:calc(12px + env(safe-area-inset-top,0px));left:50%;transform:translateX(-50%);z-index:9999;display:inline-flex;align-items:center;gap:6px;padding:10px 18px;border-radius:999px;background:#fff;color:#1b1b2f;font:700 15px Inter,system-ui,sans-serif;text-decoration:none;box-shadow:0 4px 16px rgba(0,0,0,.25);white-space:nowrap}';
document.head.appendChild(st);
var top=document.createElement('a');top.className='sw-top';top.target='_top';top.href='/cards?'+utm.replace('card_cta','card_top');top.textContent='See all cards \u2192';
top.onclick=function(e){e.stopPropagation();if(window.swTrack)swTrack('more_cards_click',{where:'top'})};
document.body.appendChild(top)}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',go);else go()})();`;
}

export const dynamic = "force-dynamic";
export function GET() {
  const id = (process.env.NEXT_PUBLIC_GA_ID || process.env.GA_ID || SETTINGS.gaId).replace(/[^A-Z0-9-]/gi, "");
  const js = (id ? `window.SW_GA_ID=${JSON.stringify(id)};` : "") + cardLinks(SETTINGS.paidOpen);
  return new Response(js, {
    headers: { "content-type": "application/javascript; charset=utf-8", "cache-control": "public, max-age=300" },
  });
}
