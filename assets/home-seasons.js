(() => {
  const canvas = document.querySelector("[data-seasonal-motion]");
  const context = canvas?.getContext("2d");
  if (!context) return;

  // Motion and shapes from the Seasonal motion preview.
  const size = .30;
  const density = 42;
  const wind = .6;
  const mapleColors = ["#bd4831", "#dc633b", "#e6a149", "#a82f37"];
  const mapleOutline = [[0, -14], [3, -6], [7, -9], [7, -3], [13, -5], [10, 1],
    [13, 3], [5, 6], [2, 8], [0, 13], [-2, 8], [-5, 6], [-13, 3], [-10, 1],
    [-13, -5], [-7, -3], [-7, -9], [-3, -6]];
  const motion = matchMedia("(prefers-reduced-motion: reduce), (forced-colors: active)");
  const random = (min, max) => min + Math.random() * (max - min);
  const particles = [];
  let width;
  let height;
  let activeSeason;
  let previousFrame;
  let animationFrame = 0;
  let seasonTimer;

  function refreshSeason() {
    clearTimeout(seasonTimer);
    const now = new Date();
    const month = now.getMonth();
    const season = ["winter", "spring", "summer", "autumn"][Math.floor(((month + 1) % 12) / 3)];
    if (activeSeason !== season) {
      activeSeason = season;
      canvas.dataset.season = season;
      particles.length = 0;
    }

    // Check at local midnight so a homepage left open also follows the calendar.
    const midnight = new Date(now.getFullYear(), month, now.getDate() + 1);
    seasonTimer = setTimeout(refreshSeason, midnight - now);
  }

  function resize() {
    const scale = Math.min(devicePixelRatio || 1, 2);
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    canvas.width = Math.round(width * scale);
    canvas.height = Math.round(height * scale);
    context.setTransform(scale, 0, 0, scale, 0, 0);
  }

  function newParticle(initial = false) {
    const depth = random(.45, 1.5);
    return {
      x: random(-40, width + 40),
      y: initial ? random(0, height) : -35,
      depth,
      angle: random(0, Math.PI * 2),
      phase: random(0, 6.28),
      spin: random(-.018, .018),
      fall: random(.5, 1.5) * depth,
      shade: random(0, 1),
    };
  }

  function drawRain(particle) {
    context.strokeStyle = "rgba(65,125,174,.55)";
    context.lineWidth = Math.max(.6, particle.depth * size * 1.7);
    context.beginPath();
    context.moveTo(0, 0);
    context.lineTo((wind * 2 + 1) * particle.depth, (10 + 14 * size) * particle.depth);
    context.stroke();
  }

  function drawSnow(particle) {
    const radius = particle.depth * size * 12;
    context.strokeStyle = "#6d9abf";
    context.globalAlpha = .55 + particle.depth * .25;
    context.lineWidth = .65;
    for (let arm = 0; arm < 6; arm++) {
      context.beginPath();
      context.moveTo(0, 0);
      context.lineTo(0, -radius);
      context.moveTo(0, -radius * .58);
      context.lineTo(-radius * .24, -radius * .78);
      context.moveTo(0, -radius * .58);
      context.lineTo(radius * .24, -radius * .78);
      context.stroke();
      context.rotate(Math.PI / 3);
    }
  }

  function drawMaple(particle, turn) {
    const scale = particle.depth * size * 1.4;
    context.scale(scale * (.35 + .65 * turn), scale);
    context.globalAlpha = .8;
    context.fillStyle = mapleColors[Math.floor(particle.shade * mapleColors.length)];
    context.beginPath();
    context.moveTo(...mapleOutline[0]);
    for (const point of mapleOutline.slice(1)) context.lineTo(...point);
    context.closePath();
    context.fill();
    context.strokeStyle = "#ffdd9d99";
    context.lineWidth = .7;
    context.beginPath();
    context.moveTo(0, 11);
    context.lineTo(0, -10);
    context.moveTo(0, 4);
    context.lineTo(-8, -3);
    context.moveTo(0, 4);
    context.lineTo(8, -3);
    context.stroke();
  }

  function drawPetal(particle, turn) {
    const scale = particle.depth * size;
    context.scale(scale * (.24 + .76 * turn), scale);
    context.globalAlpha = .48 + .35 * particle.depth / 1.5;
    const gradient = context.createLinearGradient(-8, -9, 8, 11);
    gradient.addColorStop(0, "#db709e");
    gradient.addColorStop(.65, "#f5a8c1");
    gradient.addColorStop(1, "#e781a5");
    context.fillStyle = gradient;
    context.beginPath();
    context.moveTo(0, 11);
    context.bezierCurveTo(-9, 5, -11, -4, -7, -9);
    context.quadraticCurveTo(-3, -13, 0, -8);
    context.quadraticCurveTo(4, -13, 8, -7);
    context.bezierCurveTo(10, 0, 6, 7, 0, 11);
    context.fill();
    context.strokeStyle = "#ffffff66";
    context.lineWidth = .5;
    context.beginPath();
    context.moveTo(0, 8);
    context.quadraticCurveTo(-2, 0, 0, -6);
    context.stroke();
  }

  const drawing = { spring: drawPetal, summer: drawRain, autumn: drawMaple, winter: drawSnow };
  const fallSpeeds = { spring: 1, summer: 8, autumn: 1.1, winter: .65 };

  function render(time) {
    const delta = previousFrame === undefined ? 1 : Math.min((time - previousFrame) / 16.667, 2);
    previousFrame = time;
    const raining = activeSeason === "summer";
    const count = Math.round(density * (width < 600 ? .65 : 1) * (raining ? 2 : 1));
    while (particles.length < count) particles.push(newParticle(true));
    particles.length = count;
    context.clearRect(0, 0, width, height);

    for (let index = 0; index < count; index++) {
      let particle = particles[index];
      particle.y += particle.fall * delta * fallSpeeds[activeSeason];
      particle.x += (wind * (raining ? 2 : .65)
        + Math.sin(particle.phase + time * .001) * (raining ? .05 : .68)) * delta;
      particle.angle += particle.spin * delta;
      if (particle.y > height + 40) particles[index] = particle = newParticle();
      if (particle.x > width + 60) particle.x = -50;
      if (particle.x < -60) particle.x = width + 50;

      context.save();
      context.translate(particle.x, particle.y);
      if (!raining) context.rotate(particle.angle);
      drawing[activeSeason](particle, Math.abs(Math.sin(particle.phase + time * .0015)));
      context.restore();
    }
    animationFrame = requestAnimationFrame(render);
  }

  function refreshPlayback() {
    if (document.hidden || motion.matches) {
      cancelAnimationFrame(animationFrame);
      clearTimeout(seasonTimer);
      animationFrame = 0;
      canvas.hidden = true;
      return;
    }

    canvas.hidden = false;
    refreshSeason();
    if (!animationFrame) {
      resize();
      previousFrame = undefined;
      animationFrame = requestAnimationFrame(render);
    }
  }

  window.addEventListener("resize", () => {
    if (!canvas.hidden) resize();
  });
  window.addEventListener("pageshow", refreshPlayback);
  document.addEventListener("visibilitychange", refreshPlayback);
  motion.addEventListener("change", refreshPlayback);
  refreshPlayback();
})();
