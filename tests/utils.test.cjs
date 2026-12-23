const test = require('node:test');
const assert = require('node:assert/strict');
const { escapeHTML, safeGitHubURL, validateField, languageOf, filterRepositories } = require('../js/utils.js');

test('API 문자열을 HTML로 실행하지 않도록 이스케이프한다', () => {
  assert.equal(escapeHTML('<img src="x" onerror=\'x\'>&'), '&lt;img src=&quot;x&quot; onerror=&#39;x&#39;&gt;&amp;');
  assert.equal(escapeHTML(null), '');
});

test('GitHub HTTPS 링크만 허용한다', () => {
  assert.equal(safeGitHubURL('https://github.com/haiba-00/example'), 'https://github.com/haiba-00/example');
  for (const url of ['javascript:alert(1)', 'http://github.com/a', 'https://github.com.evil.test/a', 'https://x@github.com/a', 'bad']) {
    assert.equal(safeGitHubURL(url), '');
  }
});

test('필수 입력과 이메일 형식을 검증한다', () => {
  assert.ok(validateField('name', '  '));
  assert.ok(validateField('email', 'invalid'));
  assert.ok(validateField('message', ''));
  assert.equal(validateField('name', '테스트'), '');
  assert.equal(validateField('email', 'test@example.com'), '');
  assert.equal(validateField('message', '안녕하세요'), '');
});

test('전체 및 언어별 필터가 언어 없는 저장소도 처리한다', () => {
  const repos = [{ language: 'JavaScript' }, { language: null }, { language: 'CSS' }];
  assert.equal(languageOf(repos[1]), '기타');
  assert.equal(filterRepositories(repos, '전체').length, 3);
  assert.deepEqual(filterRepositories(repos, 'CSS'), [repos[2]]);
  assert.deepEqual(filterRepositories(repos, '기타'), [repos[1]]);
});
