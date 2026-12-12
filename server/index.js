import express from 'express';
import { Chess } from 'chess.js';
import { findBestMove } from './engine.js';

const app = express();
const PORT = 3000;
const DEPTH = 4;

app.use(express.json());
app.use(express.static('client'));

app.post('/best-move', (req, res) => {
  const { fen } = req.body;

  let game;
  try {
    game = new Chess(fen);
  } catch (err) {
    return res.status(400).json({ error: err.message });
  }
  if (game.isGameOver()) {
    return res.status(400).json({ error: game.isCheckmate() ? 'Game is over (checkmate)' : 'Game is over (draw)' });
  }

  const result = findBestMove(fen, { depth: DEPTH });
  console.log(`${result.san} ${result.scoreText} (${result.nodes} nodes, ${result.time} ms)`);
  res.json(result);
});

app.listen(PORT, () => {
  console.log(`Up and Running at http://localhost:${PORT}`);
});