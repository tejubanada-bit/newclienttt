// क्लाइंट डैशबोर्ड का पेज (इसे बदलने की ज़रूरत नहीं)
export const DASH_HTML = String.raw`<!doctype html>
<html lang="hi">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex">
<title>__CLIENT_NAME__ · Dashboard</title>
<style>
  :root{--bg:#0b1220;--card:#121b2e;--card2:#0f1729;--head:#18233a;--line:#22304a;--text:#f1f5f9;--muted:#94a3b8;--acc:#2dd4bf;--gold:#fcd34d;--bar:#475569}
  *{box-sizing:border-box}
  body{margin:0;background:var(--bg);color:var(--text);font:15px/1.5 Inter,"Noto Sans Devanagari",system-ui,sans-serif}
  .wrap{max-width:1200px;margin:0 auto;padding:28px 16px 40px;display:flex;flex-direction:column;gap:20px}
  .top{display:flex;flex-wrap:wrap;gap:16px;align-items:center;justify-content:space-between}
  .brand{display:flex;gap:14px;align-items:center;min-width:0}
  .logo{width:48px;height:48px;border-radius:12px;background:#0e7490;display:flex;align-items:center;justify-content:center;flex:none}
  h1{font-size:22px;margin:0;line-height:1.2}
  .live{display:flex;align-items:center;gap:8px;font-size:13px;color:var(--muted);margin-top:4px}
  .dot{width:8px;height:8px;border-radius:50%;background:#34d399}
  .seg{display:flex;gap:6px;background:var(--card);border:1px solid var(--line);border-radius:12px;padding:4px}
  .seg button{min-height:44px;padding:0 16px;border-radius:9px;border:0;cursor:pointer;font:600 14px Inter,"Noto Sans Devanagari",sans-serif;background:transparent;color:#cbd5e1}
  .seg button[aria-pressed="true"]{background:var(--acc);color:#04222a}
  .kpis{display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:14px}
  .kpi{background:var(--card);border:1px solid var(--line);border-radius:16px;padding:16px 18px;display:flex;flex-direction:column;gap:6px}
  .kpi.hero{border:1.5px solid var(--acc)}
  .kpi .l{font-size:13px;color:var(--muted);font-weight:500}
  .kpi .v{font-size:30px;font-weight:700;letter-spacing:-.5px;line-height:1.15}
  .kpi .n{font-size:12px;color:var(--muted)}
  .card{background:var(--card);border:1px solid var(--line);border-radius:16px;padding:20px 22px}
  .ct{font-size:17px;font-weight:600}.cs{font-size:13px;color:var(--muted);margin-top:2px}
  .legend{display:flex;gap:16px;font-size:13px;color:#cbd5e1}
  .legend i{width:12px;height:12px;border-radius:3px;display:inline-block;margin-right:6px;vertical-align:-1px}
  .scroll{overflow-x:auto}
  .chart{display:flex;align-items:flex-end;gap:8px;height:220px;border-bottom:1px solid #334155;min-width:520px;margin-top:18px}
  .col{flex:1;display:flex;flex-direction:column;align-items:center;justify-content:flex-end;height:100%;gap:6px;min-width:0}
  .col .j{font-size:12px;color:#5eead4;font-weight:600}
  .bars{display:flex;align-items:flex-end;gap:4px}
  .bars span{width:14px;border-radius:4px 4px 0 0;display:block}
  .labels{display:flex;gap:8px;min-width:520px;margin-top:8px}
  .labels div{flex:1;text-align:center;font-size:11.5px;color:var(--muted);min-width:0;white-space:nowrap;overflow:hidden}
  table{width:100%;min-width:520px;border-collapse:separate;border-spacing:0;overflow:clip;border-radius:12px;background:var(--card2);font-size:14px;margin-top:14px}
  th,td{padding:12px 14px;border-bottom:1px solid var(--line);text-align:right}
  th:first-child,td:first-child{text-align:left}
  thead th{background:var(--head);color:var(--muted);font-weight:600;font-size:12px}
  tbody tr:last-child td{border-bottom:0}
  tfoot td{background:var(--head);font-weight:700;border-bottom:0;border-top:1px solid #334155}
  .jn{color:#5eead4;font-weight:600}
  .foot{display:flex;flex-wrap:wrap;justify-content:space-between;gap:8px;font-size:12px;color:var(--muted)}
  .err{color:#fca5a5;text-align:center;padding:40px}
  @media (max-width:560px){
    .card{padding:16px 14px}
    .chart.c7,.labels.c7{min-width:0}
    .chart.c7 .bars span{width:11px!important}
    table{min-width:0;font-size:13px}
    th,td{padding:10px 8px}
    .kpi .v{font-size:26px}
  }
</style>
</head>
<body>
<div class="wrap">
  <div class="top">
    <div class="brand">
      <div class="logo"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#ecfeff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 4 3 11l6 2 2 6 3-4 5 4z"/><path d="m9 13 7-5"/></svg></div>
      <div style="min-width:0">
        <h1>__CLIENT_NAME__ · Telegram Channel</h1>
        <div class="live"><span class="dot"></span><span id="updated">Live tracking</span></div>
      </div>
    </div>
    <div class="seg" role="group" aria-label="समय चुनें">
      <button type="button" data-range="1" aria-pressed="false">आज</button>
      <button type="button" data-range="7" aria-pressed="true">7 दिन</button>
      <button type="button" data-range="30" aria-pressed="false">30 दिन</button>
    </div>
  </div>

  <div class="kpis" id="kpis"></div>

  <div class="card">
    <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:baseline;gap:12px">
      <div><div class="ct">रोज़ के क्लिक और असली जॉइन</div><div class="cs" id="chartSub">पिछले 7 दिन</div></div>
      <div class="legend"><span><i style="background:var(--bar)"></i>Ad Clicks</span><span><i style="background:var(--acc)"></i>Real Joins</span></div>
    </div>
    <div class="scroll"><div class="chart" id="chart"></div><div class="labels" id="labels"></div></div>
  </div>

  <div class="card">
    <div class="ct">कैंपेन के हिसाब से</div>
    <div class="cs" id="campSub">पिछले 7 दिन</div>
    <div class="scroll" id="camp"></div>
  </div>

  <div class="foot">
    <span>Real Joins = जो सच में चैनल में आए (Telegram बॉट से गिने गए) · CPR = Ad Spend ÷ Real Joins</span>
    <span>हर 5 मिनट में अपने आप अपडेट</span>
  </div>
</div>
<script>
(function () {
  var qs = new URLSearchParams(location.search), key = qs.get('k') || '', range = 7;
  var slug = location.pathname.split('/').filter(Boolean).pop();
  var MON = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]; }); }
  function num(n) { return n == null ? '—' : Number(n).toLocaleString('en-IN'); }
  function pct(n) { return n == null ? '—' : n.toFixed(1) + '%'; }
  function rs(n) { return n == null ? '—' : '₹' + Number(n).toLocaleString('en-IN', { maximumFractionDigits: 1 }); }
  function day(d) { return Number(d.slice(8)) + ' ' + MON[Number(d.slice(5, 7)) - 1]; }
  var label = { 1: 'आज', 7: 'पिछले 7 दिन', 30: 'पिछले 30 दिन' };

  function render(j) {
    var t = j.totals;
    var k = [
      ['Ad Spend', rs(t.spend), t.spend == null ? 'ख़र्च अभी नहीं डाला' : label[j.range], ''],
      ['Ad Clicks', num(t.clicks), 'Join बटन दबाया', ''],
      ['Real Joins', num(t.joins), 'सच में चैनल जॉइन किया', 'hero'],
      ['Join CVR', pct(t.cvr), 'क्लिक में से जॉइन', ''],
      ['CPR', rs(t.cpr), 'एक असली जॉइन की लागत', ''],
      ['Left channel', num(t.leaves), 'चैनल छोड़ा', '']
    ];
    document.getElementById('kpis').innerHTML = k.map(function (x, i) {
      var color = i === 2 ? 'color:var(--acc)' : i === 4 ? 'color:var(--gold)' : '';
      return '<div class="kpi ' + x[3] + '"><div class="l">' + x[0] + '</div><div class="v" style="' + color + '">' + x[1] + '</div><div class="n">' + x[2] + '</div></div>';
    }).join('');

    var max = Math.max(1, Math.max.apply(null, j.chart.map(function (d) { return d.clicks; })));
    var h = 170, thin = j.chart.length > 10;
    var cls = thin ? '' : 'c7';
    document.getElementById('chart').className = 'chart ' + cls; document.getElementById('labels').className = 'labels ' + cls;
    document.getElementById('chart').innerHTML = j.chart.map(function (d) {
      var w = thin ? 'width:7px' : 'width:16px';
      return '<div class="col">' + (thin ? '' : '<div class="j">' + d.joins + '</div>') + '<div class="bars">' +
        '<span title="Clicks ' + d.clicks + '" style="' + w + ';background:var(--bar);height:' + Math.round(d.clicks / max * h) + 'px"></span>' +
        '<span title="Joins ' + d.joins + '" style="' + w + ';background:var(--acc);height:' + Math.round(d.joins / max * h) + 'px"></span></div></div>';
    }).join('');
    document.getElementById('labels').innerHTML = j.chart.map(function (d, i) {
      return '<div>' + (!thin || i % 5 === 0 || i === j.chart.length - 1 ? day(d.day) : '') + '</div>';
    }).join('');
    var sc = document.getElementById('chart').parentNode; sc.scrollLeft = sc.scrollWidth;
    document.getElementById('chartSub').textContent = j.chart.length === 30 ? 'पिछले 30 दिन' : 'पिछले 7 दिन';
    document.getElementById('campSub').textContent = label[j.range] + ' · ऐड सेट का नाम ऐड के लिंक से आता है';

    var rows = t.campaigns.map(function (c) {
      return '<tr><td>' + esc(c.name) + '</td><td>' + num(c.clicks) + '</td><td class="jn">' + num(c.joins) + '</td><td>' + pct(c.cvr) + '</td></tr>';
    }).join('');
    document.getElementById('camp').innerHTML = t.campaigns.length
      ? '<table><thead><tr><th style="width:46%">Campaign</th><th style="width:18%">Ad Clicks</th><th style="width:18%">Real Joins</th><th style="width:18%">Join CVR</th></tr></thead><tbody>' + rows +
        '</tbody><tfoot><tr><td>कुल</td><td>' + num(t.clicks) + '</td><td class="jn">' + num(t.joins) + '</td><td>' + pct(t.cvr) + '</td></tr></tfoot></table>' +
        (t.other ? '<div class="cs" style="margin-top:10px">इनके अलावा ' + num(t.other) + ' लोग ऐड के बिना (पुराने लिंक या सर्च से) आए।</div>' : '')
      : '<div class="cs" style="padding:20px 0">इस समय में अभी कोई क्लिक नहीं आया।</div>';
    var u = new Date(j.updatedAt);
    document.getElementById('updated').textContent = 'Live tracking · आख़िरी अपडेट ' + u.toLocaleTimeString('hi-IN', { hour: '2-digit', minute: '2-digit' });
  }

  function load() {
    fetch('/api/dashboard?format=json&slug=' + encodeURIComponent(slug) + '&k=' + encodeURIComponent(key) + '&range=' + range)
      .then(function (r) { return r.json(); })
      .then(function (j) { if (!j.ok) throw new Error(j.error); render(j); })
      .catch(function (e) { document.getElementById('kpis').innerHTML = '<div class="err">डेटा नहीं आ पाया: ' + esc(e.message) + '</div>'; });
  }

  document.querySelectorAll('.seg button').forEach(function (b) {
    b.addEventListener('click', function () {
      range = Number(b.dataset.range);
      document.querySelectorAll('.seg button').forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
      load();
    });
  });
  load();
  setInterval(load, 5 * 60 * 1000);
})();
</script>
</body>
</html>`;
