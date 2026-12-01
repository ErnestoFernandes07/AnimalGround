'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { spawnSync } = require('node:child_process');
const R = require('../balance/bots-registry.cjs');
const B = require('../balance/bots-benchmark.cjs');

test('named references preserve four original snapshots and cannot be silently replaced', () => {
  const bots = R.verifyRegistry();
  assert.equal(bots.length, 4);
  for (const bot of bots) {
    assert.throws(() => R.verifySnapshot({ ...bot, sha256: '0'.repeat(64) }), /Referência alterada/);
    assert.throws(() => R.verifySnapshot({ ...bot, source: '../src/engine.js' }));
  }
  bots[0].name = 'alterado';
  assert.equal(R.loadBot('iniciante-v1').descriptor.name, 'Bot Iniciante v1');
});

test('unknown IDs and mixed card revisions fail instead of silently falling back', () => {
  assert.throws(() => R.loadBot('iniciante'), /Bot desconhecido/);
  assert.throws(() => R.loadMatchup('intermediario-v2', 'iniciante-v1'), /Regras incompatíveis/);
  assert.throws(() => R.loadMatchup('intermediario-v1', 'iniciante-v2'), /Regras incompatíveis/);
});

test('reproducing historical bots does not load the editable game engine', () => {
  const child = spawnSync(process.execPath, ['-e',
    "require('./balance/bots-benchmark.cjs');require('./balance/bots-registry.cjs').verifyRegistry();if(require.cache[require.resolve('./src/engine.js')])process.exit(1)"
  ], { cwd: require('node:path').resolve(__dirname, '..'), encoding: 'utf8' });
  assert.equal(child.status, 0, child.stderr);
});

test('CLI rejects misspelled options, missing values and invalid seeds before running', () => {
  assert.throws(() => B.parseArgs(['--pair', '2']), /Opção desconhecida/);
  assert.throws(() => B.parseArgs(['--a', '--b', 'iniciante-v2']), /Falta valor/);
  assert.throws(() => B.parseArgs(['--pairs', '1', '--pairs', '2']), /Opção repetida/);
  for (const value of [0, -1, 0.5, NaN]) assert.throws(() => B.benchmark({ pairs: value }));
  assert.throws(() => B.benchmark({ seed: 4294967295, pairs: 2 }), /última semente/);
  assert.throws(() => B.benchmark({ seed: 0 }), /última semente/);
  assert.throws(() => B.benchmark({ difficulty: 'intermediario' }), /difficulty/);
});

test('named v2 controllers reproduce the previously published seed with inverted seats', () => {
  // Original 2.7.0 reserved comparison, seed 6100001; this is a reproducibility check, not new evidence of strength.
  const report = B.benchmark({ pairs: 1, seed: 6100001 });
  assert.deepEqual(report.games.map(game => game.rounds), [16, 14]);
  assert.deepEqual(report.games.map(game => game.players.map(player => player.rank)), [[1, 3, 2, 6, 5, 8, 4, 7], [6, 3, 8, 2, 5, 4, 1, 7]]);
  assert.deepEqual(report.issues, []);
  for (const game of report.games) {
    assert.equal(game.players.filter(player => player.side === 'a').length, 4);
    assert.equal(game.players.filter(player => player.side === 'b').length, 4);
    assert.ok(game.combats > 0);
    for (const player of game.players) assert.equal(player.botId, report.bots[player.side].id);
  }
  for (let seat = 0; seat < 8; seat++) assert.notEqual(report.games[0].players[seat].side, report.games[1].players[seat].side);
  assert.ok(report.stats.a.searchCombats > 0);
  assert.equal(report.stats.b.searchCombats, 0);
  assert.equal(report.stats.a.goldWithoutFreeze, 0);
  assert.equal(report.rules.sha256, R.loadBot('intermediario-v2').descriptor.sha256);
  assert.equal(report.validation.fullReplayAudit, false);
});

test('v1 still plays complete deterministic lobbies after the current cards have changed', () => {
  const matchup = R.loadMatchup('intermediario-v1', 'iniciante-v1');
  assert.equal(matchup.engine.CARDS.length, 90);
  assert.equal(R.loadMatchup('intermediario-v2', 'iniciante-v2').engine.CARDS.length, 91);
  const first = B.game(matchup, 7200001), second = B.game(matchup, 7200001);
  assert.deepEqual({ ...first, ms: 0 }, { ...second, ms: 0 });
  assert.deepEqual(first.issues, []);
  assert.deepEqual(first.players.map(player => player.rank).sort((a, b) => a - b), [1, 2, 3, 4, 5, 6, 7, 8]);
});

test('A and B remain separately measurable when selecting the same reference on both sides', () => {
  const report = B.benchmark({ a: 'iniciante-v2', b: 'iniciante-v2', pairs: 1, seed: 7300001 });
  assert.equal(report.stats.a.entries, 8);
  assert.equal(report.stats.b.entries, 8);
  assert.equal(report.stats.a.wins + report.stats.b.wins, 2);
  assert.equal(report.stats.a.top4 + report.stats.b.top4, 8);
  assert.equal(report.stats.a.placement + report.stats.b.placement, 9);
  assert.deepEqual(report.issues, []);
});
