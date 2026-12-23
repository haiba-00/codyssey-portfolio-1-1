(function (root) {
  const escapeHTML = (value) => String(value ?? '').replace(/[&<>"']/g, (character) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  })[character]);

  const safeGitHubURL = (value) => {
    try {
      const url = new URL(value);
      return url.protocol === 'https:' && url.hostname === 'github.com' && !url.username && !url.password
        ? url.href : '';
    } catch {
      return '';
    }
  };

  const validateField = (name, value) => {
    const text = String(value ?? '').trim();
    if (name === 'name' && !text) return '이름을 입력하세요.';
    if (name === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(text)) return '올바른 이메일 주소를 입력하세요.';
    if (name === 'message' && !text) return '메시지를 입력하세요.';
    return '';
  };

  const languageOf = (repo) => repo.language || '기타';
  const filterRepositories = (repos, language) => repos.filter((repo) =>
    language === '전체' || languageOf(repo) === language);

  const utilities = { escapeHTML, safeGitHubURL, validateField, languageOf, filterRepositories };
  root.PortfolioUtils = utilities;
  if (typeof module !== 'undefined' && module.exports) module.exports = utilities;
})(globalThis);
