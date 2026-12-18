import { createWritingCard } from "./writing-card.js?v=5";

const projectUrl = "https://gxffairwqnjhmvxbxqtj.supabase.co";
const publishableKey = "sb_publishable__TqmJLS8gP16RgcMsnAb1Q_4nddNQGB";
const storageKey = `sb-${new URL(projectUrl).hostname.split(".")[0]}-auth-token`;
const redirectTo = new URL("./", location.href).href;
const vendorUrl = new URL("./vendor/supabase/2.119.2/supabase.js", import.meta.url);

const openButton = document.querySelector("[data-account-open]");
const openLabel = openButton.querySelector("[data-account-open-label]");
const dialog = document.querySelector("#site-account-dialog");
const signInPanel = dialog.querySelector("[data-account-sign-in]");
const githubButton = dialog.querySelector("[data-account-github]");
const emailForm = dialog.querySelector("[data-account-email-form]");
const emailInput = emailForm.elements.namedItem("email");
const passwordInput = emailForm.elements.namedItem("password");
const passwordButton = emailForm.querySelector('button[type="submit"]');
const phaseOrder = ["idle", "busy", "done"];
const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");

function setLoginPhase(phase) {
  if (!passwordButton) return;
  passwordButton.dataset.phase = phase;
  const now = phaseOrder.indexOf(phase);
  for (const span of passwordButton.querySelectorAll("[data-phase-label]")) {
    const key = span.dataset.phaseLabel;
    const i = phaseOrder.indexOf(key);
    const at = phase === "idle"
      ? (key === "idle" ? "now" : "next")
      : (i < now ? "past" : i === now ? "now" : "next");
    span.dataset.at = at;
    span.setAttribute("aria-hidden", String(key !== phase));
  }
}
const emailLinkButton = emailForm.querySelector("[data-account-email-link]");
const sessionPanel = dialog.querySelector("[data-account-session]");
const identity = dialog.querySelector("[data-account-identity]");
const signOutButton = dialog.querySelector("[data-account-sign-out]");
const accountStatus = dialog.querySelector("[data-account-status]");
const writingCard = createWritingCard(document.querySelector("[data-writing-stats]"));

let clientPromise;
let currentUser = null;

function takeAuthCallback() {
  const url = new URL(location.href);
  const fragment = new URLSearchParams(url.hash.slice(1));
  const code = url.searchParams.get("code");
  const errorCode = url.searchParams.get("error_code") ?? fragment.get("error_code")
    ?? url.searchParams.get("error") ?? fragment.get("error");
  const rejected = Boolean(errorCode || url.searchParams.has("error_description") || fragment.has("error_description"));
  if (!code && !rejected) return null;

  for (const key of ["code", "error", "error_code", "error_description"]) url.searchParams.delete(key);
  if (fragment.has("error") || fragment.has("error_code") || fragment.has("error_description")) url.hash = "";
  history.replaceState(history.state, "", url);
  return { code, rejected, errorCode };
}

const authCallback = takeAuthCallback();

function loadSdk() {
  return new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.src = vendorUrl.href;
    script.addEventListener("load", () => {
      if (window.supabase?.createClient) resolve(window.supabase.createClient);
      else { script.remove(); reject(new Error("Auth SDK unavailable")); }
    }, { once: true });
    script.addEventListener("error", () => {
      script.remove();
      reject(new Error("Auth SDK load failed"));
    }, { once: true });
    document.head.append(script);
  });
}

function showStatus(message, error = false) {
  accountStatus.textContent = message;
  accountStatus.toggleAttribute("data-error", error);
}

function authError(error, fallback) {
  switch (error?.code) {
    case "access_denied": return "登录授权已取消。";
    case "otp_expired":
    case "flow_state_not_found":
    case "flow_state_expired":
    case "bad_code_verifier": return "登录链接已失效。请重新发起登录，并在同一个浏览器中完成。";
    case "over_email_send_rate_limit":
    case "over_request_rate_limit": return "请求太频繁，请稍后再试。";
    case "email_address_not_authorized": return "邮件服务目前只向获准的邮箱发送链接。";
    case "invalid_credentials": return "邮箱或密码不正确。也可以使用邮箱登录链接。";
    case "email_not_confirmed": return "请先确认邮箱，或使用邮箱登录链接。";
    case "provider_disabled": return "GitHub 登录暂未启用。";
    case "signup_disabled": return "目前暂停新账号注册。";
    default: return fallback;
  }
}

function renderSession(client, user) {
  const changed = currentUser?.id !== user?.id;
  currentUser = user;
  const signedIn = Boolean(user);
  openLabel.textContent = signedIn ? "我的账号" : "登录";
  openButton.setAttribute("aria-label", openLabel.textContent);
  signInPanel.hidden = signedIn;
  sessionPanel.hidden = !signedIn;
  identity.textContent = user?.email || user?.user_metadata?.user_name || "已登录";
  writingCard.setSession(client, user?.id);
  if (!changed) return;

  emailInput.value = "";
  passwordInput.value = "";
  showStatus("");
}

function initialize() {
  if (clientPromise) return clientPromise;
  clientPromise = loadSdk().then(async (createClient) => {
    const client = createClient(projectUrl, publishableKey, {
      auth: { flowType: "pkce", detectSessionInUrl: false, storageKey },
    });
    let callbackError = authCallback?.rejected ? { code: authCallback.errorCode } : null;
    if (authCallback?.code && !authCallback.rejected) {
      const result = await client.auth.exchangeCodeForSession(authCallback.code);
      callbackError = result.error;
    }
    const { data, error } = await client.auth.getSession();
    renderSession(client, data.session?.user ?? null);
    client.auth.onAuthStateChange((_event, session) => renderSession(client, session?.user ?? null));
    if (callbackError) {
      showStatus(authError(callbackError, "登录链接未能完成验证。请在发起登录的浏览器里重试。"), true);
      if (!dialog.open) dialog.showModal();
    } else if (error && dialog.open) {
      showStatus("暂时无法读取登录状态，请重新登录。", true);
    }
    return client;
  }).catch((error) => {
    clientPromise = undefined;
    throw error;
  });
  return clientPromise;
}

openButton.addEventListener("click", () => {
  if (!dialog.open) dialog.showModal();
  void initialize().catch(() => showStatus("暂时无法连接登录服务，请重试。", true));
});

async function submitSignIn(progress, fallback, action) {
  const buttons = [githubButton, passwordButton, emailLinkButton];
  if (buttons.some((button) => button.disabled)) return;
  for (const button of buttons) button.disabled = true;
  showStatus(progress);
  try {
    const client = await initialize();
    await action(client);
  } catch (error) {
    showStatus(authError(error, fallback), true);
  } finally {
    for (const button of buttons) button.disabled = false;
  }
}

githubButton.addEventListener("click", () => {
  void submitSignIn("正在打开 GitHub 登录…", "暂时无法打开 GitHub 登录，请重试。", async (client) => {
    const { error } = await client.auth.signInWithOAuth({ provider: "github", options: { redirectTo } });
    if (error) throw error;
  });
});

emailForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const email = emailInput.value.trim();
  const password = passwordInput.value;
  setLoginPhase("busy");
  void submitSignIn("正在登录…", "暂时无法登录，请重试。", async (client) => {
    const { data, error } = await client.auth.signInWithPassword({ email, password });
    if (error) throw error;
    setLoginPhase("done");
    if (!reducedMotion.matches) await new Promise((resolve) => setTimeout(resolve, 620));
    renderSession(client, data.user);
    signOutButton.focus();
  }).finally(() => {
    setLoginPhase("idle");
  });
});

emailLinkButton.addEventListener("click", () => {
  if (!emailInput.reportValidity()) return;
  const email = emailInput.value.trim();
  void submitSignIn("正在发送登录链接…", "登录链接未能发送，请检查邮箱地址后重试。", async (client) => {
    const { error } = await client.auth.signInWithOtp({
      email,
      options: { emailRedirectTo: redirectTo },
    });
    if (error) throw error;
    showStatus("请查收邮件，在这个浏览器打开一次性登录链接。");
  });
});

dialog.addEventListener("close", () => {
  passwordInput.value = "";
  setLoginPhase("idle");
});

signOutButton.addEventListener("click", async () => {
  signOutButton.disabled = true;
  try {
    const client = await initialize();
    const { error } = await client.auth.signOut({ scope: "local" });
    if (error) throw error;
    renderSession(client, null);
    showStatus("已退出登录。");
    (dialog.querySelector("[data-account-github-active]") ?? githubButton).focus();
  } catch {
    showStatus("暂时无法退出登录，请重试。", true);
  } finally {
    signOutButton.disabled = false;
  }
});

function restoreAccount() {
  void initialize().catch(() => {
    if (authCallback && !dialog.open) dialog.showModal();
    showStatus("暂时无法连接登录服务，请重试。", true);
  });
}

function hasStoredSession() {
  try { return Boolean(localStorage.getItem(storageKey)); }
  catch { return false; }
}

if (window.isSecureContext && location.protocol !== "file:") {
  openButton.hidden = false;
  if (authCallback || hasStoredSession()) restoreAccount();
  window.addEventListener("storage", (event) => {
    if (event.key === storageKey && !clientPromise && event.newValue) restoreAccount();
  });
}
