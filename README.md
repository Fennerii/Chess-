# Chess+

# Chess+

Paste a chess position (FEN) and Chess+ finds the best move using Minimax with alpha-beta pruning.

## Setup

Needs Node.js 22 or newer.

```
npm install
npm run dev
```

Open http://localhost:3000, paste a FEN, and click **Load FEN**.

## Files

- `client/` – the web page
- `server/index.js` – the server
- `server/engine.js` – Minimax and alpha-beta pruning
- `tests/` – tests and Lichess experiments
- `data/` – Lichess files (you download these)
- `results/` – output from the tests

## Tests

```
npm test            # 10 engine tests
npm run benchmark   # minimax vs alpha-beta
```

## Lichess data

Install zstd once: `sudo apt install zstd`

**Puzzles:** download `lichess_db_puzzle.csv.zst` from https://database.lichess.org/ into `data/`, then:

```
zstd -d data/lichess_db_puzzle.csv.zst
npm run puzzles
```

**Stockfish evaluations:**

```
curl -s https://database.lichess.org/lichess_db_eval.jsonl.zst | zstd -dc | head -n 1000 > data/lichess_db_eval.jsonl
npm run positions
```

Results print in the terminal and are saved in `results/`.