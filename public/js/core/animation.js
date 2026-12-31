
const ease = (f) =>
  f < 0.5
    ? 4 * f * f * f
    : 1 - Math.pow(-2 * f + 2, 3) / 2;

/* Scroll-controlled ticket position: 0 to 6 */
HD.path = (k) => {
  k = Math.max(0, Math.min(6, k));

  const i = Math.min(5, Math.floor(k));
  const f = k - i;
  const m = i < 5 ? Math.max(0, (f - 0.38) / 0.62) : 0;
  const e = ease(m);
  const arc = Math.sin(Math.PI * e);

  const x =
    HD.x[i] +
    (i < 5 ? (HD.x[i + 1] - HD.x[i]) * e : 0);

  const land =
    i > 0 && f < 0.3
      ? Math.sin(f * 21) * Math.exp(-f * 14) * 0.22
      : 0;

  return {
    i,
    f,
    m,
    e,
    arc,
    x,
    y:
      0.02 +
      arc * 0.7 -
      land +
      (i === 3
        ? Math.sin(Math.PI * Math.min(1, f / 0.38)) * 0.35
        : 0),
  };
};

/* Everything is driven by scroll progress, never elapsed time */
HD.update = (p, t, at = 0) => {
  const k = Math.max(0, Math.min(6, at));
  const a = HD.path(k);

  const { i, f, x, y, arc } = a;
  const done = k >= 5;

  const show = Math.min(1, k * 4, (6 - k) * 4);

  /* Ticket movement */
  p.ticket.position.set(
    x,
    y + 0.25,
    -0.07
  );

  p.ticket.rotation.set(
    -arc * 0.3,
    i === 3 && f < 0.38
      ? ease(f / 0.38) * Math.PI * 2 + arc * 0.35
      : arc * 0.35,
    -Math.sin(2 * Math.PI * a.e) * 0.2
  );

  p.ticket.material.map = p.faces[i];

  p.ticket.scale.setScalar(
    Math.max(
      0.001,
      show *
        1.55 *
        (1 +
          (i && f < 0.25
            ? Math.sin(f * 4 * Math.PI) * 0.22
            : 0))
    )
  );

  /* Ticket glow */
  p.halo.position.set(x, y, -0.4);
  p.halo.material.opacity = 0.07;
  p.halo.material.color.setHex(done ? HD.green : HD.blue);

  /* Scroll-controlled trail */
  p.trail.forEach((s, j) => {
    const b = HD.path(
      Math.max(0, k - (j + 1) * 0.022)
    );

    s.position.set(b.x, b.y - 0.05, -0.15);
    s.visible = a.m > 0.02 && a.m < 0.98;
  });

  /* Pipeline progress */
  const g = p.fill.geometry;

  const frac = Math.max(
    0,
    Math.min(
      1,
      (x - HD.x[0]) / (HD.x[5] - HD.x[0])
    )
  );

  g.setDrawRange(
    0,
    Math.floor(frac * g.parameters.tubularSegments) *
      g.parameters.radialSegments *
      6
  );

  /* Current processing station */
  p.ripple.position.x = HD.x[i];
  p.ripple.scale.setScalar(1 + f * 2.2);

  p.ripple.material.opacity =
    Math.max(0, 1 - f / 0.35) * 0.8;

  p.ripple.material.color.setHex(
    done ? HD.green : HD.blue
  );

  /* Station activation */
  p.nodes.forEach((n, j) => {
    const c =
      j <= i
        ? j === 5
          ? HD.green
          : HD.cyan
        : HD.blue;

    n.material.color.copy(HD.lin(c));
    n.material.emissive.copy(HD.lin(c));

    n.material.emissiveIntensity =
      j === i ? 1.4 : j < i ? 0.8 : 0.15;
  });

  /* Final resolution ring */
  p.check.scale.setScalar(
    done
      ? Math.min(1, (k - 5) * 3) + 0.001
      : 0.001
  );

  /* Processing chamber responds to scroll */
  p.chamber.rotation.y = k * 0.55;

  /* Blue particles respond to scroll instead of time */
  p.dots.forEach((d) => {
    const u = d.userData;

    const n = (
      k / 6 + u.offset
    ) % 1;

    const point = u.curve.getPointAt(n);

    d.position.copy(point);

    d.lookAt(
      point.clone().add(
        u.curve.getTangentAt(n)
      )
    );

    const z =
      u.size *
      Math.min(1, n * 12, (1 - n) * 12) +
      0.001;

    d.scale.set(z, z, z * 3);
  });

  return {
    x,
    stage: i,
  };
};

/* Render loop */
HD.loop = (frame) => {
  let id = 0;
  let last;

  const tick = (now) => {
    const t = last === undefined
      ? 0
      : Math.min((now - last) / 1000, 0.05);

    last = now;

    frame(t);

    id = requestAnimationFrame(tick);
  };

  return {
    start() {
      if (!id) {
        last = undefined;
        id = requestAnimationFrame(tick);
      }
    },

    stop() {
      cancelAnimationFrame(id);
      id = 0;
      last = undefined;
    },
  };
};
