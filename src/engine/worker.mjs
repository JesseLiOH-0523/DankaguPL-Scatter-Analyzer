import {readReport} from './report.mjs?ui=report-verification';

// Files only cross the local worker boundary. This module performs no network requests.
self.onmessage = async ({data}) => {
  const {id, op, file, prepareStampCheck} = data ?? {};
  try {
    if (op === 'load') {
      const payload = await readReport(file, {prepareStampCheck});
      self.postMessage({id, ok:true, payload});
    } else if (op === 'export') {
      if (!(file instanceof Blob) || typeof file.name !== 'string' || !file.name.toLowerCase().endsWith('.csv')) {
        throw Object.assign(new Error('No original CSV is available for download.'), {code:'REPORT_READ'});
      }
      self.postMessage({id, ok:true, file, filename:file.name});
    } else {
      throw Object.assign(new Error('Unsupported report operation.'), {code:'UNSUPPORTED_SOURCE'});
    }
  } catch (cause) {
    self.postMessage({id, ok:false, code:cause.code || 'REPORT_READ', error:cause.message || 'The report could not be opened.'});
  }
};
