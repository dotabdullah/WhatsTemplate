/**
 * WA WhatsTemplate v3.4
 * Quick Bar favorites, hover preview, better resilience
 */

(function () {
  if (window.__WA_TPL_LOADED__) return;
  window.__WA_TPL_LOADED__ = true;
  if (window !== window.top) return;

  window.__WA_TPL_INSERTING__ = false;
  let lastHash = "";
  let lastTime = 0;
  let panelOpen = false;
  let selectedIndex = -1;
  let lastInsertedText = null;
  let composerFailCount = 0;

  let cachedTemplates = [];
  let cachedSettings = {
    myName: "", signature: "", appendSignature: false,
    darkMode: false, fabPosition: "right", customVars: {},
    quickBarEnabled: true, density: "comfortable"
  };

  chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
    if (message.action === "insertTemplate") {
      const now = Date.now();
      const hash = simpleHash(message.body || "");
      if (window.__WA_TPL_INSERTING__ || (hash === lastHash && now - lastTime < 5000)) {
        sendResponse({ success: false, reason: "blocked" });
        return true;
      }
      window.__WA_TPL_INSERTING__ = true;
      lastHash = hash;
      lastTime = now;

      const success = doSingleInsert(
        message.body,
        message.myName || "",
        message.signature || "",
        !!message.appendSignature,
        !!message.sendAfter
      );
      setTimeout(() => { window.__WA_TPL_INSERTING__ = false; }, 4000);
      sendResponse({ success });
      return true;
    }

    if (message.action === "undoLastInsert") {
      sendResponse({ success: undoLastInsert() });
      return true;
    }

    if (message.action === "refreshTemplates") {
      loadTemplatesFromStorage();
      sendResponse({ ok: true });
      return true;
    }

    if (message.action === "openPanel") {
      openPanel();
      sendResponse({ ok: true });
      return true;
    }

    if (message.action === "updateFabPosition") {
      applyFabPosition(message.position || "right");
      sendResponse({ ok: true });
      return true;
    }

    if (message.action === "updateQuickBar") {
      cachedSettings.quickBarEnabled = message.enabled !== false;
      updateQuickBar();
      sendResponse({ ok: true });
      return true;
    }
  });

  function simpleHash(str) {
    let h = 0;
    for (let i = 0; i < str.length; i++) h = (Math.imul(31, h) + str.charCodeAt(i)) | 0;
    return h;
  }

  async function loadTemplatesFromStorage() {
    try {
      const data = await chrome.storage.sync.get({
        templates: [],
        settings: {
          myName: "", signature: "", appendSignature: false,
          darkMode: false, fabPosition: "right", customVars: {},
          quickBarEnabled: true, density: "comfortable"
        }
      });
      cachedTemplates = data.templates || [];
      cachedSettings = Object.assign(cachedSettings, data.settings || {});
      applyFabPosition(cachedSettings.fabPosition || "right");
      renderPanelList();
      updateQuickBar();
    } catch (e) {}
  }

  function getContactName() {
    const selectors = [
      "#main header span[title]",
      "#main header [data-testid='conversation-info-header-chat-title']",
      "#main header span[dir='auto']",
      "header span[title]"
    ];
    for (const sel of selectors) {
      const el = document.querySelector(sel);
      if (el) {
        let name = (el.getAttribute("title") || el.textContent || "").trim().replace(/\s+/g, " ");
        if (name.length > 1 && !/^\d{1,2}:\d{2}/.test(name) && name.toLowerCase() !== "you") return name;
      }
    }
    return "";
  }

  function findComposer() {
    const selectors = [
      "div[contenteditable='true'][data-tab='10']",
      "div[contenteditable='true'][data-tab='1']",
      "#main footer div[contenteditable='true']",
      "footer div[contenteditable='true'][role='textbox']",
      "div[contenteditable='true'][data-lexical-editor='true']",
      "div[contenteditable='true'][data-tab]"
    ];
    for (const sel of selectors) {
      const el = document.querySelector(sel);
      if (el) {
        composerFailCount = 0;
        return el;
      }
    }
    composerFailCount++;
    return null;
  }

  function formatDate() {
    return new Date().toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric" });
  }
  function formatTime() {
    return new Date().toLocaleTimeString(undefined, { hour: "2-digit", minute: "2-digit" });
  }

  function expandNested(text, depth = 0) {
    if (depth > 5) return text;
    return text.replace(/\{\{\s*([^}]+?)\s*\}\}/g, (m, title) => {
      const found = cachedTemplates.find(t => t.title.toLowerCase() === title.trim().toLowerCase());
      return found ? expandNested(found.body, depth + 1) : m;
    });
  }

  function resolveVariables(text, myName = "") {
    let result = text
      .replace(/\{name\}/gi, getContactName() || "there")
      .replace(/\{date\}/gi, formatDate())
      .replace(/\{time\}/gi, formatTime())
      .replace(/\{myname\}/gi, myName || cachedSettings.myName || "Me");

    const custom = cachedSettings.customVars || {};
    Object.keys(custom).forEach(key => {
      result = result.replace(new RegExp(`\\{${key}\\}`, "gi"), custom[key] || "");
    });
    return result;
  }

  function doSingleInsert(rawBody, myName = "", signature = "", appendSignature = false, sendAfter = false) {
    const composer = findComposer();
    if (!composer) {
      if (composerFailCount > 3) {
        alert("WhatsApp Web may have updated. Please refresh the page or update the extension if the problem continues.");
      } else {
        alert("Message box not found. Please open a chat first.");
      }
      return false;
    }

    let text = expandNested(rawBody || "");
    text = resolveVariables(text, myName);

    if (appendSignature && (signature || cachedSettings.signature)) {
      text = text.trimEnd() + "\n\n" + (signature || cachedSettings.signature);
    }
    text = text.replace(/\r\n/g, "\n").replace(/\r/g, "\n");
    lastInsertedText = text;

    composer.focus();
    const sel = window.getSelection();
    const range = document.createRange();
    range.selectNodeContents(composer);
    sel.removeAllRanges();
    sel.addRange(range);
    document.execCommand("delete", false, null);

    try {
      const dt = new DataTransfer();
      dt.setData("text/plain", text);
      const pasteEvent = new ClipboardEvent("paste", {
        clipboardData: dt, bubbles: true, cancelable: true
      });
      composer.dispatchEvent(pasteEvent);
    } catch (err) {
      document.execCommand("insertText", false, text);
    }

    try {
      const endRange = document.createRange();
      endRange.selectNodeContents(composer);
      endRange.collapse(false);
      sel.removeAllRanges();
      sel.addRange(endRange);
    } catch (e) {}

    if (sendAfter) {
      setTimeout(() => {
        const sendBtn = document.querySelector(
          'button[aria-label="Send"], span[data-icon="send"], [data-testid="send"], button[data-tab="11"]'
        );
        if (sendBtn) sendBtn.click();
      }, 350);
    }
    return true;
  }

  function undoLastInsert() {
    const composer = findComposer();
    if (!composer) return false;
    composer.focus();
    const sel = window.getSelection();
    const range = document.createRange();
    range.selectNodeContents(composer);
    sel.removeAllRanges();
    sel.addRange(range);
    document.execCommand("delete", false, null);
    lastInsertedText = null;
    return true;
  }

  function setupSnippetListener() {
    document.addEventListener("keydown", (e) => {
      if (e.key !== " " && e.key !== "Enter") return;
      if (window.__WA_TPL_INSERTING__) return;
      const composer = findComposer();
      if (!composer || document.activeElement !== composer) return;

      const text = composer.innerText || composer.textContent || "";
      const match = text.match(/(?:^|\s)([\/!][\w-]{2,20})$/);
      if (!match) return;

      const trigger = match[1].toLowerCase();
      const tpl = cachedTemplates.find(t => t.snippet && t.snippet.toLowerCase() === trigger);
      if (!tpl) return;

      e.preventDefault();
      e.stopPropagation();

      window.__WA_TPL_INSERTING__ = true;
      lastHash = simpleHash(tpl.body);
      lastTime = Date.now();
      doSingleInsert(tpl.body, cachedSettings.myName, cachedSettings.signature, cachedSettings.appendSignature);
      setTimeout(() => { window.__WA_TPL_INSERTING__ = false; }, 4000);
    }, true);
  }

  function applyFabPosition(pos) {
    const fab = document.getElementById("wa-tpl-fab");
    const panel = document.getElementById("wa-tpl-panel");
    if (!fab) return;
    fab.classList.remove("pos-right", "pos-left", "pos-bottom");
    if (panel) panel.classList.remove("pos-right", "pos-left", "pos-bottom");
    const position = pos || "right";
    fab.classList.add(`pos-${position}`);
    if (panel) panel.classList.add(`pos-${position}`);
  }

  // ---------- Quick Reply Bar (lightweight, no unnecessary rebuilds) ----------
  let lastQuickBarKey = "";
  function updateQuickBar() {
    let bar = document.getElementById("wa-tpl-quickbar");
    if (!cachedSettings.quickBarEnabled) {
      if (bar) bar.classList.add("hidden");
      return;
    }
    if (!findComposer()) {
      if (bar) bar.classList.add("hidden");
      return;
    }

    const items = cachedTemplates.slice().sort((a, b) => {
      if (a.quickBar && !b.quickBar) return -1;
      if (!a.quickBar && b.quickBar) return 1;
      if (a.pinned && !b.pinned) return -1;
      if (!a.pinned && b.pinned) return 1;
      return (b.useCount || 0) - (a.useCount || 0) || (b.lastUsed || 0) - (a.lastUsed || 0);
    }).slice(0, 6);

    if (items.length === 0) {
      if (bar) bar.classList.add("hidden");
      return;
    }

    const key = items.map(t => t.id + ":" + (t.title || "")).join("|");
    if (bar && !bar.classList.contains("hidden") && key === lastQuickBarKey) return;
    lastQuickBarKey = key;

    if (!bar) {
      bar = document.createElement("div");
      bar.id = "wa-tpl-quickbar";
      document.body.appendChild(bar);
    }
    bar.classList.remove("hidden");
    bar.innerHTML = items.map(t =>
      '<button class="wa-tpl-qb-btn' + (t.quickBar || t.pinned ? ' pinned' : '') + '" data-id="' + t.id + '" title="' + escapeHtml(t.title) + '">' +
      escapeHtml(t.title.length > 16 ? t.title.slice(0, 14) + "…" : t.title) +
      '</button>'
    ).join("");

    bar.querySelectorAll(".wa-tpl-qb-btn").forEach(btn => {
      btn.addEventListener("click", () => {
        if (window.__WA_TPL_INSERTING__) return;
        const tpl = cachedTemplates.find(t => t.id === btn.dataset.id);
        if (!tpl) return;
        window.__WA_TPL_INSERTING__ = true;
        lastHash = simpleHash(tpl.body);
        lastTime = Date.now();
        doSingleInsert(tpl.body, cachedSettings.myName, cachedSettings.signature, cachedSettings.appendSignature);
        setTimeout(() => { window.__WA_TPL_INSERTING__ = false; }, 4000);
      });
    });
  }

  function createFloatingUI() {
    if (document.getElementById("wa-tpl-fab")) return;

    const fab = document.createElement("button");
    fab.id = "wa-tpl-fab";
    fab.title = "WhatsTemplate";
    fab.innerHTML = "📝";
    fab.classList.add("pos-right");
    fab.addEventListener("click", togglePanel);
    document.body.appendChild(fab);

    const panel = document.createElement("div");
    panel.id = "wa-tpl-panel";
    panel.classList.add("pos-right");
    panel.innerHTML = `
      <div id="wa-tpl-panel-header">
        <span>Templates</span>
        <div style="display:flex;gap:6px;align-items:center;">
          <button id="wa-tpl-undo" title="Undo last insert">↩️</button>
          <button id="wa-tpl-close">×</button>
        </div>
      </div>
      <div id="wa-tpl-panel-search">
        <input type="text" id="wa-tpl-search" placeholder="Search templates..." />
      </div>
      <div id="wa-tpl-panel-list"></div>
      <div id="wa-tpl-panel-footer">↑↓ navigate • Enter insert • E edit</div>
    `;
    document.body.appendChild(panel);

    document.getElementById("wa-tpl-close").addEventListener("click", closePanel);
    document.getElementById("wa-tpl-undo").addEventListener("click", () => undoLastInsert());
    document.getElementById("wa-tpl-search").addEventListener("input", (e) => {
      selectedIndex = -1;
      renderPanelList(e.target.value);
    });
    document.getElementById("wa-tpl-search").addEventListener("keydown", handlePanelKeydown);
    panel.addEventListener("keydown", handlePanelKeydown);

    document.addEventListener("click", (e) => {
      if (panelOpen && !e.target.closest("#wa-tpl-panel") && !e.target.closest("#wa-tpl-fab")) {
        closePanel();
      }
    });

    applyFabPosition(cachedSettings.fabPosition || "right");
  }

  function handlePanelKeydown(e) {
    if (!panelOpen) return;
    const items = document.querySelectorAll("#wa-tpl-panel-list .wa-tpl-item");
    if (!items.length) return;

    if (e.key === "ArrowDown") {
      e.preventDefault();
      selectedIndex = Math.min(selectedIndex + 1, items.length - 1);
      updateSelection(items);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      selectedIndex = Math.max(selectedIndex - 1, 0);
      updateSelection(items);
    } else if (e.key === "Enter") {
      e.preventDefault();
      if (selectedIndex >= 0 && items[selectedIndex]) items[selectedIndex].click();
    } else if (e.key === "e" || e.key === "E") {
      if (selectedIndex >= 0 && items[selectedIndex]) {
        e.preventDefault();
        chrome.runtime.sendMessage({ action: "openEdit", templateId: items[selectedIndex].dataset.id }).catch(() => {});
        closePanel();
      }
    } else if (e.key === "Escape") {
      closePanel();
    }
  }

  function updateSelection(items) {
    items.forEach((el, i) => {
      el.classList.toggle("selected", i === selectedIndex);
      if (i === selectedIndex) el.scrollIntoView({ block: "nearest" });
    });
  }

  function openPanel() {
    const panel = document.getElementById("wa-tpl-panel");
    if (!panel) return;
    panelOpen = true;
    panel.classList.add("open");
    selectedIndex = -1;
    loadTemplatesFromStorage();
    const search = document.getElementById("wa-tpl-search");
    search.value = "";
    search.focus();
  }

  function closePanel() {
    const panel = document.getElementById("wa-tpl-panel");
    if (panel) panel.classList.remove("open");
    panelOpen = false;
    selectedIndex = -1;
  }

  function togglePanel() {
    if (panelOpen) closePanel();
    else openPanel();
  }

  function renderPanelList(query = "") {
    const list = document.getElementById("wa-tpl-panel-list");
    if (!list) return;

    let items = cachedTemplates.slice();
    if (query) {
      const q = query.toLowerCase();
      items = items.filter(t =>
        t.title.toLowerCase().includes(q) ||
        (t.body || "").toLowerCase().includes(q) ||
        (t.category || "").toLowerCase().includes(q) ||
        (t.folder || "").toLowerCase().includes(q) ||
        (t.snippet || "").toLowerCase().includes(q) ||
        (t.notes || "").toLowerCase().includes(q)
      );
    }

    items.sort((a, b) => {
      if (a.pinned && !b.pinned) return -1;
      if (!a.pinned && b.pinned) return 1;
      return (b.lastUsed || 0) - (a.lastUsed || 0) || (b.updated || 0) - (a.updated || 0);
    });

    if (items.length === 0) {
      list.innerHTML = `<div style="padding:20px;text-align:center;color:#667781;font-size:13px;">No templates</div>`;
      return;
    }

    list.innerHTML = items.map((t, i) => `
      <div class="wa-tpl-item ${i === selectedIndex ? "selected" : ""}" data-id="${t.id}" data-index="${i}">
        <div class="wa-tpl-item-title">
          ${t.pinned ? "★ " : ""}${escapeHtml(t.title)}
          ${t.snippet ? `<span class="wa-tpl-snippet">${escapeHtml(t.snippet)}</span>` : ""}
          ${t.folder ? `<span class="wa-tpl-item-cat" style="background:#dbeafe;color:#1e40af;">${escapeHtml(t.folder)}</span>` : ""}
          ${t.category ? `<span class="wa-tpl-item-cat">${escapeHtml(t.category)}</span>` : ""}
        </div>
        <div class="wa-tpl-item-preview">${escapeHtml(t.body)}</div>
        ${t.notes ? `<div class="wa-tpl-notes">${escapeHtml(t.notes)}</div>` : ""}
        <div class="wa-tpl-actions">
          <button class="wa-tpl-edit-btn" data-id="${t.id}" title="Quick Edit">✏️</button>
        </div>
      </div>
    `).join("");

    list.querySelectorAll(".wa-tpl-item").forEach(el => {
      el.addEventListener("click", (e) => {
        if (e.target.closest(".wa-tpl-edit-btn")) return;
        if (window.__WA_TPL_INSERTING__) return;
        const tpl = cachedTemplates.find(t => t.id === el.dataset.id);
        if (!tpl) return;
        window.__WA_TPL_INSERTING__ = true;
        lastHash = simpleHash(tpl.body);
        lastTime = Date.now();
        doSingleInsert(tpl.body, cachedSettings.myName, cachedSettings.signature, cachedSettings.appendSignature);
        setTimeout(() => { window.__WA_TPL_INSERTING__ = false; }, 4000);
        closePanel();
      });
    });

    list.querySelectorAll(".wa-tpl-edit-btn").forEach(btn => {
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        chrome.runtime.sendMessage({ action: "openEdit", templateId: btn.dataset.id }).catch(() => {});
        closePanel();
      });
    });
  }

  function escapeHtml(str) {
    const d = document.createElement("div");
    d.textContent = str || "";
    return d.innerHTML;
  }

  function init() {
    createFloatingUI();
    loadTemplatesFromStorage();
    setupSnippetListener();
    updateQuickBar();

    // Debounced, rare checks only — WhatsApp DOM mutates constantly
    let rafPending = false;
    let lastCheck = 0;
    const observer = new MutationObserver(() => {
      const now = Date.now();
      if (now - lastCheck < 2000) return; // throttle 2s
      if (rafPending) return;
      rafPending = true;
      requestAnimationFrame(() => {
        rafPending = false;
        lastCheck = Date.now();
        if (!document.getElementById("wa-tpl-fab")) createFloatingUI();
        updateQuickBar();
      });
    });
    // Observe only childList on body — no subtree (huge win)
    try {
      observer.observe(document.body, { childList: true, subtree: false });
    } catch (e) {}

    // Light fallback every 15s (not 3s)
    setInterval(() => {
      if (!document.getElementById("wa-tpl-fab")) createFloatingUI();
      updateQuickBar();
    }, 15000);

    // React to storage changes instead of polling
    if (chrome.storage && chrome.storage.onChanged) {
      chrome.storage.onChanged.addListener((changes, area) => {
        if (area !== "sync") return;
        if (changes.templates || changes.settings) {
          loadTemplatesFromStorage().then(() => {
            lastQuickBarKey = "";
            updateQuickBar();
          });
        }
      });
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    setTimeout(init, 1500);
  }
})();
