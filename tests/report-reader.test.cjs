'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const os = require('node:os');
const path = require('node:path');
const { execFileSync } = require('node:child_process');

async function samples(t) {
  const directory = await fs.mkdtemp(path.join(os.tmpdir(), 'scatter-examples-'));
  t.after(() => fs.rm(directory, { recursive: true, force: true }));
  const tools = path.join(directory, 'tools');
  await fs.mkdir(tools);
  const script = path.join(tools, 'demo-reports.mjs');
  await fs.copyFile(path.join(__dirname, '../tools/demo-reports.mjs'), script);
  execFileSync(process.execPath, [script], { stdio: 'pipe' });
  return Promise.all(['current', 'previous'].map(async series => {
    const name = series + '.csv';
    const bytes = await fs.readFile(path.join(directory, 'demo-reports', name));
    return new File([bytes], name, { type: 'text/csv' });
  }));
}

test('the example reports open locally and match charts across players', async t => {
  const { readReport } = await import('../src/engine/report.mjs');
  const files = await samples(t);
  const [current, previous] = await Promise.all(files.map(readReport));
  assert.equal(current.metadata.source_name, 'current.csv');
  assert.equal(current.metadata.report.verified, false);
  assert.equal(previous.metadata.source_name, 'previous.csv');
  assert.equal(current.reportRows.length, 3);
  assert.equal(previous.reportRows.length, 3);
  assert.deepEqual(current.data.map(row => row.title_en), ['Demo A', 'Demo B', 'Demo C']);
  for (const [index, row] of current.data.entries()) {
    const other = previous.data[index];
    assert.equal(row.music_id, other.music_id);
    assert.equal(row.chart_id, other.chart_id);
  }
  assert.deepEqual(current.data.map((row, i) => row.accuracy - previous.data[i].accuracy), [4.5, -0.5, 0]);
});

test('an unrelated CSV receives a schema error', async () => {
  const { readReport } = await import('../src/engine/report.mjs');
  const file = new File(['item,quantity\r\nsample,1\r\n'], 'other.csv');
  await assert.rejects(readReport(file), { code: 'REPORT_SCHEMA' });
});
