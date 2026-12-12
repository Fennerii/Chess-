import fs from 'node:fs';
import { findBestMove } from '../server/engine.js';

const positions = [
  ['Starting position', 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1'],
  ['Italian Game', 'r1bqk1nr/pppp1ppp/2n5/2b1p3/2B1P3/5N2/PPPP1PPP/RNBQK2R w KQkq - 4 4'],
  ["Queen's Gambit Declined", 'rnbqkb1r/ppp2ppp/4pn2/3p4/2PP4/2N5/PP2PPPP/R1BQKBNR w KQkq - 2 4'],
  ['Busy middlegame', 'r3k2r/p1ppqpb1/bn2pnp1/3PN3/1p2P3/2N2Q1p/PPPBBPPP/R3K2R w KQkq - 0 1'],
  ['Rook endgame', '8/5pk1/6p1/8/3R4/6P1/r4PKP/8 w - - 0 1'],
];

const rows = [];
for (const [name, fen] of positions) {
  for (let depth = 1; depth <= 4; depth++) {
    const mm = findBestMove(fen, { depth, algorithm: 'minimax' });
    const ab = findBestMove(fen, { depth, algorithm: 'alphabeta', quiescence: false });
    rows.push({
      position: name,
      depth,
      minimaxNodes: mm.nodes,
      alphaBetaNodes: ab.nodes,
      skipped: (100 * (1 - ab.nodes / mm.nodes)).toFixed(1) + '%',
      minimaxMs: mm.time,
      alphaBetaMs: ab.time,
      sameScore: mm.score === ab.score,
    });
  }
}

console.table(rows);
const header = Object.keys(rows[0]).join(',');
const lines = rows.map((r) => Object.values(r).join(','));
fs.mkdirSync('results', { recursive: true });
fs.writeFileSync('results/benchmark.csv', [header, ...lines].join('\n'));
console.log('Saved results/benchmark.csv');
