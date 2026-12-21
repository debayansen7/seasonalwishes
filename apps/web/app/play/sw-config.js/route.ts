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
else if(p){p.parentNode.replaceChild(more,p)}else{cta.appendChild(more)}}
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
