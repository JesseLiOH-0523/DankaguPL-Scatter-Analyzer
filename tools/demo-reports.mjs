// Generates two unsigned Analyzer-format CSVs using only invented chart data.
import { mkdir, writeFile } from 'node:fs/promises';

const folder = new URL('../demo-reports/', import.meta.url);
await mkdir(folder, { recursive: true });
const header = ['music_id', 'chart_id', 'mode', 'difficulty', 'level', 'accuracy', 'status', 'score', 'play_count', 'clear_count', 'max_combo', 'note_count', 'official', 'frame_perfect', 'title_ja', 'title_zh_cn', 'title_en'];
const examples = [
  { label: 'A', level: 16, previous: 91.5, current: 96, notes: 200 },
  { label: 'B', level: 19.5, previous: 98, current: 97.5, notes: 300 },
  { label: 'C', level: 22, previous: 99, current: 99, notes: 400 }
];
for (const series of ['previous', 'current']) {
  const rows = examples.map((example, i) => {
    const title = 'Demo ' + example.label;
    return [900000001 + i, 3, '6K', 'Hard', example.level, example[series], 'CLEAR',
      1000, 2, 2, 100, example.notes, true, false, title, title, title];
  });
  const csv = [header, ...rows].map(values => values.join(',')).join('\r\n') + '\r\n';
  await writeFile(new URL(series + '.csv', folder), csv);
}
console.log('Created demo-reports/current.csv and demo-reports/previous.csv');
