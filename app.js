import { ALL_PIECES, placeBlocks } from "./solver.js";

const EMPTY_PIECE = [[0]];

const state = {
  board: Array.from({ length: 8 }, () => Array(8).fill(0)),
  selectedPieces: [null, null, null],
  activeSlot: 0,
  dragPaint: null
};

const boardEl = document.getElementById("board");
const slotsEl = document.getElementById("piece-slots");
const dialogEl = document.getElementById("piece-dialog");
const galleryEl = document.getElementById("piece-gallery");
const hFilterEl = document.getElementById("height-filter");
const wFilterEl = document.getElementById("width-filter");
const resultMessageEl = document.getElementById("result-message");
const resultsEl = document.getElementById("results");
const dialogTitleEl = document.getElementById("piece-dialog-title");

init();

function init() {
  renderBoardInput();
  renderPieceSlots();
  renderPieceGallery();
  wireEvents();
}

function wireEvents() {
  document.getElementById("calculate-btn").addEventListener("click", onCalculate);
  document.getElementById("clear-board-btn").addEventListener("click", () => {
    state.board = Array.from({ length: 8 }, () => Array(8).fill(0));
    renderBoardInput();
  });
  document.getElementById("reset-btn").addEventListener("click", () => {
    state.board = Array.from({ length: 8 }, () => Array(8).fill(0));
    state.selectedPieces = [null, null, null];
    resultMessageEl.textContent = "Enter board and pieces to calculate.";
    resultsEl.innerHTML = "";
    renderBoardInput();
    renderPieceSlots();
  });

  hFilterEl.addEventListener("change", renderPieceGallery);
  wFilterEl.addEventListener("change", renderPieceGallery);

  window.addEventListener("pointerup", () => {
    state.dragPaint = null;
  });
}

function renderBoardInput() {
  boardEl.innerHTML = "";
  for (let r = 0; r < 8; r += 1) {
    for (let c = 0; c < 8; c += 1) {
      const cell = document.createElement("button");
      cell.className = "cell";
      if (state.board[r][c] === 1) cell.classList.add("filled");
      cell.dataset.r = String(r);
      cell.dataset.c = String(c);

      cell.addEventListener("pointerdown", (event) => {
        event.preventDefault();
        const row = Number(cell.dataset.r);
        const col = Number(cell.dataset.c);
        const next = state.board[row][col] === 1 ? 0 : 1;
        state.dragPaint = next;
        setBoardCell(row, col, next);
      });

      cell.addEventListener("pointerenter", (event) => {
        if (state.dragPaint === null) return;
        if (event.buttons !== 1) return;
        setBoardCell(Number(cell.dataset.r), Number(cell.dataset.c), state.dragPaint);
      });

      boardEl.appendChild(cell);
    }
  }

}

function setBoardCell(r, c, v) {
  state.board[r][c] = v;
  renderBoardInput();
}

function renderPieceSlots() {
  slotsEl.innerHTML = "";
  state.selectedPieces.forEach((piece, slotIndex) => {
    const slot = document.createElement("div");
    slot.className = "piece-slot";

    const label = document.createElement("div");
    label.className = "slot-label";
    label.textContent = `Piece ${slotIndex + 1}`;
    slot.appendChild(label);

    if (piece) slot.appendChild(createPiecePreview(piece.bitmap));
    else {
      const empty = document.createElement("p");
      empty.className = "result-message";
      empty.textContent = "No piece selected";
      slot.appendChild(empty);
    }

    const actions = document.createElement("div");
    actions.className = "slot-actions";

    const pickBtn = document.createElement("button");
    pickBtn.className = "btn";
    pickBtn.textContent = piece ? "Change Piece" : "Choose Piece";
    pickBtn.addEventListener("click", () => openPieceDialog(slotIndex));
    actions.appendChild(pickBtn);

    const clearBtn = document.createElement("button");
    clearBtn.className = "btn";
    clearBtn.textContent = "Clear";
    clearBtn.addEventListener("click", () => {
      state.selectedPieces[slotIndex] = null;
      renderPieceSlots();
    });
    actions.appendChild(clearBtn);

    slot.appendChild(actions);
    slotsEl.appendChild(slot);
  });
}

function openPieceDialog(slotIndex) {
  state.activeSlot = slotIndex;
  dialogTitleEl.textContent = `Select Piece ${slotIndex + 1}`;
  renderPieceGallery();
  dialogEl.showModal();
}

function renderPieceGallery() {
  galleryEl.innerHTML = "";
  const hFilter = hFilterEl.value;
  const wFilter = wFilterEl.value;

  const emptyMatchesHeight = hFilter === "all" || Number(hFilter) === 1;
  const emptyMatchesWidth = wFilter === "all" || Number(wFilter) === 1;
  if (emptyMatchesHeight && emptyMatchesWidth) {
    const emptyCard = document.createElement("button");
    emptyCard.type = "button";
    emptyCard.className = "piece-card";
    emptyCard.innerHTML = `<div class="piece-meta">Empty - 1x1</div>`;
    emptyCard.appendChild(createPiecePreview(EMPTY_PIECE));
    emptyCard.addEventListener("click", () => {
      state.selectedPieces[state.activeSlot] = { id: 0, bitmap: EMPTY_PIECE };
      renderPieceSlots();
      dialogEl.close();
    });
    galleryEl.appendChild(emptyCard);
  }

  ALL_PIECES.forEach((bitmap, index) => {
    if (index === 0 || bitmap.length === 0 || bitmap[0].length === 0) return;
    const h = bitmap.length;
    const w = bitmap[0].length;

    if (hFilter !== "all" && Number(hFilter) !== h) return;
    if (wFilter !== "all" && Number(wFilter) !== w) return;

    const card = document.createElement("button");
    card.type = "button";
    card.className = "piece-card";
    card.innerHTML = `<div class="piece-meta">#${index} - ${h}x${w}</div>`;
    card.appendChild(createPiecePreview(bitmap));
    card.addEventListener("click", () => {
      state.selectedPieces[state.activeSlot] = { id: index, bitmap };
      renderPieceSlots();
      dialogEl.close();
    });
    galleryEl.appendChild(card);
  });
}

function createPiecePreview(bitmap) {
  const wrap = document.createElement("div");
  wrap.className = "piece-preview";
  for (const row of bitmap) {
    const rowEl = document.createElement("div");
    rowEl.className = "preview-row";
    for (const cell of row) {
      const c = document.createElement("div");
      c.className = `preview-cell ${cell === 1 ? "on" : ""}`.trim();
      rowEl.appendChild(c);
    }
    wrap.appendChild(rowEl);
  }
  return wrap;
}

function onCalculate() {
  if (state.selectedPieces.some((piece) => piece === null)) {
    resultMessageEl.textContent = "Select all 3 pieces before calculating.";
    resultsEl.innerHTML = "";
    return;
  }

  const selectedBitmaps = state.selectedPieces.map((piece) => piece.bitmap);
  const moves = placeBlocks(state.board, selectedBitmaps);

  if (!moves || moves.length === 0) {
    resultMessageEl.textContent = "No solution found. Check board/piece inputs.";
    resultsEl.innerHTML = "";
    return;
  }

  resultMessageEl.textContent = `Found best sequence in ${moves.length} board states.`;
  renderResultSteps(moves);
}

function renderResultSteps(moves) {
  resultsEl.innerHTML = "";
  moves.forEach((boardObj, i) => {
    const step = document.createElement("div");
    step.className = "step-card";

    const title = document.createElement("div");
    title.className = "step-title";
    title.textContent = i === 0 ? "Start" : `Step ${i}`;
    step.appendChild(title);
    step.appendChild(createMiniBoard(boardObj.bitmapLayout));
    resultsEl.appendChild(step);

    if (i < moves.length - 1) {
      const arrow = document.createElement("div");
      arrow.className = "arrow";
      arrow.textContent = "→";
      resultsEl.appendChild(arrow);
    }
  });
}

function createMiniBoard(bitmap) {
  const board = document.createElement("div");
  board.className = "mini-board";
  for (let r = 0; r < 8; r += 1) {
    for (let c = 0; c < 8; c += 1) {
      const v = bitmap[r][c];
      const cell = document.createElement("div");
      const classes = ["mini-cell"];
      if (v === 1) classes.push("filled");
      if (v === 2) classes.push("p2");
      if (v === 3) classes.push("p3");
      if (v === 4) classes.push("p4");
      cell.className = classes.join(" ");
      board.appendChild(cell);
    }
  }
  return board;
}
