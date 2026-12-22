chrome.runtime.onInstalled.addListener(() => {
  chrome.contextMenus.removeAll(() => {
    chrome.contextMenus.create({
      id: "wa-tpl-insert",
      title: "Insert Template",
      contexts: ["editable"],
      documentUrlPatterns: ["https://web.whatsapp.com/*"]
    });
  });
});

chrome.contextMenus.onClicked.addListener((info, tab) => {
  if (info.menuItemId === "wa-tpl-insert" && tab?.id) {
    chrome.tabs.sendMessage(tab.id, { action: "openPanel" }).catch(() => {});
  }
});

chrome.commands.onCommand.addListener(async (command) => {
  if (command === "open-quick-panel") {
    try {
      const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
      if (tab?.id && tab.url?.includes("web.whatsapp.com")) {
        chrome.tabs.sendMessage(tab.id, { action: "openPanel" }).catch(() => {});
      }
    } catch (e) {}
    return;
  }

  if (!command.startsWith("insert-template-")) return;
  const index = parseInt(command.replace("insert-template-", ""), 10) - 1;
  if (isNaN(index) || index < 0) return;

  try {
    const data = await chrome.storage.sync.get({ templates: [], settings: {} });
    const templates = data.templates || [];
    const settings = data.settings || {};
    const sorted = templates.slice().sort((a, b) => {
      if (a.pinned && !b.pinned) return -1;
      if (!a.pinned && b.pinned) return 1;
      return (b.updated || 0) - (a.updated || 0);
    });
    const tpl = sorted[index];
    if (!tpl) return;
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    if (!tab?.id || !tab.url?.includes("web.whatsapp.com")) return;
    chrome.tabs.sendMessage(tab.id, {
      action: "insertTemplate",
      body: tpl.body,
      myName: settings.myName || "",
      signature: settings.signature || "",
      appendSignature: !!settings.appendSignature,
      sendAfter: !!tpl.defaultSend
    }).catch(() => {});
  } catch (e) {}
});

// Reminders via alarms
chrome.alarms.onAlarm.addListener(async (alarm) => {
  if (!alarm.name.startsWith("wa-tpl-reminder-")) return;
  const id = alarm.name.replace("wa-tpl-reminder-", "");
  try {
    const data = await chrome.storage.sync.get({ reminders: [] });
    const reminders = data.reminders || [];
    const rem = reminders.find(r => r.id === id);
    if (!rem) return;

    chrome.notifications.create("wa-tpl-" + id, {
      type: "basic",
      iconUrl: "icons/icon128.png",
      title: "WhatsTemplate Reminder",
      message: rem.message || "Follow up reminder",
      priority: 2
    });

    // Remove one-shot reminder
    const updated = reminders.filter(r => r.id !== id);
    await chrome.storage.sync.set({ reminders: updated });
  } catch (e) {}
});

chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
  if (msg.action === "openEdit") {
    chrome.storage.session.set({ pendingEditId: msg.templateId }).catch(() => {});
  }
  if (msg.action === "scheduleReminder") {
    const { id, when, message } = msg;
    chrome.alarms.create("wa-tpl-reminder-" + id, { when });
    sendResponse({ ok: true });
    return true;
  }
  if (msg.action === "cancelReminder") {
    chrome.alarms.clear("wa-tpl-reminder-" + msg.id);
    sendResponse({ ok: true });
    return true;
  }
});
