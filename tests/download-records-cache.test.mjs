import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const USER_SCRIPT_PATH = path.resolve(__dirname, '..', '小雅爬爬爬.user.js');
const USER_SCRIPT_SOURCE = fs.readFileSync(USER_SCRIPT_PATH, 'utf8');

function extractDownloadRecordsSection(source) {
    const startMarker = "const XY_DOWNLOADED_KEY = 'xy_downloaded_records_v1';";
    const endMarker = 'function xyUpdateSelectionCounts()';
    const startIdx = source.indexOf(startMarker);
    const endIdx = source.indexOf(endMarker, startIdx);
    assert.ok(startIdx !== -1, 'Could not locate XY_DOWNLOADED_KEY in userscript');
    assert.ok(endIdx !== -1, 'Could not locate xyUpdateSelectionCounts in userscript');
    return source.slice(startIdx, endIdx);
}

function createMockRow(resourceId, updatedAt = '2026-01-01T00:00:00Z') {
    const badges = [];
    const attrs = new Map();
    const linkAttrs = new Map([
        ['data-resource-id', String(resourceId)],
        ['data-updated-at', String(updatedAt)]
    ]);
    const nameRow = {
        badges,
        querySelectorAll(selector) {
            if (selector.includes('.file-downloaded-badge')) {
                return [...badges];
            }
            return [];
        },
        appendChild(el) {
            el.remove = () => {
                const idx = badges.indexOf(el);
                if (idx !== -1) badges.splice(idx, 1);
            };
            badges.push(el);
            return el;
        }
    };
    const row = {
        isConnected: true,
        attrs,
        nameRow,
        setAttribute(k, v) {
            attrs.set(k, String(v));
        },
        getAttribute(k) {
            return attrs.has(k) ? attrs.get(k) : null;
        },
        querySelector(selector) {
            if (selector === 'a.download-link') return link;
            if (selector === '.file-name-row') return nameRow;
            return null;
        }
    };
    const link = {
        getAttribute(k) {
            return linkAttrs.has(k) ? linkAttrs.get(k) : null;
        },
        closest(selector) {
            return selector === '.file-item' ? row : null;
        }
    };
    return row;
}

function createSandbox({ initialStore = {}, throwOnStorage = false, rowCount = 200 } = {}) {
    const store = new Map(Object.entries(initialStore));
    const stats = {
        getItemCalls: 0,
        setItemCalls: 0,
        jsonParseCalls: 0,
        jsonStringifyCalls: 0,
        querySelectorAllFileItemCalls: 0,
        querySelectorFallbackCalls: 0
    };
    const listeners = new Map();
    const rows = [];
    for (let i = 1; i <= rowCount; i++) {
        rows.push(createMockRow(`res_${i}`, '2026-01-01T00:00:00Z'));
    }

    const trackedJSON = {
        parse(...args) {
            stats.jsonParseCalls++;
            return JSON.parse(...args);
        },
        stringify(...args) {
            stats.jsonStringifyCalls++;
            return JSON.stringify(...args);
        }
    };

    const localStorage = {
        getItem(key) {
            stats.getItemCalls++;
            if (throwOnStorage) throw new Error('SecurityError: localStorage unavailable');
            return store.has(key) ? store.get(key) : null;
        },
        setItem(key, value) {
            stats.setItemCalls++;
            if (throwOnStorage) throw new Error('QuotaExceededError: localStorage quota exceeded');
            store.set(key, String(value));
        },
        removeItem(key) {
            store.delete(key);
        },
        clear() {
            store.clear();
        }
    };

    const document = {
        createElement(tag) {
            return { tagName: tag.toUpperCase(), className: '', title: '', innerHTML: '' };
        },
        querySelectorAll(selector) {
            if (selector === '#download_list .file-item') {
                stats.querySelectorAllFileItemCalls++;
                return rows.filter(r => r.isConnected);
            }
            return [];
        },
        querySelector(selector) {
            stats.querySelectorFallbackCalls++;
            const match = selector.match(/data-resource-id="([^"]+)"/);
            if (!match) return null;
            const targetId = match[1].replace(/\\(["\\])/g, '$1');
            const found = rows.find(
                r => r.isConnected && r.querySelector('a.download-link').getAttribute('data-resource-id') === targetId
            );
            return found ? found.querySelector('a.download-link') : null;
        }
    };

    const window = {
        addEventListener(type, fn) {
            if (!listeners.has(type)) listeners.set(type, []);
            listeners.get(type).push(fn);
        },
        dispatchEvent(type, event) {
            for (const fn of listeners.get(type) || []) {
                fn(event);
            }
        }
    };

    const context = vm.createContext({
        console: { warn() {}, log() {}, error() {} },
        localStorage,
        document,
        window,
        JSON: trackedJSON,
        Date,
        Map,
        Set,
        Object,
        Array,
        Math,
        Number,
        String,
        setTimeout,
        clearTimeout,
        currentResourcesGroupId: 'course_target',
        getGroupIdFromUrl: () => 'course_target',
        xyIcon: (name) => `<i data-icon="${name}"></i>`
    });

    const section = extractDownloadRecordsSection(USER_SCRIPT_SOURCE);
    vm.runInContext(section, context);

    return { context, stats, store, rows, window };
}

function buildSeedRecords(courseCount = 50, filesPerCourse = 40) {
    const data = {};
    const baseTs = Date.UTC(2026, 0, 1);
    for (let c = 1; c <= courseCount; c++) {
        const gKey = c === courseCount ? 'course_target' : `course_${c}`;
        data[gKey] = {};
        for (let f = 1; f <= filesPerCourse; f++) {
            data[gKey][`res_${f}`] = {
                updatedAt: '2026-01-01T00:00:00Z',
                downloadedAt: baseTs + c * 1000 + f
            };
        }
    }
    return data;
}

test('200-file read loops execute at most one localStorage.getItem and one JSON.parse', () => {
    const seed = buildSeedRecords(50, 40);
    const { context, stats } = createSandbox({
        initialStore: { xy_downloaded_records_v1: JSON.stringify(seed) }
    });

    // Simulate parseContent (200 files) + hpApplyItems (50 hidden) + handleSelectUndownloaded (200 visible)
    for (let i = 1; i <= 200; i++) {
        const status = context.xyGetDownloadStatus('course_target', `res_${i}`, '2026-01-01T00:00:00Z');
        assert.equal(status, i <= 40 ? 'downloaded' : 'none');
    }
    for (let i = 201; i <= 250; i++) {
        assert.equal(context.xyGetDownloadStatus('course_target', `res_${i}`, '2026-01-01T00:00:00Z'), 'none');
    }
    for (let i = 1; i <= 200; i++) {
        const status = context.xyGetDownloadStatus('course_target', `res_${i}`, '2026-01-01T00:00:00Z');
        assert.equal(status, i <= 40 ? 'downloaded' : 'none');
    }

    assert.equal(stats.getItemCalls, 1, 'Expected exactly 1 localStorage.getItem across all read loops');
    assert.equal(stats.jsonParseCalls, 1, 'Expected exactly 1 JSON.parse across all read loops');
});

test('200-file ZIP batch completion performs 1 stringify, 1 setItem, and 0 full DOM scans', () => {
    const seed = buildSeedRecords(50, 40);
    const { context, stats, store, rows } = createSandbox({
        initialStore: { xy_downloaded_records_v1: JSON.stringify(seed) },
        rowCount: 200
    });

    context.xyClearDownloadListRowIndex();
    for (let i = 0; i < rows.length; i++) {
        context.xyIndexDownloadListRow(`res_${i + 1}`, rows[i]);
    }

    const succeededFiles = Array.from({ length: 200 }, (_, idx) => ({
        resourceId: `res_${idx + 1}`,
        updatedAt: '2026-01-02T00:00:00Z'
    }));

    context.xyMarkResourcesDownloadedBatch('course_target', succeededFiles);

    assert.equal(stats.jsonParseCalls, 1, 'Expected at most 1 JSON.parse to warm the cache');
    assert.equal(stats.jsonStringifyCalls, 1, 'Expected exactly 1 JSON.stringify for batch');
    assert.equal(stats.setItemCalls, 1, 'Expected exactly 1 localStorage.setItem for batch');
    assert.equal(stats.querySelectorAllFileItemCalls, 0, 'Must not scan #download_list .file-item');
    assert.equal(stats.querySelectorFallbackCalls, 0, 'Indexed rows must resolve in O(1) without fallback');

    for (const row of rows) {
        assert.equal(row.getAttribute('data-dl-status'), 'downloaded');
        assert.equal(row.nameRow.badges.length, 1);
        assert.equal(row.nameRow.badges[0].className, 'file-downloaded-badge');
    }

    const persisted = JSON.parse(store.get('xy_downloaded_records_v1'));
    assert.equal(Object.keys(persisted.course_target).length, 200);
    assert.equal(persisted.course_target.res_200.updatedAt, '2026-01-02T00:00:00Z');
});

test('single-file mark persists immediately; deferred bulk mark coalesces writes and flushes on pagehide/beforeunload', async () => {
    const { context, stats, store, rows, window } = createSandbox({ rowCount: 10 });
    for (let i = 0; i < rows.length; i++) {
        context.xyIndexDownloadListRow(`res_${i + 1}`, rows[i]);
    }

    // Immediate single-file mark
    context.xyMarkResourceDownloaded('course_target', 'res_1', '2026-01-01T00:00:00Z');
    assert.equal(stats.setItemCalls, 1);
    assert.equal(rows[0].getAttribute('data-dl-status'), 'downloaded');

    // Rapid deferred bulk download completions
    for (let i = 2; i <= 6; i++) {
        context.xyMarkResourceDownloaded('course_target', `res_${i}`, '2026-01-01T00:00:00Z', { deferred: true });
        assert.equal(rows[i - 1].getAttribute('data-dl-status'), 'downloaded');
    }
    assert.equal(stats.setItemCalls, 1, 'Deferred writes should not flush synchronously before timer/unload');

    // Trigger pagehide -> must flush synchronously
    window.dispatchEvent('pagehide', {});
    assert.equal(stats.setItemCalls, 2, 'pagehide must flush pending dirty records synchronously');
    let persisted = JSON.parse(store.get('xy_downloaded_records_v1'));
    assert.equal(Object.keys(persisted.course_target).length, 6);

    // Another deferred batch -> should coalesce via timer
    for (let i = 7; i <= 10; i++) {
        context.xyMarkResourceDownloaded('course_target', `res_${i}`, '2026-01-01T00:00:00Z', { deferred: true });
    }
    assert.equal(stats.setItemCalls, 2);
    await new Promise(resolve => setTimeout(resolve, 160));
    assert.equal(stats.setItemCalls, 3, 'Debounced timer should flush all 4 deferred writes in 1 setItem');
    persisted = JSON.parse(store.get('xy_downloaded_records_v1'));
    assert.equal(Object.keys(persisted.course_target).length, 10);

    // Trigger beforeunload when clean -> no extra write
    window.dispatchEvent('beforeunload', {});
    assert.equal(stats.setItemCalls, 3);
});

test('cross-tab storage event invalidates in-memory cache', () => {
    const initial = { course_target: { res_1: { updatedAt: '2026-01-01T00:00:00Z', downloadedAt: 1000 } } };
    const { context, stats, store, window } = createSandbox({
        initialStore: { xy_downloaded_records_v1: JSON.stringify(initial) }
    });

    assert.equal(context.xyGetDownloadStatus('course_target', 'res_1', '2026-01-01T00:00:00Z'), 'downloaded');
    assert.equal(context.xyGetDownloadStatus('course_target', 'res_2', '2026-01-01T00:00:00Z'), 'none');
    assert.equal(stats.jsonParseCalls, 1);

    // Simulate Tab A writing a new record and Tab B receiving a storage event
    const updated = {
        course_target: {
            res_1: { updatedAt: '2026-01-01T00:00:00Z', downloadedAt: 1000 },
            res_2: { updatedAt: '2026-01-01T00:00:00Z', downloadedAt: 2000 }
        }
    };
    store.set('xy_downloaded_records_v1', JSON.stringify(updated));

    // Unrelated key must NOT invalidate cache
    window.dispatchEvent('storage', { key: 'unrelated_key' });
    assert.equal(context.xyGetDownloadStatus('course_target', 'res_2', '2026-01-01T00:00:00Z'), 'none');
    assert.equal(stats.jsonParseCalls, 1);

    // Matching key invalidates cache
    window.dispatchEvent('storage', { key: 'xy_downloaded_records_v1' });
    assert.equal(context.xyGetDownloadStatus('course_target', 'res_2', '2026-01-01T00:00:00Z'), 'downloaded');
    assert.equal(stats.jsonParseCalls, 2);

    // localStorage.clear() in another tab dispatches event.key === null
    store.clear();
    window.dispatchEvent('storage', { key: null });
    assert.equal(context.xyGetDownloadStatus('course_target', 'res_2', '2026-01-01T00:00:00Z'), 'none');
    assert.equal(stats.jsonParseCalls, 2); // raw is null, so no JSON.parse needed
});

test('detached or unindexed row falls back safely to document.querySelector', () => {
    const { context, stats, rows } = createSandbox({ rowCount: 3 });

    // Index a detached row for res_1, leave res_2 unindexed
    const staleRow = createMockRow('res_1', '2026-01-01T00:00:00Z');
    staleRow.isConnected = false;
    context.xyIndexDownloadListRow('res_1', staleRow);

    context.xyMarkResourceDownloaded('course_target', 'res_1', '2026-01-01T00:00:00Z');
    assert.equal(stats.querySelectorFallbackCalls, 1);
    assert.equal(rows[0].getAttribute('data-dl-status'), 'downloaded');
    assert.equal(staleRow.getAttribute('data-dl-status'), null);

    // Second refresh of res_1 should hit the re-indexed live row with no fallback
    context.xyRefreshRowDownloadBadge('res_1', 'course_target');
    assert.equal(stats.querySelectorFallbackCalls, 1);

    // Unindexed res_2 falls back once and updates badge
    context.xyMarkResourceDownloaded('course_target', 'res_2', '2026-01-01T00:00:00Z');
    assert.equal(stats.querySelectorFallbackCalls, 2);
    assert.equal(rows[1].getAttribute('data-dl-status'), 'downloaded');
});

test('60-course pruning, updated status detection, and storage error resilience are preserved', () => {
    const seed = buildSeedRecords(62, 2);
    const { context, store } = createSandbox({
        initialStore: { xy_downloaded_records_v1: JSON.stringify(seed) }
    });

    // Status detection: updated vs downloaded vs none
    assert.equal(context.xyGetDownloadStatus('course_target', 'res_1', '2026-01-01T00:00:00Z'), 'downloaded');
    assert.equal(context.xyGetDownloadStatus('course_target', 'res_1', '2026-02-01T00:00:00Z'), 'updated');
    assert.equal(context.xyGetDownloadStatus('course_target', 'missing', '2026-01-01T00:00:00Z'), 'none');

    // Batch write prunes to 60 courses
    context.xyMarkResourcesDownloadedBatch('course_new', [{ resourceId: 'res_1', updatedAt: '2026-03-01T00:00:00Z' }]);
    const persisted = JSON.parse(store.get('xy_downloaded_records_v1'));
    assert.equal(Object.keys(persisted).length, 60);
    assert.ok(persisted.course_new, 'Newest course should be retained');
    assert.equal(persisted.course_1, undefined, 'Oldest course should be pruned');

    // Private browsing / quota error resilience
    const errSandbox = createSandbox({ throwOnStorage: true, rowCount: 2 });
    errSandbox.context.xyIndexDownloadListRow('res_1', errSandbox.rows[0]);
    assert.doesNotThrow(() => {
        assert.equal(errSandbox.context.xyGetDownloadStatus('g1', 'res_1', '2026-01-01T00:00:00Z'), 'none');
        errSandbox.context.xyMarkResourceDownloaded('g1', 'res_1', '2026-01-01T00:00:00Z');
        assert.equal(errSandbox.context.xyGetDownloadStatus('g1', 'res_1', '2026-01-01T00:00:00Z'), 'downloaded');
        assert.equal(errSandbox.rows[0].getAttribute('data-dl-status'), 'downloaded');
    });
});

test('userscript wires parseContent, hpApplyItems, processDownloadQueue, and exportToZip correctly', () => {
    assert.match(USER_SCRIPT_SOURCE, /download_list\.innerHTML = '';\s*\n\s*xyClearDownloadListRowIndex\(\);/);
    assert.match(USER_SCRIPT_SOURCE, /const fileItem = createFileItem\(resource\);\s*\n\s*xyIndexDownloadListRow\(resource\.id, fileItem\);/);
    assert.match(USER_SCRIPT_SOURCE, /xyIndexDownloadListRow\(item\.id, row\);/);
    assert.match(USER_SCRIPT_SOURCE, /xyMarkResourceDownloaded\(currentResourcesGroupId \|\| getGroupIdFromUrl\(\), file\.resourceId, file\.updatedAt, \{ deferred: true \}\);/);
    assert.match(USER_SCRIPT_SOURCE, /xyMarkResourcesDownloadedBatch\(gid, succeededFiles\);/);
});
