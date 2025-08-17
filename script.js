class GameOfLife {
    constructor() {
        this.calculateGridSize();
        this.grid = this.createEmptyGrid();
        this.isRunning = false;
        this.generation = 0;
        this.speed = 200;
        this.intervalId = null;

        this.initializeDOM();
        this.setupEventListeners();
        this.renderGrid();

        // Recalculate size on window resize
        window.addEventListener('resize', () => {
            if (!this.isRunning) {
                this.calculateGridSize();
                this.grid = this.createEmptyGrid();
                this.generation = 0;
                this.renderGrid();
            }
        });
    }

    calculateGridSize() {
        // Calculate optimal grid size based on screen size
        const containerWidth = Math.min(window.innerWidth - 100, 800); // Maximum 800px
        const containerHeight = Math.min(window.innerHeight - 300, 600); // Leave space for controls

        const cellSize = 20; // Size of one cell
        const gap = 1; // Gap between cells

        this.cols = Math.floor((containerWidth - 20) / (cellSize + gap)); // 20px for padding
        this.rows = Math.floor((containerHeight - 20) / (cellSize + gap));

        // Minimum sizes
        this.cols = Math.max(this.cols, 15);
        this.rows = Math.max(this.rows, 15);

        // Maximum sizes for performance
        this.cols = Math.min(this.cols, 50);
        this.rows = Math.min(this.rows, 40);
    }

    createEmptyGrid() {
        return Array(this.rows).fill().map(() => Array(this.cols).fill(false));
    }

    initializeDOM() {
        this.gameBoard = document.getElementById('gameBoard');
        this.startStopBtn = document.getElementById('startStopBtn');
        this.clearBtn = document.getElementById('clearBtn');
        this.randomBtn = document.getElementById('randomBtn');
        this.speedSlider = document.getElementById('speedSlider');
        this.speedValue = document.querySelector('.speed-value');
        this.generationDisplay = document.getElementById('generation');
        this.aliveCellsDisplay = document.getElementById('aliveCells');
    }

    setupEventListeners() {
        this.startStopBtn.addEventListener('click', () => this.toggleGame());
        this.clearBtn.addEventListener('click', () => this.clear());
        this.randomBtn.addEventListener('click', () => this.randomize());
        this.speedSlider.addEventListener('input', (e) => {
            // Invert: slider 50-1000, but left should be fast (50ms), right should be slow (1000ms)
            const sliderValue = parseInt(e.target.value);
            this.speed = 1050 - sliderValue; // Left (50) → 1000ms, Right (1000) → 50ms
            this.speedValue.textContent = this.speed + 'ms';
            if (this.isRunning) {
                this.pause();
                this.start();
            }
        });

        // Initialize speed display
        this.speed = 1050 - parseInt(this.speedSlider.value);
        this.speedValue.textContent = this.speed + 'ms';
    }

    renderGrid() {
        this.gameBoard.innerHTML = '';

        // Update CSS grid
        this.gameBoard.style.gridTemplateColumns = `repeat(${this.cols}, 20px)`;
        this.gameBoard.style.gridTemplateRows = `repeat(${this.rows}, 20px)`;

        for (let row = 0; row < this.rows; row++) {
            for (let col = 0; col < this.cols; col++) {
                const cell = document.createElement('div');
                cell.className = 'cell';
                cell.dataset.row = row;
                cell.dataset.col = col;

                if (this.grid[row][col]) {
                    cell.classList.add('alive');
                }

                cell.addEventListener('click', () => this.toggleCell(row, col));
                this.gameBoard.appendChild(cell);
            }
        }

        this.updateInfo();
    }

    toggleCell(row, col) {
        if (!this.isRunning) {
            this.grid[row][col] = !this.grid[row][col];
            this.renderGrid();
        }
    }

    countNeighbors(row, col) {
        let count = 0;

        for (let i = -1; i <= 1; i++) {
            for (let j = -1; j <= 1; j++) {
                if (i === 0 && j === 0) continue;

                const newRow = row + i;
                const newCol = col + j;

                if (newRow >= 0 && newRow < this.rows &&
                    newCol >= 0 && newCol < this.cols) {
                    if (this.grid[newRow][newCol]) {
                        count++;
                    }
                }
            }
        }

        return count;
    }

    nextGeneration() {
        const newGrid = this.createEmptyGrid();

        for (let row = 0; row < this.rows; row++) {
            for (let col = 0; col < this.cols; col++) {
                const neighbors = this.countNeighbors(row, col);
                const isAlive = this.grid[row][col];

                if (isAlive) {
                    // Living cell survives with 2 or 3 neighbors
                    newGrid[row][col] = neighbors === 2 || neighbors === 3;
                } else {
                    // Dead cell comes alive with 3 neighbors
                    newGrid[row][col] = neighbors === 3;
                }
            }
        }

        this.grid = newGrid;
        this.generation++;
        this.renderGrid();
    }

    toggleGame() {
        if (this.isRunning) {
            this.pause();
        } else {
            this.start();
        }
    }

    start() {
        if (!this.isRunning) {
            this.isRunning = true;
            this.startStopBtn.textContent = 'STOP';
            this.startStopBtn.style.background = '#ff3300';
            this.startStopBtn.style.color = '#fff';
            this.startStopBtn.style.borderColor = '#ff3300';
            this.startStopBtn.style.boxShadow = '0 0 15px #ff3300';

            this.intervalId = setInterval(() => {
                this.nextGeneration();
            }, this.speed);
        }
    }

    pause() {
        if (this.isRunning) {
            this.isRunning = false;
            this.startStopBtn.textContent = 'START';
            this.startStopBtn.style.background = '#000';
            this.startStopBtn.style.color = '#00ff00';
            this.startStopBtn.style.borderColor = '#00ff00';
            this.startStopBtn.style.boxShadow = 'none';

            if (this.intervalId) {
                clearInterval(this.intervalId);
                this.intervalId = null;
            }
        }
    }

    clear() {
        this.pause();
        this.grid = this.createEmptyGrid();
        this.generation = 0;
        this.renderGrid();
    }

    randomize() {
        this.pause();
        this.grid = this.createEmptyGrid();

        // Fill randomly about 30% of cells
        for (let row = 0; row < this.rows; row++) {
            for (let col = 0; col < this.cols; col++) {
                this.grid[row][col] = Math.random() < 0.3;
            }
        }

        this.generation = 0;
        this.renderGrid();
    }

    updateInfo() {
        this.generationDisplay.textContent = this.generation;

        let aliveCount = 0;
        for (let row = 0; row < this.rows; row++) {
            for (let col = 0; col < this.cols; col++) {
                if (this.grid[row][col]) {
                    aliveCount++;
                }
            }
        }

        this.aliveCellsDisplay.textContent = aliveCount;
    }
}

// Initialize game on page load
document.addEventListener('DOMContentLoaded', () => {
    new GameOfLife();
});