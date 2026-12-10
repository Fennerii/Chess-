// client/app.js
import { Chess } from 'https://cdn.jsdelivr.net/npm/chess.js@1.4.0/+esm';

const game = new Chess();
const fenInput = document.getElementById('fen');
const statusText = document.getElementById('status');

const board = Chessboard('board', {
  draggable: true,
  position: 'start',
  pieceTheme: 'https://chessboardjs.com/img/chesspieces/wikipedia/{piece}.png',
  onDragStart,
  onDrop,
  onSnapEnd,
});

// Only let the side whose turn it is pick up pieces
function onDragStart(source, piece) {
  if (game.isGameOver()) return false;
  if (game.turn() === 'w' && piece.startsWith('b')) return false;
  if (game.turn() === 'b' && piece.startsWith('w')) return false;
}

// Try the move; chess.js throws an error if it's illegal
function onDrop(source, target) {
  try {
    game.move({ from: source, to: target, promotion: 'q' });
  } catch {
    return 'snapback';
  }
  updateStatus();
}

// Redraw after special moves (castling, en passant, promotion)
function onSnapEnd() {
  board.position(game.fen());
}

function updateStatus() {
  const side = game.turn() === 'w' ? 'White' : 'Black';
  if (game.isCheckmate()) statusText.textContent = `Checkmate. ${side} loses.`;
  else if (game.isDraw()) statusText.textContent = 'Draw.';
  else statusText.textContent = `${side} to move${game.inCheck() ? ' (in check)' : ''}.`;

  fenInput.value = game.fen();
}

document.getElementById('load-btn').addEventListener('click', () => {
  try {
    game.load(fenInput.value.trim());
    board.position(game.fen());
    updateStatus();
  } catch (err) {
    statusText.textContent = err.message;
  }
});

document.getElementById('reset-btn').addEventListener('click', () => {
  game.reset();
  board.start();
  updateStatus();
});

updateStatus();