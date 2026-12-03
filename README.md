![WhatsTemplate Chrome Extension Banner](WhatsTemplate%20Chrome%20Extension%20Banner.png)

<p align="center">
  <img src="whatstemplate_icon.png" alt="XpertsWP" width="120" />
</p>

<h1 align="center">WhatsTemplate</h1>

<p align="center">
  Professional Chrome extension for WhatsApp Web — save templates, insert with one click, personalize with variables, and boost your productivity.
</p>

<p align="center">
  <a href="https://chrome.google.com/webstore"><img src="https://img.shields.io/badge/Chrome-Extension-4285F4?style=for-the-badge&logo=google-chrome&logoColor=white" alt="Chrome Extension" /></a>
  <a href="https://developer.chrome.com/docs/extensions/mv3/"><img src="https://img.shields.io/badge/Manifest-V3-34A853?style=for-the-badge" alt="Manifest V3" /></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/License-MIT-yellow?style=for-the-badge" alt="License: MIT" /></a>
  <img src="https://img.shields.io/badge/Version-4.0.1-blue?style=for-the-badge" alt="Version" />
</p>

<p align="center">
  <img src="https://img.shields.io/badge/PRs-Welcome-brightgreen?style=flat-square" alt="PRs Welcome" />
  <img src="https://img.shields.io/badge/WhatsApp%20Web-Compatible-25D366?style=flat-square&logo=whatsapp&logoColor=white" alt="WhatsApp Web" />
  <img src="https://img.shields.io/badge/AI-Gemini%20%7C%20Groq%20%7C%20OpenAI-8E75B2?style=flat-square" alt="AI" />
  <img src="https://img.shields.io/badge/i18n-EN%20%7C%20UR%20%7C%20AR%20%7C%20HI-orange?style=flat-square" alt="i18n" />
</p>

---

## ✨ Features

### Templates & Productivity
- Unlimited templates with **Folders** and **Categories**
- **Search**, **Pin**, **Sort**, and **Quick Bar favorites**
- Dynamic variables: `{name}`, `{date}`, `{time}`, `{myname}` + **custom variables**
- Nested templates `{{Template Name}}`
- Snippet expansion (`/intro` + space inside WhatsApp)
- Formatting toolbar, emoji picker, live preview
- Signature with auto-append
- Import / Export (JSON + Markdown)
- Duplicate, Copy as text, Hover preview
- Sample templates on first run

### WhatsApp Integration
- Floating action button + Quick Panel
- **Quick Reply Bar** above the chat input
- Insert, **Insert & Send**, Undo last insert
- Keyboard shortcuts & right-click context menu
- Exact multi-line formatting preservation

### AI & Insights
- **Real AI Rewrite** (optional API key)
  - **Google Gemini** (free tier) · Groq · OpenAI
- Styles: Formal, Friendlier, Shorter, Professional
- **Insights Dashboard** — total inserts, top templates
- **Scheduled Reminders** — desktop notifications (no auto-send)

### UI & Accessibility
- Dark mode · Compact / Comfortable density
- **Multi-language**: English, Urdu, Arabic, Hindi
- Full **RTL** support for Urdu & Arabic
- Onboarding tour for new users

> ⚠️ **Personal productivity only.** WhatsTemplate does **not** support bulk messaging and is designed to stay within WhatsApp’s acceptable use.

---

## 📦 Installation

1. Clone or download this repository  
2. Open `chrome://extensions`  
3. Enable **Developer mode** (top right)  
4. Click **Load unpacked** and select the project folder  
5. Open [WhatsApp Web](https://web.whatsapp.com) and start using templates  

### Optional: AI setup (free)

1. Get a free Gemini key: [Google AI Studio](https://aistudio.google.com/apikey)  
2. Extension → **Settings ⚙️** → choose **Google Gemini** → paste key → Save  
3. Edit a template → **✨ Improve**

---

## ⌨️ Keyboard Shortcuts

| Action | Shortcut |
|--------|----------|
| Open WhatsTemplate popup | `Ctrl + Shift + Y` |
| Open Quick Panel on WhatsApp | `Ctrl + Shift + Space` |
| Insert pinned template #1 | `Ctrl + Shift + 1` |
| Insert pinned template #2 | `Ctrl + Shift + 2` |

Customize at `chrome://extensions/shortcuts`.

---

## 📁 Project Structure

```
whats-template/
├── manifest.json
├── background.js
├── content/
│   ├── content.js
│   └── content.css
├── popup/
│   ├── popup.html
│   ├── popup.js
│   ├── popup.css
│   └── i18n.js
├── icons/
├── assets/
└── README.md
```

---

## 🛡️ Privacy

- Templates and settings are stored **locally** in your browser (`chrome.storage.sync`)
- AI keys stay on your device and are only sent to the provider you choose (Gemini / Groq / OpenAI)
- No analytics, no tracking, no bulk messaging

---

## 📄 License

This project is licensed under the **MIT License** — see [LICENSE](LICENSE).

---

## 💼 Developed by XpertsWP

<p align="center">
  <img src="assets/xpertswp-logo.png" alt="XpertsWP" width="80" />
</p>

**XpertsWP** builds professional Chrome extensions, WordPress sites, and custom software for freelancers and businesses.

Need a **custom Chrome extension**, website, or business tool?

| | |
|---|---|
| 🌐 **Website** | [https://xpertswp.com](https://xpertswp.com) |
| ✉️ **Email** | [info@xpertswp.com](mailto:info@xpertswp.com) |
| 💬 **WhatsApp** | [+92 311 1765486](https://wa.me/923111765486) |

---

<p align="center">
  <sub>Made with ❤️ by <a href="https://xpertswp.com">XpertsWP</a> · WhatsTemplate</sub>
</p>
