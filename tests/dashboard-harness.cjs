'use strict';

const fs = require('node:fs');
const path = require('node:path');
const { JSDOM, VirtualConsole } = require('jsdom');

const dashboard = fs.readFileSync(path.join(__dirname, '../src/app/dashboard.html'), 'utf8');

function fixture() {
  const accuracies = [0, 80, 90, 90, 100, 100];
  return {
    app: { version: '1.9.2', supportedDlc: 17 },
    metadata: { source_name: 'demo-current.csv' },
    warnings: [],
    data: accuracies.map((accuracy, index) => ({
      music_id: 900000001 + index,
      chart_id: 3,
      mode: '6K',
      difficulty: 'Hard',
      level: [1, 10, 20.5, 23, 30, 35][index],
      accuracy,
      status: ['CLEAR', 'CLEAR', 'FC', 'FC', 'AB', 'FP'][index],
      play_count: index + 1,
      note_count: (index + 1) * 10,
      score: 1,
      clear_count: 1,
      max_combo: 1,
      official: true,
      frame_perfect: index === 5,
      title_ja: 'デモ ' + index,
      title_zh_cn: '示例 ' + index,
      title_en: 'Demo ' + index
    }))
  };
}

function create(payload = fixture(), { initialComparison = null } = {}) {
  const errors = [];
  const popups = [];
  const virtualConsole = new VirtualConsole();
  virtualConsole.on('jsdomError', error => errors.push(error));
  const instrumented = dashboard.replace('connect();applyLanguage();',
    'window.testGraphState = state; connect();applyLanguage();');
  const dom = new JSDOM(instrumented, {
    url: 'https://example.invalid/src/app/dashboard.html?lang=en',
    runScripts: 'dangerously',
    pretendToBeVisual: true,
    virtualConsole,
    beforeParse(window) {
      window.HTMLCanvasElement.prototype.getContext = () => new Proxy({}, {
        get: () => () => {}
      });
      window.ResizeObserver = class { observe() {} };
      const bridge = {
        getPayload: () => payload,
        getComparison: async () => initialComparison,
        getState: async () => ({
          language: 'en', busy: false, version: '1.9.2', supportedDlc: 17,
          comparison: null
        }),
        setLanguage: async language => ({ ok: true, language }),
        onStatus() {},
        onComparisonChanged() {},
        onLanguageChanged() {},
        exportReport() {}
      };
      window.analyzerWeb = bridge;
      window.desktop = bridge;
      window.open = () => {
        const child = new JSDOM('', { pretendToBeVisual: true, virtualConsole });
        const popup = child.window;
        popup.closed = false;
        popup.focus = () => {};
        const close = popup.close.bind(popup);
        popup.close = () => {
          if (popup.closed) return;
          popup.closed = true;
          popup.dispatchEvent(new popup.Event('pagehide'));
          close();
        };
        popups.push(popup);
        return popup;
      };
    }
  });
  const { window } = dom;
  const d = window.document;
  return {
    d, errors,
    state: window.testGraphState,
    ready: () => new Promise(resolve => setImmediate(resolve)),
    open() {
      d.getElementById('statisticsButton').click();
      return popups.at(-1);
    },
    change(id, value, event) {
      const element = d.getElementById(id);
      element.value = value;
      element.dispatchEvent(new window.Event(event, { bubbles: true }));
    },
    close() {
      for (const popup of popups) if (!popup.closed) popup.close();
      window.close();
    }
  };
}

function raw(popup, id) {
  return popup.document.getElementById(id).dataset.value;
}

module.exports = { fixture, create, raw };
