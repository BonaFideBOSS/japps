import { type Arena, HEIGHT, RADIUS, WIDTH } from "./engine";

const foodColors = ["#ffcc85", "#75e7f3", "#ff93c7", "#b4fb80"];

export function drawArena(
  canvas: HTMLCanvasElement,
  arena: Arena,
  boostActive = false,
  reducedMotion = false,
) {
  const bounds = canvas.getBoundingClientRect();
  const ratio = Math.min(window.devicePixelRatio || 1, 2);
  const width = Math.max(1, Math.round(bounds.width * ratio));
  const height = Math.max(1, Math.round(bounds.height * ratio));
  if (canvas.width !== width || canvas.height !== height) {
    canvas.width = width;
    canvas.height = height;
  }
  const context = canvas.getContext("2d");
  if (!context) return;
  context.setTransform(width / WIDTH, 0, 0, height / HEIGHT, 0, 0);
  context.fillStyle = "#18172a";
  context.fillRect(0, 0, WIDTH, HEIGHT);
  context.fillStyle = "#34304a";
  for (let y = 24; y < HEIGHT; y += 32) {
    for (let x = 24; x < WIDTH; x += 32) {
      context.beginPath();
      context.arc(x, y, 1.6, 0, Math.PI * 2);
      context.fill();
    }
  }
  context.strokeStyle = "#8272ad";
  context.lineWidth = 5;
  context.strokeRect(2.5, 2.5, WIDTH - 5, HEIGHT - 5);
  for (const food of arena.food) {
    context.fillStyle = foodColors[Math.floor(food.x / 25) % foodColors.length];
    context.beginPath();
    context.arc(food.x, food.y, 4.5, 0, Math.PI * 2);
    context.fill();
  }
  for (const snake of arena.snakes) {
    const isBoosting = snake.id === 0 && boostActive && snake.boost > 0;
    if (isBoosting) {
      context.fillStyle = "#c4fb7838";
      for (let i = snake.body.length - 1; i >= 0; i--) {
        const part = snake.body[i];
        context.beginPath();
        context.arc(part.x, part.y, RADIUS + 3, 0, Math.PI * 2);
        context.fill();
      }
    }
    for (let i = snake.body.length - 1; i >= 0; i--) {
      const segment = snake.body[i];
      context.beginPath();
      context.fillStyle = snake.color;
      context.arc(
        segment.x,
        segment.y,
        RADIUS - Math.min(3.5, (i / snake.body.length) * 3.5),
        0,
        Math.PI * 2,
      );
      context.fill();
    }
    const head = snake.body[0];
    const pickupAge = arena.elapsed - snake.lastPickup;
    if (!reducedMotion && pickupAge < 0.25) {
      context.strokeStyle = snake.color;
      context.globalAlpha = Math.max(0, 1 - pickupAge / 0.25);
      context.lineWidth = 2;
      context.beginPath();
      context.arc(head.x, head.y, RADIUS + 3 + pickupAge * 42, 0, Math.PI * 2);
      context.stroke();
      context.globalAlpha = 1;
    }
    const forwardX = Math.cos(snake.angle);
    const forwardY = Math.sin(snake.angle);
    for (const side of [-1, 1]) {
      const x = head.x + forwardX * 5 - forwardY * side * 4.5;
      const y = head.y + forwardY * 5 + forwardX * side * 4.5;
      context.fillStyle = "#fff";
      context.beginPath();
      context.arc(x, y, 3.8, 0, Math.PI * 2);
      context.fill();
      context.fillStyle = "#21192f";
      context.beginPath();
      context.arc(x + forwardX, y + forwardY, 1.9, 0, Math.PI * 2);
      context.fill();
    }
    context.font = "bold 15px system-ui";
    context.textAlign = "center";
    context.fillStyle = snake.id === 0 ? "#e3ffc0" : "#eae1fc";
    const labelWidth = context.measureText(snake.name).width / 2 + 5;
    const labelX = Math.max(labelWidth, Math.min(WIDTH - labelWidth, head.x));
    context.fillText(
      snake.name,
      labelX,
      head.y < 28 ? head.y + 30 : head.y - 17,
    );
  }
}
