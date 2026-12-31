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
    if (message.action === "getContactInfo") {
      sendResponse({
        name: getContactName() || "",
        phone: getContactPhone() || ""
      });
      return true;
    }

    if (message.action === "checkAlreadySent") {
      confirmIfAlreadySent(message.templateId || "", message.templateTitle || "")
        .then((ok) => sendResponse({ ok, name: getContactName() || "" }))
        .catch(() => sendResponse({ ok: true }));
      return true;
    }

    if (message.action === "insertTemplate") {
      handleInsertWithTracking(message).then((success) => {
        sendResponse({ success });
      });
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
    const preferred = [
      "#main header [data-testid='conversation-info-header-chat-title']",
      "#main header [data-testid='conversation-info-header'] span[title]",
      "#main header span[title]",
      "#main header h1",
      "#main header span[dir='auto']",
      "header span[title]"
    ];
    for (const sel of preferred) {
      const el = document.querySelector(sel);
      if (!el) continue;
      let name = (el.getAttribute("title") || el.textContent || "").trim().replace(/\s+/g, " ");
      // skip timestamps, status, "you"
      if (name.length < 2) continue;
      if (/^\d{1,2}:\d{2}/.test(name)) continue;
      if (/^(you|online|typing|click here)/i.test(name)) continue;
      if (name.length > 80) name = name.slice(0, 80);
      return name;
    }
    return "";
  }

  function normalizeName(name) {
    return (name || "")
      .toLowerCase()
      .replace(/\s+/g, " ")
      .replace(/[^\p{L}\p{N}\s+]/gu, "")
      .trim();
  }

  function normalizePhone(phone) {
    return (phone || "").replace(/\D/g, "");
  }

  function contactsMatch(a, b) {
    const na = normalizeName(a && a.name);
    const nb = normalizeName(b && b.name);
    if (na && nb && na === nb) return true;
    // partial name match (first word) when long
    if (na && nb && na.split(" ")[0] === nb.split(" ")[0] && na.split(" ")[0].length >= 3) {
      // only if one contains the other
      if (na.includes(nb) || nb.includes(na)) return true;
    }
    const pa = normalizePhone(a && a.phone);
    const pb = normalizePhone(b && b.phone);
    if (pa.length >= 7 && pb.length >= 7 && pa.slice(-10) === pb.slice(-10)) return true;
    return false;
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


  function getContactPhone() {
    // Best-effort: sometimes visible in header subtitle or info
    const sels = [
      "#main header span[dir='auto']",
      "#main header [data-testid='conversation-info-header'] span"
    ];
    for (const sel of sels) {
      const nodes = document.querySelectorAll(sel);
      for (const el of nodes) {
        const t = (el.textContent || "").trim();
        if (/^\+?\d[\d\s\-]{6,}$/.test(t)) return t.replace(/\s+/g, " ");
      }
    }
    return "";
  }

  function contactKey(name, phone) {
    return (phone || name || "").trim().toLowerCase();
  }

  function loadRecipients() {
    return new Promise((resolve) => {
      chrome.storage.local.get({ templateRecipients: {} }, (data) => {
        resolve(data.templateRecipients || {});
      });
    });
  }

  function saveRecipients(map) {
    return new Promise((resolve) => {
      chrome.storage.local.set({ templateRecipients: map }, resolve);
    });
  }

  async function getRecipientsForTemplate(templateId) {
    if (!templateId) return [];
    const map = await loadRecipients();
    return Array.isArray(map[templateId]) ? map[templateId] : [];
  }

  async function recordTemplateRecipient(templateId, templateTitle) {
    if (!templateId) return;
    const name = getContactName();
    if (!name) return;
    const phone = getContactPhone();
    const map = await loadRecipients();
    const list = Array.isArray(map[templateId]) ? map[templateId] : [];
    const existing = list.findIndex((r) => contactsMatch(r, { name, phone }));
    const entry = {
      name,
      phone: phone || "",
      at: Date.now(),
      title: templateTitle || ""
    };
    if (existing >= 0) list[existing] = entry;
    else list.push(entry);
    // cap per template
    if (list.length > 500) list.splice(0, list.length - 500);
    map[templateId] = list;
    await saveRecipients(map);

    // also chat history
    chrome.storage.local.get({ chatHistory: {} }, (data) => {
      const hist = data.chatHistory || {};
      hist[name] = { templateId, title: templateTitle || "Template", at: Date.now() };
      chrome.storage.local.set({ chatHistory: hist });
    });
  }

  async function confirmIfAlreadySent(templateId, templateTitle) {
    if (!templateId) return true;
    const name = getContactName();
    if (!name) return true;
    const phone = getContactPhone();
    const list = await getRecipientsForTemplate(templateId);
    const match = list.find((r) => contactsMatch(r, { name, phone }));
    if (!match) return true;

    const when = match.at ? new Date(match.at).toLocaleString() : "earlier";
    const others = list
      .filter((r) => contactKey(r.name, r.phone) !== key)
      .slice(0, 15)
      .map((r) => "• " + r.name + (r.phone ? " (" + r.phone + ")" : ""))
      .join("\n");

    let msg =
      "You already sent this template to this chat.\n\n" +
      "Template: " + (templateTitle || "Template") + "\n" +
      "Contact: " + name + (phone ? " · " + phone : "") + "\n" +
      "Last sent: " + when + "\n\n";

    if (list.length > 1) {
      msg +=
        "This template was also used with " + list.length + " contact(s) total";
      if (others) msg += ":\n" + others + (list.length > 16 ? "\n• …" : "");
      msg += "\n\n";
    }

    msg += "Send again anyway?";
    return confirm(msg);
  }

  
  async function loadImageForTemplate(templateId) {
    if (!templateId) return null;
    try {
      const data = await chrome.storage.local.get({ templateImages: {} });
      return (data.templateImages || {})[templateId] || null;
    } catch (e) {
      return null;
    }
  }

  /** Force a clear photo-sized JPEG so WhatsApp does not treat it as a sticker */
  async function ensurePhotoFile(dataUrl, filename) {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => {
        const MIN_LONG = 1000;  // stickers are typically ≤512
        const MAX_LONG = 1920;
        let w = img.width;
        let h = img.height;
        const longSide = Math.max(w, h) || 1;
        let scale = 1;
        if (longSide < MIN_LONG) scale = MIN_LONG / longSide;
        else if (longSide > MAX_LONG) scale = MAX_LONG / longSide;
        w = Math.max(1, Math.round(w * scale));
        h = Math.max(1, Math.round(h * scale));
        // Prefer landscape-ish non-square when upscaling tiny squares (sticker heuristic)
        if (w === h && w <= 512) {
          w = 1200;
          h = 900;
        }
        const canvas = document.createElement("canvas");
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext("2d");
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(0, 0, w, h);
        // center draw if we forced non-square canvas for tiny square source
        if (img.width === img.height && w !== h) {
          const side = Math.min(w, h);
          const ox = Math.round((w - side) / 2);
          const oy = Math.round((h - side) / 2);
          ctx.drawImage(img, ox, oy, side, side);
        } else {
          ctx.drawImage(img, 0, 0, w, h);
        }
        const out = canvas.toDataURL("image/jpeg", 0.9);
        const parts = out.split(",");
        const bin = atob(parts[1] || "");
        const arr = new Uint8Array(bin.length);
        for (let i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i);
        const file = new File([arr], (filename || "photo").replace(/\.[^.]+$/, "") + ".jpg", {
          type: "image/jpeg",
          lastModified: Date.now()
        });
        resolve(file);
      };
      img.onerror = () => reject(new Error("Invalid image"));
      img.src = dataUrl;
    });
  }

  function dataUrlToFile(dataUrl, filename) {
    const parts = dataUrl.split(",");
    const mime = (parts[0].match(/:(.*?);/) || [])[1] || "image/jpeg";
    const bin = atob(parts[1] || "");
    const arr = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i);
    return new File([arr], filename || "photo.jpg", { type: mime });
  }

  function findPhotoFileInput() {
    const inputs = Array.from(document.querySelectorAll('input[type="file"]'));
    const scored = inputs.map((input) => {
      const acc = (input.accept || "").toLowerCase();
      const name = (input.getAttribute("name") || "").toLowerCase();
      const id = (input.id || "").toLowerCase();
      let score = 0;
      // Strongly prefer multi photo / gallery inputs
      if (acc.includes("image") && (acc.includes("video") || acc.includes("*"))) score += 8;
      if (acc.includes("image/jpeg") || acc.includes("image/png")) score += 6;
      if (acc.includes("image") && !acc.includes("sticker")) score += 4;
      if (input.multiple) score += 3;
      if (name.includes("sticker") || id.includes("sticker") || acc.includes("sticker")) score -= 20;
      if (acc.includes("webp") && !acc.includes("jpeg") && !acc.includes("png")) score -= 8;
      if (acc.includes("audio")) score -= 15;
      // Visible inputs in attach dropdown are better
      try {
        const rect = input.getBoundingClientRect();
        if (rect.width || rect.height) score += 1;
      } catch (e) {}
      return { input, score };
    }).sort((a, b) => b.score - a.score);
    if (!scored.length || scored[0].score < 0) return null;
    return scored[0].input;
  }

  function clickAttachButton() {
    const selectors = [
      '[data-testid="conversation-clip"]',
      '[data-icon="plus-rounded"]',
      'span[data-icon="plus"]',
      'span[data-icon="attach-menu-plus"]',
      'span[data-icon="clip"]',
      'div[title="Attach"]',
      'button[aria-label="Attach"]',
      'div[aria-label="Attach"]',
      'span[aria-label="Attach"]'
    ];
    for (const sel of selectors) {
      const el = document.querySelector("#main " + sel) || document.querySelector(sel);
      if (!el) continue;
      const btn = el.closest('button, div[role="button"], span[role="button"]') || el;
      btn.dispatchEvent(new MouseEvent("click", { bubbles: true, cancelable: true, view: window }));
      return true;
    }
    return false;
  }

  function clickPhotosAndVideosOption() {
    // Prefer exact Photos & videos menu row
    const candidates = Array.from(
      document.querySelectorAll('li, div[role="button"], button, span, div[tabindex]')
    );
    const want = ["photos & videos", "photos and videos", "fotos e vídeos", "fotos y videos", "photo & video"];
    for (const el of candidates) {
      const t = (el.textContent || "").trim().toLowerCase().replace(/\s+/g, " ");
      if (t.length > 48) continue;
      if (want.some((w) => t === w || t.startsWith(w))) {
        const clickable = el.closest('li, div[role="button"], button') || el;
        clickable.dispatchEvent(new MouseEvent("click", { bubbles: true, cancelable: true, view: window }));
        return true;
      }
    }
    // Icon fallback — media image (not sticker)
    const icons = [
      'span[data-icon="media-image"]',
      'span[data-icon="image"]',
      'span[data-icon="gallery"]',
      '[data-icon="media-image"]'
    ];
    for (const sel of icons) {
      const icon = document.querySelector(sel);
      if (!icon) continue;
      // skip if parent mentions sticker
      const parentText = (icon.closest("li, div")?.textContent || "").toLowerCase();
      if (parentText.includes("sticker")) continue;
      const clickable = icon.closest('li, div[role="button"], button') || icon;
      clickable.dispatchEvent(new MouseEvent("click", { bubbles: true, cancelable: true, view: window }));
      return true;
    }
    return false;
  }

  async function setFilesOnInput(input, file) {
    if (!input) return false;
    try {
      const dt = new DataTransfer();
      dt.items.add(file);
      input.files = dt.files;
      input.dispatchEvent(new Event("input", { bubbles: true }));
      input.dispatchEvent(new Event("change", { bubbles: true }));
      return true;
    } catch (e) {
      console.warn("WhatsTemplate setFiles failed", e);
      return false;
    }
  }

  /** Paste image as a normal photo (WhatsApp treats clipboard images as media, not stickers) */
  async function pasteImageAsPhoto(file) {
    try {
      const composer = document.querySelector("#main footer") || document.querySelector("#main");
      if (!composer) return false;

      // Focus chat area
      const box =
        document.querySelector("#main footer div[contenteditable='true']") ||
        document.querySelector("#main div[contenteditable='true']");
      if (box) box.focus();

      if (navigator.clipboard && window.ClipboardItem) {
        const item = new ClipboardItem({ [file.type || "image/jpeg"]: file });
        await navigator.clipboard.write([item]);
        // Dispatch paste on composer
        const target = box || composer;
        let pasted = false;
        try {
          const dt = new DataTransfer();
          dt.items.add(file);
          const pasteEvent = new ClipboardEvent("paste", {
            bubbles: true,
            cancelable: true,
            clipboardData: dt
          });
          pasted = !target.dispatchEvent(pasteEvent) || true;
        } catch (e) {
          // Some browsers block synthetic clipboardData; try execCommand
          pasted = document.execCommand("paste");
        }
        // Wait for WhatsApp media preview
        await new Promise((r) => setTimeout(r, 600));
        // If media caption drawer / preview appeared, success
        const preview = document.querySelector(
          '[data-testid="media-canvas"], [data-testid="drawer-right"], canvas, div[data-animate-media-viewer]'
        );
        if (preview || pasted) return true;
      }
      return false;
    } catch (e) {
      console.warn("WhatsTemplate pasteImage failed", e);
      return false;
    }
  }

  async function attachImageViaMenu(file) {
    // Open attach menu and choose Photos & videos only (never stickers)
    clickAttachButton();
    await new Promise((r) => setTimeout(r, 400));
    clickPhotosAndVideosOption();
    await new Promise((r) => setTimeout(r, 350));

    let input = findPhotoFileInput();
    if (!input) {
      // Menu may already expose input without second click
      clickAttachButton();
      await new Promise((r) => setTimeout(r, 400));
      input = findPhotoFileInput();
    }
    if (!input) return false;
    return await setFilesOnInput(input, file);
  }

  async function attachImageFile(file) {
    // 1) Prefer clipboard paste → normal photo preview in WhatsApp
    if (await pasteImageAsPhoto(file)) return true;
    // 2) Attach menu → Photos & videos
    if (await attachImageViaMenu(file)) return true;
    // 3) Last resort: any reasonable file input except stickers
    const input = findPhotoFileInput();
    if (input) return await setFilesOnInput(input, file);
    return false;
  }

  async function maybeAttachTemplateImage(templateId, hasImage) {
    if (!hasImage || !templateId) return;
    const img = await loadImageForTemplate(templateId);
    if (!img || !img.dataUrl) return;
    try {
      // Rebuild as large JPEG photo to avoid sticker treatment
      const file = await ensurePhotoFile(img.dataUrl, img.name || "photo.jpg");
      await new Promise((r) => setTimeout(r, 500));
      const ok = await attachImageFile(file);
      if (!ok) {
        console.info("WhatsTemplate: text inserted; could not attach image as photo automatically.");
      }
    } catch (e) {
      console.warn("WhatsTemplate image error", e);
    }
  }

  async function handleInsertWithTracking(message) {
    const templateId = message.templateId || "";
    const templateTitle = message.templateTitle || "";

    // Always check history first (even if same body was just inserted)
    if (templateId && !message.skipAlreadyCheck) {
      const ok = await confirmIfAlreadySent(templateId, templateTitle);
      if (!ok) return false;
    }

    const now = Date.now();
    const hash = simpleHash(message.body || "");
    if (window.__WA_TPL_INSERTING__ || (hash === lastHash && now - lastTime < 2500)) {
      return false;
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

    if (success && (message.hasImage || templateId)) {
      // attach after text; don't block recipient tracking
      maybeAttachTemplateImage(templateId, !!message.hasImage);
    }

    if (success && templateId) {
      await recordTemplateRecipient(templateId, templateTitle);
    } else if (success && message.trackChat) {
      const contact = getContactName();
      if (contact) {
        chrome.storage.local.get({ chatHistory: {} }, (data) => {
          const hist = data.chatHistory || {};
          hist[contact] = {
            templateId: message.templateId || "",
            title: message.templateTitle || "Template",
            at: Date.now()
          };
          chrome.storage.local.set({ chatHistory: hist });
        });
      }
    }

    setTimeout(() => { window.__WA_TPL_INSERTING__ = false; }, 4000);
    return success;
  }

  async function insertFromUi(tpl) {
    if (!tpl || window.__WA_TPL_INSERTING__) return;
    const ok = await confirmIfAlreadySent(tpl.id, tpl.title);
    if (!ok) return;

    window.__WA_TPL_INSERTING__ = true;
    lastHash = simpleHash(tpl.body);
    lastTime = Date.now();
    const success = doSingleInsert(
      tpl.body,
      cachedSettings.myName,
      cachedSettings.signature,
      cachedSettings.appendSignature
    );
    if (success) {
      maybeAttachTemplateImage(tpl.id, !!tpl.hasImage);
    }
    if (success && tpl.id) {
      await recordTemplateRecipient(tpl.id, tpl.title);
    }
    setTimeout(() => { window.__WA_TPL_INSERTING__ = false; }, 4000);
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

      insertFromUi(tpl);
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
        insertFromUi(tpl);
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
    updateLastUsedHint();
  }

  function updateLastUsedHint() {
    const footer = document.getElementById("wa-tpl-panel-footer");
    if (!footer) return;
    const contact = getContactName();
    if (!contact) {
      footer.textContent = "↑↓ navigate • Enter insert • E edit";
      return;
    }
    chrome.storage.local.get({ chatHistory: {}, activeKit: null }, (data) => {
      const hist = (data.chatHistory || {})[contact];
      let msg = "↑↓ • Enter insert";
      if (hist && hist.title) {
        const when = hist.at ? new Date(hist.at).toLocaleDateString() : "";
        msg = "Last with " + contact.split(" ")[0] + ": " + hist.title + (when ? " (" + when + ")" : "");
      }
      const kit = data.activeKit;
      if (kit && kit.name) {
        msg += " · Kit: " + kit.name + " #" + ((kit.step || 0) + 1);
      }
      footer.textContent = msg;
    });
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
        insertFromUi(tpl).then(() => closePanel());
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
