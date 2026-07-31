const boardElement = document.getElementById("board");
const statusElement = document.getElementById("status");

// Unicode characters for chess pieces
const PIECES = {
  r: "♜", n: "♞", b: "♝", q: "♛", k: "♚", p: "♟",
  R: "♖", N: "♘", B: "♗", Q: "♕", K: "♔", P: "♙"
};

const initialBoard = [
  ["r", "n", "b", "q", "k", "b", "n", "r"],
  ["p", "p", "p", "p", "p", "p", "p", "p"],
  ["", "", "", "", "", "", "", ""],
  ["", "", "", "", "", "", "", ""],
  ["", "", "", "", "", "", "", ""],
  ["", "", "", "", "", "", "", ""],
  ["P", "P", "P", "P", "P", "P", "P", "P"],
  ["R", "N", "B", "Q", "K", "B", "N", "R"]
];

let board = [];
let selectedSquare = null;
let turn = "white"; // "white" or "black"

function initBoard() {
  board = JSON.parse(JSON.stringify(initialBoard));
  turn = "white";
  selectedSquare = null;
  statusElement.textContent = "White's Turn";
  renderBoard();
}

function renderBoard() {
  boardElement.innerHTML = "";
  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      const square = document.createElement("div");
      square.classList.add("square");
      square.classList.add((r + c) % 2 === 0 ? "white" : "black");
      square.dataset.row = r;
      square.dataset.col = c;

      const pieceSymbol = board[r][c];
      if (pieceSymbol) {
        square.textContent = PIECES[pieceSymbol];
      }

      if (selectedSquare && selectedSquare.r === r && selectedSquare.c === c) {
        square.classList.add("selected");
      }

      square.addEventListener("click", () => handleSquareClick(r, c));
      boardElement.appendChild(square);
    }
  }
}

function handleSquareClick(r, c) {
  const piece = board[r][c];
  const isWhitePiece = piece && piece === piece.toUpperCase();
  const isBlackPiece = piece && piece === piece.toLowerCase();

  // Selecting a piece
  if (selectedSquare) {
    if (selectedSquare.r === r && selectedSquare.c === c) {
      selectedSquare = null; // Deselect
    } else if (isValidMove(selectedSquare.r, selectedSquare.c, r, c)) {
      // Move piece
      board[r][c] = board[selectedSquare.r][selectedSquare.c];
      board[selectedSquare.r][selectedSquare.c] = "";
      selectedSquare = null;
      turn = turn === "white" ? "black" : "white";
      statusElement.textContent = `${turn.charAt(0).toUpperCase() + turn.slice(1)}'s Turn`;
    } else if ((turn === "white" && isWhitePiece) || (turn === "black" && isBlackPiece)) {
      selectedSquare = { r, c }; // Switch selection to another owned piece
    }
  } else {
    if ((turn === "white" && isWhitePiece) || (turn === "black" && isBlackPiece)) {
      selectedSquare = { r, c };
    }
  }

  renderBoard();
}

function isValidMove(fromR, fromC, toR, toC) {
  const piece = board[fromR][fromC].toLowerCase();
  const target = board[toR][toC];

  // Prevent capturing own piece
  if (target) {
    const isTargetWhite = target === target.toUpperCase();
    if (turn === "white" && isTargetWhite) return false;
    if (turn === "black" && !isTargetWhite) return false;
  }

  const dr = Math.abs(toR - fromR);
  const dc = Math.abs(toC - fromC);

  switch (piece) {
    case "p": // Pawn
      const dir = turn === "white" ? -1 : 1;
      const startRow = turn === "white" ? 6 : 1;

      // Forward step
      if (fromC === toC && board[toR][toC] === "") {
        if (toR - fromR === dir) return true;
        if (fromR === startRow && toR - fromR === 2 * dir && board[fromR + dir][fromC] === "") return true;
      }
      // Diagonal capture
      if (dc === 1 && toR - fromR === dir && board[toR][toC] !== "") return true;
      return false;

    case "r": // Rook
      return (fromR === toR || fromC === toC) && isPathClear(fromR, fromC, toR, toC);

    case "n": // Knight
      return (dr === 2 && dc === 1) || (dr === 1 && dc === 2);

    case "b": // Bishop
      return dr === dc && isPathClear(fromR, fromC, toR, toC);

    case "q": // Queen
      return (fromR === toR || fromC === toC || dr === dc) && isPathClear(fromR, fromC, toR, toC);

    case "k": // King
      return dr <= 1 && dc <= 1;

    default:
      return false;
  }
}

function isPathClear(fromR, fromC, toR, toC) {
  const stepR = Math.sign(toR - fromR);
  const stepC = Math.sign(toC - fromC);

  let currR = fromR + stepR;
  let currC = fromC + stepC;

  while (currR !== toR || currC !== toC) {
    if (board[currR][currC] !== "") return false;
    currR += stepR;
    currC += stepC;
  }

  return true;
}

function resetGame() {
  initBoard();
}

// Start the game on load
initBoard();
