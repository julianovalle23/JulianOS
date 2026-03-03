// --- BOOT SEQUENCE ---
const bootText = [
    "Cargando BIOS...",
    "Verificando integridad de memoria...",
    "Iniciando julianOS Kernel...",
    "Cargando módulos de estudiante...",
    "Cargando Snake Game...",
    "Sistema listo."
];

const bootLog = document.getElementById('boot-log');
const bootScreen = document.getElementById('boot-screen');
const mainInterface = document.getElementById('main-interface');
const loaderFill = document.querySelector('.loader-fill');

let delay = 0;

bootText.forEach((text, index) => {
    delay += Math.random() * 600 + 300;
    setTimeout(() => {
        const line = document.createElement('div');
        line.textContent = `> ${text}`;
        bootLog.appendChild(line);
        
        loaderFill.style.width = `${((index + 1) / bootText.length) * 100}%`;

        if (index === bootText.length - 1) {
            setTimeout(() => {
                bootScreen.style.opacity = '0';
                setTimeout(() => {
                    bootScreen.style.display = 'none';
                    mainInterface.style.opacity = '1';
                }, 1000);
            }, 1000);
        }
    }, delay);
});

// --- TABS LOGIC ---
function openTab(tabName) {
    const contents = document.getElementsByClassName('tab-content');
    const buttons = document.getElementsByClassName('tab-btn');
    
    for (let content of contents) {
        content.classList.remove('active');
    }
    for (let btn of buttons) {
        btn.classList.remove('active');
    }
    
    document.getElementById(tabName).classList.add('active');
    event.currentTarget.classList.add('active');
}

// --- SNAKE GAME (WASD + ARROWS) ---
const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const scoreElement = document.getElementById('score');
const highScoreElement = document.getElementById('high-score');

const gridSize = 20;
const tileCount = canvas.width / gridSize;

let snake = [];
let food = {};
let direction = 'right';
let nextDirection = 'right';
let score = 0;
let highScore = localStorage.getItem('snakeHighScore') || 0;
let gameLoop;
let gameSpeed = 100;
let isGameRunning = false;
let isPaused = false;

highScoreElement.textContent = highScore;

function initGame() {
    snake = [
        {x: 10, y: 10},
        {x: 9, y: 10},
        {x: 8, y: 10}
    ];
    direction = 'right';
    nextDirection = 'right';
    score = 0;
    scoreElement.textContent = score;
    placeFood();
}

function placeFood() {
    food = {
        x: Math.floor(Math.random() * tileCount),
        y: Math.floor(Math.random() * tileCount)
    };
    for (let segment of snake) {
        if (segment.x === food.x && segment.y === food.y) {
            placeFood();
        }
    }
}

function drawGame() {
    ctx.fillStyle = '#000';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    ctx.strokeStyle = '#111';
    for (let i = 0; i < tileCount; i++) {
        ctx.beginPath();
        ctx.moveTo(i * gridSize, 0);
        ctx.lineTo(i * gridSize, canvas.height);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(0, i * gridSize);
        ctx.lineTo(canvas.width, i * gridSize);
        ctx.stroke();
    }
    
    snake.forEach((segment, index) => {
        if (index === 0) {
            ctx.fillStyle = '#00f3ff';
            ctx.shadowBlur = 15;
            ctx.shadowColor = '#00f3ff';
        } else {
            ctx.fillStyle = '#00aa88';
            ctx.shadowBlur = 0;
        }
        ctx.fillRect(segment.x * gridSize, segment.y * gridSize, gridSize - 2, gridSize - 2);
    });
    
    ctx.shadowBlur = 0;
    
    ctx.fillStyle = '#ff003c';
    ctx.shadowBlur = 15;
    ctx.shadowColor = '#ff003c';
    ctx.fillRect(food.x * gridSize, food.y * gridSize, gridSize - 2, gridSize - 2);
    ctx.shadowBlur = 0;
}

function updateGame() {
    if (isPaused) return;
    
    direction = nextDirection;
    
    const head = {x: snake[0].x, y: snake[0].y};
    
    switch(direction) {
        case 'up': head.y--; break;
        case 'down': head.y++; break;
        case 'left': head.x--; break;
        case 'right': head.x++; break;
    }
    
    if (head.x < 0 || head.x >= tileCount || head.y < 0 || head.y >= tileCount) {
        gameOver();
        return;
    }
    
    for (let segment of snake) {
        if (head.x === segment.x && head.y === segment.y) {
            gameOver();
            return;
        }
    }
    
    snake.unshift(head);
    
    if (head.x === food.x && head.y === food.y) {
        score += 10;
        scoreElement.textContent = score;
        if (score > highScore) {
            highScore = score;
            highScoreElement.textContent = highScore;
            localStorage.setItem('snakeHighScore', highScore);
        }
        placeFood();
    } else {
        snake.pop();
    }
    
    drawGame();
}

function gameOver() {
    isGameRunning = false;
    clearInterval(gameLoop);
    
    ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    ctx.fillStyle = '#ff003c';
    ctx.font = 'bold 30px JetBrains Mono';
    ctx.textAlign = 'center';
    ctx.fillText('GAME OVER', canvas.width / 2, canvas.height / 2 - 20);
    
    ctx.fillStyle = '#fff';
    ctx.font = '20px JetBrains Mono';
    ctx.fillText(`Score: ${score}`, canvas.width / 2, canvas.height / 2 + 20);
}

function startGame() {
    if (isGameRunning) {
        clearInterval(gameLoop);
    }
    initGame();
    drawGame();
    isGameRunning = true;
    isPaused = false;
    gameLoop = setInterval(updateGame, gameSpeed);
}

function pauseGame() {
    if (!isGameRunning) return;
    isPaused = !isPaused;
}

// Keyboard controls (WASD + ARROWS)
document.addEventListener('keydown', (e) => {
    if (!isGameRunning) return;
    
    const key = e.key.toLowerCase();
    
    switch(key) {
        case 'w':
        case 'arrowup':
            if (direction !== 'down') nextDirection = 'up';
            break;
        case 's':
        case 'arrowdown':
            if (direction !== 'up') nextDirection = 'down';
            break;
        case 'a':
        case 'arrowleft':
            if (direction !== 'right') nextDirection = 'left';
            break;
        case 'd':
        case 'arrowright':
            if (direction !== 'left') nextDirection = 'right';
            break;
        case ' ':
            pauseGame();
            break;
    }
});

initGame();
drawGame();

// --- SCROLL ANIMATIONS ---
const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.style.opacity = 1;
            entry.target.style.transform = 'translateY(0)';
        }
    });
});

document.querySelectorAll('.section').forEach(section => {
    section.style.opacity = 0;
    section.style.transform = 'translateY(50px)';
    section.style.transition = 'all 0.8s ease-out';
    observer.observe(section);
});