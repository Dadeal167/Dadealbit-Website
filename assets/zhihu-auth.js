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

export async function zhihuRequest(data, token) {
  const response = await fetch(zhihuEndpoint, {
    method: "POST",
    headers: {
      apikey: publishableKey,
      "Content-Type": "application/json",
      ...(token ? { Authorization: "Bearer " + token } : {}),
    },
    body: JSON.stringify(data), cache: "no-store", signal: AbortSignal.timeout(45000),
  });
  const result = await response.json();
  if (!response.ok) throw new Error(result.error || "upstream_error");
  return result;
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

