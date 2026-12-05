
// ======================================
// PUZZLE DATA
// ======================================

const groups = [
    {
        category: "April Events",
        words: ["EASTER", "EARTH DAY", "COACHELLA", "PASSOVER"],
        color: "green"
    },
    {
        category: "Seen in Philly",
        words: ["LIBERTY BELL", "ROCKY", "CHEESESTEAK", "LOVE"],
        color: "blue"
    },
    {
        category: "Concert Things",
        words: ["STAGE", "SETLIST", "MICROPHONE", "TICKETS"],
        color: "yellow"
    },
    {
        category: "Songs by The Neighborhood",
        words: ["VOID", "REFLECTIONS", "AFRAID", "SOFTCORE"],
        color: "purple"
    }
];

// ======================================
// GAME STATE
// ======================================

let remainingWords = [];
let selectedWords = [];
let solvedGroups = [];
let mistakes = 4;
let gameOver = false;

// ======================================
// HTML ELEMENTS
// ======================================

const grid = document.getElementById("word-grid");
const solvedContainer = document.getElementById("solved-groups");
const mistakesDisplay = document.getElementById("mistakes");
const submitBtn = document.getElementById("submit-btn");
const shuffleBtn = document.getElementById("shuffle-btn");
const deselectBtn = document.getElementById("deselect-btn");
const message = document.getElementById("message");
const endScreen = document.getElementById("end-screen");
const endTitle = document.getElementById("end-title");
const endMessage = document.getElementById("end-message");
const revealBtn = document.getElementById("reveal-btn");

// ======================================
// INITIALIZE GAME
// ======================================

function initializeGame() {
    remainingWords = groups.flatMap(group => group.words);

    shuffleArray(remainingWords);

    renderGrid();
    updateMistakes();
}

// ======================================
// SHUFFLE ARRAY
// ======================================

function shuffleArray(array) {
    for (let i = array.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));

        [array[i], array[j]] = [array[j], array[i]];
    }
}

// ======================================
// RENDER WORD GRID
// ======================================

function renderGrid() {
    grid.innerHTML = "";

    remainingWords.forEach(word => {
        const tile = document.createElement("button");

        tile.className = "word-tile";
        tile.textContent = word;
        tile.type = "button";

        if (selectedWords.includes(word)) {
            tile.classList.add("selected");
            tile.setAttribute("aria-pressed", "true");
        } else {
            tile.setAttribute("aria-pressed", "false");
        }

        tile.addEventListener("click", () => {
            toggleSelection(word);
        });

        grid.appendChild(tile);
    });

    submitBtn.disabled = selectedWords.length !== 4 || gameOver;
}

// ======================================
// SELECT / DESELECT WORDS
// ======================================

function toggleSelection(word) {
    if (gameOver) return;

    if (selectedWords.includes(word)) {
        selectedWords = selectedWords.filter(w => w !== word);
    } else {
        if (selectedWords.length === 4) return;

        selectedWords.push(word);
    }

    message.textContent = "";
    renderGrid();
}

// ======================================
// SUBMIT GUESS
// ======================================

function checkGuess() {
    if (selectedWords.length !== 4 || gameOver) return;

    const matchedGroup = groups.find(group => {
        return group.words.every(word =>
            selectedWords.includes(word)
        );
    });

    if (matchedGroup && !solvedGroups.includes(matchedGroup)) {
        handleCorrectGuess(matchedGroup);
    } else {
        handleIncorrectGuess();
    }
}

// ======================================
// CORRECT GUESS
// ======================================

function handleCorrectGuess(group) {
    solvedGroups.push(group);

    remainingWords = remainingWords.filter(word =>
        !group.words.includes(word)
    );

    selectedWords = [];

    message.textContent = "Excellent! One group solved.";

    renderSolvedGroups();
    renderGrid();

    if (solvedGroups.length === 4) {
        endGame(true);
    }
}

// ======================================
// INCORRECT GUESS
// ======================================

function handleIncorrectGuess() {
    mistakes--;

    updateMistakes();

    // Check whether exactly three words belong
    // to the same unsolved group.

    const oneAway = groups.some(group => {
        if (solvedGroups.includes(group)) return false;

        const matches = selectedWords.filter(word =>
            group.words.includes(word)
        );

        return matches.length === 3;
    });

    message.textContent = oneAway
        ? "One away..."
        : "Not quite. Try again!";

    selectedWords = [];

    renderGrid();

    if (mistakes === 0) {
        endGame(false);
    }
}

// ======================================
// DISPLAY SOLVED GROUPS
// ======================================

function renderSolvedGroups() {
    solvedContainer.innerHTML = "";

    solvedGroups.forEach(group => {
        const box = document.createElement("div");

        box.className = `solved-group ${group.color}`;

        const title = document.createElement("h3");
        title.textContent = group.category;

        const words = document.createElement("p");
        words.textContent = group.words.join(", ");

        box.appendChild(title);
        box.appendChild(words);

        solvedContainer.appendChild(box);
    });
}

// ======================================
// UPDATE MISTAKES
// ======================================

function updateMistakes() {
    mistakesDisplay.textContent =
        `Mistakes remaining: ${mistakes}`;
}

// ======================================
// SHUFFLE REMAINING WORDS
// ======================================

function shuffleRemaining() {
    if (gameOver) return;

    shuffleArray(remainingWords);
    selectedWords = [];

    message.textContent = "";

    renderGrid();
}

// ======================================
// DESELECT ALL
// ======================================

function deselectAll() {
    if (gameOver) return;

    selectedWords = [];
    message.textContent = "";

    renderGrid();
}

// ======================================
// END GAME
// ======================================

function endGame(won) {
    gameOver = true;

    submitBtn.disabled = true;
    shuffleBtn.disabled = true;
    deselectBtn.disabled = true;

    endScreen.classList.remove("hidden");

    if (won) {
        endTitle.textContent = "Perfect!";
        endMessage.textContent =
            "The Neighborhood Concert in Philly this April!";
    } else {
        endTitle.textContent = "Game Over!";
        endMessage.textContent =
            "You ran out of mistakes. Here are the answers.";
    }

    message.textContent = "";

    revealBtn.classList.toggle("hidden", won);
}

// ======================================
// REVEAL ANSWERS
// ======================================

function revealAnswers() {
    gameOver = true;

    solvedGroups = [...groups];
    selectedWords = [];
    remainingWords = [];

    renderSolvedGroups();
    renderGrid();

    revealBtn.classList.add("hidden");

    endTitle.textContent = "All Answers Revealed";
    endMessage.textContent = "The Neighborhood Concert in Philly this April!";
}

// ======================================
// BUTTON EVENTS
// ======================================

submitBtn.addEventListener("click", checkGuess);

shuffleBtn.addEventListener("click", shuffleRemaining);

deselectBtn.addEventListener("click", deselectAll);

revealBtn.addEventListener("click", revealAnswers);

// ======================================
// START GAME
// ======================================

initializeGame();
