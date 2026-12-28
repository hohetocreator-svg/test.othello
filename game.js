const boardElement = document.getElementById('board');
const turnElement = document.getElementById('turn');
const scoreElement = document.getElementById('score');
const resetButton = document.getElementById('reset');
const startButton = document.getElementById('start-btn');
const modeRadios = document.getElementsByName('gameMode');

const EMPTY = 0, BLACK = 1, WHITE = 2;
let board = [];
let currentTurn = BLACK;
let isPvE = false;
let playerColor = BLACK;
let botColor = WHITE;

// 8方向の移動量（右方向の抜けを修正済み）
const directions = [
    [-1, -1], [-1, 0], [-1, 1],
    [0, -1],          [0, 1],
    [1, -1], [1, 0],   [1, 1]
];

function initGame() {
    for (const radio of modeRadios) {
        if (radio.checked) {
            isPvE = (radio.value === 'pve');
        }
    }

    if (isPvE) {
        playerColor = Math.random() < 0.5 ? BLACK : WHITE;
        botColor = playerColor === BLACK ? WHITE : BLACK;
        const colorName = playerColor === BLACK ? '黒' : '白';
        alert('あなたは' + colorName + 'です。ゲームを開始します！');
    }

    board = Array.from({ length: 8 }, () => Array(8).fill(EMPTY));
    board[3][3] = WHITE;
    board[3][4] = BLACK;
    board[4][3] = BLACK;
    board[4][4] = WHITE;
    currentTurn = BLACK;
    renderBoard();

    checkAndRunBot();
}

function renderBoard() {
    boardElement.innerHTML = '';
    let blackCount = 0, whiteCount = 0;

    for (let r = 0; r < 8; r++) {
        for (let c = 0; c < 8; c++) {
            const cell = document.createElement('div');
            cell.classList.add('cell');
            cell.addEventListener('click', () => handleCellClick(r, c));

            if (board[r][c] !== EMPTY) {
                const disc = document.createElement('div');
                disc.classList.add('disc', board[r][c] === BLACK ? 'black' : 'white');
                cell.appendChild(disc);
                if (board[r][c] === BLACK) blackCount++;
                else whiteCount++;
            }
            boardElement.appendChild(cell);
        }
    }
    scoreElement.textContent = '黒: ' + blackCount + ' | 白: ' + whiteCount;
    let turnStr = currentTurn === BLACK ? '黒' : '白';
    if (isPvE) {
        const isMyTurn = (currentTurn === playerColor);
        turnStr += isMyTurn ? ' (あなたの番)' : ' (ボット思考中...)';
    }
    turnElement.textContent = '現在の手番: ' + turnStr;
}

function getFlippableDiscs(row, col, color) {
    if (board[row][col] !== EMPTY) return [];
    const opponent = color === BLACK ? WHITE : BLACK;
    let flippable = [];

    for (const [dr, dc] of directions) {
        let r = row + dr, c = col + dc;
        let line = [];

        while (r >= 0 && r < 8 && c >= 0 && c < 8 && board[r][c] === opponent) {
            line.push([r, c]);
            r += dr;
            c += dc;
        }
        if (line.length > 0 && r >= 0 && r < 8 && c >= 0 && c < 8 && board[r][c] === color) {
            flippable = flippable.concat(line);
        }
    }
    return flippable;
}

function hasValidMove(color) {
    for (let r = 0; r < 8; r++) {
        for (let c = 0; c < 8; c++) {
            if (getFlippableDiscs(r, c, color).length > 0) return true;
        }
    }
    return false;
}

function handleCellClick(row, col) {
    if (isPvE && currentTurn === botColor) return;
    processMove(row, col);
}

function processMove(row, col) {
    const flippable = getFlippableDiscs(row, col, currentTurn);
    if (flippable.length === 0) return;

    board[row][col] = currentTurn;
    for (const [r, c] of flippable) {
        board[r][c] = currentTurn;
    }

    currentTurn = currentTurn === BLACK ? WHITE : BLACK;

    if (!hasValidMove(currentTurn)) {
        currentTurn = currentTurn === BLACK ? WHITE : BLACK;
        if (!hasValidMove(currentTurn)) {
            renderBoard();
            setTimeout(() => alert('ゲーム終了！'), 10);
            return;
        }
        setTimeout(() => alert('置ける場所がないためパスします'), 10);
    }
    renderBoard();

    checkAndRunBot();
}

function checkAndRunBot() {
    if (isPvE && currentTurn === botColor) {
        if (!hasValidMove(botColor) && !hasValidMove(playerColor)) {
            return;
        }
        setTimeout(runBotTurn, 600);
    }
}

function runBotTurn() {
    let validMoves = [];
    for (let r = 0; r < 8; r++) {
        for (let c = 0; c < 8; c++) {
            if (getFlippableDiscs(r, c, botColor).length > 0) {
                validMoves.push({ r, c });
            }
        }
    }

    if (validMoves.length === 0) {
        currentTurn = currentTurn === BLACK ? WHITE : BLACK;
        renderBoard();
        checkAndRunBot();
        return;
    }

    const corners = [
        { r: 0, c: 0 }, { r: 0, c: 7 },
        { r: 7, c: 0 }, { r: 7, c: 7 }
    ];
    let chosenMove = null;

    for (const corner of corners) {
        const found = validMoves.find(m => m.r === corner.r && m.c === corner.c);
        if (found) {
            chosenMove = found;
            break;
        }
    }

    if (!chosenMove) {
        const randomIndex = Math.floor(Math.random() * validMoves.length);
        chosenMove = validMoves[randomIndex];
    }

    processMove(chosenMove.r, chosenMove.c);
}

resetButton.addEventListener('click', initGame);
if (startButton) {
    startButton.addEventListener('click', initGame);
}
initGame();

