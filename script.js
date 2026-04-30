const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

canvas.width = 1400;
canvas.height = 760;

/* =========================
   SOUND SYSTEM
========================= */

const taskSound = new Audio("./sounds/task.mp3");
const meetingSound = new Audio("./sounds/meeting.mp3");
const killSound = new Audio("./sounds/kill.mp3");
const sabotageSound = new Audio("./sounds/sabotage.mp3");
const winSound = new Audio("./sounds/win.mp3");

/* =========================
   PLAYER OBJECT
========================= */

const player = {
  x: canvas.width / 2,
  y: canvas.height / 2,
  width: 40,
  height: 40,
  color: "cyan",
  speed: 5
};

/* =========================
   WALLS / MAP
========================= */

const walls = [

  // Top wall
  {
    x: 0,
    y: 0,
    width: canvas.width,
    height: 40
  },

  // Left wall
  {
    x: 0,
    y: 0,
    width: 40,
    height: canvas.height
  },

  // Bottom wall
  {
    x: 0,
    y: canvas.height - 40,
    width: canvas.width,
    height: 40
  },

  // Right wall
  {
    x: canvas.width - 40,
    y: 0,
    width: 40,
    height: canvas.height
  },

  // Middle room wall
  {
    x: 300,
    y: 150,
    width: 400,
    height: 40
  },

  // Vertical wall
  {
    x: 600,
    y: 150,
    width: 40,
    height: 300
  }

];

/* =========================
   TASK STATIONS
========================= */

const taskStations = [

  {
    x: 200,
    y: 500,
    width: 50,
    height: 50,
    color: "blue",
    status: "normal",
    completed: false
  },

  {
    x: 900,
    y: 150,
    width: 50,
    height: 50,
    color: "purple",
    status: "normal",
    completed: false
  },

  {
    x: 1200,
    y: 600,
    width: 50,
    height: 50,
    color: "orange",
    status: "normal",
    completed: false
  }

];

/* =========================
   KEYBOARD INPUT
========================= */

const keys = {};

window.addEventListener("keydown", (e) => {

    if (
        (e.key === "r" || e.key === "R")
        && meetingActive
        ) {

        restartGame();

        }

  keys[e.key] = true;
  if (e.key === "e" || e.key === "E") {

  for (let body of deadBodies) {

    const dx =
      body.x - player.x;

    const dy =
      body.y - player.y;

    const distance =
      Math.sqrt(dx * dx + dy * dy);

    if (distance < 100) {

      startMeeting();

    }

  }

}

/* =========================
   PLAYER TASK COMPLETION
========================= */

if (e.key === "f" || e.key === "F") {

  for (let task of taskStations) {

    if (task.completed) continue;

    const dx = task.x - player.x;
    const dy = task.y - player.y;

    const distance =
      Math.sqrt(dx * dx + dy * dy);

    if (distance < 80) {

      task.completed = true;
      taskSound.play();

      completedTasks++;

      // ALL TASKS DONE

      if (
        completedTasks >= totalTasks
      ) {

        meetingActive = true;

        gameResult =
          "CREW COMPLETED ALL TASKS";

      }

    }

  }

}

});

window.addEventListener("keyup", (e) => {
  keys[e.key] = false;
});


/* =========================
   COLLISION DETECTION
========================= */

function isColliding(rect1, rect2) {

  return (
    rect1.x < rect2.x + rect2.width &&
    rect1.x + rect1.width > rect2.x &&
    rect1.y < rect2.y + rect2.height &&
    rect1.y + rect1.height > rect2.y
  );

}

/* =========================
   PLAYER MOVEMENT
========================= */

function movePlayer() {

  let oldX = player.x;
  let oldY = player.y;

  // Movement

  if (keys["w"] || keys["W"]) {
    player.y -= player.speed;
  }

  if (keys["s"] || keys["S"]) {
    player.y += player.speed;
  }

  if (keys["a"] || keys["A"]) {
    player.x -= player.speed;
  }

  if (keys["d"] || keys["D"]) {
    player.x += player.speed;
  }

  // Wall collision

  for (let wall of walls) {

    if (isColliding(player, wall)) {

      player.x = oldX;
      player.y = oldY;

    }

  }

  /* =========================
     SCREEN BOUNDARIES
  ========================= */

  if (player.x < 0) {
    player.x = 0;
  }

  if (player.y < 0) {
    player.y = 0;
  }

  if (player.x + player.width > canvas.width) {
    player.x = canvas.width - player.width;
  }

  if (player.y + player.height > canvas.height) {
    player.y = canvas.height - player.height;
  }

}

/* =========================
   INTELLIGENT CREWMATE AI
========================= */

function moveCrewmates() {

  for (let mate of crewmates) {
         
         if (!mate.alive) continue;

        /* =========================
        ASSIGN TASK
        ========================= */

        if (mate.targetTask === null) {

        const randomTask =
            taskStations[
            Math.floor(Math.random() * taskStations.length)
            ];

        mate.targetTask = randomTask;

        }

        /* =========================
        MOVE TO TASK
        ========================= */

        const targetX = mate.targetTask.x;
        const targetY = mate.targetTask.y;

        if (mate.x < targetX) {
        mate.x += mate.speed;
        }

        if (mate.x > targetX) {
        mate.x -= mate.speed;
        }

        if (mate.y < targetY) {
            mate.y += mate.speed;
        }

        if (mate.y > targetY) {
         mate.y -= mate.speed;
        }

        /* =========================
                TASK REACHED
        ========================= */

        const distanceX =
        Math.abs(mate.x - targetX);

        const distanceY =
         Math.abs(mate.y - targetY);

        if (distanceX < 10 && distanceY < 10) {

        /* =========================
            REPAIR TASK
        ========================= */

        if (
            mate.role === "crew" &&
            mate.targetTask.status === "sabotaged"
        ) {

            const taskToRepair = mate.targetTask;

            setTimeout(() => {

                taskToRepair.status = "normal";

            }, 1000);

         } 

        mate.targetTask = null;

        }

    }

}

/* =========================
   DRAW PLAYER
========================= */

function drawPlayer() {

  // Body
  ctx.fillStyle = player.color;

  ctx.beginPath();
  ctx.roundRect(
    player.x,
    player.y,
    player.width,
    player.height,
    10
  );
  ctx.fill();

  // Visor
  ctx.fillStyle = "white";

  ctx.fillRect(
    player.x + 8,
    player.y + 10,
    24,
    10
  );

}

/* =========================
   AI CREWMATES
========================= */

const crewmates = [

  {
    x: 500,
    y: 300,
    width: 40,
    height: 40,
    color: "red",
    speed: 2,
    directionX: 1,
    directionY: 1,
    role: "crew",
    suspicion: 0,
    targetTask: null,
    alive: true
  },

  {
    x: 800,
    y: 400,
    width: 40,
    height: 40,
    color: "lime",
    speed: 2,
    directionX: -1,
    directionY: 1,
    role: "crew",
    suspicion: 0,
    targetTask: null,
    alive: true
  },

  {
    x: 1000,
    y: 200,
    width: 40,
    height: 40,
    color: "yellow",
    speed: 2,
    directionX: 1,
    directionY: -1,
    role: "crew",
    suspicion: 0,
    targetTask: null,
    alive: true
  }

];

/* =========================
   DEAD BODIES
========================= */

const deadBodies = [];

/* =========================
   GAME STATE
========================= */

let meetingActive = false;
let gameResult = "";
let gameOver = false;

let completedTasks = 0;
const totalTasks = taskStations.length;

/* =========================
   SELECT SHAPESHIFTER
========================= */

const randomIndex = Math.floor(
  Math.random() * crewmates.length
);

crewmates[randomIndex].role = "shapeshifter";


/* =========================
   DRAW WALLS
========================= */

function drawWalls() {

  for (let wall of walls) {

    ctx.fillStyle = "#1f2937";

    ctx.fillRect(
      wall.x,
      wall.y,
      wall.width,
      wall.height
    );

  }

}

/* =========================
   DRAW TASK STATIONS
========================= */

function drawTaskStations() {

  for (let task of taskStations) {

    // main terminal body

    ctx.fillStyle = "#111827";

    ctx.beginPath();

    ctx.roundRect(
      task.x,
      task.y,
      task.width,
      task.height,
      12
    );

    ctx.fill();

    // border glow

    ctx.strokeStyle = task.color;
    ctx.lineWidth = 3;

    ctx.stroke();

    // screen

    ctx.fillStyle = task.color;

    ctx.fillRect(
      task.x + 10,
      task.y + 10,
      30,
      18
    );

    // buttons

    ctx.fillStyle = "#94a3b8";

    ctx.fillRect(
      task.x + 12,
      task.y + 34,
      8,
      5
    );

    ctx.fillRect(
      task.x + 24,
      task.y + 34,
      8, 
      5
    );

  }

}
/* =========================
   DRAW CREWMATES
========================= */

function drawCrewmates() {

  for (let mate of crewmates) {

    if (!mate.alive) continue;

    // Body
    ctx.fillStyle = mate.color;

    ctx.beginPath();

    ctx.roundRect(
      mate.x,
      mate.y,
      mate.width,
      mate.height,
      10
    );

    ctx.fill();
    if (mate.suspicion > 20) {

        ctx.strokeStyle = "red";
        ctx.lineWidth = 3;

        ctx.stroke();

        }

    // Visor

    ctx.fillStyle = "white";

    ctx.fillRect(
      mate.x + 8,
      mate.y + 10,
      24,
      10
    );

  }

}

/* =========================
   DRAW DEAD BODIES
========================= */

function drawDeadBodies() {

  for (let body of deadBodies) {

    // Body

    ctx.fillStyle = "darkred";

    ctx.beginPath();

    ctx.roundRect(
      body.x,
      body.y,
      40,
      20,
      8
    );

    ctx.fill();

    // Bone

    ctx.fillStyle = "white";

    ctx.fillRect(
      body.x + 12,
      body.y + 6,
      16,
      6
    );

  }

}

/* =========================
   SHAPESHIFT SYSTEM
========================= */

function shapeShift() {

    if (meetingActive) return;

  for (let mate of crewmates) {

    if (mate.role === "shapeshifter") {

      const colors = [
        "red",
        "lime",
        "yellow",
        "purple",
        "orange",
        "cyan"
      ];

      const randomColor =
        colors[
          Math.floor(Math.random() * colors.length)
        ];

      mate.color = randomColor;

    }

  }

}

/* =========================
   SUSPICION SYSTEM
========================= */

function updateSuspicion() {

    if (meetingActive) return;

  for (let mate of crewmates) {

    if (mate.role === "shapeshifter") {

      mate.suspicion += 5;

    }

  }

}
/* =========================
   SABOTAGE SYSTEM
========================= */

function sabotageTask() {

  for (let mate of crewmates) {

    if (meetingActive) return;

    if (mate.role === "shapeshifter") {

      const randomTask =
        taskStations[
          Math.floor(Math.random() * taskStations.length)
        ];

      randomTask.status = "sabotaged";
      sabotageSound.play();

    }

  }

}

/* =========================
   KILL SYSTEM
========================= */

function killCrewmate() {

    if (meetingActive) return;

  let shapeshifter = null;

  // Find shapeshifter

  for (let mate of crewmates) {

    if (
      mate.role === "shapeshifter" &&
      mate.alive
    ) {

      shapeshifter = mate;

    }

  }

  if (!shapeshifter) return;

  // Find nearby crew

  for (let mate of crewmates) {

    if (
      mate.role === "crew" &&
      mate.alive
    ) {

      const dx =
        mate.x - shapeshifter.x;

      const dy =
        mate.y - shapeshifter.y;

      const distance =
        Math.sqrt(dx * dx + dy * dy);

      // Kill range

      if (distance < 80) {

        mate.alive = false;
        killSound.play();

        deadBodies.push({
          x: mate.x,
          y: mate.y
        });

        break;

      }

    }

  }

}

setInterval(shapeShift, 3000);
setInterval(updateSuspicion, 2000);
setInterval(sabotageTask, 10000);
setInterval(killCrewmate, 6000);

/* =========================
   EMERGENCY MEETING
========================= */

function startMeeting() {

  if (meetingActive) return;

  meetingActive = true;
  meetingSound.play();

  let mostSuspicious = null;
  let highestSuspicion = -1;

  // Find highest suspicion

  for (let mate of crewmates) {

    if (
      mate.alive &&
      mate.suspicion > highestSuspicion
    ) {

      highestSuspicion = mate.suspicion;
      mostSuspicious = mate;

    }

  }

  // Vote out suspect

  if (mostSuspicious) {

    mostSuspicious.alive = false;

    // Check if shapeshifter removed

    if (
      mostSuspicious.role === "shapeshifter"
    ) {

      gameResult = "CREW WINS";
      winSound.play();

    } else {

      gameResult =
        "Wrong Vote! Shapeshifter Escaped";

    }

  }

}

/* =========================
   VISION SYSTEM
========================= */

function drawVision() {

  // Create radial gradient

  const gradient = ctx.createRadialGradient(
    player.x + player.width / 2,
    player.y + player.height / 2,
    50,

    player.x + player.width / 2,
    player.y + player.height / 2,
    450
  );

  gradient.addColorStop(0, "rgba(0, 0, 0, 0)");

  gradient.addColorStop(1, "rgba(0, 0, 0, 0.35)");

  ctx.fillStyle = gradient;

  ctx.fillRect(
    0,
    0,
    canvas.width,
    canvas.height
  );

}

/* =========================
   DRAW MEETING SCREEN
========================= */

function drawMeetingScreen() {

  if (!meetingActive) return;

  ctx.fillStyle = "rgba(0,0,0,0.8)";

  ctx.fillRect(
    0,
    0,
    canvas.width,
    canvas.height
  );

  ctx.fillStyle = "white";

  ctx.font = "50px Arial";

  ctx.fillText(
    "EMERGENCY MEETING",
    canvas.width / 2 - 250,
    200
  );

  ctx.font = "40px Arial";

  ctx.fillText(
    gameResult,
    canvas.width / 2 - 200,
    300
  );

  ctx.font = "25px Arial";

  ctx.fillText(
  "Press R to Restart",
   canvas.width / 2 - 120,
   380
    );

}

/* =========================
   TASK UI
========================= */

function drawTaskUI() {

  ctx.fillStyle = "white";

  ctx.font = "30px Arial";

  ctx.fillText(
    "Tasks: " +
    completedTasks +
    "/" +
    totalTasks,

    50,
    50
  );

}

/* =========================
   RESTART GAME
========================= */

function restartGame() {

  // Reset player

  player.x = canvas.width / 2;
  player.y = canvas.height / 2;

  // Reset tasks

  completedTasks = 0;

  for (let task of taskStations) {

    task.completed = false;
    task.status = "normal";

  }

  // Reset dead bodies

  deadBodies.length = 0;

  // Reset meeting

  meetingActive = false;
  gameResult = "";

  // Reset crewmates

  const colors = [
    "red",
    "lime",
    "yellow"
  ];

  for (let i = 0; i < crewmates.length; i++) {

    const mate = crewmates[i];

    mate.alive = true;
    mate.suspicion = 0;
    mate.targetTask = null;
    mate.color = colors[i];

  }

  // Reset roles

  for (let mate of crewmates) {

    mate.role = "crew";

  }

  const randomIndex = Math.floor(
    Math.random() * crewmates.length
  );

  crewmates[randomIndex].role =
    "shapeshifter";

}

/* =========================
   GAME LOOP
========================= */

function gameLoop() {

  // Clear screen
  ctx.fillStyle = "black";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  if (!meetingActive) {

  movePlayer();

}

  if (!meetingActive) {

  moveCrewmates();

}

  // Draw
    drawWalls();
    drawTaskStations();
    drawPlayer();
    drawCrewmates();
    drawDeadBodies();

    drawVision();

    if (!meetingActive) {
    drawTaskUI();
    }

    drawMeetingScreen();

  requestAnimationFrame(gameLoop);
}

gameLoop();
