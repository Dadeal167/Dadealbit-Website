const DRAFT_DATABASE = "md-editor-docs";
const DRAFT_STORE = "docs";
const LEGACY_STORE_KEY = "md-editor-docs-v1";
const LEGACY_DRAFT_KEY = "md-editor-draft-v1";
const BROWSER_KEY_PREFIX = "dadealbit-writing-browser-v1:";

function countMarkdown(markdown) {
  const text = markdown
    .replace(/^\uFEFF?---[ \t]*\r?\n[\s\S]*?\r?\n(?:---|\.\.\.)[ \t]*(?:\r?\n|$)/, "")
    .replace(/<!--[\s\S]*?-->/g, "")
    .replace(/^\s{0,3}(?:`{3,}|~{3,})[^\r\n]*$/gm, "")
    .replace(/^ {0,3}\[(?!\^)[^\]\r\n]+\]:[^\r\n]*$/gm, "")
    .replace(/(!?\[[^\]\r\n]*\])\((?:<[^>\r\n]*>|(?:[^()\\\r\n]|\\.|[(][^()\r\n]*[)])*)\)/g, "$1")
    .replace(/(?<=\])\[[^\]\r\n]*\]/g, "")
    .replace(/\bdata:[^\s)<>"']+/gi, "")
    .replace(/<\/?[A-Za-z][A-Za-z0-9:-]*(?:\s[^<>]*)?\/?>/g, "")
    .replace(/&(?:#\d+|#x[\da-f]+|[a-z][a-z\d]*);/gi, "")
    .replace(/\bhttps?:\/\/\S+/gi, "");

  let count = 0;
  for (const _character of text.matchAll(/[\p{L}\p{N}]/gu)) count++;
  return count;
}

function readIndexedWritingCount() {
  if (!globalThis.indexedDB) return Promise.resolve(null);

  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DRAFT_DATABASE);
    let missing = false;

    request.onupgradeneeded = () => {
      missing = true;
      request.transaction.abort();
    };
    request.onerror = () => missing ? resolve(null) : reject(request.error);
    request.onblocked = () => reject(new Error("暂时无法读取浏览器草稿。"));
    request.onsuccess = () => {
      const database = request.result;
      if (!database.objectStoreNames.contains(DRAFT_STORE)) {
        database.close();
        reject(new Error("无法读取浏览器草稿表。"));
        return;
      }

      let count = 0;
      let foundRecords = false;
      let foundValidDrafts = false;
      const transaction = database.transaction(DRAFT_STORE, "readonly");
      const documents = transaction.objectStore(DRAFT_STORE).openCursor();
      documents.onsuccess = () => {
        const cursor = documents.result;
        if (!cursor) return;
        foundRecords = true;
        const draft = cursor.value;
        if (typeof draft?.md === "string") {
          foundValidDrafts = true;
          if (!draft.trashedAt) count += countMarkdown(draft.md);
        }
        cursor.continue();
      };
      transaction.oncomplete = () => {
        database.close();
        if (foundRecords && !foundValidDrafts) reject(new Error("无法读取浏览器草稿内容。"));
        else resolve(count);
      };
      transaction.onabort = () => {
        database.close();
        reject(transaction.error ?? new Error("暂时无法读取浏览器草稿。"));
      };
    };
  });
}

function readLegacyWritingCount() {
  const backup = localStorage.getItem(LEGACY_STORE_KEY);
  if (backup !== null) {
    const { docs } = JSON.parse(backup);
    if (!Array.isArray(docs)) throw new Error("无法读取本地草稿备份。");
    const drafts = docs.filter((draft) => typeof draft?.md === "string");
    if (docs.length && !drafts.length) throw new Error("无法读取本地草稿备份。");
    return drafts.reduce((total, draft) => total + (draft.trashedAt ? 0 : countMarkdown(draft.md)), 0);
  }

  const oldDraft = localStorage.getItem(LEGACY_DRAFT_KEY);
  if (oldDraft !== null) {
    const { md } = JSON.parse(oldDraft);
    if (typeof md === "string") return countMarkdown(md);
  }
  return null;
}

function readBrowserId(userId) {
  const key = BROWSER_KEY_PREFIX + userId;
  const saved = localStorage.getItem(key);
  if (saved) return saved;
  const id = crypto.randomUUID();
  localStorage.setItem(key, id);
  return id;
}

function unpackTotal({ data, error }) {
  if (error) throw error;
  const total = typeof data === "string" && /^\d+$/.test(data) ? Number(data) : data;
  if (!Number.isSafeInteger(total) || total < 0) throw new Error("无法读取写作总字数。");
  return total;
}

export async function readWritingTotal(client) {
  return unpackTotal(await client.rpc("read_dadealbit_writing_total"));
}

export async function readWritingPeriods(client, knownTotal) {
  const timezone = new Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC";
  const { data, error } = await client.rpc("read_dadealbit_writing_periods", { p_timezone: timezone });
  if (error?.code === "PGRST202") {
    return { total: knownTotal ?? await readWritingTotal(client) };
  }
  if (error) throw error;

  return Object.fromEntries(["day", "week", "month", "year", "total"].map((range) => [
    range, unpackTotal({ data: data?.[range] }),
  ]));
}

export async function syncWritingTotal(client, userId) {
  const snapshotAt = Date.now();
  const wordCount = (await readIndexedWritingCount()) ?? readLegacyWritingCount();
  if (wordCount === null) return { total: await readWritingTotal(client), synced: false };

  const browserId = navigator.locks
    ? await navigator.locks.request(BROWSER_KEY_PREFIX + userId, () => readBrowserId(userId))
    : readBrowserId(userId);
  const total = unpackTotal(await client.rpc("sync_dadealbit_writing_total", {
    p_user_id: userId,
    p_browser_id: browserId,
    p_word_count: wordCount,
    p_snapshot_at: snapshotAt,
  }));
  return { total, synced: true };
}
