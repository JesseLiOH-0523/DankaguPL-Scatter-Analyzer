'use strict';

(() => {
  const info = { version: '1.9.2', supportedDlc: 17 };
  const strings = {
    en: {
      intro: 'Explore your chart accuracy by difficulty. Open a second report to track your progress or compare scores with another player.',
      browse: 'Open CSV report…', formats: 'Choose a CSV exported by Scatter Analyzer. Your report stays in this browser.',
      need: 'Starting with a game save?', guide: 'Open your .sv file in the Windows app and choose Export full report. Then open that CSV here.',
      windows: 'Find the Windows download', language: 'Language', loading: 'Reading report…', dashboard: 'Accuracy scatter plot',
      schema: 'Choose a CSV report exported by Scatter Analyzer.', format: 'This report contains unreadable columns or chart records.',
      size: 'Choose a nonempty CSV report of up to 64 MiB.', read: 'The file could not be read. Try selecting it again.',
      engine: 'The browser could not start the report reader. Reload this page in an up-to-date browser.'
    },
    'zh-CN': {
      intro: '按谱面等级查看准确度。打开第二份报告，可以追踪自己的进步，也可以和其他玩家逐谱对比。',
      browse: '打开 CSV 报告…', formats: '请选择 Scatter Analyzer 导出的 CSV。报告只在当前浏览器中读取。',
      need: '手里是游戏存档？', guide: '在 Windows 版中打开 .sv 存档，选择「导出完整报告」，再在这里打开导出的 CSV。',
      windows: '前往 Windows 版下载页', language: '语言', loading: '正在读取报告…', dashboard: '准确度散点图',
      schema: '请选择 Scatter Analyzer 导出的 CSV 报告。', format: '此报告的列结构或谱面成绩无法读取。',
      size: '请选择非空且不超过 64 MiB 的 CSV 报告。', read: '无法读取此文件，请重新选择。',
      engine: '浏览器无法启动报告读取器。请使用最新版浏览器重新加载此页面。'
    },
    ja: {
      intro: '譜面レベルごとの精度を確認できます。2つ目のレポートを開くと、過去の記録やほかのプレイヤーの成績と譜面ごとに比較できます。',
      browse: 'CSV レポートを開く…', formats: 'Scatter Analyzer から出力した CSV を選んでください。レポートはこのブラウザー内で読み込みます。',
      need: 'ゲームのセーブデータを使うには', guide: 'Windows 版で .sv セーブを開き、「完全なレポートを出力」で作成した CSV をここで開いてください。',
      windows: 'Windows 版のダウンロードページへ', language: '言語', loading: 'レポートを読み込み中…', dashboard: '精度の散布図',
      schema: 'Scatter Analyzer が出力した CSV レポートを選んでください。', format: 'レポートの列または譜面の記録を読み取れません。',
      size: '空ではない 64 MiB 以下の CSV レポートを選んでください。', read: '読み込めませんでした。ファイルを選び直してください。',
      engine: 'レポートの読み込み機能を起動できません。最新のブラウザーでこのページを再読み込みしてください。'
    }
  };
  Object.assign(strings.en, {
    browse:'Open save or report…', formats:'CSV reports open locally. Game saves use the private save reader after your confirmation.',
    need:'Where are my scores?', guide:'Select save01_0.sv or save01_1.sv from your game’s save folder (b181_save01 for the beta). To keep a save on your device, export a CSV in the Windows app and open that here.',
    consentTitle:'Send this game save for analysis?', consentBody:'The private save reader will receive the selected file, return its chart results, and discard the file after analysis.',
    localOption:'To keep this save on your device, export a CSV with the Windows app and open the CSV here.',
    cancel:'Cancel',allow:'Send this save',destination:'Destination',loading:'Reading file…',schema:'Select a .sv game save or a CSV report exported by Scatter Analyzer.',
    unavailable:'The private save reader is unavailable. You can use the Windows app or open an exported CSV here.',
    svSize:'Choose a nonempty .sv save of up to 4 MiB.',save:'This save could not be decoded. Try another copy of the game save.',
    wrongSave:'This is a player-data save. Select {file} in the same folder to open your chart scores.',scoreSave:'the corresponding save01 file'
  });
  Object.assign(strings['zh-CN'], {
    browse:'打开存档或报告…',formats:'CSV 报告在浏览器本地读取。打开游戏存档时，会先征得你的同意，再由专用服务解析。',
    need:'从哪里找到成绩？',guide:'在游戏存档文件夹选择 save01_0.sv 或 save01_1.sv（B181 测试版使用 b181_save01）。也可以在 Windows 版中导出 CSV，在这里本地打开。',
    consentTitle:'发送这份游戏存档进行解析？',consentBody:'专用的存档解析服务会接收此次选择的文件，返回谱面成绩，并在解析结束后丢弃存档。',
    localOption:'如果想让存档留在设备上，可以用 Windows 版导出 CSV，然后在这里本地打开。',
    cancel:'取消',allow:'发送这份存档',destination:'接收服务',loading:'正在读取文件…',schema:'请选择 .sv 游戏存档或 Analyzer 导出的 CSV 报告。',
    unavailable:'暂时无法使用存档解析服务。可以使用 Windows 版，或在这里打开已导出的 CSV。',
    svSize:'请选择非空且不超过 4 MiB 的 .sv 存档。',save:'无法解析此存档，请尝试游戏存档的另一份副本。',
    wrongSave:'这是玩家资料存档。请选择同一文件夹内的 {file} 读取谱面成绩。',scoreSave:'对应的 save01 文件'
  });
  Object.assign(strings.ja, {
    browse:'セーブまたはレポートを開く…',formats:'CSV レポートはブラウザー内で読み込みます。ゲームのセーブは、確認後に専用サービスで解析します。',
    need:'成績を開くには',guide:'ゲームのセーブフォルダーから save01_0.sv または save01_1.sv を選びます（B181 ベータ版は b181_save01）。Windows 版で出力した CSV はここでローカルに開けます。',
    consentTitle:'このセーブを解析サービスに送信しますか？',consentBody:'専用の解析サービスが選択したファイルを受信し、譜面の成績を返した後、セーブデータを破棄します。',
    localOption:'セーブデータを端末内に留めたい場合は、Windows 版で CSV を出力し、ここで開いてください。',
    cancel:'キャンセル',allow:'このセーブを送信',destination:'送信先',loading:'ファイルを読み込み中…',schema:'ゲームの .sv セーブまたは Analyzer が出力した CSV を選んでください。',
    unavailable:'セーブ解析サービスを利用できません。Windows 版を使うか、出力済みの CSV をここで開いてください。',
    svSize:'空ではない 4 MiB 以下の .sv セーブを選んでください。',save:'セーブを解析できませんでした。別のセーブのコピーをお試しください。',
    wrongSave:'プレイヤーデータが選択されています。譜面の成績は同じフォルダーの {file} から読み込んでください。',scoreSave:'対応する save01 ファイル'
  });
  const $ = id => document.getElementById(id);
  const fileInput = $('file');
  const languageKey = 'dankagupl.scatter.language';
  function initialLanguage() {
    let saved;
    try { saved = localStorage.getItem(languageKey); } catch {}
    const selected = new URL(location.href).searchParams.get('lang') || saved || navigator.language || 'en';
    return /^zh/i.test(selected) ? 'zh-CN' : /^ja/i.test(selected) ? 'ja' : 'en';
  }
  let language = initialLanguage();
  let current = null, comparison = null, currentFile = null, graph = null, reader = null;
  let busy = false, picking = 'current', errorScope = null, pending = null, nextId = 0;
  let attempts = { current: null, comparison: null };
  const callbacks = new Map();

  function describe(code, name = '') {
    let key = 'read';
    if (code === 'SAVE_WRONG_KIND') {
      const match = /^((?:b\d+_)?save)02(_[01]\.sv)$/i.exec(name);
      return strings[language].wrongSave.replace('{file}', match ? match[1] + '01' + match[2] : strings[language].scoreSave);
    }
    if (code === 'WEB_SAVE_SERVICE') key = 'unavailable';
    else if (code === 'WEB_SAVE_SIZE') key = 'svSize';
    else if (/^SAVE_/.test(code)) key = 'save';
    else if (['REPORT_SCHEMA', 'REPORT_EXTENSION', 'UNSUPPORTED_SOURCE', 'REPORT_STAMP_VERSION'].includes(code)) key = 'schema';
    else if (code === 'REPORT_SIZE') key = 'size';
    else if (code === 'WEB_ENGINE') key = 'engine';
    else if (/^REPORT_(?:CSV|ENCODING|ROWS|CHART|STATUS|DUPLICATE|VALUE)$/.test(code)) key = 'format';
    return strings[language][key];
  }
  function state() {
    const last = attempts[errorScope];
    return { ...info, language, busy, validationAttempts: attempts,
      error: last ? describe(last.code, last.name) : '', errorCode: last?.code || null, errorScope };
  }
  function emit(event, value) {
    callbacks.get(event)?.(value);
  }
  function render() {
    const words = strings[language], status = state();
    document.documentElement.lang = language;
    $('language').value = language;
    $('language').setAttribute('aria-label', words.language);
    for (const node of document.querySelectorAll('[data-text]')) node.textContent = words[node.dataset.text];
    $('browse').disabled = busy;
    $('message').hidden = !busy;
    $('message').textContent = busy ? words.loading : '';
    $('error').hidden = !status.error;
    $('error').textContent = status.error ? attempts[errorScope].name + ' · ' + status.error : '';
    if (graph) graph.title = words.dashboard;
    emit('status', status);
  }
  async function setLanguage(value) {
    if (strings[value] && value !== language) {
      language = value;
      try { localStorage.setItem(languageKey, language); } catch {}
      render();
      emit('language', language);
    }
    return { ok: true, language };
  }
  function resetReader(event) {
    if (reader) reader.terminate();
    reader = null;
    if (pending) {
      const { reject } = pending;
      pending = null;
      reject(Object.assign(new Error(event?.message || 'Report reader could not start.'), { code: 'WEB_ENGINE' }));
    }
  }
  function readFile(file) {
    return new Promise((resolve, reject) => {
      if (!reader) {
        try {
          reader = new Worker(new URL('../engine/worker.mjs', document.baseURI), { type: 'module' });
        } catch (error) { reject(Object.assign(new Error(error.message), { code: 'WEB_ENGINE' })); return; }
        reader.onerror = resetReader;
        reader.onmessageerror = resetReader;
        reader.onmessage = ({data}) => {
          if (data?.id !== pending?.id || !pending) return;
          const operation = pending;
          pending = null;
          if (data.ok) operation.resolve(data.payload);
          else operation.reject(Object.assign(new Error(data.error), { code: data.code || 'REPORT_READ' }));
        };
      }
      const id = ++nextId;
      pending = { id, resolve, reject };
      try { reader.postMessage({id, op:'load', file}); } catch (error) { resetReader(error); }
    });
  }
  function saveEndpoint() {
    try {
      const endpoint = new URL(window.scatterConfig?.saveEndpoint);
      return endpoint.protocol === 'https:' && !endpoint.username && !endpoint.password ? endpoint : null;
    } catch { return null; }
  }
  function consent(file, endpoint) {
    const dialog = $('consent');
    $('chosen-name').textContent = file.name;
    $('consent-destination').textContent = strings[language].destination + ' · ' + endpoint.host;
    return new Promise(resolve => {
      dialog.returnValue = '';
      dialog.addEventListener('close', () => resolve(dialog.returnValue === 'allow'), {once:true});
      $('cancel-upload').onclick = () => dialog.close('cancel');
      $('allow-upload').onclick = () => dialog.close('allow');
      dialog.showModal();
      $('cancel-upload').focus();
    });
  }
  async function readSave(file) {
    const endpoint = saveEndpoint();
    if (file.size === 0 || file.size > 4 * 1024 * 1024) throw Object.assign(new Error(), {code:'WEB_SAVE_SIZE'});
    if (!endpoint) throw Object.assign(new Error(), {code:'WEB_SAVE_SERVICE'});
    if (!await consent(file, endpoint)) return null;
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 45_000);
    try {
      const response = await fetch(endpoint.href, {method:'POST', credentials:'omit', cache:'no-store', redirect:'error',
        referrerPolicy:'no-referrer', mode:'cors', signal:controller.signal, body:file,
        headers:{'Content-Type':'application/octet-stream', 'X-Save-Name':encodeURIComponent(file.name)}});
      if (response.status >= 500 || response.status === 429) throw new Error();
      const result = await response.json();
      if (!result.ok || !response.ok) {
        const code = typeof result.code === 'string' && /^SAVE_[A-Z_]+$/.test(result.code) ? result.code : 'WEB_SAVE_SERVICE';
        throw Object.assign(new Error(), {code});
      }
      const data = result.payload;
      if (!data?.metadata || !Array.isArray(data.data) || !Array.isArray(data.warnings)) throw new Error();
      return {...data, metadata:{...data.metadata, source_name:file.name, source_type:'save'}};
    } catch (error) {
      if (typeof error.code === 'string') throw error;
      throw Object.assign(new Error(), {code:'WEB_SAVE_SERVICE'});
    } finally { clearTimeout(timer); }
  }
  function pick(scope) {
    if (busy || (scope === 'comparison' && !current)) return Promise.resolve({ok:false});
    picking = scope;
    fileInput.value = '';
    fileInput.click();
    return Promise.resolve({ok:false});
  }
  function comparisonView() {
    return comparison ? { ...comparison.metadata.report, name: comparison.metadata.source_name,
      source_type: comparison.metadata.source_type || 'csv', metadata: comparison.metadata, rows: comparison.data, warnings: comparison.warnings } : null;
  }
  function openGraph() {
    callbacks.clear();
    const next = document.createElement('iframe');
    next.id = 'graph-frame';
    next.title = strings[language].dashboard;
    next.src = './dashboard.html?lang=' + encodeURIComponent(language);
    if (graph) graph.replaceWith(next);
    else document.body.append(next);
    graph = next;
    $('start').hidden = true;
    document.documentElement.scrollTop = 0;
  }
  async function load(file, scope) {
    if (busy || !file) return;
    busy = true;
    render();
    try {
      if (!/\.(sv|csv)$/i.test(file.name)) throw Object.assign(new Error(), {code:'UNSUPPORTED_SOURCE'});
      const payload = /\.sv$/i.test(file.name) ? await readSave(file) : await readFile(file);
      if (!payload) return;
      if (scope === 'current') {
        current = payload;
        currentFile = file;
        comparison = null;
        attempts = {current:null, comparison:null};
        errorScope = null;
        openGraph();
      } else {
        comparison = payload;
        attempts.comparison = null;
        if (errorScope === 'comparison') errorScope = null;
        emit('comparison', comparisonView());
      }
    } catch (error) {
      errorScope = scope;
      attempts[scope] = {code:error.code || 'REPORT_READ', name:file.name};
    } finally { busy = false; render(); }
  }
  function closeComparison() {
    comparison = null;
    attempts.comparison = null;
    if (errorScope === 'comparison') errorScope = null;
    emit('comparison', null);
    render();
    return Promise.resolve({ok:true, comparison:null});
  }
  function downloadOriginal() {
    if (!currentFile || busy || current?.metadata.source_type === 'save') return Promise.resolve({ok:false});
    const url = URL.createObjectURL(currentFile);
    const link = document.createElement('a');
    link.href = url;
    link.download = currentFile.name;
    document.body.append(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 60_000);
    return Promise.resolve({ok:true});
  }
  window.createScatterBridge = frame => {
    if (!graph || frame !== graph.contentWindow) return null;
    return {
      getPayload: () => ({metadata:current.metadata, data:current.data, warnings:current.warnings, app:info}),
      getState: async () => state(), getComparison: async () => comparisonView(), setLanguage,
      openSource: () => pick('current'), selectComparison: () => pick('comparison'), closeComparison,
      onStatus: fn => callbacks.set('status', fn), onComparisonChanged: fn => callbacks.set('comparison', fn),
      onLanguageChanged: fn => callbacks.set('language', fn), exportReport: downloadOriginal
    };
  };
  fileInput.addEventListener('change', () => { void load(fileInput.files[0], picking); });
  $('browse').addEventListener('click', () => { void pick('current'); });
  $('language').addEventListener('change', () => { void setLanguage($('language').value); });
  render();
})();
