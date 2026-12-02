// VIGIE's browser client talks only to its approved Cloudflare Worker relay.
// Bungie's API key stays in the Worker secret; never add it to this file.
window.VIGIE_BUNGIE = (() => {
  const WORKER_URL = "https://vigie-bungie-api.loic-reniau.workers.dev";
  const TOKEN_KEY = "jeton";
  const EXPIRY_KEY = "vigieBungieExpiresAt";
  const MEMBERSHIP_KEY = "membershipId";
  const RETURN_KEY = "vigieOAuthReturnTo";
  let expiryTimer = 0;
  try { localStorage.removeItem("vigieWorkerUrl"); } catch (_) {}

  function workerPath(path) {
    return `${WORKER_URL}/api/proxy?path=${encodeURIComponent(path)}`;
  }

  function clearSession() {
    if (expiryTimer) window.clearTimeout(expiryTimer);
    expiryTimer = 0;
    sessionStorage.removeItem(TOKEN_KEY);
    sessionStorage.removeItem(EXPIRY_KEY);
    sessionStorage.removeItem(MEMBERSHIP_KEY);
    window.dispatchEvent(new CustomEvent("vigie:session-expired"));
  }

  function session() {
    const token = sessionStorage.getItem(TOKEN_KEY);
    if (!token) return { active: false, token: null, expiresAt: 0 };
    const expiresAt = Number(sessionStorage.getItem(EXPIRY_KEY));
    // Older sessions did not store their expiration. Ask the user to reconnect
    // instead of displaying a session as active based on a token alone.
    if (!Number.isFinite(expiresAt) || expiresAt <= Date.now() + 15000) {
      clearSession();
      return { active: false, token: null, expiresAt: 0 };
    }
    if (expiryTimer) window.clearTimeout(expiryTimer);
    expiryTimer = window.setTimeout(() => session(), Math.min(2147480000, Math.max(0, expiresAt - Date.now() - 15000)));
    return { active: true, token, expiresAt };
  }

  function saveSession(tokenResponse) {
    const accessToken = tokenResponse && tokenResponse.access_token;
    const expiresIn = Number(tokenResponse && tokenResponse.expires_in);
    if (typeof accessToken !== "string" || !accessToken || !Number.isFinite(expiresIn) || expiresIn <= 0) {
      throw new Error("Bungie n’a pas fourni de session valide. Recommence la connexion.");
    }
    sessionStorage.setItem(TOKEN_KEY, accessToken);
    sessionStorage.setItem(EXPIRY_KEY, String(Date.now() + expiresIn * 1000));
    if (tokenResponse.membership_id) sessionStorage.setItem(MEMBERSHIP_KEY, tokenResponse.membership_id);
    return session();
  }

  function safeReturnPath(value) {
    const allowed = /^(?:index|generateur|equiper|arsenal|collection|raids|donjons|partager|testeur|clan|rapports|sauvegarde)\.html(?:#[a-zA-Z0-9_-]+)?$/;
    const candidate = String(value || "").replace(/^\//, "");
    return allowed.test(candidate) ? candidate : "";
  }

  function addLoginLink(container, returnTo, message, label) {
    if (!container) return;
    container.textContent = message || "Connexion Bungie requise.";
    const link = document.createElement("a");
    link.className = "vigie-auth-link";
    link.href = "oauth.html?return=" + encodeURIComponent(safeReturnPath(returnTo) || "index.html");
    link.textContent = label || "Connecter Bungie";
    container.append(document.createTextNode(" "), link);
  }

  async function fetchApi(path, options = {}) {
    const current = session();
    const headers = { ...(options.headers || {}) };
    delete headers.Authorization;
    if (current.active) headers.Authorization = `Bearer ${current.token}`;
    const response = await fetch(workerPath(`/Platform${path}`), { ...options, headers });
    if (response.status === 401 && current.active) clearSession();
    return response;
  }

  // Validate persisted sessions as soon as any VIGIE page loads.
  session();

  return {
    getWorkerUrl() { return WORKER_URL; },
    session,
    isSessionActive() { return session().active; },
    saveSession,
    clearSession,
    safeReturnPath,
    addLoginLink,
    fetchApi,
    fetchPublic(path, options = {}) {
      return fetch(workerPath(path), options);
    },
    async exchangeCode(code, redirectUri) {
      const response = await fetch(`${WORKER_URL}/oauth/token`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ code, redirectUri })
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "La connexion Bungie a échoué.");
      return result;
    },
    returnKey: RETURN_KEY
  };
})();

