# 📱 Progressive Web App (PWA) — Complete Implementation Guide

> **Portfolio:** Shyam Kishor Sah | Full Stack Developer & AI/ML Engineer  
> **Domain:** [shyamkishorsah.com.np](https://shyamkishorsah.com.np)  
> **PWA Version:** `shyam-portfolio-v1`  
> **Last Updated:** June 2025

---

## 📋 Table of Contents

| # | Section |
|---|---------|
| 1 | [What is a PWA?](#1-what-is-a-pwa) |
| 2 | [PWA Architecture Overview](#2-pwa-architecture-overview) |
| 3 | [Files Created & Modified](#3-files-created--modified) |
| 4 | [Project Directory Structure](#4-project-directory-structure) |
| 5 | [manifest.json — Deep Dive](#5-manifestjson--deep-dive) |
| 6 | [Service Worker — sw.js](#6-service-worker--swjs) |
| 7 | [Caching Strategies Explained](#7-caching-strategies-explained) |
| 8 | [Fetch Routing Decision Tree](#8-fetch-routing-decision-tree) |
| 9 | [pwa.js — Registration & Install Button](#9-pwajs--registration--install-button) |
| 10 | [HTML Changes Across All Pages](#10-html-changes-across-all-pages) |
| 11 | [Service Worker Lifecycle](#11-service-worker-lifecycle) |
| 12 | [Install Flow — Step by Step](#12-install-flow--step-by-step) |
| 13 | [Offline Experience Design](#13-offline-experience-design) |
| 14 | [Icon Generation](#14-icon-generation) |
| 15 | [Platform Support Matrix](#15-platform-support-matrix) |
| 16 | [Chrome DevTools Verification Checklist](#16-chrome-devtools-verification-checklist) |
| 17 | [Lighthouse PWA Audit Targets](#17-lighthouse-pwa-audit-targets) |
| 18 | [Cache Contents Reference](#18-cache-contents-reference) |
| 19 | [Versioning & Cache Busting](#19-versioning--cache-busting) |
| 20 | [Troubleshooting Guide](#20-troubleshooting-guide) |
| 21 | [Performance Impact](#21-performance-impact) |
| 22 | [Security Considerations](#22-security-considerations) |
| 23 | [Future Enhancements](#23-future-enhancements) |

---

## 1. What is a PWA?

A **Progressive Web App** is a website that uses modern browser APIs to deliver an app-like experience — installable on any device, works offline, loads fast, and feels native. It is not a separate codebase; it is the same website enhanced with three core technologies.

```
┌─────────────────────────────────────────────────────────────┐
│                   THE PWA TRIANGLE                          │
│                                                             │
│                        RELIABLE                             │
│                           ▲                                 │
│                          / \                                │
│                         /   \                               │
│                        /     \                              │
│                       /  PWA  \                             │
│                      /─────────\                            │
│                     /           \                           │
│              FAST ◄───────────────► ENGAGING                │
│                                                             │
│  RELIABLE  → Works offline / on slow networks               │
│  FAST      → Loads instantly from cache                     │
│  ENGAGING  → Installable, full-screen, push notifications   │
└─────────────────────────────────────────────────────────────┘
```

### Three Pillars of This PWA

```
┌──────────────────┐   ┌──────────────────┐   ┌──────────────────┐
│   manifest.json  │   │     sw.js         │   │    HTTPS         │
│                  │   │                  │   │                  │
│  Tells the OS    │   │  Intercepts all  │   │  Required for    │
│  how to install  │   │  network requests│   │  SW registration │
│  & display the   │   │  & manages the   │   │  & security      │
│  app             │   │  cache           │   │                  │
│                  │   │                  │   │                  │
│  ✦ App name      │   │  ✦ Pre-caching   │   │  ✦ shyamkishor   │
│  ✦ Icons         │   │  ✦ Offline mode  │   │    sah.com.np    │
│  ✦ Colors        │   │  ✦ Strategies    │   │  ✦ SSL/TLS cert  │
│  ✦ Start URL     │   │  ✦ Versioning    │   │  ✦ Secure origin │
└──────────────────┘   └──────────────────┘   └──────────────────┘
```

---

## 2. PWA Architecture Overview

```
╔══════════════════════════════════════════════════════════════════╗
║                     BROWSER / CLIENT LAYER                       ║
║                                                                  ║
║  ┌─────────────┐    ┌─────────────┐    ┌─────────────────────┐  ║
║  │  index.html  │    │ projects.html│    │  (all 8 HTML pages) │  ║
║  │             │    │             │    │                     │  ║
║  │ <manifest>  │    │ <manifest>  │    │      <manifest>     │  ║
║  │ <pwa.js>    │    │ <pwa.js>    │    │      <pwa.js>       │  ║
║  └──────┬──────┘    └──────┬──────┘    └──────────┬──────────┘  ║
║         └─────────────────┴──────────────────────┘             ║
║                            │                                     ║
║                     pwa.js registers                             ║
║                            │                                     ║
║                            ▼                                     ║
║  ┌────────────────────────────────────────────────────────────┐  ║
║  │                   SERVICE WORKER (sw.js)                   │  ║
║  │                                                            │  ║
║  │   ┌──────────┐  ┌──────────────┐  ┌────────────────────┐  │  ║
║  │   │ INSTALL  │  │   ACTIVATE   │  │       FETCH        │  │  ║
║  │   │          │  │              │  │                    │  │  ║
║  │   │Pre-cache │  │Delete old    │  │Route every request │  │  ║
║  │   │38+ assets│  │cache versions│  │by strategy type    │  │  ║
║  │   └──────────┘  └──────────────┘  └────────────────────┘  │  ║
║  └────────────────────────────┬───────────────────────────────┘  ║
║                               │                                  ║
║              ┌────────────────┼────────────────┐                 ║
║              ▼                ▼                ▼                 ║
║  ┌─────────────────┐  ┌───────────────┐  ┌──────────────────┐   ║
║  │   CACHE STORE   │  │    NETWORK    │  │  OFFLINE SHELL   │   ║
║  │                 │  │               │  │                  │   ║
║  │ shyam-portfolio │  │ Live server   │  │ Inline HTML page │   ║
║  │      -v1        │  │ / CDN         │  │ when all fails   │   ║
║  └─────────────────┘  └───────────────┘  └──────────────────┘   ║
╚══════════════════════════════════════════════════════════════════╝
```

---

## 3. Files Created & Modified

### 🆕 New Files

| File | Size | Description |
|------|------|-------------|
| `manifest.json` | 1.4 KB | Web App Manifest — identity, icons, display config |
| `sw.js` | 11.9 KB | Service Worker — caching engine, offline logic |
| `assets/js/pwa.js` | 2.5 KB | SW registration + install button controller |
| `assets/images/icons/icon-192.png` | 101 KB | 192×192 maskable PNG icon |
| `assets/images/icons/icon-512.png` | 654 KB | 512×512 maskable PNG icon |

### ✏️ Modified Files

| File | Changes Applied |
|------|----------------|
| `index.html` | Manifest link, theme-color, Apple meta tags, install button in navbar, pwa.js script |
| `projects.html` | Manifest link, theme-color, Apple meta tags, pwa.js script |
| `certificates.html` | Manifest link, theme-color, Apple meta tags, pwa.js script |
| `experience.html` | Manifest link, theme-color, Apple meta tags, pwa.js script |
| `gallery.html` | Manifest link, theme-color, Apple meta tags, pwa.js script |
| `notes.html` | Manifest link, theme-color, Apple meta tags, pwa.js script |
| `contact.html` | Manifest link, theme-color, Apple meta tags, pwa.js script |
| `404.html` | Manifest link, theme-color, Apple meta tags, pwa.js script |

**Total files touched: 13** (5 new + 8 modified)

---

## 4. Project Directory Structure

```
portfolio/
│
├── 📄 index.html               ← Main entry point (PWA start_url)
├── 📄 projects.html
├── 📄 certificates.html
├── 📄 experience.html
├── 📄 gallery.html
├── 📄 notes.html
├── 📄 contact.html
├── 📄 404.html
│
├── 🆕 manifest.json            ← PWA Web App Manifest
├── 🆕 sw.js                    ← Service Worker
│
├── robots.txt
├── sitemap.xml
├── CNAME
│
└── assets/
    ├── css/
    │   ├── variables.css       ← Design tokens (colors used in manifest)
    │   ├── style.css
    │   ├── components.css
    │   ├── animations.css
    │   └── responsive.css
    │
    ├── js/
    │   ├── main.js
    │   ├── animations.js
    │   ├── cursor.js
    │   ├── loader.js
    │   ├── particles.js
    │   ├── theme.js
    │   ├── three-bg.js
    │   └── 🆕 pwa.js           ← SW registration + install button
    │
    ├── images/
    │   ├── icons/
    │   │   ├── favicon.svg
    │   │   ├── favicon-img.jpg  ← Source image (1024×1024)
    │   │   ├── apple-touch-icon.svg
    │   │   ├── 🆕 icon-192.png  ← Generated PWA icon
    │   │   └── 🆕 icon-512.png  ← Generated PWA icon
    │   │
    │   ├── profile/
    │   │   ├── profile.png  ─┐
    │   │   ├── profile2.png  │
    │   │   ├── profile3.png  │  All pre-cached by Service Worker
    │   │   ├── profile4.jpg  │
    │   │   ├── profile5.png  │
    │   │   ├── profile6.jpg ─┘
    │   │   └── og-image.svg
    │   │
    │   └── projects/
    │       ├── ai-healthcare.svg     ─┐
    │       ├── face-disease.svg       │
    │       ├── gate-calculator.svg    │  All pre-cached
    │       ├── shopnepal.svg          │
    │       ├── smart-home.svg         │
    │       ├── student-mgmt.svg       │
    │       └── suspension-simulator.svg ─┘
    │
    └── resume/
        ├── resume.pdf          ← Pre-cached for offline access
        └── resume.png          ← Pre-cached for offline access
```

---

## 5. `manifest.json` — Deep Dive

### Full File

```json
{
  "name": "Shyam Kishor Sah | Full Stack Developer & AI/ML Engineer",
  "short_name": "Shyam Portfolio",
  "description": "Portfolio of Shyam Kishor Sah — Full Stack Developer, AI/ML Researcher, and Computer Engineering student at NCIT.",
  "start_url": "/index.html",
  "scope": "/",
  "display": "standalone",
  "orientation": "portrait-primary",
  "background_color": "#050816",
  "theme_color": "#2563EB",
  "lang": "en",
  "categories": ["portfolio", "education", "technology"],
  "icons": [ ... ],
  "screenshots": [ ... ],
  "shortcuts": [ ... ]
}
```

### Field Reference Table

| Field | Value | Purpose |
|-------|-------|---------|
| `name` | Shyam Kishor Sah \| Full Stack Developer & AI/ML Engineer | Full app name shown during install prompt |
| `short_name` | Shyam Portfolio | Label under icon on home screen (≤ 12 chars ideal) |
| `description` | Portfolio of Shyam Kishor Sah... | App store / OS description |
| `start_url` | `/index.html` | URL opened when app launches from home screen |
| `scope` | `/` | URL paths the PWA controls; navigation outside scope opens in browser |
| `display` | `standalone` | Hides browser chrome; looks like a native app |
| `orientation` | `portrait-primary` | Locks to portrait on mobile |
| `background_color` | `#050816` | Splash screen background (matches `--bg-base`) |
| `theme_color` | `#2563EB` | OS chrome color — Android status bar, Windows taskbar (matches `--color-primary`) |
| `lang` | `en` | Content language hint |
| `categories` | portfolio, education, technology | App store categorization |

### Display Mode Comparison

```
┌────────────────────────────────────────────────────────────────┐
│                    DISPLAY MODE OPTIONS                        │
│                                                                │
│  browser       minimal-ui      standalone      fullscreen      │
│  ┌────────┐    ┌────────┐      ┌────────┐      ┌────────┐      │
│  │ ← → ⟳ │    │   ⟳    │      │        │      │        │      │
│  │URL bar │    │URL bar │      │NO BAR  │      │NO BAR  │      │
│  ├────────┤    ├────────┤      ├────────┤      ├────────┤      │
│  │        │    │        │      │        │      │        │      │
│  │  page  │    │  page  │      │  page  │      │  page  │      │
│  │        │    │        │      │        │      │        │      │
│  └────────┘    └────────┘      └────────┘      └────────┘      │
│                                    ▲                           │
│                              ← CHOSEN                          │
└────────────────────────────────────────────────────────────────┘
```

### Icons Configuration

```
┌──────────────────────────────────────────────────────┐
│                    ICON SIZES                        │
│                                                      │
│   Source: favicon-img.jpg (1024×1024, 729 KB)        │
│       │                                              │
│       ├──→  icon-192.png  (192×192,  101 KB)         │
│       │     Used by: Android home screen,            │
│       │              Windows Start Menu              │
│       │                                              │
│       └──→  icon-512.png  (512×512,  654 KB)         │
│             Used by: Android splash screen,          │
│                      Chrome install dialog,          │
│                      macOS Dock                      │
│                                                      │
│   Purpose: "any maskable"                            │
│   ├── "any"      → Standard square display          │
│   └── "maskable" → Safe-zone aware (Android          │
│                     adaptive icons)                  │
└──────────────────────────────────────────────────────┘
```

### Maskable Icon Safe Zone

```
   Full icon (512×512)
   ┌────────────────────┐
   │░░░░░░░░░░░░░░░░░░░░│  ← Bleed area (may be clipped
   │░░┌──────────────┐░░│    by OS mask shapes)
   │░░│              │░░│
   │░░│  SAFE ZONE   │░░│  ← 80% of icon = 409×409 px
   │░░│  ┌────────┐  │░░│    Keep logo/face here
   │░░│  │  LOGO  │  │░░│
   │░░│  └────────┘  │░░│
   │░░│              │░░│
   │░░└──────────────┘░░│
   │░░░░░░░░░░░░░░░░░░░░│
   └────────────────────┘
```

### App Shortcuts

```
Long-press the home screen icon to access shortcuts:

   ┌─────────────────────────┐
   │  📱  Shyam Portfolio    │
   ├─────────────────────────┤
   │  🚀  Projects           │  → /projects.html
   │  📧  Contact            │  → /contact.html
   └─────────────────────────┘
```

---

## 6. Service Worker — `sw.js`

### Configuration Constants

```javascript
const CACHE_NAME   = 'shyam-portfolio-v1';  // bump to v2 to force update
const OFFLINE_PAGE = '/index.html';          // fallback shell page
```

### Pre-Cached Assets Inventory

| Category | Files | Count |
|----------|-------|-------|
| HTML Pages | `/`, `index.html`, `projects.html`, `certificates.html`, `experience.html`, `gallery.html`, `notes.html`, `contact.html`, `404.html` | 9 |
| PWA Manifest | `manifest.json` | 1 |
| CSS Stylesheets | `variables.css`, `style.css`, `components.css`, `animations.css`, `responsive.css` | 5 |
| JavaScript | `main.js`, `animations.js`, `cursor.js`, `loader.js`, `particles.js`, `theme.js`, `three-bg.js` | 7 |
| Icons | `icon-192.png`, `icon-512.png`, `favicon.svg`, `favicon-img.jpg`, `apple-touch-icon.svg` | 5 |
| Profile Images | `profile.png` × 6 variants, `og-image.svg`, `profile.svg` | 8 |
| Project SVGs | `ai-healthcare.svg`, `face-disease.svg`, `gate-calculator.svg`, `shopnepal.svg`, `smart-home.svg`, `student-mgmt.svg`, `suspension-simulator.svg` | 7 |
| Resume | `resume.pdf`, `resume.png` | 2 |
| **TOTAL** | | **44 assets** |

### Three Caching Strategies in `sw.js`

```
╔═══════════════════════════════════════════════════════════════╗
║               CACHING STRATEGY OVERVIEW                       ║
╠═══════════════════════════════════════════════════════════════╣
║                                                               ║
║  1. CACHE-FIRST                                               ║
║  ─────────────                                                ║
║  Request → Cache? ──YES──→ Return cached response             ║
║                │                                              ║
║               NO                                              ║
║                │                                              ║
║                └──→ Fetch from Network                        ║
║                          │                                    ║
║                     Success? ──YES──→ Store in cache          ║
║                          │                  + Return          ║
║                         NO                                    ║
║                          │                                    ║
║                          └──→ SVG placeholder (images)        ║
║                               or 503 (other assets)           ║
║                                                               ║
║  Used for: CSS, JS, images, icons (same-origin)               ║
║  Benefit:  Instant load, zero network latency                 ║
║                                                               ║
╠═══════════════════════════════════════════════════════════════╣
║                                                               ║
║  2. NETWORK-FIRST with OFFLINE FALLBACK                       ║
║  ─────────────────────────────────────                        ║
║  Request → Fetch from Network                                 ║
║                 │                                             ║
║            Success? ──YES──→ Update cache + Return            ║
║                 │                                             ║
║                NO (offline / timeout)                         ║
║                 │                                             ║
║                 └──→ Cache? ──YES──→ Return cached page       ║
║                          │                                    ║
║                         NO                                    ║
║                          │                                    ║
║                          └──→ Offline shell (index.html)      ║
║                               or inline HTML fallback         ║
║                                                               ║
║  Used for: HTML page navigation                               ║
║  Benefit:  Always fresh content when online                   ║
║                                                               ║
╠═══════════════════════════════════════════════════════════════╣
║                                                               ║
║  3. STALE-WHILE-REVALIDATE                                    ║
║  ─────────────────────────                                    ║
║  Request → Cache? ──YES──→ Return immediately (stale)         ║
║                │               +                              ║
║               YES          Background fetch → Update cache    ║
║                │                                              ║
║               NO                                              ║
║                │                                              ║
║                └──→ Fetch from Network → Cache + Return       ║
║                                                               ║
║  Used for: CDN assets (Google Fonts, FontAwesome, AOS,        ║
║            Swiper) from external origins                      ║
║  Benefit:  Fast + always eventually fresh                     ║
║                                                               ║
╚═══════════════════════════════════════════════════════════════╝
```

---

## 7. Caching Strategies Explained

### Strategy Selection by Asset Type

```
┌────────────────────────────────────────────────────────────────┐
│              WHICH STRATEGY FOR WHICH ASSET?                   │
│                                                                │
│  ASSET TYPE              STRATEGY            REASON           │
│  ─────────────────────────────────────────────────────────    │
│  HTML pages (.html)      Network-First       Need fresh data   │
│  CSS files (.css)        Cache-First         Versioned, stable │
│  JavaScript (.js)        Cache-First         Versioned, stable │
│  Local images (.png/jpg) Cache-First         Rarely changes    │
│  Project SVGs (.svg)     Cache-First         Static content    │
│  Resume PDF/PNG          Cache-First         Static document   │
│  Google Fonts            Stale-While-Reval.  CDN, 3rd-party   │
│  FontAwesome CSS/WOFF    Stale-While-Reval.  CDN, 3rd-party   │
│  AOS library             Stale-While-Reval.  CDN, 3rd-party   │
│  Swiper CSS              Stale-While-Reval.  CDN, 3rd-party   │
│  GitHub / LinkedIn       Network-Only        Social links      │
│  Google Drive / Docs     Network-Only        Dynamic content   │
│  YouTube / Instagram     Network-Only        External media    │
└────────────────────────────────────────────────────────────────┘
```

### Response Time Comparison

```
  LOAD TIME (ms, approximate)
  
  Cache-First       ████ 10–30ms      (from local disk cache)
  Network-First     ████████████████████████ 300–800ms  (then cached)
  Network-Only      ████████████████████████████ 400–1200ms+
  SWR (cached)      ████ 10–30ms      (stale served, fresh updated)
  SWR (no cache)    ████████████████████████ 300–800ms
  
  Offline + Cache   ████ 10–30ms      ✅ works without internet
  Offline + NoCache ✗ Error           ❌ fails without internet
```

---

## 8. Fetch Routing Decision Tree

```
                         INCOMING REQUEST
                               │
                               ▼
                    ┌─────────────────────┐
                    │  method === 'GET' ? │
                    └──────────┬──────────┘
                        NO     │   YES
                        │      ▼
                        │   ┌──────────────────────────────┐
                        │   │  Same origin as SW?          │
                        │   │  (shyamkishorsah.com.np)     │
                        │   └──────────┬───────────────────┘
                        │      NO      │      YES
                        │      │       │
                        │      ▼       │
                        │   ┌────────────────────────────┐
                        │   │  Is it a CDN origin?       │
                        │   │  (fonts.goog, cdnjs,       │
                        │   │   unpkg.com, fonts.gstatic)│
                        │   └───────────┬────────────────┘
                        │      NO       │      YES
                        │      │        │       │
                        │      │        │       ▼
                        │      │        │  ┌─────────────────┐
                        │      │        │  │ STALE-WHILE-    │
                        │      │        │  │ REVALIDATE      │
                        │      │        │  └─────────────────┘
                        │      ▼        │
                        │   ┌────────────────────────────┐
                        │   │ Network fetch + silent 503 │
                        │   │ if offline                 │
                        │   │ (GitHub, LinkedIn, Drive…) │
                        │   └────────────────────────────┘
                        │
                 PASS ◄─┘
                THROUGH
                               │   YES (same origin)
                               ▼
                    ┌──────────────────────────┐
                    │  mode === 'navigate' OR  │
                    │  Accept: text/html?      │
                    └──────────┬───────────────┘
                        NO     │      YES
                        │      ▼      │
                        │   ┌──────────────────────┐
                        │   │  NETWORK-FIRST with  │
                        │   │  OFFLINE FALLBACK    │
                        │   └──────────────────────┘
                        │
                        ▼
                 ┌──────────────────┐
                 │   CACHE-FIRST    │
                 │   (CSS/JS/images)│
                 └──────────────────┘
```

---

## 9. `pwa.js` — Registration & Install Button

### Service Worker Registration Flow

```
  window.addEventListener('load', callback)
                │
                ▼
  navigator.serviceWorker.register('/sw.js', { scope: '/' })
                │
         ┌──────┴──────┐
         ▼             ▼
      SUCCESS        FAILURE
         │             │
         ▼             ▼
  Log scope to    Log error to
  console         console
         │
         ▼
  Listen for 'updatefound'
         │
         ▼
  New SW installing?
         │
         ▼
  Wait for 'installed' state
  + navigator.serviceWorker.controller exists?
         │
         ▼
  Log: "New content available — reload to update"
```

### Install Button State Machine

```
  ┌────────────────────────────────────────────────────────┐
  │            PWA INSTALL BUTTON STATES                   │
  │                                                        │
  │   INITIAL STATE                                        │
  │   ─────────────                                        │
  │   #pwa-install-btn                                     │
  │   class: "pwa-install-btn--hidden"                     │
  │   display: none                                        │
  │   aria-hidden: true                                    │
  │                                                        │
  │        │                                               │
  │        │  'beforeinstallprompt' event fires            │
  │        ▼                                               │
  │                                                        │
  │   VISIBLE STATE                                        │
  │   ─────────────                                        │
  │   class: (hidden class removed)                        │
  │   display: flex                                        │
  │   aria-hidden: false                                   │
  │   deferredPrompt = event (stored)                      │
  │                                                        │
  │        │                                               │
  │        │  User clicks install button                   │
  │        ▼                                               │
  │                                                        │
  │   PROMPT SHOWN                                         │
  │   ────────────                                         │
  │   deferredPrompt.prompt() called                       │
  │   Native OS install dialog appears                     │
  │                                                        │
  │        │                           │                   │
  │     ACCEPTED                   DISMISSED               │
  │        │                           │                   │
  │        ▼                           ▼                   │
  │                                                        │
  │   HIDDEN AGAIN             HIDDEN AGAIN                │
  │   (installed)              (user said no)              │
  │   deferredPrompt = null    deferredPrompt = null        │
  │                                                        │
  │   ALSO: 'appinstalled' event → always hides button     │
  └────────────────────────────────────────────────────────┘
```

### Install Button in the Navbar

The button is injected into `.navbar__actions` on `index.html`, positioned just before the hamburger menu. It inherits the existing `btn btn--ghost btn--icon` class system:

```html
<button
  id="pwa-install-btn"
  class="btn btn--ghost btn--icon pwa-install-btn--hidden"
  onclick="triggerPwaInstall()"
  aria-label="Install Portfolio App"
  aria-hidden="true"
  title="Install as app"
>
  <i class="fa-solid fa-download" aria-hidden="true"></i>
</button>
```

Matching style (injected inline in `index.html`):

```css
.pwa-install-btn--hidden { display: none !important; }

#pwa-install-btn {
  color: var(--color-primary-light);           /* #3B82F6 */
  border-color: rgba(37, 99, 235, 0.4);
}
#pwa-install-btn:hover {
  background: rgba(37, 99, 235, 0.15);
  border-color: var(--color-primary-light);
  box-shadow: var(--shadow-primary);
}
```

---

## 10. HTML Changes Across All Pages

### Tags Added to Every `<head>`

```html
<!-- Corrected icon MIME type -->
<link rel="icon" href="assets/images/icons/favicon-img.jpg" type="image/jpeg" />

<!-- PWA-spec apple touch icon (PNG, not SVG) -->
<link rel="apple-touch-icon" href="assets/images/icons/icon-192.png" />

<!-- Web App Manifest -->
<link rel="manifest" href="/manifest.json" />

<!-- OS chrome color — Android status bar, Windows taskbar -->
<meta name="theme-color" content="#2563EB" />

<!-- Android Chrome "Add to Home Screen" (legacy flag) -->
<meta name="mobile-web-app-capable" content="yes" />

<!-- iOS Safari standalone mode -->
<meta name="apple-mobile-web-app-capable" content="yes" />

<!-- iOS status bar appearance when running standalone -->
<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent" />

<!-- App label shown below icon on iOS home screen -->
<meta name="apple-mobile-web-app-title" content="Shyam Portfolio" />
```

### Script Tag Added Before `</body>` on Every Page

```html
<!-- PWA: Service Worker + Install Prompt -->
<script src="assets/js/pwa.js" defer></script>
```

The `defer` attribute ensures `pwa.js` runs after the DOM is fully parsed, never blocking page render.

### iOS Status Bar Style Options

| Value | Appearance |
|-------|------------|
| `default` | White status bar |
| `black` | Black status bar |
| `black-translucent` | ← **Used here** — content extends under status bar, transparent overlay |

---

## 11. Service Worker Lifecycle

```
╔═══════════════════════════════════════════════════════════════╗
║              SERVICE WORKER LIFECYCLE                         ║
╠═══════════════════════════════════════════════════════════════╣
║                                                               ║
║   First visit:                                                ║
║   ────────────                                                ║
║   Browser downloads sw.js                                     ║
║          │                                                    ║
║          ▼                                                    ║
║   PARSED → State: "parsed"                                    ║
║          │                                                    ║
║          ▼                                                    ║
║   INSTALLING → State: "installing"                            ║
║   • 'install' event fires                                     ║
║   • event.waitUntil(cache.addAll([...44 assets...]))          ║
║   • Promise.allSettled() — tolerates 404s                     ║
║   • self.skipWaiting() — skip waiting phase                   ║
║          │                                                    ║
║          ▼                                                    ║
║   INSTALLED → State: "installed"                              ║
║          │                                                    ║
║          ▼                                                    ║
║   ACTIVATING → State: "activating"                            ║
║   • 'activate' event fires                                    ║
║   • caches.keys() → delete any cache ≠ 'shyam-portfolio-v1'  ║
║   • self.clients.claim() — take control immediately           ║
║          │                                                    ║
║          ▼                                                    ║
║   ACTIVATED → State: "activated"                              ║
║   • All fetch events now intercepted by this SW               ║
║                                                               ║
║   ─────────────────────────────────────────────────────────  ║
║                                                               ║
║   Subsequent visits (SW already active):                      ║
║   ────────────────────────────────────────                    ║
║   Browser checks sw.js for byte-level changes                 ║
║          │                                                    ║
║      No change → existing SW stays active                     ║
║          │                                                    ║
║      Changed → new SW enters "waiting" state                  ║
║          │      (waits for all tabs to close OR               ║
║          │       skipWaiting() is called)                     ║
║          │                                                    ║
║          └──→ New SW activates → cleans old cache             ║
║                                                               ║
╚═══════════════════════════════════════════════════════════════╝
```

### Key SW Methods Used

| Method | Where Used | Effect |
|--------|-----------|--------|
| `self.skipWaiting()` | `install` event | New SW activates without waiting for tabs to close |
| `self.clients.claim()` | `activate` event | SW takes control of all open pages immediately |
| `event.waitUntil()` | `install` + `activate` | Keeps SW alive until async work completes |
| `Promise.allSettled()` | `install` event | Pre-caching — allows individual URLs to fail without aborting install |
| `cache.put(request, response.clone())` | Fetch handlers | Clones response (streams are single-use) before caching |

---

## 12. Install Flow — Step by Step

### Desktop (Chrome / Edge)

```
  User visits shyamkishorsah.com.np over HTTPS
            │
            ▼
  Chrome validates PWA criteria:
  ├── HTTPS ✅
  ├── manifest.json linked ✅
  ├── Service Worker registered ✅
  ├── start_url cacheable ✅
  └── 192×192 and 512×512 icons ✅
            │
            ▼
  'beforeinstallprompt' event fires in browser
            │
            ▼
  pwa.js catches event → stores it in deferredPrompt
  Removes 'pwa-install-btn--hidden' class from navbar button
            │
            ▼
  User sees download icon in navbar (⬇)
  User clicks it
            │
            ▼
  deferredPrompt.prompt() called
  Native Chrome install dialog appears:
  ┌──────────────────────────────────┐
  │  Install Shyam Portfolio?        │
  │                                  │
  │  [Icon] shyamkishorsah.com.np    │
  │                                  │
  │  [Install]        [Cancel]       │
  └──────────────────────────────────┘
            │
       ┌────┴────┐
    Install    Cancel
       │          │
       ▼          ▼
  'appinstalled'  deferredPrompt = null
  event fires     button stays hidden
  Button hides
  App opens in
  standalone window
```

### Mobile (Android Chrome)

```
  User visits site
       │
       ▼
  Chrome shows mini-infobar: "Add to Home Screen"
       │
  pwa.js suppresses default infobar (e.preventDefault())
  Shows custom navbar button instead
       │
       ▼
  User taps navbar install button
       │
       ▼
  Bottom sheet appears:
  ╔════════════════════════════╗
  ║  Add to Home screen        ║
  ║  ┌────┐                   ║
  ║  │icon│ Shyam Portfolio   ║
  ║  │    │ shyamkishor...    ║
  ║  └────┘                   ║
  ║  [Add]         [Cancel]   ║
  ╚════════════════════════════╝
       │
       ▼
  Icon appears on Android home screen
  App opens in standalone mode (no browser bar)
```

### iOS Safari (PWA install is manual)

```
  User visits site in Safari
       │
       ▼
  Tap the Share button: [⬆️]
       │
       ▼
  Scroll down → "Add to Home Screen"
       │
       ▼
  Edit name: "Shyam Portfolio" (pre-filled from manifest)
       │
       ▼
  Tap "Add"
       │
       ▼
  Icon appears with apple-touch-icon (icon-192.png)
  App opens in standalone mode
  Status bar: black-translucent (from meta tag)
```

> **Note:** iOS Safari does not support `beforeinstallprompt`. The install button in the navbar will not appear on iOS. The Apple meta tags ensure the manual "Add to Home Screen" flow looks correct.

---

## 13. Offline Experience Design

### Three-Tier Fallback System

```
  User is OFFLINE and requests a page
              │
              ▼
  ┌─────────────────────────────────────┐
  │  TIER 1 — Cached Page               │
  │                                     │
  │  Service Worker finds the exact     │
  │  page in 'shyam-portfolio-v1' cache │
  │  → Returns instantly                │
  │  → Full page rendered offline ✅    │
  └─────────────────────────────────────┘
              │ (page not in cache)
              ▼
  ┌─────────────────────────────────────┐
  │  TIER 2 — Offline Shell             │
  │                                     │
  │  Serve /index.html from cache       │
  │  → Homepage still works offline ✅  │
  └─────────────────────────────────────┘
              │ (index.html also missing)
              ▼
  ┌─────────────────────────────────────┐
  │  TIER 3 — Inline HTML Fallback      │
  │                                     │
  │  Hardcoded offline page served      │
  │  from Service Worker memory:        │
  │                                     │
  │   📡                                │
  │   You're offline                    │
  │   It looks like you've lost your    │
  │   internet connection. Reconnect    │
  │   and reload to continue.           │
  │                                     │
  │  Styled with #050816 background     │
  │  and Inter font (inline) ✅         │
  └─────────────────────────────────────┘
```

### What Works Offline

| Feature | Offline Status | Notes |
|---------|---------------|-------|
| Homepage | ✅ Full | Pre-cached |
| Projects page | ✅ Full | Pre-cached |
| Certificates page | ✅ Full | Pre-cached |
| Experience page | ✅ Full | Pre-cached |
| Gallery page | ✅ Full | Pre-cached |
| Notes page | ✅ Full | Pre-cached |
| Contact page | ✅ Full | Pre-cached |
| 404 page | ✅ Full | Pre-cached |
| Profile photos | ✅ Full | Pre-cached |
| Project SVGs | ✅ Full | Pre-cached |
| Resume PDF | ✅ Viewable | Pre-cached |
| Google Fonts | ✅ After 1st visit | SWR cached |
| FontAwesome icons | ✅ After 1st visit | SWR cached |
| Background music | ❌ | Audio not cached (too large) |
| GitHub link | ❌ | External — network only |
| LinkedIn link | ❌ | External — network only |
| Google Drive notes | ❌ | External — network only |
| Contact form submit | ❌ | POST request — not intercepted |

---

## 14. Icon Generation

Icons were generated programmatically using PowerShell's `System.Drawing` .NET assembly — no external tools required.

### Generation Script

```powershell
Add-Type -AssemblyName System.Drawing

$src = [System.Drawing.Image]::FromFile("assets/images/icons/favicon-img.jpg")

function Resize-Image($source, $size, $destPath) {
    $bmp = New-Object System.Drawing.Bitmap($size, $size)
    $g   = [System.Drawing.Graphics]::FromImage($bmp)
    
    $g.InterpolationMode  = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
    $g.SmoothingMode      = [System.Drawing.Drawing2D.SmoothingMode]::HighQuality
    $g.PixelOffsetMode    = [System.Drawing.Drawing2D.PixelOffsetMode]::HighQuality
    $g.CompositingQuality = [System.Drawing.Drawing2D.CompositingQuality]::HighQuality
    
    $g.DrawImage($source, 0, 0, $size, $size)
    $bmp.Save($destPath, [System.Drawing.Imaging.ImageFormat]::Png)
    
    $g.Dispose()
    $bmp.Dispose()
}

Resize-Image $src 192 "assets/images/icons/icon-192.png"
Resize-Image $src 512 "assets/images/icons/icon-512.png"
$src.Dispose()
```

### Icon Sizes Reference Table

| Size | File | Use Case |
|------|------|----------|
| 16×16 | `favicon.svg` (vector) | Browser tab favicon |
| 32×32 | `favicon.svg` (vector) | Browser bookmarks |
| 180×180 | `apple-touch-icon.svg` | iOS Safari (legacy) |
| **192×192** | **`icon-192.png`** | **Android home screen, Windows taskbar** |
| **512×512** | **`icon-512.png`** | **Chrome install dialog, Android splash, macOS** |
| 1024×1024 | `favicon-img.jpg` | Source master image |

---

## 15. Platform Support Matrix

| Platform | Browser | Install | Offline | Theme Color | Status Bar |
|----------|---------|---------|---------|-------------|------------|
| Android | Chrome 67+ | ✅ Auto prompt | ✅ Full | ✅ `#2563EB` | ✅ |
| Android | Firefox | ⚠️ Manual | ✅ Full | ✅ | ✅ |
| Android | Samsung Internet | ✅ Auto prompt | ✅ Full | ✅ | ✅ |
| iOS 16.4+ | Safari | ⚠️ Manual (Share → Add) | ✅ Full | ✅ | ✅ Black-translucent |
| iOS < 16.4 | Safari | ⚠️ Manual | ⚠️ Limited SW | ✅ | ✅ |
| Windows 10/11 | Chrome | ✅ Address bar icon | ✅ Full | ✅ Taskbar | — |
| Windows 10/11 | Edge | ✅ Address bar icon | ✅ Full | ✅ Taskbar | — |
| macOS | Chrome | ✅ Address bar icon | ✅ Full | ✅ | — |
| macOS | Safari 17+ | ✅ Via File menu | ✅ Full | ✅ | — |
| Linux | Chrome | ✅ Address bar icon | ✅ Full | ✅ | — |

### Browser Support for Key PWA APIs

| API | Chrome | Firefox | Safari | Edge |
|-----|--------|---------|--------|------|
| Service Worker | 45+ ✅ | 44+ ✅ | 11.1+ ✅ | 17+ ✅ |
| Web App Manifest | 39+ ✅ | 89+ ✅ | 11.1+ ✅ | 17+ ✅ |
| `beforeinstallprompt` | 44+ ✅ | ❌ | ❌ | 79+ ✅ |
| `Cache API` | 40+ ✅ | 39+ ✅ | 11.1+ ✅ | 17+ ✅ |
| `skipWaiting` | 41+ ✅ | 44+ ✅ | 11.1+ ✅ | 17+ ✅ |

---

## 16. Chrome DevTools Verification Checklist

### Application Tab

```
DevTools → Application tab

┌─ Manifest ────────────────────────────────────────────────┐
│ ☐ Name displayed: "Shyam Kishor Sah | Full Stack..."      │
│ ☐ Short name: "Shyam Portfolio"                           │
│ ☐ Start URL: /index.html                                  │
│ ☐ Theme color: #2563EB (blue swatch shown)                │
│ ☐ Background color: #050816 (dark swatch shown)           │
│ ☐ Icons: 192×192 and 512×512 thumbnails visible           │
│ ☐ No manifest errors shown                                │
└───────────────────────────────────────────────────────────┘

┌─ Service Workers ─────────────────────────────────────────┐
│ ☐ Source: sw.js                                           │
│ ☐ Status: "activated and running" (green dot)             │
│ ☐ Scope: https://shyamkishorsah.com.np/                   │
│ ☐ Tick "Offline" checkbox → reload → site still loads     │
│ ☐ "Update on reload" for dev testing                      │
│ ☐ Click "Unregister" to test clean install                │
└───────────────────────────────────────────────────────────┘

┌─ Cache Storage ───────────────────────────────────────────┐
│ ☐ Cache name: "shyam-portfolio-v1" listed                 │
│ ☐ Expand it → 44 entries visible                         │
│ ☐ Verify index.html, style.css, main.js are in cache     │
│ ☐ Verify profile images are cached                       │
│ ☐ No "shyam-portfolio-v0" or other old caches            │
└───────────────────────────────────────────────────────────┘

┌─ Background Services ─────────────────────────────────────┐
│ ☐ Background Fetch: (not used — informational)            │
│ ☐ Notifications: (not used — informational)               │
└───────────────────────────────────────────────────────────┘
```

### Network Tab (Offline Testing)

```
  1. Open DevTools → Network tab
  2. Set throttle to "Offline"
  3. Reload the page

  Expected results:
  ☐ Page loads from Service Worker (shows "(ServiceWorker)" in Size column)
  ☐ No "Failed to load resource" errors for local assets
  ☐ External resources (fonts, CDN) show "(from ServiceWorker)" after 1st online visit
  ☐ GitHub / LinkedIn links show 503 silently (not visible to user)
```

### Console (Expected Logs)

```javascript
// On first load:
[PWA] Service Worker registered. Scope: https://shyamkishorsah.com.np/
[SW]  Installing cache: shyam-portfolio-v1
[SW]  Pre-cache complete.
[SW]  Activating: shyam-portfolio-v1

// When install criteria met:
[PWA] Install prompt ready — button visible.

// After user installs:
[PWA] User accepted the install prompt.
[PWA] App installed successfully.

// If SW update detected:
[PWA] New content available — reload to update.
```

---

## 17. Lighthouse PWA Audit Targets

### How to Run

```
DevTools → Lighthouse tab
☑ Progressive Web App
☑ Performance (bonus)
Device: Mobile
→ Analyze page load
```

### Expected Scores & Criteria

```
PWA AUDIT CHECKLIST
═══════════════════

INSTALLABLE
  ☐ Uses HTTPS                              ← live domain only
  ☐ Registers a service worker              ← sw.js via pwa.js
  ☐ Has a <meta name="viewport">            ← all pages ✅
  ☐ manifest.json linked                    ← all pages ✅
  ☐ manifest has name & short_name          ← ✅
  ☐ manifest has start_url                  ← /index.html ✅
  ☐ display is standalone/fullscreen        ← standalone ✅
  ☐ 512×512 icon provided                   ← icon-512.png ✅
  ☐ 192×192 icon provided                   ← icon-192.png ✅

PWA OPTIMIZED
  ☐ theme_color matches meta theme-color    ← #2563EB ✅
  ☐ Has apple-touch-icon                    ← icon-192.png ✅
  ☐ Has apple-mobile-web-app-capable        ← all pages ✅
  ☐ Splash screen defined                   ← background_color + icon ✅
  ☐ Redirects HTTP to HTTPS                 ← server config (not SW)
  ☐ Service Worker controls page on offline ← ✅
```

---

## 18. Cache Contents Reference

### Complete Pre-cached Assets List

```
shyam-portfolio-v1
│
├── HTML (9)
│   ├── /
│   ├── /index.html
│   ├── /projects.html
│   ├── /certificates.html
│   ├── /experience.html
│   ├── /gallery.html
│   ├── /notes.html
│   ├── /contact.html
│   └── /404.html
│
├── Manifest (1)
│   └── /manifest.json
│
├── CSS (5)
│   ├── /assets/css/variables.css
│   ├── /assets/css/style.css
│   ├── /assets/css/components.css
│   ├── /assets/css/animations.css
│   └── /assets/css/responsive.css
│
├── JavaScript (7)
│   ├── /assets/js/main.js
│   ├── /assets/js/animations.js
│   ├── /assets/js/cursor.js
│   ├── /assets/js/loader.js
│   ├── /assets/js/particles.js
│   ├── /assets/js/theme.js
│   └── /assets/js/three-bg.js
│
├── Icons (5)
│   ├── /assets/images/icons/icon-192.png
│   ├── /assets/images/icons/icon-512.png
│   ├── /assets/images/icons/favicon.svg
│   ├── /assets/images/icons/favicon-img.jpg
│   └── /assets/images/icons/apple-touch-icon.svg
│
├── Profile Images (8)
│   ├── /assets/images/profile/profile.png
│   ├── /assets/images/profile/profile2.png
│   ├── /assets/images/profile/profile3.png
│   ├── /assets/images/profile/profile4.jpg
│   ├── /assets/images/profile/profile5.png
│   ├── /assets/images/profile/profile6.jpg
│   ├── /assets/images/profile/og-image.svg
│   └── /assets/images/profile/profile.svg
│
├── Project Images (7)
│   ├── /assets/images/projects/ai-healthcare.svg
│   ├── /assets/images/projects/face-disease.svg
│   ├── /assets/images/projects/gate-calculator.svg
│   ├── /assets/images/projects/shopnepal.svg
│   ├── /assets/images/projects/smart-home.svg
│   ├── /assets/images/projects/student-mgmt.svg
│   └── /assets/images/projects/suspension-simulator.svg
│
└── Resume (2)
    ├── /assets/resume/resume.pdf
    └── /assets/resume/resume.png

TOTAL: 44 assets
```

### CDN Assets — Cached at Runtime via SWR

| Asset | Origin | Cached After |
|-------|--------|-------------|
| Space Grotesk font | `fonts.gstatic.com` | First visit |
| Inter font | `fonts.gstatic.com` | First visit |
| Font declarations | `fonts.googleapis.com` | First visit |
| FontAwesome CSS | `cdnjs.cloudflare.com` | First visit |
| FontAwesome WOFF2 | `cdnjs.cloudflare.com` | First visit |
| AOS CSS | `unpkg.com` | First visit |
| AOS JS | `unpkg.com` | First visit |
| Swiper CSS | `unpkg.com` | First visit |
| Swiper JS | `unpkg.com` | First visit |

---

## 19. Versioning & Cache Busting

### How to Push a Site Update

When you update files, the browser detects the SW changed (byte diff) and installs the new SW automatically. But you must increment the cache name to bust stale assets:

```javascript
// sw.js — line 1
// BEFORE:
const CACHE_NAME = 'shyam-portfolio-v1';

// AFTER update:
const CACHE_NAME = 'shyam-portfolio-v2';  // ← bump this
```

### What Happens During a Version Bump

```
You push new files to server
        │
        ▼
Browser detects sw.js changed (even 1 byte)
        │
        ▼
New SW enters "installing" state
• Pre-caches assets under new cache name: 'shyam-portfolio-v2'
        │
        ▼
New SW enters "waiting" state
• skipWaiting() → skips waiting immediately
        │
        ▼
New SW "activates"
• 'activate' event fires
• caches.keys() returns: ['shyam-portfolio-v1', 'shyam-portfolio-v2']
• Deletes 'shyam-portfolio-v1' (old)
• Keeps 'shyam-portfolio-v2' (new)
        │
        ▼
self.clients.claim() — takes control of all tabs
        │
        ▼
All subsequent requests served from v2 cache ✅
```

### Version History

| Version | Cache Name | Date | Changes |
|---------|-----------|------|---------|
| v1 | `shyam-portfolio-v1` | June 2025 | Initial PWA implementation |
| v2 | `shyam-portfolio-v2` | _(future)_ | _(add changelog here)_ |

---

## 20. Troubleshooting Guide

### Common Issues & Fixes

```
ISSUE: Install button never appears
────────────────────────────────────
Cause 1: Not on HTTPS
  Fix:   Deploy to shyamkishorsah.com.np — file:// and HTTP won't work

Cause 2: App already installed
  Fix:   Uninstall the PWA first (browser settings / app drawer)

Cause 3: Browser doesn't support beforeinstallprompt (iOS, Firefox)
  Fix:   Expected — the button only works on Chrome/Edge (Android + Desktop)

Cause 4: Chrome suppressed prompt (user dismissed recently)
  Fix:   Wait 90 days or test in incognito + clear site data
```

```
ISSUE: Service Worker not activating
──────────────────────────────────────
Cause: SW is in "waiting" state
  Fix:   DevTools → Application → Service Workers → click "skipWaiting"
         or close all tabs and reopen
         or in dev: check "Update on reload"
```

```
ISSUE: Old cached version shown after deploy
──────────────────────────────────────────────
Cause: CACHE_NAME not bumped
  Fix:   Change 'shyam-portfolio-v1' to 'shyam-portfolio-v2' in sw.js
         This forces old cache deletion on next activate
```

```
ISSUE: Lighthouse PWA audit fails "Not installable"
─────────────────────────────────────────────────────
Cause: Testing on localhost without HTTPS
  Fix:   Chrome treats localhost as secure — test via:
         npx serve -l 3000 .
         then open http://localhost:3000

Cause: Icons wrong size
  Fix:   Confirm icon-192.png is exactly 192×192 and icon-512.png is 512×512
         (both generated correctly — verified during setup)
```

```
ISSUE: Offline page shows blank / broken styles
─────────────────────────────────────────────────
Cause: CSS not in pre-cache list
  Fix:   Confirm all 5 CSS files are listed in PRECACHE_ASSETS in sw.js
         and that sw.js was served after the CSS files existed on the server
```

```
ISSUE: Fonts not loading offline
──────────────────────────────────
Cause: Fonts served from fonts.gstatic.com; SWR only caches after first visit
  Fix:   Visit site online at least once to prime the font cache
         Then go offline — fonts will be served from 'shyam-portfolio-v1'
```

### DevTools Quick Actions

| Action | How |
|--------|-----|
| Force SW update | Application → Service Workers → "Update" |
| Test offline | Application → Service Workers → tick "Offline" |
| Clear all caches | Application → Storage → "Clear site data" |
| Inspect cache entries | Application → Cache Storage → shyam-portfolio-v1 |
| Bypass SW for one request | Network → tick "Disable cache" |

---

## 21. Performance Impact

### Before vs After PWA

```
METRIC                    BEFORE PWA        AFTER PWA (cached)
──────────────────────────────────────────────────────────────
First Load (online)       ~600–1200ms        ~600–1200ms (same)
Repeat Visit (online)     ~300–600ms         ~15–50ms  ✅ 90% faster
Repeat Visit (offline)    ✗ Error            ~15–50ms  ✅ works
Font Load                 ~200–400ms         ~5ms (SWR cache)
CSS Load                  ~100–200ms         ~5ms (Cache-First)
JS Load                   ~200–500ms         ~5ms (Cache-First)
Image Load (profile)      ~300–800ms         ~10ms (Cache-First)
```

### Why Cache-First is Fast

```
  NORMAL (no SW):
  Browser → DNS → TCP → TLS → Server → Response
  ───────────────────────────────────────────────
  Latency: 100ms–1000ms+

  WITH SW (Cache-First):
  Browser → Service Worker → Cache API → Response
  ───────────────────────────────────────────────
  Latency: 5ms–30ms (all in memory / local disk)
```

---

## 22. Security Considerations

### Service Worker Security Model

```
┌─────────────────────────────────────────────────────────────┐
│                 SW SECURITY RULES                           │
│                                                             │
│  ✅ HTTPS REQUIRED                                          │
│     Service Workers only register on secure origins.       │
│     shyamkishorsah.com.np uses HTTPS + valid SSL cert.     │
│                                                             │
│  ✅ SAME-ORIGIN SCOPE                                       │
│     SW at /sw.js can only control pages under /           │
│     Cannot intercept requests from other domains.          │
│                                                             │
│  ✅ CACHE ISOLATION                                         │
│     Cache 'shyam-portfolio-v1' is per-origin.              │
│     Other sites cannot read this cache.                     │
│                                                             │
│  ✅ NO CREDENTIALS CACHED                                   │
│     Contact form uses POST — never intercepted by SW.      │
│     No auth tokens or personal data stored in cache.        │
│                                                             │
│  ✅ EXTERNAL PASSTHROUGH                                    │
│     Social links, GitHub, Drive bypass cache entirely.      │
│     No MITM risk for external navigations.                  │
│                                                             │
│  ✅ RESPONSE CLONING                                        │
│     response.clone() used before cache.put() so the        │
│     original stream remains usable.                         │
└─────────────────────────────────────────────────────────────┘
```

### What Is Never Cached

- POST requests (contact form submissions)
- API responses with credentials
- External social media links
- Google Drive file contents
- Any non-GET request

---

## 23. Future Enhancements

### Recommended Next Steps

| Enhancement | Priority | Complexity | Benefit |
|------------|----------|-----------|---------|
| Push Notifications | Medium | High | Re-engage visitors when new projects added |
| Background Sync | Low | Medium | Queue contact form submissions offline |
| Periodic Background Sync | Low | High | Auto-refresh cached content periodically |
| Share Target API | Low | Low | "Share to portfolio" from other apps |
| Web Share API | Medium | Low | Native share button on project cards |
| Badging API | Low | Low | Badge on icon for new content |
| Splash screen (custom) | High | Low | Add `screenshots` with `form_factor: "wide"` |
| Offline analytics | Medium | Medium | Queue GA events and flush when back online |
| Delta cache updates | Low | High | Only re-cache changed files on SW update |

### Upgrading the Service Worker

```javascript
// When you add new pages or assets, update sw.js:

// 1. Bump the version
const CACHE_NAME = 'shyam-portfolio-v2';

// 2. Add new URLs to PRECACHE_ASSETS
const PRECACHE_ASSETS = [
  ...existing assets...,
  '/new-page.html',                        // ← add new HTML
  '/assets/images/new-image.jpg',          // ← add new images
];

// 3. Push to GitHub Pages / server
// Browser detects sw.js changed → auto-installs v2 → deletes v1
```

### Adding Web Share API (Optional)

```javascript
// In main.js or a new share.js file:
function initWebShare() {
  const shareBtn = document.querySelector('[data-share]');
  if (!shareBtn || !navigator.share) return;

  shareBtn.style.display = 'flex';

  shareBtn.addEventListener('click', async () => {
    try {
      await navigator.share({
        title: 'Shyam Kishor Sah — Portfolio',
        text: 'Check out this Full Stack Developer & AI/ML portfolio!',
        url: 'https://shyamkishorsah.com.np',
      });
    } catch (err) {
      if (err.name !== 'AbortError') console.error('Share failed:', err);
    }
  });
}
```

---

## Quick Reference Card

```
╔═══════════════════════════════════════════════════════════════╗
║          PWA QUICK REFERENCE — SHYAM PORTFOLIO               ║
╠═══════════════════════════════════════════════════════════════╣
║                                                               ║
║  Cache Name:      shyam-portfolio-v1                         ║
║  SW File:         /sw.js                                      ║
║  Manifest:        /manifest.json                              ║
║  Install Script:  /assets/js/pwa.js                           ║
║  Theme Color:     #2563EB  (matches --color-primary)          ║
║  BG Color:        #050816  (matches --bg-base)                 ║
║  Start URL:       /index.html                                 ║
║  Scope:           /                                           ║
║  Display:         standalone                                  ║
║  Icon 192:        assets/images/icons/icon-192.png            ║
║  Icon 512:        assets/images/icons/icon-512.png            ║
║  Assets cached:   44 (pre-cache) + CDN (SWR runtime)         ║
║                                                               ║
╠═══════════════════════════════════════════════════════════════╣
║                                                               ║
║  STRATEGY MAP                                                 ║
║  ─────────────────────────────────────────                    ║
║  HTML pages       → Network-First + Offline Fallback          ║
║  CSS / JS / imgs  → Cache-First                               ║
║  CDN fonts/icons  → Stale-While-Revalidate                    ║
║  External links   → Network-Only (silent 503 offline)         ║
║                                                               ║
╠═══════════════════════════════════════════════════════════════╣
║                                                               ║
║  TO UPDATE SITE → bump CACHE_NAME in sw.js to v2             ║
║  TO TEST OFFLINE → DevTools → Application → SW → Offline     ║
║  TO AUDIT → DevTools → Lighthouse → PWA category             ║
║  TO INSTALL → Visit on HTTPS → navbar ⬇ button (Chrome)     ║
║               or Share → Add to Home Screen (iOS Safari)      ║
║                                                               ║
╚═══════════════════════════════════════════════════════════════╝
```

---

*Generated for the portfolio of **Shyam Kishor Sah** — Full Stack Developer & AI/ML Engineer*  
*Domain: [shyamkishorsah.com.np](https://shyamkishorsah.com.np) · GitHub: [@SKS-650](https://github.com/SKS-650)*
