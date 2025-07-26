class BallGame {
    constructor() {
        this.canvas = document.getElementById('gameCanvas');
        this.ctx = this.canvas.getContext('2d');
        this.scoreElement = document.getElementById('score');
        this.startButton = document.getElementById('startButton');
        this.restartButton = document.getElementById('restartButton');
        this.gameOverScreen = document.getElementById('gameOverScreen');
        this.finalScoreElement = document.getElementById('finalScore');
        this.playAgainButton = document.getElementById('playAgainButton');
        
        // Game state
        this.gameRunning = false;
        this.gameOver = false;
        this.score = 0;
        this.lastScore = 0;
        
        // Game dimensions
        this.canvasWidth = this.canvas.width;
        this.canvasHeight = this.canvas.height;
        
        // Ball properties
        this.ball = {
            x: this.canvasWidth / 2,
            y: this.canvasHeight - 150, // Start above the first platform
            radius: 15,
            velocityX: 0,
            velocityY: 0,
            gravity: 0.5,
            friction: 0.8,
            maxSpeed: 8
        };
        
        // Platform properties
        this.platforms = [];
        this.platformWidth = 300; // Much longer platforms
        this.platformHeight = 15;
        this.platformGap = 80; // Wider gaps for better visibility
        this.scrollSpeed = 2;
        
        // Input handling
        this.keys = {};
        this.setupEventListeners();
        
        // Initialize platforms
        this.generateInitialPlatforms();
        
        // Animation
        this.lastTime = 0;
        this.animationId = null;
    }
    
    setupEventListeners() {
        // Keyboard events
        document.addEventListener('keydown', (e) => {
            this.keys[e.key] = true;
        });
        
        document.addEventListener('keyup', (e) => {
            this.keys[e.key] = false;
        });
        
        // Button events
        this.startButton.addEventListener('click', () => this.startGame());
        this.restartButton.addEventListener('click', () => this.restartGame());
        this.playAgainButton.addEventListener('click', () => this.restartGame());
    }
    
    generateInitialPlatforms() {
        this.platforms = [];
        
        // Generate initial platforms with guaranteed gaps
        // Start platforms lower to avoid initial collision issues
        for (let i = 0; i < 8; i++) { // Reduced number to ensure proper spacing
            // Create platforms that span most of the screen with visible gaps
            // Ensure gap is positioned in the middle area of the screen
            const minGapX = 120; // Minimum distance from left edge
            const maxGapX = this.canvasWidth - 120 - this.platformGap; // Maximum distance from right edge
            const gapPosition = minGapX + Math.random() * (maxGapX - minGapX);
            
            // Create two platform segments with a gap between them
            // Start platforms lower to ensure ball starts below them
            const platformY = this.canvasHeight - 30 - (i * 120); // Increased spacing between platforms
            
            this.platforms.push({
                x: 0,
                y: platformY,
                width: gapPosition,
                height: this.platformHeight,
                passed: false
            });
            
            this.platforms.push({
                x: gapPosition + this.platformGap,
                y: platformY,
                width: this.canvasWidth - gapPosition - this.platformGap,
                height: this.platformHeight,
                passed: false
            });
        }
    }
    
    startGame() {
        // Cancel any existing animation loop first
        if (this.animationId) {
            cancelAnimationFrame(this.animationId);
            this.animationId = null;
        }
        
        this.gameRunning = true;
        this.gameOver = false;
        this.score = 0;
        this.updateScore();
        
        // Reset ball position
        this.ball.x = this.canvasWidth / 2;
        this.ball.y = this.canvasHeight - 150; // Start above the first platform
        this.ball.velocityX = 0;
        this.ball.velocityY = 0;
        
        // Reset platforms
        this.generateInitialPlatforms();
        
        // Hide game over screen
        this.gameOverScreen.style.display = 'none';
        
        // Update button visibility
        this.startButton.style.display = 'none';
        this.restartButton.style.display = 'inline-block';
        
        // Reset animation timing
        this.lastTime = 0;
        
        // Start animation loop
        this.gameLoop();
    }
    
    restartGame() {
        this.gameOverScreen.style.display = 'none';
        this.startGame();
    }
    
    gameLoop(currentTime = 0) {
        if (!this.gameRunning) return;
        
        const deltaTime = currentTime - this.lastTime;
        this.lastTime = currentTime;
        
        this.update(deltaTime);
        this.render();
        
        // Only request new frame if game is still running
        if (this.gameRunning) {
            this.animationId = requestAnimationFrame((time) => this.gameLoop(time));
        }
    }
    
    update(deltaTime) {
        if (this.gameOver) return;
        
        this.handleInput();
        this.updateBall();
        this.updatePlatforms();
        this.checkCollisions();
        this.checkGameOver();
    }
    
    handleInput() {
        // Left arrow key
        if (this.keys['ArrowLeft'] || this.keys['a'] || this.keys['A']) {
            this.ball.velocityX -= 0.5;
        }
        
        // Right arrow key
        if (this.keys['ArrowRight'] || this.keys['d'] || this.keys['D']) {
            this.ball.velocityX += 0.5;
        }
        
        // Clamp velocity
        this.ball.velocityX = Math.max(-this.ball.maxSpeed, Math.min(this.ball.maxSpeed, this.ball.velocityX));
    }
    
    updateBall() {
        // Update position
        this.ball.x += this.ball.velocityX;
        this.ball.y += this.ball.velocityY;
        
        // Apply friction
        this.ball.velocityX *= this.ball.friction;
        
        // Keep ball within canvas bounds
        if (this.ball.x - this.ball.radius < 0) {
            this.ball.x = this.ball.radius;
            this.ball.velocityX = 0;
        }
        if (this.ball.x + this.ball.radius > this.canvasWidth) {
            this.ball.x = this.canvasWidth - this.ball.radius;
            this.ball.velocityX = 0;
        }
    }
    
    updatePlatforms() {
        // Scroll platforms up
        for (let platform of this.platforms) {
            platform.y -= this.scrollSpeed;
        }
        
        // Remove platforms that are off screen
        this.platforms = this.platforms.filter(platform => platform.y + platform.height > 0);
        
        // Add new platforms at the bottom
        while (this.platforms.length < 16) { // Reduced number since we create 2 per row
            const lastPlatform = this.platforms[this.platforms.length - 1];
            const newY = lastPlatform ? lastPlatform.y + 120 : this.canvasHeight; // Increased spacing
            
            // Create platforms that span most of the screen with visible gaps
            // Ensure gap is positioned in the middle area of the screen
            const minGapX = 120; // Minimum distance from left edge
            const maxGapX = this.canvasWidth - 120 - this.platformGap; // Maximum distance from right edge
            const gapPosition = minGapX + Math.random() * (maxGapX - minGapX);
            
            // Create two platform segments with a gap between them
            this.platforms.push({
                x: 0,
                y: newY,
                width: gapPosition,
                height: this.platformHeight,
                passed: false
            });
            
            this.platforms.push({
                x: gapPosition + this.platformGap,
                y: newY,
                width: this.canvasWidth - gapPosition - this.platformGap,
                height: this.platformHeight,
                passed: false
            });
        }
    }
    
    checkCollisions() {
        let ballOnPlatform = false;
        
        for (let platform of this.platforms) {
            // Check if ball is on top of platform
            if (this.ball.y + this.ball.radius >= platform.y &&
                this.ball.y - this.ball.radius <= platform.y + platform.height &&
                this.ball.x + this.ball.radius >= platform.x &&
                this.ball.x - this.ball.radius <= platform.x + platform.width) {
                
                // Ball is on top of platform
                if (this.ball.velocityY > 0) {
                    this.ball.y = platform.y - this.ball.radius;
                    this.ball.velocityY = 0;
                    ballOnPlatform = true;
                }
            }
            
            // Check if ball passed through platform (scored)
            if (!platform.passed && 
                this.ball.y > platform.y + platform.height &&
                this.ball.x + this.ball.radius >= platform.x &&
                this.ball.x - this.ball.radius <= platform.x + platform.width) {
                
                platform.passed = true;
                this.score += 10;
                this.updateScore();
            }
        }
        
        // If ball is not on any platform, allow it to fall
        if (!ballOnPlatform) {
            this.ball.velocityY += this.ball.gravity;
        }
    }
    
    checkGameOver() {
        // Game over if ball goes off the top of the screen
        if (this.ball.y + this.ball.radius < 0) {
            this.gameOver = true;
            this.gameRunning = false;
            this.showGameOver();
        }
        
        // Game over if ball goes off the bottom of the screen
        if (this.ball.y - this.ball.radius > this.canvasHeight) {
            this.gameOver = true;
            this.gameRunning = false;
            this.showGameOver();
        }
    }
    
    updateScore() {
        this.scoreElement.textContent = this.score;
    }
    
    showGameOver() {
        this.finalScoreElement.textContent = this.score;
        this.gameOverScreen.style.display = 'block';
        this.restartButton.style.display = 'none';
        this.startButton.style.display = 'inline-block';
        
        if (this.animationId) {
            cancelAnimationFrame(this.animationId);
        }
    }
    
    render() {
        // Clear canvas
        this.ctx.clearRect(0, 0, this.canvasWidth, this.canvasHeight);
        
        // Draw animated background gradient
        const time = Date.now() * 0.001;
        const gradient = this.ctx.createLinearGradient(0, 0, 0, this.canvasHeight);
        gradient.addColorStop(0, `hsl(${200 + Math.sin(time) * 20}, 70%, 80%)`);
        gradient.addColorStop(0.5, `hsl(${180 + Math.sin(time * 0.5) * 15}, 60%, 85%)`);
        gradient.addColorStop(1, `hsl(${120 + Math.sin(time * 0.3) * 10}, 70%, 75%)`);
        this.ctx.fillStyle = gradient;
        this.ctx.fillRect(0, 0, this.canvasWidth, this.canvasHeight);
        
        // Draw floating particles in background
        this.drawBackgroundParticles();
        
        // Draw platforms with enhanced visuals
        for (let platform of this.platforms) {
            this.drawPlatform(platform);
        }
        
        // Draw ball with enhanced visuals
        this.drawBall();
        
        // Draw score particles if ball is moving fast
        if (Math.abs(this.ball.velocityY) > 3) {
            this.drawTrail();
        }
        
        // Draw score popup effects
        this.drawScoreEffects();
    }
    
    drawBackgroundParticles() {
        const time = Date.now() * 0.001;
        this.ctx.fillStyle = 'rgba(255, 255, 255, 0.1)';
        
        for (let i = 0; i < 20; i++) {
            const x = (i * 37) % this.canvasWidth;
            const y = (i * 73 + time * 50) % this.canvasHeight;
            const size = Math.sin(time + i) * 2 + 3;
            
            this.ctx.beginPath();
            this.ctx.arc(x, y, size, 0, Math.PI * 2);
            this.ctx.fill();
        }
    }
    
    drawPlatform(platform) {
        const time = Date.now() * 0.001;
        
        // Platform shadow
        this.ctx.fillStyle = 'rgba(0, 0, 0, 0.2)';
        this.ctx.fillRect(platform.x + 2, platform.y + 2, platform.width, platform.height);
        
        // Main platform gradient
        const platformGradient = this.ctx.createLinearGradient(
            platform.x, platform.y, 
            platform.x, platform.y + platform.height
        );
        platformGradient.addColorStop(0, '#8B4513');
        platformGradient.addColorStop(0.5, '#A0522D');
        platformGradient.addColorStop(1, '#654321');
        
        this.ctx.fillStyle = platformGradient;
        this.ctx.fillRect(platform.x, platform.y, platform.width, platform.height);
        
        // Platform highlight
        this.ctx.fillStyle = 'rgba(255, 255, 255, 0.3)';
        this.ctx.fillRect(platform.x, platform.y, platform.width, 3);
        
        // Platform texture lines
        this.ctx.strokeStyle = 'rgba(255, 255, 255, 0.1)';
        this.ctx.lineWidth = 1;
        for (let i = 0; i < platform.width; i += 15) {
            this.ctx.beginPath();
            this.ctx.moveTo(platform.x + i, platform.y);
            this.ctx.lineTo(platform.x + i, platform.y + platform.height);
            this.ctx.stroke();
        }
    }
    
    drawBall() {
        const time = Date.now() * 0.001;
        
        // Ball shadow with animation
        this.ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
        this.ctx.beginPath();
        this.ctx.arc(this.ball.x + 3, this.ball.y + 3, this.ball.radius, 0, Math.PI * 2);
        this.ctx.fill();
        
        // Animated ball gradient
        const ballGradient = this.ctx.createRadialGradient(
            this.ball.x - 5, this.ball.y - 5, 0,
            this.ball.x, this.ball.y, this.ball.radius
        );
        ballGradient.addColorStop(0, `hsl(${60 + Math.sin(time * 2) * 10}, 100%, 70%)`);
        ballGradient.addColorStop(0.5, `hsl(${45 + Math.sin(time * 1.5) * 5}, 100%, 60%)`);
        ballGradient.addColorStop(1, `hsl(${30 + Math.sin(time) * 3}, 100%, 50%)`);
        
        this.ctx.fillStyle = ballGradient;
        this.ctx.beginPath();
        this.ctx.arc(this.ball.x, this.ball.y, this.ball.radius, 0, Math.PI * 2);
        this.ctx.fill();
        
        // Ball highlight with animation
        this.ctx.fillStyle = `rgba(255, 255, 255, ${0.7 + Math.sin(time * 3) * 0.2})`;
        this.ctx.beginPath();
        this.ctx.arc(this.ball.x - 4, this.ball.y - 4, this.ball.radius / 3, 0, Math.PI * 2);
        this.ctx.fill();
        
        // Ball glow effect when moving fast
        if (Math.abs(this.ball.velocityY) > 5) {
            this.ctx.shadowColor = 'rgba(255, 255, 0, 0.8)';
            this.ctx.shadowBlur = 15;
            this.ctx.fillStyle = 'rgba(255, 255, 0, 0.3)';
            this.ctx.beginPath();
            this.ctx.arc(this.ball.x, this.ball.y, this.ball.radius + 5, 0, Math.PI * 2);
            this.ctx.fill();
            this.ctx.shadowBlur = 0;
        }
    }
    
    drawTrail() {
        const time = Date.now() * 0.001;
        this.ctx.fillStyle = `rgba(255, 215, 0, ${0.4 + Math.sin(time * 5) * 0.2})`;
        
        for (let i = 0; i < 5; i++) {
            const x = this.ball.x + (Math.random() - 0.5) * 15;
            const y = this.ball.y + this.ball.radius + Math.random() * 15;
            const size = Math.random() * 4 + 2;
            
            this.ctx.beginPath();
            this.ctx.arc(x, y, size, 0, Math.PI * 2);
            this.ctx.fill();
        }
    }
    
    drawScoreEffects() {
        // Add score popup effects when scoring
        if (this.score > this.lastScore) {
            this.lastScore = this.score;
            // Score popup effect would go here
        }
    }
}

// Initialize game when page loads
document.addEventListener('DOMContentLoaded', () => {
    const game = new BallGame();
}); 