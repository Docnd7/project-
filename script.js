// -------- Router & progress --------
const stages = ["home", "stage1", "stage2", "stage3", "stage4", "info"];
let currentIndex = 0;

function goToStage(id) {
  stages.forEach(s => {
    const el = document.getElementById(s);
    if (el) el.style.display = s === id ? "block" : "none";
  });
  currentIndex = stages.indexOf(id);
  updateProgress();
}

function updateProgress() {
  const percent = Math.round(((currentIndex) / (stages.length - 1)) * 100);
  const bar = document.getElementById("progressBar");
  const txt = document.getElementById("progressText");
  if (bar) bar.style.setProperty("--progress", percent + "%");
  if (txt) txt.textContent = `目前進度：${percent}%`;
}

// -------- Stage 1: Charts & insights --------
let sportChart, typePie;

function initStage1Charts() {
  const ctx1 = document.getElementById("sportInjuryChart");
  const ctx2 = document.getElementById("injuryTypePie");
  if (!ctx1 || !ctx2) return;

  // 假資料（之後可換成實際統計）
  const labels = ["籃球", "足球", "跑步", "游泳"];
  const taiwanData = [42, 28, 35, 18];   // 比例示意
  const commonCauses = {
    "籃球": "落地踩空、急停急起、對抗接觸。",
    "足球": "變向衝刺、撞擊、踝膝部位扭傷。",
    "跑步": "過度使用、肌力不足、路面不平。",
    "游泳": "肩部過度重複使用、拉傷。"
  };
  const preventTips = {
    "籃球": "加強平衡與踝部穩定、適當護具。",
    "足球": "肌力與核心訓練、良好場地與鞋款。",
    "跑步": "循序漸進、交叉訓練、合適跑鞋。",
    "游泳": "肩袖肌群訓練、分配訓練量。"
  };

  sportChart = new Chart(ctx1.getContext("2d"), {
    type: "bar",
    data: {
      labels,
      datasets: [
        {
          label: "台灣常見運動項目傷害比例（示意）",
          data: taiwanData,
          backgroundColor: ["#3b82f6", "#22c55e", "#f59e0b", "#ef4444"]
        }
      ]
    },
    options: {
      responsive: true,
      plugins: {
        legend: { display: false },
        tooltip: {
          callbacks: {
            label: (ctx) => `比例：約 ${ctx.parsed.y}%`
          }
        }
      },
      onClick: (evt, elements) => {
        if (!elements.length) return;
        const i = elements[0].index;
        const sport = labels[i];
        const insight = document.getElementById("chartInsight");
        if (insight) {
          insight.innerHTML =
            `<strong>${sport}</strong>：常見原因—${commonCauses[sport]}。<br/>預防重點—${preventTips[sport]}。`;
        }
      }
    }
  });

  typePie = new Chart(ctx2.getContext("2d"), {
    type: "pie",
    data: {
      labels: ["扭傷", "拉傷", "骨折", "肌腱炎", "其他"],
      datasets: [{
        data: [40, 25, 10, 15, 10],
        backgroundColor: ["#ef4444", "#f59e0b", "#3b82f6", "#22c55e", "#a855f7"]
      }]
    },
    options: {
      responsive: true,
      plugins: { legend: { position: "bottom" } }
    }
  });
}

// -------- Stage 2: Cards & micro quiz --------
function flipCard(card) {
  card.classList.toggle("flipped");
}
function microAnswer(btn, correct) {
  const feedback = btn.parentElement.parentElement.querySelector(".micro-feedback");
  if (!feedback) return;
  feedback.textContent = correct ? "✅ 正確！" : "❌ 再想想：休息與降低腫脹是急性期重點。";
  feedback.style.color = correct ? "#22c55e" : "#ef4444";
}

// -------- Stage 3: Scenario & drag order --------
const scenarioImages = {
  ankle: "images/ankle_injury.png",
  knee: "images/knee_injury.png",
  shoulder: "images/shoulder_injury.png"
};
const correctOrder = ["Rest", "Ice", "Compression", "Elevation"];
let userOrder = [];

function loadScenario() {
  const sel = document.getElementById("scenarioSelect");
  const img = document.getElementById("scenarioImage");
  const drop = document.getElementById("dropzone");
  const feedback = document.getElementById("sequenceFeedback");
  if (sel && img && drop && feedback) {
    img.src = scenarioImages[sel.value] || scenarioImages.ankle;
    drop.innerHTML = "把正確步驟拖到這裡（依序）";
    userOrder = [];
    feedback.textContent = "";
  }
}

function allowDrop(ev) { ev.preventDefault(); }
function dragStep(ev) { ev.dataTransfer.setData("text/step", ev.target.dataset.step); }
function dropStep(ev) {
  ev.preventDefault();
  const step = ev.dataTransfer.getData("text/step");
  if (!step) return;
  userOrder.push(step);
  const zone = document.getElementById("dropzone");
  zone.innerHTML = userOrder.map((s, i) => `${i + 1}. ${s}`).join("<br/>");

  const feedback = document.getElementById("sequenceFeedback");
  const idx = userOrder.length - 1;
  if (step !== correctOrder[idx]) {
    feedback.textContent = `❌ 第 ${idx + 1} 步應為「${correctOrder[idx]}」。請重來試試！`;
    feedback.style.color = "#ef4444";
  } else {
    feedback.textContent = `✅ 第 ${idx + 1} 步正確！`;
    feedback.style.color = "#22c55e";
  }
  if (userOrder.length === correctOrder.length) {
    const allCorrect = userOrder.every((s, i) => s === correctOrder[i]);
    feedback.textContent = allCorrect
      ? "🎉 完成！你掌握了正確急性處理順序。"
      : "⚠️ 有步驟不正確，請清空後再試一次。";
  }
}

// -------- Stage 4: Quiz (10 questions) --------
const questions = [
  { text: "急性運動傷害的初步處理常用哪個原則？", options: ["PRICE", "HIIT", "RPE", "DOMS"], answer: 0 },
  { text: "冰敷單次建議時間約為？", options: ["5 分鐘", "15–20 分鐘", "60 分鐘"], answer: 1 },
  { text: "加壓時繃帶過緊可能造成皮膚變色與麻木。", options: ["正確", "錯誤"], answer: 0 },
  { text: "抬高患部的主要目的是？", options: ["增加血流", "降低腫脹", "促進肌力"], answer: 1 },
  { text: "籃球常見傷害包含哪個部位？", options: ["肩膀", "下肢踝膝", "頭頂"], answer: 1 },
  { text: "跑步過度使用可能導致哪種問題？", options: ["肌力立刻提升", "肌腱炎或拉傷", "骨骼立即變強"], answer: 1 },
  { text: "休息（Rest）在急性期的價值是？", options: ["減少疼痛腫脹", "增加出血", "提高心率"], answer: 0 },
  { text: "下列何者不是 RICE 的一環？", options: ["休息", "抬高", "加壓", "熱身"], answer: 3 },
  { text: "冰敷應避免皮膚直接接觸冰袋以防凍傷。", options: ["正確", "錯誤"], answer: 0 },
  { text: "情境操作順序正確的是？", options: ["冰敷→休息→加壓→抬高", "休息→冰敷→加壓→抬高", "休息→加壓→冰敷→抬高"], answer: 1 }
];

let qIndex = 0;
let score = 0;

function loadQuestion() {
  const qEl = document.getElementById("question");
  const optEl = document.getElementById("options");
  const fbEl = document.getElementById("feedbackQuiz");
  const scoreEl = document.getElementById("score");
  if (!qEl || !optEl || !fbEl || !scoreEl) return;

  if (qIndex >= questions.length) {
    qEl.textContent = "測驗完成！";
    optEl.innerHTML = "";
    fbEl.textContent = "";
    scoreEl.textContent = `你的分數：${score} / ${questions.length}`;
    return;
  }

  const q = questions[qIndex];
  qEl.textContent = `第 ${qIndex + 1} 題：${q.text}`;
  optEl.innerHTML = "";
  q.options.forEach((opt, i) => {
    const btn = document.createElement("button");
    btn.textContent = opt;
    btn.onclick = () => checkAnswer(i);
    optEl.appendChild(btn);
  });
}

function checkAnswer(selected) {
  const fbEl = document.getElementById("feedbackQuiz");
  const q = questions[qIndex];
  const correct = selected === q.answer;
  fbEl.textContent = correct ? "✅ 正確！" : "❌ 錯誤！";
  fbEl.style.color = correct ? "#22c55e" : "#ef4444";
  if (correct) score++;
  qIndex++;
  setTimeout(loadQuestion, 600);
}

function restartQuiz() {
  qIndex = 0; score = 0;
  loadQuestion();
}

// -------- Init --------
window.addEventListener("DOMContentLoaded", () => {
  goToStage("home");
  initStage1Charts();
  loadScenario();
  loadQuestion();
});