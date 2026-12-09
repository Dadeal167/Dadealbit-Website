'use strict';

const artworkEmbedded = window !== window.parent &&
  new URLSearchParams(location.search).get('embed') === 'editor';

const artworkEditing = artworkEmbedded && new URLSearchParams(location.search).has('edit');

if (artworkEmbedded) {
  document.documentElement.dataset.artworkEmbed = '';
  window.addEventListener('keydown', event => {
    if (event.key !== 'Escape' || event.isComposing || event.defaultPrevented) return;
    window.parent.postMessage({ type: 'dadealbit:artwork:cancel' }, location.origin);
  });
}

function connectArtworkEditor(restore) {
  if (!artworkEmbedded) return;
  const receive = event => {
    if (event.origin !== location.origin || event.source !== window.parent ||
        event.data?.type !== 'dadealbit:artwork:init') return;
    window.removeEventListener('message', receive);
    restore(event.data.project);
  };
  if (artworkEditing) window.addEventListener('message', receive);
  window.parent.postMessage({ type: 'dadealbit:artwork:ready' }, location.origin);
}

function sendArtworkToEditor(render, alt, project) {
  if (typeof crypto.randomUUID !== 'function') {
    throw new Error('请在 HTTPS 页面打开工作台后再插入编辑器。');
  }
  const id = crypto.randomUUID();
  const editorUrl = new URL('../editor/', location.href);
  editorUrl.searchParams.set('artwork', id);
  const destination = artworkEmbedded ? window.parent : window.open(editorUrl, '_blank');
  if (!destination) throw new Error('浏览器拦截了编辑器窗口。请允许弹出窗口后重试。');

  return new Promise((resolve, reject) => {
    let ready = artworkEmbedded;
    let sent = false;
    let finished = false;
    let png;
    const timer = window.setTimeout(() => {
      finish(new Error('编辑器连接超时。图形仍在工作台，可以重试或导出。'));
    }, 20000);

    function finish(error) {
      if (finished) return;
      finished = true;
      window.clearTimeout(timer);
      window.removeEventListener('message', receive);
      if (error) reject(error);
      else resolve();
    }

    function submit() {
      if (finished || !ready || !png || sent) return;
      sent = true;
      destination.postMessage({ type: 'dadealbit:artwork:image', id, png, alt, project: project() }, location.origin);
    }

    function receive(event) {
      if (event.source !== destination || event.origin !== location.origin || event.data?.id !== id) return;
      if (event.data.type === 'dadealbit:artwork:ready') {
        ready = true;
        try { submit(); } catch (error) { finish(error); }
      } else if (sent && event.data.type === 'dadealbit:artwork:received') {
        finish(typeof event.data.error === 'string' ? new Error(event.data.error) : undefined);
      }
    }

    window.addEventListener('message', receive);
    Promise.resolve().then(render).then(image => {
      png = image;
      submit();
    }).catch(finish);
  });
}

function captureArtworkSource({ image, width, height, savedSource }) {
  if (savedSource) return savedSource;
  const canvas = document.createElement('canvas');
  const context = canvas.getContext('2d');
  if (!context) throw new Error('无法保存描图原图。');
  for (const limit of [1536, 768]) {
    const scale = Math.min(1, limit / Math.max(width, height));
    canvas.width = Math.max(1, Math.round(width * scale));
    canvas.height = Math.max(1, Math.round(height * scale));
    context.drawImage(image, 0, 0, canvas.width, canvas.height);
    const png = canvas.toDataURL('image/png');
    if (png.length <= 4 * 1024 * 1024) return png;
    const webp = canvas.toDataURL('image/webp', 0.94);
    if (webp.length <= 4 * 1024 * 1024) return webp;
  }
  throw new Error('原图过大，无法随稿保存。');
}

async function makeArtworkPng(drawing, includeOutline) {
  const svg = EquationVector.toSvg(drawing, includeOutline);
  const url = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' }));
  try {
    const image = new Image();
    image.src = url;
    await image.decode();
    const canvas = document.createElement('canvas');
    const scale = Math.min(2, 1536 / Math.max(drawing.width, drawing.height));
    canvas.width = Math.max(1, Math.round(drawing.width * scale));
    canvas.height = Math.max(1, Math.round(drawing.height * scale));
    const context = canvas.getContext('2d');
    if (!context) throw new Error('无法生成配图。仍可导出 SVG。');
    context.drawImage(image, 0, 0, canvas.width, canvas.height);
    const png = canvas.toDataURL('image/png');
    if (!png.startsWith('data:image/png;base64,') || png.length > 6 * 1024 * 1024) {
      throw new Error('配图过大，请降低描图分辨率后重试。');
    }
    return png;
  } finally {
    URL.revokeObjectURL(url);
  }
}
