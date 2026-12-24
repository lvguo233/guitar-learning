const $ = (s) => document.querySelector(s);
const main = $("main"),
  key = "sixStrings.v1";
const chapters = ["认识吉他", "读懂六线谱", "开放和弦"];
const chords = {
  Em: ["022000", "023000"],
  Am: ["x02210", "002310"],
  C: ["x32010", "032010"],
  G: ["320003", "210003"],
  D: ["xx0232", "000132"],
};
const steps = [
  ["认识吉他结构", "琴弦与标准调弦", "持琴与拨弦", "按弦与杂音自查"],
  ["读谱与指板", "弦与品小测"],
  Object.keys(chords),
];
const tasks = steps.flat();
let saved = {},
  local = true;
try {
  const data = JSON.parse(localStorage.getItem(key) ?? "{}");
  const valid = data && typeof data === "object" && !Array.isArray(data) &&
    Object.entries(data).every(([name, value]) => {
      if (name === "index") return Number.isInteger(value) && value >= 0 && value < tasks.length;
      if (tasks.includes(name)) return typeof value === "boolean";
      return steps[2].some((chord) => name === chord + "评分") && [0, 1, 2].includes(value);
    });
  if (valid) saved = data;
  else local = false;
} catch {
  local = false;
}
let index = saved.index ?? 0,
  interval;
const range = (n) => Array.from({ length: n }, (_, i) => i);
const repeat = (n, fn) => range(n).map(fn).join("");
const button = (name, action, attrs = "") =>
  `<button onclick="${action}" ${attrs}>${name}</button>`;
const line = (x, y, a, b, w = 1, c = "#705441") =>
  `<line x1="${x}" y1="${y}" x2="${a}" y2="${b}" stroke="${c}" stroke-width="${w}"/>`;
const dot = (x, y, r, c = "#176558") =>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;
const label = (x, y, t, size = 16, c = "#343e36") =>
  `<text x="${x}" y="${y}" text-anchor="middle" font-size="${size}" fill="${c}" font-weight="600">${t}</text>`;
const svg = (w, h, title, body, max = w) =>
  `<svg role="img" aria-label="${title}" viewBox="0 0 ${w} ${h}" style="max-width:${max}px">${body}</svg>`;
function save() {
  saved.index = index;
  try {
    if (local) localStorage.setItem(key, JSON.stringify(saved));
  } catch {
    local = false;
  }
  $("#progress").innerHTML =
    `<progress aria-label="学习进度" max="11" value="${tasks.filter((t) => saved[t]).length}"></progress>${tasks.filter((t) => saved[t]).length} / 11 · ${local ? "已存本机" : "进度不保存"}`;
}
const goals = [
  "不看图，依次指出琴身、琴颈、琴弦和品格。",
  "从粗到细指出六根弦并说出弦名，再对照图核对，六根全对。",
  "坐稳并放松双肩，右手连续三次碰到指定弦，不碰邻弦。",
  "同一品按下再松开三次，每次都靠近品丝且不压在品丝上。",
  "先说出四个标记的弦号和品数，再逐个点选核对，指出同列的两个标记。",
  "独立答对一题。若答错，重试后再换一道题自测。",
];
const review = `<aside class="tip" tabindex="-1" aria-labelledby="review-title">
  <h2 id="review-title">全部完成 · 5 分钟复练</h2>
  <label><input type="checkbox">1 分钟　从粗到细指认六根弦，核对弦名。</label>
  <label><input type="checkbox">1 分钟　回想空弦和同列标记的含义，各说一次。</label>
  <label><input type="checkbox">3 分钟　任选一个和弦，每分钟分别练摆指、逐弦检查、松开再按。</label>
</aside>`;
function finish() {
  if ($("aside")) return $("aside").focus();
  saved[tasks[index]] = true;
  if (tasks.every((name) => saved[name])) {
    go(index, false);
    $("aside").focus();
  } else {
    go(index === 10 ? tasks.findIndex((name) => !saved[name]) : index + 1);
  }
}
function go(i, focus = true) {
  clearInterval(interval);
  document.body.className = "";
  history.replaceState(null, "", "#lesson");
  index = i;
  save();
  const chapter = i < 4 ? 0 : i < 6 ? 1 : 2,
    start = [0, 4, 6][chapter],
    title = tasks[i];
  $("nav").innerHTML =
    "<h3>学习路径</h3>" +
    chapters
      .map((t, j) => {
        const a = [0, 4, 6][j];
        return (
          button(
            `<span>0${j + 1}</span>${t}`,
            `go(${a})`,
            `class="chapter" ${chapter === j ? 'aria-current="true"' : ""}`,
          ) +
          (chapter === j
            ? steps[j]
                .map((s, k) =>
                  button(
                    s + (saved[s] ? " ✓" : ""),
                    `go(${a + k})`,
                    `class="step" ${i === a + k ? 'aria-current="step"' : ""}`,
                  ),
                )
                .join("")
            : "")
        );
      })
      .join("");
  const intros = [
    "找到吉他上的四个部位，试着在自己的琴上指一指。",
    "从最粗的 6 弦开始，依次找到最细的 1 弦。",
    "以右手拨弦为例，先让身体和双手放松。",
    "用很小的力气，试着让一根弦发出清晰的声音。",
    "六条横线代表六根弦。最上面是 1 弦，最下面是 6 弦。",
    "看图找出数字所在的弦和品。先数线，再读数字。",
  ];
  main.innerHTML = `<small>第 0${chapter + 1} 课　 /　步骤 ${i - start + 1} / ${steps[chapter].length}　${saved[title] ? "✓ 已完成" : ""}</small>
 <h1>${title}${chapter === 2 ? " 和弦" : ""}</h1>
 <p>${intros[i] || "只练这一个手型。手指按下，再完全松开，慢慢重复。"}</p>
 <p><b>过关自查</b>　${goals[i] || `对照 ${title} 图，连续三次独立摆好手型，每次检查指位、空弦和跳过的弦。`}</p>
 ${tasks.every((name) => saved[name]) ? review : ""}
 <select class="jump" aria-label="选择练习步骤" onchange="go(+this.value)">${tasks.map((t, n) => `<option value="${n}" ${i === n ? "selected" : ""}>${n + 1}. ${t} ${saved[t] ? "✓" : ""}</option>`).join("")}</select>
 <section></section><footer>${button("← 上一步", "go(index-1)", i ? "" : "disabled")}${button(tasks.every((name) => saved[name]) ? "查看复练清单" : i < 10 ? "完成并继续 →" : "完成本步", "finish()", 'class="primary"')}</footer>`;
  ([structure, tuning, hold, press, tab, quiz][i] || chord)();
  if (focus) {
    main.focus({ preventScroll: true });
    scrollTo(0, 0);
  }
}
function structure() {
  const parts = ["琴身", "琴颈", "琴弦", "品格"];
  $("section").innerHTML =
    '<div class="art"></div><div class="row">' +
    parts.map((t, i) => button(t, `showPart(${i})`)).join("") +
    '</div><div class="tip" aria-live="polite"></div>';
  showPart(0);
}
function showPart(n) {
  const body =
    "M305 108C281 65 245 57 201 76C158 94 151 47 91 56C-4 70 -4 230 91 244C151 253 158 206 201 224C245 243 281 235 305 192Q321 150 305 108Z";
  $(".art").innerHTML = svg(
    760,
    300,
    "木吉他正面，左侧琴身，右侧琴颈与琴头",
    `
 <defs><linearGradient id="wood" x2="0" y2="1"><stop stop-color="#eda347"/><stop offset=".48" stop-color="#ffd487"/><stop offset="1" stop-color="#da7b31"/></linearGradient><clipPath id="outline"><path d="${body}"/></clipPath></defs>
 <g style="filter:drop-shadow(0 7px 5px #74411b33)">
 <path d="${body}" fill="url(#wood)" stroke="#71371c" stroke-width="7"/>
 <path d="${body}" fill="none" stroke="#ffdfa0" stroke-width="3"/>
 <g clip-path="url(#outline)" opacity=".15">${repeat(65, (i) => line(12, 54 + i * 3, 315, 55 + i * 3, (i % 4) * 0.6, "#a35c1f"))}</g>
 <path d="M170 186Q206 197 232 172Q255 217 210 209Q178 203 170 186" fill="#783621"/>
 ${[40, 38, 36, 33, 31].map((r, i) => dot(194, 150, r, ["#75381f", "#ffdc98", "#8e4929", "#f9cb7b", "#351e18"][i])).join("")}
 <rect x="83" y="111" width="25" height="78" rx="5" fill="#552d20"/>
 ${line(101, 129, 101, 171, 4, "ivory")}
 ${repeat(3, (i) => [111, 189].map((y) => `<rect x="${642 + i * 33}" y="${y - 6}" width="15" height="12" rx="4" fill="#a79676"/>${line(649 + i * 33, y, 649 + i * 33, 150, 5)}`).join(""))}
 <path d="M615 134L647 119L737 124V176L647 181L615 166Z" fill="#9a5029" stroke="#66361c" stroke-width="4"/>
 <path d="M232 124L618 132V168L232 176Z" fill="#4e3024"/>
 ${repeat(14, (i) => {
   let x = 251 + i * 17 + i * i * 0.78;
   return (
     line(x, 125 + i * 0.5, x, 175 - i * 0.5, 2, "#d1bca3") +
     ([3, 5, 7, 9, 11].includes(i) ? dot(x - 14, 150, 3, "ivory") : "")
   );
 })}
 ${line(617, 131, 617, 169, 6, "ivory")}
 ${repeat(6, (i) => {
   let x = 649 + Math.min(i, 5 - i) * 33,
     y = i < 3 ? 132 : 168;
   return (
     dot(x, y, 5, "#efdaaf") +
     line(92, 133 + i * 6.8, 617, 138 + i * 4.8, 1 + i * 0.19, "#f4dfb9") +
     line(617, 138 + i * 4.8, x, y, 1.5, "#eedab7") +
     dot(92, 133 + i * 6.8, 2.5, "ivory")
   );
 })}</g>
 ${[
   [119, 89, 34, "琴身"],
   [506, 133, 66, "琴颈"],
   [275, 156, 275, "琴弦"],
   [420, 161, 250, "品格"],
 ]
   .map(([x, y, a, t], i) => {
     const c = i === n ? "#176558" : "#69452c";
     return (
       line(x, y, x, a < 100 ? a + 9 : a - 24, 2, c) +
       dot(x, y, 8, "white") +
       dot(x, y, 5, c) +
       label(x, a, t, 19, c)
     );
   })
   .join("")}`,
    1000,
  );
  document
    .querySelectorAll(".row button")
    .forEach((b, i) => b.setAttribute("aria-pressed", i === n));
  $(".tip").innerHTML =
    "<b>动手试试　</b>" +
    [
      "用手掌轻贴琴身，找到中央圆形的音孔。拨动一根弦，感受琴身的振动。",
      "沿细长的琴颈滑动手掌。正面深色的指板是按弦的地方。",
      "在音孔上方摸到六根弦。持琴时，靠近脸的是最粗的 6 弦。",
      "摸一摸指板上的金属品丝。品丝之间就是品格，从琴头的白色弦枕往琴身数，第一格是第 1 品。",
    ][n];
}
const notes = "EADGBE";
function checks(items) {
  return items
    .map((t) => `<label><input type="checkbox"> ${t}</label>`)
    .join("");
}
function tuning() {
  $("section").innerHTML =
    svg(
      330,
      202,
      "标准调弦，从粗到细 E A D G B E",
      repeat(
        6,
        (i) =>
          label(24, 24 + i * 32, 6 - i + " 弦") +
          line(55, 18 + i * 32, 272, 18 + i * 32, 6 - i) +
          label(300, 24 + i * 32, notes[i], 19),
      ),
      500,
    ) +
    "<p>两个 E 高低不同，6 弦是低音 E，1 弦是高音 E。这里按持琴时从上到下排列。</p>" +
    checks([
      "用调音器逐根核对空弦音，轻拨一根，其余弦止音。",
      "偏低就小幅拉紧，偏高就放松。确认调的是对应弦钮，过紧时停手检查。",
    ]);
}
function hold() {
  $("section").innerHTML =
    "<h2>坐稳，再放手</h2>" +
    checks([
      "双脚踩实，琴身凹处放在右腿上，背面贴近身体，琴头略抬。",
      "右前臂轻搭琴身，左手松开也能保持平衡。",
      "左拇指轻贴琴颈背面，手腕自然，指尖弯起。",
    ]) +
    "<h2>单独拨一根弦</h2>" +
    checks([
      "左手先不按弦。右手拇指在音孔附近轻靠 6 弦。",
      "向地面方向轻拨，停在 5 弦上。让声音消失后再重复三次。",
    ]);
}
function board(s, f) {
  const x = f ? 56 + f * 60 - 13 : 41,
    y = 24 + (s - 1) * 29;
  return svg(
    320,
    212,
    `${s} 弦${f ? f + " 品" : "空弦"}`,
    `<rect x="56" y="15" width="240" height="164" fill="#f5e4c9"/>` +
      repeat(
        5,
        (i) =>
          line(56 + i * 60, 15, 56 + i * 60, 179, i ? 2 : 6) +
          label(i ? 26 + i * 60 : 41, 201, i || "空", 13),
      ) +
      repeat(
        6,
        (i) =>
          label(14, 29 + i * 29, i + 1, 14) +
          line(35, 24 + i * 29, 296, 24 + i * 29, 1 + i * 0.5),
      ) +
      dot(x, y, 12) +
      label(x, y + 5, f, 14, "white"),
    480,
  );
}
function press() {
  $("section").innerHTML =
    board(2, 1) +
    "<p>弦枕在左。左手食指用指尖按住 2 弦第 1 品，靠近右边的金属品丝，留一点缝。轻拨后慢慢减力，找到刚能清晰发声的力度。</p><h2>杂音自查</h2>" +
    checks([
      "嗡嗡响？向品丝靠近一点，再稍加压力。",
      "声音发闷？检查有没有直接压在品丝上。",
      "邻弦不响？立起指尖，逐根拨邻弦确认。",
      "手腕紧张？松手休息，调整琴颈角度。疼痛时停止练习。",
    ]);
}
const marks = [
  [1, 0],
  [3, 2],
  [2, 1],
  [4, 2],
];
function staff(points) {
  return svg(
    320,
    210,
    "六线谱，1 弦在上，6 弦在下",
    repeat(
      6,
      (i) =>
        label(15, 30 + 32 * i, i + 1, 15) +
        line(34, 25 + 32 * i, 306, 25 + 32 * i, 1.5),
    ) + points,
    540,
  );
}
function tab() {
  $("section").innerHTML =
    '<p>从左往右读。0 表示空弦，其他数字表示品数。同一竖列的标记要同时弹。点选任一数字，在下方找位置。</p><div class="tab">' +
    staff("") +
    marks
      .map(([s, f], i) =>
        button(
          "<span>" + f + "</span>",
          `pick(${i})`,
          `aria-label="${s} 弦 ${f} 品" style="left:${[25, 52, 80, 80][i]}%;top:${(25 + 32 * (s - 1)) / 2.1}%"`,
        ),
      )
      .join("") +
    '</div><div class="tip" aria-live="polite"></div><div id="board"></div>';
  pick(0);
}
function pick(i) {
  const [s, f] = marks[i];
  document
    .querySelectorAll(".tab button")
    .forEach((b, j) => b.setAttribute("aria-pressed", i === j));
  $(".tip").textContent =
    s +
    " 弦 · " +
    (f ? "第 " + f + " 品，靠近右侧品丝按下。" : "空弦，左手不用按。") +
    (i >= 2 ? "同列的 2 弦与 4 弦一起拨。" : "");
  $("#board").innerHTML = board(s, f);
}
const mistakes = new Set();
let attempts = 0, correct = 0;
function quiz(reviewing = false) {
  const point = reviewing ? mistakes.values().next().value : Math.floor(Math.random() * 30);
  const s = Math.floor(point / 5) + 1,
    f = point % 5,
    y = 25 + 32 * (s - 1);
  const select = (id, opts) =>
    `<select aria-label="${id}">${opts.map((t) => "<option>" + t + "</option>").join("")}</select>`;
  $("section").innerHTML =
    '<b id="stats"></b>' +
    (reviewing ? "<h2>错题复练</h2>" : "") +
    staff(dot(172, y, 14) + label(172, y + 6, f, 17, "white")) +
    '<div class="row">' +
    select(
      "弦",
      range(6).map((i) => i + 1 + " 弦"),
    ) +
    select("品", ["空弦", "1 品", "2 品", "3 品", "4 品"]) +
    button("检查答案", "", 'class="primary"') +
    '</div><div role="status"></div><div id="practice"></div>';
  const [a, b] = document.querySelectorAll("section select"),
    btn = $("section button"),
    result = $("[role=status]");
  function stats() {
    $("#stats").textContent = `本次答对 ${correct} / ${attempts} 次 · 待复练 ${mistakes.size} 题`;
    $("#practice").innerHTML = reviewing
      ? button("返回随机题", "quiz()")
      : mistakes.size ? button("重练错题", "quiz(true)") : "";
  }
  stats();
  btn.onclick = () => {
    const ok = a.selectedIndex === s - 1 && b.selectedIndex === f;
    attempts++;
    if (ok) {
      correct++;
      if (reviewing) mistakes.delete(point);
    } else mistakes.add(point);
    stats();
    a.disabled = b.disabled = btn.disabled = true;
    result.innerHTML =
      `<p>${ok ? "答对了！" : "再看一眼。"}从上数第 ${s} 条线是 ${s} 弦，数字 ${f} 表示${f ? f + " 品" : "空弦"}。</p>` +
      (ok ? reviewing && mistakes.size
        ? button("下一道错题", "quiz(true)")
        : button(reviewing ? "错题已清空，继续随机练习" : "下一题", "quiz()")
        : button("重试", "retry()"));
    result.querySelector("button").focus();
  };
  a.focus({ preventScroll: true });
}
function retry() {
  $("[role=status]").textContent = "";
  document.querySelectorAll("section select, section .primary").forEach(el => el.disabled = false);
  $("section select").focus();
}
function diagram(name) {
  const [frets, fingers] = chords[name];
  return svg(
    300,
    244,
    name + "，6 到 1 弦 " + frets,
    repeat(
      5,
      (i) =>
        line(40, 42 + i * 44, 260, 42 + i * 44, i ? 1 : 6) +
        (i ? label(15, 26 + i * 44, i, 13) : ""),
    ) +
      repeat(6, (i) => {
        const x = 40 + i * 44,
          f = frets[i],
          y = 20 + 44 * f;
        return (
          line(x, 42, x, 218, 3 - 0.4 * i) +
          label(x, 239, 6 - i + "弦", 13) +
          (f === "x" || f === "0"
            ? label(x, 29, f === "x" ? "×" : "○", 23)
            : dot(x, y, 17) + label(x, y + 6, fingers[i], 17, "white"))
        );
      }),
    360,
  );
}
function chord() {
  const name = tasks[index], [frets, fingers] = chords[name];
  $("section").innerHTML =
    diagram(name) +
    '<div class="tip">○ 空弦　× 禁弹　圆点内是指号<br>1 食指　2 中指　3 无名指　4 小指</div><h2>逐弦检查</h2><p>从粗到细，确认每根可弹弦都清晰，再打勾。</p>' +
    checks(
      Array.from(
        frets,
        (f, i) =>
          `${6 - i} 弦 · ${f === "x" ? "跳过，不拨" : f === "0" ? "空弦，检查有无误碰" : f + " 品，用" + ["", "食指", "中指", "无名指", "小指"][fingers[i]]}`,
      ),
    ) +
    '<h2>独立按放练习</h2><div id="timer"></div><h2>本次自评</h2><div class="row">' +
    ["需要再练", "基本清晰", "轻松完成"]
      .map((t, i) => button(t, `rate(${i})`))
      .join("") +
    "</div>";
  timer(0);
  rate(saved[name + "评分"]);
}
function rate(i) {
  if (i !== undefined) {
    saved[tasks[index] + "评分"] = i;
    save();
  }
  document
    .querySelectorAll("section>.row button")
    .forEach((b, j) => b.setAttribute("aria-pressed", i === j));
}
function timer(n) {
  clearInterval(interval);
  const stages = [
    "照图逐指按好，放松肩膀",
    "逐弦慢拨，修正闷音",
    "全部松开，再按回同一手型，反复练习",
  ];
  const box = $("#timer");
  const restoreFocus = box.contains(document.activeElement);
  if (n === 3) {
    box.innerHTML =
      "练习结束，请在下方自评。 " + button("再练一次", "timer(0)");
    if (restoreFocus) box.querySelector("button").focus();
    return;
  }
  box.innerHTML = `<div class="tip" id="phase">${n + 1} / 3　${stages[n]}</div><div class="row"><b>30 秒</b>${button("开始", "", 'aria-describedby="phase"')}${button("重置", `timer(${n})`)}${button(n === 2 ? "结束" : "下一步", `timer(${n + 1})`)}</div>`;
  let remaining = 30000,
    end,
    running = false;
  const btn = box.querySelector("button");
  if (restoreFocus) btn.focus();
  btn.onclick = () => {
    if (running) {
      remaining = Math.max(0, end - Date.now());
      clearInterval(interval);
      running = false;
      btn.textContent = "继续";
      return;
    }
    end = Date.now() + remaining;
    running = true;
    btn.textContent = "暂停";
    interval = setInterval(() => {
      const left = Math.ceil((end - Date.now()) / 1000);
      if (left <= 0) {
        timer(n + 1);
        return;
      }
      box.querySelector("b").textContent = left + " 秒";
    }, 150);
  };
}

function showPage(content, hash) {
  clearInterval(interval);
  document.body.className = "wide";
  history.replaceState(null, "", hash);
  main.innerHTML = content;
  main.focus({ preventScroll: true });
  scrollTo(0, 0);
}

function home() {
  const descriptions = ["认部位、辨琴弦，练习持琴与按弦。", "从线和数字找到弦与品，再做小测。", "对照指法图，逐一练习五种手型。"];
  const done = tasks.filter(t => saved[t]).length;
  showPage(`
    <section class="welcome">
      <small>六弦入门　 /　零基础自学</small>
      <h1>${done === tasks.length ? "今天，再练五分钟" : tasks[index]}</h1>
      <p>第 ${index + 1} 步 · ${goals[index] || "看清指位，慢慢按下再松开。"}</p>
      ${button(done === tasks.length ? "查看复练清单" : done || index ? "继续学习 →" : "开始学习 →", "go(index)", 'class="primary"')}
    </section>
    <h2>学习路径</h2>
    <div class="cards">${chapters.map((title, j) => {
      const count = steps[j].filter(t => saved[t]).length;
      const next = steps[j].find(t => !saved[t]) || steps[j][0];
      return button(`<small>第 0${j + 1} 课　 ·　${count} / ${steps[j].length}</small>
        <span>${title} →</span>${descriptions[j]}`, `go(${tasks.indexOf(next)})`);
    }).join("")}</div>
    <h2>公版曲库</h2>
    <div class="cards library">${button("<span>小星星 · 莫扎特主题 →</span>入门进阶　·　单音六线谱　·　从第一句开始", "library()")}</div>
    <h2>自由练习</h2>
    <div class="cards pair">
      ${button("<span>双和弦换指 →</span>选两个手型，看哪些手指可以留在原位。", "exchange()")}
      ${button(`<span>弦与品小测 →</span>本次答对 ${correct} / ${attempts} 次 · 待复练 ${mistakes.size} 题`, "go(5)")}
    </div>`, "#home");
}

let pair = ["Am", "C"], swaps = 0;
function position(name, finger) {
  const [frets, fingers] = chords[name];
  const i = fingers.indexOf(finger);
  return i < 0 ? "" : `${6 - i} 弦 ${frets[i]} 品`;
}
function exchange() {
  showPage(`
    ${button("← 首页", "home()")}
    <h1>双和弦换指</h1>
    <p>左右手放松，先摆好手型一，再慢慢换到手型二。每换一次，自己记一次。换组选项会清零。</p>
    <div class="cards pair">${pair.map((name, i) => `
      <section><label>手型${i ? "二" : "一"}　
        <select onchange="changeShape(${i}, this.value)">${steps[2].map(t =>
          `<option ${t === name ? "selected" : ""} ${t === pair[1-i] ? "disabled" : ""}>${t}</option>`).join("")}</select>
      </label><div class="shape"></div></section>`).join("")}</div>
    <p>○ 空弦　× 跳过　1 食指　2 中指　3 无名指</p>
    <section><div id="moves" aria-live="polite"></div>
      <div class="row">${button("换好一次 +1", "countSwap(swaps+1)", 'class="primary"')}${button("清零", "countSwap(0)")}</div>
      <output></output>
    </section>`, "#exchange");
  updateShapes();
}
function changeShape(i, name) {
  pair[i] = name;
  swaps = 0;
  updateShapes();
}
function updateShapes() {
  document.querySelectorAll(".shape").forEach((el, i) => {
    el.innerHTML = diagram(pair[i]);
    for (const opt of el.parentNode.querySelectorAll("option"))
      opt.disabled = opt.value === pair[1-i];
  });
  const fixed = [], moving = [];
  ["食指", "中指", "无名指"].forEach((finger, i) => {
    const [a, b] = pair.map(name => position(name, String(i+1)));
    if (a && a === b) fixed.push(finger + "留在 " + a);
    else if (a || b) moving.push(finger + "　" + (a || "松开") + " → " + (b || "松开"));
  });
  $("#moves").innerHTML = `<b>${pair.join(" → ")} · ${fixed.length ? fixed.join("，") : "没有可原位保留的手指"}</b>
    <div>${moving.join("<br>")}</div>`;
  countSwap(swaps);
}
function countSwap(n) {
  swaps = n;
  $("output").textContent = `已换 ${n} 次 · 下次从 ${pair[n%2]} 换到 ${pair[1-n%2]}`;
}

// K.265, TEMA, right hand. Durations in sixteenths, 0 marks a grace note.
const theme = [
  "CC", "GG", "AA", "GG", "FF", "EE", "D4 D3 E1", "C8",
  "GG", "FF", "EE", "DD", "GG", "FF", "E4 F0 E0 D0 E3 F1", "ED",
  "CC", "GG", "AA", "GG", "FF", "EE", "D4 E0 D0 C0 D3 E1", "C8",
].map(bar => bar.includes(" ") ? bar.split(" ") :
  bar.length === 2 && /[0-9]/.test(bar) ? [bar] : [...bar].map(n => n + "4"));
const pitchMap = {
  C: [3, 0, "G3"], D: [3, 2, "A3"], E: [2, 0, "B3"],
  F: [2, 1, "C4"], G: [2, 3, "D4"], A: [1, 0, "E4"],
};
const lengths = {0: "装饰音", 1: "十六分音符", 3: "附点八分音符", 4: "四分音符", 8: "二分音符"};
function library() {
  showPage(`
    ${button("← 首页", "home()")}
    <small>公版曲库　 /　入门进阶</small>
    <h1>小星星</h1>
    <p>莫扎特 · 主题单音版　｜　2/4 拍　｜　1–3 弦，空弦至 3 品</p>
    <section>
      <label>分句练习　
        <select id="phrase" onchange="renderPhrase(+this.value)">
          <option value="0">第一句 · 1–8 小节</option>
          <option value="1">第二句 · 9–16 小节</option>
          <option value="2">第三句 · 17–24 小节</option>
        </select>
      </label>
      <p id="hint"></p>
      <div class="reader"><div id="note" aria-live="polite"></div>
      <div class="row">${button("上一音", "stepNote(-1)")}${button("下一音", "stepNote(1)", 'class="primary"')}</div>
      </div>
      <div id="bars"></div>
      <p>从上往下是 1 至 6 弦，圆内数字是品数。每小节两拍，格宽只为方便点选。下方数字表示拍数，饰表示原谱小音符，不另加拍。</p>
    </section>
    <h2>原谱与读法</h2>
    <p>先将第一句练两遍，再把第二、三句连起来练两遍。第 8、24 小节各保持两拍。第 15、23 小节的小音符连到后面的附点音。</p>
    <p>W. A. Mozart《Ah, vous dirai-je maman》十二变奏曲 K.265，莱比锡 Breitkopf &amp; Härtel，1878 年，第 36 页 TEMA 第 1–24 小节。仅取右手主题，整体下移 17 个半音至 G 大调，标准调弦，未收录变奏。</p>
    <a href="https://imslp.org/wiki/12_Variations_on_%27Ah%2C_vous_dirai-je_maman%27%2C_K.265/300e_%28Mozart%2C_Wolfgang_Amadeus%29">IMSLP #24784 版本目录</a>　<a href="https://commons.wikimedia.org/wiki/File:Mozart_K_265.jpg">主题扫描图</a>`, "#theme");
  renderPhrase(0);
}
let selectedNote = 0;
function renderPhrase(part) {
  $("#hint").textContent = [
    "先找 3 弦空弦，再找到 2 弦 3 品。点数字看位置，先练前两小节。",
    "注意第 15 小节的三个装饰音。第 16 小节有两个不同的音。",
    "开头和第一句相同。留意第 23 小节的装饰音，最后一个音保持两拍。",
  ][part];
  let n = 0;
  $("#bars").innerHTML = repeat(8, i => {
    const bar = part * 8 + i;
    return `<div class="measure"><small>第 ${bar + 1} 小节</small>
      <div class="strings">${theme[bar].map(([name, duration]) => {
        const [s, f] = pitchMap[name];
        return button(`<span style="top:${(s-1)*18}px">${f}</span><small>${duration === "0" ? "饰" : duration / 4}</small>`,
          `pickNote(${n++})`, `data-bar="${bar}" data-tone="${name}" data-duration="${duration}" aria-label="第 ${bar+1} 小节，${s} 弦 ${f} 品，${lengths[duration]}"`);
      }).join("")}</div></div>`;
  });
  pickNote(0);
}
function pickNote(n) {
  selectedNote = n;
  const notes = document.querySelectorAll(".strings button");
  notes.forEach((el, i) => el.setAttribute("aria-pressed", i === n));
  const {bar, tone, duration} = notes[n].dataset;
  const [s, f, pitch] = pitchMap[tone];
  $("#note").textContent = `第 ${+bar+1} 小节 · ${s} 弦 ${f ? f+" 品" : "空弦"} · ${pitch} · ${lengths[duration]}`;
  const [prev, next] = document.querySelectorAll(".reader button");
  const active = document.activeElement;
  prev.disabled = !n;
  next.disabled = n === notes.length - 1 && $("#phrase").value === "2";
  next.textContent = next.disabled ? "已到句末" : n === notes.length - 1 ? "下一句" : "下一音";
  if (active === prev && prev.disabled) next.focus();
  if (active === next && next.disabled) prev.focus();
}
function stepNote(delta) {
  if (selectedNote + delta === document.querySelectorAll(".strings button").length) {
    const select = $("#phrase");
    select.selectedIndex++;
    renderPhrase(select.selectedIndex);
  } else pickNote(selectedNote + delta);
  const target = $('.strings [aria-pressed="true"]');
  const bounds = target.getBoundingClientRect();
  if (bounds.top < $(".reader").getBoundingClientRect().bottom || bounds.bottom > innerHeight)
    target.scrollIntoView({block: "center"});
}

if (location.hash === "#lesson") go(index, false);
else {
  save();
  if (location.hash === "#theme") library();
  else if (location.hash === "#exchange") exchange();
  else home();
}
