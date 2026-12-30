/* SeasonalWishes card analytics (GA4)
 * 1. Put your GA4 Measurement ID below (GA4 > Admin > Data streams > your web stream). It looks like G-AB12CD34EF.
 * 2. In GA4 > Admin > Custom definitions, add event-scoped custom dimensions:
 *    card_id, share_id, parent_share_id, share_depth, personalized, method, view_context
 * Every event also goes to this site's own server (POST /api/events) for the admin page at /admin.
 * Until the ID is set, nothing is sent; events are only logged to the browser console.
 */
window.SW_GA_ID = window.SW_GA_ID || 'G-S4MJDX90E7';

(function () {
  var q = new URLSearchParams(location.search);
  function ls(k, v) { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) { return null; } }
  // One random code per device. Every link this device shares carries it as ?ref=,
  // so each card's spread can be traced as a tree: share_id -> parent_share_id.
  var me = ls('sw_sid');
  if (!me) { me = Math.random().toString(36).slice(2, 10); ls('sw_sid', me); }
  var depth = parseInt(q.get('d') || '0', 10) || 0;
  // Tracked link: ?c=<code>, one code per person in the owner's send list. Only the code is sent, never a name or number.
  var link = (q.get('c') || '').toLowerCase();
  if (!/^[a-z0-9]{6,12}$/.test(link)) link = '';
  window.SW = {
    me: me,
    parent: q.get('ref') || '',
    depth: depth,
    card: document.body.getAttribute('data-card') || location.pathname.split('/').pop().replace('.html', '')
  };
  var on = window.SW_GA_ID && window.SW_GA_ID.indexOf('XXXX') === -1;
  window.dataLayer = window.dataLayer || [];
  window.gtag = window.gtag || function () { window.dataLayer.push(arguments); };
  if (on) {
    // Consent mode: analytics off by default in the EU/EEA/UK (needs a consent banner there), on elsewhere.
    gtag('consent', 'default', { analytics_storage: 'denied', ad_storage: 'denied', region: ['AT','BE','BG','HR','CY','CZ','DK','EE','FI','FR','DE','GR','HU','IE','IT','LV','LT','LU','MT','NL','PL','PT','RO','SK','SI','ES','SE','IS','LI','NO','GB','CH'] });
    gtag('consent', 'default', { analytics_storage: 'granted', ad_storage: 'denied' });
    var s = document.createElement('script');
    s.async = true; s.src = 'https://www.googletagmanager.com/gtag/js?id=' + window.SW_GA_ID;
    document.head.appendChild(s);
    gtag('js', new Date());
    // Names and messages can sit in a card's link (?to=, ?msg=...). Google only gets the address without them.
    var keep = /^(utm_[a-z]+|ref|d|src)$/;
    var clean = new URL(location.href);
    Array.from(clean.searchParams.keys()).forEach(function (k) { if (!keep.test(k)) clean.searchParams.delete(k); });
    gtag('config', window.SW_GA_ID, { send_page_view: true, page_location: clean.toString() });
  }
  // Where this card is being seen: on its own link (direct), as a preview on the site (site), or inside a paid private link (paid).
  var ctx = 'direct';
  if (window.parent !== window) {
    try { ctx = window.parent.location.pathname.indexOf('/w/') === 0 ? 'paid' : 'site'; } catch (e) { ctx = 'site'; }
  }
  SW.ctx = ctx;
  // Our own server log for the admin page (works without GA). Same events, no personal data.
  function beacon(name, extra) {
    var b = { e: name, c: SW.card, s: SW.me, p: SW.parent, d: SW.depth, x: ctx };
    if (extra && (extra.method || extra.n !== undefined)) b.m = String(extra.method || extra.n).slice(0, 32);
    if (link && (name === 'card_view' || name === 'card_open')) b.k = link;
    var body = JSON.stringify(b);
    try {
      if (navigator.sendBeacon && navigator.sendBeacon('/api/events', new Blob([body], { type: 'text/plain' }))) return;
      fetch('/api/events', { method: 'POST', body: body, headers: { 'content-type': 'text/plain' }, keepalive: true });
    } catch (e) { /* never break the card */ }
  }
  var sentOnce = {};
  window.swTrack = function (name, extra) {
    var p = { card_id: SW.card, share_id: SW.me, parent_share_id: SW.parent, share_depth: SW.depth, personalized: q.has('to') ? 'yes' : 'no', view_context: ctx };
    for (var k in (extra || {})) p[k] = extra[k];
    if (on) gtag('event', name, p); else if (window.console) console.debug('[SeasonalWishes]', name, p);
    // card_open and card_shake fire from more than one place in a card; log each to the server once per page load.
    if ((name === 'card_open' || name === 'card_shake') && sentOnce[name]) return;
    sentOnce[name] = 1;
    beacon(name, extra);
  };
  window.swShareUrl = function () {
    var u = new URL(location.href);
    u.searchParams.set('ref', SW.me);
    u.searchParams.set('d', String(SW.depth + 1));
    // A card sent on from this page is a new send, so it doesn't carry this person's tracking code.
    ['edit','mute','open','shot','c'].forEach(function (k) { u.searchParams.delete(k); });
    return u.toString();
  };
  swTrack('card_view');
})();
