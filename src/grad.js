// 기존 72개 레슨과 준비반의 일차별 진도는 독립적이다.
const gradDays = GRAD.flatMap(w => w.days);
const gradKey = "aiduo-grad-v1";
const gradState = {};
let gradLast = 0;

function gradSnapshot() {
  return { records: gradState, last: gradLast };
}
function saveGrad() {
  try { localStorage.setItem(gradKey, JSON.stringify(gradSnapshot())); }
  catch { return false; }
  return true;
}
function mergeGrad(data, loading = false) {
  if (!data?.records) return;
  for (let n = 1; n <= gradDays.length; n++) {
    const r = data.records[n];
    if (!r || typeof r !== "object") continue;
    const old = gradState[n];
    if (old?.done || (old && !r.done && (old.solved || !r.solved))) continue;
    gradState[n] = {
      done: r.done === true && r.solved === true, solved: r.solved === true, hint: r.hint === true,
      wrong: r.wrong === true, first: r.first === true,
      checks: Number.isInteger(r.checks) ? r.checks & 7 : 0
    };
  }
  if (!gradLast && Number.isInteger(data.last) && gradState[data.last]) gradLast = data.last;
  if (!loading) saveGrad();
}
try { mergeGrad(JSON.parse(localStorage.getItem(gradKey)), true); } catch { }

function gradSummary() {
  const open = gradDays.map((_, i) => i + 1).filter(n => !gradState[n]?.done);
  const next = open.includes(gradLast) ? gradLast : open[0];
  return { next, count: gradDays.length - open.length };
}
function gradBanner() {
  const { count, next } = gradSummary();
  return h("section", { class: "grad-banner" },
    h("div", { class: "grad-row" }, h("b", {}, "대학원 준비반"), h("span", {}, count + " / 120일")),
    h("progress", { max: 120, value: count, "aria-label": "대학원 준비반 완료 일수" }),
    h("p", {}, next ? next + "일차 · " + gradDays[next-1][0] : "120일 완주! 주간 미션을 다시 살펴보세요."),
    h("div", { class: "grad-actions" },
      next && h("a", { class: "btn pri", href: "#grad-" + next }, count || gradLast ? "이어서 공부하기" : "첫 수업 시작"),
      h("a", { class: "btn", href: "#grad" }, "24주 계획")));
}
const gradScore = r => [1,2,4].filter(bit => r?.checks & bit).length;
function gradMap() {
  const { next } = gradSummary();
  lessonEl.append(h("h1", {}, "대학원 준비반"), gradBanner(),
    h("p", {}, "주 5회, 한 번에 약 30분을 권해요. 사흘 동안 배운 내용을 넷째 날 연결하고 다섯째 날 스스로 풀어 봅니다. 쉬었다가 돌아와도 진도는 그대로예요."),
    h("p", {}, "기존 챕터와 별도로 기록합니다. 다른 기기에서는 설정의 진도 코드로 옮길 수 있어요."));
  const stages = {1:"수와 기호",5:"선형대수",8:"미분과 최적화",11:"확률과 통계",14:"머신러닝",17:"딥러닝",20:"논문 읽기",22:"Transformer",24:"연구 발표"};
  for (const week of GRAD) {
    const start = (week.week-1)*5+1;
    if (stages[week.week]) lessonEl.append(h("h2", {}, stages[week.week]));
    const done = week.days.filter((_, i) => gradState[start+i]?.done).length;
    const section = h("details", { class: "grad-week" },
      h("summary", {}, week.week + "주 · " + week.title + " (" + done + "/5)"));
    section.open = next >= start && next < start+5;
    week.days.forEach(([title], i) => {
      const n = start+i, r = gradState[n];
      const label = r?.done ? (i===4 ? "점검 " + gradScore(r) + "/3" : r.first ? "첫 시도 정답" : r.wrong ? "재도전 완료" : "힌트 사용") : next === n ? "이어서" : "";
      section.append(h("a", { href: "#grad-" + n, class: "grad-row" },
        h("span", {}, n + "일 · " + title), h("small", {}, label)));
    });
    lessonEl.append(section);
  }
}
function gradRecall(n) {
  const box = h("section", { class:"grad-box" }, h("b", {}, "떠올리기 · 5분"));
  if (n > 5 && n%5 === 1 && gradState[n-1]?.done && gradScore(gradState[n-1]) < 2) {
    const week = GRAD[(n-1)/5-1];
    box.append(h("p", {}, "지난 미션이 어려웠다면 이 문제부터 풀어 보세요."), h("p", {}, week.retry[0]),
      h("details", {}, h("summary", {}, "보충 풀이"), h("p", {}, week.retry[1])),
      h("a", {href:"#grad-"+(n-2)}, "지난주 연결 연습 다시 보기"));
  } else {
    for (const gap of [1,7]) {
      if (!gradState[n-gap]?.done) continue;
      const d = gradDays[n-gap-1];
      box.append(h("p", {}, (n-gap) + "일차 · " + d[3]),
        h("details", {}, h("summary", {}, "단서와 보기"), h("p", {}, d[2]),
          h("ul", {}, ...shuffle([...d[4]]).map(x => h("li", {}, x)))),
        h("details", {}, h("summary", {}, "생각한 뒤 확인하기"), h("p", {}, d[4][0]+" · "+d[6])));
    }
    if (box.childElementCount === 1) box.append(h("p", {}, "오늘 제목을 보고 떠오르는 예를 하나 적어 보세요. 낯설다면 궁금한 점 하나로 시작하세요."));
  }
  return box;
}
function renderGrad(n) {
  lessonEl.replaceChildren(); tocEl.replaceChildren();
  if (!n) return gradMap();
  const week = GRAD[Math.floor((n-1)/5)];
  const [title, intro, example, question, choices, hint, why, task, model] = gradDays[n-1];
  const r = gradState[n] ||= { checks: 0 };
  if (!r.done) gradLast = n;
  const warning = h("p", {role:"alert"});
  const save = () => { warning.textContent = saveGrad() ? "" : "이 기기에 진도를 저장하지 못했어요. 설정에서 진도 코드를 복사하세요."; };
  save();
  const mission = n%5 === 0;
  const result = h("p", {class:"grad-note", role:"status"});
  const options = h("div", {class:"grad-options"});
  const hintBox = h("details", {}, h("summary", {}, "힌트 보기"), h("p", {}, hint));
  hintBox.addEventListener("toggle", () => { if (hintBox.open && !r.solved) { r.hint = true; save(); } });
  const quiz = h("section", {class:"grad-box"}, h("b", {}, "혼자 풀기 · 하트 차감 없음"),
    h("p", {}, question), options, hintBox, result);
  const feedback = h("details", {class:"grad-model"}, h("summary", {}, "직접 해 본 뒤 모범 답안 보기"), h("p", {}, model));
  const finish = h("button", {type:"button", class:"btn pri grad-finish"}, "오늘 공부 마치기");
  const response = h("p", {role:"status"});
  const self = h("section", {class:"grad-box grad-task"}, h("b", {}, mission ? "주간 미션" : "직접 해 보기"),
    h("p", {}, task), h("p", {class:"grad-note"}, "종이에 적거나 소리 내어 설명하고 답과 대조하세요."), feedback);
  const rubric = h("div", {class:"grad-checks"});
  if (mission) {
    rubric.append(h("b", {}, "내가 해낸 항목에 표시하세요."));
    week.rubric.forEach((criterion, i) => {
      const input = h("input", {type:"checkbox"});
      input.checked = !!(r.checks & (1<<i));
      input.onchange = () => { r.checks ^= 1<<i; save(); update(); };
      rubric.append(h("label", {}, input, criterion));
    });
    self.append(rubric);
  }
  const review = h("details", {}, h("summary", {}, "더 쉬운 숫자로 한 번 더"), h("p", {}, week.retry[0]),
    h("details", {}, h("summary", {}, "풀이 확인"), h("p", {}, week.retry[1])));
  const next = h("a", {class:"btn pri"}, "다음 수업");
  function update() {
    self.hidden = !r.solved;
    rubric.hidden = !feedback.open && !r.done;
    finish.hidden = !!r.done;
    finish.disabled = !feedback.open;
    next.hidden = !r.done;
    const target = n < 120 && !gradState[n+1]?.done ? n+1 : gradSummary().next;
    next.href = target ? "#grad-"+target : "#grad";
    next.textContent = target ? target+"일차로 이동" : "완주 기록 보기";
    response.textContent = r.done ? "학습 완료" + (mission ? " · 자기 점검 " + gradScore(r) + "/3" : "") : "";
    review.hidden = !mission || !r.done || gradScore(r)>=2;
    if (r.solved) {
      result.textContent = (r.first ? "첫 시도 정답" : [r.hint && "힌트 사용", r.wrong && "재도전", "정답"].filter(Boolean).join(" · ")) + " — " + why;
      hintBox.hidden = true;
      for (const b of options.children) {
        b.disabled = true;
        if (b.textContent === choices[0]) b.classList.add("correct");
      }
    }
  }
  for (const choice of shuffle([...choices])) {
    const b = h("button", {type:"button"}, choice);
    b.onclick = () => {
      if (r.solved) return;
      if (hintBox.open) r.hint = true;
      if (choice === choices[0]) {
        r.first = !r.wrong && !r.hint;
        r.solved = true;
      } else {
        r.wrong = true;
        b.disabled = true;
        result.textContent = "한 번 더 생각해 보세요. " + hint;
        r.hint = true;
      }
      save(); update();
    };
    options.append(b);
  }
  feedback.ontoggle = update;
  finish.onclick = () => {
    if (r.done || !r.solved || !feedback.open) return;
    r.done = true;
    addXp(5);
    const today = ymd(new Date());
    if (!STATS.days.includes(today)) STATS.days.push(today);
    saveStats(STATS); updateChips(); queueSync();
    save(); update();
    response.textContent += " · +5 XP";
    next.focus();
  };
  self.append(response, review, finish, next);
  lessonEl.append(h("a", {href:"#grad"}, "← 24주 계획"), warning,
    h("div", {class:"eyebrow"}, week.week+"주 · "+week.title+" / "+n+"일차"),
    h("h1", {}, title), gradRecall(n),
    h("h2", {}, mission ? "미션 준비 · 8분" : n%5===4 ? "개념 연결 · 8분" : "오늘의 개념 · 8분"),
    h("p", {class:"grad-copy"}, intro), ...(n%5===4 ? [gradReading(week.week)] : []), h("h2", {}, "예제 따라가기 · 7분"), h("p", {class:"grad-example"}, example),
    h("h2", {}, "연습과 자기 점검 · 10분"), quiz, self,
    h("p", {}, "더 읽고 싶다면 ", h("a", {href:"#"+week.ref}, chapterOf(week.ref).ch.name)),
    h("a", {href:"#grad"}, "전체 일정 보기"));
  update();
}
// 각 주의 연결 연습에서 처음 보는 표기를 말로 풀어 읽는다.
const gradNotation = [
  ["a/b", "전체 b개 중 a개. 예를 들어 3/5는 다섯 개 중 세 개입니다. 분모 b는 0이 될 수 없어요."],
  ["√x", "제곱하면 x가 되는 0 이상의 수입니다. √9는 3이고, x² = 9의 해에는 −3도 있어요."],
  ["f(x)", "함수 f에 x를 넣은 결과입니다. f와 x를 곱하라는 뜻이 아니에요."],
  ["Σ와 Π", "Σ는 정해진 항을 모두 더하고 Π는 모두 곱합니다. 항이 2와 3이면 결과는 5와 6이에요."],
  ["‖v‖", "벡터 v의 길이입니다. [3, 4]의 길이는 √(9 + 16) = 5입니다."],
  ["X ∈ ℝ^(m×n)", "X는 실수로 채운 m행 n열의 행렬입니다. ∈는 그 집합에 속한다는 뜻이에요."],
  ["span(u, v)", "두 벡터를 각각 원하는 만큼 늘이거나 뒤집은 뒤 더해서 도달할 수 있는 모든 점입니다."],
  ["f′(x)", "x에서의 순간 기울기입니다. f(x) = x²이면 f′(3) = 6입니다."],
  ["∂L/∂w", "다른 변수는 고정하고 w만 움직여 본 손실의 변화율입니다. 여러 방향의 편미분을 모으면 기울기 벡터 ∇L이 됩니다."],
  ["dy/dx", "x가 아주 조금 움직일 때 y가 얼마나 빠르게 변하는지 나타냅니다. 중간 변수 u를 거치면 dy/du와 du/dx를 곱합니다."],
  ["P(A | B)", "B가 일어났다고 알고 있을 때 A가 일어날 확률입니다. 세로줄 오른쪽이 조건이에요."],
  ["E[X]와 Var(X)", "X의 기댓값과 분산입니다. 평균 위치와 그 주변에 얼마나 퍼졌는지를 따로 봅니다."],
  ["L(θ)", "관측한 자료는 고정하고 매개변수 θ를 달리하며 비교하는 가능도입니다. 같은 L이라도 다른 문맥에서는 손실을 뜻합니다."],
  ["argmin", "손실을 가장 작게 만드는 입력을 찾으라는 뜻입니다. (w−3)²의 최솟값은 0, 그때의 w는 3입니다."],
  ["ŷ", "와이 햇이라고 읽어요. 실제값 y와 구분해서 모델이 예측한 값을 표시합니다."],
  ["λ", "람다라고 읽습니다. 손실에 더하는 벌점의 세기를 나타낼 때 자주 씁니다."],
  ["max(0, z)", "0과 z 중 큰 값을 선택합니다. z가 음수면 0을 내는 ReLU의 식입니다."],
  ["argmax", "가장 큰 값이 있는 위치를 고릅니다. 점수가 [1, 7, 4]이면 두 번째 후보입니다."],
  ["X.shape", "배열의 축별 크기입니다. 샘플 네 개에 특성이 세 개씩이면 (4, 3)입니다."],
  ["conditional probability", "Seq2Seq 2절 식 (1)의 조건부확률입니다. 세로줄 오른쪽에 입력과 앞서 나온 단어가 있습니다. 식에서 다음 단어의 자리를 찾아 보세요."],
  ["beam size", "Seq2Seq 3.2절 식 (2)의 argmax는 번역 후보 중 확률이 가장 큰 문장을 찾는 목표입니다. 빔 서치는 후보 수를 제한해 이 답을 근사합니다."],
  ["QKᵀ", "Attention Is All You Need 3.2.1절 식 (1)에서 질문과 열쇠의 모든 쌍을 비교하는 부분입니다. 전치 기호 T가 어느 행렬에 붙었는지 확인하세요."],
  ["masking", "Attention Is All You Need 3.2.3절에서 미래 위치를 가리는 설명을 찾으세요. 뒤 단어를 볼 수 있으면 다음 단어 예측 시험에서 답을 미리 보는 셈입니다."],
  ["test BLEU", "Seq2Seq 표 1의 평가 점수입니다. 같은 조건으로 비교할 수 있는 행을 고르고, 표 밖의 언어쌍에도 결론이 성립하는지 따져 보세요."]
];
function gradReading(week) {
  const [symbol, note] = gradNotation[week-1];
  return h("details", {}, h("summary", {}, "읽기 연습 · " + symbol), h("p", {}, note),
    week >= 20 && h("a", {href:"https://arxiv.org/pdf/" + ([22,23].includes(week) ? "1706.03762" : "1409.3215"),
      target:"_blank", rel:"noopener noreferrer"}, "논문 원문 열기 ↗"));
}
