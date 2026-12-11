/* KapsaRota Ortak Çalışma Hafızası & Modüller Arası Bildirim Çubuğu
 * Yapılan BEP, Koçluk, Çalışma Programı ve PDR işlemlerini tarayıcı hafızasında (kr_son_calismalar_v1) saklar.
 * Üyelikli panel (panel.html) ve koçluk/BEP ekranlarında "En son şu öğrenciye şu işlem yapılmıştı" bildirim bandı sunar.
 */
(function (global) {
  'use strict';

  const LOG_KEY = 'kr_son_calismalar_v1';
  const MAX_ITEMS = 25;

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c];
    });
  }

  function getAll() {
    try {
      const arr = JSON.parse(localStorage.getItem(LOG_KEY) || '[]');
      return Array.isArray(arr) ? arr : [];
    } catch (_) { return []; }
  }

  function record(entry) {
    if (!entry || !entry.summary) return;
    const list = getAll();
    list.unshift({
      id: 'act_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6),
      module: entry.module || 'KapsaRota',
      icon: entry.icon || '📌',
      student: entry.student || '',
      className: entry.className || '',
      summary: entry.summary,
      href: entry.href || '',
      at: new Date().toLocaleString('tr-TR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' })
    });
    try { localStorage.setItem(LOG_KEY, JSON.stringify(list.slice(0, MAX_ITEMS))); } catch (_) {}
    global.dispatchEvent(new CustomEvent('kr:activityLogged'));
  }

  function mountBar(containerSelector, limit) {
    const host = typeof containerSelector === 'string' ? document.querySelector(containerSelector) : containerSelector;
    if (!host) return;
    let bar = document.getElementById('krRecentActivityBar');
    if (!bar) {
      bar = document.createElement('div');
      bar.id = 'krRecentActivityBar';
      bar.style.cssText = 'background:#fff8fc;border:1.5px solid #e4c7d8;border-radius:14px;padding:12px 14px;margin:10px 0 14px;font-family:system-ui,sans-serif;';
      host.insertBefore(bar, host.firstChild);
    }

    function render() {
      const list = getAll().slice(0, limit || 4);
      if (!list.length) {
        bar.style.display = 'none';
        return;
      }
      bar.style.display = '';
      bar.innerHTML =
        '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:8px;">' +
          '<strong style="color:#481332;font-size:13.5px;">🔔 Son Çalışmalarınız &amp; Hızlı Devam (Hafıza)</strong>' +
          '<button type="button" id="krClearActBtn" style="border:none;background:none;color:#761c4c;font-size:11.5px;font-weight:700;cursor:pointer;">Geçmişi Temizle</button>' +
        '</div>' +
        '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:8px;">' +
          list.map(function (it) {
            const link = it.href ? '<a href="' + esc(it.href) + '" style="font-size:11.5px;font-weight:700;color:#761c4c;text-decoration:underline;white-space:nowrap;">Devam Et →</a>' : '';
            return '<div style="background:#fff;border:1px solid #e8dce4;border-radius:10px;padding:8px 10px;display:flex;justify-content:space-between;align-items:center;gap:8px;">' +
              '<div style="min-width:0;">' +
                '<div style="font-size:12px;font-weight:700;color:#2b2030;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">' + esc(it.icon + ' ' + it.summary) + '</div>' +
                '<div style="font-size:11px;color:#5c5161;">' + esc(it.module) + ' · ' + esc(it.at) + '</div>' +
              '</div>' +
              link +
            '</div>';
          }).join('') +
        '</div>';

      const clr = document.getElementById('krClearActBtn');
      if (clr) {
        clr.addEventListener('click', function () {
          localStorage.removeItem(LOG_KEY);
          render();
        });
      }
    }

    render();
    global.addEventListener('kr:activityLogged', render);
  }

  global.KRActivityLog = {
    getAll: getAll,
    record: record,
    mountBar: mountBar
  };
})(window);
