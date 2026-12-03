'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { fixture, create } = require('./dashboard-harness.cjs');

test('a new report plots both key modes until the user filters them', async t => {
  const current = fixture();
  current.data[1] = { ...current.data[1], mode: '4K', chart_id: 7 };
  const reference = { name: 'other-example.csv', rows: current.data.map(row => ({ ...row })) };
  const ui = create(current, { initialComparison: reference });
  t.after(() => ui.close());
  await ui.ready();

  const keyMode = mode => ui.d.querySelector(`input[data-filter="mode"][value="${mode}"]`);
  const plottedModes = () => [...new Set(Array.from(ui.state.plotted, point => point.r.mode))].sort();
  assert(keyMode('4K').checked);
  assert(keyMode('6K').checked);
  assert.deepEqual(plottedModes(), ['4K', '6K']);

  keyMode('4K').click();
  assert.deepEqual(plottedModes(), ['6K']);
  keyMode('6K').click();
  keyMode('4K').click();
  assert.deepEqual(plottedModes(), ['4K']);
  assert.deepEqual(ui.errors, []);
});

test('the primary plot stays above its comparison, including coincident markers', async t => {
  const current = fixture();
  const reference = { name: 'other-example.csv', rows: current.data.map(row => ({ ...row })) };
  const ui = create(current, { initialComparison: reference });
  t.after(() => ui.close());
  await ui.ready();
  const layers = Array.from(ui.state.plotted, point => point.series);
  const firstPrimary = layers.indexOf('current');
  assert(firstPrimary > 0);
  assert(layers.slice(0, firstPrimary).every(layer => layer === 'comparison'));
  assert(layers.slice(firstPrimary).every(layer => layer === 'current'));
  const primary = ui.state.plotted.find(point => point.series === 'current');
  const matching = ui.state.plotted.find(point =>
    point.series === 'comparison' && point.r.music_id === primary.r.music_id && point.r.chart_id === primary.r.chart_id);
  assert.deepEqual([matching.x, matching.y], [primary.x, primary.y]);

  ui.change('comparisonOpacity', 0, 'input');
  assert(ui.state.plotted.length > 0);
  assert(ui.state.plotted.every(point => point.series === 'current'));
  assert(ui.state.comparisonShown.length > 0, 'hidden reference remains available for statistics');
  assert.deepEqual(ui.errors, []);
});
