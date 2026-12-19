const loadTime = 1800 + Math.floor(Math.random() * 701);
setTimeout(finishLoading, loadTime);

const $ = (id) => document.getElementById(id);
const esc = (s) => Object.assign(document.createElement("i"), { textContent: s }).innerHTML;

const filters = { s: "all", c: "all", p: "all" };
let editId = 0;
let scrollSmooth = 0;

const toggleMenu = (id) => $(id).classList.toggle("open");

let tasks = JSON.parse(localStorage.getItem("bajar")) || [
  { id: 1, t: "Yillik hisobotni yakunlash", c: "Ish", p: "Yuqori", d: "2026-12-22", x: false },
  { id: 2, t: "Ingliz tili, 40-dars", c: "O'qish", p: "Orta", d: "2026-12-24", x: false },
  { id: 3, t: "Bozordan sabzavot olish", c: "Uy", p: "Past", d: "2026-12-20", x: true }
];

function finishLoading() {
  $("loader").classList.add("hidden");
  document.body.classList.remove("locked");
}

function showMessage(text, type) {
  const icon = type === "error" ? "fa-circle-exclamation" : "fa-circle-check";
  $("notes").insertAdjacentHTML(
    "beforeend",
    `<div class="note ${type}">
      <i class="fa-solid ${icon}"></i>
      <span>${esc(text)}</span>
      <button onclick="this.parentElement.remove()">
        <i class="fa-solid fa-xmark"></i>
      </button>
    </div>`
  );

  const note = $("notes").lastElementChild;
  setTimeout(() => note?.remove(), 3500);
}

function setFilter(btn) {
  const { k, v } = btn.dataset;
  filters[k] = v;

  document.querySelectorAll(`[data-k="${k}"]`).forEach((el) => {
    el.classList.toggle("on", el === btn);
  });

  render();
}

function render() {
  localStorage.setItem("bajar", JSON.stringify(tasks));

  const list = tasks
    .filter(
      (task) =>
        (filters.s === "all" || (filters.s === "done") === task.x) &&
        (filters.c === "all" || filters.c === task.c) &&
        (filters.p === "all" || filters.p === task.p)
    )
    .sort((a, b) => Number(a.x) - Number(b.x) || a.d.localeCompare(b.d));

  $("list").innerHTML = list.length
    ? list
        .map(
          (task) => `
            <li class="task${task.x ? " done" : ""}" tabindex="0" data-p="${esc(task.p)}">
              <button class="tick" onclick="act(${task.id})">
                <i class="fa-solid fa-check"></i>
              </button>
              <div class="info">
                <b>${esc(task.t)}</b>
                <span>${esc(task.c)} / ${task.d.split("-").reverse().join(".")}</span>
              </div>
              <em class="level">${esc(task.p)}</em>
              <button class="mini" onclick="openForm(${task.id})">
                <i class="fa-solid fa-pen"></i>
              </button>
              <button class="mini" onclick="act(${task.id}, true)">
                <i class="fa-solid fa-trash"></i>
              </button>
            </li>`
        )
        .join("")
    : '<li class="empty"><i class="fa-solid fa-clipboard-list"></i>Mos vazifa topilmadi</li>';

  const doneCount = tasks.filter((task) => task.x).length;
  $("pct").textContent = `${doneCount} / ${tasks.length} bajarildi`;
  $("bar").style.width = `${tasks.length ? (doneCount / tasks.length) * 100 : 0}%`;
}

function act(id, del) {
  const index = tasks.findIndex((task) => task.id === id);
  if (index === -1) return;

  if (del) {
    tasks.splice(index, 1);
  } else {
    tasks[index].x = !tasks[index].x;
  }

  render();
}

function openForm(id) {
  const defaults = {
    t: "",
    c: "Ish",
    p: "Orta",
    d: new Date().toISOString().slice(0, 10)
  };
  const task = tasks.find((item) => item.id === id) || defaults;

  editId = id;
  ["t", "c", "p", "d"].forEach((name) => {
    $("form").elements[name].value = task[name];
  });

  toggleMenu("drawer");
}

function submitTask(ev) {
  ev.preventDefault();

  const elements = ev.target.elements;
  let task = tasks.find((item) => item.id === editId);

  if (!task) {
    task = { id: Date.now(), x: false };
    tasks.push(task);
  }

  Object.assign(task, {
    t: elements.t.value.trim(),
    c: elements.c.value,
    p: elements.p.value,
    d: elements.d.value
  });

  showMessage(editId ? "Vazifa yangilandi" : "Vazifa qo'shildi", "success");
  toggleMenu("drawer");
  render();
}
function drawTrail() {
  const canvas = $("trail");
  const ctx = canvas.getContext("2d");
  const width = innerWidth;
  const viewHeight = innerHeight;
  const docHeight = document.documentElement.scrollHeight;
  const dpr = devicePixelRatio || 1;

  const getX = (y) => width * (0.5 + 0.38 * Math.cos((3 * Math.PI * y) / docHeight));

  if (canvas.width !== width * dpr || canvas.height !== viewHeight * dpr) {
    canvas.width = width * dpr;
    canvas.height = viewHeight * dpr;
  }

  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, width, viewHeight);

  const target = Math.min(1, scrollY / Math.max(1, docHeight - viewHeight));
  scrollSmooth += (target - scrollSmooth) * 0.07;

  const tip = 120 + scrollSmooth * (docHeight - 180);
  const yStart = Math.max(0, scrollY - 30);

  ctx.strokeStyle = "#22d3ee";
  ctx.lineWidth = 3;
  ctx.lineCap = "round";
  ctx.shadowColor = "#22d3ee";
  ctx.shadowBlur = 14;

  ctx.beginPath();
  ctx.moveTo(getX(yStart), yStart - scrollY);
  for (let y = yStart; y < tip; y += 10) {
    ctx.lineTo(getX(y), y - scrollY);
  }
  ctx.lineTo(getX(tip), tip - scrollY);
  ctx.stroke();

  const angle = Math.atan2(getX(tip + 10) - getX(tip - 10), 20) * 35;
  $("pen").style.transform = `translate(${getX(tip) - 24}px, ${tip - scrollY - 24}px) rotate(${angle}deg)`;

  $("header").classList.toggle("scrolled", scrollY > 60);
  requestAnimationFrame(drawTrail);
}

$("loader").style.setProperty("--time", `${loadTime}ms`);
document.body.classList.add("locked");
render();
drawTrail();