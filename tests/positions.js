import fs from 'node:fs';
import readline from 'node:readline';
import { Chess } from 'chess.js';
import { findBestMove, MATE } from '../server/engine.js';

const FILE = process.argv[2] || 'data/lichess_db_eval.jsonl';
const COUNT = 500;
const DEPTH = 2;
const classes = ['White better', 'Equal', 'Black better'];

function classify(cp) {
  if (cp > 100) return 0;
  if (cp < -100) return 2;
  return 1;
}

if (!fs.existsSync(FILE)) {
  console.log(`Could not find ${FILE}`);
  console.log('Download part of lichess_db_eval.jsonl.zst from https://database.lichess.org/ into the data folder (see README).');
  process.exit(1);
}

const lines = readline.createInterface({ input: fs.createReadStream(FILE) });

const positions = [];
for await (const line of lines) {
  const data = JSON.parse(line);
  const deepest = data.evals.reduce((a, b) => (b.depth > a.depth ? b : a));
  const pv = deepest.pvs[0];
  const cp = pv.mate !== undefined ? (pv.mate > 0 ? MATE : -MATE) : pv.cp;
  positions.push({ fen: data.fen + ' 0 1', cp, move: pv.line.split(' ')[0] });
  if (positions.length >= COUNT) break;
}
lines.close();

const matrix = [[0, 0, 0], [0, 0, 0], [0, 0, 0]];
let sameMove = 0;
let total = 0;
for (const p of positions) {
  if (new Chess(p.fen).isGameOver()) continue;
  const result = findBestMove(p.fen, { depth: DEPTH });
  matrix[classify(p.cp)][classify(result.score)]++;
  if (result.move === p.move) sameMove++;
  total++;
}

const table = {};
classes.forEach((name, i) => {
  table[`Stockfish: ${name}`] = Object.fromEntries(classes.map((c, j) => [`Chess+: ${c}`, matrix[i][j]]));
});
console.log('Confusion matrix');
console.table(table);

const correct = matrix[0][0] + matrix[1][1] + matrix[2][2];
const perClass = classes.map((name, c) => {
  const tp = matrix[c][c];
  const predicted = matrix[0][c] + matrix[1][c] + matrix[2][c];
  const actual = matrix[c][0] + matrix[c][1] + matrix[c][2];
  const precision = predicted ? tp / predicted : 0;
  const recall = actual ? tp / actual : 0;
  const f1 = precision + recall ? (2 * precision * recall) / (precision + recall) : 0;
  return { class: name, precision: precision.toFixed(3), recall: recall.toFixed(3), f1: f1.toFixed(3) };
});
console.table(perClass);
console.log(`Positions: ${total}`);
console.log(`Accuracy: ${(correct / total).toFixed(3)}`);
console.log(`Same move as Stockfish: ${(sameMove / total).toFixed(3)}`);

fs.mkdirSync('results', { recursive: true });
fs.writeFileSync('results/positions.json', JSON.stringify({ total, matrix, accuracy: correct / total, sameMove: sameMove / total, perClass }, null, 2));
console.log('Saved results/positions.json');