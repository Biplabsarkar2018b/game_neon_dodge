const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

const scoreElement = document.getElementById("score");

const gameOverScreen =
  document.getElementById("gameOverScreen");

const finalScore =
  document.getElementById("finalScore");

const restartBtn =
  document.getElementById("restartBtn");

canvas.width = window.innerWidth;
canvas.height = window.innerHeight;

window.addEventListener("resize", () => {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
});



/* ======================================
   GAME STATE
====================================== */

let score = 0;
let gameRunning = true;

const keys = {};



/* ======================================
   PLAYER
====================================== */

const player = {
  x: canvas.width / 2,
  y: canvas.height / 2,

  radius: 18,

  speed: 5,

  color: "#00f7ff",
};



/* ======================================
   ENEMIES
====================================== */

const enemies = [];



/* ======================================
   PARTICLES
====================================== */

const particles = [];



/* ======================================
   INPUT
====================================== */

window.addEventListener("keydown", (e) => {
  keys[e.key.toLowerCase()] = true;
});

window.addEventListener("keyup", (e) => {
  keys[e.key.toLowerCase()] = false;
});



/* ======================================
   ENEMY SPAWN
====================================== */

function spawnEnemy() {

  const radius = Math.random() * 20 + 10;

  let x;
  let y;

  const side = Math.floor(Math.random() * 4);

  if (side === 0) {
    x = 0;
    y = Math.random() * canvas.height;
  }

  else if (side === 1) {
    x = canvas.width;
    y = Math.random() * canvas.height;
  }

  else if (side === 2) {
    x = Math.random() * canvas.width;
    y = 0;
  }

  else {
    x = Math.random() * canvas.width;
    y = canvas.height;
  }

  enemies.push({
    x,
    y,
    radius,
    speed: Math.random() * 2 + 1.5,
    color: "#ff004c",
  });
}



/* ======================================
   PARTICLES
====================================== */

function createParticles(x, y, color) {

  for (let i = 0; i < 15; i++) {

    particles.push({
      x,
      y,

      vx: (Math.random() - 0.5) * 6,
      vy: (Math.random() - 0.5) * 6,

      radius: Math.random() * 3 + 1,

      alpha: 1,

      color,
    });
  }
}



/* ======================================
   UPDATE
====================================== */

function update() {

  if (!gameRunning) return;

  score += 1;

  scoreElement.textContent =
    Math.floor(score / 10);



  /* PLAYER MOVEMENT */

  if (keys["w"]) player.y -= player.speed;
  if (keys["s"]) player.y += player.speed;
  if (keys["a"]) player.x -= player.speed;
  if (keys["d"]) player.x += player.speed;



  /* BOUNDARY */

  player.x = Math.max(
    player.radius,
    Math.min(canvas.width - player.radius, player.x)
  );

  player.y = Math.max(
    player.radius,
    Math.min(canvas.height - player.radius, player.y)
  );



  /* ENEMIES */

  enemies.forEach((enemy, index) => {

    const dx = player.x - enemy.x;
    const dy = player.y - enemy.y;

    const angle = Math.atan2(dy, dx);

    enemy.x += Math.cos(angle) * enemy.speed;
    enemy.y += Math.sin(angle) * enemy.speed;



    /* COLLISION */

    const distance = Math.hypot(
      player.x - enemy.x,
      player.y - enemy.y
    );

    if (
      distance <
      player.radius + enemy.radius
    ) {

      createParticles(
        player.x,
        player.y,
        "#00f7ff"
      );

      gameOver();
    }
  });



  /* PARTICLES */

  particles.forEach((particle, index) => {

    particle.x += particle.vx;
    particle.y += particle.vy;

    particle.alpha -= 0.02;

    if (particle.alpha <= 0) {
      particles.splice(index, 1);
    }
  });
}



/* ======================================
   DRAW PLAYER
====================================== */

function drawPlayer() {

  ctx.beginPath();

  ctx.arc(
    player.x,
    player.y,
    player.radius,
    0,
    Math.PI * 2
  );

  ctx.fillStyle = player.color;

  ctx.shadowColor = player.color;
  ctx.shadowBlur = 25;

  ctx.fill();

  ctx.closePath();

  ctx.shadowBlur = 0;
}



/* ======================================
   DRAW ENEMIES
====================================== */

function drawEnemies() {

  enemies.forEach((enemy) => {

    ctx.beginPath();

    ctx.arc(
      enemy.x,
      enemy.y,
      enemy.radius,
      0,
      Math.PI * 2
    );

    ctx.fillStyle = enemy.color;

    ctx.shadowColor = enemy.color;
    ctx.shadowBlur = 20;

    ctx.fill();

    ctx.closePath();

    ctx.shadowBlur = 0;
  });
}



/* ======================================
   DRAW PARTICLES
====================================== */

function drawParticles() {

  particles.forEach((particle) => {

    ctx.save();

    ctx.globalAlpha = particle.alpha;

    ctx.beginPath();

    ctx.arc(
      particle.x,
      particle.y,
      particle.radius,
      0,
      Math.PI * 2
    );

    ctx.fillStyle = particle.color;

    ctx.fill();

    ctx.closePath();

    ctx.restore();
  });
}



/* ======================================
   DRAW GRID
====================================== */

function drawGrid() {

  const gridSize = 50;

  ctx.strokeStyle = "rgba(255,255,255,0.04)";
  ctx.lineWidth = 1;

  for (
    let x = 0;
    x < canvas.width;
    x += gridSize
  ) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, canvas.height);
    ctx.stroke();
  }

  for (
    let y = 0;
    y < canvas.height;
    y += gridSize
  ) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(canvas.width, y);
    ctx.stroke();
  }
}



/* ======================================
   DRAW
====================================== */

function draw() {

  ctx.clearRect(
    0,
    0,
    canvas.width,
    canvas.height
  );

  drawGrid();

  drawPlayer();

  drawEnemies();

  drawParticles();
}



/* ======================================
   GAME LOOP
====================================== */

function gameLoop() {

  update();

  draw();

  requestAnimationFrame(gameLoop);
}



/* ======================================
   GAME OVER
====================================== */

function gameOver() {

  gameRunning = false;

  finalScore.textContent =
    Math.floor(score / 10);

  gameOverScreen.classList.remove(
    "hidden"
  );
}



/* ======================================
   RESTART
====================================== */

restartBtn.addEventListener("click", () => {

  enemies.length = 0;
  particles.length = 0;

  player.x = canvas.width / 2;
  player.y = canvas.height / 2;

  score = 0;

  gameRunning = true;

  gameOverScreen.classList.add(
    "hidden"
  );
});



/* ======================================
   SPAWN LOOP
====================================== */

setInterval(() => {

  if (gameRunning) {
    spawnEnemy();
  }

}, 800);



/* ======================================
   START GAME
====================================== */

gameLoop();