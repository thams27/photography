class JumpingFrogGame {
    constructor() {
        this.gameArea = document.getElementById('gameArea');
        this.frog = document.getElementById('frog');
        this.scoreElement = document.getElementById('score');
        this.highScoreElement = document.getElementById('highScore');
        this.gameOverScreen = document.getElementById('gameOver');
        this.finalScoreElement = document.getElementById('finalScore');
        
        this.score = 0;
        this.highScore = localStorage.getItem('frogHighScore') || 0;
        this.gameRunning = false;
        this.obstacles = [];
        this.gameSpeed = 3000; // milliseconds between obstacles
        this.obstacleSpeed = 3; // animation duration in seconds
        
        this.init();
    }
    
    init() {
        this.highScoreElement.textContent = this.highScore;
        this.setupEventListeners();
    }
    
    setupEventListeners() {
        // Start button
        document.getElementById('startBtn').addEventListener('click', () => this.startGame());
        
        // Jump button
        document.getElementById('jumpBtn').addEventListener('click', () => this.jump());
        
        // Restart button
        document.getElementById('restartBtn').addEventListener('click', () => this.restartGame());
        
        // Keyboard controls
        document.addEventListener('keydown', (e) => {
            if (e.code === 'Space') {
                e.preventDefault();
                if (this.gameRunning) {
                    this.jump();
                } else {
                    this.startGame();
                }
            }
        });
    }
    
    startGame() {
        this.gameRunning = true;
        this.score = 0;
        this.obstacles = [];
        this.gameSpeed = 3000;
        this.updateScore();
        this.gameOverScreen.style.display = 'none';
        
        // Clear any existing obstacles
        document.querySelectorAll('.obstacle').forEach(obstacle => obstacle.remove());
        
        // Start spawning obstacles
        this.spawnObstacles();
        
        // Update start button
        document.getElementById('startBtn').textContent = 'Game Running...';
        document.getElementById('startBtn').disabled = true;
    }
    
    spawnObstacles() {
        if (!this.gameRunning) return;
        
        const obstacle = this.createObstacle();
        this.gameArea.appendChild(obstacle);
        this.obstacles.push(obstacle);
        
        // Check for collisions
        this.checkCollisions(obstacle);
        
        // Remove obstacle after animation
        setTimeout(() => {
            if (obstacle.parentNode) {
                obstacle.remove();
                this.obstacles = this.obstacles.filter(obs => obs !== obstacle);
                this.score += 10;
                this.updateScore();
            }
        }, this.obstacleSpeed * 1000);
        
        // Increase difficulty gradually
        if (this.score > 0 && this.score % 50 === 0) {
            this.gameSpeed = Math.max(1500, this.gameSpeed - 200);
            this.obstacleSpeed = Math.max(2, this.obstacleSpeed - 0.2);
        }
        
        // Schedule next obstacle
        setTimeout(() => this.spawnObstacles(), this.gameSpeed);
    }
    
    createObstacle() {
        const obstacle = document.createElement('div');
        obstacle.className = 'obstacle';
        
        // Random obstacle types
        const obstacles = ['🪨', '🌵', '🦔', '🐍', '🕷️'];
        obstacle.textContent = obstacles[Math.floor(Math.random() * obstacles.length)];
        
        // Set animation duration
        obstacle.style.animationDuration = `${this.obstacleSpeed}s`;
        
        return obstacle;
    }
    
    jump() {
        if (!this.gameRunning || this.frog.classList.contains('jumping')) return;
        
        this.frog.classList.add('jumping');
        
        // Remove jumping class after animation
        setTimeout(() => {
            this.frog.classList.remove('jumping');
        }, 300);
    }
    
    checkCollisions(obstacle) {
        const collisionInterval = setInterval(() => {
            if (!obstacle.parentNode || !this.gameRunning) {
                clearInterval(collisionInterval);
                return;
            }
            
            const frogRect = this.frog.getBoundingClientRect();
            const obstacleRect = obstacle.getBoundingClientRect();
            
            // Check if frog and obstacle overlap
            if (frogRect.left < obstacleRect.right &&
                frogRect.right > obstacleRect.left &&
                frogRect.top < obstacleRect.bottom &&
                frogRect.bottom > obstacleRect.top) {
                
                // Collision detected
                this.gameOver();
                clearInterval(collisionInterval);
            }
        }, 50);
    }
    
    gameOver() {
        this.gameRunning = false;
        
        // Update high score
        if (this.score > this.highScore) {
            this.highScore = this.score;
            localStorage.setItem('frogHighScore', this.highScore);
            this.highScoreElement.textContent = this.highScore;
        }
        
        // Show game over screen
        this.finalScoreElement.textContent = this.score;
        this.gameOverScreen.style.display = 'block';
        
        // Clear obstacles
        document.querySelectorAll('.obstacle').forEach(obstacle => obstacle.remove());
        this.obstacles = [];
        
        // Reset start button
        document.getElementById('startBtn').textContent = 'Start Game';
        document.getElementById('startBtn').disabled = false;
        
        // Add shake effect to frog
        this.frog.style.animation = 'shake 0.5s ease-in-out';
        setTimeout(() => {
            this.frog.style.animation = '';
        }, 500);
    }
    
    restartGame() {
        this.startGame();
    }
    
    updateScore() {
        this.scoreElement.textContent = this.score;
    }
}

// Add shake animation for game over
const style = document.createElement('style');
style.textContent = `
    @keyframes shake {
        0%, 100% { transform: translateX(0); }
        25% { transform: translateX(-5px); }
        75% { transform: translateX(5px); }
    }
`;
document.head.appendChild(style);

// Initialize game when page loads
document.addEventListener('DOMContentLoaded', () => {
    new JumpingFrogGame();
});

// Prevent space bar from scrolling the page
window.addEventListener('keydown', (e) => {
    if (e.keyCode === 32 && e.target === document.body) {
        e.preventDefault();
    }
});
