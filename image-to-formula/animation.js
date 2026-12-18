(function (root) {
  'use strict';

  const MAX_SELECTABLE_FRAMES = 36;
  const DEFAULT_TARGET_FRAMES = 12;

  function detectMime(bytes, declaredType = '') {
    const clean = String(declaredType || '').toLowerCase().split(';')[0].trim();
    if (bytes.length >= 12 &&
        bytes[0] === 0x52 && bytes[1] === 0x49 && bytes[2] === 0x46 && bytes[3] === 0x46 &&
        bytes[8] === 0x57 && bytes[9] === 0x45 && bytes[10] === 0x42 && bytes[11] === 0x50) {
      return 'image/webp';
    }
    if (bytes.length >= 6 &&
        bytes[0] === 0x47 && bytes[1] === 0x49 && bytes[2] === 0x46 && bytes[3] === 0x38 &&
        (bytes[4] === 0x37 || bytes[4] === 0x39) && bytes[5] === 0x61) {
      return 'image/gif';
    }
    if (clean === 'image/webp' || clean === 'image/gif') return clean;
    return clean;
  }

  function frameToCanvas(videoFrame) {
    const width = videoFrame.displayWidth || videoFrame.codedWidth;
    const height = videoFrame.displayHeight || videoFrame.codedHeight;
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, width);
    canvas.height = Math.max(1, height);
    const ctx = canvas.getContext('2d');
    ctx.drawImage(videoFrame, 0, 0, canvas.width, canvas.height);
    return canvas;
  }

  function normalizeDurationMs(durationUs) {
    if (Number.isFinite(durationUs) && durationUs > 0) {
      return Math.max(16, Math.round(durationUs / 1000));
    }
    return 100;
  }

  function sampleIndices(rawFrameCount, targetCount) {
    const count = Math.max(2, Math.min(rawFrameCount, targetCount));
    if (count >= rawFrameCount) return Array.from({ length: rawFrameCount }, (_, i) => i);
    const indices = [];
    for (let i = 0; i < count; i++) {
      indices.push(Math.floor((i * rawFrameCount) / count));
    }
    return indices;
  }

  async function probeAnimatedFile(file) {
    if (typeof root.ImageDecoder !== 'function') return null;
    const buffer = await file.arrayBuffer();
    const bytes = new Uint8Array(buffer);
    const type = detectMime(bytes, file.type);
    if (type !== 'image/webp' && type !== 'image/gif') return null;

    let supported = false;
    try {
      supported = await root.ImageDecoder.isTypeSupported(type);
    } catch {
      return null;
    }
    if (!supported) return null;

    let decoder;
    try {
      decoder = new root.ImageDecoder({ data: bytes.slice(), type, preferAnimation: true });
      await decoder.tracks.ready;
      await decoder.completed.catch(() => {});
      const track = decoder.tracks.selectedTrack;
      const rawFrameCount = track?.frameCount ?? 0;
      if (!track || rawFrameCount <= 1) return null;

      const decoded = await decoder.decode({ frameIndex: 0, completeFramesOnly: true });
      let firstCanvas;
      let width;
      let height;
      try {
        width = decoded.image.displayWidth || decoded.image.codedWidth;
        height = decoded.image.displayHeight || decoded.image.codedHeight;
        firstCanvas = frameToCanvas(decoded.image);
      } finally {
        decoded.image.close();
      }

      const maxFrames = Math.min(MAX_SELECTABLE_FRAMES, rawFrameCount);
      const defaultFrames = Math.min(DEFAULT_TARGET_FRAMES, maxFrames);
      return {
        bytes,
        type,
        width,
        height,
        rawFrameCount,
        maxFrames,
        defaultFrames,
        poster: firstCanvas
      };
    } catch {
      return null;
    } finally {
      try { decoder?.close(); } catch {}
    }
  }

  async function extractFrames(bytes, type, rawFrameCount, targetCount, signal) {
    if (typeof root.ImageDecoder !== 'function') {
      throw new Error('当前浏览器不支持动态图片逐帧解码。');
    }
    const indices = sampleIndices(rawFrameCount, targetCount);
    const decoder = new root.ImageDecoder({ data: bytes.slice(), type, preferAnimation: true });
    const frames = [];
    let lastTimestampUs = 0;
    let lastIndex = 0;

    try {
      await decoder.tracks.ready;
      await decoder.completed.catch(() => {});
      for (const frameIndex of indices) {
        if (signal?.aborted) throw signal.reason;
        const decoded = await decoder.decode({ frameIndex, completeFramesOnly: true });
        try {
          const canvas = frameToCanvas(decoded.image);
          const durationMs = normalizeDurationMs(decoded.image.duration);
          const timestampUs = Number.isFinite(decoded.image.timestamp) ? decoded.image.timestamp : 0;
          lastTimestampUs = timestampUs;
          lastIndex = frameIndex;
          frames.push({
            canvas,
            width: canvas.width,
            height: canvas.height,
            durationMs,
            sourceIndex: frameIndex
          });
        } finally {
          decoded.image.close();
        }
      }
    } finally {
      try { decoder.close(); } catch {}
    }

    let totalDurationMs;
    if (indices.length >= rawFrameCount) {
      totalDurationMs = frames.reduce((sum, frame) => sum + frame.durationMs, 0);
    } else if (lastIndex > 0 && lastTimestampUs > 0) {
      const avgRawMs = (lastTimestampUs / lastIndex) / 1000;
      totalDurationMs = Math.round(avgRawMs * rawFrameCount);
    } else {
      const avgMs = frames.reduce((sum, frame) => sum + frame.durationMs, 0) / Math.max(1, frames.length);
      totalDurationMs = Math.round(avgMs * rawFrameCount);
    }
    totalDurationMs = Math.max(200, Math.min(60000, totalDurationMs || frames.length * 100));

    const stepMs = Math.max(30, Math.round(totalDurationMs / Math.max(1, frames.length)));
    const normalizedFrames = frames.map(frame => ({
      ...frame,
      displayDurationMs: indices.length >= rawFrameCount ? frame.durationMs : stepMs
    }));

    return { frames: normalizedFrames, totalDurationMs, rawFrameCount };
  }

  const api = {
    MAX_SELECTABLE_FRAMES,
    DEFAULT_TARGET_FRAMES,
    detectMime,
    sampleIndices,
    probeAnimatedFile,
    extractFrames
  };
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.EquationAnimation = api;
})(globalThis);
