// منطق بازی در مراحل بعدی این فایل پیاده‌سازی می‌شود.
const boardElement = document.querySelector("#chessboard");
const undo = document.querySelector(".undo-button");
const newGame = document.querySelector(".new-game");
const restart = document.querySelector(".restart");
const playerOne = document.querySelector(".player-1");
const playerTwo = document.querySelector(".player-2");
const turn = document.querySelector(".turn");
const modal = document.getElementById("promotionOverlay");
const promotion = document.querySelector(".promotion-options");
const promotionImage = document.querySelectorAll(".promotion-image");
const lightCaptured = document.querySelector(".light-captured");
const darkCaptured = document.querySelector(".dark-captured");
const newGame2 = document.querySelector(".primary");
const timerWhite = document.querySelector(".timer-player-white");
const timerBlack = document.querySelector(".timer-player-black");



let selectedSquare = null;
let moveHistory = [];
let currentPlayer = "white";
let gameOver = false;
let winner;
let isPromoting = false;
let selectedPiece;
let pawnToPromote;
let whiteCapturedPieces = [];
let blackCapturedPieces = [];
let blackTime = 600;
let whiteTime = 600;
let timerId = null;





undo.addEventListener("click", undoMove)
newGame.addEventListener("click", resetGame)
restart.addEventListener("click", resetGame)
newGame2.addEventListener("click", resetGame)

// ساخت صفحه شطرنج شامل ۶۴ خانه
function createBoard() {
    let board = [];

    for(let i = 0; i < 8; i++){
        board.push([]);
        for(let n = 0; n < 8; n++){
            board[i].push({row: i+1, col: n+1, piece: null, color: ((i+1) + (n+1)) % 2? "white": "black"})
        }
    }
    return board; 
};


// قرار دادن مهره‌ها در موقعیت اولیه
function initializePieces(board) {
    const pieces = [];
    let piece ;
    // ساخت سرباز های سفید
    for(let i = 1; i <= 8; i++){
        piece = {
            type: 'pawn',
            color: "white",
            row: 2,
            col: i,
            hasMoved: false,
        };
        piece.image = getPieceImage(piece.color,piece.type);
        pieces.push(piece);
        board[1][i - 1].piece = piece;
    }
    // ساخت سرباز های سیاه
    for(let i = 1; i <= 8; i++){
        piece = {
            type: 'pawn',
            color: "black",
            row: 7,
            col: i,
            hasMoved: false,
            
        }
        piece.image = getPieceImage(piece.color,piece.type);
        pieces.push(piece);
        board[6][i-1].piece = piece
    }
    // ساخت قلعه های سفید
    for(let i = 1; i <= 8; i = i+7){
        piece = {
            type: 'rook',
            color: "white",
            row: 1,
            col: i,
            hasMoved: false,
            
        }
        piece.image = getPieceImage(piece.color,piece.type);
        pieces.push(piece);
        board[0][i - 1].piece = piece;
    }
    // ساخت قلعه های سیاه
    for(let i = 1; i <= 8; i=i+7){
        piece = {
            type: 'rook',
            color: "black",
            row: 8,
            col: i,
            hasMoved: false,
            
        }
        piece.image = getPieceImage(piece.color,piece.type);
        pieces.push(piece);
        board[7][i-1].piece = piece;
    }
    // ساخت اسب های سفید
    for(let i = 2; i <= 7; i = i+5){
        piece = {
            type: 'knight',
            color: "white",
            row: 1,
            col: i,
            hasMoved: false,
            
        }
        piece.image = getPieceImage(piece.color,piece.type);
        pieces.push(piece);
        board[0][i - 1].piece = piece
    }
    // ساخت اسب های سیاه
    for(let i = 2; i <= 7; i = i+5){
        piece = {
            type: 'knight',
            color: "black",
            row: 8,
            col: i,
            hasMoved: false,
            
        }
        piece.image = getPieceImage(piece.color,piece.type);
        pieces.push(piece);
        board[7][i-1].piece = piece;
    }
    // ساخت فیل های سفید
    for(let i = 3; i <= 6; i = i+3){
        piece = {
            type: 'bishop',
            color: "white",
            row: 1,
            col: i,
            hasMoved: false,
            
        }
        piece.image = getPieceImage(piece.color,piece.type);
        pieces.push(piece);
        board[0][i-1].piece = piece;
    }
    // ساخت فیل های سیاه
    for(let i = 3; i <= 6; i=i+3){
        piece = {
            type: 'bishop',
            color: "black",
            row: 8,
            col: i,
            hasMoved: false,
            
        }
        piece.image = getPieceImage(piece.color,piece.type);
        pieces.push(piece);
        board[7][i-1].piece = piece;
    }
    // ساخت وزیر سفید
    piece = {
            type: 'queen',
            color: "white",
            row: 1,
            col: 4,
            hasMoved: false,
            
    }
    piece.image = getPieceImage(piece.color,piece.type);
    pieces.push(piece);
    board[0][3].piece = piece;
    // ساخت وزیر سیاه
    piece = {
            type: 'queen',
            color: "black",
            row: 8,
            col: 4,
            hasMoved: false,
           
    }
    piece.image = getPieceImage(piece.color,piece.type);
    pieces.push(piece);
    board[7][3].piece = piece;
    // ساخت شاه سفید
    piece = {
            type: 'king',
            color: "white",
            row: 1,
            col: 5,
            hasMoved: false,
            
    }
    piece.image = getPieceImage(piece.color,piece.type);
    pieces.push(piece);
    board[0][4].piece = piece;
    // ساخت شاه سیاه
    piece = {
            type: 'king',
            color: "black",
            row: 8,
            col: 5,
            hasMoved: false,
            
    }
    piece.image = getPieceImage(piece.color,piece.type);
    pieces.push(piece);
    board[7][4].piece = piece;
    return pieces;
}


let board = createBoard();
let gamePieces = initializePieces(board);



// نمایش وضعیت فعلی صفحه شطرنج در رابط کاربری
function renderBoard() {
    boardElement.textContent = "";
    for(let i = 0; i <= 7; i++){
        for(let n = 0; n <= 7; n++){
            const squareElement = document.createElement("div");
            squareElement.classList.add("square");
            if(board[i][n].color === "white"){
                squareElement.classList.add("light");
            } else if(board[i][n].color === "black"){
                squareElement.classList.add("dark");
            }
            boardElement.append(squareElement);

            if(board[i][n].piece !== null){
                const img = document.createElement("img");
                img.src = board[i][n].piece.image;
                squareElement.append(img)
            }
            squareElement.dataset.row = board[i][n].row;
            squareElement.dataset.col = board[i][n].col;
            squareElement.addEventListener("click",(e)=>{
                const clickedRow = Number(squareElement.dataset.row);
                const clickedCol = Number(squareElement.dataset.col);  
                
                
                if(gameOver) return;
                
                if(selectedSquare === null){
                    if(board[clickedRow -1][clickedCol-1].piece !== null && board[clickedRow -1][clickedCol -1].piece.color === currentPlayer){
                        squareElement.classList.add("selected");
                        selectedSquare = [clickedRow,clickedCol];
                        const validMoves = getValidMoves({row: selectedSquare[0], col:selectedSquare[1]});
                        const validMoveEl = document.querySelectorAll(".valid-move");
                            validMoveEl.forEach((item)=>{
                                item.classList.remove("valid-move");
                        })
                        validMoves.forEach(move=>{
                            const squareElement = document.querySelector(`[data-row="${move.row}"][data-col="${move.col}"]`);
                            squareElement.classList.add("valid-move");
                            
                            
                        })
                    }

                    
                }else{
                    const validMoveEl = document.querySelectorAll(".valid-move");
                    
                    if (clickedRow === selectedSquare[0] && clickedCol === selectedSquare[1]) {
                        document.querySelector(`[data-row="${selectedSquare[0]}"][data-col="${selectedSquare[1]}"]`).classList.remove("selected");
                        

                        validMoveEl.forEach((item) => {
                        item.classList.remove("valid-move");
                    });

                selectedSquare = null;
                } else {
                        if(board[clickedRow -1][clickedCol -1].piece !== null && board[clickedRow -1][clickedCol -1].piece.color === currentPlayer){
                        document.querySelector(`[data-row="${selectedSquare[0]}"][data-col="${selectedSquare[1]}"]`).classList.remove("selected")
                        validMoveEl.forEach((item)=>{
                            item.classList.remove("valid-move");
                        })
                        squareElement.classList.add("selected");
                        selectedSquare = [clickedRow,clickedCol];
                        const validMoves = getValidMoves({row: selectedSquare[0], col:selectedSquare[1]});
                        validMoves.forEach((move)=>{
                            const squareElement = document.querySelector(`[data-row="${move.row}"][data-col="${move.col}"]`);
                            squareElement.classList.add("valid-move");
                            
                        })
                    }else{

                        movePiece(
                            { row: selectedSquare[0], col: selectedSquare[1] },
                            { row: clickedRow, col: clickedCol }
                        );
                        
                        selectedSquare = null;
                    }
                }

                    

                }
                

            });
        }
    }
    
}
renderBoard()
// تبدیل مختصات خانه به اندیس آرایه
function getSquareIndex(row, col) {}

// دریافت اطلاعات یک خانه از صفحه شطرنج
function getPieceAt(row, col) {}

// انتخاب مهره توسط بازیکن
function selectPiece(row, col) {}

// بررسی اینکه مهره متعلق به بازیکن فعلی است
function isCurrentPlayer(piece) {}

// پاک کردن مهره انتخاب‌شده
function clearSelection() {}

// مدیریت کلیک روی خانه‌های صفحه شطرنج
function handleSquareClick(row, col) {}

// محاسبه حرکت‌های احتمالی سرباز
function getPawnMoves(piece) {}

// محاسبه حرکت‌های احتمالی اسب
function getKnightMoves(piece) {}

// محاسبه حرکت‌های احتمالی فیل
function getBishopMoves(piece) {}

// محاسبه حرکت‌های احتمالی قلعه
function getRookMoves(piece) {}

// محاسبه حرکت‌های احتمالی وزیر
function getQueenMoves(piece) {}

// محاسبه حرکت‌های احتمالی شاه
function getKingMoves(piece) {}

// تشخیص نوع مهره و فراخوانی تابع حرکت مربوط به آن
function getPossibleMoves(piece) {}

// بررسی معتبر بودن یک حرکت
function isValidMove(from, to) {
    const movingPiece = board[from.row-1][from.col-1].piece;
    const rowDiff = Math.abs(to.row - from.row);
    const colDiff = Math.abs(to.col - from.col);
    if(movingPiece === null) return false;
    const direction = movingPiece.color === "white"? 1: -1;
    const rowChange = to.row - from.row;
    const middleRow = from.row + direction;
    const startRow = movingPiece.color === "white"? 2: 7;
    if(board[to.row-1][to.col-1].piece !== null && board[to.row-1][to.col-1].piece.color === movingPiece.color)return false;
    switch(movingPiece.type){
        case "pawn":
            if(colDiff === 0 && rowChange === direction && board[to.row - 1][to.col - 1].piece === null) return true;
            if(board[middleRow-1][from.col-1].piece === null && movingPiece.hasMoved === false && rowChange === (direction *2)&& colDiff === 0 && board[to.row - 1][to.col - 1].piece === null && from.row === startRow) return true;
            if(colDiff === 1 && board[to.row - 1][to.col - 1].piece && rowChange === direction && movingPiece.color !== board[to.row - 1][to.col - 1].piece.color) return true;
        break;

        case "rook":
            if(isValidRookMove(from,to))return true;
        break;

        case "knight":
            if(((rowDiff === 1 && colDiff === 2) || (colDiff === 1 && rowDiff === 2)) && (board[to.row-1][to.col-1].piece === null || board[to.row-1][to.col-1].piece.color !== movingPiece.color)) return true;
            
        break;

        case "bishop":
            if(isValidBishopMove(from,to))return true;
        break;
        
        case "queen":
            if(isValidRookMove(from,to) || isValidBishopMove(from,to))return true;
        break;

        case "king":
            if (
                (rowDiff <= 1 && colDiff <= 1 && (rowDiff !== 0 || colDiff !== 0))
                    ||
                (rowDiff === 0 && colDiff === 2)
                ) return true;
            
        break;
    }

}
// حرکت قلغه
function isValidRookMove(from, to){
    const movingPiece = board[from.row-1][from.col-1].piece;
    const rowDiff = Math.abs(to.row - from.row);
    const colDiff = Math.abs(to.col - from.col);
    if(colDiff === 0 && rowDiff === 0)return false;
    if(colDiff > 0 && rowDiff > 0)return false;
    if(colDiff === 0){
                const rowDirection = Math.sign(to.row - from.row);
                
                for(let i = from.row + rowDirection; i !== to.row; i = i + rowDirection){
                    if(board[i-1][from.col -1].piece !== null) return false;
                }
            }
            if(rowDiff === 0){
                const colDirection = Math.sign(to.col - from.col);
                for(let i = from.col + colDirection; i !== to.col; i = i+colDirection){
                    if(board[from.row-1][i-1].piece !== null) return false;
                }
                
            }
    if(board[to.row-1][to.col-1].piece === null || board[to.row-1][to.col-1].piece.color !== movingPiece.color) return true;
    if(board[to.row-1][to.col-1].piece.color === movingPiece.color)return false;
}

// حرکت فیل
function isValidBishopMove(from, to){
    const rowDirection = Math.sign(to.row - from.row);
    const colDirection = Math.sign(to.col - from.col);
    const movingPiece = board[from.row-1][from.col-1].piece;
    const rowDiff = Math.abs(to.row - from.row);
    const colDiff = Math.abs(to.col - from.col);
        if(movingPiece === null) return false;
            if(colDiff !== rowDiff) return false;
            if(rowDiff === 0 && colDiff === 0) return false;
            for(let i = from.row + rowDirection, j = from.col + colDirection; i !== to.row && j !== to.col; i = i+rowDirection, j= j+colDirection){
                if(board[i-1][j-1].piece !== null) return false;
            }
        if(board[to.row-1][to.col-1].piece === null || board[to.row-1][to.col-1].piece.color !== movingPiece.color) return true;
        if(board[to.row-1][to.col-1].piece.color === movingPiece.color)return false;
}



// بررسی مسیر حرکت مهره‌های خطی
function isPathClear(from, to) {}


// نمایش خانه‌های مجاز برای حرکت
function showLegalMoves(moves) {}

// جابه‌جایی مهره از خانه مبدأ به مقصد

function movePiece(from, to) {
    const capturedPiece = board[to.row - 1][to.col - 1].piece;
    const movingPiece = board[from.row - 1][from.col - 1].piece;

    if (gameOver) return;
    if (movingPiece === null) return null;
    if (movingPiece.color !== currentPlayer) return;

    if (!isValidMove(from, to)) return null;

    // Castling
    if (
        movingPiece.type === "king" &&
        Math.abs(to.col - from.col) === 2
    ) {
        let rook = null;

        for (let i = 0; i < 8; i++) {
            const piece = board[movingPiece.row - 1][i].piece;

            if (
                piece !== null &&
                piece.type === "rook" &&
                piece.color === movingPiece.color &&
                (
                    to.col > from.col
                        ? piece.col > movingPiece.col
                        : piece.col < movingPiece.col
                )
            ) {
                rook = piece;
                break;
            }
        
        }
        
        
        if (rook !== null) {

            let direction = rook.col > movingPiece.col ? -1: 1;
            const kingTarget = {row: movingPiece.row, col: movingPiece.col - (direction *2)};
            const rookTarget = {row: rook.row, col: movingPiece.col - direction}
            const targets = {
                kingTarget,
                rookTarget
            }
            if (canCastle(movingPiece, rook)) {
                const rookMove = {
                    piece: rook,
                    from: {
                        row: targets.kingTarget.row,
                        col: rook.col
                    },
                    to: targets.rookTarget,
                    hasMoved: rook.hasMoved
                };
                const moveData = {
                    movingPiece: movingPiece,
                    from: {row: movingPiece.row, col: movingPiece.col},
                    to: targets.kingTarget,
                    capturedPiece: null,
                    hasMoved: movingPiece.hasMoved,
                    rookMove: rookMove
                }
                performCastling(movingPiece, rook, targets);
                moveHistory.push(moveData);
                console.log(moveHistory[moveHistory.length - 1]);

                switchPlayer();
                startTimer()
                checkGameStatus();
                renderBoard();
            }
        }

        return;
    }

    // Normal move
    if (
        capturedPiece !== null &&
        movingPiece.color === capturedPiece.color
    ) return null;

    const previousState = makeTemporaryMove(from, to);
    const kingInCheck = isKingInCheck(movingPiece.color);

    undoTemporaryMove(previousState);

    if (kingInCheck) return null;

    const moveData = {
        movingPiece: movingPiece,
        from: from,
        to: to,
        capturedPiece: capturedPiece,
        hasMoved: movingPiece.hasMoved,
    };

    if (
        board[to.row - 1][to.col - 1] !==
        board[from.row - 1][from.col - 1]
    ) {
        board[from.row - 1][from.col - 1].piece = null;
        board[to.row - 1][to.col - 1].piece = movingPiece;

        movingPiece.row = to.row;
        movingPiece.col = to.col;
        movingPiece.hasMoved = true;
    } else {
        return null;
    }

    if (capturedPiece !== null) {
        gamePieces = gamePieces.filter(item => item !== capturedPiece);
    }

    moveHistory.push(moveData);

    if (capturedPiece !== null && capturedPiece.color === "white") {
        blackCapturedPieces.push(capturedPiece);
    } else if (
        capturedPiece !== null &&
        capturedPiece.color === "black"
    ) {
        whiteCapturedPieces.push(capturedPiece);
    }

    if (capturedPiece) renderCapturedPiece(capturedPiece);

    promotePawn(movingPiece, to);

    if (isPromoting) return;

    switchPlayer();
    startTimer()
    checkGameStatus();
    renderBoard();

    return capturedPiece;
}

// گرفتن مهره حریف
function capturePiece(position) {}

// به‌روزرسانی موقعیت مهره‌ها بعد از حرکت
function updatePiecePosition(piece, position) {}

// تغییر نوبت بازیکنان
function switchTurn() {}

// به‌روزرسانی وضعیت کلی بازی
function updateGameState() {}

// پیدا کردن موقعیت شاه یک بازیکن
function findKing(color) {}

// بررسی اینکه یک خانه توسط مهره‌های حریف تهدید می‌شود

function isSquareAttacked(position, color) {
    const targetRow = position.row - 1;
    const targetCol = position.col - 1;

    for (let i = 0; i < 8; i++) {
        for (let x = 0; x < 8; x++) {
            const piece = board[i][x].piece;

            if (piece === null || piece.color !== color) continue;

            const rowDiff = Math.abs(targetRow - i);
            const colDiff = Math.abs(targetCol - x);

            const rowStep = targetRow > i ? 1 : targetRow < i ? -1 : 0;
            const colStep = targetCol > x ? 1 : targetCol < x ? -1 : 0;

            let currentRow = i;
            let currentCol = x;
            let pathBlocked = false;

            if (piece.type === "king") {
                if (rowDiff <= 1 && colDiff <= 1 &&
                    (rowDiff !== 0 || colDiff !== 0)) {
                    return true;
                }
            } else if (piece.type === "knight") {
                if (
                    (rowDiff === 2 && colDiff === 1) ||
                    (rowDiff === 1 && colDiff === 2)
                ) {
                    return true;
                }
            } else if (
                piece.type === "pawn" &&
                colDiff === 1 &&
                (
                    (piece.color === "white" && targetRow - i === -1) ||
                    (piece.color === "black" && targetRow - i === 1)
                )
            ) {
                return true;
            } else if (
                piece.type === "queen" ||
                piece.type === "rook" ||
                piece.type === "bishop"
            ) {
                const straight =
                    (rowDiff === 0 && colDiff > 0) ||
                    (colDiff === 0 && rowDiff > 0);

                const diagonal =
                    rowDiff === colDiff && rowDiff !== 0;

                const correctDirection =
                    (piece.type === "rook" && straight) ||
                    (piece.type === "bishop" && diagonal) ||
                    (piece.type === "queen" && (straight || diagonal));

                if (correctDirection) {
                    while (
                        currentRow !== targetRow ||
                        currentCol !== targetCol
                    ) {
                        currentRow += rowStep;
                        currentCol += colStep;

                        if (
                            currentRow === targetRow &&
                            currentCol === targetCol
                        ) {
                            break;
                        }

                        if (board[currentRow][currentCol].piece !== null) {
                            pathBlocked = true;
                            break;
                        }
                    }

                    if (!pathBlocked) return true;
                }
            }
        }
    }

    return false;
}


// بررسی کیش بودن شاه
function isKingInCheck(color) {
    const opponentColor = color === "white" ? "black": "white";
    let kingPosition = null;
    for(let i = 0; i < 8; i++){
        for(let x = 0; x < 8; x++){
            if(board[i][x].piece !== null && board[i][x].piece.type === "king" && board[i][x].piece.color === color){
                kingPosition = {row: board[i][x].piece.row, col: board[i][x].piece.col}
                return isSquareAttacked(kingPosition, opponentColor);
            }
        }
    }
    return null;
}

// بررسی اینکه بازیکن حرکت قانونی دیگری دارد یا خیر
function hasLegalMoves(color) {}

// بررسی کیش‌ومات
function isCheckmate(color) {
    if(isKingInCheck(color) === false ) return false;
    const legalMoves = getLegalMoves(color);
    if(legalMoves.length === 0) return true;
    return false;
}

// بررسی پات
function isStalemate(color) {}

// اجرای قلعه رفتن
function castle(from, to) {}

// تشخیص اینکه ایا حرکت قلعه است یا نه
function isCastlingMove(from, to, movingPiece){
    if(movingPiece.type === "king" && Math.abs(to.col - from.col) === 2) return true;

    return false;
}

// بررسی تمامی شرایط قلعه رفتن
function canCastle(king, rook){
    const opponentColor = king.color === "white" ? "black": "white";
    let direction = rook.col > king.col ? 1: -1;

    const passPosition = {
        row: king.row,
        col: king.col + direction
    };

    const targetPosition = {
        row: king.row,
        col: king.col + (direction * 2)
    };
    if(rook.type !== "rook" || rook.color !== king.color) return false;
    if(rook.row !== king.row) return false;
    if(king.col === rook.col) return false;
    if(king.hasMoved !== false || rook.hasMoved !== false) return false;
    
        for(let i = king.col + direction; i !== rook.col; i= i + direction){
            if(board[king.row-1][i-1].piece !== null) return false;
        }

    if(isKingInCheck(king.color)) return false;
    if(isSquareAttacked(passPosition,opponentColor) || isSquareAttacked(targetPosition, opponentColor)) return false;
    return true;
}

//  جابجایی و اجرای حرکت قلعه
function performCastling(king, rook, targets) {
    board[king.row-1][king.col-1].piece = null;
    board[rook.row-1][rook.col-1].piece = null;
    board[targets.kingTarget.row -1][targets.kingTarget.col -1].piece = king;
    board[targets.rookTarget.row -1][targets.rookTarget.col -1].piece = rook;
    king.row = targets.kingTarget.row;
    king.col = targets.kingTarget.col;
    rook.row = targets.rookTarget.row;
    rook.col = targets.rookTarget.col;
    king.hasMoved = true;
    rook.hasMoved = true;
}

// اجرای حرکت آن‌پاسان
function enPassant(from, to) {}


// بررسی امکان اجرای حرکت ویژه
function validateSpecialMove(from, to) {}

// پایان دادن به بازی
function endGame(result) {}

// نمایش نتیجه بازی
function displayGameResult(result) {}

// شروع مجدد بازی
function resetGame() {
    board = createBoard();
    gamePieces = initializePieces(board);
    moveHistory.length = 0;
    currentPlayer = "white"
    playerOne.classList.add("active-player")
    playerTwo.classList.remove("active-player");
    gameOver = false;
    whiteCapturedPieces = [];
    blackCapturedPieces= [];
    lightCaptured.innerHTML = "";
    darkCaptured.innerHTML = "";
    if(timerId !== null){
        clearInterval(timerId)
        timerId = null
    }
    blackTime = 600;
    whiteTime = 600;
    timerBlack.textContent = "10:00";
    timerWhite.textContent = "10:00";
    renderBoard();
}

// برگرداندن اخرین حرکت انجام شده توسط بازیکن
function undoMove(){
    const lastMove = moveHistory.pop();
    if(lastMove === undefined) return;
    board[lastMove.to.row -1][lastMove.to.col -1].piece = null;
    board[lastMove.from.row -1][lastMove.from.col -1].piece = lastMove.movingPiece;
    lastMove.movingPiece.row = lastMove.from.row;
    lastMove.movingPiece.col = lastMove.from.col;
    board[lastMove.to.row -1][lastMove.to.col -1].piece = lastMove.capturedPiece;
    if(lastMove.capturedPiece !== null){
        gamePieces.push(lastMove.capturedPiece);
    }
    lastMove.movingPiece.hasMoved = lastMove.hasMoved;
    if(lastMove.rookMove){
        board[lastMove.rookMove.to.row-1][lastMove.rookMove.to.col-1].piece = null;
        board[lastMove.rookMove.from.row-1][lastMove.rookMove.from.col-1].piece = lastMove.rookMove.piece;
        lastMove.rookMove.piece.row = lastMove.rookMove.from.row;
        lastMove.rookMove.piece.col = lastMove.rookMove.from.col;
        lastMove.rookMove.piece.hasMoved = lastMove.rookMove.hasMoved
    }


    currentPlayer = lastMove.movingPiece.color;
    if(currentPlayer === "white"){
        playerOne.classList.add("active-player");
        playerTwo.classList.remove("active-player");
    }else{
        playerTwo.classList.add("active-player");
        playerOne.classList.remove("active-player");
    }
    renderBoard()
}

// ازمایش حرکت مهره برای بررسی اینکه اون حرکت باعث کیش شدن شاه میشود یا خیر
function makeTemporaryMove(from, to){
    const previousState = {
        movingPiece: board[from.row -1][from.col -1].piece,
        capturedPiece: board[to.row -1][to.col -1].piece,
        from: [from.row, from.col],
        to: [to.row, to.col],
        hasMoved: board[from.row -1][from.col -1].piece.hasMoved
    }

    board[from.row -1][from.col -1].piece = null;
    board[to.row -1][to.col -1].piece = previousState.movingPiece;
    previousState.movingPiece.row = to.row;
    previousState.movingPiece.col = to.col;
    previousState.movingPiece.hasMoved = true

    return previousState;
}
// باز گرداندن مهره به جای قبلی
function undoTemporaryMove (previousState){
    board[previousState.movingPiece.row -1][previousState.movingPiece.col -1].piece = null;
    previousState.movingPiece.row = previousState.from[0];
    previousState.movingPiece.col = previousState.from[1];
    board[previousState.from[0] -1][previousState.from[1] -1].piece = previousState.movingPiece
    board[previousState.to[0] -1][previousState.to[1] -1].piece = previousState.capturedPiece
    previousState.movingPiece.hasMoved = previousState.hasMoved
}

// پیدا کردن خانه هایی که مهره میتونه به اونا حرکت کنه
function getValidMoves(from){
    let validMoves = [];

    for(let i = 0; i < 8; i++){
        for(let x = 0; x < 8; x++){
            const to = {row: i+1, col: x+1};
            
           if(isValidMove(from, to)){
                validMoves.push(to)
           }

        }
    }
    return validMoves;
}


// جمع اوری حرکت های احتمالی تمام مهره های یک رنگ
function getAllValidMoves(color){
    const allMoves = [];
    gamePieces.forEach((item)=>{
        if(item.color === color){
            const moves = getValidMoves({row: item.row, col: item.col});
            moves.forEach((move)=>{
                const moveData = {
                    from: {row: item.row, col: item.col},
                    to: {row: move.row, col: move.col}
                }
                allMoves.push(moveData)
            });
        }
    })
    return allMoves;
}

// حرکت های قانونی که باعث کیش شدن نمیشوند
function getLegalMoves(color){
   const moves = getAllValidMoves(color); 
   const legalMoves = [];
   moves.forEach((move)=>{
    const previousState = makeTemporaryMove(move.from, move.to);
    const kingInCheck = isKingInCheck(color);
    undoTemporaryMove(previousState);
    if(kingInCheck === false){
        legalMoves.push(move)
    }
   })
   return legalMoves;
}

// تابع بررسی رسیدن مهره سرباز به ته خط
function isPawnAtEnd(piece){
    if(piece.type !== "pawn") return false;

    if(piece.color === "white" && piece.row === 8) return true;

    if(piece.color === "black" && piece.row === 1) return true;

    return false;
}

// تابع ارتقای سرباز 
function promotePawn(piece, square){
    if(isPawnAtEnd(piece) === false){
        return;
    }else if(isPawnAtEnd(piece) === true){
        isPromoting = true;
        pawnToPromote = piece
        modal.style.display = "flex";
        for(let i = 0; i < 4; i++){
            promotionImage[i].src = getPieceImage(piece.color, promotionImage[i].parentElement.dataset.piece)
        }
    }
};


promotion.addEventListener("click", (e)=>{
    const button = e.target.closest(".promotion-option");
    if(!button) return;
    selectedPiece  = button.dataset.piece;
    isPromoting = false;
    modal.style.display = "none";
    pawnToPromote.type = selectedPiece;
    pawnToPromote.image = getPieceImage(pawnToPromote.color,pawnToPromote.type);
    renderBoard();
    switchPlayer();
    checkGameStatus()
});


// دریافت رنگ و نوع مهره و برگرداندن مسیر تصویر آن
function getPieceImage(color, type){
    return `./image/${color}/${type}.jfif`;
}

function switchPlayer(){
    if(currentPlayer === "white"){
        currentPlayer = "black";
        playerTwo.classList.add("active-player")
        playerOne.classList.remove("active-player")
    }else{
        currentPlayer = "white";
        playerOne.classList.add("active-player")
        playerTwo.classList.remove("active-player")
    }
}

function checkGameStatus(){
    const checkmate = isCheckmate(currentPlayer);
    if(checkmate){
        gameOver = true;
        winner = currentPlayer === "white" ? "black": "white";
        turn.textContent = `${winner} Wins! 🏆`;
    }
}

function announceWinner(winner) {
    gameOver = true;
    turn.textContent = `${winner} Wins! 🏆`;
}

// اضافه کردن مهره های های گرفته شده
function renderCapturedPiece(capturedPiece){
    const capturedImage = document.createElement("img");
    capturedImage.src = getPieceImage(capturedPiece.color, capturedPiece.type);
    capturedImage.classList.add("captured-piece");

    if(capturedPiece.color === "white"){
        darkCaptured.appendChild(capturedImage);
    }else if(capturedPiece.color === "black"){
        lightCaptured.appendChild(capturedImage)
    }
}

// تابع تایمر
function startTimer(){
    if(timerId === null){
        timerId = setInterval(()=>{
            if(currentPlayer === "white"){
                whiteTime--

                if(whiteTime <= 0){
                    gameOver = true;
                    clearInterval(timerId);
                    winner = "black";
                    timerId = null;
                    announceWinner(winner)
                }
            }else if(currentPlayer === "black"){
                blackTime--
                if(blackTime <= 0){
                    gameOver = true;
                    clearInterval(timerId);
                    winner = "white";
                    timerId = null;
                    announceWinner(winner)
                }
            }
            timerWhite.textContent = formatTime(whiteTime);
            timerBlack.textContent = formatTime(blackTime);
        },1000)
    }
}


// ساخت فرمت mm : ss
function formatTime(seconds) {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;

    return `${String(minutes).padStart(2, "0")}:${String(remainingSeconds).padStart(2, "0")}`;
}


