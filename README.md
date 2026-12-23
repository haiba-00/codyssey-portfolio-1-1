# Web Fieldnotes · haiba-00

HTML, CSS, JavaScript만으로 만든 반응형 자기소개 포트폴리오입니다. GitHub 공개 저장소를 불러와 프로젝트 카드를 표시합니다.

- 저장소 [GitHub](https://github.com/haiba-00/codyssey-portfolio-1-1)
- 배포 [GitHub Pages](https://haiba-00.github.io/codyssey-portfolio-1-1/)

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
- 메뉴는 한 방향 정렬을 위해 Flexbox를, 프로젝트 카드는 가용 폭에 따라 열이 바뀌도록 Grid와 `auto-fit/minmax`를 사용합니다. 기본은 모바일이며 768px과 1024px에서 레이아웃을 조정합니다.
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

### 이벤트 연결 방식

`addEventListener`를 사용하면 HTML에 이벤트 코드를 넣지 않고 한 요소에 여러 리스너를 연결할 수 있습니다. 기능별 코드가 `js/main.js`에 모여 있어 유지보수와 테스트가 쉽습니다. 언어 필터는 API 응답 후 생성되므로 부모 `filters`에 클릭 리스너 하나를 연결하고 `closest()`로 실제 버튼을 찾습니다.

```js
filters.addEventListener('click', (event) => {
  const button = event.target.closest('button[data-language]');
  if (!button || !filters.contains(button)) return;
  state.language = button.dataset.language;
  // 버튼의 선택 상태와 프로젝트 목록을 갱신합니다.
});
```

### 상태 객체를 사용하는 이유

`state`는 테마, 메뉴 열림 여부, API 요청 상태, 저장소 목록과 선택 언어를 한곳에서 관리합니다. 이벤트가 상태를 바꾸고 렌더 함수가 그 값을 읽어 DOM을 갱신하므로 화면과 데이터가 어긋나는 일을 줄이고 다음 화면을 예측하기 쉽습니다. 예를 들어 테마 버튼은 `state.theme`을 바꾼 뒤 `renderTheme()`을 호출하며, 이 함수는 `data-theme`과 버튼의 접근성 상태를 갱신합니다. API는 `state.projects`를 loading, success, error로 바꾸고 `renderProjects()`를 호출합니다. 성공 응답에서 포크를 제외한 목록이 비어 있으면 빈 상태를 표시합니다.

### 모바일 우선 설계 이유

기본 CSS는 좁은 화면의 한 열 배치와 접힌 메뉴를 기준으로 합니다. 작은 화면에서 콘텐츠와 조작 버튼의 공간을 먼저 확보하고, 넓어질 때 필요한 배치만 미디어 쿼리로 추가하면 작은 화면의 예외 규칙이 줄어듭니다. 768px부터 메뉴와 소개·문의 영역을 가로로 배치하고, 1024px부터 데스크톱 여백과 카드 간격을 늘립니다. 프로젝트 카드는 Grid의 `auto-fit/minmax`로 화면 폭에 맞춰 열 수를 조절합니다.

## 배포

GitHub 저장소 Settings → Pages → Build and deployment의 Source를 **GitHub Actions**로 설정합니다. `main`에 push하면 워크플로가 테스트 후 Pages에 배포합니다. 저장소의 Actions에서 배포 결과를 확인할 수 있습니다.
