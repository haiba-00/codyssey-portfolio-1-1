# Web Fieldnotes · haiba-00

HTML, CSS, JavaScript만으로 만든 반응형 자기소개 포트폴리오입니다. GitHub 공개 저장소를 불러와 프로젝트 카드를 표시합니다.

- 저장소 [GitHub](https://github.com/haiba-00/codyssey-portfolio-1-1)
- 배포 [GitHub Pages](https://haiba-00.github.io/codyssey-portfolio-1-1/)

## 핵심 설계 선택 이유

### addEventListener 사용 이유

`addEventListener`를 사용한 이유는 HTML과 동작 코드를 분리하고, 한 요소에 여러 이벤트 리스너를 등록해도 기존 리스너를 덮어쓰지 않기 위해서입니다. 예를 들어 `filters.addEventListener('click', ...)`는 API 응답 후 만들어진 언어 버튼의 클릭을 부모에서 받아 처리합니다. `closest()`로 버튼을 찾고 `state.language`를 바꾼 뒤 `renderProjects()`를 호출합니다.

### state 객체를 둔 이유

`state` 객체를 둔 이유는 테마, 메뉴, API 상태와 선택 언어를 한곳에서 관리하고 화면 갱신 결과를 예측하기 위해서입니다. 이벤트가 상태를 바꾸고 렌더 함수가 상태를 읽어 DOM을 갱신합니다. 예를 들어 테마 클릭은 `state.theme`을 바꾸고 `renderTheme()`이 `data-theme`과 버튼의 `aria-pressed`를 갱신합니다. API 요청은 `state.projects`를 loading, success, error로 바꾸고 `renderProjects()`가 해당 화면을 표시합니다. 성공한 목록에서 포크를 제외한 결과가 비어 있으면 빈 상태를 표시합니다.

### 모바일 퍼스트를 선택한 이유

모바일 퍼스트를 선택한 이유는 작은 화면의 콘텐츠와 조작 공간을 먼저 확보하고, 넓은 화면에서 필요한 배치만 추가해 CSS 예외 규칙을 줄이기 위해서입니다. 기본 CSS는 한 열 배치와 접힌 메뉴를 사용합니다. 768px부터 메뉴와 소개·문의 영역을 가로로 배치하고, 1024px부터 데스크톱 여백과 카드 내부 간격을 늘립니다. 프로젝트 카드는 Grid의 `auto-fit/minmax`로 가용 폭에 맞춰 열 수를 조절합니다.

## 실행

VS Code에서 폴더를 열고 권장 확장인 Live Server를 설치한 뒤 `index.html`에서 **Open with Live Server**를 선택합니다. 설정 포트는 5500입니다.

Python이 있으면 다음 명령도 사용할 수 있습니다.

```sh
python -m http.server 5500
```

브라우저에서 `http://localhost:5500`을 엽니다. 단위 테스트는 Node.js 20 이상에서 실행합니다.

```sh
node --test tests/*.test.cjs
```

## 구성

| 경로 | 역할 |
| --- | --- |
| `index.html` | Hero, About, Skills, Projects, Contact, Footer와 시맨틱 탐색 |
| `css/style.css` | 모바일 우선 레이아웃, 테마 변수와 전환 효과 |
| `js/main.js` | DOM 이벤트, 상태 렌더링, API 요청과 폼 검증 |
| `js/utils.js` | 문자열 이스케이프, 링크·입력 검증, 언어 필터 |
| `images/` | 직접 작성한 SVG 일러스트 |
| `screenshots/` | 데스크톱, 모바일, 다크 모드 화면 |
| `tests/` | Node 기본 테스트 러너를 사용한 검증 |

## 화면 캡처

캡처는 로컬 Chrome에서 촬영했습니다. 실행 환경의 브라우저가 GitHub API에 직접 연결하지 못해, 공개 API에서 별도로 조회한 실제 응답을 캡처 시 재생했습니다. 배포 사이트는 매번 GitHub API에 직접 요청합니다.

### 데스크톱
![데스크톱 화면](screenshots/desktop.png)

### 모바일
![모바일 화면](screenshots/mobile.png)

### 다크 모드
![다크 모드 화면](screenshots/dark.png)

## 구현 설명

- `header`, `nav`, `main`, `section`, `article`, `footer`로 문서의 탐색·본문·카드 역할을 구분합니다. 폼의 label과 입력 ID를 연결하고 이미지에 대체 텍스트를 제공합니다.
- 메뉴는 한 방향 정렬을 위해 Flexbox를, 프로젝트 카드는 가용 폭에 따라 열이 바뀌도록 Grid와 `auto-fit/minmax`를 사용합니다. 모바일 기본 배치에서 768px과 1024px에 필요한 규칙을 추가합니다.
- `querySelector`와 `querySelectorAll`로 요소를 선택하고 `addEventListener`로 click, input, submit, scroll 이벤트를 연결합니다. 메뉴는 `classList.toggle`로 상태를 반영합니다.
- 테마 클릭은 상태를 바꾸고 `data-theme`과 버튼 표시를 갱신합니다. 선택은 localStorage에 저장하며 저장값이 없으면 시스템 테마를 따릅니다.
- API는 `https://api.github.com/users/haiba-00/repos`를 호출합니다. `fetch`, `async/await`, `try/catch`로 로딩·성공·오류·빈 상태를 처리합니다. 403과 네트워크 오류에는 다시 시도 버튼을 표시합니다. 요청은 12초 후 중단합니다.
- 구조분해와 템플릿 리터럴로 카드 데이터를 구성하고 `map`, `filter`, `forEach`로 렌더링과 언어별 필터를 처리합니다. API 문자열은 HTML 이스케이프하고 링크는 GitHub HTTPS 주소만 허용합니다.
- 폼 입력은 필드별 검증 상태와 오류 문구를 갱신합니다. 제출 시 `preventDefault()`로 페이지 이동을 막고 확인 메시지를 표시합니다. 학습용 폼이며 이메일은 전송하지 않습니다.
- 스크롤 60px부터 헤더 배경을 바꾸고 300px부터 맨 위 버튼을 표시합니다. Intersection Observer 임계값은 0.2입니다. 움직임 감소 설정을 존중합니다.

### 이벤트와 화면 변화

| 이벤트 | 상태 변화 | 화면 변화 |
| --- | --- | --- |
| 테마 클릭 | light / dark 전환 | CSS 변수와 버튼 상태 갱신 |
| API 요청·재시도 | loading / success / error | 상태 문구, 카드, 재시도 버튼 표시 |
| 폼 입력·제출 | 필드별 유효성 변경 | 오류 또는 확인 메시지 표시 |
| 언어 선택 | 선택 언어 변경 | 해당 저장소 카드만 표시 |

### 이벤트 연결 예시

```js
filters.addEventListener('click', (event) => {
  const button = event.target.closest('button[data-language]');
  if (!button || !filters.contains(button)) return;
  state.language = button.dataset.language;
  // 버튼의 선택 상태와 프로젝트 목록을 갱신합니다.
});
```

### 세부 동작과 검증 규칙

- 테마는 localStorage의 유효한 light/dark 값을 우선합니다. 저장값이 없을 때만 시스템 테마와 그 변경을 따릅니다.
- 메뉴 클릭은 `state.menuOpen`을 바꾸고 `renderMenu()`가 클래스와 `aria-expanded`를 갱신합니다. Escape와 메뉴 밖 클릭으로도 닫힙니다.
- 스크롤 60px부터 헤더 스타일을 바꾸고 300px부터 맨 위 버튼을 표시합니다. Intersection Observer는 요소가 20% 보일 때 나타나는 효과를 적용합니다.
- API의 HTTP 실패는 `response.ok` 검사에서, 연결 실패와 시간 초과는 `fetch` 또는 요청 중단에서 예외로 처리합니다. 모두 오류 화면과 재시도 버튼으로 연결됩니다.
- 이름과 메시지는 공백을 제외한 값이 필요합니다. 이메일은 사용자명, @, 도메인 형식을 검사합니다. 입력과 제출 때 필드 가까이에 오류를 표시합니다.
- `map`은 저장소를 카드 HTML로 변환하고, `filter`는 포크 또는 선택 언어를 기준으로 목록을 좁힙니다. `forEach`는 버튼과 탐색 링크의 표시 상태를 갱신합니다.
- `header`는 공통 상단, `nav`는 섹션 이동, `main`은 본문, `section`은 주제별 영역, `article`은 독립 저장소 카드, `footer`는 하단 링크를 담당합니다.
- CSS 변수는 색상(`--paper`, `--ink`), 간격(`--space`), 글꼴(`--font`, `--mono`), 형태(`--radius`, `--shadow`)처럼 용도로 이름을 구분합니다.

## 배포

GitHub 저장소 Settings → Pages → Build and deployment의 Source를 **GitHub Actions**로 설정합니다. `main`에 push하면 워크플로가 테스트 후 Pages에 배포합니다. 저장소의 Actions에서 배포 결과를 확인할 수 있습니다.
