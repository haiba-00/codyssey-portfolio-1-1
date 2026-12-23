const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => document.querySelectorAll(selector);
const { escapeHTML, safeGitHubURL, validateField, languageOf, filterRepositories } = PortfolioUtils;
// 상태를 한곳에 모아 이벤트와 렌더 함수가 같은 값을 읽도록 한다.
// 상태 변경 뒤 렌더 함수를 호출하면 DOM과 접근성 속성을 함께 갱신할 수 있다.
const state = { theme: 'light', menuOpen: false, projects: 'loading', repos: [], language: '전체' };
const root = document.documentElement;
const themeButton = $('#theme-toggle');
const menuButton = $('#menu-toggle');
const menu = $('#nav-links');
const header = $('#site-header');
const topButton = $('#back-top');
const themeKey = 'fieldnotes-theme';
const systemTheme = matchMedia('(prefers-color-scheme: dark)');
let savedTheme = null;

try { savedTheme = localStorage.getItem(themeKey); } catch { /* Storage may be unavailable. */ }
state.theme = savedTheme === 'dark' || savedTheme === 'light' ? savedTheme : (systemTheme.matches ? 'dark' : 'light');

const renderTheme = () => {
  const dark = state.theme === 'dark';
  root.dataset.theme = state.theme;
  themeButton.setAttribute('aria-pressed', String(dark));
  themeButton.setAttribute('aria-label', dark ? '라이트 모드 켜기' : '다크 모드 켜기');
  $('.theme-icon').textContent = dark ? '☀' : '◐';
};
renderTheme();
themeButton.addEventListener('click', () => {
  state.theme = state.theme === 'dark' ? 'light' : 'dark';
  savedTheme = state.theme;
  try { localStorage.setItem(themeKey, savedTheme); } catch { /* Keep the in-memory choice. */ }
  renderTheme();
});
systemTheme.addEventListener('change', (event) => {
  if (savedTheme !== 'dark' && savedTheme !== 'light') {
    state.theme = event.matches ? 'dark' : 'light';
    renderTheme();
  }
});

const renderMenu = () => {
  menu.classList.toggle('active', state.menuOpen);
  menuButton.classList.toggle('active', state.menuOpen);
  menuButton.setAttribute('aria-expanded', String(state.menuOpen));
  menuButton.setAttribute('aria-label', state.menuOpen ? '메뉴 닫기' : '메뉴 열기');
};
menuButton.addEventListener('click', () => {
  state.menuOpen = !state.menuOpen;
  renderMenu();
});
const closeMenu = () => { state.menuOpen = false; renderMenu(); };
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && state.menuOpen) { closeMenu(); menuButton.focus(); }
});
document.addEventListener('click', (event) => {
  if (state.menuOpen && !header.contains(event.target)) closeMenu();
});
matchMedia('(min-width: 768px)').addEventListener('change', (event) => {
  if (event.matches) closeMenu();
});

const scrollToSection = (target) => {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  target.scrollIntoView({ behavior: reduced ? 'instant' : 'smooth', block: 'start' });
};
$$('a[href^="#"]').forEach((link) => {
  link.addEventListener('click', (event) => {
    const target = document.getElementById(link.hash.slice(1));
    if (!target || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    closeMenu();
    if (location.hash !== link.hash) history.pushState(null, '', link.hash);
    scrollToSection(target);
    if (link.classList.contains('skip-link')) {
      target.setAttribute('tabindex', '-1');
      target.focus({ preventScroll: true });
    }
  });
});
let scrollPending = false;
const renderScroll = () => {
  header.classList.toggle('scrolled', window.scrollY >= 60);
  topButton.hidden = window.scrollY < 300;
  let current = '';
  $$('main section[id]').forEach((section) => {
    if (section.getBoundingClientRect().top <= header.offsetHeight + 35) current = section.id;
  });
  $$('.nav-links a').forEach((link) => {
    if (link.hash === '#' + current) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  });
  scrollPending = false;
};
window.addEventListener('scroll', () => {
  if (!scrollPending) { scrollPending = true; requestAnimationFrame(renderScroll); }
}, { passive: true });
topButton.addEventListener('click', () => {
  scrollToSection($('#hero'));
  if (location.hash) history.replaceState(null, '', location.pathname + location.search);
});
renderScroll();

const reveals = $$('.reveal');
if ('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) { entry.target.classList.add('visible'); observer.unobserve(entry.target); }
    });
  }, { threshold: 0.2 });
  reveals.forEach((element) => observer.observe(element));
  root.classList.add('js-ready');
}

const projectStatus = $('#project-status');
const projectList = $('#project-list');
const filters = $('#project-filters');
const retry = $('#retry-projects');
const githubUser = 'haiba-00';
const cardHTML = (repo) => {
  const { name, description, stargazers_count: stars, language, html_url: url } = repo;
  const href = safeGitHubURL(url);
  return `<article class="project-card">
    <div class="project-meta"><span>${escapeHTML(language || '기타')}</span><span>★ ${escapeHTML(stars ?? 0)}</span></div>
    <h3>${escapeHTML(name)}</h3>
    <p>${escapeHTML(description || '저장소 설명이 없습니다.')}</p>
    ${href ? `<a class="text-link" href="${escapeHTML(href)}" target="_blank" rel="noopener noreferrer">저장소 보기 ↗</a>` : ''}
  </article>`;
};
const renderProjects = () => {
  projectList.innerHTML = '';
  filters.hidden = state.projects !== 'success' || !state.repos.length;
  retry.hidden = state.projects !== 'error';
  if (state.projects === 'loading') { projectStatus.textContent = '프로젝트 로딩 중...'; return; }
  if (state.projects === 'error') { projectStatus.textContent = '프로젝트를 불러올 수 없습니다. 다시 시도해 주세요.'; return; }
  const visible = filterRepositories(state.repos, state.language);
  if (!visible.length) { projectStatus.textContent = '표시할 프로젝트가 없습니다.'; return; }
  projectStatus.textContent = '';
  projectList.innerHTML = visible.map(cardHTML).join('');
};
const renderFilters = () => {
  const languages = ['전체', ...new Set(state.repos.map(languageOf))];
  filters.innerHTML = languages.map((language) =>
    `<button type="button" class="filter" aria-pressed="${language === state.language}" data-language="${escapeHTML(language)}">${escapeHTML(language)}</button>`
  ).join('');
};
// addEventListener는 HTML과 동작을 분리하고 기존 리스너를 덮어쓰지 않는다.
// 동적 버튼은 부모에서 클릭을 받아 처리해 버튼마다 리스너를 다시 붙이지 않는다.
filters.addEventListener('click', (event) => {
  const button = event.target.closest('button[data-language]');
  if (!button || !filters.contains(button)) return;
  state.language = button.dataset.language;
  filters.querySelectorAll('button').forEach((item) => item.setAttribute('aria-pressed', String(item === button)));
  renderProjects();
});
const loadProjects = async () => {
  state.projects = 'loading';
  renderProjects();
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 12000);
  try {
    const response = await fetch(`https://api.github.com/users/${githubUser}/repos?sort=updated&per_page=12`, {
      signal: controller.signal, headers: { Accept: 'application/vnd.github+json' }
    });
    if (!response.ok) throw new Error(`GitHub HTTP ${response.status}`);
    const data = await response.json();
    if (!Array.isArray(data)) throw new Error('Unexpected GitHub response');
    state.repos = data.filter((repo) => repo && !repo.fork);
    state.language = '전체';
    state.projects = 'success';
    renderFilters();
  } catch {
    state.projects = 'error';
  } finally {
    clearTimeout(timeout);
    renderProjects();
  }
};
retry.addEventListener('click', loadProjects);
loadProjects();

const form = $('#contact-form');
const formStatus = $('#form-status');
const fields = ['name', 'email', 'message'];
const renderField = (name) => {
  const input = form.elements.namedItem(name);
  const error = validateField(name, input.value);
  $('#' + name + '-error').textContent = error;
  input.setAttribute('aria-invalid', String(Boolean(error)));
  return !error;
};
form.addEventListener('input', (event) => {
  if (fields.includes(event.target.name)) renderField(event.target.name);
  formStatus.textContent = '';
});
form.addEventListener('submit', (event) => {
  event.preventDefault();
  const invalid = fields.filter((name) => !renderField(name));
  if (invalid.length) {
    formStatus.textContent = '표시된 입력 항목을 확인하세요.';
    form.elements.namedItem(invalid[0]).focus();
    return;
  }
  formStatus.textContent = '입력 내용을 확인했습니다. 이 학습용 폼은 메시지를 전송하지 않습니다.';
  form.reset();
  fields.forEach((name) => form.elements.namedItem(name).removeAttribute('aria-invalid'));
});
