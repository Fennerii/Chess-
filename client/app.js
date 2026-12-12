import { Chess } from 'https://cdn.jsdelivr.net/npm/chess.js@1.4.0/+esm';

const fenInput = document.getElementById('fen');
const statusText = document.getElementById('status');

const board = Chessboard('board', {
  position: 'start',
  pieceTheme: 'https://chessboardjs.com/img/chesspieces/wikipedia/{piece}.png',
});

function show(id, text) {
  document.getElementById(id).textContent = text;
}

async function findBestMove() {
  const fen = fenInput.value.trim();
  $('#board .highlight').removeClass('highlight');
  show('result', 'Best move: -');
  show('line', 'Line: -');
  show('stats', 'Positions searched: -');

  let game;
  try {
    game = new Chess(fen);
  } catch (err) {
    statusText.textContent = err.message;
    return;
  }
  board.position(fen);

  if (game.isGameOver()) {
    statusText.textContent = game.isCheckmate() ? 'Checkmate. No moves left.' : 'Draw. No moves left.';
    return;
  }

  statusText.textContent = 'Thinking...';
  const res = await fetch('/best-move', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ fen }),
  });
  const data = await res.json();
  if (!res.ok) {
    statusText.textContent = data.error;
    return;
  }

  statusText.textContent = `${game.turn() === 'w' ? 'White' : 'Black'} to move.`;
  show('result', `Best move: ${data.san} (${data.scoreText})`);
  show('line', `Line: ${data.line.join(' ')}`);
  show('stats', `Positions searched: ${data.nodes.toLocaleString()} in ${data.time} ms`);
  $(`#board .square-${data.move.slice(0, 2)}`).addClass('highlight');
  $(`#board .square-${data.move.slice(2, 4)}`).addClass('highlight');
}

document.getElementById('load-btn').addEventListener('click', findBestMove);
fenInput.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') findBestMove();
});

findBestMove();