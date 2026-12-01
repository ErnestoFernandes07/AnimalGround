'use strict';
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const assert = require('node:assert/strict');
const root = path.resolve(__dirname, '..');
const catalog = require('./bots-registry.json');
const copy = value => JSON.parse(JSON.stringify(value));
const hash = source => crypto.createHash('sha256').update(fs.readFileSync(path.join(root, source))).digest('hex');

function verifySnapshot(descriptor) {
  assert.match(descriptor.source, /^balance\/baselines\/[a-zA-Z0-9.-]+\.cjs$/);
  assert.equal(hash(descriptor.source), descriptor.sha256,
    `Referência alterada: ${descriptor.source}. Preserve o snapshot e crie outro ID para uma política nova.`);
}

function listBots() { return copy(catalog.bots); }

function loadBot(id) {
  const descriptor = catalog.bots.find(bot => bot.id === id);
  assert.ok(descriptor, `Bot desconhecido: ${id}. IDs disponíveis: ${catalog.bots.map(bot => bot.id).join(', ')}.`);
  verifySnapshot(descriptor);
  return { descriptor: copy(descriptor), engine: require(path.join(root, descriptor.source)) };
}

function loadMatchup(a, b) {
  const sides = { a: loadBot(a), b: loadBot(b) };
  const ruleset = sides.a.descriptor.ruleset;
  assert.equal(sides.b.descriptor.ruleset, ruleset,
    'Regras incompatíveis: compare v1 com v1 ou v2 com v2; versões de cartas diferentes não entram no mesmo lobby.');
  const rules = { id: ruleset, ...copy(catalog.rulesets[ruleset]) };
  verifySnapshot(rules);
  const engine = require(path.join(root, rules.source));
  for (const side of Object.values(sides)) assert.deepEqual(side.engine.CARDS, engine.CARDS, 'Catálogos incompatíveis.');
  return { sides, rules, engine };
}

function verifyRegistry() {
  assert.equal(catalog.schema, 1);
  assert.equal(new Set(catalog.bots.map(bot => bot.id)).size, catalog.bots.length, 'IDs repetidos.');
  for (const bot of catalog.bots) {
    assert.match(bot.id, /^(iniciante|intermediario)-v[1-9]\d*$/);
    assert.ok(['legacy', 'search'].includes(bot.policy));
    assert.ok(catalog.rulesets[bot.ruleset], 'Conjunto de regras ausente.');
    loadMatchup(bot.id, bot.id);
  }
  return listBots();
}

module.exports = { listBots, loadBot, loadMatchup, verifyRegistry, verifySnapshot, hash };
if (require.main === module) {
  try {
    for (const bot of verifyRegistry()) console.log(`${bot.id}\t${bot.name}\t${bot.ruleset}\t${bot.source}`);
  } catch (error) { console.error(error.message); process.exitCode = 1; }
}
