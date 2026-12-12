import { Chess } from 'chess.js';

export const MATE = 1000000;
export const MAX_DEPTH = { minimax: 4, alphabeta: 5 };

const values = { p: 100, n: 320, b: 330, r: 500, q: 900, k: 0 };

const tables = {
  p: [
    [0, 0, 0, 0, 0, 0, 0, 0],
    [50, 50, 50, 50, 50, 50, 50, 50],
    [10, 10, 20, 30, 30, 20, 10, 10],
    [5, 5, 10, 25, 25, 10, 5, 5],
    [0, 0, 0, 20, 20, 0, 0, 0],
    [5, -5, -10, 0, 0, -10, -5, 5],
    [5, 10, 10, -20, -20, 10, 10, 5],
    [0, 0, 0, 0, 0, 0, 0, 0],
  ],
  n: [
    [-50, -40, -30, -30, -30, -30, -40, -50],
    [-40, -20, 0, 0, 0, 0, -20, -40],
    [-30, 0, 10, 15, 15, 10, 0, -30],
    [-30, 5, 15, 20, 20, 15, 5, -30],
    [-30, 0, 15, 20, 20, 15, 0, -30],
    [-30, 5, 10, 15, 15, 10, 5, -30],
    [-40, -20, 0, 5, 5, 0, -20, -40],
    [-50, -40, -30, -30, -30, -30, -40, -50],
  ],
  b: [
    [-20, -10, -10, -10, -10, -10, -10, -20],
    [-10, 0, 0, 0, 0, 0, 0, -10],
    [-10, 0, 5, 10, 10, 5, 0, -10],
    [-10, 5, 5, 10, 10, 5, 5, -10],
    [-10, 0, 10, 10, 10, 10, 0, -10],
    [-10, 10, 10, 10, 10, 10, 10, -10],
    [-10, 5, 0, 0, 0, 0, 5, -10],
    [-20, -10, -10, -10, -10, -10, -10, -20],
  ],
  r: [
    [0, 0, 0, 0, 0, 0, 0, 0],
    [5, 10, 10, 10, 10, 10, 10, 5],
    [-5, 0, 0, 0, 0, 0, 0, -5],
    [-5, 0, 0, 0, 0, 0, 0, -5],
    [-5, 0, 0, 0, 0, 0, 0, -5],
    [-5, 0, 0, 0, 0, 0, 0, -5],
    [-5, 0, 0, 0, 0, 0, 0, -5],
    [0, 0, 0, 5, 5, 0, 0, 0],
  ],
  q: [
    [-20, -10, -10, -5, -5, -10, -10, -20],
    [-10, 0, 0, 0, 0, 0, 0, -10],
    [-10, 0, 5, 5, 5, 5, 0, -10],
    [-5, 0, 5, 5, 5, 5, 0, -5],
    [0, 0, 5, 5, 5, 5, 0, -5],
    [-10, 5, 5, 5, 5, 5, 0, -10],
    [-10, 0, 5, 0, 0, 0, 0, -10],
    [-20, -10, -10, -5, -5, -10, -10, -20],
  ],
  k: [
    [-30, -40, -40, -50, -50, -40, -40, -30],
    [-30, -40, -40, -50, -50, -40, -40, -30],
    [-30, -40, -40, -50, -50, -40, -40, -30],
    [-30, -40, -40, -50, -50, -40, -40, -30],
    [-20, -30, -30, -40, -40, -30, -30, -20],
    [-10, -20, -20, -20, -20, -20, -20, -10],
    [20, 20, 0, 0, 0, 0, 20, 20],
    [20, 30, 10, 0, 0, 10, 30, 20],
  ],
  kEnd: [
    [-50, -40, -30, -20, -20, -30, -40, -50],
    [-30, -20, -10, 0, 0, -10, -20, -30],
    [-30, -10, 20, 30, 30, 20, -10, -30],
    [-30, -10, 30, 40, 40, 30, -10, -30],
    [-30, -10, 30, 40, 40, 30, -10, -30],
    [-30, -10, 20, 30, 30, 20, -10, -30],
    [-30, -30, 0, 0, 0, 0, -30, -30],
    [-50, -30, -30, -30, -30, -30, -30, -50],
  ],
};

export function evaluate(game, mode = 'positional') {
  const board = game.board();
  let score = 0;
  let whiteMaterial = 0;
  let blackMaterial = 0;

  for (const row of board) {
    for (const sq of row) {
      if (!sq || sq.type === 'p' || sq.type === 'k') continue;
      if (sq.color === 'w') whiteMaterial += values[sq.type];
      else blackMaterial += values[sq.type];
    }
  }
  const endgame = whiteMaterial <= 1300 && blackMaterial <= 1300;

  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      const sq = board[r][c];
      if (!sq) continue;
      let points = values[sq.type];
      if (mode === 'positional') {
        const table = sq.type === 'k' && endgame ? tables.kEnd : tables[sq.type];
        points += sq.color === 'w' ? table[r][c] : table[7 - r][c];
      }
      score += sq.color === 'w' ? points : -points;
    }
  }
  return score;
}

function getMoves(game) {
  return game._moves({ legal: true });
}

function play(game, move) {
  game._makeMove(move);
}

function undo(game) {
  game._undoMove();
}

function inCheck(game) {
  return game._isKingAttacked(game._turn);
}

function squareName(index) {
  return 'abcdefgh'[index & 7] + (8 - (index >> 4));
}

function orderMoves(moves) {
  const rank = (m) => {
    let s = 0;
    if (m.promotion) s += 10000 + values[m.promotion];
    if (m.captured) s += 1000 + 10 * values[m.captured] - values[m.piece] / 10;
    return s;
  };
  return moves.sort((a, b) => rank(b) - rank(a));
}

function quiesce(s, alpha, beta, maximizing, qDepth) {
  s.nodes++;
  const standPat = evaluate(s.game, s.evaluation);
  if (qDepth >= 6) return standPat;

  if (maximizing) {
    if (standPat >= beta) return standPat;
    alpha = Math.max(alpha, standPat);
  } else {
    if (standPat <= alpha) return standPat;
    beta = Math.min(beta, standPat);
  }

  const captures = orderMoves(getMoves(s.game).filter((m) => m.captured || m.promotion));
  let best = standPat;
  for (const move of captures) {
    play(s.game, move);
    const score = quiesce(s, alpha, beta, !maximizing, qDepth + 1);
    undo(s.game);
    if (maximizing) {
      best = Math.max(best, score);
      alpha = Math.max(alpha, best);
    } else {
      best = Math.min(best, score);
      beta = Math.min(beta, best);
    }
    if (alpha >= beta) break;
  }
  return best;
}

function minimax(s, depth, alpha, beta, maximizing, ply) {
  s.nodes++;
  const game = s.game;
  const check = inCheck(game);

  if (depth <= 0 && !check) {
    const score = s.quiescence ? quiesce(s, alpha, beta, maximizing, 0) : evaluate(game, s.evaluation);
    return { score, line: [] };
  }

  const moves = getMoves(game);
  if (moves.length === 0) {
    if (check) return { score: maximizing ? -MATE + ply : MATE - ply, line: [] };
    return { score: 0, line: [] };
  }
  if (game._halfMoves >= 100 || game.isInsufficientMaterial()) return { score: 0, line: [] };
  if (depth <= 0) return { score: evaluate(game, s.evaluation), line: [] };

  let best = { score: maximizing ? -Infinity : Infinity, line: [] };
  const list = s.alphabeta ? orderMoves(moves) : moves;

  for (const move of list) {
    play(game, move);
    const result = minimax(s, depth - 1, alpha, beta, !maximizing, ply + 1);
    undo(game);

    if (maximizing ? result.score > best.score : result.score < best.score) {
      best = { score: result.score, line: [move, ...result.line] };
    }

    if (s.alphabeta) {
      if (maximizing) alpha = Math.max(alpha, best.score);
      else beta = Math.min(beta, best.score);
      if (alpha >= beta) break;
    }
  }
  return best;
}

export function scoreText(score) {
  if (Math.abs(score) >= MATE - 1000) {
    const moves = Math.ceil((MATE - Math.abs(score)) / 2);
    return `${score > 0 ? 'White' : 'Black'} mates in ${moves}`;
  }
  const pawns = score / 100;
  return (pawns >= 0 ? '+' : '') + pawns.toFixed(2);
}

export function findBestMove(fen, options = {}) {
  const algorithm = options.algorithm === 'minimax' ? 'minimax' : 'alphabeta';
  const depth = Math.max(1, Math.min(options.depth ?? 3, MAX_DEPTH[algorithm]));
  const s = {
    game: new Chess(fen),
    alphabeta: algorithm === 'alphabeta',
    quiescence: algorithm === 'alphabeta' && options.quiescence !== false,
    evaluation: options.evaluation === 'material' ? 'material' : 'positional',
    nodes: 0,
  };

  const start = performance.now();
  const maximizing = s.game.turn() === 'w';
  let alpha = -Infinity;
  let beta = Infinity;
  let best = null;

  for (const move of s.alphabeta ? orderMoves(getMoves(s.game)) : getMoves(s.game)) {
    play(s.game, move);
    const result = minimax(s, depth - 1, alpha, beta, !maximizing, 1);
    undo(s.game);

    if (!best || (maximizing ? result.score > best.score : result.score < best.score)) {
      best = { score: result.score, line: [move, ...result.line] };
    }
    if (s.alphabeta) {
      if (maximizing) alpha = Math.max(alpha, best.score);
      else beta = Math.min(beta, best.score);
      if (Math.abs(best.score) === MATE - 1) break;
    }
  }
  const time = Number((performance.now() - start).toFixed(1));

  const replay = new Chess(fen);
  const line = best.line.map((m) => {
    const move = { from: squareName(m.from), to: squareName(m.to) };
    if (m.promotion) move.promotion = m.promotion;
    return replay.move(move);
  });

  return {
    move: line[0].lan,
    san: line[0].san,
    score: best.score,
    scoreText: scoreText(best.score),
    line: line.map((m) => m.san),
    nodes: s.nodes,
    time,
    depth,
    algorithm,
  };
}
