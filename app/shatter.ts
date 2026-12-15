type Piece = {
  el: HTMLElement;
  w: number;
  h: number;
  dx: number;
  dy: number;
  rot: number;
  vx: number;
  vy: number;
  vr: number;
  delay: number;
  minDx: number;
  maxDx: number;
  floorDy: number;
  resting: boolean;
};

const GRAVITY = 2400;
const BOUNCE = 0.32;
const MAX_PIECES = 450;
const SETTLED_OPACITY = 0.3;
const RESTORE_MS = 800;

const random = (min: number, max: number) => min + Math.random() * (max - min);

function inViewport(r: DOMRect) {
  return r.width > 0 && r.height > 0 && r.bottom > 0 && r.top < innerHeight && r.right > 0 && r.left < innerWidth;
}

function place(el: HTMLElement, r: DOMRect) {
  Object.assign(el.style, {
    position: "fixed",
    left: `${r.left}px`,
    top: `${r.top}px`,
    margin: "0",
    pointerEvents: "none",
    willChange: "transform",
  });
}

/**
 * Splits the visible text (word by word) and images under `root` into
 * fixed-position clones inside `host`, then lets them fall and tumble.
 * The original DOM is never touched, so closing just removes the clones.
 */
export function shatter(root: Element, host: HTMLElement, startAfterMs: number) {
  const pieces: Piece[] = [];
  // Copies are collected off-page and added in one go: appending inside the measuring loop forced a full
  // re-layout for every single word, which froze the page for over a second when opening.
  const fragment = document.createDocumentFragment();
  const add = (el: HTMLElement, r: DOMRect) => {
    const maxDx = innerWidth - r.left - r.width;
    pieces.push({
      el,
      w: r.width,
      h: r.height,
      dx: 0,
      dy: 0,
      rot: 0,
      vx: random(-160, 160),
      vy: random(-80, 40),
      vr: random(-260, 260),
      delay: startAfterMs + random(0, 450) + (r.top / innerHeight) * 150,
      minDx: -r.left,
      maxDx: Math.max(maxDx, -r.left),
      floorDy: innerHeight - r.top - r.height - random(0, 36),
      resting: false,
    });
    fragment.appendChild(el);
  };

  const range = document.createRange();
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  while (walker.nextNode() && pieces.length < MAX_PIECES) {
    const node = walker.currentNode as Text;
    const parent = node.parentElement;
    if (!parent || parent.closest("script, style, noscript, [data-no-shatter]")) continue;
    const cs = getComputedStyle(parent);
    if (cs.visibility === "hidden" || cs.display === "none") continue;

    for (const match of node.data.matchAll(/\S+/g)) {
      range.setStart(node, match.index);
      range.setEnd(node, match.index + match[0].length);
      const r = range.getBoundingClientRect();
      if (!inViewport(r)) continue;
      const span = document.createElement("span");
      span.textContent = match[0];
      place(span, r);
      Object.assign(span.style, {
        font: cs.font,
        color: cs.color,
        letterSpacing: cs.letterSpacing,
        textDecorationLine: cs.textDecorationLine,
        textUnderlineOffset: cs.textUnderlineOffset,
        lineHeight: `${r.height}px`,
        whiteSpace: "pre",
      });
      add(span, r);
    }
  }

  root.querySelectorAll("img:not([data-no-shatter]), .interest-placeholder").forEach((source) => {
    const r = source.getBoundingClientRect();
    if (!inViewport(r) || pieces.length >= MAX_PIECES) return;
    const clone = source.cloneNode(true) as HTMLElement;
    place(clone, r);
    Object.assign(clone.style, { width: `${r.width}px`, height: `${r.height}px` });
    add(clone, r);
  });
  host.appendChild(fragment);

  let frame = 0;
  let last = performance.now();
  const start = last;

  const tick = (now: number) => {
    const dt = Math.min((now - last) / 1000, 1 / 30);
    last = now;
    const elapsed = now - start;
    let active = false;

    for (const p of pieces) {
      if (p.resting) continue;
      active = true;
      if (elapsed < p.delay) continue;

      p.vy += GRAVITY * dt;
      p.dx += p.vx * dt;
      p.dy += p.vy * dt;
      p.rot += p.vr * dt;

      if (p.dx < p.minDx || p.dx > p.maxDx) {
        p.dx = Math.min(Math.max(p.dx, p.minDx), p.maxDx);
        p.vx *= -0.5;
      }
      if (p.dy >= p.floorDy) {
        p.dy = p.floorDy;
        p.vy *= -BOUNCE;
        p.vx *= 0.7;
        p.vr *= 0.6;
        if (Math.abs(p.vy) < 60) {
          p.resting = true;
          p.vy = 0;
          // Once it has landed it fades back, like debris lying on the floor.
          p.el.style.transition = "opacity 700ms ease";
          p.el.style.opacity = String(SETTLED_OPACITY);
        }
      }
      p.el.style.transform = `translate(${p.dx}px, ${p.dy}px) rotate(${p.rot}deg)`;
    }

    if (active) frame = requestAnimationFrame(tick);
  };
  frame = requestAnimationFrame(tick);

  const stop = () => {
    cancelAnimationFrame(frame);
    pieces.forEach((p) => p.el.remove());
  };

  /** Flies every piece back to exactly where it came from. Resolves once they have all landed. */
  const restore = () =>
    new Promise<void>((resolve) => {
      cancelAnimationFrame(frame); // pieces freeze where they are, then glide home
      let longestDelay = 0;
      pieces.forEach((p, i) => {
        const delay = Math.min(i * 2, 150) + Math.random() * 60;
        longestDelay = Math.max(longestDelay, delay);
        p.el.style.transition = `transform ${RESTORE_MS}ms cubic-bezier(0.2, 0.85, 0.25, 1) ${delay}ms, opacity 450ms ease ${delay}ms`;
        p.el.style.transform = "translate(0px, 0px) rotate(0deg)";
        p.el.style.opacity = "1";
      });
      window.setTimeout(resolve, RESTORE_MS + longestDelay + 40);
    });

  return { stop, restore };
}
