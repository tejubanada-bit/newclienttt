// क्लाइंट का लैंडिंग पेज: /c/<client>
// एडमिन में डाला गया HTML दिखाता है, और उसमें अपने आप जोड़ता है:
//  1) उस क्लाइंट का Meta पिक्सल (सिर्फ़ PageView), अगर HTML में पहले से पिक्सल नहीं है
//  2) एक छोटी स्क्रिप्ट जो हर Telegram/Join बटन को /go/<client> पर भेजती है
import { getClient } from '../lib/store.js';

function pixelCode(id) {
  return `<script>
!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?
n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;
n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;
t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,
document,'script','https://connect.facebook.net/en_US/fbevents.js');
fbq('init', '${id}');
fbq('track', 'PageView');
</script>
<noscript><img height="1" width="1" style="display:none" src="https://www.facebook.com/tr?id=${id}&ev=PageView&noscript=1"/></noscript>`;
}

function joinScript(slug, clickEvent) {
  return `<script>
(function () {
  var GO = '/go/${slug}', EV = ${JSON.stringify(clickEvent || '')};
  var p = new URLSearchParams(location.search), out = new URLSearchParams();
  ['fbclid','utm_campaign','utm_source','utm_medium'].forEach(function (k) { if (p.get(k)) out.set(k, p.get(k)); });
  var href = GO + (out.toString() ? '?' + out.toString() : '');
  function isJoin(el) {
    if (el.matches('.join-btn,[data-join]')) return true;
    var h = el.getAttribute('href') || '';
    return /^(https?:)?\\/\\/(t\\.me|telegram\\.me|telegram\\.dog)\\//i.test(h) || /^tg:\\/\\//i.test(h) || h.indexOf('/api/go') === 0;
  }
  function wire() {
    document.querySelectorAll('a, button, [data-join]').forEach(function (el) {
      if (el.__joinWired || !isJoin(el)) return;
      el.__joinWired = true;
      if (el.tagName === 'A') { el.setAttribute('href', href); el.removeAttribute('target'); }
      el.addEventListener('click', function (e) {
        var eid = 'click_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
        var to = href + (href.indexOf('?') < 0 ? '?' : '&') + 'eid=' + eid;
        if (window.fbq && EV) fbq('track', EV, {}, { eventID: eid });
        if (el.tagName === 'A') el.setAttribute('href', to);
        else { e.preventDefault(); location.href = to; }
      });
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', wire); else wire();
  setTimeout(wire, 1500);
})();
</script>`;
}

export function buildPage(c) {
  let html = String(c.html || '');
  if (!/<html[\s>]/i.test(html)) {
    html = `<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${c.name}</title></head><body>${html}</body></html>`;
  }
  const hasPixel = /fbevents\.js|fbq\(\s*['"]init/i.test(html);
  if (c.pixelId && !hasPixel) {
    html = /<\/head>/i.test(html) ? html.replace(/<\/head>/i, pixelCode(c.pixelId) + '\n</head>') : pixelCode(c.pixelId) + html;
  }
  const js = joinScript(c.slug, c.clickEvent === undefined ? 'Contact' : c.clickEvent);
  html = /<\/body>/i.test(html) ? html.replace(/<\/body>(?![\s\S]*<\/body>)/i, js + '\n</body>') : html + js;
  return html;
}

export default async function handler(req, res) {
  const c = await getClient(String((req.query || {}).slug || '')).catch(() => null);
  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  if (!c || c.paused) {
    return res.status(404).send('<!doctype html><meta charset="utf-8"><title>Not found</title><p style="font-family:sans-serif;padding:40px">Page not found</p>');
  }
  return res.status(200).send(buildPage(c));
}
