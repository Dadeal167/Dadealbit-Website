importScripts('vendor/vtracer.js', 'trace-cleanup.js?v=2');

self.onmessage = ({ data: { pixels, width, height, options, forceCleanup } }) => {
  try {
    const input = (forceCleanup || options.filterSpeckle > 0) ? EquationTraceCleanup.prepareTracePixels(pixels, width, height) : pixels;
    self.postMessage({ svg: VTracer.convertPixels(input, width, height, options) });
  } catch (error) {
    self.postMessage({ error: String(error) });
  }
};
