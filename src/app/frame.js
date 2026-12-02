'use strict';
window.analyzerWeb = window.parent !== window ? window.parent.createScatterBridge?.(window) : null;
if (!window.analyzerWeb) window.location.replace('./');

function openEmbeddedStatistics(label) {
  const dialog = document.createElement('dialog');
  dialog.className = 'embedded-statistics';
  dialog.setAttribute('aria-label', label);
  const frame = document.createElement('iframe');
  frame.title = label;
  dialog.append(frame);
  document.body.append(dialog);
  dialog.showModal();
  const child = frame.contentWindow;
  let closed = false;
  function close() {
    if (closed) return;
    closed = true;
    dialog.close();
    dialog.remove();
  }
  dialog.addEventListener('cancel', event => { event.preventDefault(); close(); });
  return {document:child.document, get closed(){return closed;}, close,
    focus:() => child.focus(), addEventListener:(name, handler) => child.addEventListener(name,handler)};
}
