// The public viewer reads only information supplied in the selected report.
const MAX_BYTES = 64 * 1024 * 1024;
const MAX_ROWS = 100000;
const MAX_CSV_COLUMNS = 64;
const MAX_TITLE_LENGTH = 32768;
const CSV_COLUMNS = Object.freeze(['music_id', 'chart_id', 'mode', 'difficulty', 'level', 'accuracy', 'status', 'score', 'play_count', 'clear_count', 'max_combo', 'note_count', 'official', 'frame_perfect', 'title_ja', 'title_zh_cn', 'title_en']);
const FILTERED_COLUMNS = Object.freeze([...CSV_COLUMNS.slice(0, 14), 'title']);
const PYTHON_V13_COLUMNS = ['music_id', 'chart_id', 'mode', 'difficulty', 'level', 'accuracy', 'status', 'score', 'play_count', 'clear_count', 'max_combo', 'official', 'title_ja', 'title_zh_cn', 'title_en', 'frame_perfect', 'note_count'];
const PYTHON_V11_COLUMNS = ['music_id', 'chart_id', 'mode', 'difficulty', 'level', 'accuracy', 'status', 'score', 'play_count', 'clear_count', 'max_combo', 'official', 'title_ja', 'title_zh_cn'];
const STAMP_COLUMNS = ['analyzer_stamp', 'validation_stamp'];
const MODES = new Set(['4K', '6K']);
const DIFFICULTIES = new Set(['Easy', 'Normal', 'Hard', 'Lunatic']);
const TITLE_ESCAPE = '[text] ';
const PLAYED_STATUSES = new Set(['FAILED', 'CLEAR', 'FC', 'AB', 'FP']);
const INVENTORY_STATUSES = new Set(['UNPLAYED', 'NO_RESULT', 'UNKNOWN']);
const chartKey = row => `${row.music_id}:${row.chart_id}`;

class ReportError extends Error {
  constructor(code, message, cause) {
    super(message, cause ? { cause } : undefined);
    this.name = 'ReportError'; this.code = code;
  }
}
const fail = (code, message) => { throw new ReportError(code, message); };
const sameColumns = (a, b) => a.length === b.length && a.every((value, index) => value === b[index]);
const normalizeNewlines = value => value.replace(/\r\n?/g, '\n');
const isObject = value => value !== null && typeof value === 'object' && !Array.isArray(value);

function numeric(value, field, { integer = false, minimum = 0, maximum = Number.MAX_SAFE_INTEGER, nullable = false } = {}) {
  if (nullable && (value === null || value === undefined || value === '')) return null;
  if (typeof value === 'string') {
    if (!/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?$/.test(value.trim())) fail('REPORT_VALUE', `Invalid ${field}.`);
    value = Number(value.trim());
  }
  if (typeof value !== 'number' || !Number.isFinite(value) || value < minimum || value > maximum || (integer && !Number.isSafeInteger(value))) {
    fail('REPORT_VALUE', `Invalid ${field}.`);
  }
  return Object.is(value, -0) ? 0 : value;
}
function boolean(value, field, nullable = false) {
  if (nullable && (value === null || value === undefined || value === '')) return null;
  if (typeof value === 'boolean') return value;
  if (typeof value === 'string' && /^(true|false)$/i.test(value.trim())) return value.trim().toLowerCase() === 'true';
  fail('REPORT_VALUE', `Invalid ${field}; expected true or false.`);
}
function title(value, field) {
  if (value === undefined || value === null) value = '';
  if (typeof value !== 'string' || value.length > MAX_TITLE_LENGTH || /[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/.test(value)) {
    fail('REPORT_VALUE', `Invalid text in ${field}.`);
  }
  return normalizeNewlines(value);
}
// A visible literal prefix survives spreadsheet imports that discard an apostrophe.
// Authors' genuine prefixes are escaped too, so decoding is unambiguous.
function encodeTitle(value) {
  return value.startsWith(TITLE_ESCAPE) || /^[\s\u200b\u2060]*[=+\-@＝＋－＠]/u.test(value) || /^[\t\r\n]/.test(value)
    ? TITLE_ESCAPE + value : value;
}
function decodeTitle(value) {
  const literal = value.startsWith(TITLE_ESCAPE) ? value.slice(TITLE_ESCAPE.length) : value;
  // A hand-edited noncanonical prefix is ordinary title text; preserve it.
  return encodeTitle(literal) === value ? literal : value;
}

function normalizeRow(input, kind, allowLegacyStatus) {
  if (!isObject(input)) fail('REPORT_VALUE', 'Each report row must be an object.');
  const status = allowLegacyStatus && input.status === 'NON_CLEAR' ? 'FAILED' : input.status;
  const inventoryOnly = kind === 'full' && INVENTORY_STATUSES.has(status);
  if (!inventoryOnly && !PLAYED_STATUSES.has(status)) fail('REPORT_STATUS', 'Unsupported chart status.');
  const official = boolean(input.official, 'official');
  const count = field => numeric(input[field], field, {
    integer: true, nullable: kind === 'full' || (field === 'play_count' && status === 'FAILED'),
  });
  const row = {
    music_id: numeric(input.music_id, 'music_id', { integer: true, minimum: 1, maximum: 2147483647 }),
    chart_id: numeric(input.chart_id, 'chart_id', { integer: true, minimum: 1, maximum: 8 }),
    mode: input.mode,
    difficulty: input.difficulty,
    level: numeric(input.level, 'level', { minimum: Number.MIN_VALUE, maximum: 99.999999999, nullable: kind === 'full' && !official }),
    accuracy: numeric(input.accuracy, 'accuracy', { maximum: 100.0001, nullable: inventoryOnly || status === 'FAILED' }),
    status,
    score: count('score'),
    play_count: count('play_count'),
    clear_count: count('clear_count'),
    max_combo: count('max_combo'),
    note_count: numeric(input.note_count, 'note_count', { integer: true, minimum: 1, nullable: true }),
    official,
    frame_perfect: boolean(input.frame_perfect, 'frame_perfect', kind === 'full'),
  };
  if (!MODES.has(row.mode) || !DIFFICULTIES.has(row.difficulty)) fail('REPORT_CHART', 'Unsupported key mode or difficulty.');
  if (kind === 'full') {
    for (const field of ['title_ja', 'title_zh_cn', 'title_en']) row[field] = title(input[field], field);
  } else {
    row.title = title(input.title, 'title');
  }
  return row;
}
function validateUnique(rows) {
  const seen = new Set();
  const pairByChart = new Map(), chartByPair = new Map();
  for (const row of rows) {
    // Reports describe each chart's key count and difficulty. Catch conflicting
    // definitions without embedding any game chart mappings or catalog.
    const pair = row.mode + ':' + row.difficulty;
    if ((pairByChart.has(row.chart_id) && pairByChart.get(row.chart_id) !== pair)
      || (chartByPair.has(pair) && chartByPair.get(pair) !== row.chart_id)) {
      fail('REPORT_CHART', 'Chart ID, key mode and difficulty are inconsistent within this report.');
    }
    pairByChart.set(row.chart_id, pair);
    chartByPair.set(pair, row.chart_id);
    const key = chartKey(row);
    if (seen.has(key)) fail('REPORT_DUPLICATE', `Duplicate chart ${key}.`);
    seen.add(key);
  }
}
// RFC 4180-style quoting; accepts LF, CRLF and CR record endings and normalizes embedded newlines.
function parseCSV(text) {
  if (text.startsWith('\ufeff')) text = text.slice(1);
  const rows = [];
  let row = [], cell = '', quoted = false, closedQuote = false, cellStarted = false;
  const pushCell = () => { row.push(cell); cell = ''; cellStarted = false; closedQuote = false; };
  const pushRow = () => {
    pushCell();
    if (!(row.length === 1 && row[0] === '')) rows.push(row);
    row = [];
    if (rows.length > MAX_ROWS + 2) fail('REPORT_ROWS', 'Too many CSV rows.');
  };
  for (let index = 0; index < text.length; index++) {
    const ch = text[index];
    if (quoted) {
      if (ch === '"') {
        if (text[index + 1] === '"') { cell += '"'; index++; }
        else { quoted = false; closedQuote = true; }
      } else if (ch === '\r') { cell += '\n'; if (text[index + 1] === '\n') index++; }
      else cell += ch;
    } else if (ch === ',') pushCell();
    else if (ch === '\n' || ch === '\r') { pushRow(); if (ch === '\r' && text[index + 1] === '\n') index++; }
    else if (closedQuote) fail('REPORT_CSV', 'Unexpected content after a quoted CSV field.');
    else if (ch === '"') {
      if (cellStarted) fail('REPORT_CSV', 'Unexpected quote in an unquoted CSV field.');
      quoted = true; cellStarted = true;
    } else { cell += ch; cellStarted = true; }
    if (cell.length > MAX_TITLE_LENGTH + 4096 || row.length >= MAX_CSV_COLUMNS) fail('REPORT_CSV', 'CSV field or column limit exceeded.');
  }
  if (quoted) fail('REPORT_CSV', 'Unclosed quoted CSV field.');
  if (cellStarted || closedQuote || cell !== '' || row.length) pushRow();
  if (!rows.length) fail('REPORT_CSV', 'The CSV file is empty.');
  return rows;
}


async function stampCheckFor(stamp, kind, columns, rows) {
  const canonical = JSON.stringify({ columns, rows: rows.map(row => columns.map(field => row[field])) });
  const hash = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(canonical));
  const bodyDigest = Array.from(new Uint8Array(hash), byte => byte.toString(16).padStart(2, '0')).join('');
  return { stamp, bodyDigest, rowCount: rows.length, kind };
}

export async function readReport(file, { prepareStampCheck = false } = {}) {
  if (!(file instanceof Blob) || typeof file.name !== 'string' || !file.name.toLowerCase().endsWith('.csv')) {
    fail('REPORT_EXTENSION', 'Choose a CSV report exported by Scatter Analyzer.');
  }
  if (!file.size || file.size > MAX_BYTES) fail('REPORT_SIZE', 'Choose a nonempty report of at most 64 MiB.');
  let bytes;
  try {bytes = await file.arrayBuffer();} catch (cause) {throw new ReportError('REPORT_READ', 'The selected file could not be read.', cause);}
  if (bytes.byteLength !== file.size) fail('REPORT_READ', 'The file changed while being read.');
  let text;
  try {text = new TextDecoder('utf-8', {fatal:true}).decode(bytes);}
  catch (cause) {throw new ReportError('REPORT_ENCODING', 'This report must use UTF-8.', cause);}
  const parsed = parseCSV(text);
  const header = parsed.shift();
  const stamps = header.filter(field => STAMP_COLUMNS.includes(field));
  const marked = stamps.length === 1;
  if (stamps.length > 1 || (marked && header.at(-1) !== stamps[0])) fail('REPORT_SCHEMA', 'Misplaced validation column.');
  const columns = marked ? header.slice(0, -1) : header;
  let kind = 'full', firstLegacyFormat = false;
  if (sameColumns(columns, FILTERED_COLUMNS)) kind = 'filtered';
  else if (!sameColumns(columns, CSV_COLUMNS)) {
    if (!marked && sameColumns(columns, PYTHON_V11_COLUMNS)) firstLegacyFormat = true;
    else if (marked || !sameColumns(columns, PYTHON_V13_COLUMNS)) fail('REPORT_SCHEMA', 'Unsupported report columns. Choose an Analyzer CSV.');
  }
  if (parsed.some(record => record.length !== header.length)) fail('REPORT_CSV', 'A row has the wrong number of fields.');
  const stamp = marked ? parsed[0]?.at(-1) : null;
  const stampFormat = STAMP_COLUMNS.indexOf(header.at(-1)) + 1;
  let malformedStamp = marked && (!stamp || stamp.length > 4096
    || !new RegExp(`^DKPL${stampFormat}\\.[A-Za-z0-9_-]+$`).test(stamp)
    || parsed.slice(1).some(record => record.at(-1) !== ''));
  // Signed empty Analyzer exports have one metadata-only record.
  if (marked && parsed.length === 1 && parsed[0].slice(0,-1).every(cell => cell === '')) parsed.shift();
  if (parsed.length > MAX_ROWS) fail('REPORT_ROWS', 'Too many chart records.');
  const rows = parsed.map(cells => {
    const input = Object.fromEntries(columns.map((name,index) => [name,cells[index]]));
    if (stampFormat === 2) {
      for (const field of kind === 'filtered' ? ['title'] : ['title_ja','title_zh_cn','title_en']) {
        const original = input[field];
        input[field] = decodeTitle(original);
        if (encodeTitle(input[field]) !== original) malformedStamp = true;
      }
    }
    if (firstLegacyFormat) Object.assign(input, {note_count:null, frame_perfect:null, title_en:''});
    return normalizeRow(input, kind, !marked);
  });
  validateUnique(rows);

  // Verify the parsed values before applying display-only adjustments.
  let stampCheck;
  if (prepareStampCheck && marked && !malformedStamp) {
    try { stampCheck = await stampCheckFor(stamp, kind, columns, rows); }
    catch { /* Local analysis still works when the Web Crypto API is unavailable. */ }
  }
  const data = [], missing = new Set(), suppliedSongs = new Set();
  let inconsistentFailedCount = 0, ratedCharts = 0;
  for (const row of rows) {
    if (row.accuracy !== null) row.accuracy = Math.min(row.accuracy,100);
    if (kind === 'filtered') Object.assign(row, {title_ja:row.title, title_zh_cn:row.title, title_en:row.title});
    if (row.level !== null) {ratedCharts++; suppliedSongs.add(row.music_id);}
    const failedWithoutResult = row.status === 'FAILED' && !(row.play_count >= 1 && row.accuracy > 0);
    if (failedWithoutResult) inconsistentFailedCount++;
    const playedStatus = PLAYED_STATUSES.has(row.status) && !failedWithoutResult;
    if (playedStatus && row.level !== null) data.push(row);
    if (row.level === null && (playedStatus || row.frame_perfect === true ||
        [row.play_count,row.clear_count,row.accuracy,row.score,row.max_combo].some(value => value > 0))) missing.add(row.music_id);
  }
  const name = file.name, modified = new Date(file.lastModified);
  const report = {name, kind, verified:false, integrity:malformedStamp ? 'failed' : 'web-unverified', origin:'unknown',
    version:null, generatedAt:null, modifiedAt:Number.isFinite(modified.getTime()) ? modified.toISOString() : null,
    stampPresent:marked, timestampMismatch:false, newerGenerator:false, inconsistentFailedCount};
  return {
    metadata: {source_type:'csv', source_name:name, generated_at:null, counter:null, report,
      catalog_support:{supported_music_count:suppliedSongs.size, supported_chart_count:ratedCharts,
        unsupported_music_count:missing.size, unsupported_music_ids:[...missing].sort((a,b)=>a-b),
        evidence:'report_only_missing_rating'}},
    warnings:[], data, reportRows:rows, ...(stampCheck ? {stampCheck} : {})
  };
}
