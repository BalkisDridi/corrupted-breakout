import { useEffect, useRef } from "react";
import { ARCHIVE_BRICKS } from "../data/archiveBricks";

const WIDTH = 800;
const HEIGHT = 520;
const START_SPEED = 5;
const MAX_SPEED = 8.5;
const MAX_BOUNCE_ANGLE = Math.PI / 3;
const FONT = '"Orbitron", "Space Grotesk", system-ui, sans-serif';
const UI_FONT = '"Space Grotesk", system-ui, sans-serif';
const BLAST_COLOR = "#FF9F43";

// The wall is a 16 x 8 grid. Each tile hides one pixel of a picture.
const COLS = 16;
const ROWS = 8;
const TILE_W = 44;
const TILE_H = 24;
const TILE_GAP = 2;
const GRID_TOP = 64;
const GRID_BOTTOM = GRID_TOP + ROWS * TILE_H + (ROWS - 1) * TILE_GAP;

/*
  One hidden picture per level. Each character is one pixel (one tile).
  "." is the sky; the other letters are looked up in the level's palette.
  Every row must be exactly 16 characters long.
*/
const LEVELS = [
  {
    name: "Environment",
    accent: "#00F5FF",
    sky: "#12284A",
    palette: {
      Y: "#FFD84D",
      W: "#F1F5F9",
      G: "#39E6B0",
      g: "#1F8F6B",
      B: "#2D8CFF",
    },
    sprite: [
      "..YY.......W....",
      ".YYYY......W....",
      "..YY......WWW...",
      "..........W.W...",
      "...........W....",
      "..GG.......W..GG",
      "GGGGGGGGGGGWGGGG",
      "ggggBBBBBBBBgggg",
    ],
  },
  {
    name: "Technology",
    accent: "#FF2E93",
    sky: "#1A1238",
    palette: {
      C: "#00F5FF",
      U: "#8B5CF6",
      D: "#2A2352",
      P: "#FF2E93",
      W: "#F1F5F9",
    },
    sprite: [
      "....C.C.C.C.....",
      "...UUUUUUUUUU...",
      "..CUDDDDDDDDUC..",
      "...UDDPPPPDDU...",
      "..CUDDPWWPDDUC..",
      "...UDDPPPPDDU...",
      "...UUUUUUUUUU...",
      "....C.C.C.C.....",
    ],
  },
  {
    name: "Space",
    accent: "#8B5CF6",
    sky: "#0C0C24",
    palette: {
      S: "#CBD5E1",
      U: "#8B5CF6",
      W: "#F1F5F9",
      N: "#FF2E93",
      C: "#00F5FF",
      Y: "#FFD84D",
      O: "#FF9F43",
      M: "#FF6B45",
    },
    sprite: [
      ".S.........S....",
      "......UU........",
      "...WWWWWWWWNN...",
      "YOOWWWWCCWWNNNN.",
      "YOOWWWWCCWWNNNN.",
      "...WWWWWWWWNN...",
      "......UU........",
      "S...........MMMM",
    ],
  },
];

LEVELS.forEach((level) => {
  const valid =
    level.sprite.length === ROWS &&
    level.sprite.every((row) => row.length === COLS);
  if (!valid) {
    console.warn(`The ${level.name} picture must be ${COLS} x ${ROWS} pixels.`);
  }
});

const clamp = (value, min, max) => Math.max(min, Math.min(max, value));

function makeCracks(w, h) {
  const lines = [];
  const cx = w / 2 + (Math.random() - 0.5) * w * 0.3;
  const cy = h / 2 + (Math.random() - 0.5) * h * 0.3;
  const branches = 5;

  for (let i = 0; i < branches; i++) {
    let angle = (i / branches) * Math.PI * 2 + (Math.random() - 0.5) * 0.7;
    let x = cx;
    let y = cy;
    const points = [[x, y]];

    for (let step = 0; step < 3; step++) {
      const length = (w / 3) * (0.4 + Math.random() * 0.5);
      angle += (Math.random() - 0.5) * 1;
      x += Math.cos(angle) * length;
      y += Math.sin(angle) * length * 0.7;
      points.push([clamp(x, 0, w), clamp(y, 0, h)]);
    }
    lines.push(points);
  }
  return lines;
}

function makeNoise(w, h) {
  return Array.from({ length: 2 }, () => ({
    x: 4 + Math.random() * (w - 18),
    y: 4 + Math.random() * (h - 8),
    w: 4 + Math.random() * 12,
  }));
}

function paintBackground(c) {
  const glow = c.createRadialGradient(
    WIDTH / 2,
    HEIGHT * 0.35,
    40,
    WIDTH / 2,
    HEIGHT * 0.35,
    WIDTH * 0.7
  );
  glow.addColorStop(0, "#161030");
  glow.addColorStop(1, "#08080D");
  c.fillStyle = glow;
  c.fillRect(0, 0, WIDTH, HEIGHT);

  c.strokeStyle = "rgba(0, 245, 255, 0.045)";
  c.lineWidth = 1;
  c.beginPath();
  for (let x = 40; x < WIDTH; x += 40) {
    c.moveTo(x + 0.5, 0);
    c.lineTo(x + 0.5, HEIGHT);
  }
  for (let y = 40; y < HEIGHT; y += 40) {
    c.moveTo(0, y + 0.5);
    c.lineTo(WIDTH, y + 0.5);
  }
  c.stroke();
}

export default function GameCanvas({
  active,
  gameKey,
  level = 1,
  initialLives = 3,
  onScore,
  onLifeLost,
  onDiscover,
  onModuleBroken,
  onGameEnd,
}) {
  const canvasRef = useRef(null);

  const callbacks = useRef({
    onScore,
    onLifeLost,
    onDiscover,
    onModuleBroken,
    onGameEnd,
  });

  useEffect(() => {
    callbacks.current = {
      onScore,
      onLifeLost,
      onDiscover,
      onModuleBroken,
      onGameEnd,
    };
  }, [onScore, onLifeLost, onDiscover, onModuleBroken, onGameEnd]);

  const startLives = useRef(initialLives);
  startLives.current = initialLives;

  useEffect(() => {
    if (!active) return;

    const canvas = canvasRef.current;
    if (!canvas) return;

    const levelIndex = (Math.max(1, level) - 1) % LEVELS.length;
    const config = LEVELS[levelIndex];

    const levelRecords = ARCHIVE_BRICKS.filter(
      (item) => item.category.toLowerCase() === config.name.toLowerCase()
    );

    // Place "?" record tiles in well-spaced, accessible rows/columns.
    const recordCoords = levelRecords.map((_, idx) => {
      const r = (idx * 2 + 1) % (ROWS - 1);
      const c = ((idx * 3 + 2 + levelIndex) % (COLS - 2)) + 1;
      return [r, c];
    });

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = WIDTH * dpr;
    canvas.height = HEIGHT * dpr;
    const ctx = canvas.getContext("2d");
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const background = document.createElement("canvas");
    background.width = WIDTH * dpr;
    background.height = HEIGHT * dpr;
    const bgCtx = background.getContext("2d");
    bgCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    paintBackground(bgCtx);

    const paddle = {
      x: WIDTH / 2 - 55,
      y: HEIGHT - 42,
      width: 110,
      height: 12,
      speed: 8,
    };

    const ball = {
      x: 0,
      y: 0,
      radius: 7,
      dx: 0,
      dy: 0,
      speed: START_SPEED,
    };

    const keys = { left: false, right: false };
    const bricks = [];
    const trail = [];
    let particles = [];
    let rings = [];
    let popups = [];
    let shards = [];
    let flashes = [];
    let toast = null;

    let animationId = 0;
    let endTimer = null;
    let running = true;
    let paused = false;
    let launched = false;
    let finishing = false;
    let lives = startLives.current;
    let combo = 0;
    let shake = 0;
    let hitStop = 0;
    let destroyed = 0;
    let found = 0;

    let glitchId = null;
    let glitchUntil = 0;
    let nextGlitch = 0;

    const startX = (WIDTH - (COLS * TILE_W + (COLS - 1) * TILE_GAP)) / 2;

    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        const char = config.sprite[r][c];
        const isSky = char === ".";
        const pixel = isSky ? config.sky : config.palette[char] || config.sky;

        const recordIndex = recordCoords.findIndex(
          ([rr, cc]) => rr === r && cc === c
        );
        const record = recordIndex >= 0;
        const blast = !record && (r * 7 + c * 3) % 13 === 5;
        // Keep record tiles single-hit so breaking them is straightforward.
        const armored = !record && !blast && (r * 3 + c * 5) % 11 === 0;
        const archiveEntry = record ? levelRecords[recordIndex] : null;

        bricks.push({
          id: `${r}-${c}`,
          r,
          c,
          x: startX + c * (TILE_W + TILE_GAP),
          y: GRID_TOP + r * (TILE_H + TILE_GAP),
          width: TILE_W,
          height: TILE_H,
          active: true,
          color: config.accent,
          pixel,
          fxColor: isSky ? config.accent : pixel,
          type: record
            ? "record"
            : blast
            ? "blast"
            : armored
            ? "armored"
            : "normal",
          recordIndex,
          siteModule: archiveEntry?.siteModule || null,
          maxHp: armored ? 2 : 1,
          hp: armored ? 2 : 1,
          flash: 0,
          cooldown: 0,
          phase: Math.random() * 10,
          cracks: makeCracks(TILE_W, TILE_H),
          noise: makeNoise(TILE_W, TILE_H),
        });
      }
    }

    const total = bricks.length;
    let remaining = total;

    const resetBall = () => {
      launched = false;
      combo = 0;
      ball.speed = START_SPEED;
      ball.dx = 0;
      ball.dy = 0;
      ball.x = paddle.x + paddle.width / 2;
      ball.y = paddle.y - ball.radius - 1;
      trail.length = 0;
    };

    const launch = () => {
      if (launched || paused || finishing) return;
      launched = true;
      const angle = ((Math.random() * 30 - 15) * Math.PI) / 180;
      ball.dx = ball.speed * Math.sin(angle);
      ball.dy = -ball.speed * Math.cos(angle);
    };

    const burst = (x, y, color, amount = 14) => {
      for (let i = 0; i < amount; i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = Math.random() * 4.5 + 1;
        particles.push({
          x,
          y,
          dx: Math.cos(angle) * speed,
          dy: Math.sin(angle) * speed,
          size: 2 + Math.random() * 3,
          life: 1,
          color,
        });
      }
    };

    const spawnShards = (brick, count, power = 1) => {
      for (let i = 0; i < count; i++) {
        const px = brick.x + Math.random() * brick.width;
        const py = brick.y + Math.random() * brick.height;
        const angle =
          Math.atan2(py - ball.y, px - ball.x) + (Math.random() - 0.5) * 1.3;
        const speed = (2 + Math.random() * 4) * power;

        shards.push({
          x: px,
          y: py,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 1.5,
          rot: Math.random() * Math.PI * 2,
          vr: (Math.random() - 0.5) * 0.5,
          size: 3 + Math.random() * 5,
          life: 1,
          color: brick.fxColor,
        });
      }
    };

    const discoverRecord = (brick) => {
      const invention = levelRecords[brick.recordIndex];
      if (!invention) return;

      const cx = brick.x + brick.width / 2;
      const cy = brick.y + brick.height / 2;

      found++;
      callbacks.current.onDiscover?.(invention);
      if (invention.siteModule) {
        callbacks.current.onModuleBroken?.(invention.siteModule);
      }

      toast = {
        title: invention.name,
        sub: `Record ${found} of ${levelRecords.length} recovered, ${invention.year}`,
        color: config.accent,
        life: 1.7,
      };
      rings.push({ x: cx, y: cy, radius: 8, life: 1, color: "#FFFFFF" });
      flashes.push({ x: cx, y: cy, life: 1.2, color: config.accent });
      burst(cx, cy, "#FFFFFF", 30);
      shake = Math.max(shake, 7);
    };

    const destroyBrick = (brick, chained = false, depth = 0) => {
      if (!brick.active) return;

      brick.active = false;
      remaining--;
      destroyed++;

      const cx = brick.x + brick.width / 2;
      const cy = brick.y + brick.height / 2;
      const points = chained ? 50 : 100 + Math.min(combo - 1, 8) * 25;

      callbacks.current.onScore?.(points);

      spawnShards(brick, brick.maxHp > 1 ? 16 : 9, 1.1);
      burst(cx, cy, brick.fxColor, brick.type === "blast" ? 36 : 14);

      if (!chained) {
        flashes.push({ x: cx, y: cy, life: 1, color: brick.fxColor });
        popups.push({
          x: cx,
          y: cy,
          life: 1.3,
          color: config.accent,
          text: combo > 1 ? `+${points}  x${combo}` : `+${points}`,
          size: 12,
        });
      }

      if (brick.type === "record") discoverRecord(brick);

      if (brick.type === "blast" && depth < 4) {
        rings.push({ x: cx, y: cy, radius: 10, life: 1, color: BLAST_COLOR });
        flashes.push({ x: cx, y: cy, life: 1, color: BLAST_COLOR });
        shake = Math.max(shake, 10);

        bricks.forEach((other) => {
          if (
            other.active &&
            Math.abs(other.r - brick.r) <= 1 &&
            Math.abs(other.c - brick.c) <= 1
          ) {
            destroyBrick(other, true, depth + 1);
          }
        });
      }
    };

    const hitBrick = (brick) => {
      const overlapX = Math.min(
        ball.x + ball.radius - brick.x,
        brick.x + brick.width - (ball.x - ball.radius)
      );
      const overlapY = Math.min(
        ball.y + ball.radius - brick.y,
        brick.y + brick.height - (ball.y - ball.radius)
      );

      if (overlapX < overlapY) ball.dx *= -1;
      else ball.dy *= -1;

      brick.hp--;

      if (brick.hp > 0) {
        const cx = brick.x + brick.width / 2;
        const cy = brick.y + brick.height / 2;

        brick.flash = 1;
        brick.cooldown = 6;
        spawnShards(brick, 6, 0.7);
        burst(cx, cy, brick.color, 8);
        callbacks.current.onScore?.(25);
        popups.push({
          x: cx,
          y: cy,
          life: 1,
          color: "#F1F5F9",
          text: "CRACK!",
          size: 12,
        });
        shake = Math.max(shake, 3.5);
        hitStop = 2;
        return;
      }

      combo++;
      destroyBrick(brick);

      shake = Math.max(
        shake,
        brick.type === "blast" ? 10 : brick.maxHp > 1 ? 6 : 2.5
      );
      hitStop = brick.type === "blast" ? 6 : brick.maxHp > 1 ? 3 : 1;
    };

    resetBall();

    const movePaddleWithPointer = (e) => {
      const rect = canvas.getBoundingClientRect();
      const pointerX = (e.clientX - rect.left) * (WIDTH / rect.width);
      paddle.x = clamp(pointerX - paddle.width / 2, 0, WIDTH - paddle.width);
    };

    const onPointerDown = (e) => {
      movePaddleWithPointer(e);
      if (paused) {
        paused = false;
        return;
      }
      launch();
    };

    const onKeyDown = (e) => {
      const key = e.key.toLowerCase();

      if (key === "arrowleft" || key === "a") keys.left = true;
      else if (key === "arrowright" || key === "d") keys.right = true;
      else if (key === " " || key === "arrowup") {
        if (paused) paused = false;
        else launch();
      } else if (key === "p" || key === "escape") {
        paused = !paused;
      }

      if (["arrowleft", "arrowright", "arrowup", " "].includes(key)) {
        e.preventDefault();
      }
    };

    const onKeyUp = (e) => {
      const key = e.key.toLowerCase();
      if (key === "arrowleft" || key === "a") keys.left = false;
      if (key === "arrowright" || key === "d") keys.right = false;
    };

    const autoPause = () => {
      keys.left = false;
      keys.right = false;
      if (launched) paused = true;
    };

    const onVisibility = () => {
      if (document.hidden) autoPause();
    };

    const step = (dt) => {
      particles.forEach((p) => {
        p.x += p.dx * dt;
        p.y += p.dy * dt;
        p.life -= 0.03 * dt;
      });
      particles = particles.filter((p) => p.life > 0);

      rings.forEach((ring) => {
        ring.radius += 3.2 * dt;
        ring.life -= 0.035 * dt;
      });
      rings = rings.filter((ring) => ring.life > 0);

      popups.forEach((p) => {
        p.y -= 0.7 * dt;
        p.life -= 0.02 * dt;
      });
      popups = popups.filter((p) => p.life > 0);

      shards.forEach((sh) => {
        sh.vy += 0.22 * dt;
        sh.x += sh.vx * dt;
        sh.y += sh.vy * dt;
        sh.rot += sh.vr * dt;
        sh.life -= 0.017 * dt;
      });
      shards = shards.filter((sh) => sh.life > 0 && sh.y < HEIGHT + 20);

      flashes.forEach((f) => {
        f.life -= 0.08 * dt;
      });
      flashes = flashes.filter((f) => f.life > 0);

      bricks.forEach((b) => {
        if (b.flash > 0) b.flash = Math.max(0, b.flash - 0.1 * dt);
        if (b.cooldown > 0) b.cooldown -= dt;
      });

      if (toast) {
        toast.life -= 0.008 * dt;
        if (toast.life <= 0) toast = null;
      }

      shake *= Math.pow(0.9, dt);

      const direction = (keys.right ? 1 : 0) - (keys.left ? 1 : 0);
      paddle.x = clamp(
        paddle.x + direction * paddle.speed * dt,
        0,
        WIDTH - paddle.width
      );

      if (finishing) return;

      if (!launched) {
        ball.x = paddle.x + paddle.width / 2;
        ball.y = paddle.y - ball.radius - 1;
        return;
      }

      ball.x += ball.dx * dt;
      ball.y += ball.dy * dt;

      trail.push({ x: ball.x, y: ball.y });
      if (trail.length > 12) trail.shift();

      if (ball.x - ball.radius <= 0) {
        ball.x = ball.radius;
        ball.dx = Math.abs(ball.dx);
      } else if (ball.x + ball.radius >= WIDTH) {
        ball.x = WIDTH - ball.radius;
        ball.dx = -Math.abs(ball.dx);
      }

      if (ball.y - ball.radius <= 0) {
        ball.y = ball.radius;
        ball.dy = Math.abs(ball.dy);
      }

      if (
        ball.dy > 0 &&
        ball.y + ball.radius >= paddle.y &&
        ball.y - ball.radius <= paddle.y + paddle.height &&
        ball.x + ball.radius >= paddle.x &&
        ball.x - ball.radius <= paddle.x + paddle.width
      ) {
        const hit = clamp(
          (ball.x - (paddle.x + paddle.width / 2)) / (paddle.width / 2),
          -1,
          1
        );
        const angle = hit * MAX_BOUNCE_ANGLE;

        ball.speed = Math.min(ball.speed + 0.12, MAX_SPEED);
        ball.dx = ball.speed * Math.sin(angle);
        ball.dy = -ball.speed * Math.cos(angle);
        ball.y = paddle.y - ball.radius;
        combo = 0;
      }

      if (ball.y - ball.radius > HEIGHT) {
        lives--;
        shake = 8;
        callbacks.current.onLifeLost?.();

        if (lives <= 0) {
          running = false;
          callbacks.current.onGameEnd?.("LOST");
          return;
        }

        toast = {
          title: lives === 1 ? "Last life!" : `${lives} lives left`,
          sub: "Be careful with the next one",
          color: "#FF2E93",
          life: 1,
        };
        resetBall();
        return;
      }

      if (ball.y - ball.radius < GRID_BOTTOM) {
        let target = null;
        let best = Infinity;

        for (const brick of bricks) {
          if (!brick.active || brick.cooldown > 0) continue;

          const nearestX = clamp(ball.x, brick.x, brick.x + brick.width);
          const nearestY = clamp(ball.y, brick.y, brick.y + brick.height);
          const distance =
            (ball.x - nearestX) ** 2 + (ball.y - nearestY) ** 2;

          if (distance < ball.radius * ball.radius && distance < best) {
            best = distance;
            target = brick;
          }
        }

        if (target) hitBrick(target);
      }

      if (remaining <= 0 && !finishing) {
        finishing = true;
        flashes.push({
          x: WIDTH / 2,
          y: GRID_TOP + (ROWS * (TILE_H + TILE_GAP)) / 2,
          life: 1.4,
          color: config.accent,
        });
        toast = {
          title: "Picture restored",
          sub: `${config.name} section of the archive is back`,
          color: config.accent,
          life: 1,
        };
        endTimer = setTimeout(() => {
          running = false;
          callbacks.current.onGameEnd?.("WIN");
        }, 1600);
      }
    };

    const drawRevealed = (brick) => {
      ctx.fillStyle = brick.pixel;
      ctx.fillRect(brick.x, brick.y, brick.width, brick.height);
      ctx.fillStyle = "rgba(255, 255, 255, 0.16)";
      ctx.fillRect(brick.x, brick.y, brick.width, 2);
      ctx.fillStyle = "rgba(0, 0, 0, 0.22)";
      ctx.fillRect(brick.x, brick.y + brick.height - 2, brick.width, 2);
    };

    const drawCracks = (brick) => {
      ctx.save();
      ctx.translate(brick.x, brick.y);
      ctx.lineCap = "round";
      ctx.lineJoin = "round";

      ctx.strokeStyle = "rgba(8, 8, 13, 0.9)";
      ctx.lineWidth = 3.5;
      brick.cracks.forEach((points) => {
        ctx.beginPath();
        points.forEach(([x, y], i) =>
          i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)
        );
        ctx.stroke();
      });

      ctx.shadowBlur = 8;
      ctx.shadowColor = brick.color;
      ctx.strokeStyle = "#FFFFFF";
      ctx.lineWidth = 1.6;
      brick.cracks.forEach((points) => {
        ctx.beginPath();
        points.forEach(([x, y], i) =>
          i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)
        );
        ctx.stroke();
      });
      ctx.restore();
    };

    const drawBrick = (brick, now) => {
      const { x, y, width: w, height: h } = brick;
      const damaged = brick.hp < brick.maxHp;
      const armored = brick.maxHp > 1;
      const blast = brick.type === "blast";
      const record = brick.type === "record";
      const edge = blast ? BLAST_COLOR : record ? "#FFFFFF" : brick.color;

      ctx.save();

      if (damaged) ctx.translate(Math.sin(now / 45 + brick.phase) * 0.9, 0);

      if (damaged || armored || blast || record) {
        ctx.shadowBlur = damaged ? 14 : 8;
        ctx.shadowColor = edge;
      }

      ctx.beginPath();
      ctx.roundRect(x, y, w, h, 3);
      ctx.fillStyle = edge;
      ctx.globalAlpha = damaged
        ? 0.3
        : record
        ? 0.34
        : blast
        ? 0.24
        : armored
        ? 0.22
        : 0.15;
      ctx.fill();

      ctx.globalAlpha = 1;
      ctx.strokeStyle = edge;
      ctx.lineWidth = armored || blast || record ? 2 : 1.2;
      ctx.stroke();
      ctx.shadowBlur = 0;

      ctx.fillStyle = edge;
      ctx.globalAlpha = 0.45;
      brick.noise.forEach((n) => ctx.fillRect(x + n.x, y + n.y, n.w, 2));
      ctx.globalAlpha = 1;

      if (armored) {
        ctx.fillStyle = "#F1F5F9";
        ctx.globalAlpha = 0.85;
        [
          [x + 3, y + 3],
          [x + w - 5, y + 3],
          [x + 3, y + h - 5],
          [x + w - 5, y + h - 5],
        ].forEach(([bx, by]) => ctx.fillRect(bx, by, 2, 2));
        ctx.globalAlpha = 1;
      }

      if (blast) {
        const pulse = 0.65 + 0.35 * Math.sin(now / 160 + brick.phase);
        ctx.save();
        ctx.translate(x + w / 2, y + h / 2);
        ctx.rotate(Math.PI / 4);
        ctx.shadowBlur = 12;
        ctx.shadowColor = BLAST_COLOR;
        ctx.fillStyle = "#FFFFFF";
        ctx.globalAlpha = pulse;
        ctx.fillRect(-4, -4, 8, 8);
        ctx.restore();
      }

      if (record) {
        const pulse = 0.7 + 0.3 * Math.sin(now / 200 + brick.phase);
        ctx.save();
        ctx.strokeStyle = "#FFFFFF";
        ctx.lineWidth = 2;
        ctx.globalAlpha = 0.5 + 0.4 * pulse;
        ctx.strokeRect(x + 2, y + 2, w - 4, h - 4);

        ctx.shadowBlur = 16;
        ctx.shadowColor = brick.color;
        ctx.globalAlpha = 0.75 + 0.25 * pulse;
        ctx.fillStyle = "#FFFFFF";
        ctx.font = `800 15px ${FONT}`;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText("?", x + w / 2, y + h / 2 + 1);
        ctx.restore();
      }

      if (damaged) drawCracks(brick);

      if (brick.flash > 0) {
        ctx.globalAlpha = brick.flash * 0.85;
        ctx.fillStyle = "#FFFFFF";
        ctx.beginPath();
        ctx.roundRect(x, y, w, h, 3);
        ctx.fill();
        ctx.globalAlpha = 1;
      }

      if (brick.id === glitchId && now < glitchUntil) {
        ctx.fillStyle = "rgba(255, 46, 147, 0.5)";
        ctx.fillRect(x - 3, y + 5, w, 3);
        ctx.fillStyle = "rgba(0, 245, 255, 0.45)";
        ctx.fillRect(x + 3, y + 13, w, 3);
      }

      ctx.restore();
    };

    const drawPaddle = () => {
      ctx.save();
      ctx.shadowBlur = 22;
      ctx.shadowColor = "#00F5FF";

      const gradient = ctx.createLinearGradient(
        0,
        paddle.y,
        0,
        paddle.y + paddle.height
      );
      gradient.addColorStop(0, "#FFFFFF");
      gradient.addColorStop(1, "#00F5FF");
      ctx.fillStyle = gradient;

      ctx.beginPath();
      ctx.roundRect(paddle.x, paddle.y, paddle.width, paddle.height, 6);
      ctx.fill();
      ctx.restore();
    };

    const drawBall = () => {
      trail.forEach((point, i) => {
        const t = (i + 1) / trail.length;
        ctx.globalAlpha = t * 0.3;
        ctx.fillStyle = "#FF2E93";
        ctx.beginPath();
        ctx.arc(point.x, point.y, ball.radius * t, 0, Math.PI * 2);
        ctx.fill();
      });
      ctx.globalAlpha = 1;

      ctx.save();
      ctx.shadowBlur = 22;
      ctx.shadowColor = "#FF2E93";

      const gradient = ctx.createRadialGradient(
        ball.x - 2,
        ball.y - 2,
        1,
        ball.x,
        ball.y,
        ball.radius
      );
      gradient.addColorStop(0, "#FFFFFF");
      gradient.addColorStop(1, "#FF2E93");

      ctx.fillStyle = gradient;
      ctx.beginPath();
      ctx.arc(ball.x, ball.y, ball.radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    };

    const drawEffects = () => {
      flashes.forEach((f) => {
        const radius = 26 + (1 - Math.min(f.life, 1)) * 70;
        const glow = ctx.createRadialGradient(f.x, f.y, 0, f.x, f.y, radius);
        glow.addColorStop(0, "rgba(255, 255, 255, 0.9)");
        glow.addColorStop(0.3, f.color);
        glow.addColorStop(1, "rgba(0, 0, 0, 0)");
        ctx.globalAlpha = clamp(f.life, 0, 1) * 0.55;
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(f.x, f.y, radius, 0, Math.PI * 2);
        ctx.fill();
      });

      rings.forEach((ring) => {
        ctx.globalAlpha = ring.life * 0.8;
        ctx.strokeStyle = ring.color;
        ctx.lineWidth = 3 * ring.life + 1;
        ctx.beginPath();
        ctx.arc(ring.x, ring.y, ring.radius, 0, Math.PI * 2);
        ctx.stroke();
      });

      shards.forEach((sh) => {
        ctx.save();
        ctx.translate(sh.x, sh.y);
        ctx.rotate(sh.rot);
        ctx.globalAlpha = Math.min(1, sh.life * 1.6);
        ctx.beginPath();
        ctx.moveTo(-sh.size, sh.size * 0.6);
        ctx.lineTo(sh.size, 0);
        ctx.lineTo(-sh.size * 0.3, -sh.size * 0.8);
        ctx.closePath();
        ctx.fillStyle = sh.color;
        ctx.fill();
        ctx.strokeStyle = "#FFFFFF";
        ctx.lineWidth = 1;
        ctx.stroke();
        ctx.restore();
      });

      particles.forEach((p) => {
        ctx.globalAlpha = p.life;
        ctx.fillStyle = p.color;
        ctx.fillRect(p.x, p.y, p.size || 3, p.size || 3);
      });

      ctx.globalAlpha = 1;
    };

    const drawPopups = () => {
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";

      popups.forEach((p) => {
        ctx.globalAlpha = clamp(p.life, 0, 1);
        ctx.fillStyle = p.color;
        ctx.font = `700 ${p.size || 12}px ${FONT}`;
        ctx.fillText(p.text, p.x, p.y);
      });

      ctx.globalAlpha = 1;
    };

    const drawToast = () => {
      if (!toast) return;

      const w = 380;
      const h = 56;
      const x = WIDTH / 2 - w / 2;
      const y = GRID_BOTTOM + 22;

      ctx.save();
      ctx.globalAlpha = clamp(toast.life * 3, 0, 1);
      ctx.fillStyle = "rgba(8, 8, 13, 0.88)";
      ctx.strokeStyle = toast.color;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.roundRect(x, y, w, h, 6);
      ctx.fill();
      ctx.stroke();

      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillStyle = toast.color;
      ctx.font = `700 13px ${FONT}`;
      ctx.fillText(toast.title, WIDTH / 2, y + 19);
      ctx.fillStyle = "#F1F5F9";
      ctx.font = `500 12px ${UI_FONT}`;
      ctx.fillText(toast.sub, WIDTH / 2, y + 40);
      ctx.restore();
    };

    const drawStatus = () => {
      const left = startX;
      const right = startX + COLS * TILE_W + (COLS - 1) * TILE_GAP;
      const percent = Math.round((destroyed / total) * 100);

      ctx.textBaseline = "middle";
      ctx.font = `700 11px ${FONT}`;

      ctx.textAlign = "left";
      ctx.fillStyle = config.accent;
      ctx.fillText(`Picture restored ${percent}%`, left, 34);

      ctx.textAlign = "right";
      ctx.fillStyle = "#F1F5F9";
      ctx.fillText(`Records ${found} / ${levelRecords.length}`, right, 34);
    };

    const drawMessage = (title, subtitle, y = HEIGHT / 2 + 40) => {
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillStyle = "#F1F5F9";
      ctx.font = `700 22px ${FONT}`;
      ctx.fillText(title, WIDTH / 2, y);
      ctx.fillStyle = "#94A3B8";
      ctx.font = `400 14px ${UI_FONT}`;
      ctx.fillText(subtitle, WIDTH / 2, y + 30);
    };

    const render = (now) => {
      if (now > nextGlitch) {
        const alive = bricks.filter((b) => b.active);
        glitchId = alive.length
          ? alive[Math.floor(Math.random() * alive.length)].id
          : null;
        glitchUntil = now + 140;
        nextGlitch = now + 700 + Math.random() * 1300;
      }

      ctx.save();
      if (shake > 0.1) {
        ctx.translate(
          (Math.random() - 0.5) * shake,
          (Math.random() - 0.5) * shake
        );
      }

      ctx.drawImage(background, 0, 0, WIDTH, HEIGHT);
      bricks.forEach((brick) => {
        if (!brick.active) drawRevealed(brick);
      });
      bricks.forEach((brick) => {
        if (brick.active) drawBrick(brick, now);
      });
      drawEffects();
      drawPaddle();
      drawBall();
      drawStatus();
      drawPopups();
      drawToast();
      ctx.restore();

      if (paused) {
        ctx.fillStyle = "rgba(8, 8, 13, 0.78)";
        ctx.fillRect(0, 0, WIDTH, HEIGHT);
        drawMessage("Paused", "Press P, Esc or click to resume");
      } else if (!launched && !finishing) {
        ctx.save();
        ctx.globalAlpha = 0.6 + 0.4 * Math.sin(now / 280);
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillStyle = config.accent;
        ctx.font = `700 13px ${FONT}`;
        ctx.fillText(
          `Level ${levelIndex + 1}: ${config.name}`,
          WIDTH / 2,
          352
        );
        drawMessage("Ready?", "Click or press Space to launch the ball", 384);
        ctx.fillStyle = "#F1F5F9";
        ctx.font = `500 12px ${UI_FONT}`;
        ctx.fillText(
          "Break the glowing ? tiles to recover archive records",
          WIDTH / 2,
          442
        );
        ctx.restore();
      }
    };

    let lastTime = performance.now();
    const loop = (now) => {
      if (!running) return;
      const dt = clamp((now - lastTime) / (1000 / 60), 0.1, 2.5);
      lastTime = now;

      if (!paused) {
        if (hitStop > 0) {
          hitStop -= dt;
        } else {
          step(dt);
        }
      }

      render(now);
      animationId = requestAnimationFrame(loop);
    };

    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);
    window.addEventListener("blur", autoPause);
    document.addEventListener("visibilitychange", onVisibility);
    canvas.addEventListener("pointermove", movePaddleWithPointer);
    canvas.addEventListener("pointerdown", onPointerDown);

    animationId = requestAnimationFrame(loop);

    return () => {
      running = false;
      cancelAnimationFrame(animationId);
      if (endTimer) clearTimeout(endTimer);
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
      window.removeEventListener("blur", autoPause);
      document.removeEventListener("visibilitychange", onVisibility);
      canvas.removeEventListener("pointermove", movePaddleWithPointer);
      canvas.removeEventListener("pointerdown", onPointerDown);
    };
  }, [active, gameKey, level]);

  return (
    <canvas
      ref={canvasRef}
      width={WIDTH}
      height={HEIGHT}
      className="game-canvas"
    />
  );
}