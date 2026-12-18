export function drawRing(canvas: HTMLCanvasElement, phase: number) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const { sin, cos, PI } = Math;
  const size = canvas.width;
  ctx.resetTransform();
  ctx.clearRect(0, 0, size, size);
  ctx.setTransform(size / 246, 0, 0, size / 246, size / 2, size / 2);
  ctx.rotate(-.79 + phase * .45);
  const tilt = .58 + .14 * sin(phase);
  const planes = Array.from({ length: 70 }, (_, i) => {
    const t = i / 70 * PI * 2;
    const y = 71 * sin(t), z = 14 * sin(2 * t + 1 + phase);
    return { t, x: 71 * cos(t), y: y * cos(tilt) - z * sin(tilt), depth: y * sin(tilt) + z * cos(tilt) };
  });

  for (const { t, x, y } of planes.sort((a, b) => a.depth - b.depth)) {
    ctx.save();
    ctx.translate(x, y);
    const twist = t + .62 + .18 * sin(phase);
    ctx.transform(cos(twist) * 47, sin(twist) * cos(tilt) * 47, 0, -sin(tilt) * 47, 0, 0);
    const light = ((sin(t * 2 - 1.08 + phase) + 1) / 2) ** 1.65;
    const edge = ((sin(t * 2 - 1.55 + phase) + 1) / 2) ** 2;
    const shine = ((sin(t * 3 + 2.15 + phase) + 1) / 2) ** 2;
    const ink = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
    ink.addColorStop(0, '#000032');
    ink.addColorStop(.34, '#00025f');
    ink.addColorStop(.7, `rgb(${5 + 42 * edge},${9 + 55 * edge},${120 + 128 * edge})`);
    ink.addColorStop(.91, `rgb(${10 + 60 * light},${25 + 88 * light},255)`);
    ink.addColorStop(1, `rgb(${10 + 120 * shine},${28 + 117 * shine},255)`);
    ctx.fillStyle = ink;
    ctx.beginPath();
    ctx.arc(0, 0, 1, 0, PI * 2);
    ctx.fill();
    ctx.lineWidth = .019;
    ctx.strokeStyle = `rgba(202,227,255,${.14 + .8 * light})`;
    ctx.stroke();
    ctx.restore();
  }
}
