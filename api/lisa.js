'use strict';

const firebaseKey = 'AIzaSyAgg131fEL-rTr44RKgR-gs_bOr3-FcPVU';
const membership = 'https://firestore.googleapis.com/v1/projects/kittycorp-crm/databases/(default)/documents/workspaces/sales/members/';
const gateway = 'https://lisa-beta-gateway.social-910.workers.dev/api/v1';
const client = { platform: 'web', app_version: '1.0.8' };
const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const tokenPattern = /^[\w-]+\.[\w-]+\.[\w-]+$/;
const betaPolicy = 'https://github.com/psychspy7/LISA-/blob/main/docs/BETA_DATA_POLICY.md';

class RequestError extends Error {
  constructor(status, code) {
    super(code);
    this.status = status;
  }
}

function validToken(value) {
  return typeof value === 'string' && value.length <= 4096 && tokenPattern.test(value);
}

async function teamMember(authorization) {
  const idToken = authorization?.startsWith('Bearer ') && authorization.slice(7);
  if (!validToken(idToken)) throw new RequestError(401, 'TEAM_SIGN_IN_REQUIRED');

  const lookup = await fetch('https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=' + firebaseKey, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ idToken }),
    signal: AbortSignal.timeout(5000)
  });
  if (!lookup.ok) {
    if (lookup.status >= 500) throw new RequestError(503, 'TEAM_AUTH_UNAVAILABLE');
    throw new RequestError(401, 'TEAM_SIGN_IN_REQUIRED');
  }
  const user = (await lookup.json()).users?.[0];
  if (!user?.emailVerified || typeof user.email !== 'string' || user.disabled) {
    throw new RequestError(403, 'TEAM_MEMBERSHIP_REQUIRED');
  }
  const document = await fetch(membership + encodeURIComponent(user.email.toLowerCase()), {
    headers: { Authorization: authorization },
    signal: AbortSignal.timeout(5000)
  });
  if (document.status >= 500) throw new RequestError(503, 'TEAM_AUTH_UNAVAILABLE');
  if (!document.ok || (await document.json()).fields?.active?.booleanValue !== true) {
    throw new RequestError(403, 'TEAM_MEMBERSHIP_REQUIRED');
  }
}

async function upstream(path, payload, token) {
  const headers = { 'X-LISA-App-Version': client.app_version, 'X-LISA-Platform': client.platform };
  if (payload) headers['Content-Type'] = 'application/json';
  if (token) headers.Authorization = 'Bearer ' + token;

  const response = await fetch(gateway + path, {
    method: payload ? 'POST' : 'GET',
    headers,
    body: payload ? JSON.stringify(payload) : undefined,
    redirect: 'error',
    signal: AbortSignal.timeout(path === '/chat' ? 21000 : 5000)
  });
  const value = await response.json();
  if (!response.ok) {
    if (response.status === 426) throw new RequestError(503, 'LISA_UPDATE_REQUIRED');
    if (response.status === 429) throw new RequestError(429, 'LISA_RATE_LIMITED');
    if (['AUTH_REQUIRED', 'CONSENT_REQUIRED', 'CONSENT_RENEWAL_REQUIRED', 'ACCOUNT_INACTIVE'].includes(value.code)) {
      throw new RequestError(409, 'LISA_RECONNECT_REQUIRED');
    }
    throw new RequestError(503, 'LISA_UNAVAILABLE');
  }
  return value;
}

function messagesFrom(input) {
  if (!Array.isArray(input) || !input.length || input.length > 9) {
    throw new RequestError(400, 'LISA_BAD_MESSAGE');
  }
  const messages = input.map(turn => {
    if (!['user', 'assistant'].includes(turn?.role) || typeof turn.content !== 'string'
      || !turn.content.trim() || turn.content.length > 2500) throw new RequestError(400, 'LISA_BAD_MESSAGE');
    return { role: turn.role, content: turn.content.trim() };
  });
  if (messages.at(-1).role !== 'user') throw new RequestError(400, 'LISA_BAD_MESSAGE');
  return messages;
}

async function dispatch(body) {
  if (body?.action === 'connect') {
    if (!uuid.test(body.userRef || '') || !uuid.test(body.deviceRef || '')
      || typeof body.policyVersion !== 'string') throw new RequestError(400, 'LISA_BAD_CONSENT');
    const policy = await upstream('/beta/policy');
    if (body.policyVersion !== policy.version) throw new RequestError(409, 'LISA_RECONNECT_REQUIRED');

    const session = await upstream('/auth/session', {
      ...client,
      user_ref: body.userRef,
      device_fingerprint: body.deviceRef
    });
    if (!validToken(session.token)) throw new RequestError(503, 'LISA_UNAVAILABLE');
    if (!session.consented) {
      await upstream('/beta/consent', { action: 'agree', platform: client.platform }, session.token);
    }
    return { token: session.token };
  }
  if (!validToken(body?.token)) throw new RequestError(400, 'LISA_RECONNECT_REQUIRED');
  if (body.action === 'chat') {
    const result = await upstream('/chat', {
      ...client,
      messages: messagesFrom(body.messages),
      web_enabled: false,
      max_tokens: 450
    }, body.token);
    const reply = typeof result.reply === 'string' ? result.reply.trim().slice(0, 8000) : '';
    if (!reply) throw new RequestError(503, 'LISA_UNAVAILABLE');
    return { reply };
  }
  if (body.action === 'withdraw') {
    await upstream('/beta/consent', { action: 'withdraw', platform: client.platform }, body.token);
    return { ok: true };
  }
  throw new RequestError(400, 'LISA_BAD_ACTION');
}

module.exports = async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  try {
    if (!['GET', 'POST'].includes(req.method)) {
      res.setHeader('Allow', 'GET, POST');
      throw new RequestError(405, 'METHOD_NOT_ALLOWED');
    }
    await teamMember(req.headers.authorization);
    if (req.method === 'GET') {
      const policy = await upstream('/beta/policy');
      return res.status(200).json({ version: policy.version, url: betaPolicy });
    }
    if (!req.body || typeof req.body !== 'object' || JSON.stringify(req.body).length > 22000) {
      throw new RequestError(400, 'LISA_BAD_REQUEST');
    }
    return res.status(200).json(await dispatch(req.body));
  } catch (error) {
    return res.status(error.status || 503).json({ code: error.status ? error.message : 'LISA_UNAVAILABLE' });
  }
};

