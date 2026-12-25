import { createWritingCard } from "./writing-card.js?v=5";
import { createZhihuStatsCard } from "./zhihu-stats.js?v=2";
import { projectUrl, publishableKey, storageKey, loadSupabaseSdk } from "./supabase-config.js";
import { startZhihuLogin, zhihuAvailability } from "./zhihu-auth.js?v=2";

const redirectTo = new URL("./", location.href).href;

const openButton = document.querySelector("[data-account-open]");
const openIcon = openButton.querySelector("[data-account-open-icon]");
const openAvatar = openButton.querySelector("[data-account-open-avatar]");
const openMonogram = openButton.querySelector("[data-account-open-monogram]");
const openLabel = openButton.querySelector("[data-account-open-label]");
const dialog = document.querySelector("#site-account-dialog");
const signInPanel = dialog.querySelector("[data-account-sign-in]");
const githubButton = dialog.querySelector("[data-account-github]");
const zhihuButton = dialog.querySelector("[data-account-zhihu]");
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
const avatarWrap = dialog.querySelector("[data-account-avatar-wrap]");
const avatarImg = dialog.querySelector("[data-account-avatar]");
const avatarFallback = dialog.querySelector("[data-account-avatar-fallback]");
const avatarBadge = dialog.querySelector("[data-account-avatar-badge]");
const identity = dialog.querySelector("[data-account-identity]");
const providerPill = dialog.querySelector("[data-account-provider]");
const sublineNode = dialog.querySelector("[data-account-subline]");
const profileLink = dialog.querySelector("[data-account-profile-link]");
const signOutButton = dialog.querySelector("[data-account-sign-out]");
const accountStatus = dialog.querySelector("[data-account-status]");
const writingCard = createWritingCard(document.querySelector("[data-writing-stats]"));
const zhihuStatsCard = createZhihuStatsCard(document.querySelector("[data-zhihu-stats]"));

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

function safeHttpsUrl(value, hostSuffix) {
  if (typeof value !== "string" || !value.trim()) return "";
  try {
    const parsed = new URL(value.trim());
    if (parsed.protocol !== "https:") return "";
    if (hostSuffix) {
      const host = parsed.hostname.toLowerCase();
      if (host !== hostSuffix && !host.endsWith("." + hostSuffix)) return "";
    }
    return parsed.href;
  } catch {
    return "";
  }
}

function resolveUserProfile(user) {
  if (!user) return null;
  const meta = user.user_metadata ?? {};
  const isZhihu = Boolean(user.email?.endsWith("@login.dadealbit.invalid")) || meta.provider === "zhihu";
  const isGitHub = user.app_metadata?.provider === "github" || (typeof meta.user_name === "string" && !isZhihu);
  const avatarUrl = isZhihu
    ? safeHttpsUrl(meta.zhihu_avatar_url) || safeHttpsUrl(meta.avatar_url)
    : safeHttpsUrl(meta.avatar_url) || safeHttpsUrl(meta.zhihu_avatar_url);
  const displayName = isZhihu
    ? (typeof meta.zhihu_name === "string" && meta.zhihu_name.trim()) ||
      (typeof meta.full_name === "string" && meta.full_name.trim()) || "知乎用户"
    : (typeof meta.full_name === "string" && meta.full_name.trim()) ||
      (typeof meta.user_name === "string" && meta.user_name.trim()) ||
      user.email || "已登录";
  const headline = typeof meta.zhihu_headline === "string" ? meta.zhihu_headline.trim() : "";
  const profileUrl = isZhihu ? safeHttpsUrl(meta.zhihu_url, "zhihu.com") : "";
  const subline = isZhihu
    ? (headline || "已通过知乎授权登录")
    : (user.email && user.email !== displayName ? user.email : isGitHub ? "GitHub 账号已登录" : "邮箱账号已登录");
  const providerLabel = isZhihu ? "知乎登录" : isGitHub ? "GitHub" : "邮箱登录";
  const monogram = isZhihu ? "知" : (displayName.trim().slice(0, 1).toUpperCase() || "账");
  return { isZhihu, isGitHub, avatarUrl, displayName, subline, providerLabel, profileUrl, monogram };
}

function applyAvatar(imgEl, fallbackEl, url, monogram, isZhihu) {
  fallbackEl.textContent = monogram;
  fallbackEl.classList.toggle("is-zhihu", isZhihu);
  if (url) {
    imgEl.onerror = () => {
      imgEl.hidden = true;
      fallbackEl.hidden = false;
    };
    if (imgEl.getAttribute("src") !== url) imgEl.src = url;
    imgEl.hidden = false;
    fallbackEl.hidden = true;
  } else {
    imgEl.removeAttribute("src");
    imgEl.hidden = true;
    fallbackEl.hidden = false;
  }
}

function renderSession(client, user) {
  const changed = currentUser?.id !== user?.id;
  currentUser = user;
  const profile = resolveUserProfile(user);
  const signedIn = Boolean(profile);
  openButton.classList.toggle("account-open--signed-in", signedIn);
  openButton.classList.toggle("account-open--zhihu", Boolean(profile?.isZhihu));
  if (profile) {
    openIcon.hidden = true;
    applyAvatar(openAvatar, openMonogram, profile.avatarUrl, profile.monogram, profile.isZhihu);
    openLabel.textContent = profile.displayName;
    openButton.setAttribute("aria-label", `${profile.displayName}（${profile.providerLabel}）`);

    avatarWrap.classList.toggle("is-zhihu", profile.isZhihu);
    applyAvatar(avatarImg, avatarFallback, profile.avatarUrl, profile.monogram, profile.isZhihu);
    avatarBadge.hidden = !profile.isZhihu;
    identity.textContent = profile.displayName;
    providerPill.textContent = profile.providerLabel;
    providerPill.classList.toggle("is-zhihu", profile.isZhihu);
    providerPill.hidden = false;
    sublineNode.textContent = profile.subline;
    if (profile.profileUrl) {
      profileLink.href = profile.profileUrl;
      profileLink.hidden = false;
    } else {
      profileLink.removeAttribute("href");
      profileLink.hidden = true;
    }
  } else {
    openIcon.hidden = false;
    openAvatar.hidden = true;
    openAvatar.removeAttribute("src");
    openMonogram.hidden = true;
    openLabel.textContent = "登录";
    openButton.setAttribute("aria-label", "登录");
    identity.textContent = "";
    providerPill.hidden = true;
    sublineNode.textContent = "";
    profileLink.hidden = true;
  }
  signInPanel.hidden = signedIn;
  sessionPanel.hidden = !signedIn;
  writingCard.setSession(client, user?.id);
  zhihuStatsCard.setSession(client, user);
  if (!changed) return;

  emailInput.value = "";
  passwordInput.value = "";
  showStatus("");
}

function initialize() {
  if (clientPromise) return clientPromise;
  clientPromise = loadSupabaseSdk().then(async (createClient) => {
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
  if (zhihuButton.hidden) void zhihuAvailability().then(available => { zhihuButton.hidden = !available; });
  void initialize().catch(() => showStatus("暂时无法连接登录服务，请重试。", true));
});

async function submitSignIn(progress, fallback, action) {
  const buttons = [githubButton, zhihuButton, passwordButton, emailLinkButton];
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

function setZhihuPhase(phase) {
  if (!zhihuButton) return;
  zhihuButton.dataset.phase = phase;
  for (const span of zhihuButton.querySelectorAll("[data-zhihu-phase]")) {
    const key = span.dataset.zhihuPhase;
    const at = phase === "idle"
      ? (key === "idle" ? "now" : "next")
      : (key === "busy" ? "now" : "past");
    span.dataset.at = at;
    span.setAttribute("aria-hidden", String(key !== phase));
  }
}

zhihuButton.addEventListener("pointermove", (event) => {
  if (reducedMotion.matches) return;
  const rect = zhihuButton.getBoundingClientRect();
  const nx = ((event.clientX - rect.left) / Math.max(rect.width, 1) - 0.5) * 2;
  const ny = ((event.clientY - rect.top) / Math.max(rect.height, 1) - 0.5) * 2;
  zhihuButton.style.setProperty("--zh-seal-x", `${(nx * 2.4).toFixed(2)}px`);
  zhihuButton.style.setProperty("--zh-seal-y", `${(ny * 1.6).toFixed(2)}px`);
});

zhihuButton.addEventListener("pointerleave", () => {
  zhihuButton.style.setProperty("--zh-seal-x", "0px");
  zhihuButton.style.setProperty("--zh-seal-y", "0px");
});

zhihuButton.addEventListener("click", () => {
  setZhihuPhase("busy");
  void submitSignIn("正在打开知乎授权…", "暂时无法打开知乎登录，请重试。", startZhihuLogin).finally(() => {
    setZhihuPhase("idle");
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
