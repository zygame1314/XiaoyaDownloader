// ==UserScript==
// @name        小雅爬爬爬
// @match       https://*.ai-augmented.com/*
// @grant       none
// @require     https://cdn.jsdmirror.com/ajax/libs/jszip/3.10.1/jszip.min.js
// @description 🚀 小雅平台课件下载利器！批量下载、排序、筛选、导出等一应俱全！更多功能等你发掘！
// @license     MIT
// @author      Yi
// @version     2.0.6
// @icon        https://www.ai-augmented.com/static/logo3.1dbbea8f.png
// @homepageURL https://xiaoya.zygame1314.com
// @supportURL  https://xiaoya.zygame1314.com
// ==/UserScript==

var isProgressBarVisible = true;
var styleSheet = document.createElement('style');
styleSheet.type = 'text/css';
styleSheet.innerText = `
    body,
    body * {
        font-family: 'Microsoft YaHei', 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif !important;
    }
    .custom-checkbox {
        appearance: none;
        width: 25px;
        height: 25px;
        background-color: #fff;
        border: 2px solid #ffa500;
        border-radius: 50%;
        margin-right: 10px;
        cursor: pointer;
        position: relative;
        transition: all 0.3s ease;
        overflow: hidden;
    }
    .custom-checkbox::before {
        content: '';
        position: absolute;
        top: 50%;
        left: 50%;
        transform: translate(-50%, -50%) scale(0);
        width: 15px;
        height: 15px;
        background-color: #ffa500;
        border-radius: 50%;
        transition: all 0.3s ease;
    }
    .custom-checkbox:checked::before {
        transform: translate(-50%, -50%) scale(1);
    }
    .custom-checkbox:checked {
        border-color: #ff8c00;
        animation: rotate 0.5s ease;
    }
    .glowing-text {
        background: linear-gradient(90deg, #ffa500, #ff8c00, #ffa500);
        background-size: 200% 100%;
        animation: flowingGradient 3s ease infinite;
        -webkit-background-clip: text;
        -webkit-text-fill-color: transparent;
    }
    @keyframes flowingGradient {
        0% { background-position: 0% 50%; }
        50% { background-position: 100% 50%; }
        100% { background-position: 0% 50%; }
    }
    @keyframes slideInFade {
        from {
            opacity: 0;
            transform: translateY(-20px);
        }
        to {
            opacity: 1;
            transform: translateY(0);
        }
    }
    @keyframes slideOutFade {
        from {
            opacity: 1;
            transform: translateY(0);
        }
        to {
            opacity: 0;
            transform: translateY(20px);
        }
    }
    .new-history-item {
        animation: slideInFade 0.5s ease-out forwards;
    }
    .remove-history-item {
        animation: slideOutFade 0.5s ease-in forwards;
    }
    @keyframes fadeIn {
        from { opacity: 0; transform: translate(-50%, -50%) scale(0.9); }
        to { opacity: 1; transform: translate(-50%, -50%) scale(1); }
    }
    @keyframes fadeOut {
        from { opacity: 1; transform: scale(1); }
        to { opacity: 0; transform: scale(0.9); }
    }
    .popup-show {
        animation: fadeIn 0.3s ease-out forwards;
    }
    .popup-hide {
        animation: fadeOut 0.3s ease-in forwards;
    }
    @keyframes glowPulse {
        0% {
            box-shadow: 0 0 5px #fcbb34;
        }
        50% {
            box-shadow: 0 0 15px #fcbb34, 0 0 20px #f0932b;
        }
        100% {
            box-shadow: 0 0 5px #fcbb34;
        }
    }
    #teacherInfoContainer, #userSearchContainer {
        .title {
            color: #333;
            border-bottom: 2px solid #fcbb34;
            padding-bottom: 10px;
            margin-bottom: 15px;
        }
        .teacher-list, .user-info {
            list-style-type: none;
            padding: 0;
        }
        .teacher-item, .user-info p {
            background-color: #fff;
            margin-bottom: 10px;
            padding: 10px;
            border-radius: 5px;
            display: flex;
            justify-content: space-between;
            align-items: center;
            transition: all 0.3s ease;
        }
        .teacher-item:hover, .user-info p:hover {
            background-color: #FFE0B2;
            transform: translateX(5px);
        }
        .teacher-name, .user-info strong {
            font-weight: bold;
            color: #e69b00;
        }
        .teacher-number {
            color: #757575;
            font-size: 0.9em;
        }
        .loading, .no-data {
            text-align: center;
            color: #757575;
        }
        .dot {
            animation: blink 1s infinite;
        }
        @keyframes blink {
            0% { opacity: 0; }
            50% { opacity: 1; }
            100% { opacity: 0; }
        }
        .search-teacher-input {
            width: 200px;
            padding: 8px;
            border: 1px solid #FFD180;
            border-radius: 4px;
            margin-bottom: 10px;
        }
        .search-teacher-button {
            padding: 8px 12px;
            border: none;
            border-radius: 4px;
            background-color: #fcbb34;
            color: #fff;
            cursor: pointer;
            transition: background-color 0.3s ease;
        }
        .search-teacher-button:hover {
            background-color: #e69b00;
        }
        .search-teacher-results {
            margin-top: 10px;
            border: 1px solid #FFD180;
            padding: 10px;
            border-radius: 4px;
            background-color: #fff;
        }
        .search-teacher-hint {
            color: #757575;
            font-style: italic;
            text-align: center;
            margin-top: 10px;
        }
    }
    .failed-file {
        background-color: #ffeeee;
        padding: 5px;
        margin: 5px 0;
        border-radius: 5px;
    }
    .retry-btn {
        margin-left: 10px;
        padding: 2px 5px;
        background-color: #f0f0f0;
        border: 1px solid #ccc;
        border-radius: 3px;
        cursor: pointer;
    }
    .retry-btn:hover {
        background-color: #e0e0e0;
    }
    .failed-file {
        opacity: 0;
        transform: translateX(20px);
        transition: opacity 0.3s ease, transform 0.3s ease;
    }
    .custom-select {
        position: relative;
        font-family: 'Microsoft YaHei', sans-serif;
        flex: 1;
        margin-right: 10px;
        z-index: 10000;
    }
    .custom-select select {
        display: none;
    }
    .select-selected {
        background-color: white;
        border: 2px solid #ffa500;
        border-radius: 20px;
        padding: 0 40px 0 15px;
        height: 38px;
        line-height: 38px;
        cursor: pointer;
        user-select: none;
        font-size: 14px;
        font-weight: bold;
        color: #ffa500;
        transition: all 0.3s ease;
        display: flex;
        align-items: center;
    }
    .select-selected:after {
        position: absolute;
        content: "";
        top: 50%;
        right: 15px;
        width: 0;
        height: 0;
        border: 6px solid transparent;
        border-color: #ffa500 transparent transparent transparent;
        transition: all 0.3s ease;
        transform: translateY(-50%);
    }
    .select-selected.select-arrow-active {
        border-radius: 20px 20px 0 0;
        border-bottom-color: transparent;
    }
    .select-selected.select-arrow-active:after {
        border-color: transparent transparent #ffa500 transparent;
        top: 50%;
        transform: translateY(-25%);
    }
    .select-items div,.select-selected {
        font-weight: bold;
        color: #ffa500;
        padding: 8px 15px;
        cursor: pointer;
        user-select: none;
    }
    .select-items {
        position: absolute;
        background-color: white;
        top: 100%;
        left: 0;
        right: 0;
        z-index: 10001;
        border: 2px solid #ffa500;
        border-top: none;
        border-radius: 0 0 20px 20px;
        max-height: 200px;
        overflow-y: auto;
        box-shadow: 0 4px 8px rgba(255, 165, 0, 0.2);
        margin-top: -2px;
    }
    .select-hide {
        display: none;
    }
    .select-items div {
        padding: 8px 15px;
        display: flex;
        align-items: center;
        min-height: 38px;
        box-sizing: border-box;
    }
    .select-items div:hover, .same-as-selected {
        background-color: rgba(255, 165, 0, 0.2);
    }
    .select-selected:hover, .custom-select:focus-within .select-selected {
        border-color: #ff8c00;
        box-shadow: 0 0 8px rgba(255, 165, 0, 0.5);
    }
    .select-items::-webkit-scrollbar {
        width: 8px;
    }
    .select-items::-webkit-scrollbar-track {
        background: #f1f1f1;
        border-radius: 0 0 20px 0;
    }
    .select-items::-webkit-scrollbar-thumb {
        background: #ffa500;
        border-radius: 10px;
    }
    .select-items::-webkit-scrollbar-thumb:hover {
        background: #ff8c00;
    }
    .select-items div:last-child {
        border-radius: 0 0 18px 18px;
    }
`;
document.head.appendChild(styleSheet);
(function ensureXyIconFont() {
    if (document.getElementById('xy-icon-font')) return;
    const link = document.createElement('link');
    link.id = 'xy-icon-font';
    link.rel = 'stylesheet';
    link.href = 'https://cdn.jsdmirror.com/ajax/libs/font-awesome/6.7.2/css/all.min.css';
    link.onerror = () => {
        link.onerror = null;
        link.href = 'https://cdn.jsdmirror.com/npm/@fortawesome/fontawesome-free@6.7.2/css/all.min.css';
    };
    document.head.appendChild(link);
    const iconStyle = document.createElement('style');
    iconStyle.id = 'xy-icon-base';
    iconStyle.textContent = `
        .xy-icon,
        i.fa-solid {
            font-family: "Font Awesome 6 Free" !important;
            font-weight: 900 !important;
            display: inline-flex;
            align-items: center;
            justify-content: center;
            line-height: 1;
            vertical-align: -0.125em;
        }
    `;
    document.head.appendChild(iconStyle);
})();
function xyIcon(name, className = '') {
    return `<i class="fa-solid fa-${name} xy-icon${className ? ' ' + className : ''}" aria-hidden="true"></i>`;
}
function escapeHtml(value) {
    return String(value == null ? '' : value)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}
function loadCustomFilters() {
    try {
        const savedFilters = localStorage.getItem('customQuickFilters');
        if (savedFilters) {
            const parsedFilters = JSON.parse(savedFilters);
            if (Array.isArray(parsedFilters) && parsedFilters.length === window.quickFilters.length) {
                return parsedFilters;
            }
        }
    } catch (error) {
        console.error('加载自定义过滤器时出错:', error);
    }
    return null;
}
let course_resources;
let currentResourcesGroupId = null;
let courseVisitData;
let failedContainer;
let failedToggleButton;
let noErrorsMessage;
let historyPopup = null;
let isEasterEggActivated = false;
let downloadHistory = [];
window.currentSearchKeyword = '';
window.currentFilterCategory = '';
window.quickFilters = [
    { label: "全部", value: "" },
    { label: "文档", value: "doc,docx,pdf,txt,odt,rtf,html,htm,xls,xlsx,ppt,pptx,odp,xmind" },
    { label: "图片", value: "jpg,jpeg,png,gif,bmp,tiff,svg,webp,tif" },
    { label: "音频", value: "mp3,wav,ogg,flac,aac,m4a,wma,aiff,ape,midi" },
    { label: "代码", value: "py,cpp,java,js,ts,cs,php,rb,go,swift,kt,c,h,sh,bat,json,xml,yaml,yml,sql,css,scss,less" },
    { label: "压缩包", value: "zip,rar,7z,gz,bz2,tar" }
];
const hostname = window.location.hostname;
const savedFilters = loadCustomFilters();
if (savedFilters) {
    window.quickFilters = savedFilters;
}
function isVideoFile(mimetype, resourceName) {
    const videoExtensions = [
        'mp4', 'avi', 'mov', 'wmv', 'flv', 'mkv', 'webm', 'm4v',
        'mpeg', 'mpg', '3gp', 'vob', 'ogv', 'divx', 'rm', 'rmvb', 'f4v'
    ];
    if (typeof mimetype === 'string' && mimetype.startsWith('video/')) {
        return true;
    }
    if (typeof resourceName === 'string') {
        const parts = resourceName.split('.');
        if (parts.length > 1) {
            const extension = parts.pop().toLowerCase();
            if (videoExtensions.includes(extension)) {
                return true;
            }
        }
    }
    return false;
}
function isStreamUrl(url) {
    return typeof url === 'string' && /\.m3u8(\?|$)/i.test(url);
}
function getFileExtension(name) {
    const match = String(name || '').trim().match(/\.([A-Za-z0-9]{1,6})$/);
    return match ? match[1].toLowerCase() : '';
}
function guessExtensionFromUrl(url) {
    const path = String(url || '').split(/[?#]/)[0];
    return getFileExtension(path);
}
function isVideoNode(node) {
    if (!node) return false;
    if (Number(node.type) === 9) return true;
    const resource = node.resource || {};
    if (node.video_id || resource.video_id) return true;
    return isVideoFile(node.mimetype || resource.mimetype, node.name);
}
function ensureFileName(name, url, isVideo) {
    const base = String(name || '').trim() || '未命名文件';
    if (getFileExtension(base)) return base;
    const fromUrl = guessExtensionFromUrl(url);
    if (fromUrl) return `${base}.${fromUrl}`;
    if (isVideo) return `${base}.mp4`;
    return base;
}
function handleStreamUrl(url, name) {
    showNotification(`《${name}》仅提供 M3U8 流地址，已尝试复制到剪贴板`, 'info');
    if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(url).catch(() => { });
    }
}
const XY_DOWNLOADED_KEY = 'xy_downloaded_records_v1';
const XY_DOWNLOADED_FLUSH_DELAY_MS = 100;
let xyDownloadedRecordsCache = null;
let xyDownloadedRecordsDirty = false;
let xyDownloadedFlushTimer = null;
const xyDownloadListRowIndex = new Map();
function xyResetDownloadedRecordsCache() {
    xyDownloadedRecordsCache = null;
    xyDownloadedRecordsDirty = false;
    if (xyDownloadedFlushTimer !== null) {
        clearTimeout(xyDownloadedFlushTimer);
        xyDownloadedFlushTimer = null;
    }
}
function xyLoadDownloadedRecords() {
    if (xyDownloadedRecordsCache !== null) {
        return xyDownloadedRecordsCache;
    }
    try {
        const raw = localStorage.getItem(XY_DOWNLOADED_KEY);
        const parsed = raw ? JSON.parse(raw) : {};
        xyDownloadedRecordsCache = parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : {};
    } catch {
        xyDownloadedRecordsCache = {};
    }
    return xyDownloadedRecordsCache;
}
function xySaveDownloadedRecords(records) {
    xyDownloadedRecordsCache = records && typeof records === 'object' && !Array.isArray(records) ? records : {};
    xyDownloadedRecordsDirty = false;
    if (xyDownloadedFlushTimer !== null) {
        clearTimeout(xyDownloadedFlushTimer);
        xyDownloadedFlushTimer = null;
    }
    try {
        const groupIds = Object.keys(xyDownloadedRecordsCache);
        if (groupIds.length > 60) {
            groupIds
                .sort((a, b) => {
                    const maxA = Math.max(0, ...Object.values(xyDownloadedRecordsCache[a] || {}).map(v => v?.downloadedAt || 0));
                    const maxB = Math.max(0, ...Object.values(xyDownloadedRecordsCache[b] || {}).map(v => v?.downloadedAt || 0));
                    return maxB - maxA;
                })
                .slice(60)
                .forEach(id => delete xyDownloadedRecordsCache[id]);
        }
        localStorage.setItem(XY_DOWNLOADED_KEY, JSON.stringify(xyDownloadedRecordsCache));
    } catch (e) {
        console.warn('保存已下载记录失败:', e);
    }
}
function xyFlushDownloadedRecords() {
    if (xyDownloadedFlushTimer !== null) {
        clearTimeout(xyDownloadedFlushTimer);
        xyDownloadedFlushTimer = null;
    }
    if (!xyDownloadedRecordsDirty || xyDownloadedRecordsCache === null) return;
    xySaveDownloadedRecords(xyDownloadedRecordsCache);
}
function xyScheduleDownloadedRecordsFlush() {
    xyDownloadedRecordsDirty = true;
    if (xyDownloadedFlushTimer !== null) {
        clearTimeout(xyDownloadedFlushTimer);
    }
    xyDownloadedFlushTimer = setTimeout(() => {
        xyDownloadedFlushTimer = null;
        xyFlushDownloadedRecords();
    }, XY_DOWNLOADED_FLUSH_DELAY_MS);
}
if (typeof window !== 'undefined' && typeof window.addEventListener === 'function') {
    window.addEventListener('storage', (event) => {
        if (!event || event.key === null || event.key === XY_DOWNLOADED_KEY) {
            xyResetDownloadedRecordsCache();
        }
    });
    window.addEventListener('pagehide', xyFlushDownloadedRecords);
    window.addEventListener('beforeunload', xyFlushDownloadedRecords);
}
function xyParseTimestamp(value) {
    if (!value) return NaN;
    const num = Number(value);
    if (!Number.isNaN(num) && num > 0) return num;
    const parsed = Date.parse(String(value));
    return Number.isNaN(parsed) ? NaN : parsed;
}
function xyGetDownloadStatus(groupId, resourceId, updatedAt) {
    if (!groupId || !resourceId) return 'none';
    const records = xyLoadDownloadedRecords();
    const rec = records[String(groupId)]?.[String(resourceId)];
    if (!rec) return 'none';
    const remoteRaw = String(updatedAt || '').trim();
    const savedRaw = String(rec.updatedAt || '').trim();
    if (remoteRaw && savedRaw && remoteRaw !== savedRaw) {
        const remoteTs = xyParseTimestamp(remoteRaw);
        const savedTs = xyParseTimestamp(savedRaw);
        if (!Number.isNaN(remoteTs) && !Number.isNaN(savedTs)) {
            if (remoteTs > savedTs) return 'updated';
        } else {
            return 'updated';
        }
    }
    return 'downloaded';
}
function xyRenderDownloadBadge(nameRow, status) {
    if (!nameRow) return;
    nameRow.querySelectorAll('.file-downloaded-badge, .file-updated-badge').forEach(el => el.remove());
    if (status === 'downloaded') {
        const badge = document.createElement('span');
        badge.className = 'file-downloaded-badge';
        badge.title = '已下载过该课件';
        badge.innerHTML = `${xyIcon('check')}<span>已下载</span>`;
        nameRow.appendChild(badge);
    } else if (status === 'updated') {
        const badge = document.createElement('span');
        badge.className = 'file-updated-badge';
        badge.title = '该课件在您上次下载后有更新';
        badge.innerHTML = `${xyIcon('arrows-rotate')}<span>已更新</span>`;
        nameRow.appendChild(badge);
    }
}
function xyClearDownloadListRowIndex() {
    xyDownloadListRowIndex.clear();
}
function xyIndexDownloadListRow(resourceId, row) {
    if (resourceId == null || resourceId === '' || !row) return;
    xyDownloadListRowIndex.set(String(resourceId), row);
}
function xyGetDownloadListRow(resourceId) {
    if (resourceId == null || resourceId === '') return null;
    const key = String(resourceId);
    const cached = xyDownloadListRowIndex.get(key);
    if (cached && cached.isConnected) {
        return cached;
    }
    if (cached) {
        xyDownloadListRowIndex.delete(key);
    }
    if (typeof document === 'undefined' || typeof document.querySelector !== 'function') {
        return null;
    }
    const escapedKey = typeof CSS !== 'undefined' && typeof CSS.escape === 'function'
        ? CSS.escape(key)
        : key.replace(/["\\]/g, '\\$&');
    const link = document.querySelector(`#download_list .file-item a.download-link[data-resource-id="${escapedKey}"]`);
    const row = link ? link.closest('.file-item') : null;
    if (row) {
        xyDownloadListRowIndex.set(key, row);
        return row;
    }
    return null;
}
function xyRefreshRowDownloadBadge(resourceId, groupId, precomputedStatus) {
    if (!resourceId) return;
    const row = xyGetDownloadListRow(resourceId);
    if (!row) return;
    let status = precomputedStatus;
    if (status === undefined) {
        const gid = groupId || currentResourcesGroupId || getGroupIdFromUrl();
        const link = row.querySelector('a.download-link');
        const updatedAt = link ? (link.getAttribute('data-updated-at') || '') : '';
        status = xyGetDownloadStatus(gid, resourceId, updatedAt);
    }
    row.setAttribute('data-dl-status', status);
    const nameRow = row.querySelector('.file-name-row');
    xyRenderDownloadBadge(nameRow, status);
}
function xyMarkResourceDownloaded(groupId, resourceId, updatedAt, options) {
    const gid = groupId || currentResourcesGroupId || getGroupIdFromUrl();
    if (!gid || !resourceId) return;
    const records = xyLoadDownloadedRecords();
    const gKey = String(gid);
    if (!records[gKey] || typeof records[gKey] !== 'object') {
        records[gKey] = {};
    }
    records[gKey][String(resourceId)] = {
        updatedAt: String(updatedAt || ''),
        downloadedAt: Date.now()
    };
    if (options && options.deferred) {
        xyScheduleDownloadedRecordsFlush();
    } else {
        xySaveDownloadedRecords(records);
    }
    xyRefreshRowDownloadBadge(resourceId, gid, 'downloaded');
}
function xyMarkResourcesDownloadedBatch(groupId, items) {
    const gid = groupId || currentResourcesGroupId || getGroupIdFromUrl();
    if (!gid || !Array.isArray(items) || items.length === 0) return;
    const records = xyLoadDownloadedRecords();
    const gKey = String(gid);
    if (!records[gKey] || typeof records[gKey] !== 'object') {
        records[gKey] = {};
    }
    const now = Date.now();
    const updatedIds = [];
    for (const item of items) {
        if (!item) continue;
        const resourceId = item.resourceId ?? item.id;
        if (!resourceId) continue;
        const updatedAt = item.updatedAt ?? item.updated_at ?? '';
        records[gKey][String(resourceId)] = {
            updatedAt: String(updatedAt || ''),
            downloadedAt: now
        };
        updatedIds.push(resourceId);
    }
    if (updatedIds.length === 0) return;
    xySaveDownloadedRecords(records);
    for (const resourceId of updatedIds) {
        xyRefreshRowDownloadBadge(resourceId, gid, 'downloaded');
    }
}
function xyUpdateSelectionCounts() {
    const checked = document.querySelectorAll("#download_list .file-item input[type='checkbox'][data-visible='true']:checked").length;
    const bulkBtn = document.getElementById('bulkDownloadButton');
    if (bulkBtn) {
        bulkBtn.innerHTML = `<span style="font-weight: bold;">${checked > 0 ? `批量下载 (${checked})` : '批量下载'}</span>`;
    }
    const exportBtn = document.getElementById('exportButton');
    if (exportBtn) {
        exportBtn.textContent = checked > 0 ? `导出文件 (${checked})` : '导出文件';
    }
}
const LIST_SKIP_TYPES = new Set([1, 3, 7, 8, 11]);
let hpFailedFileNotifier = null;
function hpCountRenderable(list) {
    if (!Array.isArray(list)) return 0;
    let count = 0;
    for (const resource of list) {
        if (LIST_SKIP_TYPES.has(Number(resource.type))) continue;
        if (!resource.quote_id) continue;
        count++;
    }
    return count;
}
async function getCourseAccessToken(visitData) {
    if (!visitData) return null;
    const token = await hpAuthToken();
    try {
        const authUrl = `https://${hostname}/api/jx-iresource/group/access/authorization`;
        const authResponse = await fetch(`${authUrl}?site_id=${visitData.site_id}&role_type=4`, {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });
        const authData = await authResponse.json();
        return authData.data?.access_group_token;
    } catch (error) {
        console.error('获取访问token失败:', error);
        return null;
    }
}
async function getCourseResources(groupId, visitData) {
    const token = await hpAuthToken();
    const url = `https://${hostname}/api/jx-iresource/resource/queryCourseResources?group_id=${groupId}`;
    const request = async (authToken, accessToken) => {
        const headers = {
            'Authorization': `Bearer ${authToken}`,
            'Content-Type': 'application/json; charset=utf-8'
        };
        if (accessToken) headers['X-Course-Access'] = accessToken;
        const response = await fetch(url, { headers });
        return { status: response.status, data: await response.json() };
    };
    try {
        let result = await request(token);
        if (result.status === 401) {
            const retryToken = await hpAuthToken(true);
            if (retryToken && retryToken !== token) result = await request(retryToken);
        }
        let responseData = result.data;
        if (responseData.code === 50007 || result.status === 401) {
            const accessToken = await getCourseAccessToken(visitData);
            if (accessToken) {
                const retried = await request((await hpAuthToken()) || token, accessToken);
                responseData = retried.data;
            }
        }
        if (!responseData.success) {
            throw new Error(`获取课程资源失败: ${responseData.message}`);
        }
        return responseData.data;
    } catch (error) {
        console.error('获取课程资源出错:', error);
        return null;
    }
}
async function getCourseVisitData(groupId) {
    const url = `https://${hostname}/api/jx-iresource/statistics/group/visit`;
    const request = async (token) => {
        const response = await fetch(url, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json; charset=UTF-8'
            },
            body: JSON.stringify({ group_id: groupId, role_type: "normal" })
        });
        return { status: response.status, data: await response.json() };
    };
    try {
        let token = await hpAuthToken();
        let result = await request(token);
        if (result.status === 401) {
            const retryToken = await hpAuthToken(true);
            if (retryToken && retryToken !== token) result = await request(retryToken);
        }
        const visitData = result.data;
        if (!visitData.success) {
            console.error('获取课程访问数据失败:', visitData.message);
            return null;
        }
        return visitData.data;
    } catch (error) {
        console.error('获取课程访问数据失败:', error);
        return null;
    }
}
function isValidCourseUrl() {
    return window.location.href.startsWith(`https://${hostname}/app/jx-web/mycourse/`) &&
        /\/mycourse\/\d{19}/.test(window.location.pathname);
}
function getGroupIdFromUrl() {
    try {
        if (!isValidCourseUrl()) {
            return null;
        }
        const pathname = window.location.pathname;
        const match = pathname.match(/\/mycourse\/(\d{19})/);
        if (!match) {
            console.warn('未找到有效的课程ID');
            return null;
        }
        return match[1];
    } catch (error) {
        console.error('获取课程ID时出错:', error);
        return null;
    }
}
function decryptFileUrl(encryptedUrl) {
    try {
        const key = "94374647";
        const vector = "99526255";
        const base64Str = encryptedUrl
            .replace(/_/g, '+')
            .replace(/\*/g, '/')
            .replace(/-/g, '=');
        const keyUtf8 = window.CryptoJS.enc.Utf8.parse(key);
        const ivUtf8 = window.CryptoJS.enc.Utf8.parse(vector);
        const decrypted = window.CryptoJS.DES.decrypt({
            ciphertext: window.CryptoJS.enc.Base64.parse(base64Str)
        }, keyUtf8, {
            iv: ivUtf8,
            mode: window.CryptoJS.mode.CBC,
            padding: window.CryptoJS.pad.Pkcs7
        });
        return decrypted.toString(window.CryptoJS.enc.Utf8);
    } catch (error) {
        console.error('URL解密失败:', error);
        return encryptedUrl;
    }
}
async function parseContent() {
    if (!isValidCourseUrl()) {
        return;
    }
    window.currentSearchKeyword = '';
    window.currentFilterCategory = '';
    const groupId = getGroupIdFromUrl();
    if (!groupId) {
        showNotification('无法获取课程ID', 'error');
        return;
    }
    const openTree = document.getElementById('treeContainer');
    if (openTree && typeof openTree.close === 'function' && openTree.style.display === 'block') {
        openTree.close();
    }
    const visitData = await getCourseVisitData(groupId);
    courseVisitData = visitData;
    const resources = await getCourseResources(groupId, visitData);
    const hadResourceError = !Array.isArray(resources);
    course_resources = hadResourceError ? [] : resources;
    currentResourcesGroupId = groupId;
    if (hadResourceError) {
        showNotification('课程资源接口异常，将尝试其他途径探测', 'warning');
    }
    if (visitData) {
        console.log('课程名称:', visitData.name);
        console.log('课程站点ID:', visitData.site_id);
        console.log('教师信息:', visitData.teachers);
    }
    const searchInput = document.getElementById("searchInput");
    if (searchInput) {
        searchInput.value = '';
    }
    const quickFilterSelect = document.getElementById("quickFilterSelect");
    if (quickFilterSelect) {
        quickFilterSelect.selectedIndex = 0;
    }
    var download_list = document.getElementById("download_list");
    download_list.innerHTML = '';
    xyClearDownloadListRowIndex();
    const selectAllReset = document.getElementById('selectAllCheckbox');
    if (selectAllReset) selectAllReset.checked = false;
    xyUpdateSelectionCounts();
    failedContainer = document.createElement('div');
    failedContainer.id = 'failedContainer';
    failedContainer.style.cssText = `
        display: none;
        margin-top: 10px;
        border: 1px solid #ffcccc;
        border-radius: 5px;
        padding: 10px;
        background-color: #fff5f5;
        max-height: 200px;
        overflow-y: auto;
    `;
    const retryAllBar = document.createElement('div');
    retryAllBar.id = 'retryAllFailedBar';
    retryAllBar.style.cssText = `
        display: none;
        justify-content: flex-end;
        margin-bottom: 8px;
    `;
    const retryAllBtn = document.createElement('button');
    retryAllBtn.type = 'button';
    retryAllBtn.id = 'retryAllFailedBtn';
    retryAllBtn.innerHTML = `${xyIcon('rotate-right')}<span>全部重试</span>`;
    retryAllBtn.onclick = () => {
        const retryBtns = Array.from(failedContainer.querySelectorAll('.failed-file .retry-btn'));
        retryBtns.forEach((btn, idx) => {
            setTimeout(() => btn.click(), idx * 150);
        });
    };
    retryAllBar.appendChild(retryAllBtn);
    noErrorsMessage = document.createElement('div');
    noErrorsMessage.style.cssText = `
        display: none;
        text-align: center;
        padding: 10px;
        color: #4caf50;
        font-weight: bold;
    `;
    noErrorsMessage.textContent = '太棒了！没有任何错误 (≧▽≦)';
    failedToggleButton = document.createElement('button');
    failedToggleButton.id = 'failedToggleButton';
    failedToggleButton.textContent = '显示失败项 (0)';
    failedToggleButton.style.cssText = `
        margin-top: 10px;
        padding: 5px 10px;
        background-color: #ff9999;
        border: none;
        border-radius: 5px;
        color: white;
        cursor: pointer;
        font-weight: bold;
    `;
    failedToggleButton.onclick = toggleFailedContainer;
    download_list.appendChild(failedToggleButton);
    download_list.appendChild(failedContainer);
    failedContainer.appendChild(retryAllBar);
    failedContainer.appendChild(noErrorsMessage);
    updateFailedCount();
    function createFileItem(resource) {
        let file_name = resource.name;
        const isVideo = Number(resource.type) === 9 || isVideoFile(resource.mimetype, resource.name);
        let create_time = new Date(resource.created_at).toLocaleDateString();
        let update_time = new Date(resource.updated_at).toLocaleDateString();
        var file_container = document.createElement('div');
        file_container.className = 'file-item';
        var checkbox = document.createElement('input');
        checkbox.type = 'checkbox';
        checkbox.className = 'custom-checkbox';
        checkbox.setAttribute('data-visible', 'true');
        checkbox.id = 'file-checkbox-' + resource.id;
        checkbox.addEventListener('change', function () {
            updateTreeCheckbox(this);
            syncTreeWithDownloadList();
            updateSelectAllCheckbox();
            xyUpdateSelectionCounts();
        });
        var fileIconInfo = getFileIconInfo(file_name, isVideo);
        var fileIcon = document.createElement('span');
        fileIcon.className = `file-icon ${fileIconInfo.colorClass}`;
        fileIcon.innerHTML = fileIconInfo.html;
        var file_info = document.createElement('div');
        file_info.className = 'file-info';
        var fileName = document.createElement('div');
        fileName.className = 'file-name';
        fileName.textContent = file_name;
        fileName.title = file_name;
        const nameRow = document.createElement('div');
        nameRow.className = 'file-name-row';
        nameRow.appendChild(fileName);
        if (isVideo) {
            const videoBadge = document.createElement('span');
            videoBadge.className = 'file-video-badge';
            videoBadge.title = '视频资源，通过点播接口获取地址';
            videoBadge.innerHTML = `${xyIcon('film')}<span>视频</span>`;
            nameRow.appendChild(videoBadge);
        }
        const dlStatus = xyGetDownloadStatus(groupId, resource.id, resource.updated_at);
        file_container.setAttribute('data-dl-status', dlStatus);
        xyRenderDownloadBadge(nameRow, dlStatus);
        file_info.appendChild(nameRow);
        var fileDetails = document.createElement('div');
        fileDetails.className = 'file-details';
        const svgIcons = {
            create: xyIcon('calendar-plus'),
            update: xyIcon('arrows-rotate')
        };
        var dateContainer = document.createElement('div');
        dateContainer.style.display = 'flex';
        dateContainer.style.justifyContent = 'space-between';
        var dateElement = document.createElement('span');
        dateElement.style.display = 'flex';
        dateElement.style.alignItems = 'center';
        dateElement.style.gap = '5px';
        if (create_time === update_time) {
            dateElement.innerHTML = `${svgIcons.create} 创建/更新: ${create_time}`;
            dateElement.title = '创建和更新日期';
        } else {
            dateElement.innerHTML = `
                ${svgIcons.create} 创建: ${create_time}
                <span style="margin: 0 8px;"></span>
                ${svgIcons.update} 更新: ${update_time}
            `;
            dateElement.title = '创建日期 / 更新日期';
        }
        dateContainer.appendChild(dateElement);
        fileDetails.appendChild(dateContainer);
        file_info.appendChild(fileDetails);
        var downloadLink = document.createElement('a');
        downloadLink.className = 'download-link';
        downloadLink.href = '#';
        downloadLink.target = "_blank";
        downloadLink.title = `下载 ${file_name}`;
        downloadLink.setAttribute('data-created-at', resource.created_at);
        downloadLink.setAttribute('data-updated-at', resource.updated_at);
        downloadLink.setAttribute('data-origin-name', file_name);
        downloadLink.setAttribute('data-resource-id', resource.id);
        downloadLink.setAttribute('data-path', resource.path);
        downloadLink.setAttribute('data-parent-id', resource.parent_id);
        downloadLink.setAttribute('data-quote-id', resource.quote_id);
        downloadLink.setAttribute('data-video', isVideo ? '1' : '0');
        downloadLink.draggable = true;
        var downloadIcon = document.createElement('span');
        downloadIcon.className = 'download-icon';
        downloadIcon.innerHTML = xyIcon('download');
        downloadLink.appendChild(downloadIcon);
        downloadLink.addEventListener('click', async function (event) {
            event.preventDefault();
            const downloadIcon = this.querySelector('.download-icon');
            downloadIcon.innerHTML = xyIcon('spinner', 'fa-spin');
            try {
                totalDownloads++;
                updateTotalProgress();
                const fileUrl = await window.getDownloadUrl(resource.quote_id, { video: isVideo });
                if (isStreamUrl(fileUrl)) {
                    handleStreamUrl(fileUrl, file_name);
                    completedDownloads++;
                    updateTotalProgress();
                } else {
                    courseDownload(fileUrl, file_name).then(() => {
                        xyMarkResourceDownloaded(groupId, resource.id, resource.updated_at);
                    }).catch(() => { });
                }
            } catch (error) {
                console.error('获取下载链接失败:', error);
                addFailedFileNotification(file_name);
                completedDownloads++;
                updateTotalProgress();
            } finally {
                downloadIcon.innerHTML = xyIcon('download');
            }
        });
        var previewLink = document.createElement('a');
        previewLink.className = 'preview-link';
        previewLink.href = '#';
        previewLink.title = `预览 ${file_name}`;
        previewLink.setAttribute('data-created-at', resource.created_at);
        previewLink.setAttribute('data-updated-at', resource.updated_at);
        previewLink.setAttribute('data-origin-name', file_name);
        previewLink.setAttribute('data-resource-id', resource.id);
        previewLink.setAttribute('data-path', resource.path);
        previewLink.setAttribute('data-parent-id', resource.parent_id);
        var previewIcon = document.createElement('span');
        previewIcon.className = 'preview-icon';
        previewIcon.innerHTML = xyIcon('eye');
        previewLink.appendChild(previewIcon);
        previewLink.addEventListener('click', async function (event) {
            event.preventDefault();
            const previewIcon = this.querySelector('.preview-icon');
            previewIcon.innerHTML = xyIcon('spinner', 'fa-spin');
            try {
                const fileUrl = await window.getDownloadUrl(resource.quote_id, { video: isVideo });
                previewFile(file_name, fileUrl, { video: isVideo });
            } catch (error) {
                console.error('获取预览链接失败:', error);
                showNotification('获取预览链接失败', 'error');
            } finally {
                previewIcon.innerHTML = xyIcon('eye');
            }
        });
        file_container.appendChild(checkbox);
        file_container.appendChild(fileIcon);
        file_container.appendChild(file_info);
        file_container.appendChild(previewLink);
        file_container.appendChild(downloadLink);
        return file_container;
    }
    window.getDownloadUrl = async function (quoteId, options) {
        const wantVideo = !!(options && options.video);
        const maxAttempts = 2;
        const retryDelay = 800;
        const fetchJson = async (path) => {
            try {
                const token = getCookie();
                const response = await fetch('https://' + hostname + path, {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                });
                return await response.json();
            } catch (error) {
                return null;
            }
        };
        const fromCloud = async () => {
            const data = await fetchJson('/api/jx-oresource/cloud/file_url/' + quoteId);
            if (data && data.success && data.data && data.data.url) {
                let fileUrl = data.data.url;
                if (data.data.is_encryption) {
                    fileUrl = decryptFileUrl(fileUrl);
                }
                return fileUrl;
            }
            return null;
        };
        const fromVod = async () => {
            const data = await fetchJson('/api/jx-oresource/vod/video/' + quoteId);
            if (data && data.success && data.data) {
                if (data.data.download_url) return data.data.download_url;
                const videoId = data.data.video_id
                    || (data.data.resource && data.data.resource.video_id)
                    || null;
                if (videoId) {
                    const auth = await fetchJson('/api/jx-oresource/vod/video/play_auth/' + videoId);
                    const list = auth && auth.success && auth.data ? auth.data.private_vod : null;
                    if (Array.isArray(list) && list[0] && list[0].private_url) {
                        return list[0].private_url;
                    }
                }
            }
            return null;
        };
        const resolvers = wantVideo ? [fromVod, fromCloud] : [fromCloud, fromVod];
        let lastError = null;
        for (let attempt = 0; attempt < maxAttempts; attempt++) {
            for (const resolver of resolvers) {
                const url = await resolver();
                if (url) return url;
            }
            lastError = new Error('获取下载链接失败');
            if (attempt < maxAttempts - 1) {
                await new Promise(resolve => setTimeout(resolve, retryDelay));
            }
        }
        throw lastError;
    }
    const fragment = document.createDocumentFragment();
    for (const resource of course_resources) {
        if (LIST_SKIP_TYPES.has(Number(resource.type))) continue;
        if (!resource.quote_id) continue;
        const fileItem = createFileItem(resource);
        xyIndexDownloadListRow(resource.id, fileItem);
        fragment.appendChild(fileItem);
    }
    download_list.appendChild(fragment);
    function toggleFailedContainer() {
        const count = failedContainer.querySelectorAll('.failed-file').length;
        if (failedContainer.style.display === 'none') {
            failedContainer.style.display = 'block';
            failedToggleButton.textContent = '隐藏失败项 (' + count + ')';
        } else {
            failedContainer.style.display = 'none';
            failedToggleButton.textContent = '显示失败项 (' + count + ')';
        }
    }
    function updateFailedCount() {
        const count = failedContainer.querySelectorAll('.failed-file').length;
        failedToggleButton.textContent = (failedContainer.style.display === 'none' ? '显示' : '隐藏') + '失败项 (' + count + ')';
        if (count > 0) {
            failedToggleButton.style.display = 'block';
            retryAllBar.style.display = 'flex';
            noErrorsMessage.style.display = 'none';
        } else {
            failedToggleButton.style.display = 'none';
            retryAllBar.style.display = 'none';
            noErrorsMessage.style.display = 'block';
        }
    }
    function addFailedFileNotification(fileName) {
        const failedItem = document.createElement('div');
        failedItem.className = 'failed-file';
        failedItem.style.cssText = `
            display: flex;
            justify-content: space-between;
            align-items: center;
            padding: 10px;
            margin-bottom: 10px;
            background-color: #fff0f0;
            border-left: 4px solid #ff4d4d;
            border-radius: 4px;
            box-shadow: 0 2px 4px rgba(0,0,0,0.1);
            transition: all 0.3s ease;
        `;
        const fileNameSpan = document.createElement('span');
        fileNameSpan.style.cssText = `
            color: #ff4d4d;
            font-weight: bold;
            margin-right: 10px;
        `;
        fileNameSpan.textContent = `❌ 添加失败: ${fileName}`;
        const retryButton = document.createElement('button');
        retryButton.className = 'retry-btn';
        retryButton.textContent = '重试';
        retryButton.style.cssText = `
            background-color: #ff9999;
            color: white;
            border: none;
            padding: 6px 12px;
            border-radius: 20px;
            cursor: pointer;
            font-weight: bold;
            transition: all 0.3s ease;
            outline: none;
            box-shadow: 0 2px 4px rgba(255, 77, 77, 0.3);
        `;
        retryButton.onmouseover = () => {
            retryButton.style.backgroundColor = '#ff7777';
            retryButton.style.boxShadow = '0 4px 8px rgba(255, 77, 77, 0.5)';
        };
        retryButton.onmouseout = () => {
            retryButton.style.backgroundColor = '#ff9999';
            retryButton.style.boxShadow = '0 2px 4px rgba(255, 77, 77, 0.3)';
        };
        retryButton.onclick = () => {
            failedItem.style.opacity = '0';
            failedItem.style.transform = 'translateX(20px)';
            setTimeout(() => {
                failedItem.remove();
                updateFailedCount();
                const rows = document.querySelectorAll('#download_list .file-item');
                for (const row of rows) {
                    const link = row.querySelector('a.download-link');
                    if (link && link.getAttribute('data-origin-name') === fileName) {
                        link.click();
                        return;
                    }
                }
            }, 300);
        };
        failedItem.appendChild(fileNameSpan);
        failedItem.appendChild(retryButton);
        failedContainer.appendChild(failedItem);
        updateFailedCount();
        setTimeout(() => {
            failedItem.style.opacity = '1';
            failedItem.style.transform = 'translateX(0)';
        }, 10);
    }
    noErrorsMessage.style.display = 'none';
    hpFailedFileNotifier = addFailedFileNotification;
    hpScheduleAutoProbe(groupId);
    handleXhrResponse();
}
const PREVIEW_MODAL_CLASS = 'xiaoya-preview-modal';
const DRAG_HANDLE_CLASS = 'xiaoya-preview-drag-handle';
const CONTENT_WRAPPER_CLASS = 'xiaoya-preview-content-wrapper';
const CLOSE_BUTTON_CLASS = 'xiaoya-preview-close-button';
const INFO_BUTTON_CLASS = 'xiaoya-preview-info-button';
const CODE_PREVIEW_CLASS = 'xiaoya-code-preview';
const PREVIEW_BASE_URL = 'https://vip.ow365.cn/?i=29353&ssl=1&draw=1';
const SUPPORTED_DOCS = new Set(['pdf', 'txt', 'doc', 'docx', 'ppt', 'pptx', 'xls', 'xlsx', 'js', 'json', 'css', 'sql', 'xml', 'java', 'cs']);
const SUPPORTED_IMAGES = new Set(['jpg', 'jpeg', 'png', 'gif', 'bmp', 'svg', 'webp', 'ico']);
const SUPPORTED_AUDIO = new Set(['mp3', 'wav', 'ogg']);
const SUPPORTED_VIDEO = new Set(['mp4', 'webm', 'm4v', 'mov', 'ogv', 'mkv']);
const UNPLAYABLE_VIDEO = new Set(['wmv', 'avi', 'flv', 'rm', 'rmvb', 'mpg', 'mpeg', 'vob', 'divx', 'ts', '3gp', 'f4v', 'swf']);
const SUPPORTED_ARCHIVES = new Set(['zip', 'rar', '7z']);
const SUPPORTED_CODE = new Set(['cpp', 'h', 'py', 'go', 'rs', 'md', 'php', 'rb', 'swift', 'kt', 'c', 'sh', 'bat', 'yaml', 'yml', 'scss', 'less', 'ts']);
const SUPPORTED_DOCS_FOR_INFO = new Set(['pdf', 'doc', 'docx', 'ppt', 'pptx', 'xls', 'xlsx']);
function isSupportedForPreview(extension) {
    return SUPPORTED_DOCS.has(extension) ||
        SUPPORTED_IMAGES.has(extension) ||
        SUPPORTED_AUDIO.has(extension) ||
        SUPPORTED_VIDEO.has(extension) ||
        SUPPORTED_ARCHIVES.has(extension) ||
        SUPPORTED_CODE.has(extension);
}
function createPreviewModalStructure(fileName) {
    const previewModal = document.createElement('div');
    previewModal.className = PREVIEW_MODAL_CLASS;
    previewModal.style.cssText = `
        position: fixed; top: 50%; left: 50%; transform: translate(-50%, -50%);
        background-color: rgba(255, 255, 255, 0.98); z-index: 10030; border-radius: 20px;
        box-shadow: 0 25px 50px rgba(0,0,0,0.25); width: 85%; height: 85%;
        overflow: hidden; opacity: 0; backdrop-filter: blur(15px);
        transition: opacity 0.4s cubic-bezier(0.165, 0.84, 0.44, 1);
        border: 1px solid rgba(255,255,255,0.18); display: flex; flex-direction: column;`;
    const dragHandle = document.createElement('div');
    dragHandle.className = DRAG_HANDLE_CLASS;
    dragHandle.style.cssText = `
        width: 100%; height: 40px; flex-shrink: 0;
        background: linear-gradient(to right, #f6f7f8 0%, #edeef1 20%, #f6f7f8 40%, #f6f7f8 100%);
        background-size: 200% 100%; animation: shimmer 1.5s infinite; cursor: move;
        border-top-left-radius: 20px; border-top-right-radius: 20px;
        display: flex; align-items: center; justify-content: center;
        box-shadow: 0 2px 4px rgba(0,0,0,0.1); position: relative; overflow: hidden;`;
    if (!document.getElementById('xiaoya-shimmer-style')) {
        const style = document.createElement('style');
        style.id = 'xiaoya-shimmer-style';
        style.textContent = `
            @keyframes shimmer { 0% {background-position: 200% 0;} 100% {background-position: -200% 0;} }
            .${CODE_PREVIEW_CLASS} { background-color: #f5f5f5; border: 1px solid #ddd; border-radius: 5px; padding: 15px; font-family: monospace; white-space: pre-wrap; word-wrap: break-word; max-height: 100%; overflow: auto; }
            .${CODE_PREVIEW_CLASS} code { display: block; }
        `;
        document.head.appendChild(style);
    }
    const dragIndicator = document.createElement('div');
    dragIndicator.style.cssText = `
        width: 50px; height: 5px; background-color: rgba(0,0,0,0.2); border-radius: 2.5px;
        position: absolute; top: 50%; left: 50%; transform: translate(-50%, -50%);`;
    dragHandle.appendChild(dragIndicator);
    const textLabel = document.createElement('span');
    textLabel.textContent = `预览: ${fileName}`;
    textLabel.style.cssText = `
        font-weight: bold; font-size: 14px; color: #555; position: absolute;
        left: 15px; top: 50%; transform: translateY(-50%); opacity: 0.7;
        white-space: nowrap; overflow: hidden; text-overflow: ellipsis; max-width: calc(100% - 100px);`;
    dragHandle.appendChild(textLabel);
    const closeButton = document.createElement('button');
    closeButton.className = CLOSE_BUTTON_CLASS;
    closeButton.innerHTML = xyIcon('xmark');
    closeButton.style.cssText = `
        position: absolute; top: 5px; right: 5px; background-color: #FFA500; color: white;
        border: none; border-radius: 50%; width: 30px; height: 30px; display: flex;
        align-items: center; justify-content: center; cursor: pointer; transition: all 0.3s ease;
        font-size: 16px; z-index: 1001; box-shadow: 0 2px 4px rgba(255, 165, 0, 0.3);`;
    closeButton.onmouseover = () => { closeButton.style.backgroundColor = '#FFB732'; };
    closeButton.onmouseout = () => { closeButton.style.backgroundColor = '#FFA500'; };
    closeButton.onclick = () => {
        previewModal.style.opacity = '0';
        setTimeout(() => {
            if (document.body.contains(previewModal)) {
                document.body.removeChild(previewModal);
            }
        }, 400);
    };
    dragHandle.appendChild(closeButton);
    const contentWrapper = document.createElement('div');
    contentWrapper.className = CONTENT_WRAPPER_CLASS;
    contentWrapper.style.cssText = `
        width: 100%; flex-grow: 1; display: flex; justify-content: center;
        align-items: center; padding: 20px; box-sizing: border-box; overflow: auto;`;
    previewModal.appendChild(dragHandle);
    previewModal.appendChild(contentWrapper);
    return { previewModal, contentWrapper, dragHandle };
}
function setupDragHandling(modal, handle) {
    let isDragging = false;
    let startX, startY, startLeft, startTop;
    const onMouseMove = (e) => {
        if (!isDragging) return;
        const clientX = e.clientX || (e.touches && e.touches[0].clientX);
        const clientY = e.clientY || (e.touches && e.touches[0].clientY);
        if (clientX === undefined || clientY === undefined) return;
        let dx = clientX - startX;
        let dy = clientY - startY;
        requestAnimationFrame(() => {
            let newLeft = startLeft + dx;
            let newTop = startTop + dy;
            modal.style.left = `${newLeft}px`;
            modal.style.top = `${newTop}px`;
        });
    };
    const onTouchMove = (e) => {
        if (!isDragging) return;
        e.preventDefault();
        onMouseMove(e);
    };
    const onMouseUp = () => {
        if (!isDragging) return;
        isDragging = false;
        document.removeEventListener('mousemove', onMouseMove);
        document.removeEventListener('mouseup', onMouseUp);
        document.removeEventListener('touchmove', onTouchMove);
        document.removeEventListener('touchend', onMouseUp);
        modal.style.cursor = 'default';
    };
    const onMouseDown = (e) => {
        isDragging = true;
        const clientX = e.clientX || (e.touches && e.touches[0].clientX);
        const clientY = e.clientY || (e.touches && e.touches[0].clientY);
        startX = clientX;
        startY = clientY;
        startLeft = modal.offsetLeft;
        startTop = modal.offsetTop;
        modal.style.cursor = 'grabbing';
        document.addEventListener('mousemove', onMouseMove);
        document.addEventListener('mouseup', onMouseUp);
    };
    const onTouchStart = (e) => {
        isDragging = true;
        const clientX = e.touches[0].clientX;
        const clientY = e.touches[0].clientY;
        startX = clientX;
        startY = clientY;
        startLeft = modal.offsetLeft;
        startTop = modal.offsetTop;
        modal.style.cursor = 'grabbing';
        document.addEventListener('touchmove', onTouchMove, { passive: false });
        document.addEventListener('touchend', onMouseUp);
    };
    handle.addEventListener('mousedown', onMouseDown);
    handle.addEventListener('touchstart', onTouchStart, { passive: true });
}
async function fetchAndDisplayCode(fileUrl, codeElement) {
    try {
        const response = await fetch(fileUrl);
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        const codeText = await response.text();
        codeElement.textContent = codeText;
    } catch (error) {
        console.error('获取代码文件失败:', error);
        codeElement.textContent = '加载代码失败。';
        showNotification('加载代码文件失败', 'error');
    }
}
function createContentElement(extension, fileUrl, contentWrapper, previewModal, asVideo) {
    let element;
    if (SUPPORTED_CODE.has(extension)) {
        element = document.createElement('pre');
        element.className = CODE_PREVIEW_CLASS;
        const codeElement = document.createElement('code');
        element.appendChild(codeElement);
        codeElement.textContent = '正在加载代码...';
        fetchAndDisplayCode(fileUrl, codeElement);
        contentWrapper.appendChild(element);
    } else if (SUPPORTED_DOCS.has(extension) || SUPPORTED_ARCHIVES.has(extension)) {
        const previewUrl = `${PREVIEW_BASE_URL}&furl=${encodeURIComponent(fileUrl)}`;
        element = document.createElement('iframe');
        element.src = previewUrl;
        element.style.cssText = `width: 100%; height: 100%; border: none; border-radius: 0 0 15px 15px; box-shadow: 0 15px 30px rgba(0,0,0,0.15);`;
        contentWrapper.appendChild(element);
        if (SUPPORTED_DOCS_FOR_INFO.has(extension)) {
            setupInfoButton(previewModal, contentWrapper, element, fileUrl);
        }
    } else if (SUPPORTED_IMAGES.has(extension)) {
        element = document.createElement('img');
        element.src = fileUrl;
        element.style.cssText = `max-width: 100%; max-height: 100%; object-fit: contain; border-radius: 15px; box-shadow: 0 15px 30px rgba(0,0,0,0.15); transition: transform 0.3s ease;`;
        element.onmouseover = () => { element.style.transform = 'scale(1.02)'; };
        element.onmouseout = () => { element.style.transform = 'scale(1)'; };
        contentWrapper.appendChild(element);
    } else if (SUPPORTED_AUDIO.has(extension)) {
        element = document.createElement('audio');
        element.controls = true;
        element.src = fileUrl;
        element.style.cssText = `width: 80%; max-width: 500px; box-shadow: 0 15px 30px rgba(0,0,0,0.15); border-radius: 30px;`;
        contentWrapper.appendChild(element);
    } else if (UNPLAYABLE_VIDEO.has(extension)) {
        contentWrapper.style.flexDirection = 'column';
        const card = document.createElement('div');
        card.style.cssText = `display: flex; flex-direction: column; align-items: center; gap: 12px; padding: 26px 30px; border-radius: 14px; background: #fbf8f2; border: 1px dashed #e3d1b3; color: #8a6a33; font-size: 13px; text-align: center; max-width: 520px;`;
        card.innerHTML = `<span style="font-size: 34px; color: #b36a00;">${xyIcon('film')}</span>` +
            `<span>该格式（.${extension}）无法在浏览器内直接播放，请下载后使用本地播放器。</span>`;
        const actions = document.createElement('div');
        actions.style.cssText = 'display: flex; gap: 10px; flex-wrap: wrap; justify-content: center;';
        const downloadButton = document.createElement('a');
        downloadButton.href = fileUrl;
        downloadButton.target = '_blank';
        downloadButton.rel = 'noopener';
        downloadButton.textContent = '在新标签打开';
        downloadButton.style.cssText = 'height: 34px; padding: 0 16px; display: inline-flex; align-items: center; border-radius: 9px; background: #e8890c; color: #fff; font-size: 12.5px; font-weight: 600; text-decoration: none;';
        actions.appendChild(downloadButton);
        if (isStreamUrl(fileUrl)) {
            const copyButton = document.createElement('button');
            copyButton.type = 'button';
            copyButton.textContent = '复制链接';
            copyButton.style.cssText = 'height: 34px; padding: 0 16px; border: 1px solid #e6d7bd; border-radius: 9px; background: #fff; color: #8a6a33; font-size: 12.5px; font-weight: 600; cursor: pointer;';
            copyButton.addEventListener('click', async () => {
                try {
                    await navigator.clipboard.writeText(fileUrl);
                    copyButton.textContent = '已复制';
                    setTimeout(() => { copyButton.textContent = '复制链接'; }, 1500);
                } catch (error) {
                    showNotification('复制失败，请手动选中链接', 'warning');
                }
            });
            actions.appendChild(copyButton);
        }
        card.appendChild(actions);
        contentWrapper.appendChild(card);
    } else if (asVideo || SUPPORTED_VIDEO.has(extension) || /\.m3u8(\?|$)/i.test(fileUrl)) {
        contentWrapper.style.flexDirection = 'column';
        element = document.createElement('video');
        element.controls = true;
        element.preload = 'metadata';
        element.src = fileUrl;
        element.style.cssText = `max-width: 100%; max-height: 100%; border-radius: 12px; background: #000; box-shadow: 0 15px 30px rgba(0,0,0,0.25);`;
        contentWrapper.appendChild(element);
        if (/\.m3u8(\?|$)/i.test(fileUrl)) {
            const hint = document.createElement('div');
            hint.style.cssText = `margin-top: 12px; display: flex; align-items: center; gap: 10px; padding: 8px 14px; border-radius: 10px; background: #fff6e6; border: 1px solid #f0d29a; color: #8a6a33; font-size: 12px;`;
            hint.innerHTML = `<span>该视频为 M3U8 流，Chrome 可能无法直接播放；可复制链接使用播放器或下载工具。</span>`;
            const copyButton = document.createElement('button');
            copyButton.type = 'button';
            copyButton.textContent = '复制链接';
            copyButton.style.cssText = `flex-shrink: 0; height: 28px; padding: 0 12px; border: 1px solid #e6d7bd; border-radius: 8px; background: #fff; color: #8a6a33; font-size: 12px; font-weight: 600; cursor: pointer;`;
            copyButton.addEventListener('click', async () => {
                try {
                    await navigator.clipboard.writeText(fileUrl);
                    copyButton.textContent = '已复制';
                    setTimeout(() => { copyButton.textContent = '复制链接'; }, 1500);
                } catch (error) {
                    showNotification('复制失败，请手动选中链接', 'warning');
                }
            });
            hint.appendChild(copyButton);
            contentWrapper.appendChild(hint);
        }
    }
}
function setupInfoButton(modal, wrapper, iframe, fileUrl) {
    let isShowingInfo = false;
    let infoContent = null;
    const infoButton = document.createElement('button');
    infoButton.className = INFO_BUTTON_CLASS;
    infoButton.title = '查看文件信息';
    infoButton.innerHTML = xyIcon('circle-info', 'switch-icon');
    infoButton.style.cssText = `
        position: absolute; bottom: 20px; left: 20px; background-color: #FFA500; color: white;
        border: none; border-radius: 50%; width: 56px; height: 56px; cursor: pointer;
        transition: all 0.3s ease; z-index: 1001; display: flex; align-items: center;
        justify-content: center; font-size: 24px; box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);`;
    if (!document.getElementById('xiaoya-rotate-style')) {
        const style = document.createElement('style');
        style.id = 'xiaoya-rotate-style';
        style.textContent = `@keyframes rotate { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } } .rotating { animation: rotate 2s linear infinite; } .switch-icon { transition: transform 0.3s ease; }`;
        document.head.appendChild(style);
    }
    infoButton.onmouseover = () => { infoButton.style.backgroundColor = '#FFB732'; infoButton.style.boxShadow = '0 6px 8px rgba(0, 0, 0, 0.15)'; };
    infoButton.onmouseout = () => { if (!infoButton.classList.contains('rotating')) { infoButton.style.backgroundColor = '#FFA500'; infoButton.style.boxShadow = '0 4px 6px rgba(0, 0, 0, 0.1)'; } };
    const resetButton = () => { infoButton.classList.remove('rotating'); infoButton.style.pointerEvents = 'auto'; };
    const toggleInfoDisplay = () => { iframe.style.display = 'none'; infoContent.style.display = 'block'; isShowingInfo = true; infoButton.title = '返回文件预览'; };
    infoButton.onclick = () => {
        if (isShowingInfo) {
            iframe.style.display = 'block';
            if (infoContent) infoContent.style.display = 'none';
            isShowingInfo = false;
            infoButton.title = '查看文件信息';
        } else {
            if (infoContent === null) {
                infoButton.classList.add('rotating');
                infoButton.style.pointerEvents = 'none';
                const infoUrl = `${PREVIEW_BASE_URL}&info=0&furl=${encodeURIComponent(fileUrl)}`;
                fetch(infoUrl)
                    .then(response => {
                        if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
                        return response.json();
                    })
                    .then(data => {
                        infoContent = createInfoContent(data);
                        if (infoContent) {
                            wrapper.appendChild(infoContent);
                            toggleInfoDisplay();
                        } else {
                            showNotification('无法创建文件信息视图。', 'error');
                        }
                        resetButton();
                    })
                    .catch(error => {
                        console.error('获取文档信息失败:', error);
                        showNotification('获取文档信息失败，请稍后重试。', 'error');
                        resetButton();
                    });
            } else {
                toggleInfoDisplay();
            }
        }
    };
    modal.appendChild(infoButton);
}
function previewFile(fileName, fileUrl, options) {
    const videoHint = !!(options && options.video);
    const extension = getFileExtension(fileName) || guessExtensionFromUrl(fileUrl);
    const asVideo = videoHint || isVideoFile('', fileName) || isStreamUrl(fileUrl);
    if (!isSupportedForPreview(extension) && !asVideo) {
        showNotification('该类型文件不支持预览╯︿╰', 'warning');
        return;
    }
    const existingModal = document.querySelector(`.${PREVIEW_MODAL_CLASS}`);
    if (existingModal) {
        existingModal.remove();
    }
    const { previewModal, contentWrapper, dragHandle } = createPreviewModalStructure(fileName);
    setupDragHandling(previewModal, dragHandle);
    createContentElement(extension, fileUrl, contentWrapper, previewModal, asVideo);
    document.body.appendChild(previewModal);
    requestAnimationFrame(() => {
        previewModal.style.opacity = '1';
    });
}
function createInfoContent(data) {
    let infoDiv = document.createElement('div');
    infoDiv.style.cssText = `
        width: 100%;
        height: 100%;
        overflow-y: auto;
        padding: 20px;
        box-sizing: border-box;
        background-color: #f0f4f8;
        display: none;
    `;
    const getIconForFileType = (fileName) => {
        const extension = String(fileName || '').split('.').pop().toLowerCase();
        const icons = {
            pdf: xyIcon('file-pdf'), doc: xyIcon('file-word'), docx: xyIcon('file-word'), xls: xyIcon('file-excel'), xlsx: xyIcon('file-excel'), ppt: xyIcon('file-powerpoint'), pptx: xyIcon('file-powerpoint'),
            default: xyIcon('file')
        };
        return icons[extension] || icons.default;
    };
    const fileIcon = getIconForFileType(data.FileName);
    const { formattedContent, characterCount } = formatTextContent(data.Text);
    let contentHtml = `
        <div class="file-header">
            <div class="file-icon">${fileIcon}</div>
            <h1>${escapeHtml(data.FileName)}</h1>
        </div>
        <div class="info-grid">
            <div class="info-item">
                <span class="icon">${xyIcon('ruler')}</span>
                <span class="label">文件大小:</span>
                <span class="value">${escapeHtml(formatFileSize(data.FileSize))}</span>
            </div>
            <div class="info-item">
                <span class="icon">${xyIcon('clock')}</span>
                <span class="label">创建时间:</span>
                <span class="value">${escapeHtml(formatDate(data.CreateTime))}</span>
            </div>
            <div class="info-item">
                <span class="icon">${xyIcon('arrows-rotate')}</span>
                <span class="label">修改时间:</span>
                <span class="value">${escapeHtml(formatDate(data.LastTime))}</span>
            </div>
        </div>
    `;
    if (data.PageCount !== undefined) {
        contentHtml += `
        <div class="info-grid">
            <div class="info-item">
                <span class="icon">${xyIcon('book-open')}</span>
                <span class="label">页数:</span>
                <span class="value">${escapeHtml(data.PageCount)}</span>
            </div>
            <div class="info-item">
                <span class="icon">${xyIcon('font')}</span>
                <span class="label">字数:</span>
                <span class="value">${escapeHtml(characterCount)}</span>
            </div>
        </div>
        <h2 class="section-title">${xyIcon('file-lines')} 文本内容提取</h2>
        <div class="search-container">
            <div class="search-box">
                <input type="text" id="searchInput" placeholder=" " />
                <label for="searchInput">${xyIcon('magnifying-glass')} 搜索文本...</label>
                <span class="search-border"></span>
            </div>
            <div class="search-buttons">
                <button id="prevButton" disabled>${xyIcon('arrow-up')} 上一个</button>
                <button id="nextButton" disabled>${xyIcon('arrow-down')} 下一个</button>
                <button id="searchButton">搜索</button>
            </div>
        </div>
        <div class="text-content" id="textContent">${formattedContent}</div>
    `;
    } else if (data.SlideCount !== undefined) {
        contentHtml += `
        <div class="info-grid">
            <div class="info-item">
                <span class="icon">${xyIcon('film')}</span>
                <span class="label">幻灯片数:</span>
                <span class="value">${escapeHtml(data.SlideCount)}</span>
            </div>
            <div class="info-item">
                <span class="icon">${xyIcon('ruler-combined')}</span>
                <span class="label">尺寸:</span>
                <span class="value">${escapeHtml(data.Width)} x ${escapeHtml(data.Height)}</span>
            </div>
            <div class="info-item">
                <span class="icon">${xyIcon('square')}</span>
                <span class="label">比例:</span>
                <span class="value">${escapeHtml(data.Ratio)}</span>
            </div>
        </div>
        <h2 class="section-title">${xyIcon('display')} 幻灯片标题</h2>
        <ul class="slide-names">
            ${String(data.SlideNames || '').split(';').map(name => `<li>${escapeHtml(name.trim())}</li>`).join('')}
        </ul>
    `;
    } else if (data.SheetCount !== undefined) {
        contentHtml += `
        <div class="info-grid">
            <div class="info-item">
                <span class="icon">${xyIcon('table-cells')}</span>
                <span class="label">工作表数:</span>
                <span class="value">${escapeHtml(data.SheetCount)}</span>
            </div>
        </div>
        <h2 class="section-title">${xyIcon('table-list')} 工作表名称</h2>
        <ul class="sheet-names">
            ${String(data.SheetNames || '').split(';').map(name => `<li>${escapeHtml(name.trim())}</li>`).join('')}
        </ul>
    `;
    }
    infoDiv.innerHTML = contentHtml;
    if (data.PageCount !== undefined) {
        const searchInput = infoDiv.querySelector('#searchInput');
        const searchButton = infoDiv.querySelector('#searchButton');
        const prevButton = infoDiv.querySelector('#prevButton');
        const nextButton = infoDiv.querySelector('#nextButton');
        const textContentDiv = infoDiv.querySelector('#textContent');
        let currentMatchIndex = -1;
        let matches = [];
        function highlightText(searchTerm) {
            const existingHighlights = textContentDiv.querySelectorAll('span.highlight');
            existingHighlights.forEach((span) => {
                const parent = span.parentNode;
                if (!parent) return;
                while (span.firstChild) {
                    parent.insertBefore(span.firstChild, span);
                }
                parent.removeChild(span);
            });
            textContentDiv.normalize();
            if (!searchTerm) {
                matches = [];
                currentMatchIndex = -1;
                prevButton.disabled = true;
                nextButton.disabled = true;
                return;
            }
            const escapedTerm = searchTerm.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
            const regex = new RegExp(escapedTerm, 'gi');
            const walker = document.createTreeWalker(textContentDiv, NodeFilter.SHOW_TEXT);
            const textNodes = [];
            let currentNode;
            while ((currentNode = walker.nextNode())) {
                if (currentNode.nodeValue && currentNode.nodeValue.length > 0) {
                    textNodes.push(currentNode);
                }
            }
            textNodes.forEach((textNode) => {
                const text = textNode.nodeValue;
                regex.lastIndex = 0;
                let match = regex.exec(text);
                if (!match) return;
                const fragment = document.createDocumentFragment();
                let lastIndex = 0;
                while (match !== null) {
                    if (match.index > lastIndex) {
                        fragment.appendChild(document.createTextNode(text.slice(lastIndex, match.index)));
                    }
                    const highlightSpan = document.createElement('span');
                    highlightSpan.className = 'highlight';
                    highlightSpan.textContent = match[0];
                    fragment.appendChild(highlightSpan);
                    lastIndex = match.index + match[0].length;
                    match = regex.exec(text);
                }
                if (lastIndex < text.length) {
                    fragment.appendChild(document.createTextNode(text.slice(lastIndex)));
                }
                if (textNode.parentNode) {
                    textNode.parentNode.replaceChild(fragment, textNode);
                }
            });
            matches = textContentDiv.querySelectorAll('.highlight');
            if (matches.length > 0) {
                currentMatchIndex = 0;
                updateCurrentMatch();
                prevButton.disabled = false;
                nextButton.disabled = false;
            } else {
                currentMatchIndex = -1;
                prevButton.disabled = true;
                nextButton.disabled = true;
            }
        }
        function updateCurrentMatch() {
            matches.forEach((match) => match.classList.remove('current'));
            if (currentMatchIndex >= 0 && currentMatchIndex < matches.length) {
                const currentMatch = matches[currentMatchIndex];
                currentMatch.classList.add('current');
                currentMatch.scrollIntoView({ behavior: 'smooth', block: 'center' });
            }
        }
        searchButton.addEventListener('click', () => {
            const searchTerm = searchInput.value.trim();
            highlightText(searchTerm);
        });
        searchInput.addEventListener('keydown', (e) => {
            if (e.key === 'Enter') {
                const searchTerm = searchInput.value.trim();
                highlightText(searchTerm);
            }
        });
        nextButton.addEventListener('click', () => {
            if (matches.length > 0) {
                currentMatchIndex = (currentMatchIndex + 1) % matches.length;
                updateCurrentMatch();
            }
        });
        prevButton.addEventListener('click', () => {
            if (matches.length > 0) {
                currentMatchIndex = (currentMatchIndex - 1 + matches.length) % matches.length;
                updateCurrentMatch();
            }
        });
    }
    const style = document.createElement('style');
    style.textContent = `
        * {
            box-sizing: border-box;
        }
        body {
            line-height: 1.6;
            color: #333;
            background-color: #f0f4f8;
        }
        .file-header {
            display: flex;
            align-items: center;
            margin-bottom: 30px;
            background-color: #fff;
            padding: 20px;
            border-radius: 10px;
            box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
        }
        .file-icon {
            font-size: 48px;
            margin-right: 20px;
        }
        h1 {
            font-size: 24px;
            color: #2c3e50;
            margin: 0;
        }
        h2.section-title {
            font-size: 20px;
            color: #34495e;
            border-bottom: 2px solid #3498db;
            padding-bottom: 10px;
            margin-top: 40px;
        }
        .info-grid {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
            gap: 20px;
            margin-bottom: 30px;
        }
        .info-item {
            background-color: #fff;
            border-radius: 8px;
            padding: 15px;
            box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
            transition: all 0.3s ease;
            display: flex;
            flex-direction: column;
        }
        .info-item:hover {
            transform: translateY(-5px);
            box-shadow: 0 6px 12px rgba(0, 0, 0, 0.15);
        }
        .info-item .icon {
            font-size: 24px;
            margin-bottom: 10px;
        }
        .info-item .label {
            font-weight: bold;
            color: #7f8c8d;
            margin-bottom: 5px;
        }
        .info-item .value {
            color: #2c3e50;
            font-size: 18px;
        }
        .text-content {
            background-color: #fff;
            padding: 25px;
            border-radius: 8px;
            margin-top: 20px;
            box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
            max-height: 500px;
            overflow-y: auto;
            font-size: 16px;
            line-height: 1.8;
            color: #34495e;
            border-left: 4px solid #3498db;
        }
        .text-content h3 {
            font-size: 20px;
            color: #2c3e50;
            margin-top: 20px;
            margin-bottom: 10px;
            border-bottom: 1px solid #ecf0f1;
            padding-bottom: 5px;
        }
        .text-content p {
            margin-bottom: 15px;
        }
        .text-content ul {
            padding-left: 20px;
            margin-bottom: 15px;
        }
        .text-content li {
            margin-bottom: 5px;
        }
        .text-content strong {
            color: #2c3e50;
            font-weight: 700;
        }
        .text-content::-webkit-scrollbar {
            width: 8px;
        }
        .text-content::-webkit-scrollbar-thumb {
            background-color: #bdc3c7;
            border-radius: 4px;
        }
        .text-content::-webkit-scrollbar-track {
            background-color: #ecf0f1;
        }
        .slide-names, .sheet-names {
            list-style-type: none;
            padding-left: 0;
            background-color: #fff;
            padding: 20px;
            border-radius: 8px;
            margin-top: 20px;
            box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
        }
        .slide-names li, .sheet-names li {
            margin-bottom: 10px;
            color: #3498db;
            font-size: 16px;
            transition: all 0.2s ease;
            padding: 10px;
            border-radius: 4px;
            background-color: #f7f9fc;
        }
        .slide-names li:hover, .sheet-names li:hover {
            color: #2980b9;
            transform: translateX(5px);
            background-color: #e8f0fe;
        }
        .search-container {
            display: flex;
            align-items: center;
            margin-bottom: 20px;
            flex-wrap: wrap;
            gap: 10px;
        }
        .search-box {
            position: relative;
            flex: 1;
            min-width: 250px;
        }
        .search-box input[type="text"] {
            width: 100%;
            padding: 15px 20px;
            font-size: 16px;
            color: #2c3e50;
            border: none;
            border-bottom: 2px solid #ccc;
            background: transparent;
            outline: none;
            transition: border-color 0.3s;
        }
        .search-box input[type="text"]::placeholder {
            color: transparent;
        }
        .search-box label {
            position: absolute;
            top: 50%;
            left: 20px;
            transform: translateY(-50%);
            color: #aaa;
            font-size: 16px;
            pointer-events: none;
            transition: all 0.3s;
        }
        .search-box input[type="text"]:focus + label,
        .search-box input[type="text"]:not(:placeholder-shown) + label {
            top: 5px;
            transform: translateY(-100%);
            font-size: 12px;
            color: #3498db;
        }
        .search-box .search-border {
            position: absolute;
            bottom: 0;
            left: 0;
            width: 0%;
            height: 2px;
            background-color: #3498db;
            transition: width 0.3s;
        }
        .search-box input[type="text"]:focus ~ .search-border {
            width: 100%;
        }
        .search-buttons {
            display: flex;
            gap: 10px;
        }
        .search-buttons button {
            padding: 12px 15px;
            font-size: 16px;
            background: linear-gradient(135deg, #6dd5ed, #2193b0);
            color: #fff;
            border: none;
            border-radius: 50px;
            cursor: pointer;
            transition: all 0.3s;
            box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
            outline: none;
        }
        .search-buttons button:disabled {
            background: #bdc3c7;
            cursor: not-allowed;
            box-shadow: none;
        }
        .search-buttons button:not(:disabled):hover {
            transform: translateY(-2px);
            box-shadow: 0 6px 8px rgba(0, 0, 0, 0.15);
        }
        .highlight {
            background-color: #ffeb3b;
            padding: 2px 0;
            transition: background-color 0.3s;
        }
        .highlight.current {
            background-color: #ffc107;
        }
    `;
    infoDiv.appendChild(style);
    return infoDiv;
}
function formatFileSize(bytes) {
    if (bytes < 1024) return bytes + ' bytes';
    else if (bytes < 1048576) return (bytes / 1024).toFixed(2) + ' KB';
    else if (bytes < 1073741824) return (bytes / 1048576).toFixed(2) + ' MB';
    else return (bytes / 1073741824).toFixed(2) + ' GB';
}
function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleString('zh-CN', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit'
    });
}
function formatTextContent(text) {
    if (typeof text !== 'string') {
        console.error('Invalid text input:', text);
        return {
            formattedContent: '',
            characterCount: 0,
        };
    }
    text = text
        .replace(/\u0007/g, '\n')
        .replace(/\f/g, '\n')
        .replace(/\r/g, '\n')
        .trim();
    const characterCount = text.length;
    const lines = text.split(/\n+/).map((line) => line.trim()).filter((line) => line);
    let formattedContent = '';
    let inList = false;
    lines.forEach((line) => {
        if (line.match(/^[一二三四五六七八九十]+[、\.．]/)) {
            if (inList) {
                formattedContent += '</ul>';
                inList = false;
            }
            formattedContent += `<h2>${escapeHtml(line)}</h2>`;
        }
        else if (line.match(/^\d+[\.\、\.．]/)) {
            if (inList) {
                formattedContent += '</ul>';
                inList = false;
            }
            formattedContent += `<h3>${escapeHtml(line)}</h3>`;
        }
        else if (line.match(/^[①②③④⑤⑥⑦⑧⑨⑩]/)) {
            if (!inList) {
                formattedContent += '<ul>';
                inList = true;
            }
            formattedContent += `<li>${escapeHtml(line)}</li>`;
        }
        else if (line.match(/^[•⚫-]/)) {
            if (!inList) {
                formattedContent += '<ul>';
                inList = true;
            }
            formattedContent += `<li>${escapeHtml(line.replace(/^[•⚫-]\s*/, ''))}</li>`;
        }
        else {
            if (inList) {
                formattedContent += '</ul>';
                inList = false;
            }
            formattedContent += `<p>${escapeHtml(line)}</p>`;
        }
    });
    if (inList) {
        formattedContent += '</ul>';
        inList = false;
    }
    return {
        formattedContent,
        characterCount,
    };
}
let downloadsContainer = document.getElementById('downloadsContainer');
let wrapperContainer = document.getElementById('downloadsWrapperContainer');
let totalProgressBar;
let totalProgressText;
let totalDownloads = 0;
let completedDownloads = 0;
let totalProgressResetTimer = null;
const activeDownloadProgress = new Map();
if (!wrapperContainer) {
    wrapperContainer = document.createElement('div');
    wrapperContainer.id = 'downloadsWrapperContainer';
    Object.assign(wrapperContainer.style, {
        position: 'fixed',
        bottom: '150px',
        left: '10px',
        zIndex: '9999',
        display: 'flex',
        alignItems: 'center',
        overflow: 'visible'
    });
    downloadsContainer = document.createElement('div');
    downloadsContainer.id = 'downloadsContainer';
    Object.assign(downloadsContainer.style, {
        position: 'relative',
        zIndex: '9999',
        backgroundColor: '#FFF3E0',
        borderRadius: '8px',
        padding: '16px',
        width: 'auto',
        minWidth: '600px',
        boxSizing: 'border-box',
        margin: '0 auto',
        border: '1px solid #FFD180',
        maxHeight: '260px',
        overflowY: 'auto',
        overflowX: 'hidden'
    });
    wrapperContainer.appendChild(downloadsContainer);
    totalProgressBar = document.createElement('div');
    totalProgressBar.id = 'totalProgressBar';
    Object.assign(totalProgressBar.style, {
        width: '100%',
        height: '7px',
        backgroundColor: '#eadfcc',
        borderRadius: '999px',
        overflow: 'hidden',
        marginBottom: '10px',
        display: 'none'
    });
    const totalProgressInner = document.createElement('div');
    Object.assign(totalProgressInner.style, {
        width: '0%',
        height: '100%',
        backgroundColor: '#e8890c',
        borderRadius: '999px'
    });
    totalProgressBar.appendChild(totalProgressInner);
    totalProgressText = document.createElement('div');
    totalProgressText.id = 'totalProgressText';
    Object.assign(totalProgressText.style, {
        display: 'none',
        textAlign: 'left',
        marginBottom: '6px',
        fontSize: '12px',
        fontWeight: '600',
        color: '#5b462e'
    });
    totalProgressText.textContent = '总进度: 0%';
    downloadsContainer.appendChild(totalProgressText);
    downloadsContainer.appendChild(totalProgressBar);
}
function addDownloadsContainer() {
    document.body.appendChild(wrapperContainer);
}
function getActiveProgressItems() {
    return downloadsContainer.querySelectorAll('.xy-dl-item:not(.xy-dl-leaving)');
}
function updateIndicator() {
    let indicator = document.getElementById('progressIndicator');
    const activeCount = getActiveProgressItems().length;
    if (!indicator) {
        indicator = document.createElement('div');
        indicator.id = 'progressIndicator';
        Object.assign(indicator.style, {
            position: 'absolute',
            top: '10px',
            right: '10px',
            zIndex: '10000',
            backgroundColor: '#e8890c',
            color: '#fff',
            borderRadius: '999px',
            minWidth: '18px',
            height: '18px',
            padding: '0 5px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '11px',
            fontWeight: '700'
        });
        wrapperContainer.appendChild(indicator);
    }
    indicator.textContent = String(activeCount);
    indicator.style.display = activeCount > 0 ? 'flex' : 'none';
    const transferBadge = document.getElementById('xy-transfer-badge');
    if (transferBadge) {
        transferBadge.textContent = String(activeCount);
        transferBadge.hidden = activeCount === 0;
    }
}
function updateDownloadsContainerVisibility() {
    const hasActiveItems = getActiveProgressItems().length > 0;
    const emptyText = downloadsContainer.querySelector('p.xy-dl-empty');
    if (!hasActiveItems) {
        if (!emptyText) {
            const p = document.createElement('p');
            p.className = 'xy-dl-empty';
            p.innerHTML = `暂无下载内容 ᓚᘏᗢ<br><span style="font-size: 11px; font-weight: 400; color: #9a8972;">（在「课件」页添加任务即可查看进度）</span>`;
            Object.assign(p.style, {
                color: '#b36a00',
                textAlign: 'center',
                fontSize: '13px',
                fontWeight: '600',
                padding: '14px 8px',
                margin: '0',
                lineHeight: '1.6'
            });
            downloadsContainer.appendChild(p);
        }
        wrapperContainer.style.display = isProgressBarVisible ? 'flex' : 'none';
    } else if (emptyText) {
        emptyText.remove();
    }
}
function hideTotalProgressNow() {
    clearTimeout(totalProgressResetTimer);
    totalProgressResetTimer = null;
    totalDownloads = 0;
    completedDownloads = 0;
    activeDownloadProgress.clear();
    if (totalProgressBar) {
        totalProgressBar.style.display = 'none';
        const inner = totalProgressBar.firstChild;
        if (inner) inner.style.width = '0%';
    }
    if (totalProgressText) {
        totalProgressText.style.display = 'none';
    }
}
function updateTotalProgress() {
    if (!totalProgressBar || !totalProgressText) return;
    clearTimeout(totalProgressResetTimer);
    totalProgressResetTimer = null;
    if (totalDownloads <= 0) {
        hideTotalProgressNow();
        return;
    }
    if (completedDownloads > totalDownloads) {
        completedDownloads = totalDownloads;
    }
    let activeFraction = 0;
    activeDownloadProgress.forEach(frac => {
        if (typeof frac === 'number' && !Number.isNaN(frac) && frac > 0) {
            activeFraction += Math.min(1, frac);
        }
    });
    const effectiveCompleted = Math.min(totalDownloads, completedDownloads + activeFraction);
    const pct = Math.min(100, Math.round((effectiveCompleted / totalDownloads) * 100));
    const done = completedDownloads >= totalDownloads;
    const progressInner = totalProgressBar.firstChild;
    totalProgressText.style.display = 'block';
    totalProgressBar.style.display = 'block';
    if (progressInner) {
        progressInner.style.width = `${done ? 100 : pct}%`;
        progressInner.style.backgroundColor = done ? '#2f9e5b' : '#e8890c';
    }
    totalProgressText.style.color = done ? '#2f7d4b' : '#5b462e';
    totalProgressText.textContent = done
        ? `全部完成 (${completedDownloads}/${totalDownloads})`
        : `总进度 ${completedDownloads}/${totalDownloads} (${pct}%)`;
    if (done) {
        totalProgressResetTimer = setTimeout(() => {
            if (completedDownloads >= totalDownloads && activeDownloadProgress.size === 0) {
                hideTotalProgressNow();
                updateDownloadsContainerVisibility();
                if (typeof xyScheduleDrawerFit === 'function') xyScheduleDrawerFit();
            }
        }, 700);
    }
}
if (!document.getElementById('total-progress-styles')) {
    const style = document.createElement('style');
    style.id = 'total-progress-styles';
    style.textContent = `
        #totalProgressBar > div {
            transition: width 0.16s linear, background-color 0.2s ease;
        }
        .xy-dl-item {
            display: flex;
            flex-direction: column;
            gap: 6px;
            padding: 9px 10px;
            margin-top: 8px;
            border: 1px solid #efe3cf;
            border-radius: 10px;
            background: #fff;
            transition: opacity 0.16s ease, transform 0.16s ease;
        }
        .xy-dl-item.xy-dl-leaving {
            opacity: 0;
            transform: translateY(-4px);
            pointer-events: none;
        }
        .xy-dl-head {
            display: flex;
            align-items: center;
            gap: 8px;
            min-width: 0;
        }
        .xy-dl-name {
            flex: 1;
            min-width: 0;
            overflow: hidden;
            text-overflow: ellipsis;
            white-space: nowrap;
            font-size: 12.5px;
            font-weight: 600;
            color: #4b3722;
        }
        .xy-dl-pct {
            flex-shrink: 0;
            font-size: 11.5px;
            font-weight: 700;
            color: #c56a00;
            font-variant-numeric: tabular-nums;
        }
        .xy-dl-stop {
            flex-shrink: 0;
            height: 22px;
            padding: 0 8px;
            border: 1px solid #f0cfc6;
            border-radius: 6px;
            background: #fff5f2;
            color: #c0523c;
            font-size: 11px;
            font-weight: 600;
            cursor: pointer;
        }
        .xy-dl-stop:hover {
            background: #ffe8e2;
        }
        .xy-dl-track {
            width: 100%;
            height: 6px;
            border-radius: 999px;
            background: #f1e6d4;
            overflow: hidden;
        }
        .xy-dl-bar {
            height: 100%;
            width: 0%;
            border-radius: 999px;
            background: #e8890c;
            transition: width 0.12s linear;
        }
        .xy-dl-meta {
            display: flex;
            align-items: center;
            justify-content: space-between;
            gap: 8px;
            font-size: 11px;
            color: #9a8972;
            font-variant-numeric: tabular-nums;
        }
    `;
    document.head.appendChild(style);
}
updateIndicator();
updateDownloadsContainerVisibility();
function removeProgressItem(progressContainer) {
    if (!progressContainer || !progressContainer.parentNode) return;
    progressContainer.classList.add('xy-dl-leaving');
    const isVisible = progressContainer.offsetParent !== null && !progressContainer.closest('[hidden]');
    updateIndicator();
    updateDownloadsContainerVisibility();
    if (!isVisible) {
        progressContainer.remove();
        updateIndicator();
        updateDownloadsContainerVisibility();
        return;
    }
    setTimeout(() => {
        progressContainer.remove();
        updateIndicator();
        updateDownloadsContainerVisibility();
        if (typeof xyScheduleDrawerFit === 'function') xyScheduleDrawerFit();
    }, 160);
}
function courseDownload(file_url, file_name) {
    return new Promise((resolve, reject) => {
        const videoGuess = isVideoFile('', file_name) || isStreamUrl(file_url) || /vod\./i.test(String(file_url));
        file_name = ensureFileName(file_name, file_url, videoGuess);
        const useThirdPartyDownload = localStorage.getItem('useThirdPartyDownload') === 'true';
        const token = getCookie();
        const container = document.getElementById('downloadsContainer') || downloadsContainer;
        const controller = new AbortController();
        const signal = controller.signal;
        const progressContainer = document.createElement('div');
        progressContainer.className = 'xy-dl-item';
        progressContainer.dataset.progress = '0';
        const headRow = document.createElement('div');
        headRow.className = 'xy-dl-head';
        const progressText = document.createElement('span');
        progressText.className = 'xy-dl-name';
        progressText.textContent = file_name;
        progressText.title = file_name;
        const progressPercentText = document.createElement('span');
        progressPercentText.className = 'xy-dl-pct';
        progressPercentText.textContent = '0%';
        const stopButton = document.createElement('button');
        stopButton.type = 'button';
        stopButton.className = 'xy-dl-stop';
        stopButton.textContent = '停止';
        headRow.appendChild(progressText);
        headRow.appendChild(progressPercentText);
        headRow.appendChild(stopButton);
        const progressBarContainer = document.createElement('div');
        progressBarContainer.className = 'xy-dl-track';
        const progressBar = document.createElement('div');
        progressBar.className = 'xy-dl-bar progressBar';
        progressBarContainer.appendChild(progressBar);
        const metaRow = document.createElement('div');
        metaRow.className = 'xy-dl-meta';
        const fileSizeSpan = document.createElement('span');
        fileSizeSpan.textContent = useThirdPartyDownload ? '交由浏览器/第三方下载' : '连接中...';
        const speedText = document.createElement('span');
        speedText.textContent = '';
        const remainingTimeText = document.createElement('span');
        remainingTimeText.textContent = '';
        metaRow.appendChild(fileSizeSpan);
        metaRow.appendChild(speedText);
        metaRow.appendChild(remainingTimeText);
        progressContainer.appendChild(headRow);
        progressContainer.appendChild(progressBarContainer);
        progressContainer.appendChild(metaRow);
        container.appendChild(progressContainer);
        activeDownloadProgress.set(progressContainer, 0);
        window.AbortController = window.AbortController || {};
        window.AbortController[file_name] = controller;
        let settled = false;
        const finishTask = (ok, err) => {
            if (settled) return;
            settled = true;
            activeDownloadProgress.delete(progressContainer);
            progressContainer.dataset.progress = '1';
            completedDownloads++;
            removeProgressItem(progressContainer);
            updateTotalProgress();
            if (ok) resolve();
            else reject(err);
        };
        stopButton.onclick = () => {
            controller.abort();
            finishTask(false, new DOMException('Aborted', 'AbortError'));
        };
        updateIndicator();
        updateDownloadsContainerVisibility();
        updateTotalProgress();
        saveDownloadHistory(file_name, file_url);
        if (useThirdPartyDownload) {
            handleThirdPartyDownload(file_url, file_name, progressBar, progressPercentText, progressContainer, () => {
                finishTask(true);
            });
        } else {
            handleFetchDownload(file_url, token, signal, fileSizeSpan, progressBar, progressPercentText,
                speedText, remainingTimeText, progressContainer, file_name, () => {
                    finishTask(true);
                }, err => {
                    finishTask(false, err);
                });
        }
    });
}
function addProgressBarStyles() {
    // 样式已内聚在 total-progress-styles 中，保留空函数兼容旧调用
}
function bytesToSize(bytes) {
    const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
    if (!bytes || bytes <= 0) return '0 B';
    const i = Math.min(sizes.length - 1, Math.floor(Math.log(bytes) / Math.log(1024)));
    return (bytes / Math.pow(1024, i)).toFixed(i === 0 ? 0 : 1) + ' ' + sizes[i];
}
function handleThirdPartyDownload(file_url, file_name, progressBar, progressPercentText, progressContainer, resolve) {
    const downloadLink = document.createElement('a');
    downloadLink.href = file_url;
    downloadLink.download = file_name;
    downloadLink.setAttribute('data-downloadurl', `application/octet-stream:${file_name}:${file_url}`);
    document.body.appendChild(downloadLink);
    downloadLink.click();
    document.body.removeChild(downloadLink);
    progressContainer.dataset.progress = '1';
    if (activeDownloadProgress.has(progressContainer)) {
        activeDownloadProgress.set(progressContainer, 1);
    }
    progressBar.style.width = '100%';
    progressPercentText.textContent = '100%';
    setTimeout(() => {
        resolve();
    }, 350);
}
function handleFetchDownload(file_url, token, signal, fileSizeSpan, progressBar, progressPercentText, speedText, remainingTimeText, progressContainer, file_name, resolve, reject) {
    let lastSpeedTime = Date.now();
    let lastSpeedBytes = 0;
    let lastUiUpdate = 0;
    fetch(file_url, {
        signal,
        headers: {
            Authorization: `Bearer ${token}`
        }
    })
        .then(response => {
            if (!response.ok) throw new Error(`HTTP ${response.status}`);
            const contentLength = parseInt(response.headers.get('Content-Length') || '0', 10) || 0;
            fileSizeSpan.textContent = contentLength > 0 ? bytesToSize(contentLength) : '大小未知';
            const reader = response.body.getReader();
            let receivedBytes = 0;
            const chunks = [];
            function processResult(result) {
                if (result.done) {
                    const blob = new Blob(chunks, { type: 'application/octet-stream' });
                    chunks.length = 0;
                    const downloadUrl = URL.createObjectURL(blob);
                    const a = document.createElement('a');
                    a.href = downloadUrl;
                    a.download = file_name;
                    document.body.appendChild(a);
                    a.click();
                    document.body.removeChild(a);
                    setTimeout(() => URL.revokeObjectURL(downloadUrl), 1000);
                    progressBar.style.width = '100%';
                    progressPercentText.textContent = '100%';
                    progressContainer.dataset.progress = '1';
                    if (activeDownloadProgress.has(progressContainer)) {
                        activeDownloadProgress.set(progressContainer, 1);
                    }
                    resolve();
                    return;
                }
                chunks.push(result.value);
                receivedBytes += result.value.length;
                const now = Date.now();
                if (now - lastUiUpdate >= 100) {
                    lastUiUpdate = now;
                    if (contentLength > 0) {
                        const fraction = Math.min(1, receivedBytes / contentLength);
                        const pct = Math.round(fraction * 100);
                        progressContainer.dataset.progress = fraction.toFixed(3);
                        if (activeDownloadProgress.has(progressContainer)) {
                            activeDownloadProgress.set(progressContainer, fraction);
                        }
                        progressBar.style.width = `${pct}%`;
                        progressPercentText.textContent = `${pct}%`;
                        updateTotalProgress();
                    } else {
                        progressPercentText.textContent = bytesToSize(receivedBytes);
                    }
                }
                const timeDiff = (now - lastSpeedTime) / 1000;
                if (timeDiff >= 0.4) {
                    const bytesPerSecond = (receivedBytes - lastSpeedBytes) / timeDiff;
                    speedText.textContent = `${bytesToSize(bytesPerSecond)}/s`;
                    if (contentLength > 0 && bytesPerSecond > 0) {
                        const remainingTime = (contentLength - receivedBytes) / bytesPerSecond;
                        remainingTimeText.textContent = `剩余 ${formatTime(remainingTime)}`;
                    }
                    lastSpeedTime = now;
                    lastSpeedBytes = receivedBytes;
                }
                reader.read().then(processResult).catch(reject);
            }
            reader.read().then(processResult).catch(reject);
        })
        .catch(e => {
            reject(e);
        });
}
function formatTime(seconds) {
    if (seconds === Infinity || isNaN(seconds)) {
        return '计算中...';
    }
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const remainingSeconds = Math.floor(seconds % 60);
    let timeString = '';
    if (hours > 0) {
        timeString += `${hours}小时 `;
    }
    if (minutes > 0 || hours > 0) {
        timeString += `${minutes}分钟 `;
    }
    timeString += `${remainingSeconds}秒`;
    return timeString.trim();
}
window.updateUI = function () {
    const download_list = document.getElementById("download_list");
    const container = createOrUpdateContainer(download_list);
    createOrUpdateSearchInput(container);
    createOrUpdateQuickFilterSelect(container);
    createOrUpdateSortSelect(container);
    createOrUpdateSelectAllCheckbox(download_list);
    createOrUpdateBulkDownloadButton(download_list);
    createOrUpdateTreeViewButton(download_list);
    createOrUpdateHiddenProbeButton(download_list);
}
function createOrUpdateContainer(parent) {
    let container = document.getElementById("searchAndFilterContainer");
    if (!container) {
        container = document.createElement("div");
        container.id = "searchAndFilterContainer";
        Object.assign(container.style, {
            position: "relative",
            display: "flex",
            flexDirection: "column",
            marginTop: '30px',
            marginBottom: '20px',
            padding: '15px',
            backgroundColor: 'rgba(255, 249, 230, 0.9)',
            borderRadius: '10px',
            boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)',
            border: '2px solid #ffd700',
            zIndex: '10000'
        });
        const inputContainer = document.createElement("div");
        Object.assign(inputContainer.style, {
            display: "flex",
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: '15px',
            zIndex: '2'
        });
        container.appendChild(inputContainer);
        parent.prepend(container);
    }
    return container;
}
function createOrUpdateSearchInput(container) {
    let searchInput = document.getElementById("searchInput");
    if (!searchInput) {
        searchInput = document.createElement("input");
        searchInput.type = "text";
        searchInput.placeholder = "搜索文件名/后缀名";
        searchInput.id = "searchInput";
        searchInput.className = "course-search-input";
        Object.assign(searchInput.style, {
            width: '200px',
            height: '38px',
            padding: '0 40px 0 15px',
            flex: '1',
            marginRight: '10px',
            border: '2px solid #ffa500',
            borderRadius: '20px',
            outline: 'none',
            color: '#ffa500',
            fontSize: '14px',
            fontWeight: 'bold',
            backgroundColor: '#fff',
            transition: 'all 0.3s ease',
            boxShadow: '0 2px 5px rgba(255, 165, 0, 0.2)',
        });
        searchInput.addEventListener("input", () => filterList(searchInput.value));
        searchInput.addEventListener("focus", () => {
            searchInput.style.boxShadow = '0 0 8px rgba(255, 165, 0, 0.5)';
            searchInput.style.borderColor = '#ff8c00';
        });
        searchInput.addEventListener("blur", () => {
            searchInput.style.boxShadow = '0 2px 5px rgba(255, 165, 0, 0.2)';
            searchInput.style.borderColor = '#ffa500';
        });
        const style = document.createElement('style');
        style.textContent = `
            .course-search-input::placeholder{
                color: #ffa500;
            }
            .search-input-wrap {
                position: relative;
                display: flex;
                align-items: center;
                flex: 1;
                min-width: 0;
            }
            .search-input-wrap .search-input-icon {
                position: absolute;
                right: 12px;
                display: inline-flex;
                color: #a8967e;
                font-size: 12px;
                pointer-events: none;
            }
            .search-input-wrap #searchInput {
                width: 100% !important;
                margin: 0 !important;
            }
        `;
        document.head.appendChild(style);
        const inputWrapper = document.createElement('div');
        inputWrapper.className = 'search-input-wrap';
        inputWrapper.innerHTML = `<span class="search-input-icon">${xyIcon('magnifying-glass')}</span>`;
        inputWrapper.appendChild(searchInput);
        container.querySelector("div").appendChild(inputWrapper);
    }
    searchInput.value = window.currentSearchKeyword || '';
}
function createOrUpdateQuickFilterSelect(container) {
    let quickFilterSelect = document.getElementById("quickFilterSelect");
    if (!quickFilterSelect) {
        quickFilterSelect = createCustomSelect("quickFilterSelect", "筛选类别");
        quickFilterSelect.addEventListener("change", (e) => filterListByCategory(e.detail));
        container.querySelector("div").appendChild(quickFilterSelect);
    }
    updateCustomSelectOptions(quickFilterSelect, window.quickFilters);
    setCustomSelectValue(quickFilterSelect, window.currentFilterCategory || '');
}
function createOrUpdateSortSelect(container) {
    let sortSelect = document.getElementById("sortSelect");
    if (!sortSelect) {
        sortSelect = createCustomSelect("sortSelect", "排序方式");
        sortSelect.addEventListener("change", (e) => sortList(e.detail));
        container.querySelector("div").appendChild(sortSelect);
    }
    updateCustomSelectOptions(sortSelect, [
        { value: '', label: '排序方式' },
        { value: 'date_asc', label: '日期升序' },
        { value: 'date_desc', label: '日期降序' },
        { value: 'xiaoya_order', label: '小雅排序' }
    ]);
}
function createCustomSelect(id, placeholder) {
    const select = document.createElement("div");
    select.id = id;
    select.className = "custom-select";
    select.innerHTML = `
        <div class="select-selected" data-value="">${placeholder}</div>
        <div class="select-items select-hide"></div>
    `;
    const selected = select.querySelector(".select-selected");
    const items = select.querySelector(".select-items");
    selected.addEventListener("click", function (e) {
        e.stopPropagation();
        closeAllSelect(this);
        items.classList.toggle("select-hide");
        this.classList.toggle("select-arrow-active");
    });
    items.addEventListener("click", function (e) {
        e.stopPropagation();
    });
    document.addEventListener("click", closeAllSelect);
    return select;
}
function updateCustomSelectOptions(select, options) {
    const items = select.querySelector(".select-items");
    items.innerHTML = '';
    options.forEach(option => {
        const div = document.createElement("div");
        div.textContent = option.label;
        div.dataset.value = option.value;
        div.addEventListener("click", function (e) {
            e.stopPropagation();
            const selected = this.parentNode.previousElementSibling;
            selected.textContent = this.textContent;
            selected.dataset.value = this.dataset.value;
            this.parentNode.querySelector(".same-as-selected")?.classList.remove("same-as-selected");
            this.classList.add("same-as-selected");
            select.dispatchEvent(new CustomEvent('change', { detail: this.dataset.value }));
            closeAllSelect();
        });
        items.appendChild(div);
    });
    const rect = items.getBoundingClientRect();
    if (rect.bottom > window.innerHeight) {
        items.style.bottom = '100%';
        items.style.top = 'auto';
    } else {
        items.style.top = '100%';
        items.style.bottom = 'auto';
    }
}
function setCustomSelectValue(select, value) {
    const items = select.querySelector(".select-items");
    const selected = select.querySelector(".select-selected");
    const option = items.querySelector(`[data-value="${value}"]`);
    if (option) {
        selected.textContent = option.textContent;
        selected.dataset.value = value;
        items.querySelector(".same-as-selected")?.classList.remove("same-as-selected");
        option.classList.add("same-as-selected");
    }
}
function closeAllSelect(elmnt) {
    const items = document.getElementsByClassName("select-items");
    const selected = document.getElementsByClassName("select-selected");
    for (let i = 0; i < selected.length; i++) {
        if (elmnt != selected[i]) {
            selected[i].classList.remove("select-arrow-active");
        }
    }
    for (let i = 0; i < items.length; i++) {
        if (elmnt != items[i] && elmnt != selected[i]) {
            items[i].classList.add("select-hide");
        }
    }
}
function createOrUpdateSelectAllCheckbox(parent) {
    if (!document.getElementById("selectAllCheckbox")) {
        const checkboxContainer = document.createElement('div');
        Object.assign(checkboxContainer.style, {
            display: 'flex',
            position: "relative",
            alignItems: 'center',
            padding: '5px 10px',
            marginBottom: '10px'
        });
        const selectAllCheckbox = document.createElement('input');
        selectAllCheckbox.type = 'checkbox';
        selectAllCheckbox.className = 'custom-checkbox';
        selectAllCheckbox.id = 'selectAllCheckbox';
        selectAllCheckbox.style.marginRight = '10px';
        const selectAllLabel = document.createElement('label');
        selectAllLabel.htmlFor = 'selectAllCheckbox';
        selectAllLabel.textContent = '全选';
        Object.assign(selectAllLabel.style, {
            fontWeight: 'bold',
            color: '#FFA500',
            userSelect: 'none'
        });
        const selectUndownloadedBtn = document.createElement('button');
        selectUndownloadedBtn.type = 'button';
        selectUndownloadedBtn.id = 'selectUndownloadedButton';
        selectUndownloadedBtn.textContent = '选未下载';
        selectUndownloadedBtn.title = '一键勾选所有未下载或有更新的可见课件';
        selectUndownloadedBtn.addEventListener('click', handleSelectUndownloaded);
        checkboxContainer.appendChild(selectAllCheckbox);
        checkboxContainer.appendChild(selectAllLabel);
        checkboxContainer.appendChild(selectUndownloadedBtn);
        parent.prepend(checkboxContainer);
        selectAllCheckbox.addEventListener('change', handleSelectAllChange);
    }
}
function handleSelectUndownloaded() {
    const rows = document.querySelectorAll('#download_list .file-item');
    const gid = currentResourcesGroupId || getGroupIdFromUrl();
    let selectedCount = 0;
    let visibleCount = 0;
    rows.forEach(row => {
        const checkbox = row.querySelector('input[type="checkbox"]');
        const link = row.querySelector('a.download-link');
        if (!checkbox || !link) return;
        if (checkbox.getAttribute('data-visible') !== 'true') return;
        visibleCount++;
        const resourceId = link.getAttribute('data-resource-id');
        const updatedAt = link.getAttribute('data-updated-at') || '';
        const status = xyGetDownloadStatus(gid, resourceId, updatedAt);
        const shouldCheck = status !== 'downloaded';
        checkbox.checked = shouldCheck;
        if (shouldCheck) selectedCount++;
    });
    updateSelectAllCheckbox();
    syncTreeWithDownloadList();
    xyUpdateSelectionCounts();
    if (visibleCount === 0) {
        showNotification('当前没有可选择的课件', 'info');
    } else if (selectedCount > 0) {
        showNotification(`已勾选 ${selectedCount} 个未下载或已更新的课件`, 'info');
    } else {
        showNotification('当前显示的课件都已下载过啦 (≧▽≦)', 'info');
    }
}
function handleSelectAllChange() {
    const selectAllCheckbox = document.getElementById("selectAllCheckbox");
    const checkboxes = document.querySelectorAll("#download_list input[type='checkbox']:not(#selectAllCheckbox)");
    checkboxes.forEach(checkbox => {
        if (checkbox.getAttribute('data-visible') === 'true') {
            checkbox.checked = selectAllCheckbox.checked;
        }
    });
    syncTreeWithDownloadList();
    xyUpdateSelectionCounts();
}
function applyCommonButtonStyle(button, gradientColors) {
    Object.assign(button.style, {
        background: `linear-gradient(90deg, ${gradientColors.join(", ")})`,
        backgroundSize: '200% 100%',
        animation: 'flowingGradient 3s ease infinite',
        color: 'white',
        border: 'none',
        padding: '12px 24px',
        borderRadius: '30px',
        cursor: 'pointer',
        boxShadow: '0 4px 6px rgba(0,0,0,0.1), 0 1px 3px rgba(0,0,0,0.08)',
        transition: 'all 0.3s cubic-bezier(0.25, 0.8, 0.25, 1)',
        position: 'fixed',
        top: '20px',
        zIndex: 10000,
        fontSize: '16px',
        fontWeight: 'bold',
        textTransform: 'uppercase',
        letterSpacing: '1px',
        outline: 'none',
    });
    button.addEventListener('mouseover', () => {
        button.style.transform = 'translateY(-2px)';
        button.style.boxShadow = '0 7px 14px rgba(0,0,0,0.12), 0 3px 6px rgba(0,0,0,0.08)';
        button.style.filter = 'brightness(110%)';
    });
    button.addEventListener('mouseout', () => {
        button.style.transform = 'translateY(0)';
        button.style.boxShadow = '0 4px 6px rgba(0,0,0,0.1), 0 1px 3px rgba(0,0,0,0.08)';
        button.style.filter = 'brightness(100%)';
    });
    button.addEventListener('mousedown', () => {
        button.style.transform = 'translateY(1px)';
        button.style.boxShadow = '0 2px 4px rgba(0,0,0,0.1), 0 1px 2px rgba(0,0,0,0.08)';
    });
    button.addEventListener('mouseup', () => {
        button.style.transform = 'translateY(-2px)';
        button.style.boxShadow = '0 7px 14px rgba(0,0,0,0.12), 0 3px 6px rgba(0,0,0,0.08)';
    });
    button.addEventListener('focus', () => {
        button.style.boxShadow = '0 0 0 3px rgba(255,255,255,0.5), 0 4px 6px rgba(0,0,0,0.1)';
    });
    button.addEventListener('blur', () => {
        button.style.boxShadow = '0 4px 6px rgba(0,0,0,0.1), 0 1px 3px rgba(0,0,0,0.08)';
    });
}
function createOrUpdateBulkDownloadButton(parent) {
    if (!document.getElementById("bulkDownloadButton")) {
        const bulkDownloadButton = document.createElement('button');
        const bulkDownloadButtonGradient = ['#ffa500', '#ff8c00', '#ffa500'];
        bulkDownloadButton.innerHTML = '<span style="font-weight: bold;">批量下载</span>';
        bulkDownloadButton.id = "bulkDownloadButton";
        bulkDownloadButton.title = '点击下载所选文件';
        applyCommonButtonStyle(bulkDownloadButton, bulkDownloadButtonGradient);
        bulkDownloadButton.style.right = '15px';
        bulkDownloadButton.addEventListener('click', handleBulkDownload);
        parent.appendChild(bulkDownloadButton);
    }
}
async function handleBulkDownload() {
    console.log('开始批量下载');
    const checkboxes = document.querySelectorAll("#download_list input[type='checkbox']:checked");
    if (checkboxes.length === 0) {
        showNotification('还啥都没选呢（；´д｀）ゞ', 'warning');
        console.log('没有选择任何文件，批量下载已取消');
        return;
    }
    const downloadQueue = Array.from(checkboxes)
        .filter(checkbox => checkbox.checked && checkbox.getAttribute('data-visible') === 'true')
        .map(checkbox => {
            const container = checkbox.closest('div');
            const link = container.querySelector('a.download-link');
            return {
                quoteId: link.getAttribute('data-quote-id'),
                name: link.getAttribute('data-origin-name'),
                isVideo: link.getAttribute('data-video') === '1',
                resourceId: link.getAttribute('data-resource-id'),
                updatedAt: link.getAttribute('data-updated-at') || ''
            };
        });
    const startBulkDownload = () => {
        if (totalDownloads === 0) {
            totalDownloads = downloadQueue.length;
            completedDownloads = 0;
        } else {
            totalDownloads += downloadQueue.length;
        }
        updateTotalProgress();
        processDownloadQueue(downloadQueue);
    };
    console.log(`队列中的文件数: ${downloadQueue.length}`);
    if (downloadQueue.length > 10) {
        showNotification(
            `已选择 ${downloadQueue.length} 个文件，下载可能造成网络或性能瓶颈。确认继续？`,
            'confirm',
            startBulkDownload,
            () => {
                showNotification('批量下载已取消', 'info');
                console.log('用户取消了批量下载');
            }
        );
    } else {
        startBulkDownload();
    }
}
async function runWithConcurrency(items, limit, worker) {
    const results = new Array(items.length);
    let cursor = 0;
    const workerCount = Math.min(Math.max(1, limit), items.length);
    const runners = Array.from({ length: workerCount }, async () => {
        while (true) {
            const idx = cursor++;
            if (idx >= items.length) break;
            results[idx] = await worker(items[idx], idx);
        }
    });
    await Promise.all(runners);
    return results;
}
async function processDownloadQueue(downloadQueue) {
    const useThirdPartyDownload = localStorage.getItem('useThirdPartyDownload') === 'true';
    const concurrency = useThirdPartyDownload ? 1 : 4;
    await runWithConcurrency(downloadQueue, concurrency, async file => {
        try {
            console.log(`准备下载: ${file.name}`);
            const fileUrl = await window.getDownloadUrl(file.quoteId, { video: file.isVideo });
            if (isStreamUrl(fileUrl)) {
                handleStreamUrl(fileUrl, file.name);
                completedDownloads++;
                updateTotalProgress();
                return;
            }
            if (useThirdPartyDownload) {
                courseDownload(fileUrl, file.name).then(() => {
                    console.log(`完成下载: ${file.name}`);
                    xyMarkResourceDownloaded(currentResourcesGroupId || getGroupIdFromUrl(), file.resourceId, file.updatedAt, { deferred: true });
                }).catch(error => {
                    console.error(`下载失败: ${file.name}`, error);
                });
                await new Promise(resolve => setTimeout(resolve, 500));
            } else {
                try {
                    await courseDownload(fileUrl, file.name);
                    console.log(`完成下载: ${file.name}`);
                    xyMarkResourceDownloaded(currentResourcesGroupId || getGroupIdFromUrl(), file.resourceId, file.updatedAt, { deferred: true });
                } catch (error) {
                    console.error(`下载失败: ${file.name}`, error);
                }
            }
        } catch (error) {
            console.error(`处理文件失败: ${file.name}`, error);
            completedDownloads++;
            updateTotalProgress();
        }
    });
}
function sortList(order) {
    const downloadList = document.getElementById("download_list");
    const items = Array.from(downloadList.querySelectorAll(".file-item"));
    const folderSortMap = {};
    const pathStructureMap = {};
    if (course_resources) {
        course_resources.forEach(resource => {
            folderSortMap[resource.id] = resource.sort_position || 0;
            if (resource.path) {
                const pathParts = resource.path.split('/');
                let currentPath = '';
                pathParts.forEach((part, index) => {
                    const thisPath = currentPath ? `${currentPath}/${part}` : part;
                    currentPath = thisPath;
                    if (!pathStructureMap[part]) {
                        pathStructureMap[part] = {
                            depth: index,
                            sort_position: resource.sort_position || 0,
                            parent_id: index > 0 ? pathParts[index - 1] : null
                        };
                    }
                });
            }
        });
    }
    items.sort((a, b) => {
        const aLink = a.querySelector('a');
        const bLink = b.querySelector('a');
        const aParentId = aLink.getAttribute('data-parent-id');
        const bParentId = bLink.getAttribute('data-parent-id');
        const aPath = aLink.getAttribute('data-path');
        const bPath = bLink.getAttribute('data-path');
        const aPathParts = aPath ? aPath.split('/') : [];
        const bPathParts = bPath ? bPath.split('/') : [];
        if (order === 'xiaoya_order') {
            const minLength = Math.min(aPathParts.length, bPathParts.length);
            for (let i = 0; i < minLength; i++) {
                const aId = aPathParts[i];
                const bId = bPathParts[i];
                if (aId !== bId) {
                    const aSortPosition = folderSortMap[aId] || 0;
                    const bSortPosition = folderSortMap[bId] || 0;
                    return aSortPosition - bSortPosition;
                }
            }
            if (aPathParts.length !== bPathParts.length) {
                return aPathParts.length - bPathParts.length;
            }
            const aFolderPosition = folderSortMap[aParentId] || Infinity;
            const bFolderPosition = folderSortMap[bParentId] || Infinity;
            if (aFolderPosition !== bFolderPosition) {
                return aFolderPosition - bFolderPosition;
            }
            const aId = aLink.getAttribute('data-resource-id');
            const bId = bLink.getAttribute('data-resource-id');
            return aId.localeCompare(bId);
        } else {
            const aDate = new Date(aLink.getAttribute('data-created-at'));
            const bDate = new Date(bLink.getAttribute('data-created-at'));
            if (order === 'date_asc') {
                return aDate - bDate;
            } else if (order === 'date_desc') {
                return bDate - aDate;
            }
        }
    });
    items.forEach(item => downloadList.appendChild(item));
    applyFilters();
}
window.toggleListVisibility = function () {
    if (window.xyWorkspace) {
        window.xyWorkspace.toggle('files');
    }
}
function filterList(keyword) {
    window.currentSearchKeyword = keyword.toLowerCase();
    const searchInput = document.getElementById("searchInput");
    if (searchInput) {
        searchInput.value = keyword;
    }
    applyFilters();
}
function filterListByCategory(categoryValue) {
    window.currentFilterCategory = categoryValue;
    applyFilters();
}
function applyFilters() {
    var searchKeyword = window.currentSearchKeyword;
    var filterCategory = window.currentFilterCategory;
    var extensions = filterCategory ? filterCategory.split(',').map(ext => ext.trim()) : [];
    var containers = document.querySelectorAll("#download_list .file-item");
    containers.forEach(function (container) {
        var file = container.querySelector("a");
        var checkbox = container.querySelector("input[type='checkbox']");
        var fileName = file.getAttribute('data-origin-name').toLowerCase();
        var fileExtension = fileName.slice(((fileName.lastIndexOf(".") - 1) >>> 0) + 2);
        var isSearchMatch = searchKeyword === '' || fileName.includes(searchKeyword);
        var isFilterMatch = filterCategory === "" || extensions.includes(fileExtension);
        var isVisible = isSearchMatch && isFilterMatch;
        container.style.display = isVisible ? "flex" : "none";
        checkbox.setAttribute('data-visible', isVisible.toString());
    });
    const selectAllCheckbox = document.getElementById('selectAllCheckbox');
    if (selectAllCheckbox) {
        const visibleCheckboxes = Array.from(document.querySelectorAll("#download_list .file-item input[type='checkbox'][data-visible='true']"));
        const allVisibleChecked = visibleCheckboxes.every(checkbox => checkbox.checked);
        selectAllCheckbox.checked = visibleCheckboxes.length > 0 && allVisibleChecked;
    }
    xyUpdateSelectionCounts();
    var visibleItems = document.querySelectorAll("#download_list .file-item[style*='display: flex']");
    var download_list = document.getElementById("download_list");
    var noResultsMessage = download_list.querySelector('.xy-no-results');
    if (visibleItems.length === 0) {
        if (!noResultsMessage) {
            noResultsMessage = document.createElement('p');
            noResultsMessage.className = 'xy-no-results';
            noResultsMessage.style.color = '#FFA500';
            noResultsMessage.style.textAlign = 'center';
            noResultsMessage.style.fontWeight = 'bold';
            noResultsMessage.innerHTML = '<span style="font-size: 1.2em;"><span style="color: red;">没有</span></span>课件( ´･･)ﾉ(._.`)';
            download_list.appendChild(noResultsMessage);
        }
    } else {
        if (noResultsMessage) {
            download_list.removeChild(noResultsMessage);
        }
    }
}
const TREE_VIEW_CONFIG = {
    buttonId: 'treeViewButton',
    containerId: 'treeContainer',
    contentId: 'treeContent',
    loadingId: 'loadingAnimation',
    buttonText: '课程结构'
};
let treeBuildToken = 0;
function createOrUpdateTreeViewButton(parent) {
    let treeViewButton = document.getElementById(TREE_VIEW_CONFIG.buttonId);
    let treeContainer = document.getElementById(TREE_VIEW_CONFIG.containerId);
    if (!treeViewButton) {
        treeViewButton = createTreeViewButton();
        treeViewButton.title = '查看课程结构';
        parent.appendChild(treeViewButton);
    }
    if (!treeContainer) {
        treeContainer = createTreeContainer();
        document.body.appendChild(treeContainer);
    }
    if (treeContainer && treeContainer.dataset.xyBuilt === '1') {
        const existingContent = treeContainer.querySelector('#treeContent');
        const existingLoading = treeContainer.querySelector('#loadingAnimation');
        if (existingContent && existingLoading) {
            setupTreeViewButtonEvents(treeViewButton, treeContainer, existingContent, existingLoading);
        }
        return;
    }
    treeContainer.innerHTML = '';
    treeContainer.appendChild(createTreeHeader(treeContainer));
    const searchContainer = createSearchContainer();
    treeContainer.appendChild(searchContainer);
    const contentWrapper = document.createElement('div');
    contentWrapper.id = 'treeContentWrapper';
    treeContainer.appendChild(contentWrapper);
    const loadingAnimation = createLoadingAnimation();
    const treeContent = createTreeContent();
    contentWrapper.appendChild(loadingAnimation);
    contentWrapper.appendChild(treeContent);
    const footer = document.createElement('div');
    footer.className = 'tree-footer';
    const summary = document.createElement('span');
    summary.id = 'treeSelectionSummary';
    summary.textContent = '已选 0 个文件';
    footer.appendChild(summary);
    footer.appendChild(createTreeBulkDownloadButton());
    treeContainer.appendChild(footer);
    const expandAllButton = treeContainer.querySelector('#treeExpandAllButton');
    const collapseAllButton = treeContainer.querySelector('#treeCollapseAllButton');
    if (expandAllButton) expandAllButton.addEventListener('click', () => setAllFolders(treeContainer, true));
    if (collapseAllButton) collapseAllButton.addEventListener('click', () => setAllFolders(treeContainer, false));
    const searchInput = searchContainer.querySelector('#treeSearchInput');
    const clearSearchButton = searchContainer.querySelector('#treeClearSearchButton');
    const prevButton = searchContainer.querySelector('#treePrevButton');
    const nextButton = searchContainer.querySelector('#treeNextButton');
    let currentMatchIndex = -1;
    let matches = [];
    let highlightTimeout;
    let searchDebounce = null;
    if (clearSearchButton) clearSearchButton.addEventListener('click', clearTreeSearch);
    if (searchInput) {
        searchInput.addEventListener('input', () => {
            clearTimeout(searchDebounce);
            searchDebounce = setTimeout(performTreeSearch, 180);
        });
        searchInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                clearTimeout(searchDebounce);
                performTreeSearch();
            }
        });
    }
    if (prevButton) prevButton.addEventListener('click', () => navigateMatches(-1));
    if (nextButton) nextButton.addEventListener('click', () => navigateMatches(1));
    function performTreeSearch() {
        if (!searchInput) return;
        const searchTerm = searchInput.value.toLowerCase().trim();
        if (searchTerm === '') {
            clearTreeSearch();
            return;
        }
        const treeItems = treeContainer.querySelectorAll('.item-content');
        matches = [];
        removeAllHighlights();
        treeItems.forEach(item => {
            const nameSpan = item.querySelector('.folder, .tree-file-name');
            if (!nameSpan) return;
            const textContent = nameSpan.textContent.trim();
            const span = nameSpan;
            if (textContent && textContent.toLowerCase().includes(searchTerm)) {
                matches.push(span);
                expandParentFolders(item.closest('li'));
            }
        });
        currentMatchIndex = matches.length > 0 ? 0 : -1;
        updateNavigationButtons();
        updateSearchInfo();
        if (matches.length > 0) {
            highlightCurrentMatch();
            scrollToMatch(currentMatchIndex);
        }
    }
    function navigateMatches(direction) {
        if (matches.length === 0) return;
        currentMatchIndex += direction;
        if (currentMatchIndex < 0) currentMatchIndex = matches.length - 1;
        if (currentMatchIndex >= matches.length) currentMatchIndex = 0;
        updateNavigationButtons();
        updateSearchInfo();
        highlightCurrentMatch();
        scrollToMatch(currentMatchIndex);
    }
    function updateSearchInfo() {
        const searchInfo = document.getElementById('treeSearchInfo');
        if (searchInfo) {
            if (matches.length > 0) {
                searchInfo.textContent = `${currentMatchIndex + 1} / ${matches.length}`;
            } else {
                searchInfo.textContent = '无匹配结果';
            }
        }
    }
    function highlightCurrentMatch() {
        removeAllHighlights();
        if (currentMatchIndex >= 0 && currentMatchIndex < matches.length) {
            const currentMatch = matches[currentMatchIndex];
            const fragment = document.createDocumentFragment();
            while (currentMatch.firstChild) {
                fragment.appendChild(currentMatch.firstChild);
            }
            fragment.childNodes.forEach(node => {
                if (node.nodeType === Node.TEXT_NODE) {
                    const highlightSpan = document.createElement('span');
                    highlightSpan.className = 'highlight';
                    highlightSpan.textContent = node.textContent;
                    node.parentNode.replaceChild(highlightSpan, node);
                }
            });
            currentMatch.appendChild(fragment);
            scrollToMatch(currentMatchIndex);
            clearTimeout(highlightTimeout);
            highlightTimeout = setTimeout(() => {
                removeAllHighlights();
            }, 2000);
        }
    }
    function removeAllHighlights() {
        treeContainer.querySelectorAll('.highlight').forEach(el => {
            const parent = el.parentNode;
            while (el.firstChild) {
                parent.insertBefore(el.firstChild, el);
            }
            parent.removeChild(el);
        });
    }
    function scrollToMatch(index) {
        if (index >= 0 && index < matches.length) {
            const contentWrapper = document.getElementById('treeContentWrapper');
            const matchElement = matches[index];
            const wrapperRect = contentWrapper.getBoundingClientRect();
            const matchRect = matchElement.getBoundingClientRect();
            contentWrapper.scrollTop += matchRect.top - wrapperRect.top - wrapperRect.height / 2 + matchRect.height / 2;
            matchElement.scrollIntoView({ block: "nearest", inline: "nearest" });
        }
    }
    function clearTreeSearch() {
        const searchInput = document.getElementById('treeSearchInput');
        const searchInfo = document.getElementById('treeSearchInfo');
        if (searchInput) {
            searchInput.value = '';
        }
        if (searchInfo) {
            searchInfo.textContent = '';
        }
        removeAllHighlights();
        matches = [];
        currentMatchIndex = -1;
        updateNavigationButtons();
    }
    function updateNavigationButtons() {
        prevButton.disabled = matches.length === 0;
        nextButton.disabled = matches.length === 0;
    }
    function expandParentFolders(element) {
        let current = element;
        while (current !== treeContainer) {
            if (current.tagName === 'LI') {
                const folderToggle = current.querySelector('.folder-toggle');
                const ul = current.querySelector('ul');
                if (folderToggle && ul) {
                    folderToggle.classList.add('open');
                    ul.classList.remove('collapsed');
                    ul.classList.add('expanded');
                    ul.style.display = 'block';
                    ul.style.height = 'auto';
                }
            }
            current = current.parentElement;
        }
    }
    setupTreeViewButtonEvents(treeViewButton, treeContainer, treeContent, loadingAnimation);
    setupTreeCheckboxEvents(treeContainer);
    addTreeViewStyles();
    setInitialFoldState(treeContainer);
    treeContainer.dataset.xyBuilt = '1';
}
function setInitialFoldState(container, expand = false) {
    const rootUl = container.querySelector('ul');
    if (!rootUl) return;
    const subFolders = rootUl.querySelectorAll('li > ul');
    subFolders.forEach(ul => {
        ul.classList.toggle('collapsed', !expand);
        ul.classList.toggle('expanded', expand);
        ul.style.display = expand ? 'block' : 'none';
        ul.style.height = '';
        const toggle = ul.parentElement.querySelector('.folder-toggle');
        if (toggle) {
            toggle.classList.toggle('open', expand);
            toggle.setAttribute('aria-expanded', String(expand));
            const folderName = ul.parentElement.querySelector('.folder')?.textContent || '文件夹';
            toggle.setAttribute('aria-label', `${expand ? '收起' : '展开'} ${folderName}`);
        }
        setFolderIconState(ul.parentElement, expand);
    });
}
function createTreeViewButton() {
    const button = document.createElement('button');
    button.type = 'button';
    button.id = TREE_VIEW_CONFIG.buttonId;
    button.textContent = TREE_VIEW_CONFIG.buttonText;
    return button;
}
function createTreeHeader(treeContainer) {
    const header = document.createElement('div');
    header.className = 'tree-head';
    header.innerHTML = `
        <div class="tree-head-title">
            <span class="tree-head-icon">${xyIcon('folder-tree')}</span>
            <span>课程结构</span>
            <span class="tree-head-count" id="treeFileCount">0 个文件</span>
        </div>
        <div class="tree-head-actions">
            <button type="button" class="tree-tool-btn" id="treeExpandAllButton">展开全部</button>
            <button type="button" class="tree-tool-btn" id="treeCollapseAllButton">收起全部</button>
            <button type="button" class="tree-tool-btn tree-back-btn" id="treeBackButton">返回列表</button>
        </div>
    `;
    const backButton = header.querySelector('#treeBackButton');
    if (backButton) {
        backButton.addEventListener('click', () => treeContainer.close());
    }
    return header;
}
function createTreeBulkDownloadButton() {
    const button = document.createElement('button');
    button.type = 'button';
    button.id = 'treeBulkDownloadButton';
    button.innerHTML = `
        ${xyIcon('download')}
        <span>下载所选</span>
    `;
    button.addEventListener('click', handleBulkDownload);
    return button;
}
function createSearchContainer() {
    const searchContainer = document.createElement('div');
    searchContainer.className = 'tree-search';
    searchContainer.innerHTML = `
        <div class="tree-search-box">
            <span class="tree-search-icon">${xyIcon('magnifying-glass')}</span>
            <input type="text" id="treeSearchInput" placeholder="搜索文件或文件夹" autocomplete="off" />
        </div>
        <button type="button" id="treeClearSearchButton" class="tree-icon-btn" title="清除搜索">${xyIcon('xmark')}</button>
        <button type="button" id="treePrevButton" class="tree-icon-btn" title="上一个" disabled>${xyIcon('chevron-left')}</button>
        <button type="button" id="treeNextButton" class="tree-icon-btn" title="下一个" disabled>${xyIcon('chevron-right')}</button>
        <span id="treeSearchInfo" class="search-info"></span>
    `;
    return searchContainer;
}
function createTreeContainer() {
    const container = document.createElement('div');
    container.id = TREE_VIEW_CONFIG.containerId;
    container.style.display = 'none';
    container.close = function () {
        const hadFocus = this.contains(document.activeElement);
        this.style.display = 'none';
        if (hadFocus) {
            setTimeout(() => {
                const button = document.getElementById(TREE_VIEW_CONFIG.buttonId);
                if (button) button.focus({ preventScroll: true });
            }, 0);
        }
    };
    return container;
}
function createTreeContent() {
    const content = document.createElement('div');
    content.id = TREE_VIEW_CONFIG.contentId;
    content.innerHTML = `
        <div class="tree-placeholder">
            <div class="tree-placeholder-icon">${xyIcon('seedling')}</div>
            <strong>课程结构</strong>
            <span>点击「课程结构」开始构建</span>
        </div>
    `;
    return content;
}
function createLoadingAnimation() {
    const loading = document.createElement('div');
    loading.id = TREE_VIEW_CONFIG.loadingId;
    loading.className = 'tree-loading';
    loading.style.display = 'none';
    loading.innerHTML = '<div class="loader"></div>';
    return loading;
}
function setAllFolders(container, expand) {
    const uls = [...container.querySelectorAll('#treeContent li > ul')];
    if (!expand) uls.reverse();
    uls.forEach(ul => {
        ul.classList.toggle('collapsed', !expand);
        ul.classList.toggle('expanded', expand);
        ul.style.display = expand ? 'block' : 'none';
        ul.style.height = '';
        const toggle = ul.parentElement.querySelector('.folder-toggle');
        if (toggle) {
            toggle.classList.toggle('open', expand);
            toggle.setAttribute('aria-expanded', String(expand));
            const folderName = ul.parentElement.querySelector('.folder')?.textContent || '文件夹';
            toggle.setAttribute('aria-label', `${expand ? '收起' : '展开'} ${folderName}`);
        }
        setFolderIconState(ul.parentElement, expand);
    });
}
function setFolderIconState(folderLi, expand) {
    if (!folderLi) return;
    const icon = folderLi.querySelector(':scope > .item-content .folder-icon i');
    if (icon) {
        icon.className = `fa-solid ${expand ? 'fa-folder-open' : 'fa-folder'} xy-icon`;
    }
}
function updateTreeSelectionSummary() {
    const summary = document.getElementById('treeSelectionSummary');
    const headerCount = document.getElementById('treeFileCount');
    const bulkButton = document.getElementById('treeBulkDownloadButton');
    if (!summary && !headerCount && !bulkButton) return;
    const checkboxes = [...document.querySelectorAll('#download_list .file-item input[type="checkbox"]')];
    const selected = checkboxes.filter(checkbox => checkbox.checked).length;
    if (summary) summary.textContent = `已选 ${selected} / ${checkboxes.length} 个文件`;
    if (headerCount) headerCount.textContent = `${checkboxes.length} 个文件`;
    if (bulkButton) bulkButton.disabled = selected === 0;
}
function setupTreeViewButtonEvents(button, container, content, loading) {
    button.onclick = async () => {
        if (!course_resources) {
            showNotification('课程资源尚未加载，请稍后再试。', 'warning');
            return;
        }
        if (container.style.display !== 'none') {
            container.close();
            return;
        }
        container.style.display = 'block';
        const buildToken = ++treeBuildToken;
        content.innerHTML = '';
        content.style.display = 'none';
        loading.style.display = 'flex';
        const searchInput = container.querySelector('#treeSearchInput');
        const searchInfo = container.querySelector('#treeSearchInfo');
        const prevButton = container.querySelector('#treePrevButton');
        const nextButton = container.querySelector('#treeNextButton');
        if (searchInput) {
            searchInput.value = '';
            searchInput.disabled = true;
        }
        if (searchInfo) searchInfo.textContent = '';
        if (prevButton) prevButton.disabled = true;
        if (nextButton) nextButton.disabled = true;
        updateTreeSelectionSummary();
        requestAnimationFrame(() => {
            const section = document.getElementById('xy-tree-section');
            if (section) section.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        });
        const itemCount = countTreeItems(course_resources);
        const delay = Math.min(Math.max(itemCount * 6, 180), 900);
        await new Promise(resolve => setTimeout(resolve, delay));
        if (buildToken !== treeBuildToken) return;
        try {
            const treeHtml = await createTreeHTML();
            if (buildToken !== treeBuildToken) return;
            content.innerHTML = treeHtml;
            addFolderToggle(content);
            syncTreeWithDownloadList();
            const folderCount = content.querySelectorAll('.folder-toggle').length;
            setInitialFoldState(container, folderCount > 0 && folderCount <= 8);
            addPreviewButtonListeners();
            updateTreeSelectionSummary();
            content.style.opacity = '0';
            requestAnimationFrame(() => {
                if (buildToken !== treeBuildToken) return;
                content.style.transition = 'opacity .2s ease';
                content.style.opacity = '1';
            });
        } catch (error) {
            if (buildToken !== treeBuildToken) return;
            console.error('构建课程结构失败:', error);
            content.innerHTML = '<div class="tree-empty">课程结构构建失败，请稍后重试</div>';
        } finally {
            if (buildToken === treeBuildToken) {
                loading.style.display = 'none';
                content.style.display = 'block';
                if (searchInput) searchInput.disabled = false;
            }
        }
    };
}
function countTreeItems(resources) {
    if (!resources) return 0;
    if (Array.isArray(resources)) {
        let count = 0;
        for (const resource of resources) {
            count++;
            if (resource.children) {
                count += countTreeItems(resource.children);
            }
        }
        return count;
    } else if (typeof resources === 'object') {
        let count = 1;
        for (const key in resources) {
            if (resources.hasOwnProperty(key) && typeof resources[key] === 'object') {
                count += countTreeItems(resources[key]);
            }
        }
        return count;
    } else {
        return 1;
    }
}
function setupTreeCheckboxEvents(container) {
    container.removeEventListener('change', onTreeCheckboxChange);
    container.addEventListener('change', onTreeCheckboxChange);
}
function onTreeCheckboxChange(e) {
    if (e.target.classList.contains('tree-checkbox')) {
        handleTreeCheckboxChange(e.target);
    }
}
function handleTreeCheckboxChange(checkbox) {
    batchUpdate(checkbox);
    updateSelectAllCheckbox();
    syncTreeWithDownloadList();
}
function addPreviewButtonListeners() {
    const treePreviewButtons = document.querySelectorAll('#treeContainer .preview-button');
    treePreviewButtons.forEach(button => {
        button.addEventListener('click', (e) => {
            e.stopPropagation();
            const resourceId = button.getAttribute('data-resource-id');
            const correspondingPreviewLink = document.querySelector(`#download_list .preview-link[data-resource-id="${resourceId}"]`);
            if (correspondingPreviewLink) {
                const originalHtml = button.innerHTML;
                button.innerHTML = xyIcon('spinner', 'fa-spin');
                button.disabled = true;
                const restore = () => {
                    button.innerHTML = originalHtml;
                    button.disabled = false;
                };
                correspondingPreviewLink.click();
                setTimeout(restore, 1200);
            } else {
                console.error('找不到对应的预览链接');
                showNotification('预览链接不存在，请刷新页面后重试。', 'error');
            }
        });
    });
}
function treeEscapeHtml(value) {
    return escapeHtml(value);
}
function treeShortId(id) {
    const value = String(id || '');
    return value.length > 6 ? value.slice(-6) : value;
}
function treeFolderFallbackName(id) {
    return `隐藏文件夹 · ${treeShortId(id) || '未知'}`;
}
function countTreeFiles(node) {
    let count = node && node.resources ? node.resources.length : 0;
    if (node && node.children) {
        for (const key in node.children) {
            count += countTreeFiles(node.children[key]);
        }
    }
    return count;
}
async function createTreeHTML() {
    const folderNames = {};
    const resourceSortMap = {};
    (course_resources || []).forEach(resource => {
        const id = String(resource.id);
        resourceSortMap[id] = resource.sort_position || 0;
        if (Number(resource.type) === 1) {
            const rawName = String(resource.name || '').trim();
            folderNames[id] = {
                name: rawName && !/^\d+$/.test(rawName) ? rawName : treeFolderFallbackName(id),
                sort_position: resource.sort_position || 0
            };
        }
    });
    const entries = [];
    document.querySelectorAll('#download_list .file-item').forEach(fileItem => {
        const fileInfo = fileItem.querySelector('a');
        const checkbox = fileItem.querySelector('input[type="checkbox"]');
        if (!fileInfo || !checkbox) return;
        const resourceId = String(fileInfo.getAttribute('data-resource-id') || '');
        const originName = fileInfo.getAttribute('data-origin-name')
            || fileItem.querySelector('.file-name')?.textContent
            || '未命名文件';
        const rawPathIds = String(fileInfo.getAttribute('data-path') || '')
            .split('/')
            .filter(id => id && id !== '0' && id !== 'null');
        let pathIds = rawPathIds;
        if (!pathIds.length) {
            const parentId = String(fileInfo.getAttribute('data-parent-id') || '');
            pathIds = [parentId, resourceId]
                .filter(id => id && id !== '0' && id !== 'null');
        }
        if (!pathIds.length) return;
        entries.push({
            id: resourceId || pathIds[pathIds.length - 1],
            parent_id: fileInfo.getAttribute('data-parent-id') || null,
            name: originName,
            path: pathIds.join('/'),
            pathIds,
            checkbox,
            videoHint: fileInfo.getAttribute('data-video') === '1',
            sort_position: resourceSortMap[resourceId] || 0
        });
    });
    const missingFolderIds = new Set();
    entries.forEach(entry => {
        entry.pathIds.slice(0, -1).forEach(id => {
            if (!folderNames[id]) missingFolderIds.add(id);
        });
    });
    if (missingFolderIds.size > 0 && typeof hpResolveFolderNames === 'function') {
        await hpResolveFolderNames([...missingFolderIds]);
        missingFolderIds.forEach(id => {
            if (hpFolderNameCache.has(id)) {
                folderNames[id] = { name: hpFolderNameCache.get(id), sort_position: 0 };
            }
        });
    }
    const tree = {};
    entries.forEach(entry => {
        let current = tree;
        let currentPath = [];
        entry.pathIds.forEach((id, index) => {
            const isFolder = index < entry.pathIds.length - 1;
            currentPath.push(id);
            if (!current[id]) {
                const knownFolder = folderNames[id];
                current[id] = {
                    children: {},
                    resources: [],
                    sort_position: isFolder
                        ? (knownFolder?.sort_position || resourceSortMap[id] || 0)
                        : entry.sort_position,
                    id,
                    name: isFolder
                        ? (knownFolder?.name || treeFolderFallbackName(id))
                        : entry.name,
                    isFolder,
                    path: currentPath.join('/')
                };
            }
            if (!isFolder) {
                current[id].resources.push(entry);
                current[id].id = entry.id || id;
                current[id].name = entry.name;
                current[id].sort_position = entry.sort_position;
            }
            current = current[id].children;
        });
    });
    return buildTreeHTML(tree);
}
function buildTreeHTML(node, level = 0) {
    if (level === 0 && Object.keys(node).length === 0) {
        return '<div class="tree-empty">暂无课程文件</div>';
    }
    const folderEntries = [];
    const fileEntries = [];
    for (const key in node) {
        const item = node[key];
        if (item.isFolder) folderEntries.push(item);
        else fileEntries.push(item);
    }
    const bySort = (a, b) => {
        const delta = (a.sort_position || 0) - (b.sort_position || 0);
        return delta || String(a.name || '').localeCompare(String(b.name || ''), 'zh-CN');
    };
    folderEntries.sort(bySort);
    fileEntries.sort(bySort);
    let html = `<ul${level === 0 ? ' class="tree-root"' : ''}>`;
    for (const item of folderEntries) {
        const name = treeEscapeHtml(item.name);
        const path = treeEscapeHtml(item.path);
        const count = countTreeFiles(item);
        html += `
            <li class="tree-folder" data-path="${path}">
                <div class="item-content" role="treeitem" aria-level="${level + 1}" tabindex="0">
                    <div class="item-content-left">
                        <input type="checkbox" class="tree-checkbox folder-checkbox" data-path="${path}" aria-label="选择 ${name}">
                        <button type="button" class="folder-toggle" aria-label="展开 ${name}" aria-expanded="false">${xyIcon('chevron-right')}</button>
                        <span class="folder-icon">${xyIcon('folder')}</span>
                        <span class="folder" title="${name}">${name}</span>
                        <span class="tree-count">${count}</span>
                    </div>
                </div>
                ${buildTreeHTML(item.children, level + 1)}
            </li>
        `;
    }
    for (const item of fileEntries) {
        for (const resource of item.resources) {
            const name = treeEscapeHtml(resource.name);
            const path = treeEscapeHtml(resource.path);
            const checked = resource.checkbox.checked ? 'checked' : '';
            const fileIcon = getFileIcon(resource.name, resource.videoHint);
            html += `
                <li class="tree-file" data-path="${path}">
                    <div class="item-content" role="treeitem" aria-level="${level + 1}" tabindex="0" title="${name}">
                        <div class="item-content-left">
                            <input type="checkbox" class="tree-checkbox" data-path="${path}" ${checked} aria-label="选择 ${name}">
                            <span class="tree-file-icon">${fileIcon}</span>
                            <span class="tree-file-name">${name}</span>
                        </div>
                        <button type="button" class="preview-button" data-resource-id="${treeEscapeHtml(resource.id)}" title="预览 ${name}" aria-label="预览 ${name}">
                            ${xyIcon('eye')}
                        </button>
                    </div>
                </li>
            `;
        }
    }
    html += '</ul>';
    return html;
}
function batchUpdate(checkbox) {
    const isChecked = checkbox.checked;
    const listItem = checkbox.closest('li');
    const childCheckboxes = listItem.querySelectorAll('input.tree-checkbox');
    const path = checkbox.getAttribute('data-path');
    childCheckboxes.forEach(child => {
        child.checked = isChecked;
    });
    const safePath = String(path || '').replace(/\\/g, '\\\\').replace(/"/g, '\\"');
    const fileListCheckboxes = document.querySelectorAll(
        `#download_list .file-item a[data-path="${safePath}"], #download_list .file-item a[data-path^="${safePath}/"]`
    );
    const fileCheckboxes = new Set();
    fileListCheckboxes.forEach(fileInfo => {
        const fileCheckbox = fileInfo.parentElement.querySelector('input[type="checkbox"]');
        if (fileCheckbox) fileCheckboxes.add(fileCheckbox);
    });
    fileCheckboxes.forEach(fileCheckbox => {
        if (fileCheckbox.checked !== isChecked) {
            fileCheckbox.checked = isChecked;
        }
    });
    updateParentCheckboxes(checkbox);
}
function getFileIconInfo(filename, videoHint) {
    const extension = getFileExtension(filename);
    const imageExts = ['jpg', 'jpeg', 'png', 'gif', 'bmp', 'tiff', 'svg', 'webp', 'tif'];
    const audioExts = ['mp3', 'wav', 'ogg', 'flac', 'aac', 'm4a', 'wma', 'aiff', 'ape', 'midi'];
    const codeExts = ['py', 'cpp', 'java', 'js', 'ts', 'cs', 'php', 'rb', 'go', 'swift', 'kt', 'c', 'h', 'sh', 'bat', 'json', 'xml', 'yaml', 'yml', 'sql', 'css', 'scss', 'less'];
    const archiveExts = ['zip', 'rar', '7z', 'gz', 'bz2', 'tar'];
    let icon = 'link';
    let colorClass = 'file-icon-default';
    if (extension === 'pdf') {
        icon = 'file-pdf';
        colorClass = 'file-icon-document';
    } else if (extension === 'doc' || extension === 'docx') {
        icon = 'file-word';
        colorClass = 'file-icon-document';
    } else if (extension === 'xls' || extension === 'xlsx') {
        icon = 'file-excel';
        colorClass = 'file-icon-document';
    } else if (extension === 'ppt' || extension === 'pptx') {
        icon = 'file-powerpoint';
        colorClass = 'file-icon-document';
    } else if (['txt', 'odt', 'rtf', 'html', 'htm', 'odp', 'xmind'].includes(extension)) {
        icon = 'file-lines';
        colorClass = 'file-icon-document';
    } else if (imageExts.includes(extension)) {
        icon = 'file-image';
        colorClass = 'file-icon-image';
    } else if (audioExts.includes(extension)) {
        icon = 'file-audio';
        colorClass = 'file-icon-music';
    } else if (isVideoFile('', filename) || videoHint) {
        icon = 'file-video';
        colorClass = 'file-icon-code';
    } else if (codeExts.includes(extension)) {
        icon = 'file-code';
        colorClass = 'file-icon-code';
    } else if (archiveExts.includes(extension)) {
        icon = 'file-zipper';
        colorClass = 'file-icon-archive';
    }
    return { html: xyIcon(icon), colorClass };
}
function getFileIcon(filename, videoHint) {
    return getFileIconInfo(filename, videoHint).html;
}
function addTreeViewStyles() {
    if (document.getElementById('tree-view-styles')) return;
    const style = document.createElement('style');
    style.id = 'tree-view-styles';
    style.textContent = `
        #treeContainer {
            display: flex;
            flex-direction: column;
            width: 100%;
            min-width: 0;
            color: #4b3722;
            background: #fff;
            font-size: 13px;
        }
        .tree-head {
            display: flex;
            align-items: center;
            gap: 10px;
            flex-wrap: wrap;
            padding: 0 0 10px;
            border-bottom: 1px solid #f1e8d8;
        }
        .tree-head-title {
            display: flex;
            align-items: center;
            gap: 8px;
            min-width: 0;
            color: #5b462e;
            font-size: 14px;
            font-weight: 700;
        }
        .tree-head-icon {
            width: 28px;
            height: 28px;
            display: inline-flex;
            align-items: center;
            justify-content: center;
            border-radius: 8px;
            background: #f8f0e2;
            font-size: 15px;
        }
        .tree-head-count {
            padding: 2px 8px;
            border-radius: 999px;
            background: #f5eee2;
            color: #9a8972;
            font-size: 10.5px;
            font-weight: 600;
        }
        .tree-head-actions {
            display: flex;
            align-items: center;
            gap: 6px;
            flex-wrap: wrap;
            margin-left: auto;
        }
        .tree-tool-btn {
            height: 30px;
            padding: 0 10px;
            border: 1px solid #e6d7bd;
            border-radius: 8px;
            background: #fff;
            color: #8a6a33;
            font-size: 11.5px;
            font-weight: 600;
            cursor: pointer;
            transition: background .15s ease, border-color .15s ease;
        }
        .tree-tool-btn:hover {
            background: #fbf5ea;
            border-color: #dcc9a8;
        }
        .tree-back-btn {
            background: #f5eee2;
            border-color: #e9ddc9;
            color: #5b462e;
        }
        .tree-back-btn:hover {
            background: #ece1d1;
        }
        .tree-search {
            display: flex;
            align-items: center;
            gap: 6px;
            padding: 10px 0;
            border-bottom: 1px solid #f3ece0;
        }
        .tree-search-box {
            position: relative;
            flex: 1;
            min-width: 120px;
            display: flex;
            align-items: center;
        }
        .tree-search-icon {
            position: absolute;
            left: 10px;
            display: inline-flex;
            align-items: center;
            color: #a8967e;
            font-size: 12px;
            pointer-events: none;
        }
        #treeSearchInput {
            width: 100%;
            height: 34px;
            padding: 0 10px 0 30px;
            border: 1px solid #e9ddc9;
            border-radius: 9px;
            background: #fbf8f2;
            color: #5b462e;
            font-size: 12.5px;
            outline: none;
        }
        #treeSearchInput:focus {
            border-color: #e8b86b;
            background: #fff;
            box-shadow: 0 0 0 3px rgba(240, 138, 0, .08);
        }
        .tree-icon-btn {
            width: 30px;
            height: 30px;
            flex-shrink: 0;
            display: inline-flex;
            align-items: center;
            justify-content: center;
            padding: 0;
            border: 1px solid transparent;
            border-radius: 8px;
            background: transparent;
            color: #8a7a63;
            font-size: 15px;
            line-height: 1;
            cursor: pointer;
        }
        .tree-icon-btn:hover {
            background: #f5eee2;
            color: #5b462e;
        }
        .tree-icon-btn:disabled {
            opacity: .35;
            cursor: not-allowed;
            background: transparent;
        }
        #treeSearchInfo {
            min-width: 46px;
            color: #9a8972;
            font-size: 11px;
            text-align: right;
        }
        #treeContentWrapper {
            flex: 1;
            min-height: 0;
            max-height: 52vh;
            overflow-y: auto;
            padding: 10px 2px 4px;
            scrollbar-gutter: stable;
        }
        #treeContent {
            min-height: 40px;
        }
        #treeContent ul {
            margin: 0;
            padding: 0;
            list-style: none;
        }
        #treeContent li {
            position: relative;
            margin: 1px 0;
        }
        #treeContent li > ul {
            margin-left: 15px;
            padding-left: 10px;
            border-left: 1px solid #f0e5d2;
            overflow: hidden;
            transition: height .22s ease;
        }
        #treeContent li > ul.collapsed {
            display: none;
        }
        .item-content {
            display: flex;
            align-items: center;
            gap: 8px;
            min-height: 34px;
            padding: 4px 6px;
            border-radius: 8px;
            cursor: pointer;
            transition: background .14s ease;
        }
        .item-content:hover {
            background: #fdf8ef;
        }
        .item-content:focus-visible {
            outline: 2px solid #e8b86b;
            outline-offset: -2px;
            background: #fdf8ef;
        }
        .item-content-left {
            display: flex;
            align-items: center;
            gap: 7px;
            min-width: 0;
            flex: 1;
        }
        .tree-checkbox {
            appearance: none;
            width: 17px;
            height: 17px;
            flex-shrink: 0;
            margin: 0;
            border: 1.5px solid #d9c3a1;
            border-radius: 5px;
            background: #fff;
            cursor: pointer;
            position: relative;
        }
        .tree-checkbox:checked {
            border-color: #e8890c;
            background: #e8890c;
        }
        .tree-checkbox:checked::after {
            content: '✓';
            position: absolute;
            inset: 0;
            display: flex;
            align-items: center;
            justify-content: center;
            color: #fff;
            font-size: 11px;
            font-weight: 700;
        }
        .tree-checkbox:indeterminate {
            border-color: #f3b45c;
            background: #f3b45c;
        }
        .tree-checkbox:indeterminate::after {
            content: '−';
            position: absolute;
            inset: 0;
            display: flex;
            align-items: center;
            justify-content: center;
            color: #fff;
            font-size: 13px;
            font-weight: 700;
        }
        .folder-toggle {
            width: 18px;
            height: 18px;
            flex-shrink: 0;
            padding: 0;
            border: 0;
            background: transparent;
            position: relative;
            cursor: pointer;
            display: inline-flex;
            align-items: center;
            justify-content: center;
            color: #9a8972;
        }
        .folder-toggle i {
            font-size: 10px;
            transition: transform .18s ease;
        }
        .folder-toggle.open i {
            transform: rotate(90deg);
        }
        .folder-icon {
            flex-shrink: 0;
            font-size: 14px;
            line-height: 1;
            color: #d4a017;
        }
        .tree-file-icon {
            display: inline-flex;
            align-items: center;
            flex-shrink: 0;
            font-size: 13px;
            line-height: 1;
        }
        .folder,
        .tree-file-name {
            min-width: 0;
            overflow: hidden;
            text-overflow: ellipsis;
            white-space: nowrap;
        }
        .folder {
            color: #5b462e;
            font-weight: 600;
        }
        .tree-file-name {
            color: #6b5533;
        }
        .tree-count {
            flex-shrink: 0;
            margin-left: 2px;
            padding: 1px 6px;
            border-radius: 9px;
            background: #f5eee2;
            color: #9a8972;
            font-size: 9.5px;
            font-weight: 600;
        }
        .preview-button {
            width: 26px;
            height: 26px;
            flex-shrink: 0;
            display: inline-flex;
            align-items: center;
            justify-content: center;
            padding: 0;
            border: 0;
            border-radius: 7px;
            background: transparent;
            color: #9a8972;
            cursor: pointer;
            opacity: 0;
            transition: opacity .14s ease, background .14s ease, color .14s ease;
        }
        .item-content:hover .preview-button,
        .preview-button:focus-visible {
            opacity: 1;
        }
        .preview-button:hover {
            background: #f5eee2;
            color: #b36a00;
        }
        .preview-button .xy-icon {
            font-size: 13px;
        }
        .tree-footer {
            display: flex;
            align-items: center;
            gap: 10px;
            padding-top: 10px;
            border-top: 1px solid #f1e8d8;
        }
        #treeSelectionSummary {
            color: #9a8972;
            font-size: 11.5px;
            font-weight: 500;
        }
        #treeBulkDownloadButton {
            height: 34px;
            margin-left: auto;
            padding: 0 16px;
            border: 0;
            border-radius: 9px;
            background: #e8890c;
            color: #fff;
            font-size: 12.5px;
            font-weight: 600;
            cursor: pointer;
            display: inline-flex;
            align-items: center;
            gap: 6px;
        }
        #treeBulkDownloadButton:hover {
            background: #d97a00;
        }
        #treeBulkDownloadButton:disabled {
            opacity: .45;
            cursor: not-allowed;
        }
        #treeBulkDownloadButton .xy-icon {
            font-size: 14px;
        }
        .tree-placeholder,
        .tree-empty {
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            gap: 6px;
            min-height: 200px;
            color: #9a8972;
            font-size: 12.5px;
            text-align: center;
        }
        .tree-placeholder-icon {
            font-size: 38px;
        }
        .tree-placeholder strong {
            color: #6b5533;
            font-size: 14px;
        }
        .tree-loading {
            display: none;
            align-items: center;
            justify-content: center;
            min-height: 200px;
        }
        .tree-loading .loader {
            display: inline-grid;
            color: #b36a00;
            font-size: 24px;
            font-weight: 700;
        }
        .tree-loading .loader:before,
        .tree-loading .loader:after {
            content: '正在构建…';
            grid-area: 1 / 1;
            line-height: 1em;
            -webkit-mask: linear-gradient(90deg, #000 50%, #0000 0) 0 50% / 2ch 100%;
            -webkit-mask-position: calc(var(--s, 0) * 1ch) 50%;
            animation: treeLoader 2s infinite;
        }
        .tree-loading .loader:after {
            --s: -1;
        }
        @keyframes treeLoader {
            33% {
                transform: translateY(calc(var(--s, 1) * 50%));
                -webkit-mask-position: calc(var(--s, 0) * 1ch) 50%;
            }
            66% {
                transform: translateY(calc(var(--s, 1) * 50%));
                -webkit-mask-position: calc(var(--s, 0) * 1ch + 1ch) 50%;
            }
            100% {
                transform: translateY(calc(var(--s, 1) * 0%));
                -webkit-mask-position: calc(var(--s, 0) * 1ch + 1ch) 50%;
            }
        }
        #treeContent .highlight {
            padding: 0 1px;
            border-radius: 3px;
            background: #ffe9c2;
            color: #8a4b00;
        }
        #treeContent .highlight.current {
            background: #f6a723;
            color: #fff;
        }
        @media (hover: none) {
            .preview-button {
                opacity: 1;
            }
        }
        @media (max-width: 620px) {
            .tree-head-actions {
                width: 100%;
                margin-left: 0;
            }
            .tree-head-actions .tree-tool-btn {
                flex: 1;
            }
            .tree-search {
                flex-wrap: wrap;
            }
            .tree-search-box {
                flex-basis: 100%;
            }
            #treeSearchInfo {
                margin-left: auto;
            }
        }
    `;
    document.head.appendChild(style);
}
function addFolderToggle(container) {
    container.removeEventListener('click', folderToggleHandler);
    container.addEventListener('click', folderToggleHandler);
    container.removeEventListener('keydown', treeRowKeydownHandler);
    container.addEventListener('keydown', treeRowKeydownHandler);
}
function treeRowKeydownHandler(e) {
    if (e.key !== 'Enter' && e.key !== ' ') return;
    const row = e.target.closest('.item-content');
    if (!row || e.target.closest('button, input, a')) return;
    e.preventDefault();
    row.click();
}
function folderToggleHandler(e) {
    const row = e.target.closest('.item-content');
    if (!row) return;
    if (e.target.closest('input, button:not(.folder-toggle), a')) return;
    const li = row.closest('li');
    if (!li) return;
    const ul = li.querySelector(':scope > ul');
    const toggle = row.querySelector('.folder-toggle');
    if (ul) {
        e.preventDefault();
        e.stopPropagation();
        const isExpanding = ul.classList.contains('collapsed');
        ul.classList.toggle('collapsed', !isExpanding);
        ul.classList.toggle('expanded', isExpanding);
        if (toggle) {
            toggle.classList.toggle('open', isExpanding);
            toggle.setAttribute('aria-expanded', String(isExpanding));
            const folderName = row.querySelector('.folder')?.textContent || '文件夹';
            toggle.setAttribute('aria-label', `${isExpanding ? '收起' : '展开'} ${folderName}`);
        }
        setFolderIconState(li, isExpanding);
        if (isExpanding) {
            ul.style.display = 'block';
            ul.style.height = 'auto';
            const height = ul.scrollHeight;
            ul.style.height = '0px';
            ul.offsetHeight;
            ul.style.height = height + 'px';
            ul.addEventListener('transitionend', function handler() {
                ul.style.height = 'auto';
                ul.removeEventListener('transitionend', handler);
            }, { once: true });
        } else {
            ul.style.height = ul.scrollHeight + 'px';
            ul.offsetHeight;
            ul.style.height = '0px';
            ul.addEventListener('transitionend', function handler() {
                if (ul.classList.contains('collapsed')) {
                    ul.style.display = 'none';
                }
                ul.removeEventListener('transitionend', handler);
            }, { once: true });
        }
        return;
    }
    const checkbox = row.querySelector('.tree-checkbox');
    if (checkbox) {
        e.preventDefault();
        checkbox.checked = !checkbox.checked;
        checkbox.dispatchEvent(new Event('change', { bubbles: true }));
    }
}
function updateParentCheckboxes(checkbox) {
    let currentCheckbox = checkbox;
    while (currentCheckbox) {
        const parentLi = currentCheckbox.closest('li').parentElement.closest('li');
        if (!parentLi) break;
        const parentCheckbox = parentLi.querySelector('.tree-checkbox');
        updateFolderState(parentCheckbox);
        currentCheckbox = parentCheckbox;
    }
}
function updateSelectAllCheckbox() {
    const selectAllCheckbox = document.getElementById('selectAllCheckbox');
    if (selectAllCheckbox) {
        const allCheckboxes = document.querySelectorAll("#download_list .file-item input[type='checkbox'][data-visible='true']");
        let allChecked = true;
        for (let checkbox of allCheckboxes) {
            if (!checkbox.checked) {
                allChecked = false;
                break;
            }
        }
        selectAllCheckbox.checked = allCheckboxes.length > 0 && allChecked;
    }
    xyUpdateSelectionCounts();
}
function syncTreeWithDownloadList() {
    const treeCheckboxes = document.querySelectorAll('#treeContainer .tree-checkbox');
    const downloadCheckboxes = document.querySelectorAll('#download_list .file-item input[type="checkbox"]');
    const downloadCheckboxMap = new Map();
    downloadCheckboxes.forEach(cb => {
        const path = cb.parentElement.querySelector('a').getAttribute('data-path');
        downloadCheckboxMap.set(path, cb.checked);
    });
    treeCheckboxes.forEach(treeCheckbox => {
        const path = treeCheckbox.getAttribute('data-path');
        if (downloadCheckboxMap.has(path)) {
            treeCheckbox.checked = downloadCheckboxMap.get(path);
        }
    });
    const folderCheckboxes = Array.from(document.querySelectorAll('#treeContainer .folder-checkbox')).reverse();
    folderCheckboxes.forEach(updateFolderState);
    updateTreeSelectionSummary();
    xyUpdateSelectionCounts();
}
function updateTreeCheckbox(downloadCheckbox) {
    let path = downloadCheckbox.parentElement.querySelector('a').getAttribute('data-path');
    let treeCheckbox = document.querySelector(`#treeContainer .tree-checkbox[data-path="${path}"]`);
    if (treeCheckbox) {
        treeCheckbox.checked = downloadCheckbox.checked;
        updateParentCheckboxes(treeCheckbox);
    }
}
function updateFolderState(folderCheckbox) {
    const folderLi = folderCheckbox.closest('li');
    const allDescendants = folderLi.querySelectorAll(':scope > ul .tree-checkbox');
    if (!allDescendants.length) {
        folderCheckbox.checked = false;
        folderCheckbox.indeterminate = false;
        return;
    }
    let allChecked = true;
    let anyChecked = false;
    for (let cb of allDescendants) {
        if (cb.checked || cb.indeterminate) {
            anyChecked = true;
        }
        if (!cb.checked) {
            allChecked = false;
        }
        if (anyChecked && !allChecked) break;
    }
    folderCheckbox.checked = allChecked;
    folderCheckbox.indeterminate = !allChecked && anyChecked;
}
function add_download_button() {
    var downloadListContainer = document.createElement('div');
    downloadListContainer.id = "download_list";
    downloadListContainer.style.cssText = `
        z-index: 9999;
        backdrop-filter: blur(10px);
        border: 2px solid #fcbb34;
        border-radius: 15px;
        width: 600px;
        max-height: 600px;
        overflow-y: auto;
        padding: 20px;
        transform-origin: bottom;
        transform: scaleY(0);
        transition: transform 0.5s ease-in-out, opacity 0.5s ease-in-out;
        opacity: 0;
        position: fixed;
        right: 30px;
        bottom: 50px;
        background-color: rgba(255, 255, 255, 0.95);
        box-shadow: 0 10px 30px rgba(0, 0, 0, 0.1);
    `;
    downloadListContainer.innerHTML = `
        <div style="
            display: flex;
            justify-content: center;
            align-items: center;
            height: 300px;
            width: 100%;
        ">
            <div style="text-align: center; padding: 20px;">
                <div style="font-size: 48px; margin-bottom: 20px;">${xyIcon('book-open')}</div>
                <h3 style="margin-bottom: 15px;">
                    <span style="
                        background: linear-gradient(90deg, #ffa500, #ff8c00, #ffa500);
                        background-size: 200% 100%;
                        animation: flowingGradient 3s ease infinite;
                        -webkit-background-clip: text;
                        -webkit-text-fill-color: transparent;
                        font-weight: bold;
                        font-size: 24px;
                    ">暂无课件♪(´▽｀)</span>
                </h3>
                <p style="
                    font-size: 14px;
                    font-weight: bold;
                    color: #888;
                    max-width: 400px;
                    margin: 0 auto;
                    line-height: 1.6;
                ">
                    （进入课程页面后会自动获取资源）
                </p>
            </div>
        </div>
    `;
    var downloadIconStyle = document.createElement('style');
    downloadIconStyle.innerHTML = `
        .download-icon, .preview-icon {
            background-color: rgba(255, 255, 255, 0);
            border-radius: 10px;
            cursor: pointer;
        }
    `;
    var newStyles = document.createElement('style');
    newStyles.innerHTML = `
        #download_list .file-item {
            display: flex;
            align-items: center;
            padding: 10px;
            border-bottom: 1px solid #ffeeba;
            transition: all 0.3s ease;
            position: relative;
            overflow: hidden;
        }
        #download_list .file-item:last-child {
            border-bottom: none;
        }
        #download_list .file-item:hover {
            box-shadow: 0 4px 8px rgba(0, 0, 0, 0.1);
            border-radius: 8px;
        }
        #download_list .file-item .custom-checkbox {
            margin-right: 10px;
            flex-shrink: 0;
        }
        #download_list .file-item .file-icon {
            margin-right: 10px;
            font-size: 20px;
            width: 30px;
            height: 30px;
            display: flex;
            align-items: center;
            justify-content: center;
            border-radius: 8px;
            flex-shrink: 0;
        }
        #download_list .file-item .file-info {
            display: flex;
            flex-direction: column;
            justify-content: center;
            flex-grow: 1;
            overflow: hidden;
            max-width: calc(100% - 90px);
        }
        #download_list .file-item .file-name {
            font-size: 14px;
            font-weight: bold;
            white-space: nowrap;
            overflow: hidden;
            text-overflow: ellipsis;
            color: #ffa500;
            line-height: 1.2;
            margin: 2px 0;
            cursor: help;
            transition: color 0.3s ease;
        }
        #download_list .file-item .file-details {
            color: #888;
            font-size: 14px;
            white-space: nowrap;
            overflow: hidden;
            text-overflow: ellipsis;
            line-height: 1.2;
            margin: 2px 0;
            cursor: help;
            transition: color 0.3s ease;
        }
        #download_list .file-item .download-link {
            text-decoration: none;
            color: #333;
            display: flex;
            align-items: center;
            justify-content: center;
            width: 30px;
            height: 30px;
            border-radius: 50%;
            background-color: #fff3cd;
            transition: all 0.3s ease;
            flex-shrink: 0;
            margin-left: 10px;
        }
        #download_list .file-item:hover .download-link {
            background-color: #ffc107;
            color: white;
        }
        #download_list .file-item .preview-link {
            text-decoration: none;
            color: #333;
            display: flex;
            align-items: center;
            justify-content: center;
            width: 30px;
            height: 30px;
            border-radius: 50%;
            background-color: #fff3cd;
            transition: all 0.3s ease;
            flex-shrink: 0;
            margin-left: 10px;
        }
        #download_list .file-item:hover .preview-link {
            background-color: #ffc107;
            color: white;
        }
        #download_list .file-icon-document {
            background-color: #fff3cd;
            color: #e69500;
        }
        #download_list .file-icon-image {
            background-color: #fff3cd;
            color: #e69500;
        }
        #download_list .file-icon-music {
            background-color: #fff3cd;
            color: #e69500;
        }
        #download_list .file-icon-code {
            background-color: #fff3cd;
            color: #e69500;
        }
        #download_list .file-icon-archive {
            background-color: #fff3cd;
            color: #e69500;
        }
        #download_list .file-icon-default {
            background-color: #fff3cd;
            color: #e69500;
        }
    `;
    document.head.appendChild(newStyles);
    document.head.appendChild(downloadIconStyle);
    document.body.appendChild(downloadListContainer);
}
function hpDecodeJwtPayload(jwt) {
    try {
        const part = String(jwt || '').split('.')[1];
        if (!part) return null;
        let text = part.replace(/-/g, '+').replace(/_/g, '/');
        while (text.length % 4) text += '=';
        return atob(text);
    } catch (e) {
        return null;
    }
}
function hpAccessTokenHint() {
    try {
        const raw = localStorage.getItem('XY_GLOBAL_CONFIG');
        if (!raw) return null;
        const cfg = JSON.parse(raw);
        const payload = hpDecodeJwtPayload(cfg && cfg.xy_ai_token);
        if (!payload || payload.length > 128) return null;
        return /^[A-Za-z0-9._-]+$/.test(payload) ? payload : null;
    } catch (e) {
        return null;
    }
}
function hpAllCookies(keyword = 'prd-access-token') {
    const values = [];
    for (const cookie of document.cookie.split('; ')) {
        const index = cookie.indexOf('=');
        if (index < 0) continue;
        if (!cookie.slice(0, index).includes(keyword)) continue;
        let value = cookie.slice(index + 1);
        try {
            value = decodeURIComponent(value);
        } catch (e) {  }
        if (value && !values.includes(value)) values.push(value);
    }
    return values;
}
function getCookie(keyword = 'prd-access-token') {
    const values = hpAllCookies(keyword);
    if (!values.length) return null;
    const hint = hpAccessTokenHint();
    if (hint && values.includes(hint)) return hint;
    return values[0];
}
const hpTokenCache = { value: null, at: 0 };
const HP_TOKEN_TTL = 10 * 60 * 1000;
async function hpValidateToken(token) {
    if (!token) return false;
    const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
    const timer = controller ? setTimeout(() => controller.abort(), 6000) : null;
    try {
        const response = await fetch(`https://${hostname}/api/jx-iresource/group/student/groups?time_flag=1`, {
            headers: { 'Authorization': `Bearer ${token}`, 'Accept': 'application/json' },
            ...(controller ? { signal: controller.signal } : {})
        });
        return response.status !== 401;
    } catch (e) {
        return false;
    } finally {
        if (timer) clearTimeout(timer);
    }
}
async function hpAuthToken(force) {
    const now = Date.now();
    if (!force && hpTokenCache.value && now - hpTokenCache.at < HP_TOKEN_TTL) {
        return hpTokenCache.value;
    }
    const candidates = hpAllCookies();
    const hint = hpAccessTokenHint();
    if (hint && !candidates.includes(hint)) candidates.push(hint);
    for (const candidate of candidates) {
        if (await hpValidateToken(candidate)) {
            hpTokenCache.value = candidate;
            hpTokenCache.at = Date.now();
            return candidate;
        }
    }
    const fallback = candidates[0] || getCookie();
    hpTokenCache.value = fallback;
    hpTokenCache.at = Date.now();
    return fallback;
}
function showDownloadHistory() {
    if (historyPopup) {
        return;
    }
    historyPopup = document.createElement('div');
    historyPopup.id = 'xy-history-popup';
    Object.assign(historyPopup.style, {
        position: 'fixed',
        top: '50%',
        left: '50%',
        transform: 'translate(-50%, -50%)',
        backgroundColor: '#fff',
        padding: '30px',
        borderRadius: '15px',
        boxShadow: '0 10px 25px rgba(0, 0, 0, 0.2)',
        zIndex: '10000',
        width: '80%',
        maxWidth: '800px',
        maxHeight: '80%',
        display: 'flex',
        flexDirection: 'column',
        overflow: 'hidden',
        opacity: '0',
    });
    const title = document.createElement('h2');
    title.textContent = '下载历史';
    Object.assign(title.style, {
        textAlign: 'center',
        color: '#fcbb34',
        marginTop: '0',
        marginBottom: '20px',
        fontWeight: 'bold',
    });
    historyPopup.historyListElement = document.createElement('ul');
    Object.assign(historyPopup.historyListElement.style, {
        listStyleType: 'none',
        padding: '0',
        marginBottom: '20px',
        overflowY: 'auto',
        fontWeight: 'bold',
        flex: '1'
    });
    const buttonContainer = document.createElement('div');
    Object.assign(buttonContainer.style, {
        display: 'flex',
        justifyContent: 'space-between',
        marginTop: '20px'
    });
    const clearButton = document.createElement('button');
    clearButton.textContent = '清空历史';
    Object.assign(clearButton.style, {
        padding: '10px 20px',
        border: 'none',
        borderRadius: '5px',
        backgroundColor: '#fcbb34',
        color: '#fff',
        cursor: 'pointer',
        fontWeight: 'bold',
        transition: 'background-color 0.3s'
    });
    clearButton.onmouseover = () => {
        clearButton.style.backgroundColor = '#fba100';
    };
    clearButton.onmouseout = () => {
        clearButton.style.backgroundColor = '#fcbb34';
    };
    clearButton.onclick = () => {
        showNotification('确定要清空所有下载历史吗？此操作不可撤销。', 'confirm',
            () => {
                const items = historyPopup.historyListElement.querySelectorAll('li');
                items.forEach((item, index) => {
                    setTimeout(() => {
                        item.classList.add('remove-history-item');
                    }, index * 50);
                });
                setTimeout(() => {
                    downloadHistory = [];
                    localStorage.removeItem('downloadHistory');
                    updateHistoryList();
                    showNotification('下载历史已清空', 'info');
                }, items.length * 50 + 500);
            },
            () => {
                showNotification('操作已取消', 'info');
            }
        );
    };
    const closeButton = document.createElement('button');
    closeButton.textContent = '关闭';
    Object.assign(closeButton.style, {
        padding: '10px 20px',
        border: 'none',
        borderRadius: '5px',
        backgroundColor: '#ccc',
        color: '#fff',
        cursor: 'pointer',
        fontWeight: 'bold',
        transition: 'background-color 0.3s'
    });
    closeButton.onmouseover = () => {
        closeButton.style.backgroundColor = '#bbb';
    };
    closeButton.onmouseout = () => {
        closeButton.style.backgroundColor = '#ccc';
    };
    closeButton.onclick = () => {
        const rect = historyPopup.getBoundingClientRect();
        const startX = rect.left;
        const startY = rect.top;
        historyPopup.style.top = startY + 'px';
        historyPopup.style.left = startX + 'px';
        historyPopup.style.transform = 'none';
        historyPopup.classList.remove('popup-show');
        historyPopup.classList.add('popup-hide');
        historyPopup.addEventListener('animationend', function () {
            document.body.removeChild(historyPopup);
            historyPopup = null;
        }, { once: true });
    };
    buttonContainer.appendChild(clearButton);
    buttonContainer.appendChild(closeButton);
    historyPopup.appendChild(title);
    historyPopup.appendChild(historyPopup.historyListElement);
    historyPopup.appendChild(buttonContainer);
    document.body.appendChild(historyPopup);
    const searchContainer = createSearchBox();
    historyPopup.insertBefore(searchContainer, historyPopup.historyListElement);
    setTimeout(() => {
        historyPopup.classList.add('popup-show');
    }, 10);
    updateHistoryList();
}
function createSearchBox() {
    const searchContainer = document.createElement('div');
    Object.assign(searchContainer.style, {
        margin: '0 0 20px 0',
        position: 'relative',
        width: '100%'
    });
    const searchInput = document.createElement('input');
    Object.assign(searchInput.style, {
        width: '100%',
        padding: '10px 40px 10px 15px',
        fontSize: '16px',
        border: '2px solid #fcbb34',
        borderRadius: '25px',
        outline: 'none',
        boxSizing: 'border-box',
        transition: 'all 0.3s ease'
    });
    searchInput.placeholder = '搜索下载历史...';
    const searchIcon = document.createElement('i');
    searchIcon.className = 'fa-solid fa-magnifying-glass xy-icon';
    Object.assign(searchIcon.style, {
        position: 'absolute',
        right: '15px',
        top: '50%',
        transform: 'translateY(-50%)',
        color: '#fcbb34',
        fontSize: '16px',
        pointerEvents: 'none'
    });
    searchContainer.appendChild(searchInput);
    searchContainer.appendChild(searchIcon);
    searchInput.addEventListener('input', () => {
        filterHistory(searchInput.value);
    });
    return searchContainer;
}
function filterHistory(searchTerm) {
    const items = historyPopup.historyListElement.querySelectorAll('li');
    items.forEach((item, index) => {
        const text = item.textContent.toLowerCase();
        const matchesSearch = text.includes(searchTerm.toLowerCase());
        if (matchesSearch) {
            item.style.display = '';
            resetListItemStyles(item);
            item.style.opacity = '0';
            item.style.transform = 'translateY(-20px)';
            setTimeout(() => {
                item.style.opacity = '1';
                item.style.transform = 'translateY(0)';
            }, index * 50);
        } else {
            item.style.display = 'none';
        }
    });
}
function resetListItemStyles(item) {
    Object.assign(item.style, {
        padding: '10px',
        borderBottom: '1px solid #eee',
        color: '#333',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        transition: 'opacity 0.3s, transform 0.3s'
    });
    const redownloadButton = item.querySelector('button');
    if (redownloadButton) {
        Object.assign(redownloadButton.style, {
            padding: '5px 10px',
            border: 'none',
            borderRadius: '3px',
            backgroundColor: '#4CAF50',
            color: '#fff',
            cursor: 'pointer',
            fontSize: '12px',
            transition: 'background-color 0.3s'
        });
    }
}
function updateHistoryList() {
    if (!historyPopup || !historyPopup.historyListElement) return;
    const historyListElement = historyPopup.historyListElement;
    historyListElement.innerHTML = '';
    const threeDaysAgo = new Date().getTime() - (3 * 24 * 60 * 60 * 1000);
    downloadHistory = downloadHistory.filter(item => item.time > threeDaysAgo);
    if (downloadHistory.length === 0) {
        const noHistory = showNoHistoryMessage(historyListElement);
        requestAnimationFrame(() => {
            noHistory.style.opacity = '1';
            noHistory.style.transform = 'translateY(0)';
        });
    } else {
        downloadHistory.forEach((item, index) => {
            const listItem = createHistoryListItem(item, index);
            historyListElement.appendChild(listItem);
            setTimeout(() => {
                listItem.style.opacity = '1';
                listItem.style.transform = 'translateY(0)';
            }, index * 50);
        });
    }
    localStorage.setItem('downloadHistory', JSON.stringify(downloadHistory));
}
function showNoHistoryMessage(historyListElement) {
    const noHistory = document.createElement('div');
    noHistory.id = 'noHistoryMessage';
    noHistory.innerHTML = `
        <span style="font-size: 50px; color: #fcbb34; line-height: 1;">${xyIcon('clock-rotate-left')}</span>
        <p>暂无下载历史</p>
        <span>开始下载以添加记录 (⌐■_■)</span>
    `;
    Object.assign(noHistory.style, {
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        color: '#888',
        textAlign: 'center',
        opacity: '0',
        transform: 'translateY(-20px)',
        transition: 'opacity 0.5s, transform 0.5s'
    });
    const p = noHistory.querySelector('p');
    Object.assign(p.style, {
        fontSize: '18px',
        fontWeight: 'bold',
        margin: '10px 0 5px',
        color: '#fcbb34'
    });
    const span = noHistory.querySelector('span');
    Object.assign(span.style, {
        fontSize: '14px',
        opacity: '0.8',
        fontWeight: 'bold'
    });
    historyListElement.appendChild(noHistory);
    return noHistory;
}
function createHistoryListItem(item, index) {
    const listItem = document.createElement('li');
    Object.assign(listItem.style, {
        padding: '10px',
        borderBottom: '1px solid #eee',
        color: '#333',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        opacity: '0',
        transform: 'translateY(-20px)'
    });
    const itemInfo = document.createElement('span');
    itemInfo.textContent = `${index + 1}. ${item.filename} - ${new Date(item.time).toLocaleString()}`;
    const redownloadButton = createRedownloadButton(item);
    listItem.appendChild(itemInfo);
    listItem.appendChild(redownloadButton);
    return listItem;
}
function createRedownloadButton(item) {
    const redownloadButton = document.createElement('button');
    redownloadButton.textContent = '重新下载';
    Object.assign(redownloadButton.style, {
        padding: '5px 10px',
        border: 'none',
        borderRadius: '3px',
        backgroundColor: '#4CAF50',
        color: '#fff',
        cursor: 'pointer',
        fontWeight: 'bold',
        transition: 'background-color 0.3s'
    });
    redownloadButton.onmouseover = () => {
        redownloadButton.style.backgroundColor = '#45a049';
    };
    redownloadButton.onmouseout = () => {
        redownloadButton.style.backgroundColor = '#4CAF50';
    };
    redownloadButton.onclick = () => {
        if (isStreamUrl(item.url)) {
            handleStreamUrl(item.url, item.filename);
            return;
        }
        courseDownload(item.url, item.filename);
    };
    return redownloadButton;
}
function saveDownloadHistory(filename, url) {
    const historyItem = { filename, url, time: new Date().getTime() };
    downloadHistory.unshift(historyItem);
    const threeDaysAgo = new Date().getTime() - (3 * 24 * 60 * 60 * 1000);
    downloadHistory = downloadHistory.filter(item => item.time > threeDaysAgo);
    localStorage.setItem('downloadHistory', JSON.stringify(downloadHistory));
    if (historyPopup && historyPopup.historyListElement) {
        const noHistoryMessage = historyPopup.historyListElement.querySelector('#noHistoryMessage');
        if (noHistoryMessage) {
            noHistoryMessage.remove();
        }
        const newListItem = createHistoryListItem(historyItem, 0);
        historyPopup.historyListElement.insertBefore(newListItem, historyPopup.historyListElement.firstChild);
        setTimeout(() => {
            newListItem.classList.add('new-history-item');
        }, 10);
        const existingItems = historyPopup.historyListElement.querySelectorAll('li');
        existingItems.forEach((item, index) => {
            if (index > 0) {
                const itemInfo = item.querySelector('span');
                itemInfo.textContent = itemInfo.textContent.replace(/^\d+\./, `${index + 1}.`);
            }
        });
    }
}
function loadDownloadHistory() {
    const savedHistory = localStorage.getItem('downloadHistory');
    if (!savedHistory) return;
    try {
        const parsed = JSON.parse(savedHistory);
        if (!Array.isArray(parsed)) throw new Error('invalid history');
        const threeDaysAgo = new Date().getTime() - (3 * 24 * 60 * 60 * 1000);
        downloadHistory = parsed.filter(item => item && typeof item.time === 'number' && item.time > threeDaysAgo);
        localStorage.setItem('downloadHistory', JSON.stringify(downloadHistory));
    } catch (error) {
        console.warn('下载历史数据损坏，已重置:', error);
        downloadHistory = [];
        localStorage.removeItem('downloadHistory');
    }
}
function createZipProgressIndicator() {
    const TextContainer = document.getElementById('zipTextContainer');
    if (!TextContainer) {
        console.error('zipTextContainer not found');
        return null;
    }
    TextContainer.innerHTML = '';
    const iconContainer = document.createElement('div');
    iconContainer.style.cssText = `
        margin-bottom: 10px;
        font-size: 24px;
    `;
    iconContainer.innerHTML = xyIcon('folder');
    TextContainer.appendChild(iconContainer);
    const progressText = document.createElement('p');
    progressText.style.margin = '0';
    progressText.textContent = 'ZIP导出准备就绪，等待操作...';
    TextContainer.appendChild(progressText);
    const progressBackground = document.createElement('div');
    progressBackground.style.cssText = `
        position: absolute;
        bottom: 0;
        left: 0;
        width: 100%;
        height: 4px;
        background-color: #fff;
    `;
    TextContainer.appendChild(progressBackground);
    const zipProgressBar = document.createElement('div');
    zipProgressBar.style.cssText = `
        position: absolute;
        bottom: 0;
        left: 0;
        width: 0%;
        height: 4px;
        background-color: #fcbb34;
        transition: width 0.3s ease;
    `;
    TextContainer.appendChild(zipProgressBar);
    return {
        updateProgress: (text, progress = 0) => {
            progressText.textContent = text;
            zipProgressBar.style.width = `${progress}%`;
            if (progress === 0) {
                iconContainer.innerHTML = xyIcon('folder');
            } else if (progress < 100) {
                iconContainer.innerHTML = xyIcon('file-zipper');
            } else {
                iconContainer.innerHTML = xyIcon('box-archive');
            }
        },
        hide: () => {
            progressText.textContent = 'ZIP导出准备就绪，等待操作...';
            zipProgressBar.style.width = '0%';
            iconContainer.innerHTML = xyIcon('folder');
        }
    };
}
function initializeControlPanel() {
    const controlPanel = document.createElement('div');
    controlPanel.id = 'controlPanel';
    const checkboxesContainer = document.createElement('div');
    const downloadInterfaceCheckbox = document.createElement('input');
    const downloadButtonCheckbox = document.createElement('input');
    const progressBarCheckbox = document.createElement('input');
    const tipsDisplay = document.createElement('div');
    const showCourseNameText = document.createElement('div');
    controlPanel.style.display = 'none';
    controlPanel.appendChild(tipsDisplay);
    controlPanel.appendChild(showCourseNameText);
    const Beautifulupdater = document.createElement('div');
    Beautifulupdater.style.position = 'relative';
    Beautifulupdater.style.width = '200px';
    Beautifulupdater.style.margin = '20px auto';
    Beautifulupdater.style.display = 'flex';
    Beautifulupdater.style.flexDirection = 'column';
    Beautifulupdater.style.justifyContent = 'center';
    Beautifulupdater.style.alignItems = 'center';
    const versionContainer = document.createElement('div');
    versionContainer.style.textAlign = 'center';
    const versionWrapper = document.createElement('div');
    versionWrapper.style.cssText = `
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 10px;
    `;
    const versionDisplay = document.createElement('div');
    versionDisplay.textContent = `V${GM_info.script.version}`;
    versionDisplay.style.cssText = `
        font-size: 14px;
        font-weight: bold;
        color: #fff;
        padding: 4px 8px;
        border-radius: 4px;
        text-align: center;
        background: linear-gradient(45deg, #f0932b, #fcbb34);
        box-shadow: 0 0 10px rgba(255, 165, 0, 0.5);
        animation: glowPulse 2s ease-in-out infinite;
        cursor: pointer;
    `;
    const updateTip = document.createElement('div');
    updateTip.innerHTML = `
        <div style="
            font-size: 12px;
            color: #666;
            margin-top: 5px;
            text-align: center;
        ">
            <span style="color: #e74c3c">⚡</span>
            请通过
            <a href="https://scriptcat.org/zh-CN/script-show-page/2771"
            target="_blank"
            style="
                color: #3498db;
                text-decoration: none;
                font-weight: bold;
            "
            >ScriptCat</a>
            获取更新
            <br/>
        </div>
    `;
    versionWrapper.appendChild(versionDisplay);
    versionWrapper.appendChild(updateTip);
    versionContainer.appendChild(versionWrapper);
    let clickCount = 0;
    let lastClickTime = 0;
    versionDisplay.addEventListener('click', (e) => {
        e.stopPropagation();
        const currentTime = new Date().getTime();
        if (currentTime - lastClickTime > 1000) {
            clickCount = 0;
        }
        clickCount++;
        lastClickTime = currentTime;
        if (clickCount === 5) {
            activateEasterEgg();
            clickCount = 0;
        }
    });
    versionDisplay.addEventListener('mousedown', () => {
        versionDisplay.style.transform = 'scale(0.95)';
    });
    versionDisplay.addEventListener('mouseup', () => {
        versionDisplay.style.transform = 'scale(1)';
    });
    Beautifulupdater.appendChild(versionContainer);
    const customFilterContainer = document.createElement('div');
    customFilterContainer.dataset.category = 'customFilter';
    customFilterContainer.style.display = 'none';
    function createFilterEditor() {
        const editor = document.createElement('div');
        editor.style.padding = '20px';
        editor.style.backgroundColor = 'rgba(252, 187, 52, 0.05)';
        editor.style.borderRadius = '10px';
        editor.style.marginBottom = '20px';
        editor.style.boxShadow = '0 4px 15px rgba(252, 187, 52, 0.15)';
        window.quickFilters.forEach((filter, index) => {
            if (filter.label === "全部") return;
            const filterRow = document.createElement('div');
            filterRow.style.marginBottom = '20px';
            filterRow.style.display = 'flex';
            filterRow.style.alignItems = 'center';
            filterRow.style.transition = 'all 0.3s ease';
            const labelSpan = document.createElement('span');
            labelSpan.textContent = filter.label + ': ';
            labelSpan.style.marginRight = '15px';
            labelSpan.style.fontWeight = '600';
            labelSpan.style.color = '#e67e22';
            labelSpan.style.minWidth = '70px';
            labelSpan.style.fontSize = '16px';
            labelSpan.style.textShadow = '1px 1px 2px rgba(0, 0, 0, 0.1)';
            labelSpan.style.letterSpacing = '0.5px';
            const valueInput = document.createElement('input');
            valueInput.type = 'text';
            valueInput.value = filter.value;
            valueInput.placeholder = '文件扩展名（用逗号分隔）';
            valueInput.style.flex = '1';
            valueInput.style.padding = '10px 15px';
            valueInput.style.borderRadius = '6px';
            valueInput.style.border = '2px solid #fcbb34';
            valueInput.style.outline = 'none';
            valueInput.style.transition = 'all 0.3s ease';
            valueInput.style.backgroundColor = 'rgba(255, 255, 255, 0.9)';
            valueInput.style.fontSize = '14px';
            valueInput.style.color = '#333';
            valueInput.style.fontWeight = 'bold';
            valueInput.style.transform = 'skew(-10deg)';
            valueInput.addEventListener('focus', () => {
                valueInput.style.boxShadow = '0 0 0 3px rgba(252, 187, 52, 0.3)';
                filterRow.style.transform = 'translateX(5px)';
                labelSpan.style.color = '#d35400';
            });
            valueInput.addEventListener('blur', () => {
                valueInput.style.boxShadow = 'none';
                filterRow.style.transform = 'translateX(0)';
                labelSpan.style.color = '#e67e22';
            });
            valueInput.addEventListener('input', () => {
                window.quickFilters[index].value = valueInput.value;
            });
            filterRow.appendChild(labelSpan);
            filterRow.appendChild(valueInput);
            editor.appendChild(filterRow);
        });
        const instructionText = document.createElement('p');
        instructionText.textContent = '注意：该规则也对树状图生效，建议是增加而不是删除。';
        instructionText.style.marginTop = '15px';
        instructionText.style.fontSize = '14px';
        instructionText.style.color = '#666';
        instructionText.style.fontStyle = 'italic';
        instructionText.style.textAlign = 'center';
        editor.appendChild(instructionText);
        return editor;
    }
    function updateFilterEditor() {
        const oldEditor = customFilterContainer.querySelector('.filter-editor');
        const buttonsContainer = customFilterContainer.querySelector('.buttons-container');
        if (oldEditor) {
            oldEditor.remove();
        }
        const newEditor = createFilterEditor();
        newEditor.classList.add('filter-editor');
        if (buttonsContainer) {
            customFilterContainer.insertBefore(newEditor, buttonsContainer);
        } else {
            customFilterContainer.appendChild(newEditor);
        }
    }
    controlPanel.appendChild(customFilterContainer);
    updateFilterEditor();
    const defaultQuickFilters = [
        { label: "全部", value: "" },
        { label: "文档", value: "doc,docx,pdf,txt,odt,rtf,html,htm,xls,xlsx,ppt,pptx,odp,xmind" },
        { label: "图片", value: "jpg,jpeg,png,gif,bmp,tiff,svg,webp,tif" },
        { label: "音频", value: "mp3,wav,ogg,flac,aac,m4a,wma,aiff,ape,midi" },
        { label: "代码", value: "py,cpp,java,js,ts,cs,php,rb,go,swift,kt,c,h,sh,bat,json,xml,yaml,yml,sql,css,scss,less" },
        { label: "压缩包", value: "zip,rar,7z,gz,bz2,tar" }
    ];
    function createSaveAndResetButtons() {
        const buttonContainer = document.createElement('div');
        buttonContainer.classList.add('buttons-container');
        buttonContainer.style.display = 'flex';
        buttonContainer.style.justifyContent = 'space-between';
        buttonContainer.style.marginTop = '20px';
        const saveButton = document.createElement('button');
        saveButton.textContent = '保存设置';
        saveButton.title = '保存设置并刷新页面';
        const resetButton = document.createElement('button');
        resetButton.textContent = '重置设置';
        resetButton.title = '重置为默认设置并刷新页面';
        const buttonStyle = `
            background-color: #3498db;
            border: none;
            color: white;
            padding: 10px 20px;
            text-align: center;
            text-decoration: none;
            display: inline-block;
            font-size: 16px;
            font-weight: bold;
            border-radius: 5px;
            cursor: pointer;
            transition: all 0.3s ease;
            box-shadow: 0px 4px 6px rgba(0, 0, 0, 0.1);
        `;
        saveButton.style.cssText = buttonStyle;
        resetButton.style.cssText = buttonStyle;
        resetButton.style.backgroundColor = '#e74c3c';
        const addHoverEffect = (button, defaultColor, hoverColor) => {
            button.onmouseover = function () {
                this.style.backgroundColor = hoverColor;
                this.style.transform = 'translateY(-2px)';
                this.style.boxShadow = '0px 6px 8px rgba(0, 0, 0, 0.15)';
            };
            button.onmouseout = function () {
                this.style.backgroundColor = defaultColor;
                this.style.transform = 'translateY(0)';
                this.style.boxShadow = '0px 4px 6px rgba(0, 0, 0, 0.1)';
            };
        };
        addHoverEffect(saveButton, '#3498db', '#2980b9');
        addHoverEffect(resetButton, '#e74c3c', '#c0392b');
        saveButton.onclick = () => {
            try {
                localStorage.setItem('customQuickFilters', JSON.stringify(window.quickFilters));
                showNotification('设置已保存，页面将在3秒后自动刷新以应用修改', 'info');
                setTimeout(() => {
                    location.reload();
                }, 3000);
            } catch (error) {
                showNotification('保存设置时出错，请重试', 'warning');
            }
        };
        resetButton.onclick = () => {
            showNotification('确定要重置所有过滤器设置吗？', 'confirm',
                () => {
                    window.quickFilters = JSON.parse(JSON.stringify(defaultQuickFilters));
                    localStorage.removeItem('customQuickFilters');
                    showNotification('设置已重置为默认值，页面将在3秒后自动刷新以应用修改', 'info');
                    setTimeout(() => {
                        location.reload();
                    }, 3000);
                },
                () => {
                    showNotification('重置操作已取消', 'info');
                }
            );
        };
        buttonContainer.appendChild(saveButton);
        buttonContainer.appendChild(resetButton);
        return buttonContainer;
    }
    customFilterContainer.appendChild(createSaveAndResetButtons());
    const styleSheet1 = document.createElement('style');
    styleSheet1.type = 'text/css';
    styleSheet1.innerText = `
        .switch {
            position: relative;
            display: inline-block;
            width: 50px;
            height: 26px;
        }
        .switch input {
            opacity: 0;
            width: 0;
            height: 0;
        }
        .slider {
            position: absolute;
            cursor: pointer;
            top: 0;
            left: 0;
            right: 0;
            bottom: 0;
            background-color: #ccc;
            transition: .4s;
            border-radius: 26px;
        }
        .slider:before {
            position: absolute;
            content: "";
            height: 20px;
            width: 20px;
            left: 3px;
            bottom: 3px;
            background-color: white;
            transition: .4s;
            border-radius: 50%;
        }
        input:checked + .slider {
            background-color: #FF8C00;
        }
        .slider:hover {
            box-shadow: 0 0 5px rgba(255, 140, 0, 0.5);
        }
        input:checked + .slider:before {
            transform: translateX(24px);
            transition: .4s cubic-bezier(0.68, -0.55, 0.27, 1.55);
        }
        .slider:before {
        transition: .4s, transform .2s;
        }
        input:checked + .slider:before {
            transform: translateX(24px) scale(1.1);
        }
        .slider {
            background: linear-gradient(to right, #ccc 50%, #FF8C00 50%);
            background-size: 200% 100%;
            background-position: left bottom;
            transition: all .4s ease;
        }
        input:checked + .slider {
            background-position: right bottom;
        }
        #allTipsContainer::-webkit-scrollbar {
            width: 10px;
        }
        #allTipsContainer::-webkit-scrollbar-track {
            background: #f1f1f1;
            border-radius: 10px;
        }
        #allTipsContainer::-webkit-scrollbar-thumb {
            background: #fcbb34;
            border-radius: 10px;
        }
        #allTipsContainer::-webkit-scrollbar-thumb:hover {
            background: #e67e22;
        }
        .tip-item {
            background-color: #fff8e1;
            border-left: 4px solid #fcbb34;
            padding: 15px;
            margin-bottom: 15px;
            border-radius: 5px;
            transition: all 0.2s ease;
        }
        .tip-item:hover {
            transform: translateX(5px);
            box-shadow: 0 5px 15px rgba(0,0,0,0.1);
        }
        #closeTipsBtn {
            background-color: #fcbb34;
            color: white;
            border: none;
            padding: 10px 20px;
            border-radius: 25px;
            cursor: pointer;
            font-size: 16px;
            font-weight: bold;
            transition: all 0.2s ease;
            display: block;
            margin: 20px auto 0;
        }
        #closeTipsBtn:hover {
            background-color: #e67e22;
            transform: scale(1.05);
        }
        @keyframes popOutToCenter {
            0% { transform: translate(var(--start-x), var(--start-y)) scale(0.7); opacity: 0; }
            100% { transform: translate(-50%, -50%) scale(1); opacity: 1; }
        }
        @keyframes popInToOrigin {
            0% { transform: translate(-50%, -50%) scale(1); opacity: 1; }
            100% { transform: translate(var(--end-x), var(--end-y)) scale(0.7); opacity: 0; }
        }
        @keyframes fadeInUp {
            from {
                opacity: 0;
                transform: translateY(20px);
            }
            to {
                opacity: 1;
                transform: translateY(0);
            }
        }
        .tip-item {
            background: linear-gradient(45deg, #f3f4f6, #fff);
            border-left: 4px solid #fcbb34;
            padding: 15px;
            margin-bottom: 15px;
            border-radius: 8px;
            box-shadow: 0 2px 5px rgba(0,0,0,0.1);
            transition: all 0.3s ease;
            animation: fadeInUp 0.5s ease-out both;
            animation-play-state: paused;
            opacity: 0;
        }
        .tip-item:hover {
            transform: translateX(5px);
            box-shadow: 0 5px 15px rgba(0,0,0,0.1);
        }
        .tip-number {
            display: inline-block;
            background-color: #fcbb34;
            color: white;
            width: 24px;
            height: 24px;
            line-height: 24px;
            text-align: center;
            border-radius: 50%;
            margin-right: 10px;
        }
        .tip-text {
            display: inline-block;
            vertical-align: middle;
        }
        #allTipsContainer h2 {
            font-size: 28px;
            font-weight: bold;
            text-align: center;
            margin-bottom: 20px;
            color: #fcbb34;
        }
    `;
    document.head.appendChild(styleSheet1);
    const messageContainer = document.createElement('div');
    messageContainer.dataset.category = 'message';
    messageContainer.style.justifyContent = 'space-between';
    messageContainer.style.width = '100%';
    const downloadContainer = document.createElement('div');
    downloadContainer.dataset.category = 'download';
    downloadContainer.style.justifyContent = 'space-between';
    downloadContainer.style.width = '100%';
    const exportContainer = document.createElement('div');
    exportContainer.dataset.category = 'export';
    exportContainer.style.justifyContent = 'space-between';
    exportContainer.style.width = '100%';
    const displayContainer = document.createElement('div');
    displayContainer.dataset.category = 'display';
    displayContainer.style.justifyContent = 'space-between';
    displayContainer.style.width = '100%';
    const updateContainer = document.createElement('div');
    updateContainer.dataset.category = 'update';
    updateContainer.style.justifyContent = 'space-between';
    updateContainer.style.width = '100%';
    function initializeCheckboxState(checkbox, index) {
        const savedState = localStorage.getItem(`xy-checkbox-${index}`);
        checkbox.checked = savedState === null ? true : savedState === 'true';
        progressBarCheckbox.addEventListener('change', () => {
            isProgressBarVisible = progressBarCheckbox.checked;
            updateVisibility();
        });
    }
    function saveCheckboxState(checkbox, index) {
        localStorage.setItem(`xy-checkbox-${index}`, checkbox.checked);
    }
    [downloadInterfaceCheckbox, downloadButtonCheckbox, progressBarCheckbox].forEach((checkbox, index) => {
        checkbox.type = 'checkbox';
        initializeCheckboxState(checkbox, index);
        checkbox.id = `checkbox-${index}`;
        checkbox.style.display = 'none';
        const label = document.createElement('label');
        label.className = 'switch';
        label.htmlFor = `checkbox-${index}`;
        const slider = document.createElement('span');
        slider.className = 'slider';
        label.appendChild(checkbox);
        label.appendChild(slider);
        const labelText = document.createElement('span');
        labelText.textContent = ['当前页课件卡片', '课程附件与导出', '下载进度'][index];
        labelText.style.color = '#fcbb34';
        labelText.style.marginRight = '15px';
        labelText.style.fontWeight = '600';
        labelText.style.fontSize = '16px';
        labelText.style.letterSpacing = '0.5px';
        labelText.style.textShadow = '1px 1px 2px rgba(0, 0, 0, 0.1)';
        labelText.style.transition = 'all 0.3s ease';
        labelText.style.cursor = 'pointer';
        labelText.addEventListener('mouseover', () => {
            labelText.style.transform = 'translateY(-2px)';
            labelText.style.textShadow = '2px 2px 4px rgba(0, 0, 0, 0.2)';
        });
        labelText.addEventListener('mouseout', () => {
            labelText.style.transform = 'translateY(0)';
            labelText.style.textShadow = '1px 1px 2px rgba(0, 0, 0, 0.1)';
        });
        checkbox.addEventListener('change', () => {
            if (index === 1) {
                updateDownloadListVisibility();
            } else {
                updateVisibility();
            }
            saveCheckboxState(checkbox, index);
        });
        const container = document.createElement('div');
        container.style.display = 'flex';
        container.style.justifyContent = 'space-between';
        container.style.alignItems = 'center';
        container.style.padding = '10px';
        container.style.position = 'relative';
        container.appendChild(labelText);
        container.appendChild(label);
        checkboxesContainer.appendChild(container);
    });
    const messageButtonContainer = document.createElement('div');
    messageButtonContainer.style.display = 'flex';
    messageButtonContainer.style.justifyContent = 'space-between';
    messageButtonContainer.style.marginTop = '10px';
    const markReadButton = document.createElement('button');
    markReadButton.id = 'markReadButton';
    markReadButton.textContent = '已读所有消息';
    markReadButton.title = '标记所有消息为已读并刷新页面';
    markReadButton.style.cssText = `
        background-color: #2ecc71;
        border: none;
        color: white;
        padding: 10px 20px;
        text-align: center;
        text-decoration: none;
        display: inline-block;
        font-size: 16px;
        font-weight: bold;
        border-radius: 5px;
        cursor: pointer;
        transition: all 0.3s ease;
        box-shadow: 0px 4px 6px rgba(0, 0, 0, 0.1);
    `;
    markReadButton.onmouseover = function () {
        this.style.backgroundColor = '#27ae60';
        this.style.transform = 'translateY(-2px)';
        this.style.boxShadow = '0px 6px 8px rgba(0, 0, 0, 0.15)';
    };
    markReadButton.onmouseout = function () {
        this.style.backgroundColor = '#2ecc71';
        this.style.transform = 'translateY(0)';
        this.style.boxShadow = '0px 4px 6px rgba(0, 0, 0, 0.1)';
    };
    markReadButton.onclick = async function () {
        try {
            this.disabled = true;
            this.textContent = '正在处理...';
            const result = await markAllMessagesAsRead();
            if (result.hasUnreadMessages) {
                showNotification('所有消息已标记为已读，页面将刷新', 'info');
                location.reload();
            } else {
                showNotification('没有未读消息', 'info');
            }
        } catch (error) {
            console.error('Error marking messages as read:', error);
            showNotification('标记消息时出错，请重试', 'warning');
        } finally {
            this.disabled = false;
            this.textContent = '已读所有消息';
        }
    };
    async function markAllMessagesAsRead() {
        const token = getCookie();
        const hostname = window.location.hostname;
        const pageSize = 20;
        const messageTypes = ["todo", "group", "personal", "system"];
        let hasUnreadMessages = false;
        for (const messageType of messageTypes) {
            try {
                let pageIndex = 1;
                let unreadMessageIds = [];
                while (true) {
                    const apiUrl = `https://${hostname}/api/jx-iresource/message/im/${messageType}?page_size=${pageSize}&page_index=${pageIndex}&msg_status=0`;
                    const response = await fetch(apiUrl, {
                        headers: {
                            "Authorization": `Bearer ${token}`
                        }
                    });
                    if (!response.ok) {
                        throw new Error(`获取未读${messageType}消息失败: ${response.status} ${response.statusText}`);
                    }
                    const data = await response.json();
                    const messages = data.data.list;
                    if (messages.length === 0 || pageIndex * pageSize >= data.data.total) {
                        break;
                    }
                    unreadMessageIds = unreadMessageIds.concat(messages.map(message => message.id));
                    pageIndex++;
                }
                if (unreadMessageIds.length > 0) {
                    hasUnreadMessages = true;
                    const updateResponse = await fetch(`https://${hostname}/api/jx-iresource/message/im/updateStatus`, {
                        method: "PUT",
                        headers: {
                            "Content-Type": "application/json",
                            "Authorization": `Bearer ${token}`
                        },
                        body: JSON.stringify({
                            message_ids: unreadMessageIds,
                            status: 1
                        })
                    });
                    if (!updateResponse.ok) {
                        throw new Error(`标记${messageType}消息失败: ${updateResponse.status} ${updateResponse.statusText}`);
                    }
                    console.log(`所有${messageType}消息已标记为已读`);
                } else {
                    console.log(`没有未读${messageType}消息`);
                }
            } catch (error) {
                console.error(`Error processing ${messageType} messages:`, error);
                throw error;
            }
        }
        try {
            const updateCountResponse = await fetch(`https://${hostname}/api/jx-iresource/message/im/un_read_count`, {
                headers: {
                    "Authorization": `Bearer ${token}`
                }
            });
            if (!updateCountResponse.ok) {
                throw new Error(`更新未读消息计数失败: ${updateCountResponse.status} ${updateCountResponse.statusText}`);
            }
            const countData = await updateCountResponse.json();
            console.log("未读消息计数已更新:", countData);
        } catch (error) {
            console.error("更新未读消息计数时发生错误:", error);
        }
        return { hasUnreadMessages };
    }
    const clearMessagesButton = document.createElement('button');
    clearMessagesButton.id = 'clearMessagesButton';
    clearMessagesButton.textContent = '清空所有消息';
    clearMessagesButton.title = '清空所有消息并刷新页面';
    clearMessagesButton.style.cssText = `
        background-color: #e74c3c;
        border: none;
        color: white;
        padding: 10px 20px;
        text-align: center;
        text-decoration: none;
        display: inline-block;
        font-size: 16px;
        font-weight: bold;
        border-radius: 5px;
        cursor: pointer;
        transition: all 0.3s ease;
        box-shadow: 0px 4px 6px rgba(0, 0, 0, 0.1);
    `;
    clearMessagesButton.onmouseover = function () {
        this.style.backgroundColor = '#c0392b';
        this.style.transform = 'translateY(-2px)';
        this.style.boxShadow = '0px 6px 8px rgba(0, 0, 0, 0.15)';
    };
    clearMessagesButton.onmouseout = function () {
        this.style.backgroundColor = '#e74c3c';
        this.style.transform = 'translateY(0)';
        this.style.boxShadow = '0px 4px 6px rgba(0, 0, 0, 0.1)';
    };
    clearMessagesButton.onclick = function () {
        showNotification("确定要清空所有消息吗？该操作无法撤销。", 'confirm',
            async () => {
                try {
                    this.disabled = true;
                    this.textContent = '正在清空...';
                    const result = await clearAllMessages();
                    if (result.hasMessagesToClear) {
                        showNotification('所有消息已清空，页面将在3秒后刷新', 'info');
                        setTimeout(() => {
                            location.reload();
                        }, 3000);
                    } else {
                        showNotification('没有消息可清空', 'info');
                    }
                } catch (error) {
                    console.error('Error clearing messages:', error);
                    showNotification('清空消息时出错，请重试', 'error');
                } finally {
                    this.disabled = false;
                    this.textContent = '清空所有消息';
                }
            },
            () => {
                showNotification('清空操作已取消', 'info');
            }
        );
    };
    async function clearAllMessages() {
        const token = getCookie();
        const hostname = window.location.hostname;
        const pageSize = 20;
        const messageTypes = ["todo", "group", "personal", "system"];
        let hasMessagesToClear = false;
        for (const messageType of messageTypes) {
            try {
                let pageIndex = 1;
                let messageIdsToClear = [];
                while (true) {
                    const apiUrl = `https://${hostname}/api/jx-iresource/message/im/${messageType}?page_size=${pageSize}&page_index=${pageIndex}`;
                    const response = await fetch(apiUrl, {
                        headers: {
                            "Authorization": `Bearer ${token}`
                        }
                    });
                    if (!response.ok) {
                        throw new Error(`获取${messageType}消息失败: ${response.status} ${response.statusText}`);
                    }
                    const data = await response.json();
                    const messages = data.data.list;
                    if (messages.length === 0 || pageIndex * pageSize >= data.data.total) {
                        break;
                    }
                    messageIdsToClear = messageIdsToClear.concat(messages.map(message => message.id));
                    pageIndex++;
                }
                if (messageIdsToClear.length > 0) {
                    hasMessagesToClear = true;
                    const clearResponse = await fetch(`https://${hostname}/api/jx-iresource/message/im/selected/empty`, {
                        method: "POST",
                        headers: {
                            "Content-Type": "application/json",
                            "Authorization": `Bearer ${token}`
                        },
                        body: JSON.stringify({
                            message_ids: messageIdsToClear
                        })
                    });
                    if (!clearResponse.ok) {
                        const errorText = await clearResponse.text();
                        throw new Error(`清空${messageType}消息失败: ${errorText}`);
                    }
                    console.log(`所有${messageType}消息已清空`);
                } else {
                    console.log(`没有${messageType}消息可清空`);
                }
            } catch (error) {
                console.error(`Error processing ${messageType} messages:`, error);
                throw error;
            }
        }
        try {
            const updateCountResponse = await fetch(`https://${hostname}/api/jx-iresource/message/im/un_read_count`, {
                headers: {
                    "Authorization": `Bearer ${token}`
                }
            });
            if (!updateCountResponse.ok) {
                throw new Error(`更新未读消息计数失败: ${updateCountResponse.status} ${updateCountResponse.statusText}`);
            }
            const countData = await updateCountResponse.json();
            console.log("未读消息计数已更新:", countData);
        } catch (error) {
            console.error("更新未读消息计数时发生错误:", error);
        }
        return { hasMessagesToClear };
    }
    messageButtonContainer.appendChild(markReadButton);
    messageButtonContainer.appendChild(clearMessagesButton);
    const downloadButtonContainer = document.createElement('div');
    downloadButtonContainer.style.display = 'flex';
    downloadButtonContainer.style.justifyContent = 'space-between';
    downloadButtonContainer.style.marginTop = '10px';
    const showHistoryButton = document.createElement('button');
    showHistoryButton.id = 'showHistoryButton';
    showHistoryButton.textContent = '查看下载历史';
    showHistoryButton.title = '导出的文件不会被记录';
    showHistoryButton.style.cssText = `
        background-color: #3498db;
        border: none;
        color: white;
        padding: 10px 20px;
        text-align: center;
        text-decoration: none;
        display: inline-block;
        font-size: 16px;
        font-weight: bold;
        border-radius: 5px;
        cursor: pointer;
        transition: all 0.3s ease;
        box-shadow: 0px 4px 6px rgba(0, 0, 0, 0.1);
    `;
    showHistoryButton.onmouseover = function () {
        showHistoryButton.style.backgroundColor = '#2980b9';
        showHistoryButton.style.transform = 'translateY(-2px)';
        showHistoryButton.style.boxShadow = '0px 6px 8px rgba(0, 0, 0, 0.15)';
    };
    showHistoryButton.onmouseout = function () {
        showHistoryButton.style.backgroundColor = '#3498db';
        showHistoryButton.style.transform = 'translateY(0)';
        showHistoryButton.style.boxShadow = '0px 4px 6px rgba(0, 0, 0, 0.1)';
    };
    showHistoryButton.onclick = showDownloadHistory;
    downloadButtonContainer.appendChild(showHistoryButton);
    const thirdPartyDownloadButton = document.createElement('button');
    thirdPartyDownloadButton.id = 'thirdPartyDownloadButton';
    thirdPartyDownloadButton.title = '切换下载方式';
    thirdPartyDownloadButton.style.cssText = `
        background-color: #f39c12;
        border: none;
        color: white;
        padding: 10px 20px;
        text-align: center;
        text-decoration: none;
        display: inline-block;
        font-size: 16px;
        font-weight: bold;
        border-radius: 5px;
        cursor: pointer;
        transition: all 0.3s ease;
        box-shadow: 0px 4px 6px rgba(0, 0, 0, 0.1);
    `;
    thirdPartyDownloadButton.onmouseover = function () {
        thirdPartyDownloadButton.style.transform = 'translateY(-2px)';
        thirdPartyDownloadButton.style.boxShadow = '0px 6px 8px rgba(0, 0, 0, 0.15)';
    };
    thirdPartyDownloadButton.onmouseout = function () {
        thirdPartyDownloadButton.style.transform = 'translateY(0)';
        thirdPartyDownloadButton.style.boxShadow = '0px 4px 6px rgba(0, 0, 0, 0.1)';
    };
    let useThirdPartyDownload = localStorage.getItem('useThirdPartyDownload') === 'true';
    updateThirdPartyDownloadButtonState();
    thirdPartyDownloadButton.onclick = function () {
        useThirdPartyDownload = !useThirdPartyDownload;
        localStorage.setItem('useThirdPartyDownload', useThirdPartyDownload);
        updateThirdPartyDownloadButtonState();
    };
    function updateThirdPartyDownloadButtonState() {
        if (useThirdPartyDownload) {
            thirdPartyDownloadButton.textContent = '用第三方下载';
            thirdPartyDownloadButton.style.backgroundColor = '#27ae60';
        } else {
            thirdPartyDownloadButton.textContent = '用浏览器下载';
            thirdPartyDownloadButton.style.backgroundColor = '#f39c12';
        }
    }
    downloadButtonContainer.appendChild(thirdPartyDownloadButton);
    const exportButtonContainer = document.createElement('div');
    exportButtonContainer.style.cssText = `
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-top: 10px;
        padding: 10px;
        background-color: rgba(252, 187, 52, 0.1);
        border-radius: 8px;
    `;
    const TextContainer = document.createElement('div');
    TextContainer.id = 'zipTextContainer';
    TextContainer.style.cssText = `
        margin-top: 15px;
        padding: 15px 20px;
        background-color: #fff;
        border: 2px solid #fcbb34;
        border-radius: 12px;
        font-size: 14px;
        font-weight: bold;
        color: #333;
        text-align: center;
        box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
        transition: all 0.3s ease;
        position: relative;
        overflow: hidden;
    `;
    function createCustomDropdown(container, options) {
        const dropdownContainer = document.createElement('div');
        dropdownContainer.className = 'custom-dropdown';
        dropdownContainer.style.cssText = `
            position: relative;
            width: 250px;
            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
        `;
        const selectedOption = document.createElement('div');
        selectedOption.className = 'selected-option';
        selectedOption.textContent = options[0].text;
        selectedOption.style.cssText = `
            padding: 12px 40px 12px 15px;
            font-size: 16px;
            font-weight: bold;
            border: 2px solid #fcbb34;
            border-radius: 8px;
            background-color: #fff;
            color: #333;
            cursor: pointer;
            transition: all 0.3s ease;
            box-shadow: 0 2px 5px rgba(252, 187, 52, 0.2);
            white-space: nowrap;
            overflow: hidden;
            text-overflow: ellipsis;
            letter-spacing: 0.3px;
            line-height: 1.4;
        `;
        const arrow = document.createElement('div');
        arrow.className = 'dropdown-arrow';
        arrow.style.cssText = `
            position: absolute;
            top: 50%;
            right: 15px;
            transform: translateY(-50%);
            width: 0;
            height: 0;
            border-left: 6px solid transparent;
            border-right: 6px solid transparent;
            border-top: 6px solid #fcbb34;
            transition: all 0.3s ease;
            cursor: pointer;
        `;
        const optionsList = document.createElement('ul');
        optionsList.className = 'options-list';
        optionsList.style.cssText = `
            position: fixed;
            background-color: #fff;
            border: 2px solid #e67e22;
            border-top: none;
            border-radius: 0 0 8px 8px;
            list-style-type: none;
            margin: 0;
            padding: 0;
            max-height: 250px;
            overflow-y: auto;
            display: none;
            z-index: 10001;
            box-shadow: 0 4px 10px rgba(230, 126, 34, 0.2);
        `;
        options.forEach(option => {
            const li = document.createElement('li');
            li.textContent = option.text;
            li.dataset.value = option.value;
            li.style.cssText = `
                padding: 12px 15px;
                cursor: pointer;
                transition: all 0.3s ease;
                font-size: 15px;
                font-weight: bold;
                color: #555;
                border-bottom: 1px solid #f0f0f0;
                letter-spacing: 0.2px;
                line-height: 1.3;
            `;
            li.onmouseover = () => {
                li.style.backgroundColor = '#fff5e6';
                li.style.color = '#e67e22';
            };
            li.onmouseout = () => {
                li.style.backgroundColor = '#fff';
                li.style.color = '#555';
            };
            li.onclick = (event) => {
                event.stopPropagation();
                selectedOption.textContent = option.text;
                optionsList.style.display = 'none';
                arrow.style.transform = 'translateY(-50%) rotate(0deg)';
                selectedOption.style.borderRadius = '8px';
                selectedOption.style.borderBottom = '2px solid #fcbb34';
                selectedOption.style.borderColor = '#fcbb34';
                selectedOption.style.color = '#333';
            };
            optionsList.appendChild(li);
        });
        function positionOptionsList() {
            const rect = selectedOption.getBoundingClientRect();
            optionsList.style.width = `${rect.width}px`;
            optionsList.style.left = `${rect.left}px`;
            const spaceBelow = window.innerHeight - rect.bottom;
            if (spaceBelow < 200 && rect.top > spaceBelow) {
                optionsList.style.top = 'auto';
                optionsList.style.bottom = `${window.innerHeight - rect.top + 2}px`;
                optionsList.style.borderTop = '2px solid #e67e22';
                optionsList.style.borderBottom = 'none';
                optionsList.style.borderRadius = '8px 8px 0 0';
                selectedOption.style.borderTopLeftRadius = '0';
                selectedOption.style.borderTopRightRadius = '0';
                selectedOption.style.borderTop = 'none';
            } else {
                optionsList.style.top = `${rect.bottom - 2}px`;
                optionsList.style.bottom = 'auto';
                optionsList.style.borderTop = 'none';
                optionsList.style.borderBottom = '2px solid #e67e22';
                optionsList.style.borderRadius = '0 0 8px 8px';
            }
        }
        function toggleDropdown(event) {
            event.stopPropagation();
            const isOpen = optionsList.style.display === 'block';
            if (!isOpen) {
                positionOptionsList();
                selectedOption.style.borderBottomLeftRadius = '0';
                selectedOption.style.borderBottomRightRadius = '0';
                selectedOption.style.borderBottom = 'none';
                selectedOption.style.borderColor = '#e67e22';
                selectedOption.style.color = '#e67e22';
                optionsList.style.display = 'block';
                optionsList.style.borderTop = 'none';
            } else {
                selectedOption.style.borderRadius = '8px';
                selectedOption.style.borderBottom = '2px solid #fcbb34';
                selectedOption.style.borderColor = '#fcbb34';
                selectedOption.style.color = '#333';
                optionsList.style.display = 'none';
            }
            arrow.style.transform = isOpen
                ? 'translateY(-50%) rotate(0deg)'
                : 'translateY(-50%) rotate(180deg)';
        }
        selectedOption.onclick = toggleDropdown;
        arrow.onclick = (event) => {
            event.stopPropagation();
            toggleDropdown(event);
        };
        document.addEventListener('click', () => {
            optionsList.style.display = 'none';
            arrow.style.transform = 'translateY(-50%) rotate(0deg)';
            selectedOption.style.borderRadius = '8px';
            selectedOption.style.borderBottom = '2px solid #fcbb34';
            selectedOption.style.borderColor = '#fcbb34';
            selectedOption.style.color = '#333';
        });
        window.addEventListener('resize', () => {
            if (optionsList.style.display === 'block') {
                positionOptionsList();
            }
        });
        dropdownContainer.appendChild(selectedOption);
        dropdownContainer.appendChild(arrow);
        document.body.appendChild(optionsList);
        container.appendChild(dropdownContainer);
        return { dropdownContainer, optionsList };
    }
    const selectWrapper = document.createElement('div');
    selectWrapper.style.cssText = `
        position: relative;
        margin-right: 15px;
    `;
    const formats = [
        { value: 'ef2', text: 'EF2 格式 (IDM专用)' },
        { value: 'txt', text: 'TXT 格式 (通用)' },
        { value: 'json', text: 'JSON 格式 (结构化数据)' },
        { value: 'csv', text: 'CSV 格式 (电子表格)' },
        { value: 'zip', text: 'ZIP 格式 (压缩文件)' }
    ];
    const { dropdownContainer, optionsList } = createCustomDropdown(selectWrapper, formats);
    const exportButton = document.createElement('button');
    exportButton.id = 'exportButton';
    exportButton.textContent = '导出文件';
    exportButton.style.cssText = `
        background-color: #fcbb34;
        border: none;
        color: white;
        padding: 10px 20px;
        text-align: center;
        text-decoration: none;
        display: inline-block;
        font-size: 16px;
        font-weight: bold;
        border-radius: 5px;
        cursor: pointer;
        transition: all 0.3s ease;
        box-shadow: 0px 4px 6px rgba(0, 0, 0, 0.1);
    `;
    exportButton.onmouseover = function () {
        this.style.backgroundColor = '#e67e22';
        this.style.transform = 'translateY(-2px)';
        this.style.boxShadow = '0px 6px 8px rgba(0, 0, 0, 0.15)';
    };
    exportButton.onmouseout = function () {
        this.style.backgroundColor = '#fcbb34';
        this.style.transform = 'translateY(0)';
        this.style.boxShadow = '0px 4px 6px rgba(0, 0, 0, 0.1)';
    };
    exportButton.onclick = function () {
        const selectedOption = dropdownContainer.querySelector('.selected-option');
        const selectedFormat = selectedOption.textContent.includes('EF2') ? 'ef2' :
            selectedOption.textContent.includes('JSON') ? 'json' :
                selectedOption.textContent.includes('CSV') ? 'csv' :
                    selectedOption.textContent.includes('ZIP') ? 'zip' : 'txt';
        if (selectedFormat === 'ef2') {
            exportToEf2();
        } else if (selectedFormat === 'txt') {
            exportToTxt();
        } else if (selectedFormat === 'json') {
            exportToJson();
        } else if (selectedFormat === 'csv') {
            exportToCsv();
        } else if (selectedFormat === 'zip') {
            exportToZip();
        }
    };
    exportButtonContainer.appendChild(selectWrapper);
    exportButtonContainer.appendChild(exportButton);
    addShowCourseNameText();
    window.xyTips = addTipsDisplay();
    async function exportToEf2() {
        const checkedCheckboxes = document.querySelectorAll("#download_list input[type='checkbox']:checked:not(#selectAllCheckbox)");
        const selectedFiles = Array.from(checkedCheckboxes).reduce((acc, checkbox) => {
            const container = checkbox.closest('div');
            if (!container) return acc;
            const link = container.querySelector('a.download-link');
            if (!link) return acc;
            const quoteId = link.getAttribute('data-quote-id');
            const filename = link.getAttribute('data-origin-name');
            if (!quoteId || !filename) return acc;
            acc.push({ quoteId, filename, isVideo: link.getAttribute('data-video') === '1' });
            return acc;
        }, []);
        if (selectedFiles.length === 0) {
            showNotification('请选择要导出的文件', 'warning');
            return;
        }
        showNotification('正在获取下载链接...', 'info');
        try {
            let failedCount = 0;
            const resolvedFiles = await runWithConcurrency(selectedFiles, 4, async file => {
                try {
                    const url = await window.getDownloadUrl(file.quoteId, { video: file.isVideo });
                    return { ...file, url };
                } catch (err) {
                    failedCount++;
                    console.error(`获取下载链接失败: ${file.filename}`, err);
                    return null;
                }
            });
            const filesWithUrls = resolvedFiles.filter(Boolean);
            if (filesWithUrls.length === 0) {
                throw new Error('所有选中文件均获取下载链接失败');
            }
            const referer = window.location.href;
            const cookieString = document.cookie;
            let ef2Content = '';
            filesWithUrls.forEach(file => {
                ef2Content += '<\r\n';
                ef2Content += `${file.url}\r\n`;
                ef2Content += `referer: ${referer}\r\n`;
                ef2Content += `cookie: ${cookieString}\r\n`;
                ef2Content += `User-Agent: Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36 Edg/126.0.0.0\r\n`;
                ef2Content += '>\r\n';
            });
            ef2Content += '\r\n';
            const blob = new Blob([ef2Content], { type: 'text/plain' });
            const blobUrl = URL.createObjectURL(blob);
            const downloadLink = document.createElement('a');
            downloadLink.href = blobUrl;
            downloadLink.download = `${await getCourseName()}_课件链接.ef2`;
            document.body.appendChild(downloadLink);
            downloadLink.click();
            document.body.removeChild(downloadLink);
            setTimeout(() => URL.revokeObjectURL(blobUrl), 1000);
            if (failedCount > 0) {
                showNotification(`导出完成：成功 ${filesWithUrls.length} 个，失败 ${failedCount} 个`, 'warning');
            } else {
                showNotification('导出成功!', 'info');
            }
        } catch (error) {
            console.error('导出ef2文件时发生错误:', error);
            showNotification('导出失败,请重试', 'error');
        }
    }
    async function exportToTxt() {
        const checkedCheckboxes = document.querySelectorAll("#download_list input[type='checkbox']:checked:not(#selectAllCheckbox)");
        const selectedFiles = Array.from(checkedCheckboxes).reduce((acc, checkbox) => {
            const container = checkbox.closest('div');
            if (!container) return acc;
            const link = container.querySelector('a.download-link');
            if (!link) return acc;
            const quoteId = link.getAttribute('data-quote-id');
            if (!quoteId) return acc;
            acc.push({ quoteId, isVideo: link.getAttribute('data-video') === '1' });
            return acc;
        }, []);
        if (selectedFiles.length === 0) {
            showNotification('请选择要导出的文件', 'info');
            return;
        }
        showNotification('正在获取下载链接...', 'info');
        try {
            let failedCount = 0;
            const resolvedUrls = await runWithConcurrency(selectedFiles, 4, async file => {
                try {
                    return await window.getDownloadUrl(file.quoteId, { video: file.isVideo });
                } catch (err) {
                    failedCount++;
                    console.error(`获取下载链接失败: ${file.quoteId}`, err);
                    return null;
                }
            });
            const urls = resolvedUrls.filter(Boolean);
            if (urls.length === 0) {
                throw new Error('所有选中文件均获取下载链接失败');
            }
            let txtContent = urls.join('\r\n');
            console.log('TXT 内容长度:', txtContent.length);
            const blob = new Blob([txtContent], { type: 'text/plain;charset=utf-8;' });
            const blobUrl = URL.createObjectURL(blob);
            const downloadLink = document.createElement('a');
            downloadLink.href = blobUrl;
            downloadLink.download = `${await getCourseName()}_课件链接.txt`;
            document.body.appendChild(downloadLink);
            downloadLink.click();
            document.body.removeChild(downloadLink);
            setTimeout(() => URL.revokeObjectURL(blobUrl), 1000);
            if (failedCount > 0) {
                showNotification(`导出完成：成功 ${urls.length} 个，失败 ${failedCount} 个`, 'warning');
            } else {
                showNotification('导出成功!', 'info');
            }
        } catch (error) {
            console.error('导出txt文件时发生错误:', error);
            showNotification('导出失败,请重试', 'error');
        }
    }
    async function exportToJson() {
        const checkedCheckboxes = document.querySelectorAll("#download_list input[type='checkbox']:checked:not(#selectAllCheckbox)");
        const courseName = await getCourseName();
        const selectedFiles = Array.from(checkedCheckboxes).reduce((acc, checkbox) => {
            const container = checkbox.closest('div');
            if (checkbox.id === 'selectAllCheckbox') {
                return acc;
            }
            if (!container) {
                return acc;
            }
            const link = container.querySelector('a.download-link');
            if (!link) {
                return acc;
            }
            acc.push({
                quoteId: link.getAttribute('data-quote-id'),
                filename: link.getAttribute('data-origin-name'),
                isVideo: link.getAttribute('data-video') === '1',
                course: courseName,
                createdAt: link.getAttribute('data-created-at'),
                updatedAt: link.getAttribute('data-updated-at'),
                resourceId: link.getAttribute('data-resource-id'),
                path: link.getAttribute('data-path'),
                parentId: link.getAttribute('data-parent-id')
            });
            return acc;
        }, []);
        if (selectedFiles.length === 0) {
            showNotification('请选择要导出的文件', 'warning');
            return;
        }
        showNotification('正在获取下载链接...', 'info');
        try {
            let failedCount = 0;
            const resolvedFiles = await runWithConcurrency(selectedFiles, 4, async file => {
                try {
                    const url = await window.getDownloadUrl(file.quoteId, { video: file.isVideo });
                    return { ...file, url };
                } catch (err) {
                    failedCount++;
                    console.error(`获取下载链接失败: ${file.filename}`, err);
                    return null;
                }
            });
            const filesWithUrls = resolvedFiles.filter(Boolean);
            if (filesWithUrls.length === 0) {
                throw new Error('所有选中文件均获取下载链接失败');
            }
            const jsonContent = JSON.stringify({
                exportDate: new Date().toISOString(),
                totalFiles: filesWithUrls.length,
                files: filesWithUrls
            }, null, 2);
            console.log('JSON 内容长度:', jsonContent.length);
            const blob = new Blob([jsonContent], { type: 'application/json;charset=utf-8;' });
            const blobUrl = URL.createObjectURL(blob);
            const downloadLink = document.createElement('a');
            downloadLink.href = blobUrl;
            downloadLink.download = `${await getCourseName()}_课件数据.json`;
            document.body.appendChild(downloadLink);
            downloadLink.click();
            document.body.removeChild(downloadLink);
            setTimeout(() => URL.revokeObjectURL(blobUrl), 1000);
            if (failedCount > 0) {
                showNotification(`导出完成：成功 ${filesWithUrls.length} 个，失败 ${failedCount} 个`, 'warning');
            } else {
                showNotification('导出成功!', 'info');
            }
        } catch (error) {
            console.error('导出json文件时发生错误:', error);
            showNotification('导出失败,请重试', 'error');
        }
    }
    async function exportToCsv() {
        const checkedCheckboxes = document.querySelectorAll("#download_list input[type='checkbox']:checked:not(#selectAllCheckbox)");
        const headers = ['URL', '文件名', '课程', '创建时间', '更新时间', '资源ID', '路径', '父ID'];
        let csvContent = headers.join(',') + '\n';
        const courseName = await getCourseName();
        const selectedFiles = Array.from(checkedCheckboxes).reduce((acc, checkbox) => {
            const container = checkbox.closest('div');
            if (checkbox.id === 'selectAllCheckbox') return acc;
            if (!container) return acc;
            const link = container.querySelector('a.download-link');
            if (!link) return acc;
            acc.push({
                quoteId: link.getAttribute('data-quote-id'),
                filename: link.getAttribute('data-origin-name'),
                isVideo: link.getAttribute('data-video') === '1',
                course: courseName,
                createdAt: link.getAttribute('data-created-at'),
                updatedAt: link.getAttribute('data-updated-at'),
                resourceId: link.getAttribute('data-resource-id'),
                path: link.getAttribute('data-path'),
                parentId: link.getAttribute('data-parent-id')
            });
            return acc;
        }, []);
        if (selectedFiles.length === 0) {
            showNotification('请选择要导出的文件', 'warning');
            return;
        }
        showNotification('正在获取下载链接...', 'info');
        try {
            let failedCount = 0;
            const resolvedFiles = await runWithConcurrency(selectedFiles, 4, async file => {
                try {
                    const url = await window.getDownloadUrl(file.quoteId, { video: file.isVideo });
                    return { ...file, url };
                } catch (err) {
                    failedCount++;
                    console.error(`获取下载链接失败: ${file.filename}`, err);
                    return null;
                }
            });
            const filesWithUrls = resolvedFiles.filter(Boolean);
            if (filesWithUrls.length === 0) {
                throw new Error('所有选中文件均获取下载链接失败');
            }
            csvContent = headers.join(',') + '\n';
            filesWithUrls.forEach(file => {
                const row = [
                    file.url,
                    file.filename,
                    file.course,
                    file.createdAt,
                    file.updatedAt,
                    file.resourceId,
                    file.path,
                    file.parentId
                ].map(item => `"${(item || '').replace(/"/g, '""')}"`);
                csvContent += row.join(',') + '\n';
            });
            console.log('CSV 内容长度:', csvContent.length);
            const blob = new Blob(['\ufeff' + csvContent], { type: 'text/csv;charset=utf-8;' });
            const blobUrl = URL.createObjectURL(blob);
            const downloadLink = document.createElement('a');
            downloadLink.href = blobUrl;
            downloadLink.download = `${await getCourseName()}_课件表格.csv`;
            document.body.appendChild(downloadLink);
            downloadLink.click();
            document.body.removeChild(downloadLink);
            setTimeout(() => URL.revokeObjectURL(blobUrl), 1000);
            if (failedCount > 0) {
                showNotification(`导出完成：成功 ${filesWithUrls.length} 个，失败 ${failedCount} 个`, 'warning');
            } else {
                showNotification('导出成功!', 'info');
            }
        } catch (error) {
            console.error('导出CSV文件时发生错误:', error);
            showNotification('导出失败,请重试', 'error');
        }
    }
    function sanitizeZipSegment(name, fallback = '未命名') {
        const cleaned = String(name || '')
            .replace(/[\\/:*?"<>|\u0000-\u001f]/g, '_')
            .replace(/\s+/g, ' ')
            .replace(/^\.+|\.+$/g, '')
            .trim();
        return cleaned || fallback;
    }
    function dedupeZipPath(rawPath, usedPaths) {
        const key = rawPath.toLowerCase();
        if (!usedPaths.has(key)) {
            usedPaths.add(key);
            return rawPath;
        }
        const slashIdx = rawPath.lastIndexOf('/');
        const dir = slashIdx >= 0 ? rawPath.slice(0, slashIdx + 1) : '';
        const base = slashIdx >= 0 ? rawPath.slice(slashIdx + 1) : rawPath;
        const dotIdx = base.lastIndexOf('.');
        const stem = dotIdx > 0 ? base.slice(0, dotIdx) : base;
        const ext = dotIdx > 0 ? base.slice(dotIdx) : '';
        let n = 1;
        while (true) {
            const candidate = `${dir}${stem} (${n})${ext}`;
            if (!usedPaths.has(candidate.toLowerCase())) {
                usedPaths.add(candidate.toLowerCase());
                return candidate;
            }
            n++;
        }
    }
    async function buildZipFolderNameMap(selectedFiles) {
        const folderNames = {};
        (course_resources || []).forEach(resource => {
            if (Number(resource.type) === 1) {
                const id = String(resource.id);
                const rawName = String(resource.name || '').trim();
                folderNames[id] = rawName && !/^\d+$/.test(rawName) ? rawName : treeFolderFallbackName(id);
            }
        });
        const missingIds = new Set();
        selectedFiles.forEach(file => {
            const rawIds = String(file.path || '').split('/').filter(id => id && id !== '0' && id !== 'null');
            const folderIds = rawIds.length > 1
                ? rawIds.slice(0, -1)
                : (file.parentId && file.parentId !== '0' && file.parentId !== 'null' ? [String(file.parentId)] : []);
            file.folderIds = folderIds;
            folderIds.forEach(id => {
                if (!folderNames[id]) {
                    if (typeof hpFolderNameCache !== 'undefined' && hpFolderNameCache.has(id)) {
                        folderNames[id] = hpFolderNameCache.get(id);
                    } else {
                        missingIds.add(id);
                    }
                }
            });
        });
        if (missingIds.size > 0 && typeof hpResolveFolderNames === 'function') {
            try {
                await hpResolveFolderNames([...missingIds]);
                missingIds.forEach(id => {
                    if (typeof hpFolderNameCache !== 'undefined' && hpFolderNameCache.has(id)) {
                        folderNames[id] = hpFolderNameCache.get(id);
                    }
                });
            } catch (e) {
                console.warn('解析 ZIP 目录名称失败:', e);
            }
        }
        return folderNames;
    }
    async function exportToZip() {
        const progressIndicator = createZipProgressIndicator();
        if (!progressIndicator) {
            return;
        }
        const { updateProgress, hide } = progressIndicator;
        updateProgress("正在准备导出...", 0);
        const checkedCheckboxes = document.querySelectorAll("#download_list input[type='checkbox']:checked:not(#selectAllCheckbox)");
        const selectedFiles = Array.from(checkedCheckboxes).reduce((acc, checkbox) => {
            const container = checkbox.closest('div');
            if (!container) return acc;
            const link = container.querySelector('a.download-link');
            if (!link) return acc;
            const quoteId = link.getAttribute('data-quote-id');
            const filename = link.getAttribute('data-origin-name');
            if (!quoteId || !filename) return acc;
            acc.push({
                quoteId,
                filename,
                isVideo: link.getAttribute('data-video') === '1',
                resourceId: link.getAttribute('data-resource-id'),
                updatedAt: link.getAttribute('data-updated-at') || '',
                path: link.getAttribute('data-path') || '',
                parentId: link.getAttribute('data-parent-id') || ''
            });
            return acc;
        }, []);
        if (selectedFiles.length === 0) {
            updateProgress('请选择要导出的文件', 0);
            setTimeout(hide, 3000);
            return;
        }
        const preserveFoldersCheckbox = document.getElementById('xyZipPreserveFolders');
        const preserveFolders = preserveFoldersCheckbox
            ? preserveFoldersCheckbox.checked
            : localStorage.getItem('xyZipPreserveFolders') !== 'false';
        const proceedWithZip = async () => {
            const zip = new window.JSZip();
            const totalFiles = selectedFiles.length;
            let resolvedCount = 0;
            let processedFiles = 0;
            const streamLines = [];
            const failedFiles = [];
            const succeededFiles = [];
            const usedPaths = new Set();
            updateProgress("正在解析目录与下载链接...", 5);
            try {
                const folderNames = preserveFolders ? await buildZipFolderNameMap(selectedFiles) : {};
                await runWithConcurrency(selectedFiles, 4, async file => {
                    try {
                        file.url = await window.getDownloadUrl(file.quoteId, { video: file.isVideo });
                    } catch (err) {
                        console.error(`获取下载链接失败: ${file.filename}`, err);
                        file.urlError = err?.message || '获取下载链接失败';
                    } finally {
                        resolvedCount++;
                        updateProgress(`正在获取下载链接 (${resolvedCount}/${totalFiles})...`, 5 + (resolvedCount / totalFiles) * 15);
                    }
                });
                updateProgress("正在下载并打包文件...", 20);
                await runWithConcurrency(selectedFiles, 4, async file => {
                    const folderPrefix = preserveFolders && Array.isArray(file.folderIds) && file.folderIds.length > 0
                        ? file.folderIds.map(id => sanitizeZipSegment(folderNames[id] || treeFolderFallbackName(id), '文件夹')).join('/') + '/'
                        : '';
                    if (!file.url) {
                        failedFiles.push({ name: `${folderPrefix}${file.filename}`, reason: file.urlError || '无有效链接' });
                    } else if (isStreamUrl(file.url)) {
                        streamLines.push(`${folderPrefix}${file.filename}\t${file.url}`);
                    } else {
                        try {
                            const response = await fetch(file.url);
                            if (!response.ok) throw new Error(`HTTP ${response.status}`);
                            const blob = await response.blob();
                            const safeName = sanitizeZipSegment(ensureFileName(file.filename, file.url, file.isVideo), '未命名文件');
                            const zipPath = dedupeZipPath(`${folderPrefix}${safeName}`, usedPaths);
                            zip.file(zipPath, blob);
                            succeededFiles.push(file);
                        } catch (error) {
                            console.error(`获取文件失败: ${file.filename}`, error);
                            failedFiles.push({ name: `${folderPrefix}${file.filename}`, reason: error?.message || '下载失败' });
                        }
                    }
                    processedFiles++;
                    const progress = 20 + (processedFiles / totalFiles) * 60;
                    updateProgress(`正在添加文件 (${processedFiles}/${totalFiles})...`, progress);
                });
                if (succeededFiles.length === 0 && streamLines.length === 0) {
                    throw new Error('所有选中文件均获取失败');
                }
                if (streamLines.length > 0) {
                    zip.file('流媒体链接.txt', `名称\tM3U8 地址\n${streamLines.join('\n')}\n`);
                }
                if (failedFiles.length > 0) {
                    const failReport = failedFiles.map(item => `${item.name}\t${item.reason}`).join('\n');
                    zip.file('下载失败清单.txt', `文件名\t失败原因\n${failReport}\n`);
                }
                const courseName = await getCourseName();
                updateProgress("正在生成ZIP文件...", 82);
                const content = await zip.generateAsync({ type: "blob" });
                updateProgress("ZIP文件已生成，准备下载...", 95);
                const blobUrl = URL.createObjectURL(content);
                const downloadLink = document.createElement('a');
                downloadLink.href = blobUrl;
                downloadLink.download = `${sanitizeZipSegment(courseName, '小雅课程')}_课件包.zip`;
                document.body.appendChild(downloadLink);
                downloadLink.click();
                document.body.removeChild(downloadLink);
                setTimeout(() => URL.revokeObjectURL(blobUrl), 60000);
                const gid = currentResourcesGroupId || getGroupIdFromUrl();
                xyMarkResourcesDownloadedBatch(gid, succeededFiles);
                if (failedFiles.length > 0) {
                    updateProgress(`ZIP已生成（成功 ${succeededFiles.length} 个，失败 ${failedFiles.length} 个）`, 100);
                    showNotification(`ZIP 打包完成：成功 ${succeededFiles.length} 个，失败 ${failedFiles.length} 个（已附下载失败清单.txt）`, 'warning');
                } else {
                    updateProgress("ZIP文件下载已开始", 100);
                }
                setTimeout(hide, 3000);
            } catch (error) {
                updateProgress("创建ZIP文件时发生错误，请查看控制台获取详细信息。", 0);
                console.error("创建ZIP文件出错:", error);
                setTimeout(() => {
                    hide();
                    showInterceptionMessage("创建ZIP文件时发生错误，可能是网络问题或被IDM拦截");
                }, 1000);
            }
        };
        if (selectedFiles.length > 10) {
            showNotification(
                `已选择 ${selectedFiles.length} 个文件，压缩大量文件可能需要较长时间。是否继续？`,
                'confirm',
                () => {
                    proceedWithZip();
                },
                () => {
                    hide();
                    showNotification('压缩操作已取消', 'info');
                }
            );
        } else {
            proceedWithZip();
        }
    }
    function showInterceptionMessage(message) {
        const messageHTML = `
            <div id="interceptionMessage" style="
                position: fixed;
                top: 50%;
                left: 50%;
                transform: translate(-50%, -50%);
                background-color: #fff9e6;
                padding: 30px;
                border-radius: 15px;
                box-shadow: 0 10px 30px rgba(255, 165, 0, 0.2);
                max-width: 550px;
                width: 90%;
                z-index: 9999;
                animation: fadeIn 0.5s ease-out;
            ">
                <div style="
                    display: flex;
                    align-items: center;
                    margin-bottom: 20px;
                ">
                    <span style="
                        font-size: 28px;
                        margin-right: 15px;
                    ">⚠️</span>
                    <h3 style="
                        color: #ffa500;
                        margin: 0;
                        font-size: 24px;
                        font-weight: bold;
                    ">下载遇到问题</h3>
                </div>
                <p style="
                    color: #5d4037;
                    font-size: 16px;
                    line-height: 1.6;
                    margin-bottom: 20px;
                ">${message}</p>
                <p style="
                    color: #33691e;
                    font-size: 18px;
                    font-weight: bold;
                    margin-bottom: 15px;
                ">可能的解决方法：</p>
                <ol style="
                    color: #5d4037;
                    font-size: 14px;
                    line-height: 1.7;
                    padding-left: 0;
                    margin-bottom: 25px;
                    list-style-type: none;
                    counter-reset: item;
                ">
                    <li style="
                        margin-bottom: 15px;
                        position: relative;
                        padding-left: 35px;
                        counter-increment: item;
                    ">
                        <i class="fa-solid fa-circle-info xy-icon" style="position: absolute; left: 0; top: 0; font-size: 24px; color: #ffa500;" aria-hidden="true"></i>
                        网络问题：请检查网络连接，稍后重试。
                    </li>
                    <li style="
                    margin-bottom: 15px;
                    position: relative;
                    padding-left: 35px;
                    counter-increment: item;
                ">
                    <i class="fa-solid fa-table-cells-large xy-icon" style="position: absolute; left: 0; top: 0; font-size: 24px; color: #ffa500;" aria-hidden="true"></i>
                    IDM拦截：如果你在使用IDM，以下是一种绕过手段：
                    <ul style="
                        padding-left: 20px;
                        margin-top: 10px;
                        list-style-type: none;
                    ">
                        <li style="margin-bottom: 10px; position: relative; padding-left: 25px;">
                            <i class="fa-solid fa-chevron-right xy-icon" style="position: absolute; left: 0; top: 2px; font-size: 18px; color: #ffa500;" aria-hidden="true"></i>
                            在 IDM 中，转到“下载” > "选项"
                        </li>
                        <li style="margin-bottom: 10px; position: relative; padding-left: 25px;">
                            <i class="fa-solid fa-chevron-right xy-icon" style="position: absolute; left: 0; top: 2px; font-size: 18px; color: #ffa500;" aria-hidden="true"></i>
                            选择“文件类型”标签
                        </li>
                        <li style="margin-bottom: 10px; position: relative; padding-left: 25px;">
                            <i class="fa-solid fa-chevron-right xy-icon" style="position: absolute; left: 0; top: 2px; font-size: 18px; color: #ffa500;" aria-hidden="true"></i>
                            在“下列站点不要自动开始下载”中添加 oss.ai-augmented.com（以空格分隔）
                        </li>
                        <li style="margin-bottom: 10px; position: relative; padding-left: 25px;">
                            <i class="fa-solid fa-chevron-right xy-icon" style="position: absolute; left: 0; top: 2px; font-size: 18px; color: #ffa500;" aria-hidden="true"></i>
                            点击“确定”保存设置
                        </li>
                        <li style="margin-bottom: 10px; position: relative; padding-left: 25px;">
                            <i class="fa-solid fa-chevron-right xy-icon" style="position: absolute; left: 0; top: 2px; font-size: 18px; color: #ffa500;" aria-hidden="true"></i>
                            当然，你也可以在IDM的弹窗里选择“该站点不要自动开始下载(oss.ai-augmented.com)”
                        </li>
                    </ul>
                </li>
                    <li style="
                        margin-bottom: 15px;
                        position: relative;
                        padding-left: 35px;
                        counter-increment: item;
                    ">
                        <i class="fa-solid fa-arrows-rotate xy-icon" style="position: absolute; left: 0; top: 0; font-size: 24px; color: #ffa500;" aria-hidden="true"></i>
                        也许我们可以试试刷新？（小声）
                    </li>
                </ol>
                <button onclick="
                const msgEl = document.getElementById('interceptionMessage');
                msgEl.style.animation = 'fadeOut 0.5s ease-out';
                setTimeout(() => msgEl.remove(), 500);
            " style="
                background-color: #ffa500;
                color: white;
                padding: 12px 24px;
                border: none;
                border-radius: 25px;
                cursor: pointer;
                font-size: 16px;
                font-weight: bold;
                transition: all 0.3s;
                display: block;
                margin: 0 auto;
                box-shadow: 0 4px 6px rgba(255, 165, 0, 0.2);
            ">我知道了</button>
            </div>
        `;
        const messageElement = document.createElement('div');
        messageElement.innerHTML = messageHTML;
        document.body.appendChild(messageElement);
        const button = messageElement.querySelector('button');
        button.addEventListener('mouseover', () => {
            button.style.backgroundColor = '#ff8c00';
            button.style.transform = 'translateY(-2px)';
        });
        button.addEventListener('mouseout', () => {
            button.style.backgroundColor = '#ffa500';
            button.style.transform = 'translateY(0)';
        });
    }
    function getCourseName() {
        if (courseVisitData && courseVisitData.name) {
            return courseVisitData.name;
        } else {
            console.debug('无法从课程访问数据中获取课程名称');
            return '未知课程';
        }
    }
    function addShowCourseNameText() {
        showCourseNameText.id = 'showCourseNameText';
        showCourseNameText.style.marginTop = '10px';
        showCourseNameText.style.marginBottom = '10px';
        showCourseNameText.style.fontSize = '16px';
        showCourseNameText.style.backgroundColor = 'transparent';
        showCourseNameText.style.width = '100%';
        showCourseNameText.style.textAlign = 'center';
        showCourseNameText.style.fontWeight = '600';
        showCourseNameText.style.letterSpacing = '0.5px';
        showCourseNameText.style.padding = '6px';
        showCourseNameText.style.boxSizing = 'border-box';
        showCourseNameText.className = 'glowing-text animated-text';
        showCourseNameText.textContent = '正在获取课程信息...';
        const style = document.createElement('style');
        style.textContent = `
            @keyframes float {
                0% { transform: translateY(0px); }
                50% { transform: translateY(-3px); }
                100% { transform: translateY(0px); }
            }
            @keyframes colorChange {
                0% { color: #ff6600; text-shadow: 0 0 5px rgba(255, 102, 0, 0.7); }
                50% { color: #ff9900; text-shadow: 0 0 8px rgba(255, 153, 0, 0.8); }
                100% { color: #ff6600; text-shadow: 0 0 5px rgba(255, 102, 0, 0.7); }
            }
            @keyframes borderBlink {
                0% { box-shadow: 0 0 0 1px rgba(255, 165, 0, 0.3); }
                50% { box-shadow: 0 0 0 1px rgba(255, 165, 0, 0.8); }
                100% { box-shadow: 0 0 0 1px rgba(255, 165, 0, 0.3); }
            }
            .animated-text {
                animation:
                    float 3s ease-in-out infinite,
                    colorChange 5s linear infinite,
                    borderBlink 2s linear infinite;
                border-radius: 5px;
            }
        `;
        document.head.appendChild(style);
        let checkInterval = setInterval(async () => {
            try {
                const courseName = await getCourseName();
                if (courseName && courseName !== '未知课程' && courseName !== showCourseNameText.getAttribute('data-course')) {
                    showCourseNameText.setAttribute('data-course', courseName);
                    typeWriter(`当前课程：${courseName}`, showCourseNameText);
                    clearInterval(checkInterval);
                    setupCourseNameObserver();
                }
            } catch (error) {
                console.debug('尝试获取课程名称:', error);
            }
        }, 1000);
        setTimeout(() => clearInterval(checkInterval), 30000);
        function setupCourseNameObserver() {
            const observer = new MutationObserver(async () => {
                try {
                    const courseName = await getCourseName();
                    if (courseName && courseName !== showCourseNameText.getAttribute('data-course')) {
                        showCourseNameText.setAttribute('data-course', courseName);
                        typeWriter(`当前课程：${courseName}`, showCourseNameText);
                    }
                } catch (error) {
                    console.debug('课程名称观察器错误:', error);
                }
            });
            observer.observe(document.body, {
                childList: true,
                subtree: true,
                attributes: false
            });
        }
    }
    function typeWriter(text, element, index = 0) {
        if (index < text.length) {
            element.textContent = text.substring(0, index + 1);
            setTimeout(() => typeWriter(text, element, index + 1), 50);
        }
    }
    function addTipsDisplay() {
        tipsDisplay.id = 'tipsDisplay';
        tipsDisplay.style.padding = '15px';
        tipsDisplay.style.margin = '15px auto';
        tipsDisplay.style.maxWidth = '800px';
        tipsDisplay.style.width = '90%';
        tipsDisplay.style.backgroundColor = 'rgba(252, 187, 52, 0.1)';
        tipsDisplay.style.border = '2px solid #fcbb34';
        tipsDisplay.style.color = '#e67e22';
        tipsDisplay.style.borderRadius = '8px';
        tipsDisplay.style.fontSize = '16px';
        tipsDisplay.style.fontWeight = 'bold';
        tipsDisplay.style.textAlign = 'center';
        tipsDisplay.style.position = 'relative';
        tipsDisplay.style.overflow = 'hidden';
        tipsDisplay.style.cursor = 'pointer';
        tipsDisplay.style.boxShadow = '0 4px 6px rgba(252, 187, 52, 0.2)';
        tipsDisplay.style.transition = 'all 0.3s ease, max-height 0.5s ease-out';
        tipsDisplay.style.lineHeight = '1.6';
        tipsDisplay.title = '点击以查看/收起所有提示。';
        tipsDisplay.style.opacity = '1';
        tipsDisplay.style.transform = 'translateY(0)';
        const tipsList = [
            '教程：https://xiaoya.zygame1314.com。',
            '在「课件」页可以下载当前打开的单个课件。',
            '课程附件列表支持全选、批量下载和导出。',
            '脚本需要获取到课程资源后才能正常工作。',
            '现版本已不需要通过定位到课程首页来获取资源。',
            '现版本已不依赖于树状图，多节点课程可以正常使用了。',
            '下载进度和下载历史都在「传输」页。',
            '搜索栏支持按文件名、后缀名等多种条件进行筛选。',
            '图片和音频文件也可通过右键菜单直接选择“另存为”下载。',
            '「传输」页可以切换浏览器下载和第三方下载。',
            'IDM会自动接管所有下载请求，即便选择“用浏览器下载”。',
            '文件下载历史记录默认保留三天。',
            '导出前先在「课件」页勾选要导出的文件。',
            '点击已读或清空按钮后，页面会自动刷新。',
            '教师信息和课程附件需要在课程页面才能完整获取。',
            '搜索功能的准确性取决于用户填写的信息完整度。',
            '课程结构视图与课件列表互斥显示，关闭后回到列表。',
            '仅支持Office三件套和PDF的内容详情获取。',
            '只要是小雅能预览的，理论上都能预览（反之亦然）。',
            '如有功能建议或问题反馈，请在教程页面的评论区留言。',
        ];
        let isPaused = false;
        let currentTipIndex = 0;
        let intervalId;
        let isShowingAllTips = false;
        function changeTip() {
            if (!isShowingAllTips && !isPaused) {
                currentTipIndex = (currentTipIndex + 1) % tipsList.length;
                tipsDisplay.style.transition = 'opacity 0.3s, transform 0.3s';
                tipsDisplay.style.opacity = '0';
                tipsDisplay.style.transform = 'translateX(-100%)';
                setTimeout(() => {
                    if (!isShowingAllTips && !isPaused && tipsDisplay.style.opacity === '0') {
                        updateTipDisplay();
                    }
                }, 320);
            }
        }
        function updateTipDisplay() {
            tipsDisplay.innerHTML = xyIcon('lightbulb', 'tips-icon') + tipsList[currentTipIndex];
            tipsDisplay.style.opacity = '1';
            tipsDisplay.style.transform = 'translateX(0)';
        }
        tipsDisplay.addEventListener('transitionend', (event) => {
            if (event.propertyName === 'opacity' && tipsDisplay.style.opacity === '0' && !isShowingAllTips) {
                updateTipDisplay();
            }
        });
        const allTipsContainer = document.createElement('div');
        allTipsContainer.id = 'allTipsContainer';
        allTipsContainer.style.display = 'none';
        allTipsContainer.style.position = 'fixed';
        allTipsContainer.style.top = '50%';
        allTipsContainer.style.left = '50%';
        allTipsContainer.style.transform = 'translate(-50%, -50%)';
        allTipsContainer.style.backgroundColor = '#fff';
        allTipsContainer.style.padding = '30px';
        allTipsContainer.style.borderRadius = '15px';
        allTipsContainer.style.boxShadow = '0 10px 30px rgba(0,0,0,0.2)';
        allTipsContainer.style.zIndex = '10002';
        allTipsContainer.style.maxWidth = '600px';
        allTipsContainer.style.width = '90%';
        allTipsContainer.style.maxHeight = '80vh';
        allTipsContainer.style.overflowY = 'auto';
        allTipsContainer.style.color = '#333';
        allTipsContainer.style.transition = 'none';
        allTipsContainer.style.transformOrigin = 'center center';
        function getTipsDisplayPosition() {
            const rect = tipsDisplay.getBoundingClientRect();
            return {
                left: rect.left + rect.width / 2,
                top: rect.top + rect.height / 2
            };
        }
        tipsDisplay.addEventListener('click', () => {
            isShowingAllTips = !isShowingAllTips;
            clearInterval(intervalId);
            if (isShowingAllTips) {
                const position = getTipsDisplayPosition();
                const startX = position.left - window.innerWidth / 2;
                const startY = position.top - window.innerHeight / 2;
                allTipsContainer.style.setProperty('--start-x', `${startX}px`);
                allTipsContainer.style.setProperty('--start-y', `${startY}px`);
                allTipsContainer.style.left = '50%';
                allTipsContainer.style.top = '50%';
                allTipsContainer.style.transform = `translate(${startX}px, ${startY}px) scale(0.7)`;
                allTipsContainer.style.opacity = '0';
                allTipsContainer.innerHTML = `
                <h2>所有提示 <button id="closeTipsBtn" type="button">关闭</button></h2>
                ${tipsList.map((tip, index) => `
                    <div class="tip-item" style="animation: fadeInUp 0.5s ease-out ${index * 0.1}s both;">
                        <span class="tip-number">${index + 1}</span>
                        <span class="tip-text">${tip}</span>
                    </div>
                    `).join('')}
                `;
                allTipsContainer.style.display = 'block';
                allTipsContainer.style.animation = 'none';
                void allTipsContainer.offsetWidth;
                allTipsContainer.style.animation = 'popOutToCenter 0.3s cubic-bezier(0.68, -0.55, 0.27, 1.55) forwards';
                document.getElementById('closeTipsBtn').addEventListener('click', closeTips);
            } else {
                closeTips();
            }
        });
        tipsDisplay.addEventListener('mouseover', () => {
            pauseTips();
        });
        tipsDisplay.addEventListener('mouseout', () => {
            resumeTips();
        });
        function closeTips() {
            allTipsContainer.querySelectorAll('*').forEach(el => {
                el.style.animation = 'none';
                void el.offsetWidth;
            });
            allTipsContainer.style.animation = 'none';
            void allTipsContainer.offsetWidth;
            const position = getTipsDisplayPosition();
            const endX = position.left - window.innerWidth / 2;
            const endY = position.top - window.innerHeight / 2;
            allTipsContainer.style.setProperty('--end-x', `${endX}px`);
            allTipsContainer.style.setProperty('--end-y', `${endY}px`);
            allTipsContainer.style.animation = 'popInToOrigin 0.3s cubic-bezier(0.68, -0.55, 0.27, 1.55) forwards';
            allTipsContainer.addEventListener('animationend', () => {
                allTipsContainer.style.display = 'none';
                isShowingAllTips = false;
                resumeTips();
            }, { once: true });
        }
        function closeAllTips() {
            if (!isShowingAllTips) return;
            allTipsContainer.style.animation = 'none';
            allTipsContainer.style.display = 'none';
            isShowingAllTips = false;
        }
        function pauseTips() {
            isPaused = true;
            clearInterval(intervalId);
            tipsDisplay.style.transition = 'none';
            tipsDisplay.style.transform = 'translateX(0)';
        }
        function resumeTips() {
            if (!isShowingAllTips) {
                isPaused = false;
                updateTipDisplay();
                startTipInterval();
            }
        }
        function startTipInterval() {
            clearInterval(intervalId);
            intervalId = setInterval(changeTip, 5000);
        }
        document.addEventListener('visibilitychange', () => {
            if (document.visibilityState === 'visible' && !isShowingAllTips) {
                resumeTips();
            } else {
                pauseTips();
            }
        });
        updateTipDisplay();
        startTipInterval();
        document.body.appendChild(allTipsContainer);
        return {
            pauseTips,
            resumeTips,
            closeAllTips
        };
    }
    function updateVisibility() {
        const quickSection = document.getElementById('xy-files-quick-section');
        const progressSection = document.getElementById('xy-progress-section');
        if (quickSection) {
            quickSection.style.display = downloadInterfaceCheckbox.checked ? '' : 'none';
        }
        if (progressSection) {
            const isVisible = progressBarCheckbox.checked;
            progressSection.style.display = isVisible ? '' : 'none';
            isProgressBarVisible = isVisible;
        }
        xyScheduleDrawerFit();
    }
    function updateDownloadListVisibility() {
        const listSection = document.getElementById('xy-files-list-section');
        const isVisible = downloadButtonCheckbox.checked;
        if (listSection) {
            listSection.style.display = isVisible ? '' : 'none';
        }
        const legacyList = document.getElementById('download_list');
        if (legacyList) {
            legacyList.style.opacity = '1';
            legacyList.style.transform = 'none';
        }
        xyScheduleDrawerFit();
    }
    messageContainer.appendChild(messageButtonContainer);
    downloadContainer.appendChild(downloadButtonContainer);
    const zipFolderOption = document.createElement('label');
    zipFolderOption.className = 'xy-check xy-zip-folder-opt';
    const zipFolderCheckbox = document.createElement('input');
    zipFolderCheckbox.type = 'checkbox';
    zipFolderCheckbox.id = 'xyZipPreserveFolders';
    zipFolderCheckbox.checked = localStorage.getItem('xyZipPreserveFolders') !== 'false';
    zipFolderCheckbox.addEventListener('change', () => {
        localStorage.setItem('xyZipPreserveFolders', zipFolderCheckbox.checked ? 'true' : 'false');
    });
    const zipFolderText = document.createElement('span');
    zipFolderText.textContent = 'ZIP 导出时保留课程章节目录结构';
    zipFolderOption.appendChild(zipFolderCheckbox);
    zipFolderOption.appendChild(zipFolderText);
    exportContainer.appendChild(exportButtonContainer);
    exportContainer.appendChild(zipFolderOption);
    exportContainer.appendChild(TextContainer);
    displayContainer.appendChild(checkboxesContainer);
    updateContainer.appendChild(Beautifulupdater);
    controlPanel.appendChild(messageContainer);
    controlPanel.appendChild(downloadContainer);
    controlPanel.appendChild(exportContainer);
    controlPanel.appendChild(displayContainer);
    controlPanel.appendChild(updateContainer);
    downloadContainer.style.display = 'none';
    exportContainer.style.display = 'none';
    displayContainer.style.display = 'none';
    updateContainer.style.display = 'none';
    document.body.appendChild(controlPanel);
    updateVisibility();
    updateDownloadListVisibility();
}
let lastGroupId = null;
function watchGroupIdChange() {
    lastGroupId = getGroupIdFromUrl();
    setInterval(() => {
        const currentGroupId = getGroupIdFromUrl();
        if (currentGroupId && currentGroupId !== lastGroupId) {
            lastGroupId = currentGroupId;
            parseContent();
            if (isEasterEggActivated) {
                getTeacherInfo(currentGroupId).then((teacherInfo) => {
                    if (teacherInfo) {
                        updateTeacherInfo(teacherInfo);
                    } else {
                        updateTeacherInfo([]);
                        console.error("无法获取教师信息");
                    }
                });
            }
        }
    }, 1000);
}
if (window.top === window.self) {
    setTimeout(() => {
        initWorkspace();
        add_download_button();
        loadDownloadHistory();
        initCourseCapture();
        addDownloadsContainer();
        watchGroupIdChange();
        if (getGroupIdFromUrl()) {
            parseContent();
        }
        initializeControlPanel();
        createZipProgressIndicator();
        adoptLegacyPanels();
        const observer = new MutationObserver(function (mutationsList) {
            for (let mutation of mutationsList) {
                if (mutation.type === 'childList' && mutation.target.id === 'download_list') {
                    window.updateUI();
                    break;
                }
            }
        });
        observer.observe(document.body, { childList: true, subtree: true });
    }, 1000);
}
let previewLink;
let isDownloading = false;
let currentTitle = '';
function initCourseCapture() {
    const list = createDownloadInterface();
    createInitialPreviewLink();
    observeTitleChanges();
    handleXhrResponse();
}
function observeTitleChanges() {
    const titleElement = document.querySelector('title');
    if (!titleElement) return;
    const observer = new MutationObserver(mutations => {
        mutations.forEach(mutation => {
            if (mutation.type === 'childList' && mutation.target === titleElement) {
                const newTitle = document.title.split('|')[0].trim();
                if (newTitle !== currentTitle) {
                    currentTitle = newTitle;
                    handleXhrResponse();
                }
            }
        });
    });
    observer.observe(titleElement, { childList: true });
}
function createDownloadInterface() {
    const list = document.createElement("div");
    initializeListStyles(list);
    addAnimationStyles();
    return list;
}
function initializeListStyles(element) {
    element.id = "downloadInterface";
    element.style.display = "none";
    document.body.appendChild(element);
}
function addAnimationStyles() {
    const style = document.createElement('style');
    style.innerHTML = `
        @keyframes previewLinkSlideIn {
            from { opacity: 0; transform: translateX(100%); }
            to { opacity: 1; transform: translateX(0); }
        }
        #downloadInterface a span {
            overflow: hidden;
            text-overflow: ellipsis;
        }
    `;
    document.head.appendChild(style);
}
function handleXhrResponse() {
    if (isDownloading) return;
    isDownloading = true;
    const groupId = getGroupIdFromUrl();
    if (!groupId || currentResourcesGroupId !== groupId) {
        createInitialPreviewLink();
        isDownloading = false;
        return;
    }
    const pathname = window.location.pathname.replace(/\/+$/, '');
    let id = pathname.split('/').pop() || '';
    if (!/^\d+$/.test(id)) {
        const pathIds = pathname.match(/\d{19}/g) || [];
        if (pathIds.length > 1) id = pathIds[pathIds.length - 1];
    }
    if (!id || id === groupId) {
        createInitialPreviewLink();
        isDownloading = false;
        return;
    }
    const content = document.title.split('|')[0].trim();
    let checkCount = 0;
    const maxChecks = 10;
    const checkInterval = 500;
    function checkResources() {
        if (course_resources && Object.keys(course_resources).length > 0) {
            processResources();
        } else if (checkCount < maxChecks) {
            checkCount++;
            setTimeout(checkResources, checkInterval);
        } else {
            createInitialPreviewLink();
            isDownloading = false;
        }
    }
    function isAssignmentResource() {
        const taskButton = document.querySelector('.entry_task_btn');
        return taskButton !== null;
    }
    function processResources() {
        let quoteId = null;
        let resourceMimetype = null;
        let resourceName = null;
        if (isAssignmentResource()) {
            createInitialPreviewLink();
            showNotification('当前资源为作业，不支持下载。', 'info');
            isDownloading = false;
            return;
        }
        for (const resource of course_resources) {
            if (String(resource.id) === String(id) &&
                (!resource.group_id || String(resource.group_id) === String(groupId))) {
                quoteId = resource.quote_id;
                resourceMimetype = resource.mimetype;
                resourceName = resource.name;
                break;
            }
        }
        if (quoteId) {
            const isVideo = isVideoFile(resourceMimetype, resourceName);
            window.getDownloadUrl(quoteId, { video: isVideo })
                .then(downloadUrl => {
                    updatePreviewLink(downloadUrl, resourceName || content);
                })
                .catch(error => {
                    console.error('获取文件下载地址失败:', error);
                    createInitialPreviewLink();
                    showNotification('获取文件下载地址失败X﹏X（或者根本不是个文件？）', 'error');
                });
        } else {
            createInitialPreviewLink();
        }
        isDownloading = false;
    }
    checkResources();
}
function showNotification(message, type = 'info', onConfirm = null, onCancel = null) {
    if (!document.getElementById('custom-notification-styles')) {
        const style = document.createElement('style');
        style.id = 'custom-notification-styles';
        style.textContent = `
            .custom-notification {
                position: fixed;
                top: 20px;
                right: 20px;
                padding: 12px 16px;
                border-radius: 16px;
                box-shadow: 0 6px 12px rgba(0, 0, 0, 0.1);
                background-color: #fff;
                color: #333;
                z-index: 10000;
                transition: transform 0.3s ease, opacity 0.3s ease;
                opacity: 0;
                display: flex;
                flex-direction: column;
                font-family: 'Baloo 2', cursive, sans-serif;
                overflow: hidden;
                width: auto;
                max-width: 600px;
                transform: translateX(100%);
                border: 2px solid #333;
            }
            .custom-notification.show {
                transform: translateX(0);
                opacity: 1;
            }
            .notification-content {
                display: flex;
                align-items: center;
                position: relative;
            }
            .notification-icon {
                font-size: 24px;
                margin-right: 12px;
                flex-shrink: 0;
                margin-top: 2px;
            }
            .notification-message {
                flex: 1;
                font-size: 15px;
                font-weight: bold;
                line-height: 1.5;
                word-break: break-word;
                padding-right: 30px;
            }
            .notification-close {
                position: absolute;
                top: 8px;
                right: 8px;
                font-size: 18px;
                cursor: pointer;
                color: #888;
                line-height: 1;
            }
            .notification-close:hover {
                color: #333;
            }
            .notification-buttons {
                margin-top: 12px;
                display: flex;
                justify-content: flex-end;
            }
            .notification-button {
                padding: 8px 16px;
                margin-left: 8px;
                border: none;
                border-radius: 8px;
                cursor: pointer;
                font-size: 14px;
                font-weight: bold;
                transition: background-color 0.2s;
            }
            .notification-button.primary {
                background-color: #FFB400;
                color: #fff;
            }
            .notification-button.primary:hover {
                background-color: #e0a000;
            }
            .notification-button.secondary {
                background-color: #6c757d;
                color: #fff;
            }
            .notification-button.secondary:hover {
                background-color: #5a6268;
            }
            .notification-info {
                border-color: #00BFFF;
                background-color: #E0F7FF;
            }
            .notification-warning {
                border-color: #FFA500;
                background-color: #FFF5E6;
            }
            .notification-error {
                border-color: #FF6347;
                background-color: #FFEDED;
            }
            .notification-confirm {
                border-color: #32CD32;
                background-color: #E6FFE6;
            }
            .notification-info .notification-icon { color: #00BFFF; }
            .notification-warning .notification-icon { color: #FFA500; }
            .notification-error .notification-icon { color: #FF6347; }
            .notification-confirm .notification-icon { color: #32CD32; }
            .notification-countdown {
                position: absolute;
                bottom: 0;
                left: 0;
                height: 4px;
                background-color: rgba(0, 0, 0, 0.1);
                transition: width linear;
            }
            .notification-info .notification-countdown {
                background-color: #00BFFF;
            }
            .notification-warning .notification-countdown {
                background-color: #FFA500;
            }
            .notification-error .notification-countdown {
                background-color: #FF6347;
            }
            .notification-confirm .notification-countdown {
                background-color: #32CD32;
            }
        `;
        document.head.appendChild(style);
    }
    const notifications = document.querySelectorAll('.custom-notification');
    const notificationHeight = 100;
    const spacing = 10;
    const offset = notifications.length * (notificationHeight + spacing);
    const notification = document.createElement('div');
    notification.classList.add('custom-notification', `notification-${type}`);
    notification.style.top = `${20 + offset}px`;
    const content = document.createElement('div');
    content.classList.add('notification-content');
    const icon = document.createElement('div');
    icon.classList.add('notification-icon');
    icon.innerHTML = getIcon(type);
    const messageElement = document.createElement('div');
    messageElement.classList.add('notification-message');
    messageElement.textContent = message;
    content.appendChild(icon);
    content.appendChild(messageElement);
    notification.appendChild(content);
    const closeBtn = document.createElement('span');
    closeBtn.classList.add('notification-close');
    closeBtn.innerHTML = '&times;';
    closeBtn.onclick = closeNotification;
    notification.appendChild(closeBtn);
    const notificationDuration = 4000;
    if (type !== 'confirm') {
        const countdownBar = document.createElement('div');
        countdownBar.classList.add('notification-countdown');
        countdownBar.style.width = '100%';
        countdownBar.style.transitionDuration = `${notificationDuration}ms`;
        notification.appendChild(countdownBar);
        setTimeout(() => {
            countdownBar.style.width = '0%';
        }, 10);
    }
    if (type === 'confirm') {
        const buttonContainer = document.createElement('div');
        buttonContainer.classList.add('notification-buttons');
        const createButton = (text, isPrimary, onClick) => {
            const button = document.createElement('button');
            button.textContent = text;
            button.classList.add('notification-button');
            if (isPrimary) {
                button.classList.add('primary');
            } else {
                button.classList.add('secondary');
            }
            button.onclick = onClick;
            return button;
        };
        const cancelButton = createButton('取消', false, () => {
            if (onCancel) onCancel();
            closeNotification();
        });
        const confirmButton = createButton('确认', true, () => {
            if (onConfirm) onConfirm();
            closeNotification();
        });
        buttonContainer.appendChild(cancelButton);
        buttonContainer.appendChild(confirmButton);
        notification.appendChild(buttonContainer);
    }
    document.body.appendChild(notification);
    setTimeout(() => {
        notification.classList.add('show');
    }, 10);
    function closeNotification() {
        notification.classList.remove('show');
        setTimeout(() => {
            if (notification.parentNode) {
                notification.parentNode.removeChild(notification);
                const remainingNotifications = document.querySelectorAll('.custom-notification');
                remainingNotifications.forEach((notif, index) => {
                    notif.style.top = `${20 + index * (notificationHeight + spacing)}px`;
                });
            }
        }, 300);
    }
    if (type !== 'confirm') {
        setTimeout(closeNotification, notificationDuration);
    }
    function getIcon(type) {
        switch (type) {
            case 'info':
                return xyIcon('circle-info');
            case 'warning':
                return xyIcon('triangle-exclamation');
            case 'error':
                return xyIcon('circle-exclamation');
            case 'confirm':
                return xyIcon('circle-check');
            default:
                return xyIcon('circle-question');
        }
    }
}
function createInitialPreviewLink() {
    const list = document.getElementById("downloadInterface");
    if (previewLink && list && previewLink.parentElement === list) {
        list.removeChild(previewLink);
        const trailingBr = Array.from(list.children).reverse().find(child => child.tagName === 'BR');
        if (trailingBr) trailingBr.remove();
    }
    createPreviewLink("#", "等待课件...( ＿ ＿)ノ｜");
    previewLink.removeAttribute("href");
    Object.assign(previewLink.style, {
        pointerEvents: "none",
        color: "#DDD"
    });
    if (typeof xySyncQuickSection === 'function') {
        xySyncQuickSection();
    }
}
function updatePreviewLink(href, content) {
    const list = document.getElementById("downloadInterface");
    if (previewLink && list && previewLink.parentElement === list) {
        list.removeChild(previewLink);
        const trailingBr = Array.from(list.children).reverse().find(child => child.tagName === 'BR');
        if (trailingBr) trailingBr.remove();
    }
    createNewPreviewLink(href, content);
    if (typeof xySyncQuickSection === 'function') {
        xySyncQuickSection();
    }
}
function createNewPreviewLink(href, content) {
    createPreviewLink(href, content);
}
function createPreviewLink(href, content) {
    previewLink = document.createElement("a");
    Object.assign(previewLink.style, {
        background: "linear-gradient(45deg, #FF8E53, #FF6B35)",
        color: "white",
        padding: "10px 15px",
        margin: "5px auto",
        borderRadius: "8px",
        boxShadow: "0 4px 6px rgba(0, 0, 0, 0.1)",
        fontSize: "14px",
        fontWeight: "bold",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        textDecoration: "none",
        transition: "all 0.3s ease",
        position: "relative",
        overflow: "hidden",
        maxWidth: "380px",
        width: "calc(100% - 30px)",
        whiteSpace: "nowrap",
        textOverflow: "ellipsis",
    });
    const downloadIcon = xyIcon('download', 'xy-quick-link-icon');
    previewLink.innerHTML = `${downloadIcon}<span style="overflow: hidden; text-overflow: ellipsis;">${escapeHtml(content)}</span>`;
    previewLink.title = content;
    addPreviewLinkEventListeners(previewLink);
    const list = document.getElementById("downloadInterface");
    list.appendChild(previewLink);
    list.appendChild(document.createElement("br"));
    Object.assign(previewLink, {
        href: href,
        target: "_blank"
    });
    previewLink.dataset.downloadUrl = href;
    previewLink.dataset.filename = content;
    previewLink.style.animation = "previewLinkSlideIn 0.5s forwards";
}
function addPreviewLinkEventListeners(previewLink) {
    previewLink.addEventListener('dragstart', (event) => {
        event.dataTransfer.effectAllowed = 'move';
        event.dataTransfer.setData('text/plain', previewLink.dataset.downloadUrl);
        event.dataTransfer.setData('text/filename', previewLink.dataset.filename);
    });
    previewLink.addEventListener("click", function (event) {
        totalDownloads++;
        updateTotalProgress();
        event.preventDefault();
        event.stopPropagation();
        if (isStreamUrl(previewLink.href)) {
            handleStreamUrl(previewLink.href, previewLink.textContent.trim());
            completedDownloads++;
            updateTotalProgress();
            return;
        }
        courseDownload(previewLink.href, previewLink.textContent.trim());
    });
}
function createTeacherInfoContainer() {
    const container = document.createElement("div");
    container.id = "teacherInfoContainer";
    container.style.cssText = `
        position: fixed;
        top: 30vh;
        left: -400px;
        z-index: 10000;
        background-color: #FFF3E0;
        border: 1px solid #FFD180;
        border-radius: 0 8px 8px 0;
        padding: 20px;
        box-shadow: 0 4px 8px 0 rgba(0, 0, 0, 0.2);
        width: 400px;
        height: 130px;
        max-height: 60vh;
        transition: all 0.3s ease;
        font-weight: bold;
    `;
    const scrollContent = document.createElement('div');
    scrollContent.style.cssText = `
        height: 100%;
        overflow-y: auto;
        overflow-x: hidden;
        font-weight: bold;
    `;
    scrollContent.id = "teacherInfoContent";
    scrollContent.innerHTML = `
        <div class="loading-message" style="text-align: center; padding: 20px;">
            <p style="margin-bottom: 10px; font-size: 16px;">
                等待获取教师信息...
            </p>
            <div class="loading-dots">
                <span class="dot">.</span><span class="dot">.</span><span class="dot">.</span>
            </div>
        </div>
    `;
    container.appendChild(scrollContent);
    document.body.appendChild(container);
    const teacher_style = document.createElement('style');
    teacher_style.textContent = `
        .loading-dots .dot {
            animation: blink 1.4s infinite;
            animation-fill-mode: both;
            font-size: 24px;
        }
        .loading-dots .dot:nth-child(2) {
            animation-delay: 0.2s;
        }
        .loading-dots .dot:nth-child(3) {
            animation-delay: 0.4s;
        }
    `;
    document.head.appendChild(teacher_style);
}
function updateTeacherInfo(teacherInfo) {
    const content = document.getElementById("teacherInfoContent");
    if (!content) return;
    if (teacherInfo && teacherInfo.length > 0) {
        content.innerHTML = `
            <h3 class="title" style="font-weight: bold; margin-bottom: 15px; padding-left: 10px;">教师信息</h3>
            <div class="teacher-list" style="font-weight: bold;">
                ${teacherInfo.map((teacher) => `
                    <div class="teacher-item" style="margin-bottom: 10px; padding: 10px; background-color: #FFE0B2; border-radius: 5px;">
                        <div class="teacher-name" style="margin-bottom: 5px;">${escapeHtml(teacher.nickname)}</div>
                        <div class="teacher-number" style="color: #757575;">${escapeHtml(teacher.studentNumber)}</div>
                    </div>
                `).join("")}
            </div>
        `;
    } else {
        content.innerHTML = `
            <div style="text-align: center; padding: 20px;">
                <p style="color: #757575; font-weight: bold; margin-bottom: 10px;">
                    暂无教师信息或尚未打开课程
                </p>
                <p style="color: #999; font-size: 14px;">
                    请确保在课程页面中使用此功能
                </p>
            </div>
        `;
    }
}
function createDebuggerDisablerContainer() {
    const container = document.createElement('div');
    container.id = "debuggerDisablerContainer";
    container.style.cssText = `
        position: fixed;
        top: -280px;
        left: 50%;
        transform: translateX(-50%);
        z-index: 10002;
        background-color: #1a1a1a;
        border: 2px solid #ff6600;
        border-radius: 0 0 10px 10px;
        padding: 20px;
        box-shadow: 0 5px 15px rgba(255, 102, 0, 0.3);
        width: 300px;
        height: 220px;
        transition: all 0.5s cubic-bezier(0.23, 1, 0.32, 1);
    `;
    const content = document.createElement('div');
    content.style.cssText = `
        height: 100%;
        display: flex;
        flex-direction: column;
        justify-content: space-between;
        align-items: center;
        color: #ff6600;
    `;
    content.innerHTML = `
        <h3 style="margin: 0; color: #ff6600; text-align: center; font-size: 18px; letter-spacing: 2px;">反调试禁用器</h3>
        <div style="width: 100%; height: 2px; background: linear-gradient(to right, #1a1a1a, #ff6600, #1a1a1a);"></div>
        <p style="text-align: center; margin: 10px 0; font-size: 14px; font-weight: bold; color: #cccccc;">禁用小雅反调试措施</p>
        <button id="disableDebuggerBtn" style="
            background-color: #1a1a1a;
            border: 2px solid #ff6600;
            color: #ff6600;
            padding: 10px 20px;
            text-align: center;
            text-decoration: none;
            display: inline-block;
            font-size: 14px;
            margin: 4px 2px;
            cursor: pointer;
            transition: all 0.3s ease;
            outline: none;
            letter-spacing: 1px;
        ">⚡点击禁用⚡</button>
    `;
    container.appendChild(content);
    document.body.appendChild(container);
    if (!localStorage.getItem('debuggerDisablerShownWarning')) {
        showNotification("警告⚠️：此功能可能会影响网站的正常运行，请谨慎使用！", 'warning');
        localStorage.setItem('debuggerDisablerShownWarning', 'true');
    }
    const disableDebuggerBtn = document.getElementById('disableDebuggerBtn');
    disableDebuggerBtn.addEventListener('mouseover', () => {
        disableDebuggerBtn.style.backgroundColor = '#ff6600';
        disableDebuggerBtn.style.color = '#1a1a1a';
    });
    disableDebuggerBtn.addEventListener('mouseout', () => {
        disableDebuggerBtn.style.backgroundColor = '#1a1a1a';
        disableDebuggerBtn.style.color = '#ff6600';
    });
    disableDebuggerBtn.addEventListener('click', function () {
        (function () {
            'use strict';
            Function.prototype.constructor = function () {
                return function () { };
            };
        })();
        this.textContent = '反调试已禁用';
        this.style.backgroundColor = '#1a1a1a';
        this.style.color = '#00ff00';
        this.style.borderColor = '#00ff00';
        this.disabled = true;
        this.style.cursor = 'default';
        container.style.animation = 'glitch 0.5s';
    });
    const style = document.createElement('style');
    style.textContent = `
        @keyframes glitch {
            0% { transform: translateX(-50%) translate(2px, 2px); }
            25% { transform: translateX(-50%) translate(-2px, -2px); }
            50% { transform: translateX(-50%) translate(2px, -2px); }
            75% { transform: translateX(-50%) translate(-2px, 2px); }
            100% { transform: translateX(-50%) translate(0, 0); }
        }
    `;
    document.head.appendChild(style);
}
let teacherInfoRequestTimeout;
async function getTeacherInfo(groupId) {
    if (teacherInfoRequestTimeout) {
        clearTimeout(teacherInfoRequestTimeout);
    }
    return new Promise((resolve) => {
        teacherInfoRequestTimeout = setTimeout(async () => {
            const visitData = await getCourseVisitData(groupId);
            if (!visitData) {
                resolve(null);
                return;
            }
            try {
                const teachers = visitData.teachers || [];
                resolve(teachers.map((teacher) => ({
                    nickname: teacher.nickname,
                    studentNumber: teacher.studentNumber,
                })));
            } catch (error) {
                console.error("处理教师信息时出错：", error);
                resolve(null);
            }
        }, 500);
    });
}
function createUserSearchContainer() {
    const container = document.createElement('div');
    container.id = "userSearchContainer";
    container.style.cssText = `
        position: fixed;
        top: 45vh;
        left: -400px;
        z-index: 9999;
        background-color: #FFF3E0;
        border: 1px solid #FFD180;
        border-radius: 0 8px 8px 0;
        padding: 20px;
        box-shadow: 0 4px 8px 0 rgba(0, 0, 0, 0.2);
        width: 400px;
        height: 150px;
        transition: all 0.3s ease;
        font-weight: bold;
    `;
    const scrollContent = document.createElement('div');
    scrollContent.style.cssText = `
        height: 100%;
        overflow-y: auto;
    `;
    scrollContent.innerHTML = `
        <input type="text" id="userSearchInput" placeholder="输入电话/一卡通号" class="search-teacher-input" style="
            font-weight: normal;
            width: 70%;
            padding: 10px 15px;
            margin-right: 10px;
            border: 2px solid #FFD180;
            border-radius: 20px;
            font-size: 16px;
            color: #333;
            outline: none;
            transition: all 0.3s ease;
        ">
        <button id="userSearchButton" class="search-teacher-button" style="
            font-weight: bold;
            padding: 10px 20px;
            cursor: pointer;
            background-color: #FFD180;
            color: #333;
            border: none;
            border-radius: 20px;
            font-size: 16px;
            transition: all 0.3s ease;
        ">搜索</button>
        <div id="userSearchResults" class="search-teacher-results" style="
            margin-top: 15px;
            font-weight: normal;
        ">
            <p class="search-teacher-hint">请输入电话或一卡通号进行搜索</p>
        </div>
    `;
    container.appendChild(scrollContent);
    document.body.appendChild(container);
    setTimeout(() => {
        const input = document.getElementById("userSearchInput");
        if (input) {
            input.addEventListener('focus', () => {
                input.style.borderColor = '#FFA000';
                input.style.boxShadow = '0 0 5px rgba(255, 160, 0, 0.5)';
            });
            input.addEventListener('blur', () => {
                input.style.borderColor = '#FFD180';
                input.style.boxShadow = 'none';
            });
            input.addEventListener('keypress', async (e) => {
                if (e.key === 'Enter') {
                    e.preventDefault();
                    await performSearch();
                }
            });
        }
        const button = document.getElementById("userSearchButton");
        if (button) {
            button.addEventListener('mouseover', () => {
                button.style.backgroundColor = '#FFA000';
            });
            button.addEventListener('mouseout', () => {
                button.style.backgroundColor = '#FFD180';
            });
            button.addEventListener('click', performSearch);
        }
    }, 0);
    const search_style = document.createElement('style');
    search_style.textContent = `
        #userSearchInput::placeholder {
            color: #999;
            opacity: 1;
            transition: opacity 0.3s ease;
        }
        #userSearchInput:focus::placeholder {
            opacity: 0.5;
        }
    `;
    document.head.appendChild(search_style);
}
async function performSearch() {
    const input = document.getElementById("userSearchInput");
    const resultsDiv = document.getElementById("userSearchResults");
    if (input && resultsDiv) {
        const username = input.value.trim();
        if (username.length > 0) {
            const userInfo = await searchUser(username);
            displayUserInfo(userInfo, resultsDiv);
        } else {
            resultsDiv.innerHTML = '<p class="search-teacher-hint">请输入用户名或学号进行搜索</p>';
        }
    }
}
function showUserSearchWarning() {
    const overlay = document.createElement('div');
    overlay.style.cssText = `
        position: fixed;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        background-color: rgba(0, 0, 0, 0.5);
        z-index: 10001;
        opacity: 0;
        transition: opacity 0.3s ease;
    `;
    document.body.appendChild(overlay);
    const warningDiv = document.createElement('div');
    warningDiv.style.cssText = `
        position: fixed;
        top: 50%;
        left: 50%;
        transform: translate(-50%, -50%);
        background-color: #FFF3E0;
        border: none;
        border-radius: 12px;
        padding: 40px;
        box-shadow: 0 10px 25px rgba(0, 0, 0, 0.2);
        z-index: 10002;
        max-width: 600px;
        width: 90%;
        text-align: center;
        opacity: 0;
        transition: opacity 0.3s ease;
    `;
    warningDiv.innerHTML = `
        <h3 style="
            color: #E65100;
            margin-top: 0;
            font-size: 28px;
            margin-bottom: 25px;
            font-weight: bold;
        ">⚠️ 警告</h3>
        <p style="
            color: #555;
            font-size: 18px;
            line-height: 1.6;
            margin-bottom: 30px;
        ">请注意：用户搜索功能仅供学习和研究使用。不当用途可能违反相关法律法规和学校政策。请遵守相关规定，尊重他人隐私。</p>
        <button id="warningCloseBtn" style="
            background-color: #FF9800;
            border: none;
            color: white;
            padding: 14px 28px;
            text-align: center;
            text-decoration: none;
            display: inline-block;
            font-size: 18px;
            margin: 4px 2px;
            cursor: pointer;
            border-radius: 50px;
            transition: background-color 0.3s ease;
            outline: none;
        ">我已了解</button>
    `;
    document.body.appendChild(warningDiv);
    const closeBtn = document.getElementById('warningCloseBtn');
    closeBtn.onmouseover = () => {
        closeBtn.style.backgroundColor = '#F57C00';
    };
    closeBtn.onmouseout = () => {
        closeBtn.style.backgroundColor = '#FF9800';
    };
    closeBtn.onclick = () => {
        fadeOutAndRemove(overlay);
        fadeOutAndRemove(warningDiv);
    };
    setTimeout(() => {
        overlay.style.opacity = '1';
        warningDiv.style.opacity = '1';
    }, 10);
}
function fadeOutAndRemove(element) {
    element.style.opacity = '0';
    element.addEventListener('transitionend', function handler() {
        element.removeEventListener('transitionend', handler);
        element.parentNode.removeChild(element);
    });
}
async function searchUser(username) {
    const token = getCookie();
    const apiUrl = `https://${hostname}/api/jx-iresource/auth/user/info?username=${username}`;
    try {
        const response = await fetch(apiUrl, {
            method: 'GET',
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });
        if (response.ok) {
            const data = await response.json();
            return data.data;
        } else {
            throw new Error(`API 请求失败：${response.status} ${response.statusText}`);
        }
    } catch (error) {
        console.error("搜索用户时出错：", error);
        return null;
    }
}
function displayUserInfo(userInfo, resultsDiv) {
    if (userInfo && userInfo.length > 0) {
        const user = userInfo[0];
        resultsDiv.innerHTML = `
            <div class="user-info">
                <p><strong>用户名:</strong> ${escapeHtml(user.loginName || "未知")}</p>
                <p><strong>昵称:</strong> ${escapeHtml(user.nickname || "未知")}</p>
                <p><strong>姓名:</strong> ${escapeHtml(user.realname || "未知")}</p>
                <p><strong>性别:</strong> ${escapeHtml(user.sex || "未知")}</p>
                <p><strong>邮箱:</strong> ${escapeHtml(user.email || "未知")}</p>
                <p><strong>电话:</strong> ${escapeHtml(user.phone || "未知")}</p>
                <p><strong>学校:</strong> ${escapeHtml(user.schoolName || "未知")}</p>
                <p><strong>QQ:</strong> ${escapeHtml(user.qq || "未知")}</p>
            </div>
        `;
    } else {
        resultsDiv.innerHTML = '<p class="no-data">未找到该用户</p>';
    }
}
function initContainers() {
    createTeacherInfoContainer();
    createUserSearchContainer();
    createDebuggerDisablerContainer();
}
let konamiCode = ['ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight', 'b', 'a'];
let konamiIndex = 0;
document.addEventListener('keydown', (e) => {
    if (isEasterEggActivated) {
        return;
    }
    if (e.key === konamiCode[konamiIndex]) {
        konamiIndex++;
        if (konamiIndex === konamiCode.length) {
            activateEasterEgg();
            konamiIndex = 0;
        }
    } else {
        konamiIndex = 0;
    }
});
function activateEasterEgg() {
    if (isEasterEggActivated) {
        showNotification("彩蛋已激活！别再戳啦！", 'info');
        return;
    }
    console.log("彩蛋已激活！");
    initContainers();
    if (window.xyWorkspace) {
        window.xyWorkspace.open('tools');
    }
    let groupId = null;
    for (const resourceId in course_resources) {
        if (course_resources[resourceId].group_id) {
            groupId = course_resources[resourceId].group_id;
            break;
        }
    }
    if (groupId) {
        getTeacherInfo(groupId).then((teacherInfo) => {
            if (teacherInfo) {
                updateTeacherInfo(teacherInfo);
            } else {
                console.error("无法获取老师信息");
            }
        });
    } else {
        console.warn("无法找到包含 group_id 属性的资源，无法获取老师信息");
    }
    isEasterEggActivated = true;
}
const hpFolderNameCache = new Map();
const hpFolderNameMissCache = new Set();
function hpBig(value) {
    try {
        const b = BigInt(String(value));
        return b > 0n ? b : null;
    } catch (e) {
        return null;
    }
}
function hpSleep(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
}
async function hpApi(path, init) {
    const extra = init || {};
    const send = async (token) => {
        const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
        const timer = controller ? setTimeout(() => controller.abort(), 8000) : null;
        try {
            const response = await fetch(`https://${hostname}${path}`, {
                method: extra.method || 'GET',
                ...(extra.body ? { body: extra.body } : {}),
                headers: Object.assign({
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json; charset=utf-8'
                }, extra.headers || {}),
                ...(controller ? { signal: controller.signal } : {})
            });
            let json = null;
            try {
                json = await response.json();
            } catch (e) {
                json = null;
            }
            return { status: response.status, json };
        } finally {
            if (timer) clearTimeout(timer);
        }
    };
    const token = await hpAuthToken();
    const result = await send(token);
    if (result.status !== 401) return result;
    const retryToken = await hpAuthToken(true);
    return retryToken && retryToken !== token ? send(retryToken) : result;
}
async function hpFetchVisibleResources(groupId) {
    const paths = [
        `/api/jx-iresource/resource/queryCourseResources/v2?group_id=${groupId}`,
        `/api/jx-iresource/resource/queryCourseResources?group_id=${groupId}`
    ];
    for (const path of paths) {
        try {
            const { json } = await hpApi(path);
            if (json && json.success && Array.isArray(json.data)) {
                return json.data;
            }
        } catch (e) {
            console.warn('[隐藏资源] 列表接口失败:', path, e);
        }
    }
    let headers = {};
    try {
        const siteId = await hpFetchGroupSiteId(groupId);
        if (siteId) {
            const accessToken = await hpFetchRoleAccessToken(siteId, 4);
            if (accessToken) headers = { 'X-Course-Access': accessToken };
        }
    } catch (e) {
        headers = {};
    }
    if (!headers['X-Course-Access']) return null;
    for (const path of paths) {
        try {
            const { json } = await hpApi(path, { headers });
            if (json && json.success && Array.isArray(json.data)) {
                return json.data;
            }
        } catch (e) {
            console.warn('[隐藏资源] 列表接口重试失败:', path, e);
        }
    }
    return null;
}
async function hpQueryNode(nodeId) {
    try {
        const { json } = await hpApi(`/api/jx-iresource/ta_node/queryNodeAnyway?node_id=${nodeId}`);
        if (!json) return { ok: false, reason: 'empty' };
        if (json.success && json.data) return { ok: true, data: json.data };
        return { ok: false, code: json.code, message: json.message || '' };
    } catch (e) {
        return { ok: false, reason: 'network' };
    }
}
async function hpFetchGroupSiteId(groupId) {
    const { json } = await hpApi('/api/jx-iresource/statistics/group/visit', {
        method: 'POST',
        body: JSON.stringify({ group_id: groupId, role_type: 'normal' })
    });
    return json && json.success && json.data ? json.data.site_id : null;
}
async function hpFetchRoleAccessToken(siteId, roleType) {
    const { json } = await hpApi(
        `/api/jx-iresource/group/access/authorization?site_id=${siteId}&role_type=${roleType}`
    );
    return json && json.success && json.data ? json.data.access_group_token : null;
}
async function hpFetchPrivilegedResources(groupId, visibleCount) {
    const siteId = await hpFetchGroupSiteId(groupId);
    if (!siteId) return null;
    let best = null;
    for (const roleType of [1, 2, 3]) {
        const accessToken = await hpFetchRoleAccessToken(siteId, roleType);
        if (!accessToken) continue;
        let list = null;
        for (const path of [
            `/api/jx-iresource/resource/queryCourseResources/v2?group_id=${groupId}`,
            `/api/jx-iresource/resource/queryCourseResources?group_id=${groupId}`
        ]) {
            const { json } = await hpApi(path, { headers: { 'X-Course-Access': accessToken } });
            if (json && json.success && Array.isArray(json.data)) {
                list = json.data;
                break;
            }
        }
        if (!list) continue;
        if (!best || list.length > best.length) best = list;
        const target = typeof visibleCount === 'number' ? visibleCount : 0;
        const hasHidden = list.some(node => Number(node.public) === 1);
        if (hasHidden || list.length > target) break;
    }
    return best;
}
function hpNormalizeNode(node) {
    const resource = node.resource || {};
    return {
        id: String(node.id),
        name: String(node.name || resource.filename || resource.title || node.id),
        type: Number(node.type) || 0,
        public: Number(node.public),
        hidden: Number(node.public) === 1,
        del: Number(node.del),
        quote_id: node.quote_id || resource.id || null,
        video_id: resource.video_id || null,
        size: Number(resource.size) || 0,
        mimetype: resource.mimetype || node.mimetype || '',
        path: node.path || null,
        created_at: node.created_at || null,
        updated_at: node.updated_at || null,
        creator: node.creator || null,
        parent_id: node.parent_id && String(node.parent_id) !== '0' ? String(node.parent_id) : null
    };
}
async function hpResolveFolderNames(ids) {
    const missing = [...new Set((ids || []).map(String).filter(Boolean))]
        .filter(id => !hpFolderNameCache.has(id) && !hpFolderNameMissCache.has(id));
    const chunkSize = 6;
    const deadline = Date.now() + 6000;
    for (let i = 0; i < missing.length; i += chunkSize) {
        if (Date.now() > deadline) break;
        await Promise.all(missing.slice(i, i + chunkSize).map(async id => {
            if (hpFolderNameCache.has(id) || hpFolderNameMissCache.has(id)) return;
            const result = await Promise.race([
                hpQueryNode(id),
                hpSleep(4000).then(() => ({ ok: false, reason: 'timeout' }))
            ]);
            if (result.ok && result.data) {
                const node = hpNormalizeNode(result.data);
                if (node.type === 1 && node.name && !/^\d+$/.test(node.name)) {
                    hpFolderNameCache.set(id, node.name);
                    return;
                }
            }
            hpFolderNameMissCache.add(id);
        }));
    }
}
function hpBuildCandidates(visibleIds, options) {
    const numbers = [...new Set(visibleIds.map(String))]
        .map(hpBig)
        .filter(Boolean)
        .sort((a, b) => (a < b ? -1 : a > b ? 1 : 0));
    const picked = [];
    const seen = new Set(numbers.map(value => value.toString()));
    const limit = Math.max(0, Number(options.maxProbes) || 0);
    const push = (value) => {
        if (picked.length >= limit) return false;
        if (value <= 0n) return true;
        const key = value.toString();
        if (seen.has(key)) return true;
        seen.add(key);
        picked.push(key);
        return true;
    };
    if (!numbers.length || limit === 0) return picked;
    const gaps = [];
    for (let i = 1; i < numbers.length; i++) {
        const span = numbers[i] - numbers[i - 1] - 1n;
        if (span > 0n) gaps.push({ from: numbers[i - 1], to: numbers[i], span });
    }
    const dense = BigInt(Math.max(1, Number(options.dense) || 32));
    let progressed = true;
    for (let offset = 1n; progressed && picked.length < limit; offset++) {
        progressed = false;
        for (const gap of gaps) {
            if (offset > dense || offset > gap.span) continue;
            progressed = true;
            if (!push(gap.from + offset)) return picked;
            if (!push(gap.to - offset)) return picked;
        }
    }
    let step = dense * 2n;
    let growing = true;
    while (growing && picked.length < limit) {
        growing = false;
        for (const gap of gaps) {
            if (step >= gap.span) continue;
            const left = gap.from + step;
            const right = gap.to - step;
            if (left >= right) continue;
            growing = true;
            if (!push(left)) return picked;
            if (!push(right)) return picked;
        }
        step *= 2n;
    }
    const edgeSteps = Math.max(1, Number(options.edge) || 24);
    const first = numbers[0];
    const last = numbers[numbers.length - 1];
    let out = 1n;
    for (let i = 0; i < edgeSteps && picked.length < limit; i++) {
        if (first - out > 0n) push(first - out);
        push(last + out);
        out *= 2n;
    }
    return picked;
}
async function hpFetchDurationResources(groupId) {
    try {
        const { json } = await hpApi(`/api/jx-stat/ads/duration/resource/all?group_id=${groupId}`);
        if (!json || !json.success || !Array.isArray(json.data)) return [];
        return json.data
            .filter(entry => entry && entry.resource_id)
            .map(entry => ({
                id: String(entry.resource_id),
                name: String(entry.name || ''),
                parent_id: entry.parent_id ? String(entry.parent_id) : null,
                path: entry.path || null
            }));
    } catch (e) {
        return [];
    }
}
async function probeHiddenResources(groupId, options, hooks) {
    const opts = Object.assign({}, HP_PROBE_DEFAULTS, options || {});
    const onProgress = (hooks && hooks.onProgress) || function () { };
    const shouldStop = (hooks && hooks.shouldStop) || function () { return false; };
    const visible = Array.isArray(opts.visible) ? opts.visible : await hpFetchVisibleResources(groupId);
    if (!visible) throw new Error('无法获取课程资源列表，请确认当前在课程页面');
    const roleOnly = opts.roleOnly === true;
    const privileged = await hpFetchPrivilegedResources(groupId, visible.length).catch(() => null);
    if (privileged && privileged.length >= visible.length) {
        const folders = {};
        const items = privileged
            .filter(node => Number(node.public) === 1 && !HP_SKIP_TYPES.has(Number(node.type)))
            .map(node => hpNormalizeNode(node))
            .filter(item => item.quote_id)
            .sort((a, b) => {
                const x = hpBig(a.id);
                const y = hpBig(b.id);
                if (x === null || y === null) return 0;
                return x < y ? -1 : x > y ? 1 : 0;
            });
        privileged.forEach(node => {
            if (Number(node.type) !== 1) return;
            const folderName = String(node.name || '').trim();
            if (folderName && !/^\d+$/.test(folderName)) {
                hpFolderNameCache.set(String(node.id), folderName);
                folders[String(node.id)] = folderName;
            }
        });
        onProgress({ done: 1, total: 1, found: items.length, finished: true });
        return {
            items,
            probed: 1,
            total: 1,
            skippedTasks: 0,
            stopped: false,
            mode: 'role',
            folders
        };
    }
    if (roleOnly) {
        return {
            items: [],
            probed: 1,
            total: 1,
            skippedTasks: 0,
            stopped: false,
            truncated: false,
            supplemented: 0,
            anchors: visible.length,
            mode: 'role-miss',
            folders: {}
        };
    }
    const visibleIds = new Set(visible.map(item => String(item.id)));
    const supplements = await hpFetchDurationResources(groupId).catch(() => []);
    const extraIds = [...new Set(supplements.map(entry => entry.id))]
        .filter(id => id && !visibleIds.has(id));
    const found = new Map();
    const supplementQueue = extraIds.slice(0, 60);
    const supplementWorkers = Math.max(1, Math.min(6, Number(opts.concurrency) || 4));
    let supplementCursor = 0;
    const drainSupplements = async () => {
        while (supplementCursor < supplementQueue.length) {
            const id = supplementQueue[supplementCursor++];
            const extra = await hpQueryNode(id).catch(() => ({ ok: false }));
            if (!extra.ok || !extra.data) continue;
            const node = hpNormalizeNode(extra.data);
            if (!node.quote_id) continue;
            found.set(node.id, node);
        }
    };
    await Promise.all(Array.from({ length: supplementWorkers }, () => drainSupplements()));
    const supplemented = found.size;
    const anchorIds = new Set([...visibleIds, ...found.keys()]);
    const candidates = hpBuildCandidates([...anchorIds], opts);
    const maxProbes = Math.max(1, Number(opts.maxProbes) || 0);
    const truncated = candidates.length >= maxProbes;
    const folderNames = new Map();
    const deadline = Date.now() + Math.max(5000, Number(opts.timeBudgetMs) || 90000);
    let skippedTasks = 0;
    let cursor = 0;
    let done = 0;
    let stopped = false;
    const worker = async () => {
        while (cursor < candidates.length) {
            if (stopped || shouldStop() || Date.now() > deadline) {
                stopped = true;
                return;
            }
            const nodeId = candidates[cursor++];
            done++;
            const result = await hpQueryNode(nodeId);
            if (result.ok && result.data) {
                const node = result.data;
                const sameGroup = String(node.group_id) === String(groupId);
                if (sameGroup && Number(node.type) === 1) {
                    const folderName = String(node.name || '').trim();
                    if (folderName && !/^\d+$/.test(folderName)) {
                        hpFolderNameCache.set(String(node.id), folderName);
                        folderNames.set(String(node.id), folderName);
                    }
                }
                if (sameGroup && node.quote_id && !HP_SKIP_TYPES.has(Number(node.type))) {
                    found.set(String(node.id), hpNormalizeNode(node));
                }
            } else if (result.code === 3003446) {
                skippedTasks++;
            }
            if (done % 8 === 0 || done === candidates.length) {
                onProgress({ done, total: candidates.length, found: found.size, nodeId });
            }
            if (opts.delayMs) {
                await hpSleep(opts.delayMs * (0.8 + Math.random() * 0.4));
            }
        }
    };
    const workerCount = Math.max(1, Math.min(12, Number(opts.concurrency) || 6));
    await Promise.all(Array.from({ length: workerCount }, worker));
    const items = [...found.values()].sort((a, b) => {
        const x = hpBig(a.id);
        const y = hpBig(b.id);
        if (x === null || y === null) return 0;
        return x < y ? -1 : x > y ? 1 : 0;
    });
    onProgress({ done, total: candidates.length, found: items.length, finished: true });
    return {
        items,
        probed: done,
        total: candidates.length,
        skippedTasks,
        stopped,
        truncated,
        supplemented,
        anchors: anchorIds.size,
        mode: 'probe',
        folders: Object.fromEntries(folderNames)
    };
}
async function hpResolveDownloadUrl(item) {
    const quoteId = item.quote_id;
    if (!quoteId) throw new Error('该节点没有可用的资源 ID');
    const isVideo = isVideoNode(item);
    const direct = await hpTrySignedUrl(quoteId, isVideo);
    if (direct) return direct;
    return await window.getDownloadUrl(quoteId, { video: isVideo });
}
const HP_SKIP_TYPES = new Set([3, 7, 8, 11]);
const HP_PROBE_DEFAULTS = {
    dense: 32,
    edge: 24,
    maxProbes: 1200,
    concurrency: 4,
    delayMs: 60,
    timeBudgetMs: 90000
};
const HP_CACHE_KEY_PREFIX = 'xyHiddenProbeCache:v3:';
const HP_CACHE_TTL = 12 * 60 * 60 * 1000;
const HP_LEGACY_CACHE_PREFIXES = ['xyHiddenProbeCache:v1:', 'xyHiddenProbeCache:v2:'];
const hpProbing = new Set();
const hpScannedGroups = new Set();
function hpPurgeLegacyCache() {
    try {
        const doomed = [];
        for (let i = 0; i < localStorage.length; i++) {
            const key = localStorage.key(i);
            if (key && HP_LEGACY_CACHE_PREFIXES.some(prefix => key.startsWith(prefix))) {
                doomed.push(key);
            }
        }
        doomed.forEach(key => localStorage.removeItem(key));
    } catch (e) {
    }
}
hpPurgeLegacyCache();
function hpVisibleSignature(resources) {
    const ids = (resources || []).map(resource => String(resource.id)).sort();
    let hash = 2166136261;
    for (const id of ids) {
        for (let i = 0; i < id.length; i++) {
            hash ^= id.charCodeAt(i);
            hash = Math.imul(hash, 16777619);
        }
        hash ^= 44;
        hash = Math.imul(hash, 16777619);
    }
    return `${ids.length}:${(hash >>> 0).toString(36)}`;
}
function hpLoadPersistentCache(groupId, signature) {
    try {
        const raw = localStorage.getItem(HP_CACHE_KEY_PREFIX + groupId);
        if (!raw) return null;
        const data = JSON.parse(raw);
        if (!data || data.signature !== signature || !Array.isArray(data.items)) return null;
        if (Date.now() - Number(data.ts || 0) > HP_CACHE_TTL) return null;
        if (data.folders && typeof data.folders === 'object') {
            Object.entries(data.folders).forEach(([id, name]) => {
                if (id && name) hpFolderNameCache.set(String(id), String(name));
            });
        }
        return { items: data.items, folders: data.folders || {} };
    } catch (e) {
        return null;
    }
}
function hpSavePersistentCache(groupId, signature, items, folders) {
    try {
        localStorage.setItem(HP_CACHE_KEY_PREFIX + groupId, JSON.stringify({
            ts: Date.now(),
            signature,
            items: items || [],
            folders: folders || {}
        }));
    } catch (e) {
    }
}
function hpInstallDownloadFallback() {
    if (typeof window.getDownloadUrl !== 'function') return;
    const original = window.getDownloadUrl;
    if (original.__hpWrapped) return;
    const wrapped = async function (quoteId, options) {
        try {
            return await original(quoteId, options);
        } catch (error) {
            const wantVideo = !!(options && options.video);
            const signed = await hpTrySignedUrl(quoteId, wantVideo);
            if (signed) return signed;
            const other = await hpTrySignedUrl(quoteId, !wantVideo);
            if (other) return other;
            throw error;
        }
    };
    wrapped.__hpWrapped = true;
    window.getDownloadUrl = wrapped;
}
async function hpTrySignedUrl(quoteId, isVideo) {
    const token = await hpAuthToken();
    const attempt = async (path) => {
        try {
            const response = await fetch(`https://${hostname}${path}`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            const json = await response.json();
            if (json && json.success && json.data && json.data.download_url) {
                return json.data.download_url;
            }
        } catch (e) {
        }
        return null;
    };
    if (isVideo) {
        const vod = await attempt(`/api/jx-oresource/vod/video/${quoteId}`);
        if (vod) return vod;
    }
    const file = await attempt(`/api/jx-oresource/cloud/file_down/${quoteId}/v2`);
    if (file) return file;
    if (!isVideo) {
        return await attempt(`/api/jx-oresource/vod/video/${quoteId}`);
    }
    return null;
}
function hpFormatDate(value) {
    if (!value) return '';
    const date = new Date(value);
    if (isNaN(date.getTime())) return '';
    return date.toLocaleDateString();
}
const HP_EYE_ICON = xyIcon('eye');
const HP_DOWNLOAD_ICON = xyIcon('download');
function hpBuildListRow(item) {
    const name = item.name;
    const video = isVideoNode(item);
    const created = hpFormatDate(item.created_at);
    const updated = hpFormatDate(item.updated_at);
    const path = item.path || (item.parent_id && String(item.parent_id) !== '0'
        ? `${item.parent_id}/${item.id}`
        : String(item.id));
    const row = document.createElement('div');
    row.className = 'file-item';
    row.setAttribute('data-hidden', '1');
    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.className = 'custom-checkbox';
    checkbox.id = 'file-checkbox-' + item.id;
    checkbox.setAttribute('data-visible', 'true');
    checkbox.addEventListener('change', function () {
        updateTreeCheckbox(this);
        syncTreeWithDownloadList();
        updateSelectAllCheckbox();
        xyUpdateSelectionCounts();
    });
    const iconInfo = getFileIconInfo(name, video);
    const icon = document.createElement('span');
    icon.className = `file-icon ${iconInfo.colorClass}`;
    icon.innerHTML = iconInfo.html;
    const info = document.createElement('div');
    info.className = 'file-info';
    const fileName = document.createElement('div');
    fileName.className = 'file-name';
    fileName.textContent = name;
    fileName.title = name;
    const nameRow = document.createElement('div');
    nameRow.className = 'file-name-row';
    nameRow.appendChild(fileName);
    const hiddenBadge = document.createElement('span');
    hiddenBadge.className = 'file-hidden-badge';
    hiddenBadge.title = '由隐藏资源探测补全';
    hiddenBadge.innerHTML = `${xyIcon('eye-slash')}<span>隐藏</span>`;
    nameRow.appendChild(hiddenBadge);
    if (video) {
        const videoBadge = document.createElement('span');
        videoBadge.className = 'file-video-badge';
        videoBadge.title = '视频资源，通过点播接口获取地址';
        videoBadge.innerHTML = `${xyIcon('film')}<span>视频</span>`;
        nameRow.appendChild(videoBadge);
    }
    const dlStatus = xyGetDownloadStatus(currentResourcesGroupId || getGroupIdFromUrl(), item.id, item.updated_at);
    row.setAttribute('data-dl-status', dlStatus);
    xyRenderDownloadBadge(nameRow, dlStatus);
    const details = document.createElement('div');
    details.className = 'file-details';
    if (created && updated && created !== updated) {
        details.textContent = `创建: ${created}　更新: ${updated}`;
        details.title = '创建日期 / 更新日期';
    } else if (created || updated) {
        details.textContent = `创建/更新: ${created || updated}`;
        details.title = '创建和更新日期';
    }
    info.appendChild(nameRow);
    info.appendChild(details);
    const previewLink = document.createElement('a');
    previewLink.className = 'preview-link';
    previewLink.href = '#';
    previewLink.title = `预览 ${name}`;
    previewLink.setAttribute('data-created-at', item.created_at || '');
    previewLink.setAttribute('data-updated-at', item.updated_at || '');
    previewLink.setAttribute('data-origin-name', name);
    previewLink.setAttribute('data-resource-id', item.id);
    previewLink.setAttribute('data-path', path);
    previewLink.setAttribute('data-parent-id', item.parent_id || '');
    const previewIcon = document.createElement('span');
    previewIcon.className = 'preview-icon';
    previewIcon.innerHTML = HP_EYE_ICON;
    previewLink.appendChild(previewIcon);
    previewLink.addEventListener('click', async function (event) {
        event.preventDefault();
        const node = this.querySelector('.preview-icon');
        const backup = node.innerHTML;
        node.innerHTML = xyIcon('spinner', 'fa-spin');
        try {
            const url = await hpResolveDownloadUrl(item);
            if (!url) throw new Error('未能获取预览地址');
            previewFile(name, url, { video });
        } catch (error) {
            console.warn('[隐藏资源] 预览失败:', name, error);
            showNotification(`预览失败：${name}`, 'error');
        } finally {
            node.innerHTML = backup;
        }
    });
    const downloadLink = document.createElement('a');
    downloadLink.className = 'download-link';
    downloadLink.href = '#';
    downloadLink.target = '_blank';
    downloadLink.title = `下载 ${name}`;
    downloadLink.draggable = true;
    downloadLink.setAttribute('data-created-at', item.created_at || '');
    downloadLink.setAttribute('data-updated-at', item.updated_at || '');
    downloadLink.setAttribute('data-origin-name', name);
    downloadLink.setAttribute('data-resource-id', item.id);
    downloadLink.setAttribute('data-path', path);
    downloadLink.setAttribute('data-parent-id', item.parent_id || '');
    downloadLink.setAttribute('data-quote-id', item.quote_id || '');
    downloadLink.setAttribute('data-video', video ? '1' : '0');
    const downloadIcon = document.createElement('span');
    downloadIcon.className = 'download-icon';
    downloadIcon.innerHTML = HP_DOWNLOAD_ICON;
    downloadLink.appendChild(downloadIcon);
    downloadLink.addEventListener('click', async function (event) {
        event.preventDefault();
        const node = this.querySelector('.download-icon');
        const backup = node.innerHTML;
        node.innerHTML = xyIcon('spinner', 'fa-spin');
        try {
            totalDownloads++;
            updateTotalProgress();
            const url = await hpResolveDownloadUrl(item);
            if (!url) throw new Error('未能获取下载地址');
            if (isStreamUrl(url)) {
                handleStreamUrl(url, name);
                completedDownloads++;
                updateTotalProgress();
            } else {
                courseDownload(url, name).then(() => {
                    xyMarkResourceDownloaded(currentResourcesGroupId || getGroupIdFromUrl(), item.id, item.updated_at);
                }).catch(() => { });
            }
        } catch (error) {
            console.warn('[隐藏资源] 下载失败:', name, error);
            if (typeof hpFailedFileNotifier === 'function') {
                hpFailedFileNotifier(name);
            }
            completedDownloads++;
            updateTotalProgress();
        } finally {
            node.innerHTML = backup;
        }
    });
    row.appendChild(checkbox);
    row.appendChild(icon);
    row.appendChild(info);
    row.appendChild(previewLink);
    row.appendChild(downloadLink);
    return row;
}
function hpApplyItems(gid, items) {
    const list = document.getElementById('download_list');
    if (!list || !items || !items.length) return 0;
    const existing = new Set(
        [...list.querySelectorAll('.file-item')]
            .map(row => {
                const link = row.querySelector('a.download-link');
                return link ? link.getAttribute('data-resource-id') : null;
            })
            .filter(Boolean)
    );
    let added = 0;
    const fragment = document.createDocumentFragment();
    for (const item of items) {
        if (existing.has(item.id)) continue;
        if (HP_SKIP_TYPES.has(item.type)) continue;
        const row = hpBuildListRow(item);
        if (!row) continue;
        xyIndexDownloadListRow(item.id, row);
        fragment.appendChild(row);
        existing.add(item.id);
        added++;
    }
    if (added > 0) list.appendChild(fragment);
    if (added > 0) {
        try {
            applyFilters();
            updateSelectAllCheckbox();
            syncTreeWithDownloadList();
        } catch (e) {
            console.warn('[隐藏资源] 刷新列表状态失败:', e);
        }
    }
    return added;
}
async function hpInjectHiddenItems(groupId, options) {
    const gid = groupId || getGroupIdFromUrl();
    if (!gid) return { added: 0 };
    hpInstallDownloadFallback();
    const opts = options || {};
    const signature = opts.signature || (Array.isArray(opts.visible) ? hpVisibleSignature(opts.visible) : '');
    const result = await probeHiddenResources(gid, opts, {
        shouldStop: () => getGroupIdFromUrl() !== gid,
        onProgress: typeof opts.onProgress === 'function' ? opts.onProgress : undefined
    });
    if (getGroupIdFromUrl() !== gid) {
        console.log(`[隐藏资源] 课程 ${gid} 已切换，放弃本次结果`);
        return {
            added: 0,
            found: result.items.length,
            probed: result.probed,
            stopped: true,
            groupChanged: true
        };
    }
    if (!result.stopped && !result.truncated && signature) {
        hpSavePersistentCache(gid, signature, result.items, result.folders);
    }
    const added = hpApplyItems(gid, result.items);
    hpHideProbingHint();
    if (added === 0 && getGroupIdFromUrl() === gid) {
        const list = document.getElementById('download_list');
        if (list && !list.querySelector('.file-item')) {
            try { applyFilters(); } catch (e) { }
        }
    }
    const includedVideo = result.items.filter(item => isVideoFile(item.mimetype, item.name)).length;
    console.log(
        `[隐藏资源] 课程 ${gid}（${result.mode === 'role' ? '直读' : `枚举 ${result.probed} 个候选`}）：` +
        `命中 ${result.items.length} 项，补全 ${added} 项` +
        (result.supplemented ? `，统计补充 ${result.supplemented} 项` : '') +
        (result.mode === 'probe' && result.anchors === 0 ? '，无可用锚点' : '') +
        (result.truncated ? '，探测预算已用尽' : '') +
        (includedVideo ? `，含视频 ${includedVideo} 项` : '')
    );
    return {
        added,
        found: result.items.length,
        includedVideo,
        probed: result.probed,
        mode: result.mode,
        stopped: result.stopped
    };
}
function hpSetHiddenProbeButtonState(state, label) {
    const button = document.getElementById('hiddenProbeButton');
    if (!button) return;
    if (state === 'running') {
        button.disabled = true;
        button.dataset.running = '1';
        delete button.dataset.scanned;
        button.setAttribute('aria-busy', 'true');
        button.title = '正在扫描隐藏资源，请稍候';
        button.innerHTML = `${xyIcon('spinner', 'fa-spin')}<span>${label || '探测中…'}</span>`;
        return;
    }
    button.disabled = false;
    delete button.dataset.running;
    button.removeAttribute('aria-busy');
    const gid = getGroupIdFromUrl();
    if (gid && hpScannedGroups.has(gid)) {
        button.dataset.scanned = '1';
        button.title = '重新扫描当前课程的隐藏资源（会再次请求接口）';
        button.innerHTML = `${xyIcon('rotate-right')}<span>重新探测</span>`;
    } else {
        delete button.dataset.scanned;
        button.title = '扫描当前课程中未显示的隐藏资源';
        button.innerHTML = `${xyIcon('magnifying-glass')}<span>探测隐藏</span>`;
    }
}
function createOrUpdateHiddenProbeButton(parent) {
    const gid = getGroupIdFromUrl();
    const hasCourse = !!gid && currentResourcesGroupId === gid && Array.isArray(course_resources);
    let button = document.getElementById('hiddenProbeButton');
    if (!hasCourse) {
        if (button) button.remove();
        return;
    }
    if (!button) {
        if (!parent) return;
        button = document.createElement('button');
        button.type = 'button';
        button.id = 'hiddenProbeButton';
        button.addEventListener('click', hpRunManualProbe);
        parent.appendChild(button);
    }
    hpSetHiddenProbeButtonState(hpProbing.has(gid) ? 'running' : 'idle');
}
async function hpRunManualProbe() {
    const gid = getGroupIdFromUrl();
    if (!gid) {
        showNotification('请先进入课程页面', 'warning');
        return;
    }
    if (hpProbing.has(gid)) return;
    if (currentResourcesGroupId !== gid || !Array.isArray(course_resources)) {
        showNotification('课件列表还未加载完成，请稍后再试', 'warning');
        return;
    }
    const visible = course_resources;
    const signature = hpVisibleSignature(visible);
    hpProbing.add(gid);
    hpSetHiddenProbeButtonState('running');
    try {
        if (!hpScannedGroups.has(gid)) {
            const cached = hpLoadPersistentCache(gid, signature);
            if (cached) {
                if (getGroupIdFromUrl() !== gid) return;
                const items = Array.isArray(cached.items) ? cached.items : [];
                const added = hpApplyItems(gid, items);
                hpScannedGroups.add(gid);
                if (items.length > 0) {
                    showNotification(`已使用本地缓存：加入 ${added} 项隐藏资源`, 'info');
                } else {
                    showNotification('缓存中未发现隐藏资源，可再次点击重新探测', 'info');
                }
                return;
            }
        }
        const result = await hpInjectHiddenItems(gid, {
            visible,
            signature,
            onProgress: progress => {
                if (getGroupIdFromUrl() !== gid) return;
                const total = Math.max(1, Number(progress.total) || 0);
                const percent = Math.min(100, Math.round((Number(progress.done) || 0) / total * 100));
                hpSetHiddenProbeButtonState('running', `探测中 ${percent}%`);
                const button = document.getElementById('hiddenProbeButton');
                if (button) {
                    button.title = `已探测 ${progress.done}/${progress.total}，发现 ${progress.found} 项`;
                }
            }
        });
        if (getGroupIdFromUrl() !== gid) return;
        if (result.probed > 0 || result.found > 0) {
            hpScannedGroups.add(gid);
        }
        if (result.stopped) {
            showNotification(`探测中断，已加入 ${result.added} 项`, 'warning');
        } else if (result.found === 0) {
            showNotification('探测完成：未发现隐藏资源', 'info');
        } else if (result.added > 0) {
            showNotification(`探测完成：发现 ${result.found} 项隐藏资源，加入 ${result.added} 项`, 'info');
        } else {
            showNotification(`探测完成：发现 ${result.found} 项隐藏资源，均已存在或已跳过`, 'info');
        }
    } catch (error) {
        console.warn('[隐藏资源] 手动探测失败:', error);
        if (getGroupIdFromUrl() === gid) {
            showNotification(`隐藏资源探测失败：${error && error.message ? error.message : '请稍后重试'}`, 'error');
        }
    } finally {
        hpProbing.delete(gid);
        const list = document.getElementById('download_list');
        if (list) createOrUpdateHiddenProbeButton(list);
    }
}
const hpAutoProbed = new Set();
function hpShowProbingHint() {
    const list = document.getElementById('download_list');
    if (!list) return;
    if (list.querySelector('.file-item')) return;
    if (list.querySelector('.hp-probing-hint')) return;
    const hint = document.createElement('p');
    hint.className = 'hp-probing-hint';
    hint.style.cssText = 'color:#FFA500;text-align:center;font-weight:bold;padding:10px 0;';
    hint.textContent = '学生端暂无可见资源，正在尝试探测隐藏资源…';
    list.appendChild(hint);
}
function hpHideProbingHint() {
    const hint = document.querySelector('#download_list .hp-probing-hint');
    if (hint) hint.remove();
}
function hpScheduleAutoProbe(gid) {
    if (!gid) return;
    if (hpProbing.has(gid)) return;
    setTimeout(async () => {
        if (getGroupIdFromUrl() !== gid) return;
        if (hpProbing.has(gid)) return;
        const visible = Array.isArray(course_resources) ? course_resources : [];
        const isEmptyCourse = hpCountRenderable(visible) === 0;
        const signature = hpVisibleSignature(visible);
        const cached = hpLoadPersistentCache(gid, signature);
        if (cached && Array.isArray(cached.items) && cached.items.length) {
            const added = hpApplyItems(gid, cached.items);
            if (added > 0) {
                hpScannedGroups.add(gid);
                console.log(`[隐藏资源] 课程 ${gid}：从缓存补全 ${added} 项`);
            }
            return;
        }
        if (hpAutoProbed.has(gid)) return;
        hpAutoProbed.add(gid);
        hpProbing.add(gid);
        if (isEmptyCourse) hpShowProbingHint();
        try {
            const result = await hpInjectHiddenItems(gid, {
                visible,
                signature,
                roleOnly: !isEmptyCourse
            });
            if (getGroupIdFromUrl() !== gid) return;
            if (result.added > 0) {
                hpScannedGroups.add(gid);
                console.log(`[隐藏资源] 课程 ${gid}：静默补全 ${result.added} 项`);
            }
        } catch (error) {
            console.warn('[隐藏资源] 自动补全失败:', error);
        } finally {
            hpProbing.delete(gid);
            hpHideProbingHint();
            const list = document.getElementById('download_list');
            if (list) {
                createOrUpdateHiddenProbeButton(list);
                if (!list.querySelector('.file-item')) {
                    try { applyFilters(); } catch (e) { }
                }
            }
        }
    }, 1200);
}
const XY_HOST_IDS = {
    course: 'xy-course-host',
    filesQuick: 'xy-files-quick-host',
    filesToolbar: 'xy-files-toolbar',
    filesList: 'xy-files-list-host',
    tree: 'xy-tree-host',
    export: 'xy-export-host',
    progress: 'xy-progress-host',
    download: 'xy-download-host',
    teacher: 'xy-teacher-host',
    user: 'xy-user-host',
    debug: 'xy-debug-host',
    messages: 'xy-messages-host',
    tips: 'xy-tips-host',
    display: 'xy-display-host',
    filters: 'xy-filter-host',
    update: 'xy-update-host'
};
let xyBadgeTimer = null;
let xyFitTimer = null;
let xyFitFrame = null;
let xyResizeTimer = null;
let xyPaneObserver = null;
function xyEl(id) {
    return document.getElementById(id);
}
function xyHost(key) {
    return xyEl(XY_HOST_IDS[key]);
}
function xyInjectWorkspaceStyles() {
    if (xyEl('xy-workspace-styles')) return;
    const style = document.createElement('style');
    style.id = 'xy-workspace-styles';
    style.textContent = `
        #xy-app {
            --xy-orange: #f6a723;
            --xy-orange-dark: #e07800;
            --xy-ink: #4b3722;
            --xy-muted: #9b8a72;
            --xy-line: #f1e0c1;
            --xy-paper: #fffdf8;
            position: fixed;
            inset: 0;
            z-index: 9990;
            pointer-events: none;
            color: var(--xy-ink);
            font-family: 'Microsoft YaHei', 'Segoe UI', Tahoma, sans-serif;
        }
        #xy-app *,
        #xy-app *::before,
        #xy-app *::after {
            box-sizing: border-box;
        }
        #xy-app button,
        #xy-app input,
        #xy-app select,
        #xy-app textarea,
        #xy-app a {
            pointer-events: auto;
        }
        #xy-fab {
            position: absolute;
            right: 24px;
            bottom: 24px;
            width: 58px;
            height: 58px;
            padding: 0;
            border: none;
            border-radius: 50%;
            background: linear-gradient(135deg, #ffc247, #ff8a00);
            box-shadow: 0 10px 24px rgba(224, 120, 0, .35), 0 2px 6px rgba(0, 0, 0, .12);
            cursor: pointer;
            display: flex;
            align-items: center;
            justify-content: center;
            transition: transform .2s ease, box-shadow .2s ease, opacity .2s ease;
            pointer-events: auto;
        }
        #xy-fab:hover {
            transform: translateY(-2px);
            box-shadow: 0 14px 30px rgba(224, 120, 0, .42), 0 2px 6px rgba(0, 0, 0, .12);
        }
        #xy-fab .xy-fab-glyph {
            font-size: 26px;
            line-height: 1;
            filter: drop-shadow(0 1px 1px rgba(0, 0, 0, .15));
        }
        #xy-fab .xy-icon {
            color: #fff;
        }
        #xy-fab .xy-fab-badge {
            position: absolute;
            top: -4px;
            right: -4px;
            min-width: 20px;
            height: 20px;
            padding: 0 5px;
            border: 2px solid #ffb347;
            border-radius: 10px;
            background: #fff;
            color: #d97400;
            font-size: 11px;
            font-weight: 800;
            display: flex;
            align-items: center;
            justify-content: center;
        }
        #xy-fab .xy-fab-badge[hidden] {
            display: none;
        }
        #xy-app.xy-open #xy-fab {
            opacity: .8;
            transform: scale(.92);
        }
        #xy-drawer {
            position: absolute;
            right: 24px;
            bottom: 96px;
            width: min(680px, calc(100vw - 32px));
            height: min(820px, calc(100vh - 128px));
            display: flex;
            flex-direction: column;
            background: var(--xy-paper);
            border: 1px solid #f1dfbf;
            border-radius: 20px;
            box-shadow: 0 24px 60px rgba(120, 78, 10, .22), 0 4px 16px rgba(0, 0, 0, .06);
            overflow: hidden;
            opacity: 0;
            transform: translateY(12px) scale(.98);
            transition: opacity .22s ease, transform .22s ease, visibility 0s linear .22s;
            visibility: hidden;
            pointer-events: none;
        }
        #xy-app.xy-open #xy-drawer {
            opacity: 1;
            transform: none;
            visibility: visible;
            transition: opacity .22s ease, transform .22s ease, visibility 0s;
            pointer-events: auto;
        }
        .xy-head {
            display: flex;
            align-items: center;
            gap: 12px;
            padding: 14px 16px;
            background: linear-gradient(120deg, #fff7e6, #ffe7bd);
            border-bottom: 1px solid #f6e1b8;
            flex-shrink: 0;
        }
        .xy-logo {
            width: 42px;
            height: 42px;
            border-radius: 14px;
            background: linear-gradient(135deg, #ffc247, #ff8a00);
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: 22px;
            box-shadow: 0 6px 14px rgba(255, 138, 0, .28);
            flex-shrink: 0;
        }
        .xy-logo .xy-icon {
            color: #c57a0a;
        }
        .xy-head-text {
            flex: 1;
            min-width: 0;
        }
        .xy-title {
            font-size: 17px;
            font-weight: 800;
            color: #7a4400;
            letter-spacing: .5px;
        }
        .xy-sub {
            margin-top: 2px;
            font-size: 12px;
            color: #a97a2c;
            white-space: nowrap;
            overflow: hidden;
            text-overflow: ellipsis;
            line-height: 1.4;
        }
        .xy-close {
            width: 32px;
            height: 32px;
            padding: 0;
            border: none;
            border-radius: 10px;
            background: rgba(255, 255, 255, .7);
            color: #a06a12;
            font-size: 20px;
            line-height: 1;
            cursor: pointer;
            flex-shrink: 0;
        }
        .xy-close:hover {
            background: #fff;
            color: var(--xy-orange-dark);
        }
        .xy-tabs {
            display: flex;
            gap: 6px;
            padding: 9px 14px;
            background: #fffaf0;
            border-bottom: 1px solid #f4e3c2;
            flex-shrink: 0;
        }
        .xy-tab {
            flex: 1;
            padding: 9px 8px;
            border: none;
            border-radius: 10px;
            background: transparent;
            color: #8a6a33;
            font-size: 13px;
            font-weight: 700;
            cursor: pointer;
            transition: background .18s ease, color .18s ease, box-shadow .18s ease;
        }
        .xy-tab:hover {
            background: #fff3d9;
        }
        .xy-tab.active {
            background: #fff;
            color: #c56a00;
            box-shadow: 0 2px 8px rgba(197, 106, 0, .14);
        }
        .xy-tab-badge {
            display: inline-flex;
            align-items: center;
            justify-content: center;
            min-width: 18px;
            height: 18px;
            padding: 0 4px;
            margin-left: 4px;
            border-radius: 9px;
            background: #ff8a00;
            color: #fff;
            font-size: 10px;
            font-weight: 800;
        }
        .xy-tab-badge[hidden] {
            display: none;
        }
        .xy-body {
            flex: 1;
            min-height: 0;
            overflow-y: auto;
            padding: 14px;
            background: var(--xy-paper);
        }
        .xy-body::-webkit-scrollbar {
            width: 8px;
        }
        .xy-body::-webkit-scrollbar-thumb {
            background: #efdcba;
            border-radius: 4px;
        }
        .xy-pane {
            display: flex;
            flex-direction: column;
            gap: 12px;
        }
        .xy-pane[hidden] {
            display: none !important;
        }
        .xy-card {
            background: #fff;
            border: 1px solid var(--xy-line);
            border-radius: 14px;
            padding: 14px;
            box-shadow: 0 2px 10px rgba(186, 140, 60, .06);
        }
        .xy-card-head {
            display: flex;
            align-items: center;
            justify-content: space-between;
            gap: 10px;
            margin-bottom: 10px;
        }
        .xy-card-head h3 {
            margin: 0;
            font-size: 14px;
            font-weight: 800;
            color: #a35f00;
            letter-spacing: .3px;
        }
        .xy-hint {
            font-size: 12px;
            color: var(--xy-muted);
            font-weight: 400;
        }
        .xy-btn {
            padding: 9px 16px;
            border: none;
            border-radius: 10px;
            background: #fff3d9;
            color: #a35f00;
            font-size: 13px;
            font-weight: 700;
            cursor: pointer;
            transition: background .18s ease, transform .18s ease;
        }
        .xy-btn:hover {
            background: #ffe6b8;
            transform: translateY(-1px);
        }
        .xy-btn-primary {
            background: linear-gradient(135deg, #ffbc3f, #f08a00);
            color: #fff;
            box-shadow: 0 4px 10px rgba(240, 138, 0, .28);
        }
        .xy-btn-primary:hover {
            background: linear-gradient(135deg, #ffc85c, #f59616);
        }
        .xy-check {
            display: inline-flex;
            align-items: center;
            gap: 7px;
            font-size: 12px;
            color: #8a6a33;
            font-weight: 600;
            cursor: pointer;
            user-select: none;
        }
        .xy-check input {
            accent-color: var(--xy-orange);
        }
        .xy-files-block {
            display: flex;
            flex-direction: column;
            gap: 12px;
        }
        .xy-toolbar {
            display: flex;
            flex-wrap: wrap;
            gap: 8px;
            align-items: center;
            margin-bottom: 10px;
        }
        .xy-toolbar:empty::before {
            content: '资源加载后即可使用批量下载与课程结构';
            font-size: 12px;
            color: var(--xy-muted);
        }
        #xy-files-list-host #download_list {
            position: static !important;
            right: auto !important;
            bottom: auto !important;
            width: 100% !important;
            max-height: none !important;
            overflow: visible !important;
            transform: none !important;
            opacity: 1 !important;
            background: transparent !important;
            border: none !important;
            box-shadow: none !important;
            padding: 0 !important;
            backdrop-filter: none !important;
            z-index: auto !important;
        }
        #xy-files-toolbar > div {
            display: flex;
            align-items: center;
            gap: 6px;
            padding: 0 4px !important;
            margin: 0 !important;
        }
        #xy-files-toolbar #selectAllCheckbox {
            margin-right: 4px;
        }
        #xy-files-list-host #download_list > div[style*="height: 300px"] {
            height: auto !important;
            padding: 10px 0 !important;
        }
        #xy-export-host > div {
            margin-top: 0 !important;
        }
        #xy-export-host #zipTextContainer {
            margin-top: 10px !important;
        }
        #xy-progress-host #downloadsWrapperContainer {
            position: relative !important;
            left: auto !important;
            bottom: auto !important;
            transform: none !important;
            width: 100% !important;
            display: block !important;
        }
        #xy-progress-host #progressIndicator {
            top: 12px !important;
            right: 12px !important;
            z-index: 2 !important;
        }
        #xy-progress-host #downloadsContainer {
            min-width: 0 !important;
            width: 100% !important;
            max-height: none !important;
            padding: 12px !important;
            border-radius: 12px !important;
            box-shadow: none !important;
        }
        #xy-teacher-host #teacherInfoContainer,
        #xy-user-host #userSearchContainer {
            position: static !important;
            left: auto !important;
            top: auto !important;
            width: 100% !important;
            height: auto !important;
            max-height: none !important;
            padding: 0 !important;
            border: none !important;
            border-radius: 0 !important;
            background: transparent !important;
            box-shadow: none !important;
        }
        #xy-teacher-host #teacherInfoContent,
        #xy-user-host #userSearchContainer > div {
            height: auto !important;
            max-height: none !important;
        }
        #xy-teacher-host #teacherInfoContent .title {
            display: none !important;
        }
        #xy-user-host #userSearchInput {
            width: 100% !important;
            margin: 0 0 8px !important;
        }
        #xy-user-host #userSearchButton {
            width: 100%;
        }
        #xy-debug-host #debuggerDisablerContainer {
            position: static !important;
            top: auto !important;
            left: auto !important;
            transform: none !important;
            width: 100% !important;
            height: auto !important;
            padding: 14px !important;
            border-radius: 12px !important;
        }
        #xy-debug-host #debuggerDisablerContainer > div {
            height: auto !important;
            gap: 10px;
        }
        #xy-tips-host #tipsDisplay {
            width: 100% !important;
            max-width: none !important;
            margin: 0 !important;
        }
        #xy-filter-host input[type="text"] {
            transform: none !important;
            font-style: normal !important;
        }
        #xy-course-host #showCourseNameText {
            display: block !important;
            margin: 0 !important;
            padding: 0 !important;
            border-radius: 0 !important;
            background: none !important;
            color: #a97a2c !important;
            -webkit-text-fill-color: #a97a2c !important;
            font-size: 12px !important;
            line-height: 1.4 !important;
            text-align: left !important;
            animation: none !important;
            box-shadow: none !important;
        }
        #xy-app [data-category] {
            width: 100% !important;
        }
        #xy-messages-host,
        #xy-download-host,
        #xy-display-host,
        #xy-filter-host,
        #xy-update-host {
            width: 100%;
        }
        #xy-app {
            --xy-orange: #e8890c;
            --xy-orange-dark: #c96f00;
            --xy-ink: #4b3722;
            --xy-muted: #8c7a62;
            --xy-line: #e9ddc9;
            --xy-paper: #fffdf8;
        }
        #xy-backdrop {
            position: absolute;
            inset: 0;
            z-index: 1;
            background: rgba(48, 36, 20, .16);
            opacity: 0;
            visibility: hidden;
            pointer-events: none;
            transition: opacity .2s ease, visibility 0s linear .2s;
        }
        #xy-app.xy-open #xy-backdrop {
            opacity: 1;
            visibility: visible;
            pointer-events: auto;
            transition: opacity .2s ease, visibility 0s;
        }
        #xy-fab {
            right: 22px;
            bottom: 22px;
            z-index: 3;
            width: 54px;
            height: 54px;
            background: linear-gradient(135deg, #f7b23b, #e8890c);
            box-shadow: 0 8px 22px rgba(180, 110, 10, .28), 0 2px 6px rgba(0, 0, 0, .12);
            touch-action: none;
            user-select: none;
            -webkit-user-select: none;
            transition: left .24s cubic-bezier(.22, 1, .36, 1), top .24s cubic-bezier(.22, 1, .36, 1), transform .2s ease, box-shadow .2s ease, opacity .2s ease;
        }
        #xy-fab.xy-fab-dragging {
            transition: none !important;
            cursor: grabbing;
            transform: scale(1.06);
            box-shadow: 0 14px 32px rgba(180, 110, 10, .42), 0 4px 10px rgba(0, 0, 0, .16);
        }
        #xy-app.xy-open #xy-fab {
            opacity: 0;
            visibility: hidden;
            pointer-events: none;
            transform: scale(.85);
        }
        #xy-drawer {
            right: 22px;
            bottom: 22px;
            z-index: 2;
            width: min(720px, calc(100vw - 44px));
            height: min(860px, calc(100vh - 44px));
            border-color: #e9ddc9;
            border-radius: 18px;
            background: #fffdf8;
            box-shadow: 0 24px 64px rgba(90, 60, 20, .18), 0 4px 16px rgba(0, 0, 0, .05);
            transition: opacity .22s ease, transform .22s ease, visibility 0s linear .22s, height .3s cubic-bezier(.4, 0, .2, 1);
        }
        #xy-app.xy-open #xy-drawer {
            transition: opacity .22s ease, transform .22s ease, visibility 0s, height .3s cubic-bezier(.4, 0, .2, 1);
        }
        #xy-drawer.xy-no-transition {
            transition: none !important;
        }
        .xy-sheet-handle {
            display: none;
            align-items: center;
            justify-content: center;
            padding: 8px 0 2px;
            background: #fffaf1;
            flex-shrink: 0;
            touch-action: none;
            cursor: grab;
        }
        .xy-sheet-handle::before {
            content: '';
            width: 36px;
            height: 4px;
            border-radius: 999px;
            background: #dfd0b8;
        }
        .xy-head {
            padding: 16px 18px;
            gap: 12px;
            background: #fffaf1;
            border-bottom-color: #f1e5d2;
        }
        .xy-logo {
            width: 40px;
            height: 40px;
            border: 1px solid #f3e0bd;
            border-radius: 12px;
            background: #fff3dd;
            box-shadow: none;
            font-size: 22px;
        }
        .xy-title {
            font-size: 16px;
            letter-spacing: 0;
            color: #4b3722;
        }
        .xy-sub {
            margin-top: 2px;
            font-size: 11.5px;
            color: #8c7a62;
        }
        .xy-close {
            width: 30px;
            height: 30px;
            border-radius: 9px;
            background: #f5eee2;
            color: #7a6448;
            font-size: 18px;
        }
        .xy-close:hover {
            background: #ece1d1;
            color: #5b462e;
        }
        .xy-tabs {
            gap: 2px;
            margin: 12px 16px 0;
            padding: 4px;
            background: #f5eee2;
            border: 1px solid #eee2cc;
            border-radius: 11px;
        }
        .xy-tab {
            padding: 8px 10px;
            border-radius: 8px;
            font-size: 12.5px;
            font-weight: 600;
            color: #8a7a63;
        }
        .xy-tab:hover {
            background: #efe5d4;
        }
        .xy-tab.active {
            background: #fff;
            color: #b36a00;
            box-shadow: 0 1px 3px rgba(90, 60, 20, .08);
        }
        .xy-tab-badge {
            min-width: 16px;
            height: 16px;
            padding: 0 4px;
            font-size: 9px;
            background: #e8890c;
        }
        .xy-body {
            min-height: 0;
            padding: 14px 16px 18px;
            background: #faf6ee;
            scrollbar-gutter: stable;
        }
        .xy-pane {
            gap: 10px;
        }
        .xy-card {
            padding: 14px;
            border-color: #eadfcc;
            border-radius: 13px;
            box-shadow: 0 1px 2px rgba(90, 60, 20, .03);
        }
        .xy-card[hidden] {
            display: none !important;
        }
        .xy-card-head {
            margin-bottom: 10px;
        }
        .xy-card-head h3 {
            font-size: 13.5px;
            color: #5b462e;
        }
        .xy-hint {
            font-size: 11px;
            color: #9a8972;
        }
        .xy-btn {
            height: 34px;
            padding: 0 14px;
            border-radius: 9px;
            font-size: 12.5px;
            font-weight: 600;
        }
        .xy-btn-primary {
            background: #e8890c;
            box-shadow: none;
        }
        .xy-btn-primary:hover {
            background: #d97a00;
            transform: none;
        }
        #xy-files-quick-section {
            align-self: flex-start;
            display: inline-flex;
            width: fit-content;
            max-width: 100%;
            padding: 4px 10px !important;
        }
        #xy-files-quick-section .xy-card-head {
            display: none !important;
        }
        #xy-files-quick-host {
            width: auto;
            max-width: 100%;
            min-width: 0;
        }
        #xy-files-quick-host #downloadInterface {
            position: static !important;
            width: auto !important;
            max-width: 100% !important;
            height: auto !important;
            padding: 0 !important;
            border-radius: 0 !important;
            overflow: visible !important;
            background: transparent !important;
            box-shadow: none !important;
            cursor: default !important;
            animation: none !important;
            transform: none !important;
            z-index: auto !important;
        }
        #xy-files-quick-host #downloadInterface a {
            width: auto !important;
            max-width: 100% !important;
            display: inline-flex !important;
            margin: 0 !important;
            padding: 7px 6px !important;
            justify-content: flex-start !important;
            gap: 10px;
            border: none !important;
            border-radius: 9px !important;
            background: transparent !important;
            color: #4b3722 !important;
            font-size: 13px !important;
            font-weight: 600 !important;
            box-shadow: none !important;
            transition: background .15s ease !important;
        }
        #xy-files-quick-host #downloadInterface a:hover {
            background: transparent !important;
            transform: none !important;
            filter: none !important;
        }
        #xy-files-quick-host #downloadInterface a:hover span {
            text-decoration: underline;
            text-underline-offset: 2px;
        }
        #xy-files-quick-host #downloadInterface a .xy-quick-link-icon {
            flex-shrink: 0;
            width: 18px;
            height: 18px;
            padding: 6px;
            box-sizing: content-box;
            border-radius: 8px;
            background: #f8f0e2;
            color: #b36a00;
            font-size: 15px;
            transition: none;
        }
        #xy-files-quick-host #downloadInterface a:hover .xy-quick-link-icon {
            background: #f8f0e2;
        }
        #xy-files-quick-host #downloadInterface a[href]::after {
            content: '当前页';
            flex-shrink: 0;
            margin-left: auto;
            padding: 2px 8px;
            border-radius: 999px;
            background: #f5eee2;
            color: #9a8972;
            font-size: 10px;
            font-weight: 500;
        }
        #xy-files-quick-host #downloadInterface a:not([href]) {
            color: #9a8972 !important;
            border: none !important;
            background: transparent !important;
        }
        #xy-files-quick-host #downloadInterface a:not([href]) .xy-quick-link-icon {
            background: #f3ece0;
            color: #b9aa95;
        }
        #xy-files-quick-host #downloadInterface br {
            display: none !important;
        }
        #xy-app .custom-checkbox {
            border-radius: 5px !important;
        }
        #xy-app .custom-checkbox::before {
            border-radius: 2px !important;
        }
        #xy-app .custom-checkbox:checked {
            animation: none !important;
        }
        #xy-files-toolbar {
            align-items: center;
            gap: 8px;
            margin-bottom: 10px;
        }
        #xy-files-toolbar > div {
            padding: 0 !important;
            margin: 0 !important;
            gap: 6px;
            flex-wrap: nowrap;
        }
        #xy-files-toolbar .custom-checkbox {
            width: 19px !important;
            height: 19px !important;
            border-width: 2px !important;
            border-color: #e2c28e !important;
            margin: 0 2px 0 0 !important;
        }
        #xy-files-toolbar .custom-checkbox::before {
            width: 11px;
            height: 11px;
            background-color: #e8890c;
        }
        #xy-files-toolbar label {
            color: #6b5533 !important;
            font-size: 12.5px !important;
            font-weight: 600 !important;
            white-space: nowrap !important;
        }
        #xy-files-toolbar #bulkDownloadButton,
        #xy-files-toolbar #treeViewButton,
        #xy-files-toolbar #hiddenProbeButton {
            position: static !important;
            display: inline-flex !important;
            align-items: center !important;
            justify-content: center !important;
            gap: 6px !important;
            height: 34px !important;
            margin: 0 !important;
            padding: 0 14px !important;
            border-radius: 9px !important;
            font-size: 12.5px !important;
            font-weight: 600 !important;
            letter-spacing: 0 !important;
            text-transform: none !important;
            white-space: nowrap !important;
            box-shadow: none !important;
            animation: none !important;
            cursor: pointer !important;
            filter: none !important;
            transition: background-color .16s ease, border-color .16s ease, color .16s ease, box-shadow .16s ease, opacity .16s ease !important;
        }
        #xy-files-toolbar #hiddenProbeButton .xy-icon {
            font-size: 12px !important;
        }
        #xy-files-toolbar #bulkDownloadButton {
            margin-left: auto !important;
            background: #e8890c !important;
            background-image: none !important;
            background-size: auto !important;
            color: #fff !important;
        }
        #xy-files-toolbar #bulkDownloadButton:hover {
            background: #d97a00 !important;
            background-image: none !important;
            filter: none !important;
            transform: none !important;
        }
        #xy-files-toolbar #treeViewButton {
            background: #fff !important;
            color: #7a6448 !important;
            border: 1px solid #e6d7bd !important;
        }
        #xy-files-toolbar #treeViewButton:hover {
            background: #fbf5ea !important;
            border-color: #dcc9a8 !important;
            color: #5b462e !important;
            transform: none !important;
        }
        #xy-files-toolbar #hiddenProbeButton {
            background: #fff !important;
            color: #7a6448 !important;
            border: 1px solid #e6d7bd !important;
        }
        #xy-files-toolbar #hiddenProbeButton:hover {
            background: #fbf5ea !important;
            border-color: #dcc9a8 !important;
            color: #5b462e !important;
            transform: none !important;
        }
        #xy-files-toolbar #hiddenProbeButton[data-scanned="1"] {
            background: #fff7e8 !important;
            border-color: #efd7ae !important;
            color: #a86200 !important;
        }
        #xy-files-toolbar #hiddenProbeButton[data-scanned="1"]:hover {
            background: #fff1d9 !important;
            border-color: #e6c894 !important;
        }
        #xy-files-toolbar #hiddenProbeButton[data-running="1"] {
            background: #fbf5ea !important;
            border-color: #e6d7bd !important;
            color: #8a6a33 !important;
            cursor: progress !important;
        }
        #xy-files-toolbar #hiddenProbeButton:disabled {
            opacity: .78 !important;
            cursor: progress !important;
        }
        #xy-files-list-host #searchAndFilterContainer {
            display: grid !important;
            grid-template-columns: minmax(0, 1fr) 118px 118px;
            gap: 8px !important;
            align-items: center !important;
            margin: 0 0 10px !important;
            padding: 0 !important;
            border: none !important;
            border-radius: 0 !important;
            background: transparent !important;
            box-shadow: none !important;
        }
        #xy-files-list-host #searchAndFilterContainer > div {
            display: contents !important;
        }
        #xy-files-list-host #searchInput {
            width: 100% !important;
            height: 36px !important;
            margin: 0 !important;
            padding: 0 34px 0 12px !important;
            border: 1px solid #e9ddc9 !important;
            border-radius: 9px !important;
            background-color: #fbf8f2 !important;
            color: #5b462e !important;
            font-size: 12.5px !important;
            font-weight: 500 !important;
            box-shadow: none !important;
        }
        #xy-files-list-host #searchInput:focus {
            border-color: #e8b86b !important;
            background-color: #fff !important;
            box-shadow: 0 0 0 3px rgba(240, 138, 0, .08) !important;
        }
        #xy-files-list-host #searchInput::placeholder {
            color: #a8967e !important;
        }
        #xy-files-list-host #quickFilterSelect,
        #xy-files-list-host #sortSelect {
            margin: 0 !important;
            min-width: 0 !important;
        }
        #xy-files-list-host .select-selected {
            height: 36px !important;
            padding: 0 28px 0 10px !important;
            border: 1px solid #e9ddc9 !important;
            border-radius: 9px !important;
            background-color: #fbf8f2 !important;
            color: #6b5533 !important;
            font-size: 12px !important;
            font-weight: 600 !important;
            line-height: 34px !important;
            box-shadow: none !important;
        }
        #xy-files-list-host .select-selected::after {
            right: 12px;
            border-width: 5px;
            border-color: #a88a5c transparent transparent transparent;
        }
        #xy-files-list-host .select-selected.select-arrow-active {
            border-radius: 9px 9px 0 0 !important;
            border-bottom-color: transparent !important;
        }
        #xy-files-list-host .select-items {
            border: 1px solid #e3d1b3 !important;
            border-top: none !important;
            border-radius: 0 0 9px 9px !important;
            background: #fff !important;
            box-shadow: 0 8px 20px rgba(90, 60, 20, .12) !important;
        }
        #xy-files-list-host .select-items div {
            min-height: 32px !important;
            padding: 7px 10px !important;
            color: #6b5533 !important;
            font-size: 12px !important;
            font-weight: 500 !important;
        }
        #xy-files-list-host .select-items div:hover,
        #xy-files-list-host .select-items .same-as-selected {
            background: #fbf3e5 !important;
            color: #b36a00 !important;
        }
        #xy-files-list-host {
            padding-right: 2px;
        }
        #download_list {
            color: #5b462e !important;
        }
        #download_list .file-item {
            gap: 2px;
            padding: 8px 6px !important;
            border-bottom: 1px solid #f3ece0 !important;
            content-visibility: auto;
            contain-intrinsic-size: auto 56px;
        }
        #download_list .file-item::before {
            display: none !important;
        }
        #download_list .file-item:hover {
            background: #fdf8ef !important;
            border-radius: 9px !important;
            box-shadow: none !important;
        }
        #download_list .file-item .custom-checkbox {
            width: 19px !important;
            height: 19px !important;
            margin-right: 10px !important;
            border-color: #e2c28e !important;
        }
        #download_list .file-item .custom-checkbox::before {
            width: 11px;
            height: 11px;
            background-color: #e8890c;
        }
        #download_list .file-item .file-icon {
            width: 30px;
            height: 30px;
            margin-right: 10px;
            border-radius: 8px;
            background: #f8f0e2 !important;
            color: #a97a2c !important;
        }
        #download_list .file-item .file-icon .xy-icon {
            font-size: 18px;
        }
        #download_list .file-item .file-info {
            max-width: none !important;
        }
        #download_list .file-item .file-name {
            color: #4b3722 !important;
            font-size: 13px !important;
            font-weight: 600 !important;
            line-height: 1.35 !important;
        }
        #download_list .file-item .file-name-row {
            display: flex;
            align-items: center;
            gap: 6px;
            min-width: 0;
        }
        #download_list .file-item .file-name-row .file-name {
            flex: 0 1 auto;
            min-width: 0;
        }
        #download_list .file-item .file-hidden-badge {
            flex-shrink: 0;
            display: inline-flex;
            align-items: center;
            gap: 3px;
            padding: 1px 6px;
            border: 1px solid #f0d29a;
            border-radius: 999px;
            background: #fff3d9;
            color: #b36a00;
            font-size: 9.5px;
            font-weight: 700;
            line-height: 1.5;
        }
        #download_list .file-item .file-hidden-badge .xy-icon {
            font-size: 9px;
        }
        #download_list .file-item .file-video-badge {
            flex-shrink: 0;
            display: inline-flex;
            align-items: center;
            gap: 3px;
            padding: 1px 6px;
            border: 1px solid #d7c9e8;
            border-radius: 999px;
            background: #f3edfa;
            color: #6b4c9a;
            font-size: 9.5px;
            font-weight: 700;
            line-height: 1.5;
        }
        #download_list .file-item .file-video-badge .xy-icon {
            font-size: 9px;
        }
        #download_list .file-item .file-downloaded-badge {
            flex-shrink: 0;
            display: inline-flex;
            align-items: center;
            gap: 3px;
            padding: 1px 6px;
            border: 1px solid #c6e2cf;
            border-radius: 999px;
            background: #eef8f1;
            color: #2f7d4b;
            font-size: 9.5px;
            font-weight: 700;
            line-height: 1.5;
        }
        #download_list .file-item .file-downloaded-badge .xy-icon {
            font-size: 9px;
        }
        #download_list .file-item .file-updated-badge {
            flex-shrink: 0;
            display: inline-flex;
            align-items: center;
            gap: 3px;
            padding: 1px 6px;
            border: 1px solid #f2c3b5;
            border-radius: 999px;
            background: #fff3ef;
            color: #c44d2d;
            font-size: 9.5px;
            font-weight: 700;
            line-height: 1.5;
        }
        #download_list .file-item .file-updated-badge .xy-icon {
            font-size: 9px;
        }
        #xy-files-toolbar #selectUndownloadedButton {
            height: 26px;
            margin-left: 4px;
            padding: 0 8px;
            border: 1px solid #e6d7bd;
            border-radius: 7px;
            background: #fffaf0;
            color: #9a6612;
            font-size: 11px;
            font-weight: 600;
            white-space: nowrap;
            cursor: pointer;
            transition: background-color .16s ease, border-color .16s ease, color .16s ease;
        }
        #xy-files-toolbar #selectUndownloadedButton:hover {
            background: #fff1d6;
            border-color: #dfbe89;
            color: #7c4d00;
        }
        #retryAllFailedBtn {
            display: inline-flex;
            align-items: center;
            gap: 5px;
            height: 28px;
            padding: 0 10px;
            border: 1px solid #f0c2b8;
            border-radius: 7px;
            background: #fff;
            color: #c0523c;
            font-size: 11.5px;
            font-weight: 600;
            cursor: pointer;
            transition: background-color .16s ease, border-color .16s ease;
        }
        #retryAllFailedBtn:hover {
            background: #ffece8;
            border-color: #e6a89c;
        }
        #xy-export-host .xy-zip-folder-opt {
            display: inline-flex;
            margin-top: 9px;
            color: #7a6448;
            font-size: 12px;
        }
        #download_list .file-item .file-details {
            margin-top: 1px !important;
            color: #9a8972 !important;
            font-size: 11px !important;
            font-weight: 400 !important;
        }
        #download_list .file-item .download-link,
        #download_list .file-item .preview-link {
            width: 28px !important;
            height: 28px !important;
            margin-left: 6px !important;
            border-radius: 8px !important;
            background: #f7f0e3 !important;
            color: #8a6a33 !important;
        }
        #download_list .file-item:hover .download-link,
        #download_list .file-item:hover .preview-link {
            background: #ffe9c2 !important;
            color: #b36a00 !important;
            transform: none !important;
        }
        #download_list .file-item .download-link .xy-icon,
        #download_list .file-item .preview-link .xy-icon {
            font-size: 15px;
        }
        #failedToggleButton {
            margin-top: 8px !important;
            padding: 6px 10px !important;
            border: 1px solid #f0cfc6 !important;
            border-radius: 8px !important;
            background: #fff5f2 !important;
            color: #c0523c !important;
            font-size: 11px !important;
            font-weight: 600 !important;
            box-shadow: none !important;
        }
        #xy-export-host [data-category="export"] > div:first-child {
            display: flex !important;
            align-items: stretch !important;
            gap: 10px !important;
            margin-top: 0 !important;
            padding: 0 !important;
            background: transparent !important;
            border-radius: 0 !important;
        }
        #xy-export-host [data-category="export"] > div:first-child > div:first-child {
            flex: 1;
            min-width: 0;
            margin-right: 0 !important;
        }
        #xy-export-host .custom-dropdown {
            width: 100% !important;
        }
        #xy-export-host .selected-option {
            height: 36px !important;
            padding: 0 32px 0 12px !important;
            border: 1px solid #e9ddc9 !important;
            border-radius: 9px !important;
            background: #fbf8f2 !important;
            color: #5b462e !important;
            font-size: 12.5px !important;
            font-weight: 600 !important;
            line-height: 34px !important;
            letter-spacing: 0 !important;
            box-shadow: none !important;
        }
        #xy-export-host .dropdown-arrow {
            right: 14px !important;
            border-top-color: #a88a5c !important;
        }
        #xy-export-host .options-list {
            padding: 4px !important;
            border: 1px solid #e3d1b3 !important;
            border-radius: 9px !important;
            background: #fff !important;
            box-shadow: 0 8px 20px rgba(90, 60, 20, .12) !important;
        }
        #xy-export-host .options-list li {
            padding: 8px 10px !important;
            border-bottom: 1px solid #f5eee2 !important;
            border-radius: 6px !important;
            color: #5b462e !important;
            font-size: 12px !important;
            font-weight: 500 !important;
        }
        .options-list {
            box-sizing: border-box !important;
            padding: 4px !important;
            border: 1px solid #e3d1b3 !important;
            border-radius: 10px !important;
            background: #fff !important;
            box-shadow: 0 8px 20px rgba(90, 60, 20, .12) !important;
        }
        .options-list li {
            padding: 8px 10px !important;
            border: none !important;
            border-bottom: 1px solid #f5eee2 !important;
            border-radius: 6px !important;
            color: #5b462e !important;
            font-size: 12px !important;
            font-weight: 500 !important;
        }
        .options-list li:last-child {
            border-bottom: none !important;
        }
        .options-list li:hover {
            background: #fbf3e5 !important;
            color: #b36a00 !important;
        }
        #xy-export-host #exportButton {
            height: 36px !important;
            padding: 0 18px !important;
            border: none !important;
            border-radius: 9px !important;
            background: #e8890c !important;
            color: #fff !important;
            font-size: 12.5px !important;
            font-weight: 600 !important;
            box-shadow: none !important;
        }
        #xy-export-host #exportButton:hover {
            background: #d97a00 !important;
            transform: none !important;
        }
        #xy-export-host #zipTextContainer {
            display: flex;
            align-items: center;
            gap: 8px;
            min-height: 38px;
            margin-top: 10px !important;
            padding: 9px 12px !important;
            border: 1px dashed #e3d1b3 !important;
            border-radius: 9px !important;
            background: #fbf8f2 !important;
            color: #8c7a62 !important;
            font-size: 12px !important;
            font-weight: 500 !important;
            text-align: left !important;
            box-shadow: none !important;
        }
        #xy-export-host #zipTextContainer > div:first-child {
            display: none !important;
        }
        #xy-export-host #zipTextContainer p {
            margin: 0 !important;
        }
        #xy-progress-host #downloadsContainer {
            padding: 16px !important;
            border: 1px solid #eee2cc !important;
            border-radius: 12px !important;
            background: #fbf8f2 !important;
            box-shadow: none !important;
        }
        #xy-progress-host #downloadsContainer p {
            color: #b36a00 !important;
            font-size: 13px !important;
        }
        #xy-progress-host #totalProgressText {
            color: #5b462e;
            font-size: 12px !important;
        }
        #xy-progress-host #totalProgressBar {
            height: 7px !important;
            background: #eadfcc !important;
        }
        #xy-progress-host #totalProgressBar > div {
            background-color: #e8890c;
        }
        #xy-download-host [data-category="download"] > div {
            display: flex !important;
            gap: 10px !important;
            margin-top: 0 !important;
        }
        #xy-download-host #showHistoryButton,
        #xy-download-host #thirdPartyDownloadButton {
            flex: 1;
            height: 36px;
            padding: 0 12px !important;
            border-radius: 9px !important;
            font-size: 12.5px !important;
            font-weight: 600 !important;
            box-shadow: none !important;
        }
        #xy-download-host #showHistoryButton {
            border: 1px solid #e6d7bd !important;
            background: #fff !important;
            color: #8a6a33 !important;
        }
        #xy-download-host #thirdPartyDownloadButton {
            border: none !important;
            background: #e8890c !important;
            color: #fff !important;
        }
        #xy-tips-host #tipsDisplay {
            display: block !important;
            width: 100% !important;
            max-width: none !important;
            margin: 0 !important;
            padding: 10px 12px !important;
            border: 1px solid #eee2cc !important;
            border-radius: 10px !important;
            background: #fbf8f2 !important;
            background-image: none !important;
            color: #7a6448 !important;
            font-size: 12.5px !important;
            font-weight: 500 !important;
            line-height: 1.6 !important;
            text-align: left !important;
            box-shadow: none !important;
            opacity: 1 !important;
            transform: none !important;
            animation: none !important;
            transition: background .15s ease, border-color .15s ease !important;
        }
        #xy-tips-host #tipsDisplay:hover {
            background: #fff6e6 !important;
            border-color: #e7c98f !important;
            transform: none !important;
        }
        #xy-tips-host #tipsDisplay .tips-icon {
            margin-right: 7px;
            font-size: 13px;
            color: #c58a20;
        }
        #allTipsContainer {
            box-sizing: border-box !important;
            width: min(560px, calc(100vw - 40px)) !important;
            max-width: 560px !important;
            max-height: 80vh !important;
            padding: 0 20px 20px !important;
            border: 1px solid #e9ddc9 !important;
            border-radius: 16px !important;
            background: #fffdf8 !important;
            color: #4b3722 !important;
            box-shadow: 0 24px 60px rgba(90, 60, 20, .2) !important;
        }
        #allTipsContainer::-webkit-scrollbar {
            width: 6px !important;
        }
        #allTipsContainer::-webkit-scrollbar-track {
            background: transparent !important;
        }
        #allTipsContainer::-webkit-scrollbar-thumb {
            background: #d9c9b0 !important;
            border-radius: 3px !important;
        }
        #allTipsContainer h2 {
            position: sticky;
            top: 0;
            z-index: 2;
            display: flex;
            align-items: center;
            justify-content: space-between;
            gap: 12px;
            margin: 0 0 12px !important;
            padding: 20px 0 12px !important;
            border-bottom: 1px solid #f1e8d8;
            background: #fffdf8 !important;
            color: #5b462e !important;
            font-size: 16px !important;
            font-weight: 700 !important;
            letter-spacing: 0 !important;
            text-align: left !important;
        }
        #allTipsContainer .tip-item {
            display: flex !important;
            gap: 10px !important;
            padding: 8px 0 !important;
            border: none !important;
            border-bottom: 1px solid #f1e8d8 !important;
            border-radius: 0 !important;
            background: transparent !important;
            box-shadow: none !important;
        }
        #allTipsContainer .tip-number {
            flex-shrink: 0;
            width: 20px;
            height: 20px;
            display: inline-flex !important;
            align-items: center;
            justify-content: center;
            border-radius: 50%;
            background: #f5eee2 !important;
            color: #a35f00 !important;
            font-size: 10px !important;
            font-weight: 700 !important;
        }
        #allTipsContainer .tip-text {
            color: #6b5533 !important;
            font-size: 12px !important;
            font-weight: 400 !important;
            line-height: 1.6 !important;
        }
        #allTipsContainer #closeTipsBtn {
            flex-shrink: 0;
            height: 28px;
            margin: 0 !important;
            padding: 0 10px !important;
            border: 1px solid #e6d7bd !important;
            border-radius: 8px !important;
            background: #fff !important;
            color: #8a6a33 !important;
            font-size: 11.5px !important;
            font-weight: 600 !important;
            cursor: pointer;
        }
        #allTipsContainer #closeTipsBtn:hover {
            background: #fbf5ea !important;
        }
        #xy-messages-host [data-category="message"] > div {
            display: flex !important;
            gap: 10px !important;
            margin-top: 0 !important;
        }
        #xy-messages-host #markReadButton,
        #xy-messages-host #clearMessagesButton {
            flex: 1;
            height: 36px;
            padding: 0 12px !important;
            border-radius: 9px !important;
            font-size: 12.5px !important;
            font-weight: 600 !important;
            box-shadow: none !important;
        }
        #xy-messages-host #markReadButton {
            border: 1px solid #e6d7bd !important;
            background: #fff !important;
            color: #8a6a33 !important;
        }
        #xy-messages-host #clearMessagesButton {
            border: 1px solid #f0cfc6 !important;
            background: #fff5f2 !important;
            color: #c0523c !important;
        }
        #xy-display-host > div,
        #xy-display-host [data-category="display"] > div {
            width: 100% !important;
        }
        #xy-display-host [data-category="display"] > div > div {
            display: flex !important;
            align-items: center !important;
            justify-content: space-between !important;
            gap: 12px;
            padding: 10px 0 !important;
            border-bottom: 1px solid #f2e9db !important;
        }
        #xy-display-host [data-category="display"] > div > div:last-child {
            border-bottom: none !important;
        }
        #xy-display-host [data-category="display"] > div > div > span:first-child {
            color: #5b462e !important;
            font-size: 13px !important;
            font-weight: 500 !important;
            letter-spacing: 0 !important;
            text-shadow: none !important;
            transform: none !important;
        }
        #xy-display-host .switch {
            width: 40px !important;
            height: 22px !important;
            flex-shrink: 0;
        }
        #xy-display-host .slider {
            border-radius: 11px !important;
            background: #e6ddce !important;
        }
        #xy-display-host input:checked + .slider {
            background: #e8890c !important;
        }
        #xy-display-host .slider:before {
            width: 16px !important;
            height: 16px !important;
            left: 3px !important;
            bottom: 3px !important;
        }
        #xy-display-host input:checked + .slider:before {
            transform: translateX(18px) !important;
        }
        #xy-filter-host .filter-editor {
            margin: 0 !important;
            padding: 0 !important;
            background: transparent !important;
            border-radius: 0 !important;
            box-shadow: none !important;
        }
        #xy-filter-host .filter-editor > div {
            gap: 8px !important;
            margin-bottom: 8px !important;
        }
        #xy-filter-host .filter-editor > div > span {
            min-width: 50px !important;
            color: #7a6448 !important;
            font-size: 12px !important;
            font-weight: 600 !important;
            letter-spacing: 0 !important;
            text-shadow: none !important;
        }
        #xy-filter-host .filter-editor input {
            padding: 8px 10px !important;
            border: 1px solid #e9ddc9 !important;
            border-radius: 8px !important;
            background: #fbf8f2 !important;
            color: #5b462e !important;
            font-size: 12px !important;
            font-weight: 500 !important;
            transform: none !important;
        }
        #xy-filter-host .filter-editor input:focus {
            border-color: #e8b86b !important;
            background: #fff !important;
            box-shadow: 0 0 0 3px rgba(240, 138, 0, .08) !important;
        }
        #xy-filter-host .filter-editor p {
            color: #9a8972 !important;
            font-size: 11px !important;
        }
        #xy-filter-host button {
            height: 34px;
            padding: 0 16px !important;
            border-radius: 9px !important;
            font-size: 12.5px !important;
            font-weight: 600 !important;
            box-shadow: none !important;
        }
        #xy-filter-host button:nth-of-type(1) {
            border: none !important;
            background: #e8890c !important;
            color: #fff !important;
        }
        #xy-filter-host button:nth-of-type(2) {
            border: 1px solid #f0cfc6 !important;
            background: #fff5f2 !important;
            color: #c0523c !important;
        }
        #xy-update-host [data-category="update"] > div {
            position: static !important;
            width: 100% !important;
            margin: 0 !important;
            display: block !important;
        }
        #xy-update-host [data-category="update"] > div > div:last-child {
            width: 100% !important;
        }
        #xy-update-host [style*="glowPulse"] {
            padding: 4px 10px !important;
            border: 1px solid #f3e0bd !important;
            border-radius: 7px !important;
            background: #fff3dd !important;
            color: #a35f00 !important;
            font-size: 12px !important;
            box-shadow: none !important;
            animation: none !important;
        }
        #xy-update-host a {
            color: #c07a1a !important;
        }
        #xy-teacher-host #teacherInfoContainer,
        #xy-user-host #userSearchContainer {
            width: 100% !important;
            height: auto !important;
            max-height: none !important;
            padding: 0 !important;
            border: none !important;
            background: transparent !important;
            box-shadow: none !important;
            font-weight: 400 !important;
        }
        #xy-teacher-host #teacherInfoContent {
            height: auto !important;
            max-height: none !important;
            overflow: visible !important;
            font-weight: 400 !important;
        }
        #xy-user-host #userSearchContainer > div {
            display: flex !important;
            flex-wrap: wrap !important;
            align-items: center !important;
            gap: 8px !important;
            height: auto !important;
            overflow: visible !important;
        }
        #xy-user-host #userSearchInput {
            flex: 1;
            width: auto !important;
            height: 36px !important;
            margin: 0 !important;
            padding: 0 12px !important;
            border: 1px solid #e9ddc9 !important;
            border-radius: 9px !important;
            background: #fbf8f2 !important;
            color: #5b462e !important;
            font-size: 12.5px !important;
        }
        #xy-user-host #userSearchInput:focus {
            border-color: #e8b86b !important;
            background: #fff !important;
            box-shadow: 0 0 0 3px rgba(240, 138, 0, .08) !important;
        }
        #xy-user-host #userSearchButton {
            width: auto !important;
            height: 36px !important;
            margin: 0 !important;
            padding: 0 16px !important;
            border: none !important;
            border-radius: 9px !important;
            background: #e8890c !important;
            color: #fff !important;
            font-size: 12.5px !important;
            font-weight: 600 !important;
        }
        #xy-user-host #userSearchResults {
            flex-basis: 100%;
            margin: 0 !important;
            padding: 0 !important;
            border: none !important;
            border-radius: 0 !important;
            background: transparent !important;
            font-size: 12px !important;
        }
        #xy-user-host #userSearchResults p {
            margin: 0;
            padding: 9px 12px;
            border: 1px dashed #e3d1b3;
            border-radius: 9px;
            background: #fbf8f2;
            color: #9a8972 !important;
            text-align: left !important;
        }
        #xy-debug-host #debuggerDisablerContainer {
            width: 100% !important;
            height: auto !important;
            padding: 14px !important;
            border: 1px solid #f0cfc6 !important;
            border-radius: 12px !important;
            background: #fff !important;
            box-shadow: none !important;
        }
        #xy-debug-host #debuggerDisablerContainer > div {
            height: auto !important;
            gap: 8px !important;
            color: #5b462e !important;
        }
        #xy-debug-host #debuggerDisablerContainer h3 {
            color: #b3492f !important;
            font-size: 13px !important;
            letter-spacing: 0 !important;
        }
        #xy-debug-host #debuggerDisablerContainer > div > div:first-of-type {
            height: 1px !important;
            background: #f3d9d2 !important;
        }
        #xy-debug-host #debuggerDisablerContainer p {
            color: #8a6a33 !important;
            font-size: 12px !important;
        }
        #xy-debug-host #disableDebuggerBtn {
            height: 34px !important;
            padding: 0 16px !important;
            border: 1px solid #f0cfc6 !important;
            border-radius: 9px !important;
            background: #fff5f2 !important;
            color: #b3492f !important;
            font-size: 12px !important;
            font-weight: 600 !important;
        }
        @media (max-width: 720px) {
            #xy-backdrop {
                background: rgba(48, 36, 20, .28);
                backdrop-filter: blur(2px);
                -webkit-backdrop-filter: blur(2px);
            }
            #xy-fab {
                right: 16px;
                bottom: calc(18px + env(safe-area-inset-bottom, 0px));
                width: 48px;
                height: 48px;
            }
            #xy-fab .xy-fab-glyph {
                font-size: 22px;
            }
            #xy-drawer {
                left: 10px;
                right: 10px;
                bottom: calc(10px + env(safe-area-inset-bottom, 0px));
                width: auto !important;
                max-width: 540px;
                margin: 0 auto;
                height: auto;
                max-height: 82vh;
                max-height: min(82dvh, calc(100vh - 28px));
                border: 1px solid #e9ddc9;
                border-radius: 20px;
                box-shadow: 0 20px 50px rgba(90, 60, 20, .24), 0 4px 16px rgba(0, 0, 0, .08);
                transform: translateY(24px) scale(.97);
            }
            .xy-sheet-handle {
                display: flex;
            }
            .xy-head {
                padding: 8px 14px 10px;
                gap: 10px;
            }
            .xy-logo {
                width: 34px;
                height: 34px;
                border-radius: 10px;
                font-size: 18px;
            }
            .xy-title {
                font-size: 15px;
            }
            .xy-sub {
                font-size: 11px;
            }
            .xy-tabs {
                margin: 8px 12px 0;
                padding: 3px;
                border-radius: 10px;
            }
            .xy-tab {
                padding: 7px 6px;
                font-size: 12px;
                white-space: nowrap;
            }
            .xy-body {
                min-height: 0 !important;
                padding: 10px 12px 14px;
                scrollbar-gutter: auto;
                -webkit-overflow-scrolling: touch;
                overscroll-behavior: contain;
            }
            .xy-pane {
                gap: 10px;
            }
            .xy-card {
                padding: 12px;
                border-radius: 12px;
            }
            .xy-card-head {
                flex-wrap: wrap;
                gap: 4px 8px;
                margin-bottom: 8px;
            }
            .xy-card-head h3 {
                font-size: 13px;
            }
            #xy-files-quick-section {
                width: 100%;
                display: flex;
            }
            #xy-files-quick-host {
                width: 100%;
            }
            #xy-files-quick-host #downloadInterface a {
                width: 100% !important;
            }
            #xy-files-toolbar {
                display: grid;
                grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
                gap: 8px;
                align-items: center;
                margin-bottom: 10px;
            }
            #xy-files-toolbar:empty {
                display: block;
            }
            #xy-files-toolbar > div {
                grid-column: 1 / 2;
                justify-self: start;
            }
            #xy-files-toolbar #bulkDownloadButton {
                grid-column: 2 / 3;
                width: 100%;
                margin-left: 0 !important;
                padding: 0 10px !important;
            }
            #xy-files-toolbar #treeViewButton,
            #xy-files-toolbar #hiddenProbeButton {
                width: 100%;
                padding: 0 10px !important;
            }
            #xy-files-list-host {
                padding-right: 0;
            }
            #xy-files-list-host #searchAndFilterContainer {
                grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
                gap: 8px !important;
            }
            #xy-files-list-host .search-input-wrap {
                grid-column: 1 / -1;
            }
            #xy-files-list-host #searchInput {
                font-size: 13px !important;
            }
            #xy-files-list-host .select-selected {
                white-space: nowrap;
                overflow: hidden;
                text-overflow: ellipsis;
                padding: 0 24px 0 10px !important;
            }
            #download_list .file-item {
                padding: 8px 4px !important;
            }
            #download_list .file-item .custom-checkbox {
                width: 18px !important;
                height: 18px !important;
                margin-right: 8px !important;
            }
            #download_list .file-item .file-icon {
                width: 26px;
                height: 26px;
                margin-right: 8px;
                border-radius: 7px;
            }
            #download_list .file-item .file-icon .xy-icon {
                font-size: 14px;
            }
            #download_list .file-item .file-name {
                font-size: 12.5px !important;
            }
            #download_list .file-item .file-details {
                font-size: 10.5px !important;
            }
            #download_list .file-item .download-link,
            #download_list .file-item .preview-link {
                width: 28px !important;
                height: 28px !important;
                margin-left: 5px !important;
            }
            #download_list .file-item .download-link .xy-icon,
            #download_list .file-item .preview-link .xy-icon {
                font-size: 13.5px;
            }
            #xy-export-host [data-category="export"] > div:first-child {
                gap: 8px !important;
            }
            #xy-export-host #exportButton {
                white-space: nowrap;
                flex-shrink: 0;
                padding: 0 14px !important;
            }
            #xy-progress-host #downloadsContainer {
                padding: 12px !important;
            }
            #xy-filter-host .filter-editor > div > span {
                min-width: 44px !important;
                margin-right: 4px !important;
            }
            #xy-filter-host .filter-editor input {
                min-width: 0;
            }
            #xy-filter-host .buttons-container {
                gap: 8px;
                margin-top: 12px !important;
            }
            #xy-filter-host .buttons-container button {
                flex: 1;
            }
            #xy-user-host #userSearchInput {
                min-width: 0;
                font-size: 13px !important;
            }
            #treeContentWrapper {
                max-height: 42vh;
                max-height: min(44dvh, 360px);
            }
            .xiaoya-preview-modal {
                width: calc(100vw - 20px) !important;
                height: min(82dvh, calc(100vh - 32px)) !important;
                border-radius: 16px !important;
            }
            .xiaoya-preview-content {
                padding: 10px !important;
            }
            #xy-history-popup {
                width: calc(100vw - 24px) !important;
                max-height: 78vh !important;
                max-height: 78dvh !important;
                padding: 18px 14px !important;
                border-radius: 16px !important;
            }
            #allTipsContainer {
                width: calc(100vw - 24px) !important;
                max-height: 76vh !important;
                max-height: 76dvh !important;
                padding: 0 14px 16px !important;
                border-radius: 16px !important;
            }
            .custom-notification {
                top: 12px !important;
                right: 12px !important;
                left: 12px !important;
                max-width: none !important;
                padding: 10px 14px !important;
                border-radius: 14px !important;
            }
        }
        @media (max-width: 420px) {
            #xy-drawer {
                left: 8px;
                right: 8px;
                bottom: calc(8px + env(safe-area-inset-bottom, 0px));
                border-radius: 18px;
            }
            .xy-body {
                padding: 8px 10px 12px;
            }
            .xy-card {
                padding: 10px;
            }
            #download_list .file-item .file-icon {
                width: 24px;
                height: 24px;
                margin-right: 6px;
            }
            #download_list .file-item .file-icon .xy-icon {
                font-size: 13px;
            }
        }
    `;
    document.head.appendChild(style);
}
function xySwitchTab(tab) {
    const app = xyEl('xy-app');
    if (!app || !tab) return;
    const previous = app.dataset.tab;
    document.querySelectorAll('.options-list').forEach(list => {
        list.style.display = 'none';
    });
    if (window.xyTips) {
        if (tab === 'tools') {
            window.xyTips.resumeTips();
        } else if (previous === 'tools') {
            window.xyTips.pauseTips();
        }
    }
    app.querySelectorAll('.xy-tab').forEach(button => {
        const active = button.dataset.tab === tab;
        button.classList.toggle('active', active);
        button.setAttribute('aria-selected', active ? 'true' : 'false');
    });
    app.querySelectorAll('.xy-pane').forEach(pane => {
        pane.hidden = pane.dataset.pane !== tab;
    });
    const body = app.querySelector('.xy-body');
    if (body) body.scrollTop = 0;
    app.dataset.tab = tab;
    xyFitDrawer(false);
    xyScheduleDrawerFit();
}
function xyOpenWorkspace(tab) {
    const app = xyEl('xy-app');
    if (!app) return;
    adoptLegacyPanels();
    if (tab) xySwitchTab(tab);
    const drawer = xyEl('xy-drawer');
    if (drawer) {
        const target = xyDrawerTargetHeight();
        if (target) drawer.style.height = `${target}px`;
    }
    app.classList.add('xy-open');
    if (drawer) {
        drawer.removeAttribute('aria-hidden');
        const closeButton = drawer.querySelector('.xy-close');
        if (closeButton) closeButton.focus({ preventScroll: true });
    }
    xyScheduleDrawerFit(true);
    if (tab === 'transfers') {
        setTimeout(xyUpdateBadge, 0);
    }
}
function xyCloseWorkspace() {
    const app = xyEl('xy-app');
    if (!app) return;
    if (window.xyTips) {
        if (window.xyTips.closeAllTips) window.xyTips.closeAllTips();
        window.xyTips.pauseTips();
    }
    document.querySelectorAll('.options-list').forEach(list => {
        list.style.display = 'none';
    });
    app.classList.remove('xy-open');
    const drawer = xyEl('xy-drawer');
    if (drawer) {
        if (drawer.contains(document.activeElement)) {
            const fab = xyEl('xy-fab');
            if (fab) fab.focus();
            else document.activeElement.blur();
        }
        drawer.setAttribute('aria-hidden', 'true');
    }
}
function xyToggleWorkspace(tab) {
    const app = xyEl('xy-app');
    if (!app) return;
    if (app.classList.contains('xy-open')) {
        xyCloseWorkspace();
    } else {
        xyOpenWorkspace(tab);
    }
}
function xyUpdateBadge() {
    const list = xyEl('download_list');
    const count = list ? list.querySelectorAll('.file-item').length : 0;
    const badge = xyEl('xy-fab-badge');
    if (badge) {
        badge.textContent = String(count);
        badge.hidden = count === 0;
    }
    const counter = xyEl('xy-files-count');
    if (counter) {
        counter.textContent = count > 0 ? `${count} 个文件` : '';
    }
}
function xyScheduleBadge() {
    clearTimeout(xyBadgeTimer);
    xyBadgeTimer = setTimeout(xyUpdateBadge, 120);
}
function xySyncTreeSection() {
    const tree = xyEl('treeContainer');
    const section = xyEl('xy-tree-section');
    if (!tree || !section) return;
    const wasVisible = !section.hidden;
    const visible = tree.style.display === 'block';
    section.hidden = !visible;
    const listCard = xyEl('xy-files-list-card');
    if (listCard) listCard.hidden = visible;
    if (!visible && wasVisible) {
        const body = section.closest('.xy-body');
        if (body) body.scrollTop = 0;
    }
    xySyncQuickSection();
    xyScheduleDrawerFit();
}
function xySyncQuickSection() {
    const section = xyEl('xy-files-quick-section');
    const link = xyEl('downloadInterface')?.querySelector('a');
    if (!section) return;
    const treeVisible = xyEl('treeContainer')?.style.display === 'block';
    const hasResource = !!link && link.hasAttribute('href') && link.getAttribute('href') !== '#';
    section.hidden = !hasResource || treeVisible;
    xyScheduleDrawerFit();
}
function xyDrawerTargetHeight() {
    const drawer = xyEl('xy-drawer');
    const body = drawer?.querySelector('.xy-body');
    if (!drawer || !body) return 0;
    const handle = drawer.querySelector('.xy-sheet-handle');
    const header = drawer.querySelector('.xy-head');
    const tabs = drawer.querySelector('.xy-tabs');
    const drawerStyle = getComputedStyle(drawer);
    const drawerBorder = (parseFloat(drawerStyle.borderTopWidth) || 0) + (parseFloat(drawerStyle.borderBottomWidth) || 0);
    const tabsStyle = tabs ? getComputedStyle(tabs) : null;
    const tabsSpacing = tabsStyle
        ? (parseFloat(tabsStyle.marginTop) || 0) + (parseFloat(tabsStyle.marginBottom) || 0)
        : 0;
    const chrome = (handle?.offsetHeight || 0) + (header?.offsetHeight || 0) + (tabs?.offsetHeight || 0) + tabsSpacing + drawerBorder;
    const activePane = Array.from(body.children).find(child =>
        child.classList && child.classList.contains('xy-pane') && !child.hidden
    );
    const bodyStyle = getComputedStyle(body);
    const bodyPadding = (parseFloat(bodyStyle.paddingTop) || 0) + (parseFloat(bodyStyle.paddingBottom) || 0);
    const content = activePane ? activePane.scrollHeight + bodyPadding : body.scrollHeight;
    const isMobile = window.matchMedia('(max-width: 720px)').matches;
    const viewportHeight = window.visualViewport ? window.visualViewport.height : window.innerHeight;
    const max = isMobile
        ? Math.max(260, Math.min(Math.round(viewportHeight * 0.8), viewportHeight - 28))
        : Math.max(220, window.innerHeight - 44);
    const min = Math.min(isMobile ? 210 : 190, max);
    return Math.round(Math.min(Math.max(content + chrome, min), max));
}
function xyFitDrawer(immediate) {
    const app = xyEl('xy-app');
    const drawer = xyEl('xy-drawer');
    if (!app || !drawer || !app.classList.contains('xy-open')) return;
    const target = xyDrawerTargetHeight();
    if (!target) return;
    if (immediate) {
        drawer.classList.add('xy-no-transition');
        drawer.style.height = `${target}px`;
        void drawer.offsetHeight;
        drawer.classList.remove('xy-no-transition');
        return;
    }
    if (drawer.getBoundingClientRect().height > 0) {
        drawer.style.height = `${target}px`;
    }
}
function xyQueueDrawerFit() {
    if (xyFitFrame) return;
    xyFitFrame = requestAnimationFrame(() => {
        xyFitFrame = null;
        xyFitDrawer(false);
    });
}
function xyScheduleDrawerFit(immediate = false) {
    if (immediate) {
        clearTimeout(xyFitTimer);
        xyFitTimer = null;
        xyFitDrawer(true);
        requestAnimationFrame(() => xyFitDrawer(false));
        return;
    }
    if (xyFitTimer) return;
    xyFitTimer = setTimeout(() => {
        xyFitTimer = null;
        xyQueueDrawerFit();
    }, 30);
}
function xyMoveNode(node, host) {
    if (!node || !host || node.parentElement === host) return false;
    host.appendChild(node);
    return true;
}
function adoptLegacyPanels() {
    if (!xyEl('xy-app')) return;
    const list = xyEl('download_list');
    if (list && xyHost('filesList')) {
        if (xyMoveNode(list, xyHost('filesList'))) {
            list.style.opacity = '1';
            list.style.transform = 'none';
        }
        if (!list.dataset.xyObserved) {
            list.dataset.xyObserved = '1';
            new MutationObserver(xyScheduleBadge).observe(list, { childList: true, subtree: true });
        }
    }
    const toolbar = xyHost('filesToolbar');
    if (toolbar) {
        const selectAll = xyEl('selectAllCheckbox');
        const selectAllRow = selectAll ? selectAll.parentElement : null;
        if (selectAllRow && selectAllRow.parentElement !== toolbar) {
            toolbar.prepend(selectAllRow);
        }
        ['bulkDownloadButton', 'treeViewButton', 'hiddenProbeButton'].forEach(id => {
            const button = xyEl(id);
            if (button) xyMoveNode(button, toolbar);
        });
    }
    const quickInterface = xyEl('downloadInterface');
    if (xyMoveNode(quickInterface, xyHost('filesQuick'))) {
        quickInterface.style.display = '';
    }
    if (quickInterface && !quickInterface.dataset.xyObserved) {
        quickInterface.dataset.xyObserved = '1';
        new MutationObserver(xySyncQuickSection).observe(quickInterface, {
            childList: true,
            subtree: true,
            attributes: true,
            attributeFilter: ['href']
        });
    }
    xySyncQuickSection();
    xyMoveNode(xyEl('downloadsWrapperContainer'), xyHost('progress'));
    const tree = xyEl('treeContainer');
    if (tree && xyHost('tree')) {
        xyMoveNode(tree, xyHost('tree'));
        if (!tree.dataset.xyObserved) {
            tree.dataset.xyObserved = '1';
            new MutationObserver(xySyncTreeSection).observe(tree, { attributes: true, attributeFilter: ['style'] });
        }
        xySyncTreeSection();
    }
    const panel = xyEl('controlPanel');
    if (panel && !panel.dataset.xyAdopted) {
        const categoryMap = {
            message: 'messages',
            download: 'download',
            export: 'export',
            display: 'display',
            customFilter: 'filters',
            update: 'update'
        };
        panel.querySelectorAll(':scope > [data-category]').forEach(section => {
            const host = xyHost(categoryMap[section.dataset.category]);
            if (!host) return;
            section.style.display = 'block';
            host.appendChild(section);
        });
        const tips = xyEl('tipsDisplay');
        if (tips && xyHost('tips')) {
            tips.style.width = '100%';
            xyHost('tips').appendChild(tips);
        }
        const courseName = xyEl('showCourseNameText');
        if (courseName && xyHost('course')) {
            xyHost('course').textContent = '';
            xyHost('course').appendChild(courseName);
        }
        panel.dataset.xyAdopted = '1';
        panel.remove();
    }
    const easterEggPanels = [
        ['teacherInfoContainer', 'teacher', 'xy-teacher-section'],
        ['userSearchContainer', 'user', 'xy-user-section'],
        ['debuggerDisablerContainer', 'debug', 'xy-debug-section']
    ];
    easterEggPanels.forEach(([elementId, hostKey, sectionId]) => {
        const element = xyEl(elementId);
        const host = xyHost(hostKey);
        if (!element || !host) return;
        xyMoveNode(element, host);
        const section = xyEl(sectionId);
        if (section) section.hidden = false;
    });
    const userInput = xyEl('userSearchInput');
    if (userInput && !userInput.dataset.xyWarned) {
        userInput.dataset.xyWarned = '1';
        userInput.addEventListener('focus', () => {
            if (!localStorage.getItem('userSearchWarningShown')) {
                showUserSearchWarning();
                localStorage.setItem('userSearchWarningShown', 'true');
            }
        }, { once: true });
    }
    xyScheduleBadge();
    xyUpdateSelectionCounts();
    xyScheduleDrawerFit();
}
function initWorkspace() {
    if (xyEl('xy-app') || !document.body) return;
    xyInjectWorkspaceStyles();
    const app = document.createElement('div');
    app.id = 'xy-app';
    app.innerHTML = `
        <div id="xy-backdrop" aria-hidden="true"></div>
        <button id="xy-fab" type="button" title="打开小雅工作台（Alt+X），按住可拖动位置" aria-label="打开小雅工作台">
            <span class="xy-fab-glyph">${xyIcon('cat')}</span>
            <span class="xy-fab-badge" id="xy-fab-badge" hidden>0</span>
        </button>
        <aside id="xy-drawer" role="dialog" aria-label="小雅工作台" aria-hidden="true">
            <div class="xy-sheet-handle" aria-hidden="true"></div>
            <header class="xy-head">
                <div class="xy-logo">${xyIcon('cat')}</div>
                <div class="xy-head-text">
                    <div class="xy-title">小雅爬爬爬 · 工作台</div>
                    <div class="xy-sub" id="xy-course-host">正在获取课程信息…</div>
                </div>
                <button class="xy-close" id="xy-close" type="button" title="关闭">${xyIcon('xmark')}</button>
            </header>
            <nav class="xy-tabs" role="tablist">
                <button class="xy-tab active" data-tab="files" type="button" role="tab" aria-selected="true">课件</button>
                <button class="xy-tab" data-tab="transfers" type="button" role="tab" aria-selected="false">传输<span class="xy-tab-badge" id="xy-transfer-badge" hidden>0</span></button>
                <button class="xy-tab" data-tab="tools" type="button" role="tab" aria-selected="false">工具</button>
                <button class="xy-tab" data-tab="settings" type="button" role="tab" aria-selected="false">设置</button>
            </nav>
            <div class="xy-body">
                <section class="xy-pane" data-pane="files">
                    <section class="xy-card" id="xy-files-quick-section">
                        <div class="xy-card-head">
                            <h3>当前页课件</h3>
                        </div>
                        <div id="xy-files-quick-host"></div>
                    </section>
                    <section class="xy-files-block" id="xy-files-list-section">
                        <div class="xy-card" id="xy-files-list-card">
                            <div class="xy-card-head">
                                <h3>课程附件</h3>
                                <span class="xy-hint" id="xy-files-count"></span>
                            </div>
                            <div class="xy-toolbar" id="xy-files-toolbar"></div>
                            <div id="xy-files-list-host"></div>
                        </div>
                        <div class="xy-card" id="xy-tree-section" hidden>
                            <div id="xy-tree-host"></div>
                        </div>
                        <div class="xy-card">
                            <div class="xy-card-head">
                                <h3>导出</h3>
                                <span class="xy-hint">先在上方勾选文件</span>
                            </div>
                            <div id="xy-export-host"></div>
                        </div>
                    </section>
                </section>
                <section class="xy-pane" data-pane="transfers" hidden>
                    <section class="xy-card" id="xy-progress-section">
                        <div class="xy-card-head">
                            <h3>下载进度</h3>
                            <span class="xy-hint">总进度与单个文件进度</span>
                        </div>
                        <div id="xy-progress-host"></div>
                    </section>
                    <section class="xy-card">
                        <div class="xy-card-head">
                            <h3>下载设置与历史</h3>
                        </div>
                        <div id="xy-download-host"></div>
                    </section>
                </section>
                <section class="xy-pane" data-pane="tools" hidden>
                    <section class="xy-card" id="xy-tips-section">
                        <div class="xy-card-head">
                            <h3>使用提示</h3>
                            <span class="xy-hint">点击提示查看全部</span>
                        </div>
                        <div id="xy-tips-host"></div>
                    </section>
                    <section class="xy-card" id="xy-messages-section">
                        <div class="xy-card-head">
                            <h3>消息管理</h3>
                            <span class="xy-hint">标记已读或清空站内消息</span>
                        </div>
                        <div id="xy-messages-host"></div>
                    </section>
                    <section class="xy-card" id="xy-teacher-section" hidden>
                        <div class="xy-card-head">
                            <h3>教师信息</h3>
                        </div>
                        <div id="xy-teacher-host"></div>
                    </section>
                    <section class="xy-card" id="xy-user-section" hidden>
                        <div class="xy-card-head">
                            <h3>用户搜索</h3>
                            <span class="xy-hint">仅供学习研究</span>
                        </div>
                        <div id="xy-user-host"></div>
                    </section>
                    <section class="xy-card" id="xy-debug-section" hidden>
                        <div class="xy-card-head">
                            <h3>高级工具</h3>
                        </div>
                        <div id="xy-debug-host"></div>
                    </section>
                </section>
                <section class="xy-pane" data-pane="settings" hidden>
                    <section class="xy-card">
                        <div class="xy-card-head">
                            <h3>显示内容</h3>
                            <span class="xy-hint">决定工作台里出现哪些模块</span>
                        </div>
                        <div id="xy-display-host"></div>
                    </section>
                    <section class="xy-card">
                        <div class="xy-card-head">
                            <h3>自定义筛选</h3>
                            <span class="xy-hint">按扩展名归类课件</span>
                        </div>
                        <div id="xy-filter-host"></div>
                    </section>
                    <section class="xy-card">
                        <div class="xy-card-head">
                            <h3>版本与更新</h3>
                        </div>
                        <div id="xy-update-host"></div>
                    </section>
                </section>
            </div>
        </aside>
    `;
    document.body.appendChild(app);
    const fab = xyEl('xy-fab');
    let xyApplySavedFabPos = null;
    if (fab) {
        const FAB_POS_KEY = 'xy_fab_pos_v1';
        let suppressClickUntil = 0;
        const getFabBounds = () => {
            const isMobile = window.matchMedia('(max-width: 720px)').matches;
            const margin = isMobile ? 16 : 22;
            const size = fab.offsetWidth || (isMobile ? 48 : 54);
            const vw = window.innerWidth;
            const vh = window.visualViewport ? window.visualViewport.height : window.innerHeight;
            const minTop = 12;
            const maxTop = Math.max(minTop, vh - size - (isMobile ? 18 : 22));
            return { margin, size, vw, vh, minTop, maxTop };
        };
        const applyFabPosition = (pos, animate = false) => {
            if (!pos || (pos.side !== 'left' && pos.side !== 'right')) return;
            const { margin, size, vw, minTop, maxTop } = getFabBounds();
            const ratio = Math.min(1, Math.max(0, Number(pos.topRatio) || 0.85));
            const left = pos.side === 'left' ? margin : Math.max(margin, vw - size - margin);
            const top = Math.round(minTop + ratio * (maxTop - minTop));
            if (!animate) fab.classList.add('xy-fab-dragging');
            fab.style.right = 'auto';
            fab.style.bottom = 'auto';
            fab.style.left = `${left}px`;
            fab.style.top = `${top}px`;
            if (!animate) {
                void fab.offsetWidth;
                fab.classList.remove('xy-fab-dragging');
            }
        };
        const loadSavedFabPos = () => {
            try {
                const raw = localStorage.getItem(FAB_POS_KEY);
                return raw ? JSON.parse(raw) : null;
            } catch {
                return null;
            }
        };
        xyApplySavedFabPos = () => {
            const saved = loadSavedFabPos();
            if (saved) applyFabPosition(saved, false);
        };
        xyApplySavedFabPos();
        let dragPointerId = null;
        let dragStartX = 0;
        let dragStartY = 0;
        let originLeft = 0;
        let originTop = 0;
        let isDraggingFab = false;
        fab.addEventListener('pointerdown', event => {
            if (event.button !== 0 && event.pointerType === 'mouse') return;
            const rect = fab.getBoundingClientRect();
            dragPointerId = event.pointerId;
            dragStartX = event.clientX;
            dragStartY = event.clientY;
            originLeft = rect.left;
            originTop = rect.top;
            isDraggingFab = false;
            try { fab.setPointerCapture(event.pointerId); } catch { }
        });
        fab.addEventListener('pointermove', event => {
            if (dragPointerId !== event.pointerId) return;
            const dx = event.clientX - dragStartX;
            const dy = event.clientY - dragStartY;
            if (!isDraggingFab && Math.hypot(dx, dy) > 6) {
                isDraggingFab = true;
                fab.classList.add('xy-fab-dragging');
                fab.style.right = 'auto';
                fab.style.bottom = 'auto';
            }
            if (!isDraggingFab) return;
            const { size, vw, minTop, maxTop } = getFabBounds();
            const nextLeft = Math.min(Math.max(originLeft + dx, 8), Math.max(8, vw - size - 8));
            const nextTop = Math.min(Math.max(originTop + dy, minTop), maxTop);
            fab.style.left = `${Math.round(nextLeft)}px`;
            fab.style.top = `${Math.round(nextTop)}px`;
        });
        const finishFabDrag = event => {
            if (dragPointerId !== event.pointerId) return;
            dragPointerId = null;
            try { fab.releasePointerCapture(event.pointerId); } catch { }
            if (!isDraggingFab) return;
            isDraggingFab = false;
            suppressClickUntil = Date.now() + 300;
            fab.classList.remove('xy-fab-dragging');
            const rect = fab.getBoundingClientRect();
            const { size, vw, minTop, maxTop } = getFabBounds();
            const side = rect.left + size / 2 < vw / 2 ? 'left' : 'right';
            const span = Math.max(1, maxTop - minTop);
            const topRatio = Math.min(1, Math.max(0, (rect.top - minTop) / span));
            const saved = { side, topRatio };
            try { localStorage.setItem(FAB_POS_KEY, JSON.stringify(saved)); } catch { }
            applyFabPosition(saved, true);
        };
        fab.addEventListener('pointerup', finishFabDrag);
        fab.addEventListener('pointercancel', finishFabDrag);
        fab.addEventListener('click', event => {
            if (Date.now() < suppressClickUntil) {
                event.preventDefault();
                event.stopImmediatePropagation();
                return;
            }
            xyToggleWorkspace('files');
        });
    }
    const backdrop = xyEl('xy-backdrop');
    if (backdrop) backdrop.addEventListener('click', xyCloseWorkspace);
    const closeButton = xyEl('xy-close');
    if (closeButton) closeButton.addEventListener('click', xyCloseWorkspace);
    const drawer = xyEl('xy-drawer');
    const dragZones = drawer ? drawer.querySelectorAll('.xy-sheet-handle, .xy-head') : [];
    let sheetStartY = 0;
    let sheetDeltaY = 0;
    let sheetDragging = false;
    const onSheetTouchStart = event => {
        if (!window.matchMedia('(max-width: 720px)').matches) return;
        if (event.touches.length !== 1) return;
        if (event.target.closest('button, a, input, select')) return;
        sheetStartY = event.touches[0].clientY;
        sheetDeltaY = 0;
        sheetDragging = true;
        drawer.classList.add('xy-no-transition');
    };
    const onSheetTouchMove = event => {
        if (!sheetDragging || event.touches.length !== 1) return;
        const dy = event.touches[0].clientY - sheetStartY;
        if (dy > 0) {
            sheetDeltaY = dy;
            drawer.style.transform = `translateY(${Math.round(dy)}px)`;
            event.preventDefault();
        } else {
            sheetDeltaY = 0;
            drawer.style.transform = '';
        }
    };
    const onSheetTouchEnd = () => {
        if (!sheetDragging) return;
        sheetDragging = false;
        drawer.classList.remove('xy-no-transition');
        const shouldClose = sheetDeltaY > 64;
        sheetDeltaY = 0;
        drawer.style.transform = '';
        if (shouldClose) xyCloseWorkspace();
    };
    dragZones.forEach(zone => {
        zone.addEventListener('touchstart', onSheetTouchStart, { passive: true });
        zone.addEventListener('touchmove', onSheetTouchMove, { passive: false });
        zone.addEventListener('touchend', onSheetTouchEnd, { passive: true });
        zone.addEventListener('touchcancel', onSheetTouchEnd, { passive: true });
    });
    app.querySelectorAll('.xy-tab').forEach(button => {
        button.addEventListener('click', () => {
            adoptLegacyPanels();
            xySwitchTab(button.dataset.tab);
        });
    });
    document.addEventListener('keydown', event => {
        if (event.key === 'Escape' && app.classList.contains('xy-open')) {
            const tree = xyEl('treeContainer');
            if (tree && tree.style.display === 'block' && typeof tree.close === 'function') {
                tree.close();
                return;
            }
            xyCloseWorkspace();
            return;
        }
        if (event.altKey && (event.key === 'x' || event.key === 'X')) {
            event.preventDefault();
            xyToggleWorkspace('files');
        }
    });
    if (window.ResizeObserver && !xyPaneObserver) {
        xyPaneObserver = new ResizeObserver(() => xyQueueDrawerFit());
        app.querySelectorAll('.xy-pane').forEach(pane => xyPaneObserver.observe(pane));
    }
    const handleViewportResize = () => {
        clearTimeout(xyResizeTimer);
        xyResizeTimer = setTimeout(() => {
            if (typeof xyApplySavedFabPos === 'function') xyApplySavedFabPos();
            if (app.classList.contains('xy-open')) xyFitDrawer(true);
        }, 120);
    };
    window.addEventListener('resize', handleViewportResize);
    if (window.visualViewport) {
        window.visualViewport.addEventListener('resize', handleViewportResize);
    }
    if (document.fonts && document.fonts.ready) {
        document.fonts.ready.then(() => {
            if (app.classList.contains('xy-open')) xyScheduleDrawerFit();
        });
    }
    let queued = false;
    const observer = new MutationObserver(() => {
        if (queued) return;
        queued = true;
        setTimeout(() => {
            queued = false;
            adoptLegacyPanels();
        }, 250);
    });
    observer.observe(document.body, { childList: true, subtree: true });
    xyScheduleBadge();
    adoptLegacyPanels();
}
window.xyWorkspace = {
    open: xyOpenWorkspace,
    close: xyCloseWorkspace,
    toggle: xyToggleWorkspace,
    switchTab: xySwitchTab,
    adopt: adoptLegacyPanels
};
