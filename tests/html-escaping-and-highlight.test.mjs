import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const USER_SCRIPT_PATH = path.resolve(__dirname, '..', '小雅爬爬爬.user.js');
const USER_SCRIPT_SOURCE = fs.readFileSync(USER_SCRIPT_PATH, 'utf8');

function extractSlice(source, startMarker, endMarker) {
    const startIdx = source.indexOf(startMarker);
    assert.ok(startIdx !== -1, `Could not locate ${startMarker} in userscript`);
    const endIdx = source.indexOf(endMarker, startIdx);
    assert.ok(endIdx !== -1, `Could not locate ${endMarker} after ${startMarker}`);
    return source.slice(startIdx, endIdx);
}

function loadHelpers() {
    const code = [
        extractSlice(USER_SCRIPT_SOURCE, 'function escapeHtml(value)', 'function loadCustomFilters()'),
        extractSlice(USER_SCRIPT_SOURCE, 'function treeEscapeHtml(value)', 'function treeShortId(id)'),
        extractSlice(USER_SCRIPT_SOURCE, 'function formatTextContent(text)', 'let downloadsContainer =')
    ].join('\n');
    const context = vm.createContext({
        console: { error() {}, warn() {}, log() {} },
        String,
        RegExp
    });
    vm.runInContext(code, context);
    return context;
}

test('escapeHtml and treeEscapeHtml escape &, <, >, ", and single quote', () => {
    const { escapeHtml, treeEscapeHtml } = loadHelpers();
    const raw = `<b data-x="1" data-y='2'>a & b</b>`;
    const expected = '&lt;b data-x=&quot;1&quot; data-y=&#39;2&#39;&gt;a &amp; b&lt;/b&gt;';
    assert.equal(escapeHtml(raw), expected);
    assert.equal(treeEscapeHtml(raw), expected);
    assert.equal(escapeHtml(null), '');
    assert.equal(escapeHtml(undefined), '');
    assert.equal(escapeHtml(0), '0');
});

test('formatTextContent escapes HTML across headings, numbered headings, bullets, and paragraphs', () => {
    const { formatTextContent } = loadHelpers();
    const input = [
        '一、<b data-xss-marker="h2">章节</b>',
        '1.<i data-xss-marker="h3">小节</i>',
        '①<u data-xss-marker="li1">要点</u>',
        '- <em data-xss-marker="li2">条目</em>',
        '<span data-xss-marker="p">正文 & "引号" \'单引号\'</span>'
    ].join('\n');
    const { formattedContent, characterCount } = formatTextContent(input);
    assert.equal(characterCount, input.length);
    assert.ok(!formattedContent.includes('<b '), 'h2 content must be escaped');
    assert.ok(!formattedContent.includes('<i '), 'h3 content must be escaped');
    assert.ok(!formattedContent.includes('<u '), 'circled list item must be escaped');
    assert.ok(!formattedContent.includes('<em '), 'bullet list item must be escaped');
    assert.ok(!formattedContent.includes('<span '), 'paragraph content must be escaped');
    assert.ok(formattedContent.includes('<h2>一、&lt;b data-xss-marker=&quot;h2&quot;&gt;章节&lt;/b&gt;</h2>'));
    assert.ok(formattedContent.includes('<h3>1.&lt;i data-xss-marker=&quot;h3&quot;&gt;小节&lt;/i&gt;</h3>'));
    assert.ok(formattedContent.includes('<li>①&lt;u data-xss-marker=&quot;li1&quot;&gt;要点&lt;/u&gt;</li>'));
    assert.ok(formattedContent.includes('<li>&lt;em data-xss-marker=&quot;li2&quot;&gt;条目&lt;/em&gt;</li>'));
    assert.ok(formattedContent.includes('<p>&lt;span data-xss-marker=&quot;p&quot;&gt;正文 &amp; &quot;引号&quot; &#39;单引号&#39;&lt;/span&gt;</p>'));
});

test('userscript syntax is valid and renderers use escapeHtml while preserving plain title/dataset', () => {
    assert.doesNotThrow(() => new vm.Script(USER_SCRIPT_SOURCE, { filename: '小雅爬爬爬.user.js' }));

    const createPreviewLinkSrc = extractSlice(USER_SCRIPT_SOURCE, 'function createPreviewLink(href, content)', 'function addPreviewLinkEventListeners(');
    assert.match(createPreviewLinkSrc, /\$\{escapeHtml\(content\)\}/);
    assert.match(createPreviewLinkSrc, /previewLink\.title = content;/);
    assert.match(createPreviewLinkSrc, /previewLink\.dataset\.filename = content;/);

    const updateTeacherInfoSrc = extractSlice(USER_SCRIPT_SOURCE, 'function updateTeacherInfo(teacherInfo)', 'function createDebuggerDisablerContainer(');
    assert.match(updateTeacherInfoSrc, /\$\{escapeHtml\(teacher\.nickname\)\}/);
    assert.match(updateTeacherInfoSrc, /\$\{escapeHtml\(teacher\.studentNumber\)\}/);

    const displayUserInfoSrc = extractSlice(USER_SCRIPT_SOURCE, 'function displayUserInfo(userInfo, resultsDiv)', 'function initContainers(');
    for (const field of ['loginName', 'nickname', 'realname', 'sex', 'email', 'phone', 'schoolName', 'qq']) {
        assert.match(displayUserInfoSrc, new RegExp(`escapeHtml\\(user\\.${field}\\s*\\|\\|\\s*"未知"\\)`));
    }

    const createInfoContentSrc = extractSlice(USER_SCRIPT_SOURCE, 'function createInfoContent(data)', 'function formatFileSize(');
    assert.match(createInfoContentSrc, /document\.createTreeWalker\(textContentDiv,\s*NodeFilter\.SHOW_TEXT\)/);
    assert.ok(createInfoContentSrc.includes("searchTerm.replace(/[.*+?^${}()|[\\]\\\\]/g, '\\\\$&')"));
});
