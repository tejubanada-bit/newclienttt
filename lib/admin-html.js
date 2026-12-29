// एडमिन पैनल का पेज (इसे बदलने की ज़रूरत नहीं)
export const ADMIN_HTML = String.raw`<!doctype html>
<html lang="hi">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex">
<title>Join Tracker · Admin</title>
<style>
  :root{--bg:#0b1220;--card:#121b2e;--card2:#0f1729;--line:#22304a;--text:#f1f5f9;--muted:#94a3b8;--acc:#2dd4bf;--acc-ink:#04222a;--ok:#34d399;--warn:#fbbf24;--bad:#f87171}
  *{box-sizing:border-box}
  body{margin:0;background:var(--bg);color:var(--text);font:15px/1.5 Inter,"Noto Sans Devanagari",system-ui,sans-serif}
  a{color:#7dd3fc}
  .wrap{max-width:1200px;margin:0 auto;padding:24px 16px 60px}
  .top{display:flex;flex-wrap:wrap;gap:12px;align-items:center;justify-content:space-between;margin-bottom:20px}
  h1{font-size:22px;margin:0}
  .sub{color:var(--muted);font-size:13px}
  button,.btn{font:600 14px inherit;font-family:inherit;border-radius:10px;border:1px solid var(--line);background:var(--card);color:var(--text);padding:0 14px;min-height:40px;cursor:pointer;display:inline-flex;align-items:center;gap:6px;text-decoration:none}
  button:hover,.btn:hover{border-color:#3b4b69}
  .primary{background:var(--acc);color:var(--acc-ink);border-color:var(--acc)}
  .danger{color:var(--bad)}
  .grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(340px,1fr));gap:16px}
  .card{background:var(--card);border:1px solid var(--line);border-radius:16px;padding:18px}
  .row{display:flex;gap:8px;flex-wrap:wrap;align-items:center}
  .name{font-size:18px;font-weight:700;margin:0 0 4px}
  .pill{display:inline-flex;align-items:center;gap:6px;font-size:12px;font-weight:600;border-radius:999px;padding:3px 10px;border:1px solid var(--line)}
  .pill.ok{color:var(--ok);border-color:#1f5f4a}.pill.warn{color:var(--warn);border-color:#6b5414}.pill.fail{color:var(--bad);border-color:#7a2c2c}
  .stats{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin:14px 0}
  .stat{background:var(--card2);border:1px solid var(--line);border-radius:12px;padding:8px 10px}
  .stat b{display:block;font-size:18px}.stat span{font-size:11px;color:var(--muted)}
  .stat b.j{color:var(--acc)}
  #totals .card{margin-bottom:18px}
  .tbl{width:100%;border-collapse:collapse;font-size:13px;margin-top:6px}
  .tbl th,.tbl td{padding:8px 6px;border-bottom:1px solid var(--line);text-align:right;white-space:nowrap}
  .tbl th:first-child,.tbl td:first-child{text-align:left;white-space:normal}
  .tbl th{color:var(--muted);font-weight:500;font-size:12px}
  .tblwrap{overflow-x:auto}
  .seg{display:inline-flex;border:1px solid var(--line);border-radius:10px;overflow:hidden}
  .seg button{border:0;border-radius:0;padding:6px 12px}
  .seg button.on{background:var(--acc);color:#111}
  .period{font-size:12px;color:var(--muted);margin:10px 0 -6px}
  .link{display:flex;gap:6px;align-items:center;font-size:13px;margin-top:6px;min-width:0}
  .link code{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;background:var(--card2);border:1px solid var(--line);border-radius:8px;padding:7px 9px;color:#cbd5e1}
  .link button{min-height:34px;padding:0 10px;font-size:13px}
  .err{font-size:12px;color:var(--bad);margin-top:8px;word-break:break-word}
  .actions{display:flex;flex-wrap:wrap;gap:8px;margin-top:14px}
  .empty{text-align:center;padding:60px 20px;color:var(--muted)}
  .login{max-width:380px;margin:12vh auto;text-align:center}
  input,textarea,select{width:100%;font:inherit;color:var(--text);background:var(--card2);border:1px solid var(--line);border-radius:10px;padding:10px 12px}
  textarea{min-height:180px;font-family:ui-monospace,Menlo,monospace;font-size:12.5px}
  label{display:block;font-weight:600;font-size:14px;margin:14px 0 6px}
  .help{font-size:12px;color:var(--muted);margin-top:4px}
  .overlay{position:fixed;inset:0;background:rgba(2,6,23,.75);display:none;align-items:flex-start;justify-content:center;overflow:auto;padding:24px 12px;z-index:10}
  .overlay.show{display:flex}
  .panel{width:100%;max-width:720px;background:var(--card);border:1px solid var(--line);border-radius:18px;padding:22px}
  .two{display:grid;grid-template-columns:1fr 1fr;gap:0 14px}
  .checks{list-style:none;padding:0;margin:14px 0 0}
  .checks li{display:flex;gap:10px;padding:8px 0;border-top:1px solid var(--line);font-size:14px}
  .checks li:first-child{border-top:0}
  .ic{flex:none;width:22px;text-align:center;font-weight:800}
  .ic.ok{color:var(--ok)}.ic.warn{color:var(--warn)}.ic.fail{color:var(--bad)}
  .spend{display:none;gap:8px;margin-top:10px}
  .spend.show{display:flex}
  .toast{position:fixed;left:50%;bottom:20px;transform:translateX(-50%);background:#0f766e;color:#ecfeff;padding:10px 16px;border-radius:10px;font-weight:600;display:none;z-index:20}
  @media (max-width:520px){.two{grid-template-columns:1fr}.stats{grid-template-columns:repeat(2,1fr)}.grid{grid-template-columns:1fr}}
</style>
</head>
<body>
<div class="wrap">

<div id="loginView" class="login card" style="display:none">
  <h1>Join Tracker · Admin</h1>
  <p class="sub" id="loginSub">एडमिन पासवर्ड डालिए</p>
  <form id="loginForm">
    <input id="pw" type="password" autocomplete="current-password" aria-label="एडमिन पासवर्ड" placeholder="पासवर्ड">
    <input id="pw2" type="password" autocomplete="new-password" aria-label="पासवर्ड दोबारा" placeholder="पासवर्ड दोबारा" style="display:none;margin-top:10px">
    <div style="height:12px"></div>
    <button class="primary" type="submit" id="loginBtn" style="width:100%;justify-content:center">खोलें</button>
    <div id="loginErr" class="err"></div>
  </form>
</div>

<div id="mainView" style="display:none">
  <div class="top">
    <div>
      <h1>Join Tracker · Admin</h1>
      <div class="sub" id="subline">सारे क्लाइंट एक जगह</div>
    </div>
    <div class="row">
      <button type="button" id="refreshBtn">रिफ़्रेश</button>
      <button type="button" class="primary" id="newBtn">+ नया क्लाइंट</button>
      <button type="button" id="logoutBtn">लॉग आउट</button>
    </div>
  </div>
  <div id="totals"></div>
  <div id="list" class="grid"></div>
</div>

</div>

<div id="editor" class="overlay" role="dialog" aria-modal="true" aria-labelledby="edTitle">
  <div class="panel">
    <div class="row" style="justify-content:space-between">
      <h1 id="edTitle" style="font-size:20px">नया क्लाइंट</h1>
      <button type="button" id="closeEd" aria-label="बंद करें">✕</button>
    </div>
    <form id="edForm">
      <input type="hidden" id="f_slug">
      <div class="two">
        <div>
          <label for="f_name">क्लाइंट का नाम</label>
          <input id="f_name" required placeholder="जैसे Gautam Learners">
        </div>
        <div id="slugBox">
          <label for="f_newSlug">लिंक का नाम</label>
          <input id="f_newSlug" placeholder="अपने आप बनेगा">
          <div class="help" id="slugHelp">पेज का पता: /c/<span id="slugPreview">...</span></div>
        </div>
      </div>
      <label for="f_botToken">बॉट टोकन (BotFather से)</label>
      <input id="f_botToken" required autocomplete="off" placeholder="123456789:AA...">
      <div class="help">हर क्लाइंट का अलग बॉट होना चाहिए। बॉट को चैनल में एडमिन बनाइए, "Invite users via link" चालू।</div>
      <div class="two">
        <div>
          <label for="f_channelId">Channel ID</label>
          <input id="f_channelId" required placeholder="-100...">
        </div>
        <div>
          <label for="f_fallbackLink">बैकअप इनवाइट लिंक</label>
          <input id="f_fallbackLink" placeholder="https://t.me/+...">
        </div>
      </div>
      <div class="two">
        <div>
          <label for="f_pixelId">Meta Pixel ID</label>
          <input id="f_pixelId" inputmode="numeric" placeholder="सिर्फ़ नंबर">
        </div>
        <div>
          <label for="f_testEventCode">Test event code (सिर्फ़ टेस्ट में)</label>
          <input id="f_testEventCode" placeholder="TEST12345">
        </div>
      </div>
      <label for="f_clickEvent">Join बटन दबाने पर Meta को इवेंट</label>
      <select id="f_clickEvent">
        <option value="Contact">Contact (सलाह: शुरू में ऐड इसी पर चलाइए)</option>
        <option value="SubmitApplication">SubmitApplication</option>
        <option value="">बंद (सिर्फ़ असली जॉइन पर Lead)</option>
      </select>
      <div class="help">असली जॉइन पर Lead हमेशा जाता है। बटन वाला इवेंट हर विज़िटर का दिन में एक बार जाता है, ताकि Meta जल्दी सीखे और ख़र्च कम हो।</div>
      <label for="f_capiToken">Conversions API टोकन</label>
      <input id="f_capiToken" autocomplete="off" placeholder="EAA...">
      <div class="help">Events Manager → पिक्सल → Settings → Conversions API → Generate access token</div>
      <label for="f_html">लैंडिंग पेज का HTML</label>
      <input type="file" id="f_file" accept=".html,.htm,text/html" aria-label="HTML फ़ाइल चुनें">
      <div style="height:8px"></div>
      <textarea id="f_html" placeholder="पूरा HTML यहाँ चिपकाइए, या ऊपर से फ़ाइल चुनिए"></textarea>
      <div class="help">पिक्सल कोड और Join बटन की ट्रैकिंग अपने आप जुड़ जाएगी। HTML में बस Telegram बटन का लिंक https://t.me/... रखिए (या बटन को class="join-btn" दीजिए)। HTML में Lead/Join इवेंट मत रखिए।</div>
      <label class="row" style="gap:8px;font-weight:500"><input type="checkbox" id="f_paused" style="width:auto"> पेज बंद रखें (Paused)</label>
      <div class="actions">
        <button type="submit" class="primary" id="saveBtn">Save और जोड़ें</button>
        <button type="button" class="danger" id="delBtn" style="display:none">क्लाइंट हटाएँ</button>
      </div>
      <div id="edErr" class="err"></div>
    </form>
    <div id="result" style="display:none">
      <h2 style="font-size:16px;margin:18px 0 0">जाँच का नतीजा</h2>
      <ul class="checks" id="checks"></ul>
      <div class="link"><code id="r_landing"></code><button type="button" data-copy="r_landing">कॉपी</button></div>
      <div class="help">ये लैंडिंग पेज का लिंक है, इसे Meta ऐड में डालिए।</div>
      <div class="link"><code id="r_dash"></code><button type="button" data-copy="r_dash">कॉपी</button></div>
      <div class="help">ये क्लाइंट का डैशबोर्ड लिंक है, इसे क्लाइंट को भेजिए।</div>
    </div>
  </div>
</div>

<div id="toast" class="toast" role="status"></div>

<script>
(function () {
  var KEY = '';
  try { KEY = sessionStorage.getItem('adminKey') || ''; } catch (e) {}
  var $ = function (id) { return document.getElementById(id); };
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]; }); }
  function num(n) { return n == null ? '—' : Number(n).toLocaleString('en-IN'); }
  function pct(n) { return n == null ? '—' : n + '%'; }
  function rs(n) { return n == null ? '—' : '₹' + Number(n).toLocaleString('en-IN', { maximumFractionDigits: 1 }); }
  function toast(t) { var el = $('toast'); el.textContent = t; el.style.display = 'block'; clearTimeout(toast.t); toast.t = setTimeout(function () { el.style.display = 'none'; }, 1800); }

  function api(body) {
    return fetch('/api/admin', { method: 'POST', headers: { 'Content-Type': 'application/json', 'x-admin-key': KEY }, body: JSON.stringify(body) })
      .then(function (r) { return r.json().then(function (j) { if (r.status === 401) { logout(); } return j; }); });
  }

  var SETUP = false;
  function showLogin() {
    $('loginView').style.display = 'block'; $('mainView').style.display = 'none';
    api({ action: 'status' }).then(function (j) {
      SETUP = !!(j && j.needsSetup);
      $('pw2').style.display = SETUP ? 'block' : 'none';
      $('loginSub').textContent = SETUP ? 'पहली बार: अपना एडमिन पासवर्ड बनाइए (कम से कम 8 अक्षर)। इसे सँभालकर रखिए।' : 'एडमिन पासवर्ड डालिए';
      $('loginBtn').textContent = SETUP ? 'पासवर्ड बनाएँ' : 'खोलें';
      $('pw').setAttribute('autocomplete', SETUP ? 'new-password' : 'current-password');
    }).catch(function () {});
    $('pw').focus();
  }
  function showMain() { $('loginView').style.display = 'none'; $('mainView').style.display = 'block'; load(); }
  function logout() { KEY = ''; try { sessionStorage.removeItem('adminKey'); } catch (e) {} showLogin(); }

  $('loginForm').addEventListener('submit', function (e) {
    e.preventDefault();
    KEY = $('pw').value.trim();
    if (SETUP) {
      if (KEY !== $('pw2').value.trim()) { $('loginErr').textContent = 'दोनों पासवर्ड एक जैसे नहीं हैं'; return; }
      api({ action: 'setup', password: KEY }).then(function (j) {
        if (!j.ok) { $('loginErr').textContent = j.error || 'नहीं बना'; return; }
        try { sessionStorage.setItem('adminKey', KEY); } catch (e) {} SETUP = false; showMain();
      }).catch(function () { $('loginErr').textContent = 'सर्वर से जुड़ नहीं पाया'; });
      return;
    }
    api({ action: 'ping' }).then(function (j) {
      if (j.ok) { try { sessionStorage.setItem('adminKey', KEY); } catch (e) {} showMain(); }
      else { $('loginErr').textContent = j.error || 'नहीं खुला'; }
    }).catch(function () { $('loginErr').textContent = 'सर्वर से जुड़ नहीं पाया'; });
  });
  $('logoutBtn').addEventListener('click', logout);
  $('refreshBtn').addEventListener('click', function () { load(); });
  $('newBtn').addEventListener('click', function () { openEditor(null); });

  function status(checks) {
    if (!checks || !checks.length) return { cls: 'warn', text: 'जाँच नहीं हुई' };
    if (checks.some(function (c) { return c.state === 'fail'; })) return { cls: 'fail', text: '✗ समस्या है' };
    if (checks.some(function (c) { return c.state === 'warn'; })) return { cls: 'warn', text: '⚠ ध्यान दें' };
    return { cls: 'ok', text: '✓ सब ठीक' };
  }

  function statBlock(s) {
    return '<div class="stats">' +
      '<div class="stat"><b>' + num(s.clicks) + '</b><span>Clicks</span></div>' +
      '<div class="stat"><b class="j">' + num(s.joins) + '</b><span>Real Joins</span></div>' +
      '<div class="stat"><b>' + pct(s.cvr) + '</b><span>Join CVR</span></div>' +
      '<div class="stat"><b>' + rs(s.cpr) + '</b><span>CPR</span></div></div>';
  }

  var TOT_RANGE = 'today', LAST = null;
  function sumAll(list, k) {
    var t = { clicks: 0, joins: 0, clickEvents: 0, spend: 0, hasSpend: false };
    list.forEach(function (c) { var s = c[k]; t.clicks += s.clicks; t.joins += s.joins; t.clickEvents += s.clickEvents || 0; if (s.spendRaw != null) { t.spend += s.spendRaw; t.hasSpend = true; } });
    t.cvr = t.clicks ? Math.round(t.joins / t.clicks * 1000) / 10 : null;
    t.cpr = t.hasSpend && t.joins ? Math.round(t.spend / t.joins * 100) / 100 : null;
    t.cpc = t.hasSpend && t.clicks ? Math.round(t.spend / t.clicks * 100) / 100 : null;
    return t;
  }
  function renderTotals() {
    var j = LAST; if (!j || !j.clients.length) { $('totals').innerHTML = ''; return; }
    var k = TOT_RANGE === 'today' ? 'today' : 'week';
    var t = sumAll(j.clients, k);
    var rows = j.clients.slice().sort(function (a, b) { return b[k].joins - a[k].joins; }).map(function (c, i) {
      var s = c[k];
      return '<tr><td>' + esc(c.name) + (c.paused ? ' <span class="pill">Paused</span>' : '') + '</td><td>' + num(s.clicks) + '</td><td><b class="j" style="color:var(--acc)">' + num(s.joins) + '</b></td><td>' + pct(s.cvr) + '</td><td>' + (s.spendRaw != null ? rs(Math.round(s.spendRaw)) : '—') + '</td><td>' + rs(s.cpc) + '</td><td>' + rs(s.cpr) + '</td></tr>';
    }).join('');
    $('totals').innerHTML = '<div class="card">' +
      '<div class="row" style="justify-content:space-between"><div class="name">सारे क्लाइंट एक साथ</div>' +
      '<div class="seg"><button type="button" data-range="today" class="' + (k === 'today' ? 'on' : '') + '">आज</button><button type="button" data-range="week" class="' + (k === 'week' ? 'on' : '') + '">7 दिन</button></div></div>' +
      '<div class="stats" style="grid-template-columns:repeat(auto-fit,minmax(110px,1fr))">' +
      '<div class="stat"><b>' + num(t.clicks) + '</b><span>कुल Clicks</span></div>' +
      '<div class="stat"><b class="j">' + num(t.joins) + '</b><span>कुल Real Joins</span></div>' +
      '<div class="stat"><b>' + pct(t.cvr) + '</b><span>Join CVR</span></div>' +
      '<div class="stat"><b>' + (t.hasSpend ? rs(Math.round(t.spend)) : '—') + '</b><span>कुल ख़र्च</span></div>' +
      '<div class="stat"><b>' + rs(t.cpc) + '</b><span>प्रति क्लिक</span></div>' +
      '<div class="stat"><b>' + rs(t.cpr) + '</b><span>प्रति जॉइन</span></div></div>' +
      '<div class="tblwrap"><table class="tbl"><thead><tr><th>क्लाइंट</th><th>Clicks</th><th>Joins</th><th>CVR</th><th>ख़र्च</th><th>प्रति क्लिक</th><th>प्रति जॉइन</th></tr></thead><tbody>' + rows + '</tbody></table></div></div>';
  }

  function load() {
    $('list').innerHTML = '<div class="empty">लोड हो रहा है…</div>';
    api({ action: 'list' }).then(function (j) {
      if (!j.ok) { $('list').innerHTML = '<div class="empty">' + esc(j.error) + '</div>'; return; }
      $('subline').textContent = j.clients.length + ' क्लाइंट · आज ' + j.today;
      LAST = j; renderTotals();
      if (!j.clients.length) { $('list').innerHTML = '<div class="empty card" style="grid-column:1/-1">अभी कोई क्लाइंट नहीं है। "+ नया क्लाइंट" दबाइए।</div>'; return; }
      $('list').innerHTML = j.clients.map(function (c, i) {
        var st = status(c.lastCheck);
        return '<div class="card">' +
          '<div class="row" style="justify-content:space-between;align-items:flex-start"><div style="min-width:0"><div class="name">' + esc(c.name) + '</div>' +
          '<div class="sub">' + (c.botUsername ? '@' + esc(c.botUsername) : '') + '</div></div>' +
          '<div class="row"><span class="pill ' + st.cls + '">' + st.text + '</span>' +
          (c.clickEvent ? '<span class="pill">बटन: ' + esc(c.clickEvent) + '</span>' : '') + (c.testMode ? '<span class="pill warn">Test mode</span>' : '') + (c.paused ? '<span class="pill">Paused</span>' : '') + '</div></div>' +
          '<div class="period">आज</div>' + statBlock(c.today) +
          '<div class="period">पिछले 7 दिन</div>' + statBlock(c.week) +
          '<div class="link"><code id="l' + i + '">' + esc(c.landing) + '</code><button type="button" data-copy="l' + i + '">कॉपी</button></div>' +
          '<div class="link"><code id="d' + i + '">' + esc(c.dashboard) + '</code><button type="button" data-copy="d' + i + '">कॉपी</button></div>' +
          (c.lastError ? '<div class="err">आख़िरी गड़बड़: ' + esc(c.lastError) + '</div>' : '') +
          '<div class="actions">' +
          '<button type="button" data-edit="' + esc(c.slug) + '">Edit</button>' +
          '<button type="button" data-recheck="' + esc(c.slug) + '">दोबारा जाँचें</button>' +
          '<button type="button" data-spendtoggle="' + i + '">ख़र्च डालें</button>' +
          '<a class="btn" href="' + esc(c.landing) + '" target="_blank" rel="noopener">पेज</a>' +
          '<a class="btn" href="' + esc(c.dashboard) + '" target="_blank" rel="noopener">डैशबोर्ड</a></div>' +
          '<form class="spend" id="sp' + i + '" data-slug="' + esc(c.slug) + '">' +
          '<input type="date" aria-label="तारीख़" value="' + esc(j.today) + '" style="flex:1">' +
          '<input type="number" min="0" step="0.01" aria-label="ख़र्च (₹)" placeholder="₹ ख़र्च" style="flex:1">' +
          '<button type="submit" class="primary">Save</button></form>' +
          '</div>';
      }).join('');
    }).catch(function () { $('list').innerHTML = '<div class="empty">सर्वर से जुड़ नहीं पाया</div>'; });
  }

  document.addEventListener('click', function (e) {
    var t = e.target.closest('button');
    if (!t) return;
    if (t.dataset.copy) {
      var text = $(t.dataset.copy).textContent;
      (navigator.clipboard ? navigator.clipboard.writeText(text) : Promise.reject()).then(function () { toast('कॉपी हो गया'); }, function () { toast(text); });
    }
    if (t.dataset.range) { TOT_RANGE = t.dataset.range; renderTotals(); return; }
    if (t.dataset.edit) openEditor(t.dataset.edit);
    if (t.dataset.recheck) {
      t.disabled = true; t.textContent = 'जाँच हो रही है…';
      api({ action: 'recheck', slug: t.dataset.recheck }).then(function (j) { toast(j.ok ? 'जाँच पूरी' : (j.error || 'गड़बड़')); load(); });
    }
    if (t.dataset.spendtoggle) $('sp' + t.dataset.spendtoggle).classList.toggle('show');
  });

  document.addEventListener('submit', function (e) {
    var f = e.target;
    if (!f.classList || !f.classList.contains('spend')) return;
    e.preventDefault();
    var inputs = f.querySelectorAll('input');
    api({ action: 'spend', slug: f.dataset.slug, day: inputs[0].value, amount: inputs[1].value }).then(function (j) {
      toast(j.ok ? 'ख़र्च सेव हो गया' : (j.error || 'गड़बड़')); if (j.ok) load();
    });
  });

  var FIELDS = ['slug', 'name', 'botToken', 'channelId', 'fallbackLink', 'pixelId', 'testEventCode', 'clickEvent', 'capiToken', 'html'];

  function slugify(s) { return String(s || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 40); }
  $('f_name').addEventListener('input', function () { if (!$('f_slug').value && !$('f_newSlug').dataset.touched) { $('f_newSlug').value = slugify(this.value); $('slugPreview').textContent = $('f_newSlug').value || '...'; } });
  $('f_newSlug').addEventListener('input', function () { this.dataset.touched = '1'; $('slugPreview').textContent = slugify(this.value) || '...'; });
  $('f_file').addEventListener('change', function () {
    var file = this.files && this.files[0]; if (!file) return;
    var r = new FileReader(); r.onload = function () { $('f_html').value = r.result; toast('HTML फ़ाइल आ गई'); }; r.readAsText(file);
  });

  function openEditor(slug) {
    $('edForm').reset(); $('edErr').textContent = ''; $('result').style.display = 'none';
    $('f_newSlug').dataset.touched = ''; $('slugPreview').textContent = '...';
    FIELDS.forEach(function (k) { $('f_' + k).value = ''; });
    $('f_clickEvent').value = 'Contact';
    $('editor').classList.add('show');
    if (!slug) { $('edTitle').textContent = 'नया क्लाइंट'; $('slugBox').style.display = 'block'; $('delBtn').style.display = 'none'; $('f_name').focus(); return; }
    $('edTitle').textContent = 'क्लाइंट बदलें'; $('slugBox').style.display = 'none'; $('delBtn').style.display = 'inline-flex';
    api({ action: 'get', slug: slug }).then(function (j) {
      if (!j.ok) { $('edErr').textContent = j.error; return; }
      FIELDS.forEach(function (k) { $('f_' + k).value = j.client[k] || ''; });
      $('f_clickEvent').value = j.client.clickEvent === undefined ? 'Contact' : j.client.clickEvent;
      $('f_paused').checked = !!j.client.paused;
      if (j.client.lastCheck) showResult(j.client.lastCheck, j.landing, j.dashboard);
    });
  }
  function closeEditor() { $('editor').classList.remove('show'); load(); }
  $('closeEd').addEventListener('click', closeEditor);
  $('editor').addEventListener('click', function (e) { if (e.target === $('editor')) closeEditor(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && $('editor').classList.contains('show')) closeEditor(); });

  function showResult(checks, landing, dash) {
    $('checks').innerHTML = checks.map(function (c) {
      var ic = c.state === 'ok' ? '✓' : c.state === 'warn' ? '!' : '✗';
      return '<li><span class="ic ' + c.state + '">' + ic + '</span><span><b>' + esc(c.label) + ':</b> ' + esc(c.detail) + '</span></li>';
    }).join('');
    $('r_landing').textContent = landing || ''; $('r_dash').textContent = dash || '';
    $('result').style.display = 'block';
  }

  $('edForm').addEventListener('submit', function (e) {
    e.preventDefault();
    var c = {}; FIELDS.forEach(function (k) { c[k] = $('f_' + k).value; });
    c.newSlug = $('f_newSlug').value; c.paused = $('f_paused').checked;
    $('saveBtn').disabled = true; $('saveBtn').textContent = 'जोड़ रहे हैं…'; $('edErr').textContent = '';
    api({ action: 'save', client: c }).then(function (j) {
      $('saveBtn').disabled = false; $('saveBtn').textContent = 'Save और जोड़ें';
      if (!j.ok) { $('edErr').textContent = j.error || 'गड़बड़'; return; }
      $('f_slug').value = j.slug; $('slugBox').style.display = 'none'; $('delBtn').style.display = 'inline-flex'; $('edTitle').textContent = 'क्लाइंट बदलें';
      showResult(j.checks, j.landing, j.dashboard);
      toast('सेव हो गया');
    }).catch(function () { $('saveBtn').disabled = false; $('saveBtn').textContent = 'Save और जोड़ें'; $('edErr').textContent = 'सर्वर से जुड़ नहीं पाया'; });
  });

  $('delBtn').addEventListener('click', function () {
    var slug = $('f_slug').value; if (!slug) return;
    if (!confirm('ये क्लाइंट हटाना है? उसका पेज और डैशबोर्ड बंद हो जाएँगे।')) return;
    api({ action: 'delete', slug: slug }).then(function (j) { toast(j.ok ? 'हटा दिया' : (j.error || 'गड़बड़')); closeEditor(); });
  });

  if (KEY) showMain(); else showLogin();
})();
</script>
</body>
</html>`;
