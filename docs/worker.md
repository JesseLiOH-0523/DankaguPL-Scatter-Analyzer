# Reading a report with the web worker

`src/engine/worker.mjs` accepts browser `File` objects. CSV parsing runs on the device that selected the file. This example assumes a page in `src/app/` with a file input named `report`.

```html
<input id="report" type="file" accept=".csv">
<script type="module">
  const worker = new Worker(new URL('../engine/worker.mjs', import.meta.url), { type: 'module' });
  const picker = document.getElementById('report');
  let latest = 0;
  picker.addEventListener('change', () => {
    const file = picker.files[0];
    if (file) worker.postMessage({ id: ++latest, op: 'load', file });
  });
  worker.addEventListener('message', ({ data }) => {
    if (data.id !== latest) return;
    if (data.ok) console.log(data.payload.data.length, 'charts available to plot');
    else console.warn(data.code, data.error);
  });
</script>
```

On success, `payload.data` contains the plottable records and `payload.reportRows` contains the report inventory. The parser uses ratings and names from the file. If a previously filtered report contains only a few charts, those are the rows available to the viewer. An application embedding this worker can render validation information from `payload.metadata.report`.

Set `prepareStampCheck: true` in the load message to compute a proof for a stamped CSV with Web Crypto. When a stamp has the expected format and placement, `payload.stampCheck` contains the encrypted stamp, SHA-256 digest, report format, and record count. The hosted app sends those four values to its configured validation service over HTTPS. The CSV file, filename, and individual chart records stay in the browser. If validation is unavailable, the app can still open and compare the report locally.
