const DRAFT_DATABASE = "md-editor-docs";
const DRAFT_STORE = "docs";
const LEGACY_STORE_KEY = "md-editor-docs-v1";
const LEGACY_DRAFT_KEY = "md-editor-draft-v1";

function countMarkdown(markdown) {
  const text = markdown
    .replace(/^\uFEFF?---[ \t]*\r?\n[\s\S]*?\r?\n(?:---|\.\.\.)[ \t]*(?:\r?\n|$)/, "")
    .replace(/<!--[\s\S]*?-->/g, "")
    .replace(/\[dadealbit-artwork:[^\]\r\n]+\]/g, "")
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

function localWritingDraft(draft, userId) {
  if (typeof draft?.md !== "string" || (draft.cloudSync?.userId && draft.cloudSync.userId !== userId)) return null;
  const link = draft.cloudSync?.userId === userId && typeof draft.cloudSync.documentId === "string" &&
    Number.isSafeInteger(draft.cloudSync.revision) && draft.cloudSync.revision > 0 ? draft.cloudSync : null;
  // Trashing a browser copy does not delete the shared cloud document.
  if (draft.trashedAt && link) return null;
  const documentId = link?.documentId ?? draft.id;
  const modifiedAt = Math.max(
    Number.isSafeInteger(draft.at) ? draft.at : 0,
    Number.isSafeInteger(draft.trashedAt) ? draft.trashedAt : 0,
    0,
  );
  return {
    document_id: typeof documentId === "string" && documentId.length > 0 &&
      new TextEncoder().encode(documentId).length <= 512 ? documentId : "",
    revision: link?.revision ?? 0,
    modified_at: modifiedAt,
    word_count: draft.trashedAt ? 0 : countMarkdown(draft.md),
  };
}

function newerThan(draft, previous) {
  return !previous || draft.revision > previous.revision ||
    (draft.revision === previous.revision && draft.modified_at > previous.modified_at);
}

function summarizeDrafts(rows) {
  const documents = new Map();
  let legacyWords = 0;
  for (const row of rows) {
    if (!row) continue;
    if (!row.document_id) {
      legacyWords += row.word_count;
    } else if (newerThan(row, documents.get(row.document_id))) {
      documents.set(row.document_id, row);
    }
  }
  return { documents: [...documents.values()], legacyWords };
}

function readIndexedWritingDrafts(userId, signal) {
  if (!globalThis.indexedDB) return Promise.resolve(null);

  return new Promise((resolve, reject) => {
    signal.throwIfAborted();
    const request = indexedDB.open(DRAFT_DATABASE);
    let missing = false;
    let finished = false;
    function finish(settle, value) {
      if (finished) return;
      finished = true;
      signal.removeEventListener("abort", cancel);
      settle(value);
    }
    function cancel() { finish(reject, signal.reason); }
    signal.addEventListener("abort", cancel, { once: true });

    request.onupgradeneeded = () => {
      missing = true;
      request.transaction.abort();
    };
    request.onerror = () => missing ? finish(resolve, null) : finish(reject, request.error);
    request.onblocked = () => finish(reject, new Error("暂时无法读取浏览器草稿。"));
    request.onsuccess = () => {
      const database = request.result;
      if (finished || !database.objectStoreNames.contains(DRAFT_STORE)) {
        database.close();
        if (!finished) finish(reject, new Error("无法读取浏览器草稿表。"));
        return;
      }

      const drafts = [];
      let foundRecords = false;
      let foundValidDrafts = false;
      const transaction = database.transaction(DRAFT_STORE, "readonly");
      const documents = transaction.objectStore(DRAFT_STORE).openCursor();
      documents.onsuccess = () => {
        const cursor = documents.result;
        if (!cursor || finished) return;
        foundRecords = true;
        if (typeof cursor.value?.md === "string") {
          foundValidDrafts = true;
          const draft = localWritingDraft(cursor.value, userId);
          if (draft) drafts.push(draft);
        }
        cursor.continue();
      };
      transaction.oncomplete = () => {
        database.close();
        if (foundRecords && !foundValidDrafts) finish(reject, new Error("无法读取浏览器草稿内容。"));
        else finish(resolve, summarizeDrafts(drafts));
      };
      transaction.onabort = () => {
        database.close();
        finish(reject, transaction.error ?? new Error("暂时无法读取浏览器草稿。"));
      };
    };
  });
}

export async function readLocalWritingDrafts(userId, signal) {
  const indexed = await readIndexedWritingDrafts(userId, signal);
  if (indexed) return indexed;
  const backup = localStorage.getItem(LEGACY_STORE_KEY);
  if (backup !== null) {
    try {
      const { docs } = JSON.parse(backup);
      if (!Array.isArray(docs)) throw new Error("无法读取本地草稿备份。");
      const drafts = docs.filter((draft) => typeof draft?.md === "string");
      if (docs.length && !drafts.length) throw new Error("无法读取本地草稿备份。");
      return summarizeDrafts(drafts.map((draft) => localWritingDraft(draft, userId)));
    } catch {
      return { documents: [], legacyWords: 0 };
    }
  }
  const oldDraft = localStorage.getItem(LEGACY_DRAFT_KEY);
  let markdown = "";
  if (oldDraft) {
    try {
      const parsed = JSON.parse(oldDraft);
      if (typeof parsed?.md === "string") markdown = parsed.md;
    } catch {
      markdown = "";
    }
  }
  return { documents: [], legacyWords: markdown ? countMarkdown(markdown) : 0 };
}

export function localWritingWords(drafts, acknowledgements) {
  const pending = acknowledgements
    ? drafts.documents.filter((draft) => newerThan(draft, acknowledgements.get(draft.document_id)))
    : drafts.documents;
  return pending.reduce((sum, draft) => sum + draft.word_count, drafts.legacyWords);
}

function nonnegativeInteger(value) {
  const number = typeof value === "string" && /^\d+$/.test(value) ? Number(value) : value;
  if (!Number.isSafeInteger(number) || number < 0) throw new Error("无法读取写作统计。");
  return number;
}

function unpackWritingStats({ data, error }) {
  if (error) throw error;
  if (!Array.isArray(data?.documents)) throw new Error("无法读取已同步的文档。");
  const documents = new Map(data.documents.map(({ document_id, revision, modified_at }) => [
    document_id, { revision: nonnegativeInteger(revision), modified_at: nonnegativeInteger(modified_at) },
  ]));
  const counts = Object.fromEntries(["day", "week", "month", "year", "total"].map((range) => [
    range, nonnegativeInteger(data[range]),
  ]));
  const history = data.history && Object.fromEntries(Object.keys(counts).map((range) => {
    const series = data.history[range];
    if (!Array.isArray(series) || series.length > 31) throw new Error("无法读取字数趋势。");
    return [range, series.map(({ start, first, later }) => {
      if (typeof start !== "string" || !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(start)) {
        throw new Error("无法读取字数趋势。");
      }
      return { start, first: nonnegativeInteger(first), later: nonnegativeInteger(later) };
    })];
  }));
  return { ...counts, documents, history, timezone: data.timezone };
}

async function writingRpc(client, name, args, signal) {
  signal.throwIfAborted();
  let cancel;
  const aborted = new Promise((_, reject) => {
    cancel = () => reject(signal.reason);
    signal.addEventListener("abort", cancel, { once: true });
  });
  try {
    return await Promise.race([client.rpc(name, args).abortSignal(signal), aborted]);
  } finally {
    signal.removeEventListener("abort", cancel);
  }
}

export async function readWritingPeriods(client, signal) {
  return unpackWritingStats(await writingRpc(client, "read_dadealbit_document_writing_stats", undefined, signal));
}

export async function syncWritingDrafts(client, userId, drafts, signal) {
  const timezone = new Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC";
  let stats;
  for (let start = 0; start < drafts.documents.length; start += 250) {
    stats = unpackWritingStats(await writingRpc(client, "sync_dadealbit_document_writing_stats", {
      p_user_id: userId,
      p_documents: drafts.documents.slice(start, start + 250),
      p_timezone: timezone,
    }, signal));
  }
  return stats ?? await readWritingPeriods(client, signal);
}
