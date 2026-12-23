// 선택한 식과 같은 계산을 수행한다. 입력 문자열은 실행하지 않는다.
function codeLab(el, start, options) {
  const result = h("p", { class: "lab-result", role: "status" });
  const buttons = options.map(([code, run, correct, why]) =>
    h("button", { type: "button", "aria-pressed": "false", onclick() {
      buttons.forEach(b => b.setAttribute("aria-pressed", String(b === this)));
      result.replaceChildren(h("b", {}, correct ? "맞았어요. " : "다시 비교해 보세요. "),
        run(), h("br"), why);
    } }, h("code", {}, code)));
  el.classList.add("code-lab");
  el.append(h("b", {}, "이어질 코드를 선택하세요"), h("pre", {}, start), ...buttons, result);
}

W.labSoftmax = el => {
  const z = [1000, 1001];
  function probability(shift) {
    const [a, b] = z.map(x => Math.exp(x - shift));
    return '둘째 확률 = ' + (b / (a + b)).toFixed(4);
  }
  codeLab(el, 'z = [1000, 1001]\n# exp(x - m)에 쓰일 m은?', [
    ['m = 0', () => probability(0), false, '두 지수항이 모두 무한대로 넘쳐 비율을 계산할 수 없어요.'],
    ['m = max(z)', () => probability(Math.max(...z)), true, '지수에 들어가는 값이 −1과 0으로 바뀌고 차이는 1로 유지됩니다.'],
    ['m = -max(z)', () => probability(-Math.max(...z)), false, '음수를 빼면 오히려 점수가 커집니다.']
  ]);
};

W.labBackprop = el => {
  const loss = w => (2*w + 3*w - 7)**2;
  const step = 1e-4, dy = 2*(5 - 7), g = dy*2;
  const diff = (loss(1+step) - loss(1-step)) / (2*step);
  const compare = v => '기울기 = ' + v + ' · 양쪽 차분 = ' + diff.toFixed(2);
  codeLab(el, 'dy = 2 * (5 - 7)\ng = dy * 2', [
    ['g = dy * 3', () => compare(dy*3), false, '대입하면서 첫 경로의 −8이 사라졌어요.'],
    ['g *= dy * 3', () => compare(g*dy*3), false, '두 출력은 나란히 연결되어 있어요. 한 출력이 다른 출력의 입력일 때와 구분하세요.'],
    ['g += dy * 3', () => compare(g+dy*3), true, '한 가중치를 바꿀 때 두 경로가 함께 변하므로 기울기를 누적합니다.']
  ]);
};

W.labAttention = el => {
  const d = 64;
  const compare = c => '첫 키의 가중치 = ' + (1 / (1 + Math.exp(-8/c))).toFixed(4);
  codeLab(el, 'from math import sqrt\nd = 64\n# 두 점수를 나눌 c는?', [
    ['c = sqrt(d)', () => compare(Math.sqrt(d)), true, '표준편차 8을 8로 나누면 1입니다. 두 점수의 차이도 이 예에서는 1이 됩니다.'],
    ['c = d', () => compare(d), false, '표준편차가 1/8로 줄어 두 가중치가 비슷해집니다.'],
    ['c = 1', () => compare(1), false, '표준편차가 8로 남고 이 예에서는 한 키에 거의 다 쏠립니다.']
  ]);
};
