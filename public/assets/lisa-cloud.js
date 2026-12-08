'use strict';

const LisaCloud = (() => {
  const api = '/api/lisa';
  const errors = {
    TEAM_SIGN_IN_REQUIRED: 'Sign in to the team workspace to use LISA Cloud.',
    TEAM_MEMBERSHIP_REQUIRED: 'This account doesn’t have access to LISA Cloud.',
    LISA_RECONNECT_REQUIRED: 'The cloud session expired or its policy changed. Review the policy to reconnect.',
    LISA_RATE_LIMITED: 'LISA Cloud is busy. Give it a moment, then try again.',
    LISA_UPDATE_REQUIRED: 'LISA Cloud is updating. Workspace skills are still available.'
  };
  let identity = null;
  let token = null;

  async function request(payload, signal) {
    const session = identity;
    if (!session) throw Error(errors.TEAM_SIGN_IN_REQUIRED);
    const credentials = await session.getToken();
    if (identity !== session) throw Error(errors.TEAM_SIGN_IN_REQUIRED);
    try {
      const response = await fetch(api, {
        method: payload ? 'POST' : 'GET',
        headers: { Authorization: 'Bearer ' + credentials, ...(payload ? { 'Content-Type': 'application/json' } : {}) },
        body: payload ? JSON.stringify(payload) : undefined,
        signal
      });
      const data = await response.json();
      if (!response.ok) throw Object.assign(Error('LISA Cloud is temporarily unavailable. Try again or use Workspace.'), { code: data.code });
      if (identity !== session) throw Error(errors.TEAM_SIGN_IN_REQUIRED);
      return data;
    } catch (error) {
      if (error.name === 'AbortError') throw error;
      if (error.code === 'LISA_RECONNECT_REQUIRED') token = null;
      throw Object.assign(Error(errors[error.code] || 'LISA Cloud is temporarily unavailable. Try again or use Workspace.'), { code: error.code });
    }
  }

  function ids() {
    const key = 'lisa-cloud:' + identity.uid;
    let saved;
    try { saved = JSON.parse(localStorage.getItem(key)); } catch {}
    if (saved && typeof saved.userRef === 'string' && typeof saved.deviceRef === 'string') return saved;
    const refs = { userRef: crypto.randomUUID(), deviceRef: crypto.randomUUID() };
    try { localStorage.setItem(key, JSON.stringify(refs)); } catch {}
    return refs;
  }

  return {
    available: () => Boolean(identity),
    connected: () => Boolean(token),
    setIdentity(next) { identity = next; token = null; },
    policy: signal => request(null, signal),
    async connect(policyVersion, signal) {
      const data = await request({ action: 'connect', policyVersion, ...ids() }, signal);
      token = data.token;
    },
    async chat(messages, signal) {
      const data = await request({ action: 'chat', token, messages }, signal);
      return data.reply;
    },
    async withdraw(signal) {
      await request({ action: 'withdraw', token }, signal);
      token = null;
    }
  };
})();

