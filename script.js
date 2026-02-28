const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const scoreElement = document.getElementById('score');
const highScoreElement = document.getElementById('high-score');
const startScreen = document.getElementById('start-screen');
const gameOverScreen = document.getElementById('game-over-screen');
const finalScoreElement = document.getElementById('final-score');
const startBtn = document.getElementById('start-btn');
const restartBtn = document.getElementById('restart-btn');

// Game Constants
const TILE_SIZE = 20;
const CANVAS_SIZE = canvas.width; // 400
const TILE_COUNT = CANVAS_SIZE / TILE_SIZE; // 20

// CSS Variables for styling canvas
const style = getComputedStyle(document.body);
const colorSnakeHead = style.getPropertyValue('--snake-head').trim() || '#10b981';
const colorSnakeBody = style.getPropertyValue('--snake-body').trim() || '#059669';
const colorFood = style.getPropertyValue('--food-color').trim() || '#ef4444';
const colorCanvasBg = style.getPropertyValue('--canvas-bg').trim() || '#0f172a';

// Game Variables
let snake = [];
let food = { x: 0, y: 0 };
let dx = 0; // Velocity X
let dy = 0; // Velocity Y
let score = 0;
let highScore = localStorage.getItem('snakeHighScore') || 0;
let gameLoopInterval;
let isGameOver = false;
let isGameRunning = false;
let baseSpeed = 120; // Lower is faster
let currentSpeed = baseSpeed;

highScoreElement.textContent = highScore;

// Initialize Game
function initGame() {
    // Initial snake at center
    snake = [
        { x: 10, y: 10 },
        { x: 9, y: 10 },
        { x: 8, y: 10 }
    ];

    // Initial velocity moving left (since we're rtl, left is native towards start)
    // Actually let's just make it move right initially
    dx = 1;
    dy = 0;
    score = 0;
    currentSpeed = baseSpeed;
    isGameOver = false;
    isGameRunning = true;

    scoreElement.textContent = score;
    gameOverScreen.classList.add('hidden');
    startScreen.classList.add('hidden');

    spawnFood();

    if (gameLoopInterval) clearInterval(gameLoopInterval);
    gameLoopInterval = setTimeout(gameLoop, currentSpeed);
}

function spawnFood() {
    let newFood;
    let isOnSnake = true;

    while (isOnSnake) {
        newFood = {
            x: Math.floor(Math.random() * TILE_COUNT),
            y: Math.floor(Math.random() * TILE_COUNT)
        };

        // Check if food spawned on snake
        isOnSnake = snake.some(segment => segment.x === newFood.x && segment.y === newFood.y);
    }

    food = newFood;
}

// Main Game Loop
function gameLoop() {
    if (isGameOver) return;

    moveSnake();

    if (checkCollision()) {
        endGame();
        return;
    }

    clearCanvas();
    drawFood();
    drawSnake();

    gameLoopInterval = setTimeout(gameLoop, currentSpeed);
}

function moveSnake() {
    const head = { x: snake[0].x + dx, y: snake[0].y + dy };

    snake.unshift(head);

    // Check if food eaten
    if (head.x === food.x && head.y === food.y) {
        score += 10;
        scoreElement.textContent = score;

        // Increase speed slightly with score
        if (currentSpeed > 50 && score % 50 === 0) {
            currentSpeed -= 5;
        }

        spawnFood();
        // Don't pop tail, so snake grows
    } else {
        snake.pop(); // Remove tail
    }
}

function checkCollision() {
    const head = snake[0];

    // Wall collision
    if (head.x < 0 || head.x >= TILE_COUNT || head.y < 0 || head.y >= TILE_COUNT) {
        return true;
    }

    // Self collision (start from 1 to avoid checking head against head)
    for (let i = 1; i < snake.length; i++) {
        if (head.x === snake[i].x && head.y === snake[i].y) {
            return true;
        }
    }

    return false;
}

function endGame() {
    isGameOver = true;
    isGameRunning = false;

    if (score > highScore) {
        highScore = score;
        localStorage.setItem('snakeHighScore', highScore);
        highScoreElement.textContent = highScore;
    }

    finalScoreElement.textContent = score;
    gameOverScreen.classList.remove('hidden');
}

function clearCanvas() {
    ctx.fillStyle = colorCanvasBg;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
}

function drawSnake() {
    snake.forEach((segment, index) => {
        // Different color for head
        ctx.fillStyle = index === 0 ? colorSnakeHead : colorSnakeBody;

        // Add a slight gradient/border effect for visual pop
        ctx.beginPath();
        ctx.roundRect(segment.x * TILE_SIZE + 1, segment.y * TILE_SIZE + 1, TILE_SIZE - 2, TILE_SIZE - 2, 4);
        ctx.fill();
    });
}

function drawFood() {
    ctx.fillStyle = colorFood;
    ctx.beginPath();

    // Draw an apple-like circle
    const centerX = food.x * TILE_SIZE + TILE_SIZE / 2;
    const centerY = food.y * TILE_SIZE + TILE_SIZE / 2;
    const radius = TILE_SIZE / 2 - 2;

    ctx.arc(centerX, centerY, radius, 0, 2 * Math.PI);
    ctx.fill();

    // Add shine
    ctx.fillStyle = 'white';
    ctx.beginPath();
    ctx.arc(centerX - radius / 3, centerY - radius / 3, radius / 3, 0, 2 * Math.PI);
    ctx.fill();
}

// Initial draw
clearCanvas();

// Input handling
let allowKeyPress = true; // Prevent rapid reverse direction suiciding

document.addEventListener('keydown', (e) => {
    // Prevent default scrolling for arrow keys
    if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(e.key)) {
        e.preventDefault();
    }

    if (!allowKeyPress || !isGameRunning) return;

    switch (e.key) {
        case 'ArrowUp':
            if (dy !== 1) { dx = 0; dy = -1; allowKeyPress = false; }
            break;
        case 'ArrowDown':
            if (dy !== -1) { dx = 0; dy = 1; allowKeyPress = false; }
            break;
        case 'ArrowLeft':
            if (dx !== 1) { dx = -1; dy = 0; allowKeyPress = false; }
            break;
        case 'ArrowRight':
            if (dx !== -1) { dx = 1; dy = 0; allowKeyPress = false; }
            break;
    }

    // Reset key press allowance slightly after to prevent rapid double-taps causing self-collision
    setTimeout(() => { allowKeyPress = true; }, 40);
});

startBtn.addEventListener('click', initGame);
restartBtn.addEventListener('click', initGame);
