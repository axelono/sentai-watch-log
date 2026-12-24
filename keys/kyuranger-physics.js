const mix = (a, b, t) => a + (b - a) * t;

export function createBumperPath(Matter, { start, bumpers, flippers = [], duration, radius = 20, velocity = { x: 0.3, y: 0.9 }, gravity = 0.00005 }) {
  const { Bodies, Body, Composite, Engine, Events } = Matter;
  const engine = Engine.create({ enableSleeping: false });
  engine.gravity.x = 0;
  engine.gravity.y = 1;
  engine.gravity.scale = gravity;

  const walls = [
    Bodies.rectangle(-306, -590, 12, 1200, { isStatic: true, label: 'wall:left' }),
    Bodies.rectangle(306, -590, 12, 1200, { isStatic: true, label: 'wall:right' }),
    Bodies.rectangle(0, 6, 620, 12, { isStatic: true, label: 'wall:top' }),
    Bodies.rectangle(0, -1186, 620, 12, { isStatic: true, label: 'wall:bottom' })
  ];
  const bumpBodies = bumpers.map((bumper, i) => Bodies.circle(bumper.at[0], -bumper.at[1], Math.max(4, bumper.k - radius), {
    isStatic: true,
    label: `bumper:${i}`,
    restitution: 0.92,
    friction: 0.005
  }));
  const flipperBodies = flippers.map((flipper, i) => {
    const [hx, hz] = flipper.heel, [tx, tz] = flipper.tip, dx = tx - hx, dy = hz - tz;
    return Bodies.rectangle((hx + tx) / 2, -(hz + tz) / 2, Math.hypot(dx, dy), 12, {
      isStatic: true,
      angle: Math.atan2(dy, dx),
      label: `flipper:${i}`,
      restitution: 0.72,
      friction: 0.015
    });
  });
  const ball = Bodies.circle(start[0], -start[1], radius, {
    label: 'ball',
    restitution: 0.72,
    friction: 0.015,
    frictionAir: 0.001
  });
  Body.setVelocity(ball, velocity);
  Composite.add(engine.world, [...walls, ...bumpBodies, ...flipperBodies, ball]);

  const step = 1 / 120, samples = [[ball.position.x, -ball.position.y]], hits = [];
  let tick = 0;
  Events.on(engine, 'collisionStart', event => {
    for (const { bodyA, bodyB } of event.pairs) {
      const bumper = bodyA === ball ? bodyB : bodyB === ball ? bodyA : null;
      if (bumper?.label.startsWith('bumper:')) hits.push({ bumper: Number(bumper.label.slice(7)), time: tick * step });
    }
  });
  const ticks = Math.ceil(duration / step);
  for (tick = 1; tick <= ticks; tick++) {
    Engine.update(engine, step * 1000);
    if (tick % 2 === 0 || tick === ticks) samples.push([ball.position.x, -ball.position.y]);
  }

  return {
    hits,
    at(seconds) {
      const frame = Math.max(0, Math.min(samples.length - 1, seconds * 60));
      const i = Math.floor(frame), u = frame - i, a = samples[i], b = samples[Math.min(i + 1, samples.length - 1)];
      return [mix(a[0], b[0], u), mix(a[1], b[1], u), radius];
    }
  };
}
