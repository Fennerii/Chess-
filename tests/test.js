import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Chess } from 'chess.js';
import { findBestMove, evaluate } from '../server/engine.js';

const START = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';

const tactics = [
  ['White mates in 1', '6k1/5ppp/8/8/8/8/5PPP/R5K1 w - - 0 1', 'a1a8'],
  ['Black mates in 1', 'r1b1k1nr/pppp1ppp/2n5/2b1p3/2B1P2q/2N2N2/PPPP1PPP/R1BQK2R b KQkq - 0 1', 'h4f2'],
  ['Takes the hanging queen', 'rnb1kbnr/pppp1ppp/8/4p3/3q4/2N2N2/PPPPPPPP/R1BQKB1R w KQkq - 0 1', 'f3d4'],
  ['Promotes to a queen', '8/P6k/8/8/8/8/8/7K w - - 0 1', 'a7a8q'],
];

for (const [name, fen, best] of tactics) {
  test(name, () => {
    assert.equal(findBestMove(fen, { depth: 3 }).move, best);
  });
}

test('Mate in 2', () => {
  const fen = 'k7/8/2K5/8/8/8/8/1R6 w - - 0 1';
  const result = findBestMove(fen, { depth: 4 });
  assert.equal(result.scoreText, 'White mates in 2');
  const game = new Chess(fen);
  for (const move of result.line) game.move(move);
  assert.ok(game.isCheckmate());
});

test('Does not stalemate when winning', () => {
  const fen = 'k7/2Q5/8/8/8/8/8/K7 w - - 0 1';
  const game = new Chess(fen);
  game.move(findBestMove(fen, { depth: 3 }).move);
  assert.ok(!game.isStalemate());
});

test('Alpha-beta gives the same score as minimax', () => {
  for (const fen of [START, ...tactics.map((t) => t[1])]) {
    for (const depth of [1, 2, 3]) {
      const mm = findBestMove(fen, { depth, algorithm: 'minimax' });
      const ab = findBestMove(fen, { depth, algorithm: 'alphabeta', quiescence: false });
      assert.equal(ab.score, mm.score);
      assert.ok(ab.nodes <= mm.nodes);
    }
  }
});

test('Search does not change the position', () => {
  const game = new Chess(tactics[2][1]);
  findBestMove(game.fen(), { depth: 3 });
  assert.equal(game.fen(), tactics[2][1]);
});

test('Start is equal and a missing queen is +9', () => {
  assert.equal(evaluate(new Chess(START), 'material'), 0);
  assert.equal(evaluate(new Chess(START)), 0);
  assert.equal(evaluate(new Chess('rnb1kbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1'), 'material'), 900);
});

test('Mirrored position gives the opposite score', () => {
  const a = evaluate(new Chess('rnbqkbnr/pppp1ppp/8/4p3/4P3/5N2/PPPP1PPP/RNBQKB1R b KQkq - 1 2'));
  const b = evaluate(new Chess('rnbqkb1r/pppp1ppp/5n2/4p3/4P3/8/PPPP1PPP/RNBQKBNR w KQkq - 1 2'));
  assert.ok(a > 0);
  assert.equal(a + b, 0);
});
