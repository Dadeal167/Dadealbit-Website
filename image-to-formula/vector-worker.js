importScripts('vendor/vtracer.js', 'trace-cleanup.js?v=1');

self.onmessage = ({ data: { pixels, width, height, options } }) => {
  try {
    const input = options.filterSpeckle > 0 ? EquationTraceCleanup.cleanTraceEdges(pixels, width, height) : pixels;
    self.postMessage({ svg: VTracer.convertPixels(input, width, height, options) });
  } catch (error) {
    self.postMessage({ error: String(error) });
  }
};
