const listEl = document.getElementById("templateList");
const formSection = document.getElementById("formSection");
const titleInput = document.getElementById("tplTitle");
const bodyInput = document.getElementById("tplBody");
const categoryInput = document.getElementById("tplCategory");
const folderInput = document.getElementById("tplFolder");
const snippetInput = document.getElementById("tplSnippet");
const notesInput = document.getElementById("tplNotes");
const categoryList = document.getElementById("categoryList");
const folderList = document.getElementById("folderList");
const btnNew = document.getElementById("btnNew");
const btnSave = document.getElementById("btnSave");
const btnCancel = document.getElementById("btnCancel");
const btnImport = document.getElementById("btnImport");
const btnExport = document.getElementById("btnExport");
const btnSettings = document.getElementById("btnSettings");
const btnTheme = document.getElementById("btnTheme");
const btnUndo = document.getElementById("btnUndo");
const settingsPanel = document.getElementById("settingsPanel");
const settingMyName = document.getElementById("settingMyName");
const settingSignature = document.getElementById("settingSignature");
const settingAppend = document.getElementById("settingAppendSignature");
const settingFabPos = document.getElementById("settingFabPosition");
const settingDensity = document.getElementById("settingDensity");
const settingQuickBar = document.getElementById("settingQuickBar");
const settingHideSecondary = document.getElementById("settingHideSecondary");
const insightsBar = document.getElementById("insightsBar");
const tplDefaultSend = document.getElementById("tplDefaultSend");
const settingLanguage = document.getElementById("settingLanguage");
const settingAiProvider = document.getElementById("settingAiProvider");
const settingAiKey = document.getElementById("settingAiKey");
const btnInsights = document.getElementById("btnInsights");
const insightsPanel = document.getElementById("insightsPanel");
const insightsContent = document.getElementById("insightsContent");
const remindersList = document.getElementById("remindersList");
const reminderMsg = document.getElementById("reminderMsg");
const reminderWhen = document.getElementById("reminderWhen");
const btnAddReminder = document.getElementById("btnAddReminder");
const btnCloseInsights = document.getElementById("btnCloseInsights");
const btnSaveSettings = document.getElementById("btnSaveSettings");
const btnCloseSettings = document.getElementById("btnCloseSettings");
const importFile = document.getElementById("importFile");
const searchInput = document.getElementById("searchInput");
const categoryFilter = document.getElementById("categoryFilter");
const folderFilter = document.getElementById("folderFilter");
const sortSelect = document.getElementById("sortSelect");
const suggestionsEl = document.getElementById("suggestions");
const filtersEl = document.getElementById("filters");
const livePreview = document.getElementById("livePreview");
const categoryManager = document.getElementById("categoryManager");
const customVarsList = document.getElementById("customVarsList");
const newVarKey = document.getElementById("newVarKey");
const newVarValue = document.getElementById("newVarValue");
const btnAddVar = document.getElementById("btnAddVar");
const onboarding = document.getElementById("onboarding");
const btnFinishOnboarding = document.getElementById("btnFinishOnboarding");
const btnAI = document.getElementById("btnAI");
const aiMenu = document.getElementById("aiMenu");

let templates = [];
let settings = {
  myName: "", signature: "", appendSignature: false,
  darkMode: false, fabPosition: "right", customVars: {}, onboardingDone: false, quickBarEnabled: true, density: "comfortable", hideSecondary: false, language: "en", aiProvider: "gemini", aiApiKey: ""
};
let editingId = null;
let activeSuggestionIndex = -1;
let pendingEditId = null;


function getSampleTemplates() {
  const now = Date.now();
  return [
    {
      id: crypto.randomUUID(),
      title: "Introduction",
      body: "Hey {name},\n\nI hope you're doing well!\n\nI wanted to quickly introduce myself – I'm {myname}. Looking forward to connecting.\n\nBest regards",
      category: "General",
      folder: "Sales",
      snippet: "/intro",
      notes: "First contact message",
      pinned: true,
      quickBar: true,
      useCount: 0,
      lastUsed: null,
      created: now,
      updated: now
    },
    {
      id: crypto.randomUUID(),
      title: "Follow Up",
      body: "Hi {name},\n\nJust following up on my previous message. Would love to hear your thoughts when you have a moment.\n\nThanks!\n{myname}",
      category: "General",
      folder: "Sales",
      snippet: "/followup",
      notes: "Polite follow-up",
      pinned: false,
      quickBar: true,
      useCount: 0,
      lastUsed: null,
      created: now,
      updated: now
    },
    {
      id: crypto.randomUUID(),
      title: "Thank You",
      body: "Thank you so much, {name}!\n\nI really appreciate your time and support.\n\nBest regards,\n{myname}",
      category: "General",
      folder: "",
      snippet: "/thanks",
      notes: "Simple thank you",
      pinned: false,
      quickBar: false,
      useCount: 0,
      lastUsed: null,
      created: now,
      updated: now
    }
  ];
}

async function loadAll() {
  const data = await chrome.storage.sync.get({
    templates: [],
    settings: {
      myName: "", signature: "", appendSignature: false,
      darkMode: false, fabPosition: "right", customVars: {}, onboardingDone: false, quickBarEnabled: true, density: "comfortable", hideSecondary: false, language: "en", aiProvider: "gemini", aiApiKey: ""
    }
  });
  templates = data.templates || [];
  settings = Object.assign(settings, data.settings || {});

  templates.forEach(t => {
    if (typeof t.useCount !== "number") t.useCount = 0;
    if (!t.lastUsed) t.lastUsed = null;
    if (!t.snippet) t.snippet = "";
    if (!t.notes) t.notes = "";
    if (!t.folder) t.folder = "";
    if (typeof t.quickBar !== "boolean") t.quickBar = false;
    if (typeof t.defaultSend !== "boolean") t.defaultSend = false;
  });

  settingMyName.value = settings.myName || "";
  settingSignature.value = settings.signature || "";
  settingAppend.checked = !!settings.appendSignature;
  settingFabPos.value = settings.fabPosition || "right";
  if (settingDensity) settingDensity.value = settings.density || "comfortable";
  if (settingQuickBar) settingQuickBar.checked = settings.quickBarEnabled !== false;
  if (settingHideSecondary) settingHideSecondary.checked = !!settings.hideSecondary;
  if (settingLanguage) settingLanguage.value = settings.language || "en";
  if (settingAiProvider) settingAiProvider.value = settings.aiProvider || "gemini";
  if (settingAiKey) settingAiKey.value = settings.aiApiKey || "";
  applyI18n();
  document.body.classList.toggle("hide-secondary", !!settings.hideSecondary);
  renderInsights();
  loadReminders();
  applyDensity(settings.density || "comfortable");

  applyTheme(settings.darkMode);
  updateDropdowns();
  renderCategoryManager();
  renderCustomVars();
  renderList();

  if (!settings.onboardingDone) {
    onboarding.classList.remove("hidden");
  }

  if (pendingEditId) {
    const tpl = templates.find(t => t.id === pendingEditId);
    if (tpl) showForm(tpl);
    pendingEditId = null;
  }
}

chrome.runtime.onMessage.addListener((msg) => {
  if (msg.action === "openEdit" && msg.templateId) pendingEditId = msg.templateId;
});

btnFinishOnboarding.addEventListener("click", async () => {
  settings.onboardingDone = true;
  await chrome.storage.sync.set({ settings });
  onboarding.classList.add("hidden");
  if (templates.length === 0) {
    if (confirm("Would you like to add 3 sample templates to get started?")) {
      templates = getSampleTemplates();
      await saveTemplates();
      updateDropdowns();
      renderList();
    }
  }
});

async function saveTemplates() {
  await chrome.storage.sync.set({ templates });
  try {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    if (tab?.id) chrome.tabs.sendMessage(tab.id, { action: "refreshTemplates" }).catch(() => {});
  } catch (e) {}
}

async function saveSettings() {
  settings.myName = settingMyName.value.trim();
  settings.signature = settingSignature.value;
  settings.appendSignature = settingAppend.checked;
  settings.fabPosition = settingFabPos.value;
  if (settingDensity) settings.density = settingDensity.value;
  if (settingQuickBar) settings.quickBarEnabled = settingQuickBar.checked;
  if (settingHideSecondary) settings.hideSecondary = settingHideSecondary.checked;
  if (settingLanguage) settings.language = settingLanguage.value;
  if (settingAiProvider) settings.aiProvider = settingAiProvider.value;
  if (settingAiKey) settings.aiApiKey = settingAiKey.value.trim();
  applyI18n();
  document.body.classList.toggle("hide-secondary", !!settings.hideSecondary);
  applyDensity(settings.density);
  await chrome.storage.sync.set({ settings });
  try {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    if (tab?.id) {
      chrome.tabs.sendMessage(tab.id, { action: "updateFabPosition", position: settings.fabPosition }).catch(() => {});
      chrome.tabs.sendMessage(tab.id, { action: "updateQuickBar", enabled: settings.quickBarEnabled }).catch(() => {});
    }
  } catch (e) {}
}


function applyI18n() {
  const lang = settings.language || "en";
  window.__WA_LANG = lang;
  applyDirection(lang);
  document.querySelectorAll("[data-i18n]").forEach(el => {
    const key = el.getAttribute("data-i18n");
    if (key) el.textContent = t(key);
  });
  document.querySelectorAll("[data-i18n-placeholder]").forEach(el => {
    const key = el.getAttribute("data-i18n-placeholder");
    if (key) el.placeholder = t(key);
  });
}

async function callRealAI(text, style) {
  const key = (settings.aiApiKey || "").trim();
  if (!key) {
    return improveText(text, style);
  }
  const provider = settings.aiProvider || "gemini";
  const prompts = {
    formal: "Rewrite this WhatsApp message to be more formal and professional. Keep the same language. Preserve any {placeholders} like {name}. Return only the rewritten message, nothing else.",
    friendly: "Rewrite this WhatsApp message to be warmer and friendlier. Keep the same language. Preserve {placeholders}. Return only the rewritten message, nothing else.",
    shorter: "Make this WhatsApp message shorter and more concise. Keep the same language. Preserve {placeholders}. Return only the rewritten message, nothing else.",
    professional: "Rewrite this WhatsApp message to sound more professional and polished. Keep the same language. Preserve {placeholders}. Return only the rewritten message, nothing else."
  };
  const systemPrompt = prompts[style] || prompts.formal;

  try {
    if (provider === "gemini") {
      // Prefer fast free-tier models; try in order if one fails
      const geminiModels = ["gemini-2.0-flash", "gemini-2.5-flash", "gemini-1.5-flash"];
      let lastErr = null;
      for (const model of geminiModels) {
        try {
          const url = "https://generativelanguage.googleapis.com/v1beta/models/" + model + ":generateContent?key=" + encodeURIComponent(key);
          const res = await fetch(url, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              contents: [{ parts: [{ text: systemPrompt + "\n\nMessage:\n" + text }] }],
              generationConfig: { temperature: 0.5, maxOutputTokens: 1024 }
            })
          });
          if (!res.ok) {
            lastErr = await res.text();
            continue;
          }
          const data = await res.json();
          const out = data?.candidates?.[0]?.content?.parts?.[0]?.text;
          if (out) return out.trim();
          lastErr = "Empty response";
        } catch (e) {
          lastErr = e.message;
        }
      }
      throw new Error((lastErr || "Gemini failed").toString().slice(0, 160));
    }

    // OpenAI-compatible (OpenAI + Groq)
    // Groq: llama-3.1-8b-instant was shut down Aug 2026 → use openai/gpt-oss-20b
    const url = provider === "openai"
      ? "https://api.openai.com/v1/chat/completions"
      : "https://api.groq.com/openai/v1/chat/completions";
    const models = provider === "openai"
      ? ["gpt-4o-mini", "gpt-4o"]
      : ["openai/gpt-oss-20b", "llama-3.3-70b-versatile", "gemma2-9b-it"];

    let lastErr = null;
    for (const model of models) {
      try {
        const res = await fetch(url, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "Authorization": "Bearer " + key
          },
          body: JSON.stringify({
            model,
            messages: [
              { role: "system", content: systemPrompt },
              { role: "user", content: text }
            ],
            temperature: 0.5,
            max_tokens: 1000
          })
        });
        if (!res.ok) {
          lastErr = await res.text();
          continue;
        }
        const data = await res.json();
        const out = data?.choices?.[0]?.message?.content;
        if (out) return out.trim();
        lastErr = "Empty response";
      } catch (e) {
        lastErr = e.message;
      }
    }
    throw new Error((lastErr || "API failed").toString().slice(0, 160));
  } catch (e) {
    console.error("AI error", e);
    alert("AI error: " + (e.message || e) + "\nFalling back to basic improve.");
    return improveText(text, style);
  }
}

function applyTheme(dark) {
  document.body.classList.toggle("dark", !!dark);
  settings.darkMode = !!dark;
  btnTheme.textContent = dark ? "☀️" : "🌓";
}

function applyDensity(density) {
  document.body.classList.toggle("compact", density === "compact");
  settings.density = density || "comfortable";
}

btnTheme.addEventListener("click", async () => {
  applyTheme(!settings.darkMode);
  await saveSettings();
});

btnUndo.addEventListener("click", async () => {
  try {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    if (!tab?.url?.includes("web.whatsapp.com")) return alert("Open WhatsApp Web first.");
    chrome.tabs.sendMessage(tab.id, { action: "undoLastInsert" }, (res) => {
      if (chrome.runtime.lastError) alert("Could not reach WhatsApp Web.");
      else if (res?.success) alert("Last insert cleared.");
    });
  } catch (e) { alert(e.message); }
});

function getAllCategories() {
  const cats = new Set();
  templates.forEach(t => { if (t.category?.trim()) cats.add(t.category.trim()); });
  return Array.from(cats).sort();
}

function getAllFolders() {
  const folders = new Set();
  templates.forEach(t => { if (t.folder?.trim()) folders.add(t.folder.trim()); });
  return Array.from(folders).sort();
}

function updateDropdowns() {
  const cats = getAllCategories();
  const folders = getAllFolders();
  const currentCat = categoryFilter.value;
  const currentFolder = folderFilter.value;

  categoryFilter.innerHTML = `<option value="">All Categories</option>`;
  cats.forEach(c => {
    const opt = document.createElement("option");
    opt.value = c; opt.textContent = c;
    categoryFilter.appendChild(opt);
  });
  categoryFilter.value = currentCat;

  folderFilter.innerHTML = `<option value="">All Folders</option>`;
  folders.forEach(f => {
    const opt = document.createElement("option");
    opt.value = f; opt.textContent = f;
    folderFilter.appendChild(opt);
  });
  folderFilter.value = currentFolder;

  categoryList.innerHTML = "";
  cats.forEach(c => { const opt = document.createElement("option"); opt.value = c; categoryList.appendChild(opt); });
  folderList.innerHTML = "";
  folders.forEach(f => { const opt = document.createElement("option"); opt.value = f; folderList.appendChild(opt); });
}

function renderCategoryManager() {
  const cats = getAllCategories();
  if (cats.length === 0) {
    categoryManager.innerHTML = `<div style="font-size:12px;color:var(--muted);padding:4px;">No categories yet</div>`;
    return;
  }
  categoryManager.innerHTML = cats.map(c => {
    const count = templates.filter(t => (t.category || "") === c).length;
    return `<div class="cat-row" data-cat="${escapeHtml(c)}">
      <span>${escapeHtml(c)} <small style="color:var(--muted)">(${count})</small></span>
      <button class="btn-rename-cat" title="Rename">✏️</button>
      <button class="btn-delete-cat" title="Delete">🗑️</button>
    </div>`;
  }).join("");

  categoryManager.querySelectorAll(".btn-delete-cat").forEach(btn => {
    btn.addEventListener("click", async (e) => {
      const cat = e.target.closest(".cat-row").dataset.cat;
      if (!confirm(`Delete category “${cat}”?`)) return;
      templates.forEach(t => { if ((t.category || "") === cat) t.category = ""; });
      await saveTemplates(); updateDropdowns(); renderCategoryManager(); renderList();
    });
  });
  categoryManager.querySelectorAll(".btn-rename-cat").forEach(btn => {
    btn.addEventListener("click", async (e) => {
      const oldCat = e.target.closest(".cat-row").dataset.cat;
      const newCat = prompt("New category name:", oldCat);
      if (!newCat || newCat.trim() === oldCat) return;
      templates.forEach(t => { if ((t.category || "") === oldCat) t.category = newCat.trim(); });
      await saveTemplates(); updateDropdowns(); renderCategoryManager(); renderList();
    });
  });
}

function renderCustomVars() {
  const vars = settings.customVars || {};
  const keys = Object.keys(vars);
  if (keys.length === 0) {
    customVarsList.innerHTML = `<div style="font-size:12px;color:var(--muted);padding:4px;">No custom variables</div>`;
    return;
  }
  customVarsList.innerHTML = keys.map(k => `
    <div class="cat-row" data-key="${escapeHtml(k)}">
      <span><code>{${escapeHtml(k)}}</code> = ${escapeHtml(vars[k])}</span>
      <button class="btn-delete-var" title="Remove">🗑️</button>
    </div>
  `).join("");
  customVarsList.querySelectorAll(".btn-delete-var").forEach(btn => {
    btn.addEventListener("click", async (e) => {
      delete settings.customVars[e.target.closest(".cat-row").dataset.key];
      await saveSettings(); renderCustomVars();
    });
  });
}

btnAddVar.addEventListener("click", async () => {
  const key = newVarKey.value.trim().toLowerCase().replace(/[^a-z0-9_]/g, "");
  const value = newVarValue.value.trim();
  if (!key || !value) return alert("Enter both key and value");
  if (["name", "date", "time", "myname"].includes(key)) return alert("This key is reserved");
  settings.customVars = settings.customVars || {};
  settings.customVars[key] = value;
  newVarKey.value = ""; newVarValue.value = "";
  await saveSettings(); renderCustomVars();
});

// Simple AI Improve (rule-based)
function improveText(text, style) {
  let result = text;
  if (style === "formal") {
    result = result
      .replace(/\bhey\b/gi, "Hello")
      .replace(/\bhi\b/gi, "Hello")
      .replace(/\bthanks\b/gi, "Thank you")
      .replace(/\bthx\b/gi, "Thank you")
      .replace(/\bcan't\b/gi, "cannot")
      .replace(/\bwon't\b/gi, "will not")
      .replace(/\bI'm\b/gi, "I am")
      .replace(/\blet's\b/gi, "let us");
  } else if (style === "friendly") {
    result = result
      .replace(/^Hello\b/i, "Hey")
      .replace(/\bThank you\b/gi, "Thanks")
      .replace(/\bI am\b/gi, "I'm");
    if (!result.includes("😊") && !result.includes("🙂")) result += " 😊";
  } else if (style === "shorter") {
    result = result
      .replace(/\bI hope this message finds you well\.?\s*/gi, "")
      .replace(/\bLooking forward to hearing from you\.?\s*/gi, "")
      .replace(/\bPlease let me know if you have any questions\.?\s*/gi, "")
      .replace(/\n{3,}/g, "\n\n")
      .trim();
  } else if (style === "professional") {
    result = result
      .replace(/\bhey\b/gi, "Hello")
      .replace(/\bhi there\b/gi, "Hello")
      .replace(/\bthanks a lot\b/gi, "Thank you")
      .replace(/\bcheers\b/gi, "Best regards");
  }
  return result;
}

btnAI.addEventListener("click", (e) => {
  e.stopPropagation();
  aiMenu.classList.toggle("hidden");
});
aiMenu.addEventListener("click", async (e) => {
  const btn = e.target.closest("button[data-style]");
  if (!btn) return;
  const style = btn.dataset.style;
  const original = bodyInput.value;
  btn.disabled = true;
  btn.textContent = "...";
  try {
    bodyInput.value = await callRealAI(original, style);
    updateLivePreview();
  } finally {
    btn.disabled = false;
    btn.textContent = t(style) || style;
    aiMenu.classList.add("hidden");
  }
});
document.addEventListener("click", (e) => {
  if (!e.target.closest("#btnAI") && !e.target.closest("#aiMenu")) aiMenu.classList.add("hidden");
});

function expandNestedTemplates(text, depth = 0) {
  if (depth > 6) return text;
  return text.replace(/\{\{\s*([^}]+?)\s*\}\}/g, (m, title) => {
    const found = templates.find(t => t.title.toLowerCase() === title.trim().toLowerCase());
    return found ? expandNestedTemplates(found.body, depth + 1) : m;
  });
}

function updateLivePreview() {
  let text = bodyInput.value || "";
  text = expandNestedTemplates(text);
  text = text
    .replace(/\{name\}/gi, "John")
    .replace(/\{date\}/gi, new Date().toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric" }))
    .replace(/\{time\}/gi, new Date().toLocaleTimeString(undefined, { hour: "2-digit", minute: "2-digit" }))
    .replace(/\{myname\}/gi, settings.myName || "Me");
  Object.keys(settings.customVars || {}).forEach(k => {
    text = text.replace(new RegExp(`\\{${k}\\}`, "gi"), settings.customVars[k]);
  });
  text = text
    .replace(/\*(.*?)\*/g, "<strong>$1</strong>")
    .replace(/_(.*?)_/g, "<em>$1</em>")
    .replace(/~(.*?)~/g, "<s>$1</s>")
    .replace(/```([\s\S]*?)```/g, "<code>$1</code>");
  livePreview.innerHTML = text.replace(/\n/g, "<br>") || "Your message preview will appear here...";
}
bodyInput.addEventListener("input", updateLivePreview);

function wrapSelection(before, after = before) {
  const ta = bodyInput;
  const start = ta.selectionStart, end = ta.selectionEnd;
  const selected = ta.value.substring(start, end);
  ta.setRangeText(before + selected + after, start, end, "end");
  ta.focus();
  if (!selected) ta.setSelectionRange(start + before.length, start + before.length);
  updateLivePreview();
}
function insertList(prefix) {
  const ta = bodyInput;
  const start = ta.selectionStart, end = ta.selectionEnd;
  let selected = ta.value.substring(start, end);
  if (!selected) ta.setRangeText(prefix + " ", start, end, "end");
  else {
    const lines = selected.split("\n").map((l, i) => prefix === "1. " ? `${i+1}. ${l}` : `• ${l}`);
    ta.setRangeText(lines.join("\n"), start, end, "end");
  }
  ta.focus();
  updateLivePreview();
}
document.querySelectorAll(".fmt-btn").forEach(btn => {
  btn.addEventListener("click", () => {
    const fmt = btn.dataset.fmt;
    if (fmt === "bold") wrapSelection("*");
    else if (fmt === "italic") wrapSelection("_");
    else if (fmt === "strike") wrapSelection("~");
    else if (fmt === "mono") wrapSelection("```", "```");
    else if (fmt === "ul") insertList("• ");
    else if (fmt === "ol") insertList("1. ");
  });
});

const btnEmoji = document.getElementById("btnEmoji");
const emojiPicker = document.getElementById("emojiPicker");
if (btnEmoji) {
  btnEmoji.addEventListener("click", e => { e.stopPropagation(); emojiPicker.classList.toggle("hidden"); });
  emojiPicker.addEventListener("click", e => {
    const span = e.target.closest("span[data-emoji]");
    if (!span) return;
    bodyInput.setRangeText(span.dataset.emoji, bodyInput.selectionStart, bodyInput.selectionEnd, "end");
    bodyInput.focus();
    emojiPicker.classList.add("hidden");
    updateLivePreview();
  });
  document.addEventListener("click", e => {
    if (!e.target.closest("#btnEmoji") && !e.target.closest("#emojiPicker")) emojiPicker.classList.add("hidden");
  });
}

function getSuggestions(textBefore) {
  const suggestions = [];
  const double = textBefore.match(/\{\{([^}]*)$/);
  if (double) {
    const q = double[1].toLowerCase();
    templates.forEach(t => {
      if (t.title.toLowerCase().includes(q)) suggestions.push({ label: `{{${t.title}}}`, value: `{{${t.title}}}`, hint: "template" });
    });
    return suggestions;
  }
  const single = textBefore.match(/\{([^{}]*)$/);
  if (single) {
    const q = single[1].toLowerCase();
    const tags = [
      { label: "{name}", value: "{name}", hint: "contact name" },
      { label: "{date}", value: "{date}", hint: "today" },
      { label: "{time}", value: "{time}", hint: "now" },
      { label: "{myname}", value: "{myname}", hint: "your name" }
    ];
    Object.keys(settings.customVars || {}).forEach(k => tags.push({ label: `{${k}}`, value: `{${k}}`, hint: "custom" }));
    tags.forEach(tag => { if (tag.label.includes(q) || tag.hint.includes(q)) suggestions.push(tag); });
  }
  return suggestions;
}
function showSuggestions(items) {
  if (!items?.length) { hideSuggestions(); return; }
  suggestionsEl.innerHTML = items.map((item, i) =>
    `<li class="${i===0?'active':''}" data-value="${item.value}">${escapeHtml(item.label)} <span class="hint">${item.hint||''}</span></li>`
  ).join("");
  activeSuggestionIndex = 0;
  suggestionsEl.classList.remove("hidden");
}
function hideSuggestions() { suggestionsEl.classList.add("hidden"); activeSuggestionIndex = -1; }
function insertSuggestion(value) {
  const ta = bodyInput;
  const start = ta.selectionStart;
  const text = ta.value;
  let rs = start;
  while (rs > 0) {
    if (text.substring(rs-2, rs) === "{{") { rs -= 2; break; }
    if (text[rs-1] === "{") { rs -= 1; break; }
    if (text[rs-1] === "\n" || text[rs-1] === " ") break;
    rs--;
  }
  ta.value = text.substring(0, rs) + value + text.substring(start);
  ta.setSelectionRange(rs + value.length, rs + value.length);
  ta.focus();
  hideSuggestions();
  updateLivePreview();
}
bodyInput.addEventListener("input", () => {
  showSuggestions(getSuggestions(bodyInput.value.substring(0, bodyInput.selectionStart)));
  updateLivePreview();
});
bodyInput.addEventListener("keydown", e => {
  if (suggestionsEl.classList.contains("hidden")) return;
  const items = suggestionsEl.querySelectorAll("li");
  if (!items.length) return;
  if (e.key === "ArrowDown") { e.preventDefault(); activeSuggestionIndex = (activeSuggestionIndex+1)%items.length; items.forEach((li,i)=>li.classList.toggle("active",i===activeSuggestionIndex)); }
  else if (e.key === "ArrowUp") { e.preventDefault(); activeSuggestionIndex = (activeSuggestionIndex-1+items.length)%items.length; items.forEach((li,i)=>li.classList.toggle("active",i===activeSuggestionIndex)); }
  else if (e.key === "Enter" || e.key === "Tab") { e.preventDefault(); const a = items[activeSuggestionIndex]; if (a) insertSuggestion(a.dataset.value); }
  else if (e.key === "Escape") hideSuggestions();
});
suggestionsEl.addEventListener("click", e => {
  const li = e.target.closest("li");
  if (li?.dataset.value) insertSuggestion(li.dataset.value);
});
document.addEventListener("click", e => { if (!e.target.closest(".textarea-wrapper")) hideSuggestions(); });

function escapeHtml(t) { const d = document.createElement("div"); d.textContent = t; return d.innerHTML; }
function formatLastUsed(ts) {
  if (!ts) return "Never used";
  const diff = Date.now() - ts;
  if (diff < 60000) return "Just now";
  if (diff < 3600000) return Math.floor(diff/60000) + "m ago";
  if (diff < 86400000) return Math.floor(diff/3600000) + "h ago";
  return new Date(ts).toLocaleDateString();
}



btnInsights?.addEventListener("click", () => {
  insightsPanel.classList.toggle("hidden");
  settingsPanel.classList.add("hidden");
  formSection.classList.add("hidden");
  renderInsightsDashboard();
  renderReminders();
});
btnCloseInsights?.addEventListener("click", () => insightsPanel.classList.add("hidden"));

function renderInsightsDashboard() {
  if (!insightsContent) return;
  const totalUses = templates.reduce((s, t) => s + (t.useCount || 0), 0);
  const pinned = templates.filter(t => t.pinned).length;
  const withSnippet = templates.filter(t => t.snippet).length;
  const top = templates.slice().sort((a,b) => (b.useCount||0)-(a.useCount||0)).slice(0, 3);
  insightsContent.innerHTML = `
    <div class="insight-card"><div class="num">${totalUses}</div><div class="lbl">${t("totalInserts")}</div></div>
    <div class="insight-card"><div class="num">${templates.length}</div><div class="lbl">${t("templates")}</div></div>
    <div class="insight-card"><div class="num">${pinned}</div><div class="lbl">Pinned</div></div>
    <div class="insight-card"><div class="num">${withSnippet}</div><div class="lbl">With snippets</div></div>
  `;
  if (top.length && top[0].useCount) {
    insightsContent.innerHTML += `<div style="grid-column:1/-1;font-size:12px;margin-top:6px;color:var(--muted);">
      ${t("top")}: ${top.map(x => escapeHtml(x.title) + " (" + (x.useCount||0) + "×)").join(" · ")}
    </div>`;
  }
}

let reminders = [];
async function loadReminders() {
  const data = await chrome.storage.sync.get({ reminders: [] });
  reminders = data.reminders || [];
}
async function saveReminders() {
  await chrome.storage.sync.set({ reminders });
}
function renderReminders() {
  if (!remindersList) return;
  if (!reminders.length) {
    remindersList.innerHTML = `<div style="color:var(--muted);font-size:12px;">No reminders</div>`;
    return;
  }
  remindersList.innerHTML = reminders.map(r => `
    <div class="reminder-row" data-id="${r.id}">
      <span>${escapeHtml(r.message)} <small style="color:var(--muted)">${new Date(r.when).toLocaleString()}</small></span>
      <button class="btn-del-rem">✕</button>
    </div>
  `).join("");
  remindersList.querySelectorAll(".btn-del-rem").forEach(btn => {
    btn.addEventListener("click", async () => {
      const id = btn.closest(".reminder-row").dataset.id;
      reminders = reminders.filter(r => r.id !== id);
      chrome.runtime.sendMessage({ action: "cancelReminder", id });
      await saveReminders();
      renderReminders();
    });
  });
}
btnAddReminder?.addEventListener("click", async () => {
  const message = (reminderMsg?.value || "").trim();
  const whenStr = reminderWhen?.value;
  if (!message || !whenStr) return alert("Enter message and date/time");
  const when = new Date(whenStr).getTime();
  if (when <= Date.now()) return alert("Choose a future time");
  const id = crypto.randomUUID();
  reminders.push({ id, message, when });
  await saveReminders();
  chrome.runtime.sendMessage({ action: "scheduleReminder", id, when, message });
  reminderMsg.value = "";
  reminderWhen.value = "";
  renderReminders();
});


function renderInsights() {
  if (!insightsBar) return;
  const totalUses = templates.reduce((s, t) => s + (t.useCount || 0), 0);
  const weekAgo = Date.now() - 7 * 24 * 60 * 60 * 1000;
  const weekUses = templates.reduce((s, t) => {
    // approximate: if lastUsed in last week, count useCount contribution lightly
    if (t.lastUsed && t.lastUsed >= weekAgo) return s + Math.min(t.useCount || 0, 10);
    return s;
  }, 0);
  const top = templates.slice().sort((a,b) => (b.useCount||0)-(a.useCount||0))[0];

  if (totalUses === 0) {
    insightsBar.classList.add("hidden");
    return;
  }
  insightsBar.classList.remove("hidden");
  insightsBar.innerHTML = `
    <span>📊 <strong>${totalUses}</strong> inserts total</span>
    <span>•</span>
    <span>${templates.length} templates</span>
    ${top && top.useCount ? `<span>•</span><span>Top: ${escapeHtml(top.title)} (${top.useCount}×)</span>` : ""}
  `;
}

function renderList() {
  const query = (searchInput.value || "").toLowerCase().trim();
  const catFilter = categoryFilter.value;
  const foldFilter = folderFilter.value;
  const sortBy = sortSelect.value || "recent";

  let filtered = templates.slice();
  if (query) filtered = filtered.filter(t =>
    t.title.toLowerCase().includes(query) ||
    (t.body||"").toLowerCase().includes(query) ||
    (t.category||"").toLowerCase().includes(query) ||
    (t.folder||"").toLowerCase().includes(query) ||
    (t.snippet||"").toLowerCase().includes(query) ||
    (t.notes||"").toLowerCase().includes(query)
  );
  if (catFilter) filtered = filtered.filter(t => (t.category||"") === catFilter);
  if (foldFilter) filtered = filtered.filter(t => (t.folder||"") === foldFilter);

  filtered.sort((a, b) => {
    if (a.pinned && !b.pinned) return -1;
    if (!a.pinned && b.pinned) return 1;
    if (sortBy === "used") return (b.useCount || 0) - (a.useCount || 0);
    if (sortBy === "name") return a.title.localeCompare(b.title);
    if (sortBy === "created") return (b.created || 0) - (a.created || 0);
    return (b.lastUsed || 0) - (a.lastUsed || 0) || (b.updated || 0) - (a.updated || 0);
  });

  listEl.innerHTML = "";
  if (!filtered.length) {
    listEl.innerHTML = templates.length
      ? `<li style="text-align:center;color:var(--muted);padding:24px 0;font-size:13px;">No matching templates</li>`
      : `<li class="empty-state">
          <div class="empty-icon">📝</div>
          <div class="empty-title">No templates yet</div>
          <div class="empty-desc">Create your first message template to get started.<br>You can use variables like {name} and snippets like /intro.</div>
          <button class="btn-primary" id="btnEmptyNew" style="margin-top:12px;">+ Create Template</button>
        </li>`;
    if (!templates.length) {
      setTimeout(() => {
        const btn = document.getElementById("btnEmptyNew");
        if (btn) btn.onclick = () => showForm();
      }, 50);
    }
    return;
  }

  filtered.forEach(tpl => {
    const li = document.createElement("li");
    li.className = "template-item" + (tpl.pinned ? " pinned" : "");
    li.title = (tpl.body || "").slice(0, 300) + ((tpl.body || "").length > 300 ? "…" : "");
    li.innerHTML = `
      <div class="template-info">
        <div class="template-title">
          ${escapeHtml(tpl.title)}
          ${tpl.snippet ? `<span class="template-cat" style="background:#25d366;color:white;">${escapeHtml(tpl.snippet)}</span>` : ""}
          ${tpl.folder ? `<span class="template-cat" style="background:#dbeafe;color:#1e40af;">${escapeHtml(tpl.folder)}</span>` : ""}
          ${tpl.category ? `<span class="template-cat">${escapeHtml(tpl.category)}</span>` : ""}
        </div>
        <div class="template-preview">${escapeHtml(tpl.body)}</div>
        ${tpl.notes ? `<div class="template-notes">${escapeHtml(tpl.notes)}</div>` : ""}
        <div class="template-meta">Used ${tpl.useCount || 0}× • ${formatLastUsed(tpl.lastUsed)}</div>
      </div>
      <div class="template-actions">
        <button class="btn-pin" data-id="${tpl.id}" title="${tpl.pinned?'Unpin':'Pin'}">${tpl.pinned?"★":"☆"}</button>
        <button class="btn-quickbar" data-id="${tpl.id}" title="${tpl.quickBar?'Remove from Quick Bar':'Add to Quick Bar'}">${tpl.quickBar?"📌":"📍"}</button>
        <button class="btn-insert" data-id="${tpl.id}" title="Insert">Insert</button>
        <button class="btn-send" data-id="${tpl.id}" title="Insert & Send">Send</button>
        <button class="btn-copy" data-id="${tpl.id}" title="Copy as text">📋</button>
        <button class="btn-duplicate" data-id="${tpl.id}" title="Duplicate">⧉</button>
        <button class="btn-export-one" data-id="${tpl.id}" title="Export">📤</button>
        <button class="btn-edit" data-id="${tpl.id}" title="Edit">Edit</button>
        <button class="btn-delete" data-id="${tpl.id}" title="Delete">Del</button>
      </div>`;
    listEl.appendChild(li);
  });
  renderInsights();
}

function showForm(tpl = null) {
  editingId = tpl ? tpl.id : null;
  titleInput.value = tpl ? tpl.title : "";
  bodyInput.value = tpl ? tpl.body : "";
  categoryInput.value = tpl ? (tpl.category || "") : "";
  folderInput.value = tpl ? (tpl.folder || "") : "";
  snippetInput.value = tpl ? (tpl.snippet || "") : "";
  notesInput.value = tpl ? (tpl.notes || "") : "";
  if (tplDefaultSend) tplDefaultSend.checked = tpl ? !!tpl.defaultSend : false;
  formSection.classList.remove("hidden");
  settingsPanel.classList.add("hidden");
  filtersEl.style.display = "none";
  hideSuggestions();
  updateLivePreview();
  titleInput.focus();
}

function hideForm() {
  formSection.classList.add("hidden");
  filtersEl.style.display = "flex";
  editingId = null;
  titleInput.value = bodyInput.value = categoryInput.value = folderInput.value = snippetInput.value = notesInput.value = "";
  hideSuggestions();
}

btnNew.onclick = () => showForm();
btnCancel.onclick = hideForm;

btnSave.onclick = async () => {
  const title = titleInput.value.trim();
  const body = bodyInput.value;
  const category = categoryInput.value.trim();
  const folder = folderInput.value.trim();
  let snippet = snippetInput.value.trim().toLowerCase();
  if (snippet && !snippet.startsWith("/") && !snippet.startsWith("!")) snippet = "/" + snippet;
  const notes = notesInput.value.trim();
  const defaultSend = tplDefaultSend ? tplDefaultSend.checked : false;

  if (!title || !body.trim()) return alert("Title and body are required.");
  if (snippet && templates.some(t => t.snippet === snippet && t.id !== editingId)) {
    return alert("This snippet is already used by another template.");
  }

  const now = Date.now();
  if (editingId) {
    const idx = templates.findIndex(t => t.id === editingId);
    if (idx !== -1) templates[idx] = { ...templates[idx], title, body, category, folder, snippet, notes, defaultSend, updated: now };
  } else {
    templates.push({
      id: crypto.randomUUID(), title, body, category, folder, snippet, notes, defaultSend,
      pinned: false, quickBar: false, useCount: 0, lastUsed: null, created: now, updated: now
    });
  }
  await saveTemplates();
  updateDropdowns();
  renderCategoryManager();
  hideForm();
  renderList();
};

searchInput.oninput = renderList;
categoryFilter.onchange = renderList;
folderFilter.onchange = renderList;
sortSelect.onchange = renderList;

btnSettings.onclick = () => {
  settingsPanel.classList.toggle("hidden");
  formSection.classList.add("hidden");
  renderCategoryManager();
  renderCustomVars();
};
btnCloseSettings.onclick = () => settingsPanel.classList.add("hidden");
btnSaveSettings.onclick = async () => {
  await saveSettings();
  settingsPanel.classList.add("hidden");
  alert("Settings saved!");
};

listEl.onclick = async (e) => {
  const btn = e.target.closest("button");
  if (!btn) return;
  const id = btn.dataset.id;
  const tpl = templates.find(t => t.id === id);
  if (!tpl) return;

  if (btn.classList.contains("btn-pin")) {
    tpl.pinned = !tpl.pinned; tpl.updated = Date.now();
    await saveTemplates(); renderList(); return;
  }

  if (btn.classList.contains("btn-quickbar")) {
    tpl.quickBar = !tpl.quickBar; tpl.updated = Date.now();
    await saveTemplates(); renderList(); return;
  }

  if (btn.classList.contains("btn-copy")) {
    const expanded = expandNestedTemplates(tpl.body)
      .replace(/\{name\}/gi, "John")
      .replace(/\{date\}/gi, new Date().toLocaleDateString())
      .replace(/\{time\}/gi, new Date().toLocaleTimeString([], {hour:"2-digit",minute:"2-digit"}))
      .replace(/\{myname\}/gi, settings.myName || "Me");
    navigator.clipboard.writeText(expanded).then(() => {
      btn.textContent = "✓";
      setTimeout(() => { btn.textContent = "📋"; }, 1200);
    }).catch(() => alert("Could not copy"));
    return;
  }

  if (btn.classList.contains("btn-duplicate")) {
    const now = Date.now();
    const copy = {
      ...tpl,
      id: crypto.randomUUID(),
      title: tpl.title + " (Copy)",
      snippet: "",
      pinned: false,
      useCount: 0,
      lastUsed: null,
      created: now,
      updated: now
    };
    templates.push(copy);
    await saveTemplates();
    updateDropdowns();
    renderList();
    return;
  }

  if (btn.classList.contains("btn-insert") || btn.classList.contains("btn-send")) {
    if (btn.disabled) return;
    let sendAfter = btn.classList.contains("btn-send");
    if (btn.classList.contains("btn-insert") && tpl.defaultSend) sendAfter = true;
    if (sendAfter && btn.classList.contains("btn-insert") && !confirm("This template is set to Insert & Send. Continue?")) return;
    if (sendAfter && !confirm("Insert the template and send the message?")) return;

    btn.disabled = true;
    const originalText = btn.textContent;
    btn.textContent = "...";
    setTimeout(() => { btn.disabled = false; btn.textContent = originalText; }, 2000);

    tpl.useCount = (tpl.useCount || 0) + 1;
    tpl.lastUsed = Date.now();
    tpl.updated = Date.now();
    await saveTemplates();

    try {
      const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
      if (!tab?.url?.includes("web.whatsapp.com")) return alert("Open WhatsApp Web and select a chat first.");
      const expanded = expandNestedTemplates(tpl.body);
      chrome.tabs.sendMessage(tab.id, {
        action: "insertTemplate",
        body: expanded,
        myName: settings.myName,
        signature: settings.signature,
        appendSignature: settings.appendSignature,
        sendAfter
      }, res => { if (chrome.runtime.lastError) alert("Could not reach WhatsApp Web. Refresh the page."); });
    } catch (err) { alert(err.message); }
    renderList();
    return;
  }

  if (btn.classList.contains("btn-export-one")) {
    const content = `### ${tpl.title}\n${tpl.body}`;
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([content], { type: "text/plain" }));
    a.download = `${tpl.title.replace(/[^a-z0-9]/gi, "_")}.txt`;
    a.click();
    return;
  }

  if (btn.classList.contains("btn-edit")) { showForm(tpl); return; }
  if (btn.classList.contains("btn-delete")) {
    if (!confirm(`Delete “${tpl.title}”?`)) return;
    templates = templates.filter(t => t.id !== id);
    await saveTemplates(); updateDropdowns(); renderCategoryManager(); renderList();
  }
};

function downloadFile(name, content, mime="application/json") {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([content], {type: mime}));
  a.download = name; a.click();
}

btnExport.onclick = () => {
  if (!templates.length) return alert("No templates.");
  const format = confirm("OK = JSON backup\nCancel = Markdown (.md) pack");
  if (format) {
    downloadFile("wa-templates.json", JSON.stringify({
      version: 3, exportedAt: new Date().toISOString(), settings, templates
    }, null, 2));
  } else {
    let md = "# WhatsTemplate\n\nExported: " + new Date().toISOString() + "\n\n";
    templates.forEach(t => {
      md += `## ${t.title}\n`;
      if (t.folder) md += `**Folder:** ${t.folder}\n`;
      if (t.category) md += `**Category:** ${t.category}\n`;
      if (t.snippet) md += `**Snippet:** \`${t.snippet}\`\n`;
      if (t.notes) md += `**Notes:** ${t.notes}\n`;
      md += `\n${t.body}\n\n---\n\n`;
    });
    downloadFile("wa-templates.md", md, "text/markdown");
  }
};

btnImport.onclick = () => importFile.click();
importFile.onchange = async (e) => {
  const file = e.target.files[0];
  if (!file) return;
  try {
    const text = await file.text();
    let imported = [];
    if (file.name.endsWith(".json") || file.type.includes("json")) {
      const data = JSON.parse(text);
      imported = Array.isArray(data) ? data : (data.templates || []);
      if (data.settings) {
        settings = {...settings, ...data.settings};
        await saveSettings();
        applyTheme(settings.darkMode);
      }
    } else {
      text.split(/\n---+\n/).map(b=>b.trim()).filter(Boolean).forEach(block => {
        const lines = block.split("\n");
        let title="Imported", body=block;
        if (lines[0].startsWith("### ")) { title=lines[0].slice(4).trim(); body=lines.slice(1).join("\n").trim(); }
        if (body) imported.push({title, body});
      });
    }
    if (!imported.length) return alert("No templates found.");
    const add = confirm(`Found ${imported.length}.\nOK = Add\nCancel = Replace`);
    const now = Date.now();
    const newOnes = imported.map(t => ({
      id: crypto.randomUUID(), title:(t.title||"Untitled").trim(), body:(t.body||"").trim(),
      category: t.category||"", folder: t.folder||"", snippet: t.snippet||"", notes: t.notes||"",
      pinned:!!t.pinned, useCount: t.useCount || 0, lastUsed: t.lastUsed || null,
      created:now, updated:now
    })).filter(t => t.title && t.body);
    if (add) newOnes.forEach(n => { if (!templates.some(t=>t.title.toLowerCase()===n.title.toLowerCase())) templates.push(n); });
    else templates = newOnes;
    await saveTemplates(); updateDropdowns(); renderCategoryManager(); renderList();
    alert(`Imported ${newOnes.length} templates.`);
  } catch (err) { alert("Import failed: " + err.message); }
  finally { importFile.value = ""; }
};

loadAll();
