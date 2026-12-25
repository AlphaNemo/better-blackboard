// ==UserScript==
// @name         Better Blackboard (SUSTech UX Enhancer)
// @namespace    better-blackboard-sustech
// @version      0.1.2
// @description  Client-side UX improvements for SUSTech Blackboard Learn: high-contrast sticky sidebar, comfortable reading typography, optional soft dark mode, announcement/content filter & collapse, shortcuts, and portal layout polish.
// @updateURL    https://raw.githubusercontent.com/AlphaNemo/better-blackboard/main/better-blackboard.user.js
// @downloadURL  https://raw.githubusercontent.com/AlphaNemo/better-blackboard/main/better-blackboard.user.js
// @match        https://bb.sustech.edu.cn/*
// @run-at       document-end
// @grant        GM_getValue
// @grant        GM_setValue
// @grant        GM_registerMenuCommand
// ==/UserScript==

(function () {
  'use strict';

  const STORAGE_KEY = 'bb_ux_enhancer_cfg_v1';
  const STYLE_ID = 'bb-ux-enhancer-styles';

  const DEFAULT_CONFIG = {
    enabled: true,  // Total kill switch
    sidebar: true,  // P0: high-contrast sidebar + sticky independent scroll
    reader: true,   // P1: comfortable typography + image height cap
    dark: false,    // P1: soft dark mode (opt-in)
    layout: true,   // P1: announcement reflow + compact top chrome + portal reorder
    tools: true,    // P2: sidebar filter, list filter/collapse, keyboard shortcuts
  };

  const MODULE_META = [
    { key: 'enabled', label: '总开关（关闭即瞬间还原原站）', attr: 'data-bb-ux' },
    { key: 'sidebar', label: '侧栏高对比配色 + 独立吸顶滚动', attr: 'data-bb-sidebar' },
    { key: 'reader', label: '正文舒适排版 + 大图限高', attr: 'data-bb-reader' },
    { key: 'dark', label: '柔和深色模式（实验性）', attr: 'data-bb-dark' },
    { key: 'layout', label: '公告宽屏重排 + 顶栏紧凑 + 首页前置', attr: 'data-bb-layout' },
    { key: 'tools', label: '侧栏/列表筛选 + 折叠 + 快捷键', attr: 'data-bb-tools' },
  ];

  // Safe storage wrapper (supports both Tampermonkey GM_* and DevTools console testing)
  function loadConfig() {
    try {
      let raw = null;
      if (typeof GM_getValue === 'function') {
        raw = GM_getValue(STORAGE_KEY, null);
      } else {
        raw = window.localStorage.getItem(STORAGE_KEY);
      }
      if (!raw) return { ...DEFAULT_CONFIG };
      const parsed = typeof raw === 'string' ? JSON.parse(raw) : raw;
      if (!parsed || typeof parsed !== 'object') return { ...DEFAULT_CONFIG };
      const merged = { ...DEFAULT_CONFIG };
      for (const k of Object.keys(DEFAULT_CONFIG)) {
        if (typeof parsed[k] === 'boolean') merged[k] = parsed[k];
      }
      return merged;
    } catch (_err) {
      return { ...DEFAULT_CONFIG };
    }
  }

  function saveConfig(cfg) {
    try {
      const payload = JSON.stringify(cfg);
      if (typeof GM_setValue === 'function') {
        GM_setValue(STORAGE_KEY, payload);
      } else {
        window.localStorage.setItem(STORAGE_KEY, payload);
      }
    } catch (_err) {
      // Ignore storage quota or private mode errors
    }
  }

  let config = loadConfig();
  let sidebarFilterQuery = '';
  let listFilterQuery = '';

  function syncAttributes() {
    const root = document.documentElement;
    for (const m of MODULE_META) {
      root.setAttribute(m.attr, config[m.key] ? 'on' : 'off');
    }
  }

  function buildCSS() {
    return `
/* === Better Blackboard (SUSTech UX Enhancer) === */

/* ----------------------------------------------------------------
 * P0: High-Contrast Course Sidebar + Sticky Independent Scroll
 * ---------------------------------------------------------------- */
html[data-bb-ux="on"][data-bb-sidebar="on"] #navigationPane:not(.navcollapsed),
html[data-bb-ux="on"][data-bb-sidebar="on"] #navigationPane:not(.navcollapsed) #menuWrap,
html[data-bb-ux="on"][data-bb-sidebar="on"] #navigationPane:not(.navcollapsed) .menuWrap-inner,
html[data-bb-ux="on"][data-bb-sidebar="on"] #navigationPane:not(.navcollapsed) #courseMenuPalette,
html[data-bb-ux="on"][data-bb-sidebar="on"] #navigationPane:not(.navcollapsed) #courseMenuPalette_paletteTitleHeading,
html[data-bb-ux="on"][data-bb-sidebar="on"] #navigationPane:not(.navcollapsed) .navPaletteContent,
html[data-bb-ux="on"][data-bb-sidebar="on"] #navigationPane:not(.navcollapsed) #courseMenuPalette_contents {
  background-color: #22272e !important;
  background-image: none !important;
}

html[data-bb-ux="on"][data-bb-sidebar="on"] #navigationPane:not(.navcollapsed) #courseMenuPalette_contents li {
  background-color: transparent !important;
  background-image: none !important;
}

html[data-bb-ux="on"][data-bb-sidebar="on"] #navigationPane:not(.navcollapsed) ul.nav.u_floatThis-right,
html[data-bb-ux="on"][data-bb-sidebar="on"] #navigationPane:not(.navcollapsed) ul.nav.u_floatThis-right a {
  background-color: #22272e !important;
}

html[data-bb-ux="on"][data-bb-sidebar="on"] #navigationPane:not(.navcollapsed) #menuWrap {
  height: 100%;
}

html[data-bb-ux="on"][data-bb-sidebar="on"] #navigationPane:not(.navcollapsed) .menuWrap-inner {
  position: sticky;
  top: 8px;
  max-height: calc(100vh - 16px);
  overflow-y: auto;
  overscroll-behavior: contain;
  padding-bottom: 16px;
  box-sizing: border-box;
  scrollbar-width: thin;
  scrollbar-color: #4b5563 transparent;
}

html[data-bb-ux="on"][data-bb-sidebar="on"] #navigationPane:not(.navcollapsed) .menuWrap-inner::-webkit-scrollbar {
  width: 6px;
}

html[data-bb-ux="on"][data-bb-sidebar="on"] #navigationPane:not(.navcollapsed) .menuWrap-inner::-webkit-scrollbar-thumb {
  background: #4b5563;
  border-radius: 3px;
}

html[data-bb-ux="on"][data-bb-sidebar="on"] #navigationPane:not(.navcollapsed) .menuWrap-inner::-webkit-scrollbar-track {
  background: transparent;
}

html[data-bb-ux="on"][data-bb-sidebar="on"] #courseMenuPalette_paletteTitleHeading h3,
html[data-bb-ux="on"][data-bb-sidebar="on"] #courseMenuPalette_paletteTitleHeading a,
html[data-bb-ux="on"][data-bb-sidebar="on"] #courseMenuPalette_paletteTitleHeading span {
  color: #f0f6fc !important;
  background: transparent !important;
}

html[data-bb-ux="on"][data-bb-sidebar="on"] #courseMenuPalette_contents li.subhead h3,
html[data-bb-ux="on"][data-bb-sidebar="on"] #courseMenuPalette_contents li.subhead span {
  color: #8b949e !important;
  font-size: 11.5px !important;
  font-weight: 600 !important;
  letter-spacing: 0.03em;
}

html[data-bb-ux="on"][data-bb-sidebar="on"] #courseMenuPalette_contents li.divider hr {
  border: 0 !important;
  border-top: 1px solid #373e47 !important;
  margin: 6px 12px !important;
}

html[data-bb-ux="on"][data-bb-sidebar="on"] #courseMenuPalette_contents li a,
html[data-bb-ux="on"][data-bb-sidebar="on"] #courseMenuPalette_contents li a span {
  color: #e6edf3 !important;
  line-height: 1.45 !important;
  text-decoration: none !important;
}

html[data-bb-ux="on"][data-bb-sidebar="on"] #courseMenuPalette_contents li a {
  display: block;
  padding: 6px 12px !important;
  margin: 1px 6px !important;
  border-radius: 6px;
  border-left: 3px solid transparent;
  transition: background-color 0.12s ease, color 0.12s ease;
}

html[data-bb-ux="on"][data-bb-sidebar="on"] #courseMenuPalette_contents li a:hover {
  background-color: rgba(255, 255, 255, 0.1) !important;
}

html[data-bb-ux="on"][data-bb-sidebar="on"] #courseMenuPalette_contents li a:hover,
html[data-bb-ux="on"][data-bb-sidebar="on"] #courseMenuPalette_contents li a:hover span {
  color: #ffffff !important;
}

html[data-bb-ux="on"][data-bb-sidebar="on"] #courseMenuPalette_contents li[data-bb-active="1"] > a {
  background-color: rgba(88, 166, 255, 0.18) !important;
  border-left-color: #58a6ff;
  padding-left: 9px !important;
  font-weight: 600;
}

html[data-bb-ux="on"][data-bb-sidebar="on"] #courseMenuPalette_contents li[data-bb-active="1"] > a,
html[data-bb-ux="on"][data-bb-sidebar="on"] #courseMenuPalette_contents li[data-bb-active="1"] > a span {
  color: #ffffff !important;
}

/* ----------------------------------------------------------------
 * P1: Comfortable Reading Typography & Image Height Cap
 * ---------------------------------------------------------------- */
html[data-bb-ux="on"][data-bb-reader="on"] #contentPanel[role="main"],
html[data-bb-ux="on"][data-bb-reader="on"] #contentPanel[role="main"] .vtbegenerated,
html[data-bb-ux="on"][data-bb-reader="on"] #contentPanel[role="main"] .details {
  font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", "PingFang SC", "Microsoft YaHei", "Open Sans", sans-serif;
}

html[data-bb-ux="on"][data-bb-reader="on"] #contentPanel[role="main"] .vtbegenerated,
html[data-bb-ux="on"][data-bb-reader="on"] #contentPanel[role="main"] .vtbegenerated p,
html[data-bb-ux="on"][data-bb-reader="on"] #contentPanel[role="main"] .vtbegenerated li {
  font-size: 15px !important;
  line-height: 1.72 !important;
  color: #1f2328;
}

html[data-bb-ux="on"][data-bb-reader="on"] #contentPanel[role="main"] .vtbegenerated p {
  margin-bottom: 0.75em !important;
}

html[data-bb-ux="on"][data-bb-reader="on"] #announcementList > li,
html[data-bb-ux="on"][data-bb-reader="on"] #content_listContainer > li.liItem {
  border-bottom: 1px solid #e5e7eb !important;
  padding: 16px 20px !important;
}

html[data-bb-ux="on"][data-bb-reader="on"] #announcementList > li h3,
html[data-bb-ux="on"][data-bb-reader="on"] #content_listContainer > li h3 {
  font-size: 16px !important;
  line-height: 1.45 !important;
  margin-bottom: 6px !important;
}

html[data-bb-ux="on"][data-bb-reader="on"] #containerdiv .vtbegenerated img {
  max-width: 100% !important;
  height: auto !important;
  max-height: 70vh;
  object-fit: contain;
  border-radius: 4px;
}

/* ----------------------------------------------------------------
 * P1: Optional Soft Dark Mode (No pure #000 / #fff)
 * ---------------------------------------------------------------- */
html[data-bb-ux="on"][data-bb-dark="on"],
html[data-bb-ux="on"][data-bb-dark="on"] body#learn-oe-body,
html[data-bb-ux="on"][data-bb-dark="on"] #globalNavPageContentArea,
html[data-bb-ux="on"][data-bb-dark="on"] #contentPanel,
html[data-bb-ux="on"][data-bb-dark="on"] #contentPanel .contentBox,
html[data-bb-ux="on"][data-bb-dark="on"] .locationPane {
  background-color: #14171c !important;
  background-image: none !important;
  color: #d8dee9 !important;
}

html[data-bb-ux="on"][data-bb-dark="on"] #breadcrumbs,
html[data-bb-ux="on"][data-bb-dark="on"] #pageTitleDiv,
html[data-bb-ux="on"][data-bb-dark="on"] #actionbar,
html[data-bb-ux="on"][data-bb-dark="on"] .actionBar {
  background-color: #1c2128 !important;
  background-image: none !important;
  border-color: #30363d !important;
  color: #d8dee9 !important;
}

html[data-bb-ux="on"][data-bb-dark="on"] #containerdiv,
html[data-bb-ux="on"][data-bb-dark="on"] #announcementList > li,
html[data-bb-ux="on"][data-bb-dark="on"] #content_listContainer > li.liItem,
html[data-bb-ux="on"][data-bb-dark="on"] .portlet {
  background-color: #1c2128 !important;
  background-image: none !important;
  border-color: #30363d !important;
  color: #d8dee9 !important;
}

html[data-bb-ux="on"][data-bb-dark="on"] .portlet .moduleTitle,
html[data-bb-ux="on"][data-bb-dark="on"] .portlet h2,
html[data-bb-ux="on"][data-bb-dark="on"] .portlet .edit_controls {
  background-color: #22272e !important;
  background-image: none !important;
  border-color: #30363d !important;
  color: #e6edf3 !important;
}

html[data-bb-ux="on"][data-bb-dark="on"] .portlet .collapsible,
html[data-bb-ux="on"][data-bb-dark="on"] .portlet .moduleBody,
html[data-bb-ux="on"][data-bb-dark="on"] .portlet .portletBlock {
  background-color: #1c2128 !important;
  color: #d8dee9 !important;
}

html[data-bb-ux="on"][data-bb-dark="on"] #contentPanel .vtbegenerated,
html[data-bb-ux="on"][data-bb-dark="on"] #contentPanel .vtbegenerated p,
html[data-bb-ux="on"][data-bb-dark="on"] #contentPanel .vtbegenerated li,
html[data-bb-ux="on"][data-bb-dark="on"] #contentPanel .details,
html[data-bb-ux="on"][data-bb-dark="on"] #pageTitleDiv h1,
html[data-bb-ux="on"][data-bb-dark="on"] #pageTitleDiv span,
html[data-bb-ux="on"][data-bb-dark="on"] #containerdiv h3,
html[data-bb-ux="on"][data-bb-dark="on"] #containerdiv h3 span[style*="color"],
html[data-bb-ux="on"][data-bb-dark="on"] #containerdiv .vtbegenerated [style*="color:#000"],
html[data-bb-ux="on"][data-bb-dark="on"] #containerdiv .vtbegenerated [style*="color: #000"],
html[data-bb-ux="on"][data-bb-dark="on"] #containerdiv .vtbegenerated [style*="rgb(0, 0, 0)"] {
  color: #d8dee9 !important;
}

html[data-bb-ux="on"][data-bb-dark="on"] #announcementList > li .announcementInfo,
html[data-bb-ux="on"][data-bb-dark="on"] .details .announcementInfo,
html[data-bb-ux="on"][data-bb-dark="on"] #breadcrumbs li,
html[data-bb-ux="on"][data-bb-dark="on"] #breadcrumbs span {
  color: #9aa4b2 !important;
}

html[data-bb-ux="on"][data-bb-dark="on"] #containerdiv a,
html[data-bb-ux="on"][data-bb-dark="on"] #breadcrumbs a,
html[data-bb-ux="on"][data-bb-dark="on"] .portlet a {
  color: #79c0ff !important;
}

html[data-bb-ux="on"][data-bb-dark="on"] #containerdiv table,
html[data-bb-ux="on"][data-bb-dark="on"] #containerdiv td,
html[data-bb-ux="on"][data-bb-dark="on"] #containerdiv th {
  border-color: #30363d !important;
  color: #d8dee9 !important;
}

/* ----------------------------------------------------------------
 * P1: Announcement Reflow, Compact Top Chrome & Portal Reorder
 * ---------------------------------------------------------------- */
html[data-bb-ux="on"][data-bb-layout="on"] #announcementList > li {
  position: relative;
}

html[data-bb-ux="on"][data-bb-layout="on"] #announcementList > li .details {
  width: auto !important;
  max-width: 860px;
  margin-right: 0 !important;
  padding-right: 0 !important;
}

html[data-bb-ux="on"][data-bb-layout="on"] #announcementList > li .announcementInfo {
  position: static !important;
  width: auto !important;
  height: auto !important;
  display: flex;
  flex-wrap: wrap;
  gap: 6px 18px;
  padding: 8px 12px !important;
  margin-top: 10px !important;
  border-top: 1px dashed rgba(128, 128, 128, 0.3) !important;
  font-size: 12.5px !important;
  opacity: 0.85;
  background: transparent !important;
}

html[data-bb-ux="on"][data-bb-layout="on"] #announcementList > li .announcementInfo p {
  margin: 0 !important;
}

/* Compact top chrome (never hiding navigation buttons/links) */
html[data-bb-ux="on"][data-bb-layout="on"] #breadcrumbs {
  padding-top: 4px !important;
  padding-bottom: 4px !important;
  min-height: 0 !important;
  height: auto !important;
}

html[data-bb-ux="on"][data-bb-layout="on"] #breadcrumbs .path {
  padding: 4px 12px !important;
  line-height: 1.4 !important;
}

html[data-bb-ux="on"][data-bb-layout="on"] #pageTitleDiv {
  padding-top: 8px !important;
  padding-bottom: 8px !important;
  min-height: 0 !important;
  height: auto !important;
}

html[data-bb-ux="on"][data-bb-layout="on"] #contentPanel .contentBox {
  padding-top: 4px !important;
}

html[data-bb-ux="on"][data-bb-layout="on"] #containerdiv {
  margin-top: 8px !important;
  padding-top: 8px !important;
}

/* Content list icon indent cleanup (listContent.jsp) */
html[data-bb-ux="on"][data-bb-layout="on"] #content_listContainer > li.liItem img.item_icon {
  width: 32px !important;
  height: 32px !important;
  object-fit: contain;
}

html[data-bb-ux="on"][data-bb-layout="on"] #content_listContainer > li.liItem .details .vtbegenerated {
  margin-left: 0 !important;
  padding-left: 0 !important;
  max-width: 860px;
}

/* Portal homepage column reorder (CSS flex order only, preserves DOM & drag-drop) */
html[data-bb-ux="on"][data-bb-layout="on"] .containerPortal {
  display: flex !important;
  flex-wrap: wrap;
  gap: 16px;
  align-items: flex-start;
  box-sizing: border-box;
}

html[data-bb-ux="on"][data-bb-layout="on"] .containerPortal > #moduleReorderControls {
  flex: 0 0 100%;
  order: 0;
}

html[data-bb-ux="on"][data-bb-layout="on"] .containerPortal > #column1 {
  order: 1;
  float: none !important;
  flex: 3 1 540px;
  width: auto !important;
  min-width: 0;
}

html[data-bb-ux="on"][data-bb-layout="on"] .containerPortal > #column0 {
  order: 2;
  float: none !important;
  flex: 2 1 340px;
  width: auto !important;
  min-width: 0;
}

html[data-bb-ux="on"][data-bb-layout="on"] .portlet a {
  font-size: 14px !important;
  line-height: 1.8 !important;
}

/* ----------------------------------------------------------------
 * P2: Sidebar Filter, List Toolbar, Collapse Buttons
 * ---------------------------------------------------------------- */
.bb-ux-sidebar-filter-wrap,
.bb-ux-list-toolbar,
.bb-ux-collapse-btn {
  display: none;
}

html[data-bb-ux="on"][data-bb-tools="on"] .bb-ux-sidebar-filter-wrap {
  display: block;
  padding: 6px 8px;
  background: transparent;
}

html[data-bb-ux="on"][data-bb-tools="on"] .bb-ux-sidebar-filter {
  width: 100%;
  box-sizing: border-box;
  padding: 5px 8px;
  font-size: 12.5px;
  border-radius: 6px;
  border: 1px solid #444c56;
  background: #1c2128;
  color: #e6edf3;
  outline: none;
}

html[data-bb-ux="on"][data-bb-tools="on"] .bb-ux-sidebar-filter::placeholder {
  color: #8b949e;
}

html[data-bb-ux="on"][data-bb-tools="on"] .bb-ux-sidebar-filter:focus {
  border-color: #58a6ff;
  box-shadow: 0 0 0 2px rgba(88, 166, 255, 0.25);
}

html[data-bb-ux="on"][data-bb-tools="on"] #courseMenuPalette_contents li[data-bb-filtered="1"],
html[data-bb-ux="on"][data-bb-tools="on"] #announcementList > li[data-bb-filtered="1"],
html[data-bb-ux="on"][data-bb-tools="on"] #content_listContainer > li[data-bb-filtered="1"] {
  display: none !important;
}

html[data-bb-ux="on"][data-bb-tools="on"] .bb-ux-list-toolbar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
  padding: 8px 12px;
  margin: 0 0 10px 0;
  border: 1px solid #d0d7de;
  border-radius: 8px;
  background: #f6f8fa;
  font-size: 13px;
  color: #24292f;
}

html[data-bb-ux="on"][data-bb-dark="on"][data-bb-tools="on"] .bb-ux-list-toolbar {
  background: #22272e;
  border-color: #30363d;
  color: #d8dee9;
}

html[data-bb-ux="on"][data-bb-tools="on"] .bb-ux-list-filter {
  flex: 1 1 200px;
  max-width: 340px;
  padding: 5px 10px;
  font-size: 13px;
  border-radius: 6px;
  border: 1px solid #d0d7de;
  background: #ffffff;
  color: #1f2328;
  outline: none;
}

html[data-bb-ux="on"][data-bb-dark="on"][data-bb-tools="on"] .bb-ux-list-filter {
  background: #14171c;
  border-color: #373e47;
  color: #d8dee9;
}

html[data-bb-ux="on"][data-bb-tools="on"] .bb-ux-list-filter:focus {
  border-color: #0969da;
  box-shadow: 0 0 0 2px rgba(9, 105, 218, 0.2);
}

html[data-bb-ux="on"][data-bb-tools="on"] .bb-ux-list-count {
  font-size: 12px;
  opacity: 0.78;
  margin-right: auto;
}

html[data-bb-ux="on"][data-bb-tools="on"] .bb-ux-toolbar-btn {
  padding: 4px 10px;
  font-size: 12px;
  border-radius: 6px;
  border: 1px solid #d0d7de;
  background: #ffffff;
  color: #24292f;
  cursor: pointer;
}

html[data-bb-ux="on"][data-bb-tools="on"] .bb-ux-toolbar-btn:hover {
  background: #eaeef2;
}

html[data-bb-ux="on"][data-bb-dark="on"][data-bb-tools="on"] .bb-ux-toolbar-btn {
  background: #2d333b;
  border-color: #444c56;
  color: #d8dee9;
}

html[data-bb-ux="on"][data-bb-dark="on"][data-bb-tools="on"] .bb-ux-toolbar-btn:hover {
  background: #373e47;
}

html[data-bb-ux="on"][data-bb-tools="on"] .bb-ux-collapse-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  margin-left: 8px;
  padding: 1px 7px;
  font-size: 11.5px;
  font-weight: 500;
  line-height: 1.5;
  border-radius: 4px;
  border: 1px solid #d0d7de;
  background: #f6f8fa;
  color: #57606a;
  cursor: pointer;
  vertical-align: middle;
}

html[data-bb-ux="on"][data-bb-tools="on"] .bb-ux-collapse-btn:hover {
  background: #eaeef2;
  color: #1f2328;
}

html[data-bb-ux="on"][data-bb-dark="on"][data-bb-tools="on"] .bb-ux-collapse-btn {
  background: #2d333b;
  border-color: #444c56;
  color: #adbac7;
}

html[data-bb-ux="on"][data-bb-tools="on"] #announcementList > li[data-bb-collapsed="1"] .details,
html[data-bb-ux="on"][data-bb-tools="on"] #announcementList > li[data-bb-collapsed="1"] .announcementInfo,
html[data-bb-ux="on"][data-bb-tools="on"] #content_listContainer > li[data-bb-collapsed="1"] .details,
html[data-bb-ux="on"][data-bb-tools="on"] #content_listContainer > li[data-bb-collapsed="1"] .attachments {
  display: none !important;
}

/* ----------------------------------------------------------------
 * Floating Toggle FAB & Settings Panel (Always visible, independent)
 * ---------------------------------------------------------------- */
#bb-ux-fab {
  position: fixed;
  right: 18px;
  bottom: 18px;
  z-index: 2147483000;
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 6px 11px;
  font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", "PingFang SC", "Microsoft YaHei", sans-serif;
  font-size: 12px;
  font-weight: 600;
  border-radius: 999px;
  border: 1px solid #30363d;
  background: #22272e;
  color: #e6edf3;
  box-shadow: 0 3px 10px rgba(0, 0, 0, 0.25);
  cursor: pointer;
  opacity: 0.72;
  transition: opacity 0.15s ease, transform 0.15s ease;
}

#bb-ux-fab:hover {
  opacity: 1;
  transform: translateY(-1px);
}

html[data-bb-ux="off"] #bb-ux-fab {
  background: #f6f8fa;
  color: #57606a;
  border-color: #d0d7de;
}

#bb-ux-panel {
  position: fixed;
  right: 18px;
  bottom: 58px;
  z-index: 2147483001;
  width: 270px;
  padding: 12px 14px;
  border-radius: 10px;
  border: 1px solid #30363d;
  background: #22272e;
  color: #e6edf3;
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.35);
  font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", "PingFang SC", "Microsoft YaHei", sans-serif;
  font-size: 12.5px;
  display: none;
}

#bb-ux-panel.open {
  display: block;
}

#bb-ux-panel .bb-ux-panel-title {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-weight: 700;
  font-size: 13px;
  margin-bottom: 8px;
  padding-bottom: 6px;
  border-bottom: 1px solid #373e47;
}

#bb-ux-panel .bb-ux-panel-close {
  border: none;
  background: transparent;
  color: #8b949e;
  font-size: 16px;
  line-height: 1;
  cursor: pointer;
  padding: 0 4px;
}

#bb-ux-panel .bb-ux-panel-close:hover {
  color: #ffffff;
}

#bb-ux-panel label.bb-ux-opt {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 5px 2px;
  cursor: pointer;
  user-select: none;
}

#bb-ux-panel label.bb-ux-opt input[type="checkbox"] {
  accent-color: #58a6ff;
  cursor: pointer;
}

#bb-ux-panel .bb-ux-panel-hint {
  margin-top: 8px;
  padding-top: 6px;
  border-top: 1px solid #373e47;
  font-size: 11px;
  line-height: 1.5;
  color: #8b949e;
}
`;
  }

  function injectStyles() {
    if (document.getElementById(STYLE_ID)) return;
    const style = document.createElement('style');
    style.id = STYLE_ID;
    style.textContent = buildCSS();
    (document.head || document.documentElement).appendChild(style);
  }

  // Highlight active sidebar menu item by URL parameter matching
  function markActiveSidebarItem() {
    const list = document.getElementById('courseMenuPalette_contents');
    if (!list) return;

    const curUrl = new URL(location.href);
    const curContentId = curUrl.searchParams.get('content_id');
    const curToolId = curUrl.searchParams.get('tool_id');
    const curHandle = curUrl.searchParams.get('handle');

    const items = list.querySelectorAll('li');
    for (const li of items) {
      li.removeAttribute('data-bb-active');
      const a = li.querySelector('a[href]');
      if (!a) continue;
      let targetUrl;
      try {
        targetUrl = new URL(a.getAttribute('href'), location.origin);
      } catch (_err) {
        continue;
      }
      const cId = targetUrl.searchParams.get('content_id');
      const tId = targetUrl.searchParams.get('tool_id');
      const handle = targetUrl.searchParams.get('handle');

      const matched =
        (curContentId && cId && curContentId === cId) ||
        (curToolId && tId && curToolId === tId) ||
        (curHandle && handle && curHandle === handle) ||
        (targetUrl.pathname === curUrl.pathname && targetUrl.search === curUrl.search);

      if (matched) {
        li.setAttribute('data-bb-active', '1');
      }
    }
  }

  // Sidebar quick filter
  function applySidebarFilter(query) {
    sidebarFilterQuery = (query || '').trim().toLowerCase();
    const list = document.getElementById('courseMenuPalette_contents');
    if (!list) return;
    const items = list.querySelectorAll(':scope > li');
    const hasQuery = Boolean(sidebarFilterQuery && config.enabled && config.tools);
    for (const li of items) {
      if (!hasQuery) {
        li.removeAttribute('data-bb-filtered');
        continue;
      }
      if (li.classList.contains('divider') || li.classList.contains('subhead')) {
        li.setAttribute('data-bb-filtered', '1');
        continue;
      }
      const text = (li.textContent || '').trim().toLowerCase();
      if (text.includes(sidebarFilterQuery)) {
        li.removeAttribute('data-bb-filtered');
      } else {
        li.setAttribute('data-bb-filtered', '1');
      }
    }
  }

  function enhanceSidebarFilter() {
    const palette = document.getElementById('courseMenuPalette');
    const list = document.getElementById('courseMenuPalette_contents');
    if (!palette || !list) return;
    if (palette.querySelector('.bb-ux-sidebar-filter-wrap')) return;

    const wrap = document.createElement('div');
    wrap.className = 'bb-ux-sidebar-filter-wrap';
    const input = document.createElement('input');
    input.type = 'search';
    input.className = 'bb-ux-sidebar-filter';
    input.placeholder = '筛选课程菜单...';
    input.setAttribute('aria-label', '筛选课程菜单');
    input.value = sidebarFilterQuery;
    input.addEventListener('input', () => applySidebarFilter(input.value));
    wrap.appendChild(input);
    list.parentNode.insertBefore(wrap, list);
  }

  // Target list helper (announcements or listContent.jsp)
  function getContentList() {
    return (
      document.getElementById('announcementList') ||
      document.getElementById('content_listContainer')
    );
  }

  function updateListCount() {
    const list = getContentList();
    const countEl = document.querySelector('.bb-ux-list-count');
    if (!list || !countEl) return;
    const items = list.querySelectorAll(':scope > li');
    let visible = 0;
    for (const li of items) {
      if (li.getAttribute('data-bb-filtered') !== '1') visible += 1;
    }
    countEl.textContent = `显示 ${visible} / ${items.length} 项`;
  }

  function applyListFilter(query) {
    listFilterQuery = (query || '').trim().toLowerCase();
    const list = getContentList();
    if (!list) return;
    const items = list.querySelectorAll(':scope > li');
    const hasQuery = Boolean(listFilterQuery && config.enabled && config.tools);
    for (const li of items) {
      if (!hasQuery) {
        li.removeAttribute('data-bb-filtered');
        continue;
      }
      const text = (li.textContent || '').trim().toLowerCase();
      if (text.includes(listFilterQuery)) {
        li.removeAttribute('data-bb-filtered');
      } else {
        li.setAttribute('data-bb-filtered', '1');
      }
    }
    updateListCount();
  }

  function setItemCollapsed(li, collapsed) {
    const btn = li.querySelector('.bb-ux-collapse-btn');
    if (collapsed) {
      li.setAttribute('data-bb-collapsed', '1');
      if (btn) {
        btn.setAttribute('aria-expanded', 'false');
        btn.textContent = '展开';
      }
    } else {
      li.removeAttribute('data-bb-collapsed');
      if (btn) {
        btn.setAttribute('aria-expanded', 'true');
        btn.textContent = '收起';
      }
    }
  }

  function enhanceListToolbar() {
    const list = getContentList();
    if (!list || !list.parentNode) return;

    if (!document.querySelector('.bb-ux-list-toolbar')) {
      const bar = document.createElement('div');
      bar.className = 'bb-ux-list-toolbar';

      const input = document.createElement('input');
      input.type = 'search';
      input.className = 'bb-ux-list-filter';
      input.placeholder = '筛选本页内容... ( / )';
      input.setAttribute('aria-label', '筛选本页内容');
      input.value = listFilterQuery;
      input.addEventListener('input', () => applyListFilter(input.value));

      const count = document.createElement('span');
      count.className = 'bb-ux-list-count';

      const collapseAllBtn = document.createElement('button');
      collapseAllBtn.type = 'button';
      collapseAllBtn.className = 'bb-ux-toolbar-btn';
      collapseAllBtn.textContent = '全部折叠';
      collapseAllBtn.addEventListener('click', () => {
        for (const li of list.querySelectorAll(':scope > li')) {
          setItemCollapsed(li, true);
        }
      });

      const expandAllBtn = document.createElement('button');
      expandAllBtn.type = 'button';
      expandAllBtn.className = 'bb-ux-toolbar-btn';
      expandAllBtn.textContent = '全部展开';
      expandAllBtn.addEventListener('click', () => {
        for (const li of list.querySelectorAll(':scope > li')) {
          setItemCollapsed(li, false);
        }
      });

      bar.appendChild(input);
      bar.appendChild(count);
      bar.appendChild(collapseAllBtn);
      bar.appendChild(expandAllBtn);
      list.parentNode.insertBefore(bar, list);
    }

    // Per-item standalone collapse button (never intercepts clicks on <a> inside <h3>)
    const items = list.querySelectorAll(':scope > li');
    for (const li of items) {
      if (li.getAttribute('data-bb-enhanced') === '1') continue;
      const h3 = li.querySelector('h3');
      const hasBody = Boolean(
        li.querySelector('.details, .announcementInfo, .attachments')
      );
      if (!h3 || !hasBody) continue;

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'bb-ux-collapse-btn';
      btn.setAttribute('aria-expanded', 'true');
      btn.textContent = '收起';
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const isCollapsed = li.getAttribute('data-bb-collapsed') === '1';
        setItemCollapsed(li, !isCollapsed);
      });

      h3.appendChild(btn);
      li.setAttribute('data-bb-enhanced', '1');
    }

    updateListCount();
  }

  function resetTransientDomState() {
    for (const el of document.querySelectorAll('[data-bb-filtered="1"]')) {
      el.removeAttribute('data-bb-filtered');
    }
    for (const li of document.querySelectorAll('[data-bb-collapsed="1"]')) {
      setItemCollapsed(li, false);
    }
    updateListCount();
  }

  function syncPanelCheckboxes() {
    const panel = document.getElementById('bb-ux-panel');
    if (!panel) return;
    for (const m of MODULE_META) {
      const cb = panel.querySelector(`input[data-bb-key="${m.key}"]`);
      if (cb) cb.checked = Boolean(config[m.key]);
    }
  }

  function applyConfig() {
    syncAttributes();
    saveConfig(config);
    syncPanelCheckboxes();
    if (!config.enabled || !config.tools) {
      resetTransientDomState();
    } else {
      applySidebarFilter(sidebarFilterQuery);
      applyListFilter(listFilterQuery);
    }
    if (config.enabled && config.sidebar) {
      markActiveSidebarItem();
    }
  }

  function mountControlUI() {
    if (document.getElementById('bb-ux-fab')) return;

    const fab = document.createElement('button');
    fab.id = 'bb-ux-fab';
    fab.type = 'button';
    fab.textContent = 'BB 体验';
    fab.title = '打开 Better Blackboard 设置面板';

    const panel = document.createElement('div');
    panel.id = 'bb-ux-panel';
    panel.setAttribute('role', 'dialog');
    panel.setAttribute('aria-label', 'Better Blackboard 设置');

    const title = document.createElement('div');
    title.className = 'bb-ux-panel-title';
    const titleText = document.createElement('span');
    titleText.textContent = 'Better Blackboard';
    const closeBtn = document.createElement('button');
    closeBtn.type = 'button';
    closeBtn.className = 'bb-ux-panel-close';
    closeBtn.textContent = '×';
    closeBtn.setAttribute('aria-label', '关闭面板');
    title.appendChild(titleText);
    title.appendChild(closeBtn);
    panel.appendChild(title);

    for (const m of MODULE_META) {
      const label = document.createElement('label');
      label.className = 'bb-ux-opt';
      const cb = document.createElement('input');
      cb.type = 'checkbox';
      cb.setAttribute('data-bb-key', m.key);
      cb.checked = Boolean(config[m.key]);
      cb.addEventListener('change', () => {
        config[m.key] = cb.checked;
        applyConfig();
      });
      const text = document.createElement('span');
      text.textContent = m.label;
      label.appendChild(cb);
      label.appendChild(text);
      panel.appendChild(label);
    }

    const hint = document.createElement('div');
    hint.className = 'bb-ux-panel-hint';
    hint.textContent = '快捷键：[ 折叠侧栏 · / 聚焦筛选 · t 回顶部。关闭任意项或总开关即可即时还原。';
    panel.appendChild(hint);

    fab.addEventListener('click', () => {
      panel.classList.toggle('open');
    });
    closeBtn.addEventListener('click', () => {
      panel.classList.remove('open');
    });

    document.body.appendChild(fab);
    document.body.appendChild(panel);
  }

  function registerMenuCommands() {
    if (typeof GM_registerMenuCommand !== 'function') return;
    GM_registerMenuCommand('切换 Better Blackboard 总开关', () => {
      config.enabled = !config.enabled;
      applyConfig();
    });
    GM_registerMenuCommand('打开 Better Blackboard 设置面板', () => {
      const panel = document.getElementById('bb-ux-panel');
      if (panel) panel.classList.add('open');
    });
  }

  function bindShortcuts() {
    document.addEventListener('keydown', (e) => {
      if (!config.enabled || !config.tools) return;
      if (e.ctrlKey || e.altKey || e.metaKey) return;
      const t = e.target;
      if (
        t &&
        (t.tagName === 'INPUT' ||
          t.tagName === 'TEXTAREA' ||
          t.tagName === 'SELECT' ||
          t.isContentEditable)
      ) {
        return;
      }

      if (e.key === '[') {
        const puller = document.getElementById('menuPuller');
        if (puller) {
          e.preventDefault();
          puller.click();
        }
      } else if (e.key === '/') {
        const listInput = document.querySelector('.bb-ux-list-filter');
        const sidebarInput = document.querySelector('.bb-ux-sidebar-filter');
        const targetInput =
          (listInput && listInput.offsetParent !== null && listInput) ||
          (sidebarInput && sidebarInput.offsetParent !== null && sidebarInput);
        if (targetInput) {
          e.preventDefault();
          targetInput.focus();
          targetInput.select();
        }
      } else if (e.key === 't' || e.key === 'T') {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    });
  }

  function enhanceAll() {
    markActiveSidebarItem();
    enhanceSidebarFilter();
    enhanceListToolbar();
    if (config.enabled && config.tools) {
      applySidebarFilter(sidebarFilterQuery);
      applyListFilter(listFilterQuery);
    }
  }

  let observerTimer = null;
  function setupObserver() {
    const targets = [
      document.getElementById('contentPanel'),
      document.getElementById('navigationPane'),
    ].filter(Boolean);
    if (targets.length === 0 || typeof MutationObserver !== 'function') return;

    const obs = new MutationObserver(() => {
      if (observerTimer) window.clearTimeout(observerTimer);
      observerTimer = window.setTimeout(() => {
        observerTimer = null;
        enhanceAll();
      }, 200);
    });

    for (const el of targets) {
      obs.observe(el, { childList: true, subtree: true });
    }
  }

  function init() {
    injectStyles();
    syncAttributes();
    mountControlUI();
    registerMenuCommands();
    bindShortcuts();
    enhanceAll();
    setupObserver();
  }

  init();
})();
