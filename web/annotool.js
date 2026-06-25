import { app } from "../../scripts/app.js";
import { api } from "../../scripts/api.js";

const CATEGORY_LABELS = {
    all: "全部",
    loras: "LoRA",
    unet: "UNET",
    checkpoints: "大模型",
    misc: "其他",
};

const STYLE_ID = "annotool-styles";
const TAB_ID = "annotool-model-notebook";

const CSS = `
.anno-shell {
    --anno-bg:#111412; --anno-panel:#181c19; --anno-line:#303630;
    --anno-muted:#899188; --anno-text:#edf0e9; --anno-accent:#d7ff45;
    --anno-accent-ink:#11140d;
    height:100%; min-height:0; display:flex; flex-direction:column;
    color:var(--anno-text);
    background:
        linear-gradient(rgba(255,255,255,.018) 1px,transparent 1px),
        linear-gradient(90deg,rgba(255,255,255,.018) 1px,transparent 1px),
        var(--anno-bg);
    background-size:18px 18px;
    font-family:"Microsoft YaHei UI","Noto Sans SC",sans-serif; font-size:13px;
}
.anno-shell * { box-sizing:border-box; }
.anno-top { padding:13px 13px 10px; border-bottom:1px solid var(--anno-line); background:rgba(17,20,18,.96); }
.anno-brandline { display:flex; align-items:center; justify-content:space-between; gap:10px; }
.anno-brand { font-family:"Bahnschrift Condensed","Microsoft YaHei UI",sans-serif; font-size:20px; font-weight:800; letter-spacing:.06em; }
.anno-brand b { color:var(--anno-accent); }
.anno-count { color:var(--anno-muted); font:10px Consolas,monospace; white-space:nowrap; }
.anno-toolbar { display:flex; gap:7px; margin-top:10px; }
.anno-search,.anno-input,.anno-textarea {
    width:100%; color:var(--anno-text); background:#0d100e;
    border:1px solid var(--anno-line); border-radius:3px; outline:none; font:inherit;
}
.anno-search { height:34px; padding:0 10px; }
.anno-input { height:35px; padding:0 10px; }
.anno-textarea { min-height:78px; padding:9px 10px; resize:vertical; line-height:1.55; }
.anno-search:focus,.anno-input:focus,.anno-textarea:focus { border-color:var(--anno-accent); box-shadow:0 0 0 1px var(--anno-accent); }
.anno-btn {
    min-height:32px; padding:0 10px; border:1px solid var(--anno-line);
    border-radius:3px; color:var(--anno-text); background:#222722;
    cursor:pointer; font:inherit; font-size:12px;
}
.anno-btn:hover { border-color:#626b60; background:#2a302a; }
.anno-btn-accent { color:var(--anno-accent-ink); background:var(--anno-accent); border-color:var(--anno-accent); font-weight:800; }
.anno-btn-icon { width:34px; padding:0; flex:0 0 34px; font-size:16px; }
.anno-tabs { display:grid; grid-template-columns:repeat(5,1fr); border-bottom:1px solid var(--anno-line); background:#141714; }
.anno-tab {
    min-width:0; border:0; border-right:1px solid var(--anno-line); padding:10px 2px;
    color:var(--anno-muted); background:transparent; cursor:pointer; font:inherit;
    font-size:10px; line-height:1.25;
}
.anno-tab:last-child { border-right:0; }
.anno-tab.active { color:var(--anno-accent); background:#20251f; box-shadow:inset 0 -2px var(--anno-accent); }
.anno-list { flex:1; min-height:0; overflow:auto; padding:8px; }
.anno-tree { display:flex; flex-direction:column; gap:5px; }
.anno-folder-block { border:1px solid #292f29; border-radius:3px; overflow:hidden; background:rgba(24,28,25,.9); }
.anno-folder-row {
    width:100%; min-height:37px; display:grid; grid-template-columns:22px 1fr auto;
    align-items:center; gap:5px; padding:6px 9px; border:0; color:var(--anno-text);
    background:#1b201c; cursor:pointer; text-align:left; font:inherit;
}
.anno-folder-row:hover { background:#242a24; }
.anno-folder-arrow { color:var(--anno-accent); font-size:11px; }
.anno-folder-name { min-width:0; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; font-weight:750; }
.anno-folder-count { color:var(--anno-muted); font:10px Consolas,monospace; }
.anno-folder-children { padding:5px 5px 5px 13px; border-top:1px solid #292f29; }
.anno-folder-children .anno-folder-block { margin-bottom:5px; }
.anno-model {
    width:100%; display:grid; grid-template-columns:1fr auto; gap:8px;
    padding:9px; margin-bottom:4px; text-align:left; color:var(--anno-text);
    background:#151915; border:1px solid #292f29; border-radius:3px; cursor:pointer;
}
.anno-model:last-child { margin-bottom:0; }
.anno-model:hover { border-color:#66705f; transform:translateX(2px); }
.anno-model-name { display:block; font-weight:700; overflow-wrap:anywhere; line-height:1.3; }
.anno-model-file { display:block; color:var(--anno-muted); font-size:10px; margin-top:4px; overflow-wrap:anywhere; }
.anno-favorite { color:var(--anno-accent); font-size:15px; }
.anno-empty { padding:35px 18px; color:var(--anno-muted); text-align:center; line-height:1.7; }
.anno-detail { flex:1; min-height:0; overflow:auto; }
.anno-detail-head {
    position:sticky; top:0; z-index:2; display:flex; align-items:flex-start; gap:8px;
    padding:12px; border-bottom:1px solid var(--anno-line); background:rgba(17,20,18,.97);
}
.anno-detail-title { flex:1; min-width:0; }
.anno-detail-title strong { display:block; font-size:14px; overflow-wrap:anywhere; }
.anno-detail-title small { display:block; color:var(--anno-muted); margin-top:3px; overflow-wrap:anywhere; }
.anno-form { padding:13px; }
.anno-field { margin-bottom:14px; }
.anno-labelrow { display:flex; align-items:center; justify-content:space-between; gap:8px; margin-bottom:6px; }
.anno-label { color:#b9c0b6; font-size:11px; font-weight:800; letter-spacing:.05em; }
.anno-hint { color:var(--anno-muted); font-size:10px; }
.anno-savebar { display:flex; align-items:center; justify-content:space-between; gap:8px; padding:10px 13px; border-top:1px solid var(--anno-line); background:#151915; }
.anno-status { color:var(--anno-muted); font-size:11px; }
.anno-status.error { color:#ff786f; }
.anno-status.saved { color:var(--anno-accent); }
.anno-prompts-head { display:flex; align-items:center; justify-content:space-between; margin:18px 0 8px; }
.anno-prompts-title { font-weight:900; letter-spacing:.06em; }
.anno-prompt { border:1px solid var(--anno-line); border-radius:3px; background:#151915; margin-bottom:7px; overflow:hidden; }
.anno-prompt-head { display:grid; grid-template-columns:auto 1fr auto auto; align-items:center; gap:6px; padding:7px; }
.anno-prompt-toggle { width:27px; height:27px; padding:0; color:var(--anno-accent); border:0; background:transparent; cursor:pointer; font-size:15px; }
.anno-prompt-title { min-width:0; height:29px; padding:0 7px; }
.anno-prompt-body { padding:0 8px 8px 41px; }
.anno-prompt-body .anno-textarea { min-height:105px; }
.anno-danger { color:#ff8d85; }
.anno-pathbox { margin-top:7px; padding:7px 9px; color:#aab2a7; background:#0c0f0d; border-left:2px solid var(--anno-accent); font:10px Consolas,monospace; overflow-wrap:anywhere; }
.anno-misc { flex:1; min-height:0; padding:13px; overflow:auto; }
.anno-misc-head { display:flex; align-items:center; justify-content:space-between; gap:8px; margin-bottom:8px; }
.anno-misc-title { font-size:16px; font-weight:850; }
.anno-misc-hint { margin-bottom:11px; color:var(--anno-muted); font-size:11px; line-height:1.5; }
.anno-misc-note { border:1px solid var(--anno-line); border-radius:3px; background:#151915; margin-bottom:7px; overflow:hidden; }
.anno-misc-note-head { display:grid; grid-template-columns:auto 1fr auto; align-items:center; gap:6px; padding:7px; }
.anno-misc-note-body { padding:0 8px 8px 41px; }
.anno-misc-note-body .anno-textarea { min-height:150px; }
`;

function injectStyles() {
    if (document.getElementById(STYLE_ID)) return;
    const style = document.createElement("style");
    style.id = STYLE_ID;
    style.textContent = CSS;
    document.head.appendChild(style);
}

function escapeHtml(value = "") {
    return String(value)
        .replaceAll("&", "&amp;").replaceAll("<", "&lt;")
        .replaceAll(">", "&gt;").replaceAll('"', "&quot;")
        .replaceAll("'", "&#039;");
}

function blankAnnotation() {
    return { alias:"", parameters:"", triggers:"", notes:"", favorite:false, prompts:[] };
}

function displayName(model) {
    return model.annotation?.alias?.trim() || model.stem;
}

function formatBytes(bytes) {
    const units = ["B", "KB", "MB", "GB", "TB"];
    let value = Number(bytes) || 0;
    let index = 0;
    while (value >= 1024 && index < units.length - 1) {
        value /= 1024;
        index += 1;
    }
    return `${value.toFixed(index > 1 ? 1 : 0)} ${units[index]}`;
}

function parseMiscNotes(raw) {
    if (!raw) return [];
    try {
        const data = JSON.parse(raw);
        if (data?.format === "ANNO_MISC_V1" && Array.isArray(data.notes)) {
            return data.notes.map((note) => ({
                id: String(note.id || crypto.randomUUID?.() || `${Date.now()}-${Math.random()}`),
                title: String(note.title || "未命名"),
                text: String(note.text || ""),
                collapsed: Boolean(note.collapsed),
            }));
        }
    } catch {
        // Legacy plain text becomes the first expandable note.
    }
    return [{
        id: crypto.randomUUID?.() || `${Date.now()}-${Math.random()}`,
        title: "杂事",
        text: String(raw),
        collapsed: false,
    }];
}

function serializeMiscNotes(notes) {
    return JSON.stringify({ format:"ANNO_MISC_V1", notes });
}

function makeTree(models, includeCategory) {
    const root = { key:"root", name:"root", folders:new Map(), models:[] };
    for (const model of models) {
        const parts = [];
        if (includeCategory) parts.push(CATEGORY_LABELS[model.category]);
        if (model.folder) parts.push(...model.folder.split("/").filter(Boolean));
        else parts.push("根目录");
        let node = root;
        let path = "";
        for (const part of parts) {
            path = path ? `${path}/${part}` : part;
            if (!node.folders.has(part)) {
                node.folders.set(part, { key:path, name:part, folders:new Map(), models:[] });
            }
            node = node.folders.get(part);
        }
        node.models.push(model);
    }
    return root;
}

function nodeCount(node) {
    let count = node.models.length;
    for (const child of node.folders.values()) count += nodeCount(child);
    return count;
}

function createNotebook(container) {
    const state = {
        models:[], roots:{}, counts:{}, miscNotes:[],
        category:"all", query:"", favoritesOnly:false,
        selectedId:null, expanded:new Set(), saveTimer:null,
        miscTimer:null, saving:false,
    };

    container.className = "anno-shell";
    const selectedModel = () => state.models.find((item) => item.id === state.selectedId);

    const setStatus = (text, kind = "") => {
        const status = container.querySelector(".anno-status");
        if (!status) return;
        status.textContent = text;
        status.className = `anno-status ${kind}`;
    };

    const saveModel = async (immediate = false) => {
        const model = selectedModel();
        if (!model) return;
        clearTimeout(state.saveTimer);
        const run = async () => {
            if (state.saving) return;
            state.saving = true;
            setStatus("保存中…");
            try {
                const response = await api.fetchApi("/annotool/annotation", {
                    method:"PUT", headers:{"Content-Type":"application/json"},
                    body:JSON.stringify({ id:model.id, annotation:model.annotation }),
                });
                const result = await response.json();
                if (!response.ok || !result.ok) throw new Error(result.error || `HTTP ${response.status}`);
                model.annotation = result.annotation;
                setStatus("已保存", "saved");
            } catch (error) {
                setStatus(`保存失败：${error.message}`, "error");
            } finally {
                state.saving = false;
            }
        };
        if (immediate) await run();
        else {
            setStatus("有未保存修改");
            state.saveTimer = setTimeout(run, 650);
        }
    };

    const saveMisc = async (immediate = false) => {
        clearTimeout(state.miscTimer);
        const run = async () => {
            setStatus("保存中…");
            try {
                const response = await api.fetchApi("/annotool/misc", {
                    method:"PUT", headers:{"Content-Type":"application/json"},
                    body:JSON.stringify({ text:serializeMiscNotes(state.miscNotes) }),
                });
                const result = await response.json();
                if (!response.ok || !result.ok) throw new Error(result.error || `HTTP ${response.status}`);
                setStatus("已保存到 user/ANNOtool", "saved");
            } catch (error) {
                setStatus(`保存失败：${error.message}`, "error");
            }
        };
        if (immediate) await run();
        else {
            setStatus("有未保存修改");
            state.miscTimer = setTimeout(run, 650);
        }
    };

    const copyText = async (text, message) => {
        try {
            await navigator.clipboard.writeText(text || "");
        } catch {
            const area = document.createElement("textarea");
            area.value = text || "";
            area.style.position = "fixed";
            area.style.opacity = "0";
            document.body.appendChild(area);
            area.select();
            document.execCommand("copy");
            area.remove();
        }
        setStatus(message, "saved");
    };

    const filteredModels = () => {
        const query = state.query.trim().toLocaleLowerCase();
        return state.models.filter((model) => {
            if (state.category !== "all" && model.category !== state.category) return false;
            if (state.favoritesOnly && !model.annotation?.favorite) return false;
            if (!query) return true;
            return [
                model.filename, model.relative_path, model.annotation?.alias,
                model.annotation?.triggers, model.annotation?.notes,
            ].join("\n").toLocaleLowerCase().includes(query);
        });
    };

    const tabsHtml = () => ["all","loras","unet","checkpoints","misc"].map((category) => {
        const count = category === "all" ? state.models.length
            : category === "misc" ? "" : (state.counts[category] || 0);
        return `<button class="anno-tab ${state.category === category ? "active" : ""}" data-category="${category}">
            ${CATEGORY_LABELS[category]}${count === "" ? "" : `<br>${count}`}
        </button>`;
    }).join("");

    const renderTreeNode = (node, queryActive) => {
        const open = queryActive || state.expanded.has(node.key);
        const children = [...node.folders.values()]
            .sort((a,b) => a.name.localeCompare(b.name, "zh-CN"))
            .map((child) => renderTreeNode(child, queryActive)).join("");
        const models = node.models
            .sort((a,b) => displayName(a).localeCompare(displayName(b), "zh-CN"))
            .map((model) => `
                <button class="anno-model" data-model-id="${escapeHtml(model.id)}">
                    <span>
                        <span class="anno-model-name">${escapeHtml(displayName(model))}</span>
                        <span class="anno-model-file">${escapeHtml(model.filename)} · ${formatBytes(model.size)}</span>
                    </span>
                    <span class="anno-favorite">${model.annotation?.favorite ? "★" : ""}</span>
                </button>
            `).join("");
        return `
            <div class="anno-folder-block">
                <button class="anno-folder-row" data-folder-key="${escapeHtml(node.key)}">
                    <span class="anno-folder-arrow">${open ? "▼" : "▶"}</span>
                    <span class="anno-folder-name">${escapeHtml(node.name)}</span>
                    <span class="anno-folder-count">${nodeCount(node)}</span>
                </button>
                ${open ? `<div class="anno-folder-children">${children}${models}</div>` : ""}
            </div>
        `;
    };

    const renderList = () => {
        const models = filteredModels();
        const tree = makeTree(models, state.category === "all");
        const rows = models.length
            ? [...tree.folders.values()].map((node) => renderTreeNode(node, Boolean(state.query.trim()))).join("")
            : `<div class="anno-empty">没有匹配的模型。<br>点击刷新重新扫描模型目录。</div>`;
        container.innerHTML = `
            <div class="anno-top">
                <div class="anno-brandline">
                    <div class="anno-brand"><b>ANNO</b> 记事本</div>
                    <div class="anno-count">${state.models.length} MODELS</div>
                </div>
                <div class="anno-toolbar">
                    <input class="anno-search" value="${escapeHtml(state.query)}" placeholder="搜索文件名、别名、触发词…">
                    <button class="anno-btn anno-btn-icon" data-action="refresh" title="重新扫描">↻</button>
                </div>
            </div>
            <div class="anno-tabs">${tabsHtml()}</div>
            <div class="anno-list"><div class="anno-tree">${rows}</div></div>
            <div class="anno-savebar">
                <span class="anno-status">数据保存在 user/ANNOtool</span>
                <button class="anno-btn ${state.favoritesOnly ? "anno-btn-accent" : ""}" data-action="favorites">
                    ${state.favoritesOnly ? "显示全部" : "只看 ★"}
                </button>
            </div>
        `;
    };

    const renderMisc = () => {
        const notes = state.miscNotes;
        container.innerHTML = `
            <div class="anno-top">
                <div class="anno-brandline">
                    <div class="anno-brand"><b>ANNO</b> 记事本</div>
                    <div class="anno-count">MISC NOTES</div>
                </div>
            </div>
            <div class="anno-tabs">${tabsHtml()}</div>
            <div class="anno-misc">
                <div class="anno-misc-head">
                    <div class="anno-misc-title">其他 / 杂事 · ${notes.length}</div>
                    <button class="anno-btn anno-btn-accent" data-action="add-misc">＋ 添加标签</button>
                </div>
                <div class="anno-misc-hint">点击小标签展开内容。标题和内容输入后自动保存。</div>
                ${notes.length ? notes.map((note, index) => `
                    <div class="anno-misc-note" data-misc-id="${escapeHtml(note.id)}">
                        <div class="anno-misc-note-head">
                            <button class="anno-prompt-toggle" data-action="toggle-misc" data-index="${index}">${note.collapsed ? "▶" : "▼"}</button>
                            <input class="anno-input anno-prompt-title" data-misc-field="title" data-index="${index}" value="${escapeHtml(note.title)}" placeholder="标签名称">
                            <button class="anno-btn anno-danger" data-action="delete-misc" data-index="${index}">×</button>
                        </div>
                        ${note.collapsed ? "" : `<div class="anno-misc-note-body">
                            <textarea class="anno-textarea" data-misc-field="text" data-index="${index}" placeholder="在这里记录内容…">${escapeHtml(note.text)}</textarea>
                        </div>`}
                    </div>
                `).join("") : `<div class="anno-empty">还没有杂事标签。点击“＋ 添加标签”创建。</div>`}
            </div>
            <div class="anno-savebar">
                <span class="anno-status">数据保存在 user/ANNOtool</span>
                <button class="anno-btn anno-btn-accent" data-action="save-misc">立即保存</button>
            </div>
        `;
    };

    const renderDetail = () => {
        const model = selectedModel();
        if (!model) return renderList();
        model.annotation ||= blankAnnotation();
        const annotation = model.annotation;
        const prompts = annotation.prompts || [];
        container.innerHTML = `
            <div class="anno-detail">
                <div class="anno-detail-head">
                    <button class="anno-btn anno-btn-icon" data-action="back" title="返回">←</button>
                    <div class="anno-detail-title">
                        <strong>${escapeHtml(displayName(model))}</strong>
                        <small>${escapeHtml(CATEGORY_LABELS[model.category])} · ${formatBytes(model.size)}</small>
                    </div>
                    <button class="anno-btn anno-btn-icon" data-action="favorite" title="收藏">${annotation.favorite ? "★" : "☆"}</button>
                </div>
                <div class="anno-form">
                    <div class="anno-field">
                        <div class="anno-labelrow"><span class="anno-label">显示别名</span><span class="anno-hint">不修改真实文件名</span></div>
                        <input class="anno-input" data-field="alias" value="${escapeHtml(annotation.alias)}" placeholder="例如：动漫线稿增强">
                        <div class="anno-pathbox">${escapeHtml(model.relative_path)}</div>
                    </div>
                    <div class="anno-field">
                        <div class="anno-labelrow"><span class="anno-label">模型参数</span></div>
                        <textarea class="anno-textarea" data-field="parameters" placeholder="权重、步数、CFG、采样器、分辨率等">${escapeHtml(annotation.parameters)}</textarea>
                    </div>
                    <div class="anno-field">
                        <div class="anno-labelrow"><span class="anno-label">触发词</span><button class="anno-btn" data-action="copy-triggers">一键复制</button></div>
                        <textarea class="anno-textarea" data-field="triggers" placeholder="trigger words, style name, character name">${escapeHtml(annotation.triggers)}</textarea>
                    </div>
                    <div class="anno-field">
                        <div class="anno-labelrow"><span class="anno-label">备注</span></div>
                        <textarea class="anno-textarea" data-field="notes" placeholder="用途、搭配模型、踩坑记录…">${escapeHtml(annotation.notes)}</textarea>
                    </div>
                    <div class="anno-prompts-head">
                        <span class="anno-prompts-title">提示词库 · ${prompts.length}</span>
                        <button class="anno-btn anno-btn-accent" data-action="add-prompt">＋ 添加提示词</button>
                    </div>
                    <div class="anno-prompts">
                        ${prompts.length ? prompts.map((prompt,index) => `
                            <div class="anno-prompt" data-prompt-id="${escapeHtml(prompt.id)}">
                                <div class="anno-prompt-head">
                                    <button class="anno-prompt-toggle" data-action="toggle-prompt">${prompt.collapsed ? "▶" : "▼"}</button>
                                    <input class="anno-input anno-prompt-title" data-prompt-field="title" data-index="${index}" value="${escapeHtml(prompt.title)}" placeholder="提示词标题">
                                    <button class="anno-btn" data-action="copy-prompt" data-index="${index}">复制</button>
                                    <button class="anno-btn anno-danger" data-action="delete-prompt" data-index="${index}">×</button>
                                </div>
                                ${prompt.collapsed ? "" : `<div class="anno-prompt-body">
                                    <textarea class="anno-textarea" data-prompt-field="text" data-index="${index}" placeholder="在这里写提示词…">${escapeHtml(prompt.text)}</textarea>
                                </div>`}
                            </div>
                        `).join("") : `<div class="anno-empty">还没有提示词。点击“＋ 添加提示词”创建。</div>`}
                    </div>
                </div>
            </div>
            <div class="anno-savebar">
                <span class="anno-status">数据保存在 user/ANNOtool</span>
                <button class="anno-btn anno-btn-accent" data-action="save">立即保存</button>
            </div>
        `;
    };

    const render = () => {
        if (state.selectedId) renderDetail();
        else if (state.category === "misc") renderMisc();
        else renderList();
    };

    const load = async () => {
        container.innerHTML = `<div class="anno-empty">正在扫描模型目录…</div>`;
        try {
            const response = await api.fetchApi("/annotool/models", { cache:"no-store" });
            const result = await response.json();
            if (!response.ok) throw new Error(result.error || `HTTP ${response.status}`);
            state.models = result.models || [];
            state.roots = result.roots || {};
            state.counts = result.counts || {};
            state.miscNotes = parseMiscNotes(result.misc?.text || "");
            if (state.selectedId && !selectedModel()) state.selectedId = null;
            render();
        } catch (error) {
            container.innerHTML = `<div class="anno-empty">ANNOtool 加载失败<br>${escapeHtml(error.message)}<br><br>请检查 ComfyUI 控制台。</div>`;
        }
    };

    container.addEventListener("input", (event) => {
        const target = event.target;
        if (target.classList.contains("anno-search")) {
            state.query = target.value;
            renderList();
            const search = container.querySelector(".anno-search");
            search?.focus();
            search?.setSelectionRange(state.query.length, state.query.length);
            return;
        }
        if (target.dataset.miscField) {
            const note = state.miscNotes[Number(target.dataset.index)];
            if (!note) return;
            note[target.dataset.miscField] = target.value;
            saveMisc();
            return;
        }
        const model = selectedModel();
        if (!model) return;
        if (target.dataset.field) {
            model.annotation[target.dataset.field] = target.value;
            saveModel();
        } else if (target.dataset.promptField) {
            const prompt = model.annotation.prompts[Number(target.dataset.index)];
            if (prompt) {
                prompt[target.dataset.promptField] = target.value;
                saveModel();
            }
        }
    });

    container.addEventListener("click", async (event) => {
        const button = event.target.closest("button");
        if (!button) return;
        if (button.dataset.category) {
            if (state.category === "misc") await saveMisc(true);
            state.category = button.dataset.category;
            state.selectedId = null;
            render();
            return;
        }
        if (button.dataset.folderKey) {
            const key = button.dataset.folderKey;
            state.expanded.has(key) ? state.expanded.delete(key) : state.expanded.add(key);
            renderList();
            return;
        }
        if (button.dataset.modelId) {
            state.selectedId = button.dataset.modelId;
            renderDetail();
            return;
        }
        const action = button.dataset.action;
        const model = selectedModel();
        if (action === "refresh") return load();
        if (action === "back") {
            await saveModel(true);
            state.selectedId = null;
            renderList();
        } else if (action === "favorite" && model) {
            model.annotation.favorite = !model.annotation.favorite;
            await saveModel(true);
            renderDetail();
        } else if (action === "favorites") {
            state.favoritesOnly = !state.favoritesOnly;
            renderList();
        } else if (action === "copy-triggers" && model) {
            copyText(model.annotation.triggers, "触发词已复制");
        } else if (action === "save") {
            await saveModel(true);
        } else if (action === "save-misc") {
            await saveMisc(true);
        } else if (action === "add-misc") {
            state.miscNotes.push({
                id:crypto.randomUUID?.() || `${Date.now()}-${Math.random()}`,
                title:`杂事 ${state.miscNotes.length + 1}`,
                text:"",
                collapsed:false,
            });
            renderMisc();
            saveMisc();
        } else if (action === "toggle-misc") {
            const note = state.miscNotes[Number(button.dataset.index)];
            if (note) {
                note.collapsed = !note.collapsed;
                renderMisc();
                saveMisc();
            }
        } else if (action === "delete-misc") {
            state.miscNotes.splice(Number(button.dataset.index), 1);
            renderMisc();
            saveMisc();
        } else if (action === "add-prompt" && model) {
            model.annotation.prompts.push({
                id:crypto.randomUUID?.() || `${Date.now()}-${Math.random()}`,
                title:`提示词 ${model.annotation.prompts.length + 1}`,
                text:"", collapsed:false,
            });
            renderDetail();
            saveModel();
        } else if (action === "toggle-prompt" && model) {
            const holder = button.closest(".anno-prompt");
            const prompt = model.annotation.prompts.find((item) => item.id === holder?.dataset.promptId);
            if (prompt) {
                prompt.collapsed = !prompt.collapsed;
                renderDetail();
                saveModel();
            }
        } else if (action === "copy-prompt" && model) {
            const prompt = model.annotation.prompts[Number(button.dataset.index)];
            if (prompt) copyText(prompt.text, "提示词已复制");
        } else if (action === "delete-prompt" && model) {
            model.annotation.prompts.splice(Number(button.dataset.index), 1);
            renderDetail();
            saveModel();
        }
    });

    load();
}

app.registerExtension({
    name:"ANNOtool.ModelNotebook",
    setup() {
        injectStyles();
        if (!app.extensionManager?.registerSidebarTab) {
            console.error("[ANNOtool] 当前 ComfyUI 前端不支持 registerSidebarTab");
            return;
        }
        app.extensionManager.registerSidebarTab({
            id:TAB_ID,
            icon:"pi pi-book",
            title:"anno记事本",
            tooltip:"模型资料和杂事记录",
            type:"custom",
            render:(element) => createNotebook(element),
        });
    },
});
