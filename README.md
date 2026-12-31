# WhatsTemplate

<p align="center">
  <a href="https://chrome.google.com/webstore"><img src="https://img.shields.io/badge/Chrome-Extension-4285F4?style=for-the-badge&logo=google-chrome&logoColor=white" alt="Chrome Extension" /></a>
  <a href="https://developer.chrome.com/docs/extensions/mv3/"><img src="https://img.shields.io/badge/Manifest-V3-34A853?style=for-the-badge" alt="Manifest V3" /></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/License-MIT-yellow?style=for-the-badge" alt="License: MIT" /></a>
  <img src="https://img.shields.io/badge/Version-4.4.2-blue?style=for-the-badge" alt="Version" />
</p>

<p align="center">
  <img src="https://img.shields.io/badge/PRs-Welcome-brightgreen?style=flat-square" alt="PRs Welcome" />
  <img src="https://img.shields.io/badge/WhatsApp%20Web-Compatible-25D366?style=flat-square&logo=whatsapp&logoColor=white" alt="WhatsApp Web" />
  <img src="https://img.shields.io/badge/AI-Gemini%20%7C%20Groq%20%7C%20OpenAI-8E75B2?style=flat-square" alt="AI" />
  <img src="https://img.shields.io/badge/i18n-EN%20%7C%20UR%20%7C%20AR%20%7C%20HI-orange?style=flat-square" alt="i18n" />
</p>

**WhatsTemplate** is a lightweight Chrome extension for WhatsApp Web — save message templates, insert them with one click, personalize with variables, and stay productive without bulk messaging.

> Personal productivity only. Does **not** support bulk messaging.

---

## Features

### Backup with send history
- Export templates **with contact send records**
- Import restores who already received each template
- Team Pack can optionally include the same history

### Optional images (v4.4)
- Attach one image per template (product photo, QR, menu, logo)
- Auto-compressed (~450KB max) · stored locally only
- Text inserts first; image attaches when WhatsApp allows
- Total image storage capped (~8MB)

### Recipient tracking
- Remembers which contacts received each template
- Warns if you insert the same template to the same chat again (you can still send)
- View / clear the contact list per template (👥)

### Team-ready (v4.3)
- **Export / Import Team Pack** — share one JSON file with staff
- **Bilingual templates** — primary + second language (e.g. English + Urdu)
- Choose language on insert when both versions exist

### Reply Kits (v4.2)
- Multi-step flows (Ecommerce order, Freelancer deal, Support, Leads)
- Insert step-by-step manually — never auto-sends
- **Last used per chat** shown in the Quick Panel
- Stronger **weekly insights** + estimated time saved

### Template Packs (v4.1)
- **Ecommerce Store** — orders, COD, shipping, reviews
- **Freelancer / Agency** — intro, proposal, invoice, updates
- **Customer Support** — greet, wait, resolve, hours
- **Leads & Marketing** — lead reply, meetings, follow-ups
- One-click install · edit anytime · snippets included

### Templates & Productivity
- Unlimited templates with Folders and Categories
- Search, Pin, Sort, Quick Bar favorites
- Dynamic variables: `{name}`, `{date}`, `{time}`, `{myname}` + custom variables
- Nested templates `{{Template Name}}`
- Snippet expansion (`/intro` + space)
- Formatting toolbar, emoji picker, live preview
- Signature with auto-append
- Import / Export (JSON + Markdown)
- Sample templates on first run

### WhatsApp Integration
- Floating button + Quick Panel
- Quick Reply Bar above the chat input
- Insert, Insert & Send, Undo
- Keyboard shortcuts & context menu
- Multi-line formatting preservation

### AI & Insights
- Optional AI Rewrite (Google Gemini free tier, Groq, OpenAI)
- Styles: Formal, Friendlier, Shorter, Professional
- Insights Dashboard + Scheduled Reminders

### UI
- Dark mode · Compact / Comfortable density
- English, Urdu, Arabic, Hindi + RTL support

---

## Installation

1. Clone or download this repository  
2. Open `chrome://extensions`  
3. Enable **Developer mode**  
4. Click **Load unpacked** → select this folder  
5. Open [WhatsApp Web](https://web.whatsapp.com)

### Optional AI (free)

1. Get a Gemini key: [Google AI Studio](https://aistudio.google.com/apikey)  
2. Extension → Settings → **Google Gemini** → paste key → Save  
3. Edit a template → **Improve**

---

## Keyboard Shortcuts

| Action | Shortcut |
|--------|----------|
| Open popup | `Ctrl + Shift + Y` |
| Open Quick Panel | `Ctrl + Shift + Space` |
| Insert pinned #1 / #2 | `Ctrl + Shift + 1` / `2` |

Customize at `chrome://extensions/shortcuts`.

---

## Privacy

- Data stored locally (`chrome.storage.sync`)
- API keys stay on your device
- No analytics, no tracking, no bulk messaging

---

## License

MIT — see [LICENSE](LICENSE).

---

## Developed by XpertsWP

**XpertsWP** builds Chrome extensions, WordPress sites, and custom software.

Need a custom Chrome extension, website, or business tool?

- Website: [https://xpertswp.com](https://xpertswp.com)
- Email: [info@xpertswp.com](mailto:info@xpertswp.com)
- WhatsApp: [+92 311 1765486](https://wa.me/923111765486)

Made with care by **XpertsWP** · WhatsTemplate
