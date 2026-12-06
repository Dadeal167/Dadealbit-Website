importScripts('vendor/vtracer.js');

self.onmessage = ({ data: { pixels, width, height, options } }) => {
  try {
    self.postMessage({ svg: VTracer.convertPixels(pixels, width, height, options) });
  } catch (error) {
    self.postMessage({ error: String(error) });
  }
};
