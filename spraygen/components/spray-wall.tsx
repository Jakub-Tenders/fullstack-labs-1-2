import type { CSSProperties } from "react";
import type { Problem } from "@/lib/problem-schema";

// A minimalist spray wall, black on white, with the route of one problem highlighted.
// Server Component: no state, no JavaScript sent to the browser.
//
// The database has no hold positions, so they are computed:
// - the wall is always the same: its holds come from a fixed seed
// - the route of a problem comes from its slug, so a problem always shows the same route
// - a harder grade means longer moves, so fewer holds
// - the hand holds prefer the hold style of the problem

type HoldStyle = "Crimps" | "Slopers" | "Pinches" | "Jugs" | "Pockets";

type Hold = {
  x: number; // % of the width of the wall
  y: number; // % of the height of the wall
  style: HoldStyle;
  rotation: number; // degrees
};

const STYLES: HoldStyle[] = ["Crimps", "Slopers", "Pinches", "Jugs", "Pockets"];

// A string → a number, always the same for the same string (FNV-1a hash)
function hash(text: string): number {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

// A random number generator with a seed: the same seed gives the same numbers (mulberry32)
function seededRandom(seed: number): () => number {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// The wall: a 7 × 10 grid, one hold per cell at a random place in it, a few cells left empty
function buildWall(): Hold[] {
  const random = seededRandom(hash("spraygen-wall"));
  const holds: Hold[] = [];
  const cols = 7;
  const rows = 10;
  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) {
      if (random() > 0.88) continue;
      holds.push({
        x: 6 + ((col + 0.15 + random() * 0.7) / cols) * 88,
        y: 6 + ((row + 0.15 + random() * 0.7) / rows) * 88,
        style: STYLES[Math.floor(random() * STYLES.length)],
        rotation: Math.round(random() * 80 - 40),
      });
    }
  }
  return holds;
}

const WALL = buildWall();

// The route: a start hold near the bottom, then one hold higher each move, until the top
function buildRoute(problem: Problem): number[] {
  const random = seededRandom(hash(problem.slug));
  const grade = Number(problem.targetGrade.slice(1)) || 0; // "V5" → 5
  const reach = 14 + grade * 1.6; // how high one move can go
  const sideReach = 22 + grade * 1.2; // how far left or right

  const lowHolds = WALL.map((_, i) => i).filter((i) => WALL[i].y > 72);
  const route = [lowHolds[Math.floor(random() * lowHolds.length)]];

  while (WALL[route[route.length - 1]].y > 20 && route.length < 15) {
    const current = WALL[route[route.length - 1]];
    const reachable = WALL.map((_, i) => i).filter((i) => {
      const hold = WALL[i];
      return (
        !route.includes(i) &&
        hold.y < current.y - 4 &&
        hold.y > current.y - reach &&
        Math.abs(hold.x - current.x) < sideReach
      );
    });

    let next: number | undefined;
    if (reachable.length > 0) {
      // Prefer the hold style of the problem, 85% of the time
      const sameStyle = reachable.filter((i) => WALL[i].style === problem.holdStyle);
      const pool = sameStyle.length > 0 && random() < 0.85 ? sameStyle : reachable;
      next = pool[Math.floor(random() * pool.length)];
    } else {
      // Nothing in reach: take the closest hold above
      next = WALL.map((_, i) => i)
        .filter((i) => WALL[i].y < current.y && !route.includes(i))
        .sort((a, b) => distance(WALL[a], current) - distance(WALL[b], current))[0];
    }
    if (next === undefined) break;
    route.push(next);
  }
  return route;
}

function distance(a: Hold, b: Hold): number {
  return Math.hypot(a.x - b.x, a.y - b.y);
}

// The shape of each hold style: width in % of the wall, width / height, corners
const SHAPES: Record<HoldStyle, { width: number; ratio: number; radius: string }> = {
  Jugs: { width: 5.5, ratio: 1.4, radius: "45% 45% 35% 35%" },
  Crimps: { width: 5, ratio: 3.2, radius: "2px" },
  Slopers: { width: 6, ratio: 1, radius: "50%" },
  Pinches: { width: 2.6, ratio: 0.45, radius: "50%" },
  Pockets: { width: 3.8, ratio: 1, radius: "50%" },
};

// The route: solid black. The rest of the wall: light grey outlines
function holdStyle(hold: Hold, onRoute: boolean): CSSProperties {
  const shape = SHAPES[hold.style];
  return {
    position: "absolute",
    left: `${hold.x}%`,
    top: `${hold.y}%`,
    width: `${shape.width}%`,
    aspectRatio: shape.ratio,
    borderRadius: shape.radius,
    background: onRoute ? "black" : "transparent",
    border: onRoute ? "none" : "1.5px solid #d4d4d8",
    transform: `translate(-50%, -50%) rotate(${hold.rotation}deg)`,
  };
}

export function SprayWall({ problem }: { problem: Problem }) {
  const route = buildRoute(problem);
  const start = WALL[route[0]];
  const finish = WALL[route[route.length - 1]];

  return (
    <figure className="mt-6">
      <div
        role="img"
        aria-label={`Spray wall with the ${route.length} holds of ${problem.title} highlighted`}
        className="relative aspect-[3/4] w-full max-w-sm border border-black bg-white"
      >
        {/* The path of the route, from hold to hold */}
        <svg
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          className="absolute inset-0 h-full w-full"
          aria-hidden="true"
        >
          <polyline
            points={route.map((i) => `${WALL[i].x},${WALL[i].y}`).join(" ")}
            fill="none"
            stroke="black"
            strokeWidth="1"
            vectorEffect="non-scaling-stroke"
          />
        </svg>

        {WALL.map((hold, i) => (
          <div key={i} style={holdStyle(hold, route.includes(i))} />
        ))}

        <Label hold={start} text="START" below />
        <Label hold={finish} text="TOP" />
      </div>

      <figcaption className="mt-2 text-sm text-zinc-600">
        {route.length - 1} moves · {problem.holdStyle}
      </figcaption>
    </figure>
  );
}

function Label({ hold, text, below }: { hold: Hold; text: string; below?: boolean }) {
  return (
    <span
      className="absolute text-[10px] font-semibold tracking-widest"
      style={{
        left: `${hold.x}%`,
        top: `${hold.y}%`,
        transform: `translate(-50%, ${below ? "90%" : "-190%"})`,
      }}
    >
      {text}
    </span>
  );
}
