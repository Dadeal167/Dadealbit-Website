import { projectUrl, publishableKey } from "./supabase-config.js";

export const flowStorage = "dadealbit-zhihu-flow-v1";
export const zhihuEndpoint = new URL("/functions/v1/zhihu-auth", projectUrl);
const hex = /^[a-f0-9]{64}$/;

export async function zhihuAvailability() {
  if (location.origin !== "https://dadealbit.xyz") return false;
  try {
    const response = await fetch(zhihuEndpoint, {
      headers: { apikey: publishableKey }, cache: "no-store", signal: AbortSignal.timeout(5000),
    });
    return response.ok && (await response.json()).available === true;
  } catch {
    return false;
  }
}

const LIST_MIN_GAP_MS = 550;
let listQueue = Promise.resolve();
let lastListAt = 0;

function sleep(ms) {
  return ms > 0 ? new Promise(resolve => setTimeout(resolve, ms)) : Promise.resolve();
}

async function runSerializedList(task) {
  const prev = listQueue;
  let release;
  listQueue = new Promise(resolve => { release = resolve; });
  await prev.catch(() => {});
  try {
    const waitMs = Math.max(0, lastListAt + LIST_MIN_GAP_MS - Date.now());
    if (waitMs > 0) await sleep(waitMs);
    lastListAt = Date.now();
    return await task();
  } finally {
    lastListAt = Date.now();
    release();
  }
}

export async function zhihuRequest(data, token) {
  const exec = async () => {
    for (let attempt = 0; attempt <= 3; attempt++) {
      const response = await fetch(zhihuEndpoint, {
        method: "POST",
        headers: {
          apikey: publishableKey,
          "Content-Type": "application/json",
          ...(token ? { Authorization: "Bearer " + token } : {}),
        },
        body: JSON.stringify(data), cache: "no-store", signal: AbortSignal.timeout(45000),
      });
      const result = await response.json().catch(() => ({}));
      if (response.ok) return result;
      if ((response.status === 429 || result.error === "upstream_limit") && attempt < 3) {
        const hint = typeof result.retryAfterMs === "number" ? Math.min(4000, Math.max(400, result.retryAfterMs)) : 0;
        await sleep(Math.max(hint, 750 * (attempt + 1)));
        continue;
      }
      throw new Error(result.error || "upstream_error");
    }
    throw new Error("upstream_limit");
  };
  return data?.action === "list" ? runSerializedList(exec) : exec();
}

export async function startZhihuLogin() {
  const proof = Array.from(crypto.getRandomValues(new Uint8Array(32)), byte => byte.toString(16).padStart(2, "0")).join("");
  const result = await zhihuRequest({ action: "begin", proof, mode: "login" });
  const target = new URL(result.url);
  if (target.origin !== "https://openapi.zhihu.com" || target.pathname !== "/authorize" || !hex.test(result.state)) {
    throw new Error("invalid_state");
  }
  sessionStorage.setItem(flowStorage, JSON.stringify({ state: result.state, proof, mode: "login", returnTo: "home" }));
  location.assign(target.href);
}

