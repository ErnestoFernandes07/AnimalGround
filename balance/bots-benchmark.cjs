'use strict';
// Named, immutable policies. No dependency on the editable src/engine.js.
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const { performance } = require('node:perf_hooks');
const R = require('./bots-registry.cjs');
const root = path.resolve(__dirname, '..');

function validateParameters({ pairs, seed, difficulty }) {
  assert.ok(Number.isInteger(pairs) && pairs > 0, '--pairs deve ser um inteiro positivo.');
  assert.ok(Number.isInteger(seed) && seed >= 1 && seed + pairs - 1 <= 4294967295,
    '--seed e a última semente devem estar entre 1 e 4294967295.');
  assert.ok(['easy', 'normal', 'hard'].includes(difficulty), '--difficulty: easy, normal ou hard.');
}

function game(matchup, seed, flip = 0, difficulty = 'normal') {
  validateParameters({ pairs: 1, seed, difficulty });
  assert.ok(flip === 0 || flip === 1, 'flip deve ser 0 ou 1.');
  const E = matchup.engine, state = E.createGame({ seed, difficulty });
  const turns = [], issues = [];
  let combats = 0;
  state.players.forEach((player, seat) => {
    const preset = E.STRATEGIES[(seed * 8 + seat) % E.STRATEGIES.length];
    player.strategy = preset.id;
    player.family = preset.family;
    player.benchmarkSide = ((seat + seed + flip * 4) % 8) < 4 ? 'a' : 'b';
    const { descriptor } = matchup.sides[player.benchmarkSide];
    player.botReference = descriptor.id;
    player.botPolicy = descriptor.policy; // Also selects the correct automatic discovery policy.
    player.name = `${descriptor.name} · ${seat + 1}`;
  });
  const started = performance.now();
  while (state.phase !== 'finished') {
    const human = E.getHuman(state), controller = matchup.sides[human.benchmarkSide];
    while (state.discovery.length) {
      const index = controller.descriptor.policy === 'legacy'
        ? state.discovery.map((unit, i) => ({ i, score: controller.engine.scoreUnit(human, unit) }))
          .sort((a, b) => b.score - a.score)[0].i
        : controller.engine.botChooseDiscovery(state, human, state.discovery);
      assert.ok(E.discover(state, index).ok, 'Descoberta inválida.');
    }
    for (const player of state.players.filter(player => !player.dead)) {
      const actor = matchup.sides[player.benchmarkSide];
      const humanId = state.humanId;
      state.humanId = '__observer__';
      try { actor.engine.botRecruit(state, player); } finally { state.humanId = humanId; }
      const report = actor.descriptor.policy === 'search' ? player.botReport : null;
      turns.push({
        round: state.round, playerId: player.id, side: player.benchmarkSide, botId: player.botReference,
        gold: player.gold, frozen: player.frozen, level: player.level,
        body: player.board.reduce((n, unit) => n + unit.attack + unit.health, 0),
        searchCombats: report?.combats || 0,
        capped: (report?.steps || 0) > 90
      });
      if ((report?.steps || 0) > 90) issues.push({ code: 'RECRUIT_LIMIT', round: state.round, playerId: player.id });
    }
    const recruitment = E.validateState(state, { spectator: true });
    assert.ok(recruitment.ok, `Recrutamento inválido: ${recruitment.message}`);
    assert.ok(E.endTurn(state, { recruit: false, spectator: true, record: false, onCombat: ({ combat }) => {
      combats++;
      if (combat.attackLimitReached) issues.push({ code: 'ATTACK_LIMIT', round: state.round });
    } }).ok);
    const combat = E.validateState(state, { spectator: true });
    assert.ok(combat.ok, `Estado de combate inválido: ${combat.message}`);
    assert.ok(E.nextRound(state, { spectator: true }).ok);
  }
  if (state.tiebreak) issues.push({ code: 'ROUND_LIMIT', round: state.round });
  const players = state.players.map((player, seat) => ({
    id: player.id, seat, name: player.name, side: player.benchmarkSide, botId: player.botReference,
    strategy: player.strategy, rank: player.rank, level: player.level, board: player.board.map(unit => unit.cardId)
  }));
  assert.deepEqual(players.map(player => player.rank).sort((a, b) => a - b), [1, 2, 3, 4, 5, 6, 7, 8]);
  return { seed, flip, rounds: state.round, combats, ms: performance.now() - started, players, turns, issues };
}

function stats(games, matchup) {
  const mean = values => values.reduce((n, value) => n + value, 0) / values.length;
  return Object.fromEntries(['a', 'b'].map(side => {
    const players = games.flatMap(game => game.players.filter(player => player.side === side));
    const turns = games.flatMap(game => game.turns.filter(turn => turn.side === side));
    return [side, {
      botId: matchup.sides[side].descriptor.id, entries: players.length,
      placement: mean(players.map(player => player.rank)), wins: players.filter(player => player.rank === 1).length,
      top4: players.filter(player => player.rank <= 4).length, turns: turns.length,
      goldLeft: mean(turns.map(turn => turn.gold)), goldWithoutFreeze: turns.filter(turn => turn.gold > 0 && !turn.frozen).length,
      searchCombats: turns.reduce((n, turn) => n + turn.searchCombats, 0), cappedTurns: turns.filter(turn => turn.capped).length
    }];
  }));
}

function benchmark({ a = 'intermediario-v2', b = 'iniciante-v2', pairs = 8, seed = 7100001, difficulty = 'normal', onPair } = {}) {
  validateParameters({ pairs, seed, difficulty });
  const matchup = R.loadMatchup(a, b), games = [];
  const sources = Object.fromEntries(['balance/bots-registry.json', 'balance/bots-registry.cjs', 'balance/bots-benchmark.cjs',
    matchup.rules.source, ...Object.values(matchup.sides).map(side => side.descriptor.source)].map(source => [source, R.hash(source)]));
  for (let i = 0; i < pairs; i++) {
    for (let flip = 0; flip < 2; flip++) games.push(game(matchup, seed + i, flip, difficulty));
    if (onPair) onPair(i + 1, stats(games, matchup));
  }
  for (const [source, sha256] of Object.entries(sources)) assert.equal(R.hash(source), sha256, `Fonte mudou durante a execução: ${source}`);
  return {
    schema: 1, protocol: 'named-bots-4x4-v1', createdAt: new Date().toISOString(), sources,
    rules: matchup.rules, bots: Object.fromEntries(Object.entries(matchup.sides).map(([side, bot]) => [side, bot.descriptor])),
    parameters: { a, b, pairs, seed, lastSeed: seed + pairs - 1, difficulty, crossover: true, botsPerSide: 4 },
    validation: { stateAfterRecruitAndCombat: true, completeLobby: true, attackAndRoundLimits: true, fullReplayAudit: false },
    stats: stats(games, matchup), issues: games.flatMap(game => game.issues.map(issue => ({ seed: game.seed, flip: game.flip, ...issue }))), games
  };
}

function parseArgs(args) {
  const options = {}, values = new Set(['a', 'b', 'pairs', 'seed', 'difficulty', 'out']);
  for (let i = 0; i < args.length; i++) {
    const key = args[i].replace(/^--/, '');
    assert.ok(args[i].startsWith('--') && (values.has(key) || key === 'help' || key === 'list'), `Opção desconhecida: ${args[i]}`);
    assert.ok(!(key in options), `Opção repetida: --${key}`);
    if (values.has(key)) {
      assert.ok(args[i + 1] && !args[i + 1].startsWith('--'), `Falta valor para --${key}`);
      const value = args[++i];
      options[key] = key === 'pairs' || key === 'seed' ? Number(value) : value;
    } else options[key] = true;
  }
  return options;
}

function main(args = process.argv.slice(2)) {
  const options = parseArgs(args);
  if (options.help) {
    console.log('node balance/bots-benchmark.cjs --a intermediario-v2 --b iniciante-v2 --pairs 8 --seed 7100001 [--difficulty normal] [--out outputs/bots/novo-teste.json]\n--list: listar referências. O arquivo de saída deve ser novo.');
    return;
  }
  if (options.list) { console.log(JSON.stringify(R.verifyRegistry(), null, 2)); return; }
  const out = path.resolve(root, options.out || `outputs/bots/referencias-${Date.now()}-${process.pid}.json`);
  assert.ok(!fs.existsSync(out), `Saída já existe: ${out}. Escolha outro nome para preservar a evidência anterior.`);
  const report = benchmark({ ...options, onPair: (done, stats) => console.log(`Pares ${done}: ${JSON.stringify(stats)}`) });
  fs.mkdirSync(path.dirname(out), { recursive: true });
  fs.writeFileSync(out, JSON.stringify(report, null, 2) + '\n', { flag: 'wx' });
  console.log(out);
  if (report.issues.length) { console.error(`${report.issues.length} alertas registrados.`); process.exitCode = 1; }
}

module.exports = { game, stats, benchmark, parseArgs, validateParameters, main };
if (require.main === module) { try { main(); } catch (error) { console.error(error.message); process.exitCode = 1; } }
