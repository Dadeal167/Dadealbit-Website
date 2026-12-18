importScripts('vendor/vtracer.js', 'trace-anim.js?v=1');

self.onmessage = ({ data: { pixels, width, height, maxColors, sharedPalette } }) => {
  try {
    const traced = EquationTraceAnim.traceAnimatedFrame(
      pixels, width, height, maxColors, sharedPalette, VTracer.convertPixels
    );
    self.postMessage(traced, [traced.pixels.buffer]);
  } catch (error) {
    self.postMessage({ error: String(error) });
  }
};
