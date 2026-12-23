# ai-duo-lingo

하루 30분, 논문 한 편으로 배우는 AI 수학. 듀오링고처럼 문제를 풀면서 익히는 자습 교재입니다.

첫 번째 코스는 Sutskever 외, *Sequence to Sequence Learning with Neural Networks* (2014, [arXiv 1409.3215](https://arxiv.org/abs/1409.3215))입니다. 이 논문 한 편을 따라가며 선형대수, 조건부확률과 베이즈 정리, 엔트로피와 크로스엔트로피, 중심극한정리, teacher forcing을 배웁니다.

## 바로 쓰기 (웹과 앱)

`public/` 폴더가 배포물 전부인 정적 사이트입니다. 서버도, 로그인도 없습니다.

- 웹: 저장소를 Vercel에 연결하면 `vercel.json` 설정대로 `public/`이 그대로 올라갑니다 (빌드 단계 없음, main만 배포).
- 앱: 배포된 주소를 폰에서 열고 홈 화면에 추가하면 주소창 없는 앱(PWA)으로 열립니다. 한 번 연 뒤에는 인터넷이 없어도 레슨과 연습이 열립니다. 앱 안의 "앱 설치와 진도" 화면에 안내가 있습니다.
- 내 컴퓨터에서 보기: `python3 -m http.server -d public 8000` 뒤 http://localhost:8000

기능

- 12단계 로드맵. 수학 준비편부터 모델 평가, 고전 머신러닝, CNN, Transformer, 생성 모델, 강화학습 기초, 최신 개념(스케일링 법칙, RLHF, RAG, 에이전트, MoE, 양자화, 멀티모달)까지 챕터 72개가 모두 열려 있습니다.
- 레슨마다 실습 위젯, 연습 문제 10~12개(객관식, 계산, O/X, 순서 맞추기), 힌트, 하트 3개, XP와 레벨, 연속 학습일.
- 모든 챕터에 응용 문항이 있습니다. 기본 문제와 합쳐 총 736문항이고 이 중 203문항은 새 상황에 개념을 적용하는 문제입니다.
- 소프트맥스(`#day05`), 역전파(`#bp01`), 셀프 어텐션(`#sa01`)의 능동 연습 끝에서 **선택 심화**를 펼치세요. 식을 고르면 브라우저가 대응하는 계산과 피드백을 보여 줍니다. 직접 검산하는 Python 코드는 복사해서 별도로 실행합니다.
- 면접에서 말해보기: 챕터마다 면접 질문과 1분 답변 스크립트. 읽기, 가리고 말하기(녹음과 받아쓰기는 기기 안에서만), 핵심어 점검.
- 근거와 참고 자료: 레슨 끝과 채점 화면에 논문, 교과서 링크와 해당 절.
- 진도는 기기(localStorage)에 저장됩니다. my-planner 서버에 연결하면 웹과 앱의 진도가 자동으로 합쳐집니다("앱 설치와 진도" 화면에서 서버 주소와 공부 토큰 `STUDY_TOKEN` 입력, 서버 설정은 my-planner README의 "공부 앱 진도 맞추기"). 서버 없이 쓸 때는 "진도 코드"를 복사해 옮깁니다.
- 단어장(`#vocab`): 용어 사전(GLOSSARY)의 용어가 그 챕터를 끝낸 뒤 카드로 열리고, Leitner 5상자(1·2·4·8·16일 뒤 복습, 상자 5에서 맞히면 졸업 후 30일 뒤 한 번 점검)로 간격 반복 복습합니다. 하루 복습은 20장까지(넘치면 낮은 상자, 오래 밀린 카드부터), 새 카드 5장은 그날 복습 예정이 15장 이하일 때만 들어옵니다. 상자 1은 뜻 보고 용어 고르기와 짝맞추기, 상자 2~3은 용어 보고 뜻 고르기, 상자 4~5는 뜻을 보고 용어를 직접 써서 떠올리기(자동 채점)입니다. 틀리면 상자 1로(상자 4·5에서는 상자 2로) 내려가고, 힌트를 보고 맞히면 상자는 그대로입니다. 4번 이상 틀린 카드는 "어려운 카드"로 표시하고 배운 챕터 링크를 띄웁니다. 카드당 1~2 XP. 상태는 localStorage(`seq2seq30-vocab`)에 두고, 진도 코드에는 함께 실려 카드마다 더 최근 복습 기록으로 합쳐집니다(서버 동기화에는 아직 넣지 않았습니다).
- XP는 기기마다 번 만큼을 따로 두고 합으로 보여 줍니다. 그래서 두 기기가 따로 번 XP가 합쳐질 때 사라지지 않습니다.

## 구조

```
lessons/             레슨 원문 (마크다운). 내용을 고칠 때는 여기를 고칩니다.
  stage0/            0단계 수학 준비편 (prep01~)
  stage1/            1단계에 새로 넣은 레슨 (기댓값과 분산 ev01, 기울기 dx01)
  stage3/ ~ stage8/  3·5·7·8·10·11단계 레슨 (폴더 이름은 옛 번호. 학습의 기본기, 선형대수 II·III, CNN·트랜스포머, 생성 모델, 최신 개념)
  stage-eval/        4단계 모델 평가와 과적합
  stage-ml/          6단계 고전 머신러닝
  stage-rl/          9단계 강화학습 기초
  week1/ ~ week3/    Seq2Seq 코스 Day 01~13 (1·2단계에 나뉘어 배치)
src/
  data.js            도입 장면(HOOKS), 즉석 퀴즈(QUICK), 용어 사전, 학습 로드맵 12단계와 챕터(SUBJECTS, 이 순서가 학습 순서)
  transfer/          응용 문제(JSON). 챕터별로 한 파일에만 등록
  labs.js            선택 심화 계산 실습
  practice-data.js   연습 문제 은행 (DRILL)
  practice.js        연습 모드 (하트, 힌트, XP, 레벨, 연속 학습)
  vocab.js           단어장: GLOSSARY 카드, Leitner 5상자 간격 반복, 단어장 화면과 복습 세션
  speak-data.js      면접 질문과 답변 스크립트 (SPEAK)
  speak.js           면접에서 말해보기 화면
  refs.js            레슨별 근거 자료 (REFS)
  widgets.js         실습 위젯
  widget-map.json    레슨 id → 그 레슨에 넣을 위젯 이름 (build.py가 '능동 연습' 앞에 넣음)
  play.js            듀오링고식 화면: 학습 길 홈, 아래 탭, 한 걸음씩 넘기는 레슨, 마스코트 벡이, 효과음
  play.css           위 화면의 스타일 (색 토큰, 버튼, 길, 다크 모드)
  app.js             목차, 라우팅, 마크다운 렌더링, 진도 저장
  pwa.js             앱 설치, 서비스 워커 등록, 진도 코드
  sw.js              서비스 워커 원본 (build.py가 빌드 id를 넣어 public/sw.js로 만듦)
  style.css
build.py             lessons/ 와 src/ 를 합쳐 public/index.html, public/sw.js 를 만듭니다.
public/              배포물: index.html, sw.js, manifest.webmanifest, icons/, vendor/(marked, KaTeX)
vercel.json          Vercel 배포 설정
```

## 고친 뒤 다시 빌드하기

```bash
python3 build.py
```

Python 3만 있으면 됩니다. 빌드 결과(`public/`)도 함께 커밋합니다. Vercel은 빌드를 돌리지 않고 `public/`을 그대로 올리기 때문입니다.

## 레슨 추가하기

1. `lessons/weekN/dayNN_제목.md`를 같은 형식으로 씁니다 (목표, 개념, 예제, 능동 연습, 셀프 체크 퀴즈, 정답).
2. `src/data.js`에 도입 장면(`HOOKS`), 즉석 퀴즈(`QUICK`), 챕터(`SUBJECTS`)를, `src/practice-data.js`에 연습 문제(`DRILL`)를, `src/speak-data.js`에 면접 질문(`SPEAK`)을, `src/refs.js`에 근거 자료(`REFS`)를 추가합니다.
3. 실습 위젯이 필요하면 `src/widgets.js`에 만들고 `build.py`의 `WID`에 연결합니다.
4. `src/transfer/*.json` 한 곳에 레슨 ID와 새 응용 문제 배열을 추가합니다. 기존 문항과 합쳐 10개 이상, 응용 문항은 난이도 2 또는 3, 해설과 계산형 힌트를 포함합니다.

## 배포 전 검증

프로젝트 루트에서 아래 명령을 실행합니다.

```bash
python3 build.py
node tests/bank.js
python3 tests/browser.py
```

두 번째 명령은 Node.js 내장 모듈로 빌드한 문제 은행의 형식과 중복을 확인합니다. 마지막 명령은 Python Playwright와 Chromium이 필요합니다. 임시 복사본으로 서비스 워커 교체, 오프라인 학습, 두 읽기 모드, 채점과 해설을 확인합니다. 채점 테스트는 저장된 정답을 입력하므로 수학적 타당성은 별도 교차 검수합니다. [교재 개선 계획](PLAN.md)도 참고하세요.
