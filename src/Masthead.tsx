import { useLayoutEffect, useRef } from 'react';

function drawRing(canvas: HTMLCanvasElement, phase: number) {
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

export function Ring() {
  const canvas = useRef<HTMLCanvasElement>(null);
  useLayoutEffect(() => {
    const node = canvas.current!;
    const reduce = matchMedia('(prefers-reduced-motion: reduce)');
    let frame = 0, angle = 0, target = 0;
    function tick() {
      angle += (target - angle) * .085;
      drawRing(node, angle);
      frame = Math.abs(target - angle) > .003 ? requestAnimationFrame(tick) : 0;
    }
    function tilt(value: number) {
      if (reduce.matches) return;
      target = value;
      if (!frame) frame = requestAnimationFrame(tick);
    }
    const move = (event: PointerEvent) => {
      const bounds = node.getBoundingClientRect();
      tilt((event.clientX - bounds.left) / bounds.width * 2.6 - 1.3);
    };
    const reset = () => tilt(0);
    drawRing(node, 0);
    node.addEventListener('pointermove', move);
    node.addEventListener('pointerleave', reset);
    return () => {
      cancelAnimationFrame(frame);
      node.removeEventListener('pointermove', move);
      node.removeEventListener('pointerleave', reset);
    };
  }, []);
  return <canvas ref={canvas} className="ring" width="600" height="600" aria-hidden="true" />;
}

export function Masthead() {
  return <h1 className="masthead" aria-label="谭鹏 Tan Peng">
    <svg viewBox="0 0 270 102" aria-hidden="true" fill="currentColor" fillRule="evenodd">
      <path d="M0 1H87V23H57V101H30V23H0Z"/>
      <path d="M68 101 105 1H137L174 101H145L139 82H102L96 101ZM108 62H133L120.5 23Z"/>
      <path d="M178 101V1H206L245 60V1H270V101H243L203 41V101Z"/>
    </svg>
    <Ring />
    <svg viewBox="0 0 368 102" aria-hidden="true" fill="currentColor" fillRule="evenodd">
      <path d="M0 1H46C72 1 84 14 84 35S69 70 46 70H27V101H0ZM27 22V49H42C53 49 57 44 57 35S52 22 42 22Z"/>
      <path d="M90 1H166V22H117V40H162V60H117V80H167V101H90Z"/>
      <path d="M174 101V1H202L241 60V1H266V101H239L199 41V101Z"/>
      <path d="M367 34H340C338 26 331 21 322 21C306 21 298 33 298 51C298 70 307 81 322 81C334 81 342 74 343 65H321V46H368V101H350L348 90C342 98 331 102 318 102C291 102 271 82 271 51C271 20 292 0 322 0C346 0 364 12 367 34Z"/>
    </svg>
  </h1>;
}
