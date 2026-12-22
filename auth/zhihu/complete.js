import { projectUrl, publishableKey, storageKey, loadSupabaseSdk } from "../../assets/supabase-config.js";
import { flowStorage, zhihuRequest } from "../../assets/zhihu-auth.js";

const params = new URLSearchParams(location.search);
history.replaceState(null, "", location.pathname);

const status = document.querySelector("[data-zhihu-status]");
const returnLink = document.querySelector("[data-zhihu-return]");

async function complete() {
  const pending = JSON.parse(sessionStorage.getItem(flowStorage) || "null");
  const state = params.getAll("state");
  const code = params.getAll("authorization_code");
  if (!pending || state.length !== 1 || state[0] !== pending.state ||
      !/^[a-f0-9]{64}$/.test(pending.proof) || !["login", "link"].includes(pending.mode)) {
    throw new Error("invalid_state");
  }
  sessionStorage.removeItem(flowStorage);
  const finishAt = pending.returnTo === "home" ? "/" : "/editor/?zhihu=1";
  returnLink.href = finishAt;
  returnLink.textContent = pending.returnTo === "home" ? "返回首页" : "返回编辑器";
  if (params.has("error")) throw new Error("authorization_denied");
  if (code.length !== 1 || !code[0]) throw new Error("invalid_callback");

  const createClient = await loadSupabaseSdk();
  const client = createClient(projectUrl, publishableKey, {
    auth: { flowType: "pkce", detectSessionInUrl: false, storageKey },
  });
  const { data, error } = await client.auth.getSession();
  if (error || (pending.mode === "link" && !data.session)) throw new Error("authorization_required");
  if (pending.mode === "login" && data.session) throw new Error("another_session");
  const response = await zhihuRequest({ action: "exchange", state: state[0], code: code[0], proof: pending.proof },
    pending.mode === "link" ? data.session.access_token : undefined);
  if (pending.mode === "login") {
    if (typeof response.tokenHash !== "string" || !response.tokenHash) throw new Error("invalid_response");
    const result = await client.auth.verifyOtp({ type: "email", token_hash: response.tokenHash });
    if (result.error || !result.data.session) throw new Error("session_failed");
  } else if (response.linked !== true) {
    throw new Error("invalid_response");
  }
  location.replace(finishAt);
}

const errors = {
  account_conflict: "这个知乎账号已绑定其他云端账号，或当前云端账号已绑定其他知乎账号。",
  another_session: "这个浏览器已有云端登录。请在原账号内绑定知乎，或退出后再登录。",
  authorization_denied: "已取消知乎授权。",
  authorization_required: "授权或登录已过期，请返回后重新发起授权。",
  invalid_state: "连接已过期，或不是在发起授权的标签页完成。请重新发起授权。",
  verified_email_required: "原云端账号需要已验证的邮箱。请使用原方式登录并验证邮箱。",
};
void complete().catch(error => {
  status.textContent = (Object.hasOwn(errors, error.message) ? errors[error.message] : null) ||
    "未能完成知乎授权。请返回后重试。";
});

