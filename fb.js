// ล็อกอินและอ่าน/เขียน Firebase ผ่าน REST (ใช้ร่วมกันทั้ง index.html และ qr.html)
const FB = (() => {
  const KEY = 'mfg_refresh';
  let idToken = null, expires = 0;
  async function call(url, opt) {
    const r = await fetch(url, opt);
    if (!r.ok) { const e = new Error('HTTP ' + r.status); e.status = r.status; throw e; }
    return r.json();
  }
  function keep(id, refresh, sec) {
    idToken = id; expires = Date.now() + (sec - 60) * 1000;
    localStorage.setItem(KEY, refresh);
  }
  async function login(email, password) {
    const j = await call('https://identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=' + CFG.apiKey,
      { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email, password, returnSecureToken: true }) });
    keep(j.idToken, j.refreshToken, +j.expiresIn);
  }
  async function token() {
    if (idToken && Date.now() < expires) return idToken;
    const refresh = localStorage.getItem(KEY);
    if (!refresh) { const e = new Error('LOGIN'); e.status = 401; throw e; }
    const j = await call('https://securetoken.googleapis.com/v1/token?key=' + CFG.apiKey,
      { method: 'POST', body: new URLSearchParams({ grant_type: 'refresh_token', refresh_token: refresh }) });
    keep(j.id_token, j.refresh_token, +j.expires_in);
    return idToken;
  }
  const url = async p => CFG.dbUrl + '/' + p + '.json?auth=' + encodeURIComponent(await token());
  return {
    login,
    signedIn: () => !!localStorage.getItem(KEY),
    get: async p => call(await url(p), { cache: 'no-store' }),
    post: async (p, d) => call(await url(p), { method: 'POST', body: JSON.stringify(d) })
  };
})();
