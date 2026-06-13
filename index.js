import words from "./possible-words.js";
import guesses from "./possible-guesses.js";

let word = "";
let guess = ["", "", "", "", ""];
let rows = [];
let squares = [];
let activeSquareIndex = 0;
let activeRowIndex = 0;
let keyboardLetters = {};
let gameOver = false;

let gameContainer = document.getElementById("game-container");
let gameOverContainer = document.getElementById("game-over-container");
let gameWonContainer = document.getElementById("game-won-container");
let keyboardContainer = document.getElementById("keyboard-container");
let notificationContainer = document.getElementsByClassName(
    "notification-container",
)[0];
let notificationParagraph = notificationContainer.children[0];
let playButtons = document.querySelectorAll(".play-button");

resetGame();

// Process keypresses
document.addEventListener("keydown", (event) => {
    console.log(event.key);
    if (event.ctrlKey || event.metaKey || event.altKey) {
        return;
    }
    notificationContainer.classList.remove("notify");
    let upperKey = event.key.toUpperCase();
    if (event.key === "Backspace") {
        processBackspace();
    } else if (event.key === "Enter") {
        if (gameOver) {
            resetGame();
        } else {
            processEnter();
        }
    } else if (
        upperKey in keyboardLetters &&
        keyboardLetters.hasOwnProperty(upperKey)
    ) {
        processLetter(upperKey);
    }
});

// Restart game
playButtons.forEach((button) => {
    button.addEventListener("click", resetGame);
});

function clamp(value, min, max) {
    return Math.min(Math.max(value, min), max);
}

// Reset the game to it's starting state
async function resetGame() {
    // Game
    gameOver = false;
    guess = ["", "", "", "", ""];
    word = words[Math.floor(Math.random() * words.length)];
    rows = [];
    squares = [];
    activeSquareIndex = 0;
    activeRowIndex = 0;
    keyboardLetters = {};

    // DOM
    gameContainer.replaceChildren();
    keyboardContainer.replaceChildren();
    gameOverContainer.hidden = true;
    gameWonContainer.hidden = true;
    keyboardContainer.hidden = false;
    for (let i = 0; i < 6; i++) {
        createRow();
    }
    createKeyboard();
}

// squareIndex should be 0-4 (the index on the active row)
function getSquare(squareIndex) {
    return squares.at(activeRowIndex * 5 + squareIndex);
}

// Verify full guess is entered
function isCompleteGuess() {
    for (let i = 0; i < 5; i++) {
        if (guess[i].length === 0) {
            return false;
        }
    }
    return true;
}

// Binary search possible guess for user's guess
function isValidGuess() {
    let guessString = guess.join("");

    let left = 0;
    let right = guesses.length - 1;
    while (left <= right) {
        let mid = Math.floor(left + (right - left) / 2);

        if (guesses[mid] === guessString) {
            return true;
        }
        if (guesses[mid] < guessString) {
            left = mid + 1;
        } else {
            right = mid - 1;
        }
    }
    return false;
}

// Determine if a guess is valid, and what letters are correct
function processGuess() {
    if (!isCompleteGuess()) {
        showNotification("Not enough letters");
        console.log("Not enough letters");
        return;
    }
    if (!isValidGuess()) {
        showNotification("Not a valid guess");
        return;
    }
    let isCorrectGuess = true;
    let correctLetters = new Array(5).fill(false, 0, 5);
    let wordArray = [...word]; // track already marked letters from word in guess

    // Mark correct letters in guess
    for (let i = 0; i < 5; i++) {
        if (guess[i] === wordArray[i]) {
            wordArray[i] = "";
            correctLetters[i] = true;
            getSquare(i).classList.add("correct-guess");
            keyboardLetters[guess[i]].classList.add("correct-guess");
        } else {
            isCorrectGuess = false;
        }
    }

    // Mark misplaced and incorrect letters in guess
    for (let i = 0; i < 5; i++) {
        // skip correct letters
        if (correctLetters[i]) {
            continue;
        }
        console.log(guess[i], wordArray);
        let letterIndex = wordArray.findIndex((element) => {
            return element === guess[i];
        });
        console.log(letterIndex);
        if (letterIndex === -1) {
            getSquare(i).classList.add("incorrect-guess");
            keyboardLetters[guess[i]].classList.add("incorrect-guess");
        } else {
            wordArray[letterIndex] = "";
            getSquare(i).classList.add("misplaced-guess");
            keyboardLetters[guess[i]].classList.add("misplaced-guess");
        }
    }
    // Game won
    if (isCorrectGuess) {
        gameWonContainer.hidden = false;
        keyboardContainer.hidden = true;
        gameOver = true;
    }
    // Next guess
    else if (activeRowIndex < 5) {
        guess = ["", "", "", "", ""];
        activeRowIndex++;
        activeSquareIndex = 0;
    }
    // Game Over
    else {
        gameOverContainer.hidden = false;
        keyboardContainer.hidden = true;
        gameOver = true;
    }
}

// Game elements
function createSquare() {
    let square = document.createElement("p");
    square.className = "game-square";
    squares.push(square);
}

function createRow() {
    let row = document.createElement("div");
    row.className = "game-row";

    for (let i = 0; i < 5; i++) {
        createSquare();
        row.appendChild(squares.at(-1));
    }
    rows.push(row);
    gameContainer.appendChild(row);
}

// Create one row on the keyboard
// Use bottom = true to create an enter and backspace key
function createKeyboardRow(letters, bottom = false) {
    let keyboardRow = document.createElement("div");
    keyboardRow.className = "keyboard-row";

    // Create enter key
    if (bottom) {
        let enter = document.createElement("button");
        enter.id = "enter-key";
        enter.type = "button";
        enter.addEventListener("click", () => {
            notificationContainer.classList.remove("notify");
            processEnter();
        });
        enter.addEventListener("mousedown", (event) => {
            event.preventDefault();
        });

        keyboardRow.appendChild(enter);
    }

    // Create letters
    for (let char of [...letters]) {
        let letter = document.createElement("button");
        letter.type = "button";
        letter.textContent = char;
        letter.addEventListener("click", () => {
            notificationContainer.classList.remove("notify");
            processLetter(char);
        });
        letter.addEventListener("mousedown", (event) => {
            event.preventDefault();
        });
        keyboardLetters[char] = letter;
        keyboardRow.appendChild(letter);
    }

    // Create backspace key
    if (bottom) {
        let backspace = document.createElement("button");
        backspace.id = "backspace-key";
        backspace.type = "button";
        backspace.addEventListener("click", () => {
            notificationContainer.classList.remove("notify");
            processBackspace();
        });
        backspace.addEventListener("mousedown", (event) => {
            event.preventDefault();
        });

        keyboardRow.appendChild(backspace);
    }

    keyboardContainer.appendChild(keyboardRow);
}

function createKeyboard() {
    createKeyboardRow("QWERTYUIOP");
    createKeyboardRow("ASDFGHJKL");
    createKeyboardRow("ZXCVBNM", true);
}

function showNotification(msg) {
    notificationParagraph.textContent = msg;
    notificationContainer.classList.add("notify");
    console.log(notificationContainer.classList);
}

// Delete the previous letter
function processBackspace() {
    activeSquareIndex = clamp(activeSquareIndex, 0, 4);

    if (getSquare(activeSquareIndex).textContent === "") {
        if (activeSquareIndex != 0) {
            activeSquareIndex--;
            getSquare(activeSquareIndex).textContent = "";
            guess[activeSquareIndex] = "";
        }
    } else {
        getSquare(activeSquareIndex).textContent = "";
        guess[activeSquareIndex] = "";
        if (activeSquareIndex != 4) {
            activeSquareIndex--;
        }
    }
}

// Try to check the guess
function processEnter() {
    console.log("Guess:", guess.join(""));
    console.log("Word:", word);
    processGuess();
}

// Input a letter
function processLetter(letter) {
    activeRowIndex = clamp(activeRowIndex, 0, 5);
    activeSquareIndex = clamp(activeSquareIndex, 0, 5);
    if (activeSquareIndex < 5) {
        squares.at(activeRowIndex * 5 + activeSquareIndex).textContent = letter;
        guess[activeSquareIndex] = letter;
        activeSquareIndex++;
    }
}
