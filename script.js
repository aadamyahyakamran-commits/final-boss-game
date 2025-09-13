let player = document.getElementById("player");
let game = document.getElementById("game");
let append = document.getElementById("append");
let appendhp = document.getElementById("appendhp");
let playerhp = document.getElementById("playerhp");
let firefill = document.getElementById("firefill");
let message = document.getElementById("message");
let healUsed = false;
let slowUsed = false;
let attackinterval = 600;

let appendhealth = 1200;
let maxAppendHP = 1200;

let playerHP = 200;
let maxPlayerHP = 200;

let cansword = true,
  canfire = false;
let firecharge = 0;
let vy = 0;
let onground = true;

let keys = {};
let appendtimer;

document.addEventListener("keydown", (e) => {
  keys[e.key] = true;
  if (e.key === "f" || e.key === "F") fireball();
  if (e.key === "g" || e.key === "G") sword();
  if (e.key === " " && onground) jump();
  if ((e.key === "m" || e.key === "M") && !healUsed) {
    healUsed = true;
    const hpEl = document.getElementById("healPotion");
    if (hpEl) hpEl.classList.add("used");
    playerHP = maxPlayerHP;
    playerhp.style.width = "100%";
  }
  if ((e.key === "n" || e.key === "N") && !slowUsed) {
    slowUsed = true;
    const sp = document.getElementById("slowPotion");
    if (sp) sp.classList.add("used");
    startAppendAttacks(attackinterval * 3);
    setTimeout(() => startAppendAttacks(attackinterval), 10000);
  }
});

document.addEventListener("keyup", (e) => {
  keys[e.key] = false;
});

const sword = () => {
  if (!cansword) return;
  cansword = false;
  setTimeout(() => (cansword = true), 600);
  shoot("sword.png", 8, 20);
};

function fireball() {
  if (!canfire) return;
  canfire = false;
  firecharge = 0;
  firefill.style.width = "0%";
  shoot("fireball.png", 6, 50, 150, 150);
}

const shoot = (img, ishowspeed, damage, w = 90, h = 90) => {
  let p = player.getBoundingClientRect();
  let b = document.createElement("div");
  b.className = "proj";
  b.style.left = p.right + 5 + "px";
  b.style.top = p.top + 20 + "px";
  b.style.width = w + "px";
  b.style.height = h + "px";
  b.style.background = `url(${img}) no-repeat center/cover`;
  b.dataset.vx = ishowspeed;
  b.dataset.dmg = damage;
  game.appendChild(b);
};

const jump = () => {
  vy = -28;
  onground = false;
};

const appendshoot = () => {
  let rect = append.getBoundingClientRect();
  let plRect = player.getBoundingClientRect();
  let dx = plRect.left + plRect.width / 2 - rect.left;
  let dy = plRect.top + plRect.height / 2 - (rect.top + rect.height / 2);
  let len = Math.sqrt(dx * dx + dy * dy);
  if (Math.random() < 0.8) {
    let b = document.createElement("div");
    b.className = "proj";
    b.style.left = rect.left - 40 + "px";
    b.style.top = rect.top + 150 + "px";
    b.style.background = `url('laser.png') no-repeat center/cover`;
    b.dataset.vx = (dx / len) * 12;
    b.dataset.vy = (dy / len) * 12;
    b.dataset.dmg = 20;
    game.appendChild(b);
  } else {
    let b = document.createElement("div");
    b.className = "proj";
    b.style.left = rect.left - 80 + "px";
    b.style.top = rect.top + 200 + "px";
    b.style.width = "80px";
    b.style.height = "80px";
    b.style.background = `url('bigfireball.png') no-repeat center/cover`;
    b.dataset.vx = (dx / len) * 6;
    b.dataset.vy = (dy / len) * 6;
    b.dataset.dmg = 40;
    game.appendChild(b);
  }
};

const startAppendAttacks = (speed) => {
  clearInterval(appendtimer);
  appendtimer = setInterval(appendshoot, speed);
};
startAppendAttacks(attackinterval);

const loop = () => {
  if (playerHP <= 0 || appendhealth <= 0) return;
  let left = player.offsetLeft;
  if (keys["a"]) player.style.left = left - 5 + "px";
  if (keys["d"]) player.style.left = left + 5 + "px";
  let top = player.offsetTop;
  top += vy;
  vy += 1;
  if (top >= game.clientHeight - player.offsetHeight) {
    top = game.clientHeight - player.offsetHeight;
    vy = 0;
    onground = true;
  }
  player.style.top = top + "px";
  let projs = document.querySelectorAll(".proj");
  projs.forEach((p) => {
    let x = p.offsetLeft + Number(p.dataset.vx);
    let y = p.offsetTop + Number(p.dataset.vy || 0);
    p.style.left = x + "px";
    p.style.top = y + "px";
    if (x < -200 || x > innerWidth + 200) p.remove();
    let bRect = append.getBoundingClientRect();
    let pRect = p.getBoundingClientRect();
    if (
      Number(p.dataset.vx) > 0 &&
      pRect.right > bRect.left &&
      pRect.top < bRect.bottom &&
      pRect.bottom > bRect.top
    ) {
      appendhealth -= Number(p.dataset.dmg);
      appendhp.style.width = (appendhealth / maxAppendHP) * 100 + "%";
      p.remove();
      if (appendhealth <= 0) iamironman(true);
    }
    let plRect = player.getBoundingClientRect();
    let px = plRect.left + plRect.width / 2;
    let py = plRect.top + plRect.height / 2;
    let pr = Math.min(plRect.width, plRect.height) / 2;
    let bx = pRect.left + pRect.width / 2;
    let by = pRect.top + pRect.height / 2;
    let br = Math.min(pRect.width, pRect.height) / 2;
    let dx = px - bx;
    let dy = py - by;
    let dist = Math.sqrt(dx * dx + dy * dy);
    if (dist < pr + br) {
      playerHP -= Number(p.dataset.dmg);
      playerhp.style.width = (playerHP / maxPlayerHP) * 100 + "%";
      p.remove();
      if (playerHP <= 0) iamironman(false);
    }
  });
  if (firecharge < 10 * 60) {
    firecharge++;
    firefill.style.width = (firecharge / (10 * 60)) * 100 + "%";
  }
  if (firecharge >= 10 * 60) canfire = true;
  requestAnimationFrame(loop);
};
loop();

const iamironman = (gauntlet) => {
  message.style.display = "block";
  message.innerText = gauntlet
    ? "you must be hacking, you defeated append the conquerer"
    : "IMAGINE LOSING L RATIO NO SKILL NO PARENTS LMAOOO BOZO";
};
