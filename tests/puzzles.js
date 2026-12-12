import fs from 'node:fs';
import readline from 'node:readline';
import { Chess } from 'chess.js';
import { findBestMove } from '../server/engine.js';

const FILE = process.argv[2] || 'data/lichess_db_puzzle.csv';
const PER_BAND = 40;
const DEPTH = 4;
const bands = [[0, 999], [1000, 1499], [1500, 1999], [2000, 2499], [2500, 9999]];

if (!fs.existsSync(FILE)) {
  console.log(`Could not find ${FILE}`);
  console.log('Download lichess_db_puzzle.csv.zst from https://database.lichess.org/ and unzip it into the data folder.');
  process.exit(1);
}

const picked = bands.map(() => []);
const lines = readline.createInterface({ input: fs.createReadStream(FILE) });
for await (const line of lines) {
  if (line.startsWith('PuzzleId')) continue;
  const [id, fen, moves, rating] = line.split(',');
  const band = bands.findIndex(([lo, hi]) => rating >= lo && rating <= hi);
  if (band >= 0 && picked[band].length < PER_BAND) picked[band].push({ id, fen, moves: moves.split(' '), rating: Number(rating) });
  if (picked.every((p) => p.length >= PER_BAND)) break;
}
lines.close();

function solve(puzzle) {
  const game = new Chess(puzzle.fen);
  game.move(puzzle.moves[0]);
  let first = false;
  for (let i = 1; i < puzzle.moves.length; i += 2) {
    const result = findBestMove(game.fen(), { depth: DEPTH });
    const test = new Chess(game.fen());
    test.move(result.move);
    const correct = result.move === puzzle.moves[i] || test.isCheckmate();
    if (i === 1) first = correct;
    if (!correct) return { first, solved: false };
    if (result.move !== puzzle.moves[i]) break;
    game.move(puzzle.moves[i]);
    if (puzzle.moves[i + 1]) game.move(puzzle.moves[i + 1]);
  }
  return { first, solved: true };
}

const rows = [];
const csv = ['id,rating,firstMoveCorrect,solved'];
for (const [b, list] of picked.entries()) {
  if (list.length === 0) continue;
  let first = 0;
  let solved = 0;
  for (const puzzle of list) {
    const r = solve(puzzle);
    if (r.first) first++;
    if (r.solved) solved++;
    csv.push(`${puzzle.id},${puzzle.rating},${r.first},${r.solved}`);
  }
  rows.push({
    rating: `${bands[b][0]}-${bands[b][1]}`,
    puzzles: list.length,
    firstMove: (100 * first / list.length).toFixed(1) + '%',
    solved: (100 * solved / list.length).toFixed(1) + '%',
  });
  console.log(`Done ${rows.at(-1).rating}`);
}

console.table(rows);
fs.mkdirSync('results', { recursive: true });
fs.writeFileSync('results/puzzles.csv', csv.join('\n'));
console.log('Saved results/puzzles.csv');