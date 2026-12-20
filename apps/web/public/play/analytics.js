/* SeasonalWishes card analytics (GA4)
 * 1. Put your GA4 Measurement ID below (GA4 > Admin > Data streams > your web stream). It looks like G-AB12CD34EF.
 * 2. In GA4 > Admin > Custom definitions, add event-scoped custom dimensions:
 *    card_id, share_id, parent_share_id, share_depth, personalized, method
 * Until the ID is set, nothing is sent; events are only logged to the browser console.
 */
window.SW_GA_ID = window.SW_GA_ID || 'G-XXXXXXXXXX';

(function () {
  var q = new URLSearchParams(location.search);
  function ls(k, v) { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) { return null; } }
  // One random code per device. Every link this device shares carries it as ?ref=,
  // so each card's spread can be traced as a tree: share_id -> parent_share_id.
  var me = ls('sw_sid');
  if (!me) { me = Math.random().toString(36).slice(2, 10); ls('sw_sid', me); }
  var depth = parseInt(q.get('d') || '0', 10) || 0;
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
    gtag('config', window.SW_GA_ID, { send_page_view: true });
  }
  window.swTrack = function (name, extra) {
    var p = { card_id: SW.card, share_id: SW.me, parent_share_id: SW.parent, share_depth: SW.depth, personalized: q.has('to') ? 'yes' : 'no' };
    for (var k in (extra || {})) p[k] = extra[k];
    if (on) gtag('event', name, p); else if (window.console) console.debug('[SeasonalWishes]', name, p);
  };
  window.swShareUrl = function () {
    var u = new URL(location.href);
    u.searchParams.set('ref', SW.me);
    u.searchParams.set('d', String(SW.depth + 1));
    ['edit','mute','open','shot'].forEach(function (k) { u.searchParams.delete(k); });
    return u.toString();
  };
  swTrack('card_view');
})();
