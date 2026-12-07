'use strict';
/* KapsaRota Yerel Yedekleme & AES-GCM Şifreli Geri Yükleme Motoru (Bulut Gerektirmez) */
window.KR_BACKUP = (() => {
  const PREFIXES = ['kapsarota', 'kr_', 'bep_', 'zep_', 'tedbir_', 'deo_', 'riba_', 'karne_', 'sok_', 'zumre_'];
  const EXCLUDE_PREFIXES = ['sb-']; // Supabase oturum anahtarları asla yedeğe dahil edilmez

  function isKapsaKey(k) {
    if (!k) return false;
    const low = k.toLowerCase();
    if (EXCLUDE_PREFIXES.some(p => low.startsWith(p))) return false;
    return PREFIXES.some(p => low.startsWith(p));
  }

  function collectLocalData() {
    const data = {};
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (isKapsaKey(k)) {
        data[k] = localStorage.getItem(k);
      }
    }
    return data;
  }

  function b64Encode(bytes) {
    let bin = '';
    for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
    return btoa(bin);
  }

  function b64Decode(str) {
    const bin = atob(str);
    const out = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
    return out;
  }

  async function deriveKey(password, salt) {
    const enc = new TextEncoder();
    const baseKey = await crypto.subtle.importKey('raw', enc.encode(password), 'PBKDF2', false, ['deriveKey']);
    return crypto.subtle.deriveKey(
      { name: 'PBKDF2', salt, iterations: 150000, hash: 'SHA-256' },
      baseKey,
      { name: 'AES-GCM', length: 256 },
      false,
      ['encrypt', 'decrypt']
    );
  }

  async function exportBackup(password) {
    const items = collectLocalData();
    const keys = Object.keys(items);
    const payload = {
      app: 'KapsaRota',
      version: 1,
      exportedAt: new Date().toISOString(),
      count: keys.length,
      items
    };
    const stamp = new Date().toISOString().slice(0, 10);
    let content, filename, encrypted = false;

    if (password && password.trim().length > 0) {
      if (!window.crypto || !crypto.subtle) {
        throw new Error('Bu tarayıcıda Web Crypto şifreleme desteği kullanılamıyor (HTTPS gerekli).');
      }
      const salt = crypto.getRandomValues(new Uint8Array(16));
      const iv = crypto.getRandomValues(new Uint8Array(12));
      const key = await deriveKey(password.trim(), salt);
      const plainBytes = new TextEncoder().encode(JSON.stringify(payload));
      const cipherBuf = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, plainBytes);
      const envelope = {
        app: 'KapsaRota',
        format: 'krbackup-aesgcm-v1',
        exportedAt: payload.exportedAt,
        salt: b64Encode(salt),
        iv: b64Encode(iv),
        ciphertext: b64Encode(new Uint8Array(cipherBuf))
      };
      content = JSON.stringify(envelope, null, 2);
      filename = `KapsaRota-Sifreli-Yedek-${stamp}.krbackup`;
      encrypted = true;
    } else {
      content = JSON.stringify(payload, null, 2);
      filename = `KapsaRota-Yerel-Yedek-${stamp}.json`;
    }

    const blob = new Blob([content], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    setTimeout(() => { URL.revokeObjectURL(url); a.remove(); }, 800);
    return { count: keys.length, filename, encrypted };
  }

  async function importBackupText(rawText, password) {
    let parsed;
    try {
      parsed = JSON.parse(rawText);
    } catch (_) {
      throw new Error('Geçersiz yedek dosyası (JSON okunamadı).');
    }

    let payload = parsed;
    if (parsed && parsed.format === 'krbackup-aesgcm-v1') {
      if (!password || !password.trim()) {
        throw new Error('Bu yedek dosyası parola korumalıdır. Lütfen şifre çözme parolasını girin.');
      }
      const salt = b64Decode(parsed.salt);
      const iv = b64Decode(parsed.iv);
      const ct = b64Decode(parsed.ciphertext);
      const key = await deriveKey(password.trim(), salt);
      let plainBuf;
      try {
        plainBuf = await crypto.subtle.decrypt({ name: 'AES-GCM', iv }, key, ct);
      } catch (_) {
        throw new Error('Parola hatalı veya yedek dosyası bozulmuş.');
      }
      payload = JSON.parse(new TextDecoder().decode(plainBuf));
    }

    if (!payload || payload.app !== 'KapsaRota' || typeof payload.items !== 'object') {
      throw new Error('Bu dosya geçerli bir KapsaRota yerel yedeği değil.');
    }

    let restored = 0;
    for (const [k, v] of Object.entries(payload.items)) {
      if (isKapsaKey(k) && typeof v === 'string') {
        localStorage.setItem(k, v);
        restored++;
      }
    }
    return { restored, exportedAt: payload.exportedAt || '' };
  }

  function stats() {
    const data = collectLocalData();
    const keys = Object.keys(data);
    const bytes = keys.reduce((sum, k) => sum + k.length + (data[k] ? data[k].length : 0), 0);
    return { count: keys.length, bytes };
  }

  return { exportBackup, importBackupText, stats };
})();
