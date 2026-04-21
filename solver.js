export const ALL_PIECES = [
  [[]],
  [[1]],
  [[1, 1]],
  [[1, 1, 1]],
  [[1, 1, 1, 1]],
  [[1, 1, 1, 1, 1]],
  [[1], [1]],
  [[1], [1], [1]],
  [[1], [1], [1], [1]],
  [[1], [1], [1], [1], [1]],
  [[1, 1], [0, 1], [0, 1]],
  [[1, 1], [1, 0], [1, 0]],
  [[0, 1], [0, 1], [1, 1]],
  [[1, 0], [1, 0], [1, 1]],
  [[1, 0, 0], [1, 1, 1]],
  [[0, 0, 1], [1, 1, 1]],
  [[1, 1, 1], [1, 0, 0]],
  [[1, 1, 1], [0, 0, 1]],
  [[1, 1], [1, 1]],
  [[1, 1], [1, 1], [1, 1]],
  [[1, 1, 1], [1, 1, 1]],
  [[1, 1, 1], [1, 1, 1], [1, 1, 1]],
  [[1, 0], [1, 1]],
  [[0, 1], [1, 1]],
  [[1, 1], [1, 0]],
  [[1, 1], [0, 1]],
  [[1, 1, 1], [1, 0, 0], [1, 0, 0]],
  [[1, 1, 1], [0, 0, 1], [0, 0, 1]],
  [[1, 0, 0], [1, 0, 0], [1, 1, 1]],
  [[0, 0, 1], [0, 0, 1], [1, 1, 1]],
  [[1, 1, 0], [0, 1, 1]],
  [[0, 1, 1], [1, 1, 0]],
  [[1, 0], [1, 1], [0, 1]],
  [[0, 1], [1, 1], [1, 0]],
  [[0, 1, 0], [1, 1, 1]],
  [[1, 1, 1], [0, 1, 0]],
  [[1, 0], [1, 1], [1, 0]],
  [[0, 1], [1, 1], [0, 1]],
  [[1, 0, 0], [0, 1, 0], [0, 0, 1]],
  [[0, 0, 1], [0, 1, 0], [1, 0, 0]],
  [[1, 0], [0, 1]],
  [[0, 1], [1, 0]]
];

const ROWS = 8;
const COLUMNS = 8;

export class Piece {
  constructor(pieceBitmap) {
    this.pieceBitmap = deepCopy2D(pieceBitmap);
    this.height = this.pieceBitmap.length;
    this.length = this.pieceBitmap[0].length;
  }
}

export class Board {
  constructor(bitmapLayout = null) {
    if (!bitmapLayout) {
      this.bitmapLayout = Array.from({ length: ROWS }, () => Array(COLUMNS).fill(0));
      return;
    }
    this.bitmapLayout = deepCopy2D(bitmapLayout);
  }

  clone() {
    return new Board(this.bitmapLayout);
  }

  getElement(row, column) {
    return this.bitmapLayout[row][column];
  }

  changeItem(row, column, newElement) {
    this.bitmapLayout[row][column] = newElement;
  }

  clearRow(row) {
    this.bitmapLayout[row] = Array(COLUMNS).fill(0);
  }

  clearColumn(column) {
    for (let r = 0; r < ROWS; r += 1) {
      this.bitmapLayout[r][column] = 0;
    }
  }

  clearFilledStraights() {
    const rowsToClear = [];
    const columnsToClear = [];

    for (let r = 0; r < this.bitmapLayout.length; r += 1) {
      let isFull = true;
      for (const x of this.bitmapLayout[r]) {
        if (x === 0) isFull = false;
      }
      if (isFull) rowsToClear.push(r);
    }

    for (let c = 0; c < this.bitmapLayout.length; c += 1) {
      let isFull = true;
      for (const row of this.bitmapLayout) {
        if (row[c] === 0) isFull = false;
      }
      if (isFull) columnsToClear.push(c);
    }

    for (const r of rowsToClear) this.clearRow(r);
    for (const c of columnsToClear) this.clearColumn(c);

    return !(rowsToClear.length === 0 && columnsToClear.length === 0);
  }

  countCleared() {
    let count = 0;

    for (let r = 0; r < ROWS; r += 1) {
      let full = true;
      for (const c of this.bitmapLayout[r]) {
        if (c === 0) {
          full = false;
          break;
        }
      }
      if (full) count += 1;
    }

    for (let c = 0; c < COLUMNS; c += 1) {
      let full = true;
      for (let r = 0; r < ROWS; r += 1) {
        if (this.bitmapLayout[r][c] === 0) {
          full = false;
          break;
        }
      }
      if (full) count += 1;
    }

    return count;
  }
}

export function specifyPieceVariants(row, col, pieces = ALL_PIECES) {
  const specificList = [];
  for (const piece of pieces) {
    if (piece.length === row && piece[0].length === col) {
      specificList.push(new Piece(piece));
    }
  }
  return specificList;
}

export function placeBlocks(boardBitmap, selectedPieceBitmaps) {
  const board = new Board(boardBitmap);
  const pieces = selectedPieceBitmaps.map((bitmap) => new Piece(bitmap));

  const orders = [
    [0, 1, 2], [0, 2, 1],
    [1, 0, 2], [1, 2, 0],
    [2, 1, 0], [2, 0, 1]
  ];

  const originalBoard = board.clone();
  let bestMoves = null;
  let bestEvaluation = null;

  for (const order of orders) {
    const moves = [originalBoard.clone()];

    for (let first = 0; ; first += 1) {
      const afterFirst = originalBoard.clone();
      if (!placePieceOnBoard(afterFirst, pieces[order[0]], first, 2)) break;
      moves.push(afterFirst.clone());
      const firstCleared = afterFirst.clearFilledStraights();
      if (firstCleared) moves.push(afterFirst.clone());

      for (let second = 0; ; second += 1) {
        const afterSecond = afterFirst.clone();
        if (!placePieceOnBoard(afterSecond, pieces[order[1]], second, 3)) break;
        moves.push(afterSecond.clone());
        const secondCleared = afterSecond.clearFilledStraights();
        if (secondCleared) moves.push(afterSecond.clone());

        const afterThird = afterSecond.clone();
        if (placePieceOnBoard(afterThird, pieces[order[2]], 0, 4)) {
          moves.push(afterThird.clone());
          const thirdCleared = afterThird.clearFilledStraights();
          if (thirdCleared) moves.push(afterThird.clone());

          const evaluation = evaluateCandidateMoves(moves);
          if (!bestEvaluation || isBetterEvaluation(evaluation, bestEvaluation)) {
            bestEvaluation = evaluation;
            bestMoves = moves.map((m) => m.clone());
          }

          if (thirdCleared) moves.pop();
          moves.pop();
        }

        if (secondCleared) moves.pop();
        moves.pop();
      }

      if (firstCleared) moves.pop();
      moves.pop();
    }
  }

  return bestMoves;
}

function evaluateCandidateMoves(moves) {
  let totalClears = 0;
  let earlyClearWeight = 0;
  let weight = moves.length;

  for (const move of moves) {
    const clears = move.countCleared();
    totalClears += clears;
    earlyClearWeight += clears * weight;
    weight -= 1;
  }

  const finalBoard = moves[moves.length - 1];
  const futurePlacements = countAllFuturePlacements(finalBoard);
  const open2x2 = countOpenSquares(finalBoard, 2);
  const open3x3 = countOpenSquares(finalBoard, 3);
  const isolatedEmptyCells = countIsolatedEmptyCells(finalBoard);
  const boardRoughness = countBoardRoughness(finalBoard);

  return {
    totalClears,
    earlyClearWeight,
    futurePlacements,
    open2x2,
    open3x3,
    isolatedEmptyCells,
    boardRoughness
  };
}

function isBetterEvaluation(next, current) {
  if (next.totalClears !== current.totalClears) return next.totalClears > current.totalClears;
  if (next.earlyClearWeight !== current.earlyClearWeight) {
    return next.earlyClearWeight > current.earlyClearWeight;
  }
  if (next.futurePlacements !== current.futurePlacements) {
    return next.futurePlacements > current.futurePlacements;
  }
  if (next.open3x3 !== current.open3x3) return next.open3x3 > current.open3x3;
  if (next.open2x2 !== current.open2x2) return next.open2x2 > current.open2x2;
  if (next.isolatedEmptyCells !== current.isolatedEmptyCells) {
    return next.isolatedEmptyCells < current.isolatedEmptyCells;
  }
  return next.boardRoughness < current.boardRoughness;
}

function placePieceOnBoard(board, piece, iteration, num) {
  const height = piece.height;
  const length = piece.length;
  let spotNumber = 0;

  for (let r = 0; r < ROWS - height + 1; r += 1) {
    for (let c = 0; c < COLUMNS - length + 1; c += 1) {
      const pieceBitmap = piece.pieceBitmap;
      let placeConflictions = false;

      for (let pieceRow = 0; pieceRow < pieceBitmap.length; pieceRow += 1) {
        for (let pieceColumn = 0; pieceColumn < pieceBitmap[0].length; pieceColumn += 1) {
          if (
            board.getElement(r + pieceRow, c + pieceColumn) !== 0 &&
            pieceBitmap[pieceRow][pieceColumn] !== 0
          ) {
            placeConflictions = true;
            break;
          }
        }
      }

      if (!placeConflictions) {
        if (spotNumber >= iteration) {
          placePiece(board, piece, r, c, num);
          return true;
        }
        spotNumber += 1;
      }
    }
  }

  return false;
}

function placePiece(board, piece, anchorRow, anchorColumn, num) {
  const pieceBitmap = piece.pieceBitmap;
  for (let r = 0; r < piece.height; r += 1) {
    for (let c = 0; c < piece.length; c += 1) {
      if (pieceBitmap[r][c] === 1) {
        board.changeItem(r + anchorRow, c + anchorColumn, num);
      }
    }
  }
}

function countAllFuturePlacements(board) {
  let count = 0;

  for (let i = 1; i < ALL_PIECES.length; i += 1) {
    const bitmap = ALL_PIECES[i];
    const height = bitmap.length;
    const length = bitmap[0].length;

    for (let r = 0; r < ROWS - height + 1; r += 1) {
      for (let c = 0; c < COLUMNS - length + 1; c += 1) {
        if (canPlaceBitmap(board, bitmap, r, c)) count += 1;
      }
    }
  }

  return count;
}

function canPlaceBitmap(board, bitmap, anchorRow, anchorColumn) {
  for (let r = 0; r < bitmap.length; r += 1) {
    for (let c = 0; c < bitmap[0].length; c += 1) {
      if (bitmap[r][c] === 1 && board.getElement(anchorRow + r, anchorColumn + c) !== 0) {
        return false;
      }
    }
  }
  return true;
}

function countOpenSquares(board, size) {
  let count = 0;

  for (let r = 0; r <= ROWS - size; r += 1) {
    for (let c = 0; c <= COLUMNS - size; c += 1) {
      let isOpen = true;
      for (let rr = 0; rr < size; rr += 1) {
        for (let cc = 0; cc < size; cc += 1) {
          if (board.getElement(r + rr, c + cc) !== 0) {
            isOpen = false;
            break;
          }
        }
      }
      if (isOpen) count += 1;
    }
  }

  return count;
}

function countIsolatedEmptyCells(board) {
  let isolated = 0;
  const directions = [
    [1, 0], [-1, 0], [0, 1], [0, -1]
  ];

  for (let r = 0; r < ROWS; r += 1) {
    for (let c = 0; c < COLUMNS; c += 1) {
      if (board.getElement(r, c) !== 0) continue;
      let emptyNeighbors = 0;
      for (const [dr, dc] of directions) {
        const nr = r + dr;
        const nc = c + dc;
        if (nr < 0 || nr >= ROWS || nc < 0 || nc >= COLUMNS) continue;
        if (board.getElement(nr, nc) === 0) emptyNeighbors += 1;
      }
      if (emptyNeighbors <= 1) isolated += 1;
    }
  }

  return isolated;
}

function countBoardRoughness(board) {
  let roughness = 0;

  for (let r = 0; r < ROWS; r += 1) {
    for (let c = 0; c < COLUMNS; c += 1) {
      const curr = board.getElement(r, c) === 0 ? 0 : 1;
      if (c + 1 < COLUMNS) {
        const right = board.getElement(r, c + 1) === 0 ? 0 : 1;
        if (curr !== right) roughness += 1;
      }
      if (r + 1 < ROWS) {
        const down = board.getElement(r + 1, c) === 0 ? 0 : 1;
        if (curr !== down) roughness += 1;
      }
    }
  }

  return roughness;
}

function deepCopy2D(matrix) {
  return matrix.map((row) => [...row]);
}
