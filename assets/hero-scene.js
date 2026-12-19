(() => {
  const canvas = document.querySelector('.hero-scene canvas');
  const context = canvas.getContext('2d');
  if (!context) return;

  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const rings = 100;
  const sides = 14;
  const tau = 2 * Math.PI;

  function center(t) {
    const radius = 1.15 + 0.41 * Math.cos(3 * t);
    return [radius * Math.cos(2 * t), radius * Math.sin(2 * t), 0.41 * Math.sin(3 * t)];
  }

  function cross(a, b) {
    return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  }

  function unit(vector) {
    const length = Math.hypot(...vector);
    return vector.map(value => value / length);
  }

  const mesh = Array.from({ length: rings }, (_, ring) => {
    const t = tau * ring / rings;
    const origin = center(t);
    const next = center(t + 0.001);
    const tangent = unit(next.map((value, i) => value - origin[i]));
    const normal = unit(cross(tangent, [0, 0, 1]));
    const binormal = cross(tangent, normal);

    return Array.from({ length: sides }, (_, side) => {
      const angle = tau * side / sides;
      const direction = normal.map((value, i) => value * Math.cos(angle) + binormal[i] * Math.sin(angle));
      return { position: origin.map((value, i) => value + 0.22 * direction[i]), direction };
    });
  });

  let yaw = 0.22;
  let pitch = -0.51;

  function draw() {
    const { width, height } = canvas;
    if (!width || !height) return;
    const scale = Math.min(width / 4.3, height / 3.8);
    const cy = Math.cos(yaw);
    const sy = Math.sin(yaw);
    const cp = Math.cos(pitch);
    const sp = Math.sin(pitch);

    function rotate([x, y, z]) {
      const depth = z * cy - x * sy;
      return [x * cy + z * sy, y * cp - depth * sp, y * sp + depth * cp];
    }

    const projected = mesh.map(ring => ring.map(({ position, direction }) => {
      const [x, y, z] = rotate(position);
      const zoom = scale * 6 / (6 - z);
      return { x: width / 2 + x * zoom, y: height / 2 - y * zoom, z, normal: rotate(direction) };
    }));

    const faces = [];
    projected.forEach((ring, i) => {
      const next = projected[(i + 1) % rings];
      ring.forEach((vertex, j) => {
        const side = (j + 1) % sides;
        const quad = [vertex, next[j], next[side], ring[side]];
        const [nx, ny, nz] = quad[0].normal;
        if (nz < -0.22) return;
        const light = Math.max(0, -0.45 * nx + 0.53 * ny + 0.72 * nz);
        faces.push({ quad, depth: quad.reduce((sum, point) => sum + point.z, 0), light });
      });
    });

    faces.sort((a, b) => a.depth - b.depth);
    context.clearRect(0, 0, width, height);
    context.lineWidth = Math.max(1, width / 500);
    faces.forEach(({ quad, light }) => {
      context.beginPath();
      quad.forEach(({ x, y }, i) => i ? context.lineTo(x, y) : context.moveTo(x, y));
      context.closePath();
      context.fillStyle = `hsl(${82 - light * 10} 79% ${13 + light * light * 54}%)`;
      context.fill();
      context.strokeStyle = context.fillStyle;
      context.stroke();
    });
  }

  function resize() {
    const ratio = Math.min(devicePixelRatio || 1, 2);
    canvas.width = Math.round(canvas.clientWidth * ratio);
    canvas.height = Math.round(canvas.clientHeight * ratio);
    draw();
  }

  let frame = 0;
  function scheduleDraw() {
    if (frame) return;
    frame = requestAnimationFrame(() => {
      frame = 0;
      draw();
    });
  }

  const scene = canvas.parentElement;
  scene.addEventListener('pointermove', event => {
    if (motion.matches || event.pointerType !== 'mouse') return;
    const bounds = scene.getBoundingClientRect();
    yaw = 0.22 + (event.clientX - bounds.left) / bounds.width - 0.5;
    pitch = -0.51 + 0.64 * ((event.clientY - bounds.top) / bounds.height - 0.5);
    scheduleDraw();
  });

  scene.addEventListener('pointerleave', () => {
    yaw = 0.22;
    pitch = -0.51;
    scheduleDraw();
  });

  new ResizeObserver(resize).observe(scene);
  resize();
})();
