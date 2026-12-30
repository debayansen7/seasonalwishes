import { SETTINGS, freeNames } from "@/lib/settings";

/**
 * Runtime config for the static cards in public/play: the GA4 id, and the links under each card.
 * Every card gets a "More cards" button to the site. While paid cards are closed, it replaces the
 * card's "Personalise it" button; once open, both show. Links carry UTM tags so GA shows card traffic.
 */
function cardLinks(paidOpen: boolean, freeName: boolean) {
  return `(function(){function go(){
var cta=document.querySelector('.cta');if(!cta||cta.getAttribute('data-sw-links'))return;cta.setAttribute('data-sw-links','1');
var slug=(location.pathname.split('/').pop()||'').replace(/\\.html$/,'');
var utm='utm_source=card&utm_medium=card_cta&utm_campaign='+encodeURIComponent(slug);
var p=cta.querySelector('a[href^="/make"]');
var more=document.createElement('a');more.className='ghost';more.target='_top';more.href='/cards?'+utm;more.textContent='More cards';
more.onclick=function(e){e.stopPropagation();if(window.swTrack)swTrack('more_cards_click')};
if(p&&${paidOpen}){p.href=p.getAttribute('href')+'?'+utm;if(${freeName})p.textContent='Add their name free';cta.appendChild(more)}
else if(p){p.parentNode.replaceChild(more,p)}else{cta.appendChild(more)}
if(window.self!==window.top)return;
// Full-screen card: keep the buttons clear of the phone's gesture bar, and put "More cards" at the top too.
var st=document.createElement('style');st.textContent='.cta{bottom:calc(3.4cqh + 44px + env(safe-area-inset-bottom,0px))!important}'
+'.sw-top{position:fixed;top:calc(12px + env(safe-area-inset-top,0px));left:50%;transform:translateX(-50%);z-index:9999;display:inline-flex;align-items:center;gap:6px;padding:10px 18px;border-radius:999px;background:#fff;color:#1b1b2f;font:700 15px Inter,system-ui,sans-serif;text-decoration:none;box-shadow:0 4px 16px rgba(0,0,0,.25);white-space:nowrap}';
document.head.appendChild(st);
var top=document.createElement('a');top.className='sw-top';top.target='_top';top.href='/cards?'+utm.replace('card_cta','card_top');top.textContent='See all cards \u2192';
top.onclick=function(e){e.stopPropagation();if(window.swTrack)swTrack('more_cards_click',{where:'top'})};
document.body.appendChild(top);
nyBox(slug)}
// Optional, after the card opens: a small bell beside the "See all cards" pill at the top. Tapping it opens "Get new cards first" (one email field).
// It used to open by itself and covered the card's title.
function nyBox(slug){var ls=function(k,v){try{if(v===undefined)return localStorage.getItem(k);localStorage.setItem(k,v)}catch(e){return null}};
if(ls('sw.email')||ls('sw.nyClosed'))return;var card=document.querySelector('.card');if(!card)return;var shown=false;
function show(){if(shown)return;shown=true;setTimeout(function(){
var st=document.createElement('style');st.textContent='.sw-ny{position:fixed;left:50%;top:calc(64px + env(safe-area-inset-top,0px));transform:translateX(-50%);z-index:9998;width:min(92vw,360px);box-sizing:border-box;background:#fff;color:#1b1b2f;border-radius:18px;padding:14px 14px 12px;box-shadow:0 10px 30px rgba(0,0,0,.35);font:14px/1.35 Inter,system-ui,sans-serif}'
+'.sw-ny b{display:block;font-size:15px;margin-right:28px}.sw-ny p{margin:2px 28px 10px 0;color:#5b5b70;font-size:13px}.sw-ny form{display:flex;gap:8px}'
+'.sw-ny input{flex:1;min-width:0;border:2px solid #e3e3ee;border-radius:12px;padding:10px;font:16px Inter,system-ui,sans-serif}'
+'.sw-ny button{border:0;border-radius:12px;background:#3d4ee8;color:#fff;font:700 14px Inter,system-ui,sans-serif;padding:0 14px;cursor:pointer}'
+'.sw-ny .x{position:absolute;top:6px;right:6px;width:34px;height:34px;padding:0;background:transparent;color:#5b5b70;font-size:22px}'
+'.sw-bell{position:fixed;top:calc(12px + env(safe-area-inset-top,0px));left:calc(50% + 86px);z-index:9998;width:44px;height:44px;border:0;border-radius:50%;background:#fff;color:#1b1b2f;font-size:20px;line-height:44px;padding:0;box-shadow:0 4px 16px rgba(0,0,0,.25);cursor:pointer}';
document.head.appendChild(st);
var d=document.createElement('div');d.className='sw-ny';d.setAttribute('role','dialog');d.setAttribute('aria-label','Get new cards first');
d.innerHTML='<button class="x" type="button" aria-label="Close">\u00d7</button><b>Get new cards first</b><p>One email when new cards are out. Optional, unsubscribe anytime.</p><form novalidate><input type="email" inputmode="email" autocomplete="email" placeholder="you@example.com" aria-label="Email"><button type="submit">Notify me</button></form>';
['click','pointerdown','touchstart','mousedown'].forEach(function(t){d.addEventListener(t,function(e){e.stopPropagation()})});
d.querySelector('.x').onclick=function(){ls('sw.nyClosed','1');d.remove();if(window.swTrack)swTrack('ny_box_dismiss',{where:'card_end'})};
d.querySelector('form').onsubmit=function(e){e.preventDefault();var v=d.querySelector('input').value.trim().toLowerCase();
if(!/^[^\\s@]+@[^\\s@]+\\.[^\\s@]{2,}$/.test(v)){d.querySelector('input').style.borderColor='#e11d48';return}
fetch('/api/signups',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({email:v,marketingConsent:true,cardId:slug,source:'card_end'})}).catch(function(){});
ls('sw.email',v);if(window.swTrack)swTrack('ny_signup',{where:'card_end'});d.innerHTML='<b style="margin:0">Done! We\u2019ll email you when new cards are out.</b>';setTimeout(function(){d.remove()},3500)};
var bell=document.createElement('button');bell.type='button';bell.className='sw-bell';bell.setAttribute('aria-label','Get new cards first');bell.textContent='\ud83d\udd14';
['click','pointerdown','touchstart','mousedown'].forEach(function(t){bell.addEventListener(t,function(e){e.stopPropagation()})});
bell.onclick=function(){bell.remove();document.body.appendChild(d);if(window.swTrack)swTrack('ny_box_shown',{where:'card_end'})};
document.body.appendChild(bell)},2500)}
if(/revealed/.test(card.className))show();else new MutationObserver(function(m,o){if(/revealed/.test(card.className)){o.disconnect();show()}}).observe(card,{attributes:true,attributeFilter:['class']})}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',go);else go()})();`;
}

export const dynamic = "force-dynamic";
export function GET() {
  const id = (process.env.NEXT_PUBLIC_GA_ID || process.env.GA_ID || SETTINGS.gaId).replace(/[^A-Z0-9-]/gi, "");
  const js = (id ? `window.SW_GA_ID=${JSON.stringify(id)};` : "") + cardLinks(SETTINGS.paidOpen, freeNames());
  return new Response(js, {
    headers: { "content-type": "application/javascript; charset=utf-8", "cache-control": "public, max-age=300" },
  });
}
