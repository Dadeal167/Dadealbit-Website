export const projectUrl = "https://gxffairwqnjhmvxbxqtj.supabase.co";
export const publishableKey = "sb_publishable__TqmJLS8gP16RgcMsnAb1Q_4nddNQGB";
export const storageKey = "sb-" + new URL(projectUrl).hostname.split(".")[0] + "-auth-token";
export const vendorUrl = new URL("./vendor/supabase/2.119.2/supabase.js", import.meta.url);

export function loadSupabaseSdk() {
  return new Promise((resolve, reject) => {
    if (window.supabase?.createClient) { resolve(window.supabase.createClient); return; }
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

