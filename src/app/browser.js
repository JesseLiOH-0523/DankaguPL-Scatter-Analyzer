'use strict';

(() => {
  const info = { version: '1.9.2', supportedDlc: 17 };
  const strings = {
    en: {
      intro: 'Explore your chart accuracy by difficulty. Open a second report to track your progress or compare scores with another player.',
      browse: 'Open save or report…', formats: 'CSV reports open locally. Game saves use the private save reader after your confirmation.',
      language: 'Language', loading: 'Reading file…', dashboard: 'Accuracy scatter plot',
      pathTitle: 'Typical Windows save location', copy: 'Copy path', copied: 'Path copied.',
      copyManually: 'The path is selected. Press Ctrl+C or use your device’s Copy command.',
      pathStep1: 'Copy the path, then choose Open save or report…',
      pathStep2: 'In the file picker, press Ctrl+L, paste with Ctrl+V, then press Enter.',
      pathStep3: 'Open the numbered folder for your Steam account. Select save01_0.sv or save01_1.sv. For the B181 beta, select b181_save01_0.sv or b181_save01_1.sv. If both files for your version exist, choose the most recently modified one.',
      privacyTitle: 'Privacy notice', privacyClose: 'Close',
      privacyCsvTitle: 'CSV reports',
      privacyCsv: 'Your browser reads the selected CSV on your device. Its contents are never uploaded, including when you compare two reports.',
      privacySaveTitle: 'Game saves (.sv)',
      privacySave: 'For each save, the analyzer shows the filename and the receiving service. Only when you choose “Send this save” does it send that file and its name over HTTPS. The service validates and decodes the save in memory, then returns the chart results and validation details to your browser. Cancel to keep the file on your device.',
      privacyUseTitle: 'Storage and sharing',
      privacyRetention: 'The analyzer reads your files without changing them. The save reader does not store copies of saves or results after processing. Reloading or closing the page clears the loaded results from the viewer.',
      privacySharing: 'Only the save reader and its hosting infrastructure process the uploaded file. The analyzer does not publish saves or scores, send them to GitHub, or share them with other players or third parties for their own use.',
      consentTitle: 'Send this game save for analysis?', consentBody: 'The private save reader will receive the selected file, return its chart results, and discard the file after analysis.',
      cancel: 'Cancel', allow: 'Send this save', destination: 'Destination',
      schema: 'Select a .sv game save or a CSV report exported by Scatter Analyzer.', format: 'This report contains unreadable columns or chart records.',
      size: 'Choose a nonempty CSV report of up to 64 MiB.', read: 'The file could not be read. Try selecting it again.',
      engine: 'The browser could not start the report reader. Reload this page in an up-to-date browser.',
      unavailable: 'The save reader is unavailable. Try again later or open a CSV report.',
      svSize: 'Choose a nonempty .sv save of up to 4 MiB.', save: 'This save could not be decoded. Try another copy of the game save.',
      wrongSave: 'This is a player-data save. Select {file} in the same folder to open your chart scores.', scoreSave: 'the corresponding save01 file'
    },
    'zh-CN': {
      intro: '按谱面等级查看准确度。打开第二份报告，可以追踪自己的进步，也可以和其他玩家逐谱对比。',
      browse: '打开存档或报告…', formats: 'CSV 报告在浏览器本地读取。打开游戏存档时，会先征得你的同意，再由专用服务解析。',
      language: '语言', loading: '正在读取文件…', dashboard: '准确度散点图',
      pathTitle: 'Windows 存档的常用位置', copy: '复制路径', copied: '路径已复制。',
      copyManually: '路径已选中。请按 Ctrl+C，或使用设备上的「复制」命令。',
      pathStep1: '复制路径，然后点击「打开存档或报告…」。',
      pathStep2: '在文件选择窗口按 Ctrl+L 定位到地址栏，按 Ctrl+V 粘贴路径，再按 Enter。',
      pathStep3: '打开以你的 Steam 账号数字 ID 命名的文件夹。正式版请选择 save01_0.sv 或 save01_1.sv，B181 测试版请选择 b181_save01_0.sv 或 b181_save01_1.sv。同一版本的两份存档都存在时，可按修改时间选择最近的一份。',
      privacyTitle: '隐私说明', privacyClose: '关闭',
      privacyCsvTitle: 'CSV 报告',
      privacyCsv: '浏览器在你的设备上读取所选 CSV。即使对比两份报告，CSV 内容也不会上传。',
      privacySaveTitle: '游戏存档（.sv）',
      privacySave: '每次选择存档时，页面都会显示文件名和接收服务。只有点击「发送这份存档」后，浏览器才会通过 HTTPS 发送所选文件及其文件名。解析服务在内存中校验并读取存档，再将谱面成绩和校验结果返回到你的浏览器。点击「取消」即可将文件留在本机。',
      privacyUseTitle: '保存与共享',
      privacyRetention: 'Analyzer 仅读取文件，不会修改你的存档或报告。解析完成后，服务不会保存存档或成绩的副本。刷新或关闭页面会清除当前查看器中载入的成绩。',
      privacySharing: '上传的存档仅由解析服务及承载它的基础设施处理。Analyzer 不会公开存档或成绩，不会将其发送到 GitHub，也不会提供给其他玩家或第三方作其他用途。',
      consentTitle: '发送这份游戏存档进行解析？', consentBody: '专用的存档解析服务会接收此次选择的文件，返回谱面成绩，并在解析结束后丢弃存档。',
      cancel: '取消', allow: '发送这份存档', destination: '接收服务',
      schema: '请选择 .sv 游戏存档或 Analyzer 导出的 CSV 报告。', format: '此报告的列结构或谱面成绩无法读取。',
      size: '请选择非空且不超过 64 MiB 的 CSV 报告。', read: '无法读取此文件，请重新选择。',
      engine: '浏览器无法启动报告读取器。请使用最新版浏览器重新加载此页面。',
      unavailable: '存档解析服务暂时不可用。请稍后重试，或打开 CSV 报告。',
      svSize: '请选择非空且不超过 4 MiB 的 .sv 存档。', save: '无法解析此存档，请尝试游戏存档的另一份副本。',
      wrongSave: '这是玩家资料存档。请选择同一文件夹内的 {file} 读取谱面成绩。', scoreSave: '对应的 save01 文件'
    },
    ja: {
      intro: '譜面レベルごとの精度を確認できます。2つ目のレポートを開くと、過去の記録やほかのプレイヤーの成績と譜面ごとに比較できます。',
      browse: 'セーブまたはレポートを開く…', formats: 'CSV レポートはブラウザー内で読み込みます。ゲームのセーブは、確認後に専用サービスで解析します。',
      language: '言語', loading: 'ファイルを読み込み中…', dashboard: '精度の散布図',
      pathTitle: 'Windows での一般的なセーブデータの保存場所', copy: 'パスをコピー', copied: 'パスをコピーしました。',
      copyManually: 'パスを選択しました。Ctrl+C を押すか、端末の「コピー」を選んでください。',
      pathStep1: 'パスをコピーして「セーブまたはレポートを開く…」を選びます。',
      pathStep2: 'ファイル選択画面で Ctrl+L を押し、アドレスバーに Ctrl+V で貼り付けて Enter を押します。',
      pathStep3: 'Steam アカウントの数字 ID と同名のフォルダーを開きます。通常版は save01_0.sv か save01_1.sv、B181 ベータ版は b181_save01_0.sv か b181_save01_1.sv を選んでください。同じバージョンで両方ある場合は、更新日時が新しい方を選びます。',
      privacyTitle: 'プライバシーについて', privacyClose: '閉じる',
      privacyCsvTitle: 'CSV レポート',
      privacyCsv: 'CSV はお使いの端末のブラウザーで読み込みます。2つのレポートを比較する場合も、CSV の内容がアップロードされることはありません。',
      privacySaveTitle: 'ゲームのセーブデータ（.sv）',
      privacySave: 'セーブを選ぶたびにファイル名と送信先が表示されます。「このセーブを送信」を選ぶと、選んだファイルとその名前が HTTPS で送信されます。解析サービスはメモリー上で検証と読み取りを行い、譜面の成績と検証結果をブラウザーに返します。「キャンセル」を選ぶとファイルは送信されません。',
      privacyUseTitle: '保存と共有',
      privacyRetention: 'Analyzer はファイルを読み取るだけで、元のセーブやレポートを変更しません。解析後にセーブや成績のコピーをサービスに保存することはありません。ページを再読み込みするか閉じると、ビューアーに読み込んだ成績は消去されます。',
      privacySharing: '送信されたセーブは、解析サービスとそのホスティング基盤でのみ処理されます。Analyzer がセーブや成績を公開したり、GitHub に送信したり、他のプレイヤーや第三者に別の目的で提供することはありません。',
      consentTitle: 'このセーブを解析サービスに送信しますか？', consentBody: '専用の解析サービスが選択したファイルを受信し、譜面の成績を返した後、セーブデータを破棄します。',
      cancel: 'キャンセル', allow: 'このセーブを送信', destination: '送信先',
      schema: 'ゲームの .sv セーブまたは Analyzer が出力した CSV を選んでください。', format: 'レポートの列または譜面の記録を読み取れません。',
      size: '空ではない 64 MiB 以下の CSV レポートを選んでください。', read: '読み込めませんでした。ファイルを選び直してください。',
      engine: 'レポートの読み込み機能を起動できません。最新のブラウザーでこのページを再読み込みしてください。',
      unavailable: 'セーブの解析サービスを利用できません。しばらくしてからもう一度試すか、CSV レポートを開いてください。',
      svSize: '空ではない 4 MiB 以下の .sv セーブを選んでください。', save: 'セーブを解析できませんでした。別のセーブのコピーをお試しください。',
      wrongSave: 'プレイヤーデータが選択されています。同じフォルダーの {file} を選択して譜面の成績を開いてください。', scoreSave: '対応する save01 ファイル'
    }
  };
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
  let copyStatus = '';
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
    for (const node of document.querySelectorAll('[data-text]')) {
      const text = words[node.dataset.text];
      if (text !== undefined) node.textContent = text;
    }
    if ($('copy-status')) $('copy-status').textContent = words[copyStatus] || '';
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
  async function copySavePath() {
    const field = $('save-path');
    try {
      await navigator.clipboard.writeText(field.value);
      copyStatus = 'copied';
    } catch {
      field.focus();
      field.select();
      copyStatus = 'copyManually';
    }
    $('copy-status').textContent = strings[language][copyStatus];
  }
  function showPrivacy(event) {
    const dialog = $('privacy');
    const opener = event.currentTarget;
    if (dialog.open) return;
    dialog.addEventListener('close', () => opener.focus(), {once: true});
    dialog.showModal();
    $('privacy-title').focus();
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
  $('copy-path')?.addEventListener('click', copySavePath);
  $('privacy-open')?.addEventListener('click', showPrivacy);
  $('consent-privacy')?.addEventListener('click', showPrivacy);
  $('privacy-close')?.addEventListener('click', () => $('privacy').close());
  render();
})();
