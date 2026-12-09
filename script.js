/* ================= ELEMENTS ================= */
const dashboard = document.getElementById("dashboard");
const controlRoom = document.getElementById("controlRoom");
const matrix = document.getElementById("matrix");
const body = document.body;

const events = document.getElementById("events");
const gridStatus = document.getElementById("gridStatus");
const threatCount = document.getElementById("threatCount");
const alertBanner = document.getElementById("alertBanner");

const attack = document.getElementById("attack");
const severity = document.getElementById("severity");
const action = document.getElementById("action");
const time = document.getElementById("time");
const logBox = document.getElementById("logBox");

const sumNormal = document.getElementById("sumNormal");
const sumDoS = document.getElementById("sumDoS");
const sumFDI = document.getElementById("sumFDI");
const sumSpoof = document.getElementById("sumSpoof");

const step1 = document.getElementById("step1");
const step2 = document.getElementById("step2");
const step3 = document.getElementById("step3");
const step4 = document.getElementById("step4");

/* ================= VIEW SWITCH ================= */
function enterControlRoom() {
  dashboard.style.display = "none";
  controlRoom.style.display = "block";
  matrix.style.display = "block";
  body.classList.add("cyber-mode");
}
function exitControlRoom() {
  controlRoom.style.display = "none";
  dashboard.style.display = "block";
  matrix.style.display = "none";
  body.classList.remove("cyber-mode");
}

/* ================= MATRIX ================= */
const ctx = matrix.getContext("2d");
matrix.width = innerWidth;
matrix.height = innerHeight;

const chars = "01GRIDGUARD";
const drops = Array(Math.floor(matrix.width / 14)).fill(1);

setInterval(() => {
  ctx.fillStyle = "rgba(0,0,0,0.08)";
  ctx.fillRect(0, 0, matrix.width, matrix.height);
  ctx.fillStyle = "#22d3ee";
  ctx.font = "14px monospace";

  drops.forEach((y, i) => {
    ctx.fillText(chars[Math.random() * chars.length | 0], i * 14, y * 14);
    drops[i] = y * 14 > matrix.height && Math.random() > 0.98 ? 0 : y + 1;
  });
}, 50);

/* ================= NODE INIT ================= */
const nodesEl = document.getElementById("nodes");
for (let i = 0; i < 32; i++) {
  const n = document.createElement("div");
  n.className = "node";
  nodesEl.appendChild(n);
}
const nodes = document.querySelectorAll(".node");

/* ================= MINI CHART ================= */
const chart = document.getElementById("attackChart");
const cctx = chart.getContext("2d");
let points = Array(20).fill(0);

/* ================= DATA ================= */
const DEMO_MODE = false;
let incidentLogs = [];

/* ================= HELPER ================= */
function pulse(el) {
  el.parentElement.classList.add("pulse");
  setTimeout(() => el.parentElement.classList.remove("pulse"), 300);
}

/* ================= MAIN LOOP ================= */
async function updateData() {
  let d;

  if (DEMO_MODE) {
    d = {
      attack: ["Normal","DoS","FDI","Spoofing"][Math.floor(Math.random()*4)],
      severity: ["Low","Medium","High","Critical"][Math.floor(Math.random()*4)],
      action: "Automated response executed",
      time: new Date().toLocaleTimeString()
    };
  } else {
    try {
      const r = await fetch("http://127.0.0.1:5000/detect");
      d = await r.json();
    } catch {
      return;
    }
  }

  /* ================= COLOR THEME ================= */
  body.classList.remove("cyber-normal","cyber-dos","cyber-fdi","cyber-spoofing");
  body.classList.add("cyber-" + d.attack.toLowerCase());

  /* ================= COUNTERS ================= */
  if (d.attack === "Normal") { sumNormal.innerText++; pulse(sumNormal); }
  if (d.attack === "DoS") { sumDoS.innerText++; pulse(sumDoS); }
  if (d.attack === "FDI") { sumFDI.innerText++; pulse(sumFDI); }
  if (d.attack === "Spoofing") { sumSpoof.innerText++; pulse(sumSpoof); }

  /* ================= GRID STATUS ================= */
  if (d.attack === "Normal") {
    gridStatus.innerText = "SECURE";
    gridStatus.style.color = "#22c55e";
  } else {
    gridStatus.innerText = "UNDER ATTACK";
    gridStatus.style.color = "#ef4444";
    threatCount.innerText++;
  }

  /* ================= NODE HEALTH ================= */
  nodes.forEach(n => {
    if (n.classList.contains("crit") && Math.random() > 0.7)
      n.className = "node warn";
    else if (n.classList.contains("warn") && Math.random() > 0.6)
      n.className = "node";
  });

  if (d.attack === "DoS") {
    for (let i = 0; i < 4; i++)
      nodes[Math.floor(Math.random() * nodes.length)].classList.add("warn");
  }

  if (d.attack === "FDI") {
    for (let i = 0; i < 3; i++)
      nodes[Math.floor(Math.random() * nodes.length)].classList.add("warn");
  }

  if (d.attack === "Spoofing") {
    for (let i = 0; i < 3; i++)
      nodes[Math.floor(Math.random() * nodes.length)].classList.add("crit");
  }

  /* ================= CHART ================= */
  points.push(d.attack === "Normal" ? 0 : 1);
  points.shift();
  cctx.clearRect(0,0,300,100);
  cctx.beginPath();
  points.forEach((p,i)=>cctx.lineTo(i*15,100-p*40));
  cctx.strokeStyle="#22d3ee";
  cctx.stroke();

  /* ================= DECISION ENGINE ================= */
  document.querySelectorAll(".step").forEach(s=>s.classList.remove("active"));
  step1.classList.add("active");
  setTimeout(()=>step2.classList.add("active"),300);
  setTimeout(()=>step3.classList.add("active"),600);
  setTimeout(()=>step4.classList.add("active"),900);

  /* ================= UI TEXT ================= */
  const icons = {
    Normal: "🟢 Normal",
    DoS: "🟡 DoS",
    FDI: "🟠 FDI",
    Spoofing: "🔴 Spoofing"
  };

  attack.innerText = icons[d.attack];
  severity.innerText = "Severity: " + d.severity;
  action.innerText = "Action: " + d.action;
  time.innerText = d.time;

  /* ================= TIMELINE ================= */
  const ev = document.createElement("div");
  ev.innerText = `[${d.time}] ${d.attack} | ${d.severity}`;
  ev.style.color = d.severity === "Critical" ? "#ef4444" : "#22d3ee";
  events.prepend(ev);
  if (events.children.length > 8) events.removeChild(events.lastChild);

  /* ================= LOGS ================= */
  const log = `[${d.time}] ${d.attack} | ${d.severity} | ${d.action}`;
  incidentLogs.unshift(log);
  if (incidentLogs.length > 50) incidentLogs.pop();
  logBox.innerHTML = incidentLogs.join("<br>");

  /* ================= ALERT ================= */
  if (d.severity === "Critical") {
    alertBanner.style.display = "block";
    document.querySelector(".control-palette").classList.add("palette-shake");
  } else {
    alertBanner.style.display = "none";
    document.querySelector(".control-palette").classList.remove("palette-shake");
  }
}

/* ================= LOOP ================= */
setInterval(updateData, 3000);
updateData();

/* ================= REPORT ================= */
function generateReport() {
  const report = `
GRID GUARD INCIDENT REPORT
==========================

${incidentLogs.join("\n")}
`;
  const blob = new Blob([report], { type: "text/plain" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = "GridGuard_Report.txt";
  a.click();
}
