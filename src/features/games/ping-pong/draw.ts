import {
  BALL_RADIUS,
  HEIGHT,
  LEFT,
  type Match,
  PADDLE_HEIGHT,
  PADDLE_WIDTH,
  RIGHT,
  WIDTH,
} from "./engine";

export function drawMatch(canvas: HTMLCanvasElement, state: Match) {
  const rect = canvas.getBoundingClientRect();
  const ratio = Math.min(window.devicePixelRatio || 1, 2);
  const width = Math.max(1, Math.round(rect.width * ratio));
  const height = Math.max(1, Math.round(rect.height * ratio));
  if (canvas.width !== width || canvas.height !== height) {
    canvas.width = width;
    canvas.height = height;
  }
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  ctx.setTransform(width / WIDTH, 0, 0, height / HEIGHT, 0, 0);
  const table = ctx.createLinearGradient(0, 0, WIDTH, HEIGHT);
  table.addColorStop(0, "#213a46");
  table.addColorStop(1, "#1a2839");
  ctx.fillStyle = table;
  ctx.fillRect(0, 0, WIDTH, HEIGHT);
  ctx.strokeStyle = "#85b4c965";
  ctx.lineWidth = 3;
  ctx.strokeRect(8, 8, WIDTH - 16, HEIGHT - 16);
  ctx.setLineDash([10, 14]);
  ctx.beginPath();
  ctx.moveTo(WIDTH / 2, 12);
  ctx.lineTo(WIDTH / 2, HEIGHT - 12);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.strokeStyle = "#85b4c92e";
  ctx.beginPath();
  ctx.arc(WIDTH / 2, HEIGHT / 2, 85, 0, Math.PI * 2);
  ctx.stroke();
  for (const [id, x, paddle, color] of [
    ["you", LEFT, state.player, "#b9f88c"],
    ["cpu", RIGHT, state.opponent, "#f9a3c5"],
  ] as const) {
    ctx.fillStyle = "#0d1928aa";
    ctx.beginPath();
    ctx.roundRect(
      x + 4,
      paddle.y - PADDLE_HEIGHT / 2 + 4,
      PADDLE_WIDTH,
      PADDLE_HEIGHT,
      7,
    );
    ctx.fill();
    ctx.fillStyle = state.hit === id && state.hitTime > 0 ? "#fff" : color;
    ctx.beginPath();
    ctx.roundRect(
      x,
      paddle.y - PADDLE_HEIGHT / 2,
      PADDLE_WIDTH,
      PADDLE_HEIGHT,
      7,
    );
    ctx.fill();
  }
  ctx.fillStyle = "#fff7da";
  ctx.beginPath();
  ctx.arc(state.ball.x, state.ball.y, BALL_RADIUS, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#fff9ed80";
  ctx.beginPath();
  ctx.arc(state.ball.x - 2, state.ball.y - 2, 3, 0, Math.PI * 2);
  ctx.fill();
}
