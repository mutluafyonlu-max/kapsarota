/* KapsaRota Otomatik Bulut Eşitleme (Tarayıcılar Arası Senkronizasyon) */
(function () {
  const SYNC_TYPE = 'kr-workspace-sync-1';
  const TS_KEY = 'kr_cloud_sync_ts_v1';
  const SKIP_PREFIXES = ['sb-', 'supabase', 'kapsarota_auth'];
  const INCLUDE_PREFIXES = ['kr_', 'kr-', 'kapsarota_', 'pdr_', 'bep_', 'risk_'];

  function shouldSyncKey(k) {
    if (!k || k === TS_KEY) return false;
    const low = k.toLowerCase();
    if (SKIP_PREFIXES.some(p => low.startsWith(p))) return false;
    if (low.includes('token') || low.includes('password') || low.includes('secret')) return false;
    return INCLUDE_PREFIXES.some(p => low.startsWith(p));
  }

  function collectLocal() {
    const out = {};
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (shouldSyncKey(k)) {
        const v = localStorage.getItem(k);
        if (v && v.length < 180000) out[k] = v;
      }
    }
    return out;
  }

  function showToast(msg, ok = true) {
    let el = document.getElementById('krSyncToast');
    if (!el) {
      el = document.createElement('div');
      el.id = 'krSyncToast';
      el.className = 'no-print';
      el.style.cssText = 'position:fixed;left:14px;bottom:14px;z-index:9990;padding:8px 13px;border-radius:999px;font:700 12px/1.3 system-ui,sans-serif;box-shadow:0 6px 18px rgba(15,23,42,.18);cursor:pointer;transition:opacity .25s';
      document.body.appendChild(el);
    }
    el.style.background = ok ? '#0f766e' : '#b45309';
    el.style.color = '#fff';
    el.textContent = msg;
    el.style.opacity = '1';
    clearTimeout(el._t);
    el._t = setTimeout(() => { el.style.opacity = '0.78'; }, 3500);
  }

  async function init() {
    if (!window.KAPSA_AUTH?.url || !window.KAPSA_AUTH?.publishableKey) return;
    let sb;
    try {
      const lib = await import('https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm');
      sb = lib.createClient(window.KAPSA_AUTH.url, window.KAPSA_AUTH.publishableKey, {
        auth: { persistSession: true, autoRefreshToken: true }
      });
    } catch (_) { return; }

    const { data: u } = await sb.auth.getUser();
    if (!u?.user) return;
    const uid = u.user.id;
    let rowId = null;
    let syncing = false;

    async function pullFromCloud() {
      const { data, error } = await sb
        .from('kr_coach_exchange_v1')
        .select('id, payload, created_at')
        .eq('owner', uid)
        .eq('role', 'veli')
        .eq('payload->>type', SYNC_TYPE)
        .order('created_at', { ascending: false })
        .limit(1);
      if (error || !data || !data.length) return false;
      rowId = data[0].id;
      const cloud = data[0].payload || {};
      const cloudTs = Number(cloud.ts || 0);
      const localTs = Number(localStorage.getItem(TS_KEY) || 0);
      const cloudData = cloud.data || {};
      const cloudKeys = Object.keys(cloudData);
      if (!cloudKeys.length) return false;

      let restored = 0;
      for (const k of cloudKeys) {
        if (!shouldSyncKey(k)) continue;
        const cur = localStorage.getItem(k);
        if (!cur || cloudTs > localTs) {
          if (cur !== cloudData[k]) {
            Storage.prototype.setItem.call(localStorage, k, cloudData[k]);
            restored++;
          }
        }
      }
      if (restored > 0) {
        Storage.prototype.setItem.call(localStorage, TS_KEY, String(cloudTs));
        showToast('☁️ ' + restored + ' çalışma buluttan bu cihaza eşitlendi');
        if (typeof window.KRVeliRefresh === 'function') {
          try { window.KRVeliRefresh(); } catch (_) {}
        }
      }
      return true;
    }

    async function pushToCloud() {
      if (syncing) return;
      syncing = true;
      try {
        const data = collectLocal();
        if (!Object.keys(data).length) return;
        const ts = Date.now();
        const payload = { type: SYNC_TYPE, ts, data };
        if (rowId) {
          const { error } = await sb
            .from('kr_coach_exchange_v1')
            .update({ payload })
            .eq('id', rowId)
            .eq('owner', uid);
          if (error) {
            const ins = await sb.from('kr_coach_exchange_v1').insert({ owner: uid, recipient: uid, role: 'veli', payload }).select('id').single();
            if (ins.data?.id) rowId = ins.data.id;
          }
        } else {
          const ins = await sb.from('kr_coach_exchange_v1').insert({ owner: uid, recipient: uid, role: 'veli', payload }).select('id').single();
          if (ins.data?.id) rowId = ins.data.id;
        }
        Storage.prototype.setItem.call(localStorage, TS_KEY, String(ts));
        showToast('☁️ Çalışmalarınız buluta eşitlendi');
      } catch (_) {
      } finally {
        syncing = false;
      }
    }

    await pullFromCloud();
    // Hook localStorage.setItem to auto-sync changes after 2.5s debounce
    const origSet = localStorage.setItem.bind(localStorage);
    let timer = null;
    localStorage.setItem = function (k, v) {
      origSet(k, v);
      if (shouldSyncKey(k)) {
        clearTimeout(timer);
        timer = setTimeout(pushToCloud, 2500);
      }
    };

    // Initial backup if local data exists and cloud was empty
    if (!rowId && Object.keys(collectLocal()).length) {
      setTimeout(pushToCloud, 1500);
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
