// Direct logging, without the DOM, so tools/log-dispatch.test.mjs can run it under plain `node --test`.
// The log button starts .github/workflows/log-from-issue.yml through its workflow_dispatch trigger with the same
// command an issue title would carry ("episode denziman 3"); the workflow applies it as "log: <command>".
// It needs a fine-grained token for this repo with only Actions: Read and write. The token lives in this
// browser's localStorage and nowhere else: never in the repo, a log line or an error message.
export const REPO = 'axelono/sentai-watch-log';
export const WORKFLOW = 'log-from-issue.yml';
export const DISPATCH_URL = `https://api.github.com/repos/${REPO}/actions/workflows/${WORKFLOW}/dispatches`;
export const TOKEN_KEY = 'sentai-log-token';
export const TOKEN_PROMPT = 'To log from this device, paste a fine-grained GitHub token for sentai-watch-log '
  + 'with only "Actions: Read and write". It is saved in this browser only.';

// Where logging works: the live page, and a copy on one's own computer. Not on a preview (raw.githack.com): that address is
// shared by everybody's projects, so a token saved there could be read by any of them.
export const canLogFrom = host => ['axelono.github.io', 'localhost', '127.0.0.1'].includes(host);

// GitHub tokens are letters, digits and underscores; anything else is a bad paste (and would break the header).
const looksLikeToken = token => /^[A-Za-z0-9_]{20,}$/.test(token);

// The saved token, through a Storage-like object (localStorage on the page). Every call survives a storage that
// throws (private mode, blocked storage); set() reads the token back, so it is only true if it really was saved.
export function tokenStore(storage) {
  return {
    get() { try { return storage?.getItem(TOKEN_KEY) || null; } catch { return null; } },
    set(token) {
      try { storage.setItem(TOKEN_KEY, token); return storage.getItem(TOKEN_KEY) === token; } catch { return false; }
    },
    forget() { try { storage?.removeItem(TOKEN_KEY); return true; } catch { return false; } },
  };
}

// The token to log with: the saved one, or one asked for now and saved first. Anything but {token} means
// "do nothing": the user cancelled, pasted something that is not a token, or this browser could not keep it.
export function tokenForLogging(store, ask) {
  const saved = store.get();
  if (saved) return { token: saved };
  const token = (ask() ?? '').trim();
  if (!token) return { cancelled: true };
  if (!looksLikeToken(token)) return { invalid: true };
  if (!store.set(token)) return { unsaved: true };
  return { token };
}

// Starts the workflow. Returns {ok: true}, or {ok: false, reason, status} where reason is
//   'token'   GitHub turned the token down (401 expired or revoked; 403 or 404: it cannot run this workflow)
//   'github'  any other refusal (a rate limit, a 422, GitHub down)
//   'offline' no answer at all
export async function dispatchLog(command, token, fetchFn = globalThis.fetch) {
  let response;
  try {
    response = await fetchFn(DISPATCH_URL, {
      method: 'POST',
      headers: { Authorization: 'Bearer ' + token, Accept: 'application/vnd.github+json',
        'X-GitHub-Api-Version': '2022-11-28', 'Content-Type': 'application/json' },
      body: JSON.stringify({ ref: 'main', inputs: { command } }),
    });
  } catch {
    return { ok: false, reason: 'offline' };
  }
  if (response.ok) return { ok: true };
  const { status } = response;
  const rateLimited = status === 403 && response.headers?.get?.('x-ratelimit-remaining') === '0';
  if (status === 401 || ((status === 403 || status === 404) && !rateLimited)) return { ok: false, reason: 'token', status };
  return { ok: false, reason: 'github', status };
}
