const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

const TILE_SIZE = 50;
const COLS = canvas.width / TILE_SIZE;
const ROWS = canvas.height / TILE_SIZE;

const PATH_COLOR = 'rgba(74, 74, 74, 0.5)';
const GRID_COLOR = 'rgba(255,255,255,0.1)';
const START_COLOR = '#e74c3c';
const END_COLOR = '#3498db';

const PATHS = [
    [
        { x: 0, y: 4 },
        { x: 1, y: 4 },
        { x: 2, y: 4 },
        { x: 3, y: 4 },
        { x: 3, y: 3 },
        { x: 3, y: 2 },
        { x: 4, y: 2 },
        { x: 5, y: 2 },
        { x: 6, y: 2 },
        { x: 7, y: 2 },
        { x: 7, y: 3 },
        { x: 7, y: 4 },
        { x: 7, y: 5 },
        { x: 7, y: 6 },
        { x: 8, y: 6 },
        { x: 9, y: 6 },
        { x: 10, y: 6 },
        { x: 10, y: 5 },
        { x: 10, y: 4 },
        { x: 11, y: 4 },
        { x: 12, y: 4 },
        { x: 13, y: 4 },
        { x: 13, y: 5 },
        { x: 13, y: 6 },
        { x: 13, y: 7 },
        { x: 14, y: 7 },
        { x: 15, y: 7 },
        { x: 16, y: 7 },
        { x: 16, y: 6 },
        { x: 16, y: 5 },
        { x: 17, y: 5 },
        { x: 18, y: 5 },
        { x: 19, y: 5 }
    ],
    [
        { x: 0, y: 9 },
        { x: 1, y: 9 },
        { x: 2, y: 9 },
        { x: 3, y: 9 },
        { x: 4, y: 9 },
        { x: 4, y: 8 },
        { x: 4, y: 7 },
        { x: 5, y: 7 },
        { x: 6, y: 7 },
        { x: 7, y: 7 },
        { x: 8, y: 7 },
        { x: 8, y: 8 },
        { x: 8, y: 9 },
        { x: 9, y: 9 },
        { x: 10, y: 9 },
        { x: 11, y: 9 },
        { x: 11, y: 8 },
        { x: 11, y: 7 },
        { x: 12, y: 7 },
        { x: 13, y: 7 },
        { x: 14, y: 7 },
        { x: 14, y: 8 },
        { x: 14, y: 9 },
        { x: 15, y: 9 },
        { x: 16, y: 9 },
        { x: 17, y: 9 },
        { x: 18, y: 9 },
        { x: 19, y: 9 }
    ]
];

const TOWER_TYPES = {
    basic: { cost: 50, damage: 40, range: 120, fireRate: 1000, name: '01', sellPrice: 25, type: 'single' },
    fast: { cost: 75, damage: 20, range: 100, fireRate: 500, name: '02', sellPrice: 37, type: 'single' },
    sniper: { cost: 100, damage: 100, range: 180, fireRate: 2000, name: '03', sellPrice: 50, type: 'single' },
    splash: { cost: 150, damage: 70, range: 100, fireRate: 1500, name: '04', sellPrice: 75, type: 'splash', splashRadius: 50 },
    melee: { cost: 80, damage: 50, range: 30, fireRate: 800, name: '05', sellPrice: 40, type: 'melee', blockCapacity: 3, blockRadius: 25 }
};

const ENEMY_STATS_BASE = {
    normal: { health: 80, speed: 0.45, reward: 12, name: '01', color: '#e74c3c' },
    fast: { health: 30, speed: 0.75, reward: 15, name: '02', color: '#f39c12' },
    tank: { health: 200, speed: 0.2, reward: 40, name: '03', color: '#9b59b6' },
    boss: { health: 500, speed: 0.15, reward: 100, name: '04', color: '#c0392b' }
};

const SPEED_MULTIPLIERS = {
    slow: 0.6,
    normal: 1.0,
    fast: 1.5
};

let currentSpeedMultiplier = 1.0;

let gold = 200;
let lives = 20;
let wave = 1;
let gameRunning = false;
let gamePaused = false;
let selectedTower = null;
let enemies = [];
let towers = [];
let bullets = [];
let spawnTimer = 0;
let spawnInterval = 2000;
let currentPathIndex = 0;

let enemyImages = {};
let towerImages = {};
let backgroundImage = null;

let goldDisplay = document.getElementById('gold');
let livesDisplay = document.getElementById('lives');
let waveDisplay = document.getElementById('wave');
let speedSelect = document.getElementById('speed-select');
let startBtn = document.getElementById('start-btn');
let pauseBtn = document.getElementById('pause-btn');
let startGameBtn = document.getElementById('startGameBtn');
let startContainer = document.getElementById('startContainer');
let gameContainer = document.getElementById('gameContainer');
let gameOverContainer = document.getElementById('gameOverContainer');
let finalWaveDisplay = document.getElementById('finalWave');
let finalGoldDisplay = document.getElementById('finalGold');
let finalLivesDisplay = document.getElementById('finalLives');
let restartBtn = document.getElementById('restartBtn');
let backToMenuBtn = document.getElementById('backToMenuBtn');

const TOWER_TYPE_MAP = {
    basic: '01',
    fast: '02',
    sniper: '03',
    splash: '04',
    melee: '05'
};

const ENEMY_TYPE_MAP = {
    normal: '01',
    fast: '02',
    tank: '03'
};

async function loadImages() {
    const enemyTypes = ['normal', 'fast', 'tank'];
    const towerTypes = ['basic', 'fast', 'sniper', 'splash', 'melee'];
    let loadedCount = 0;
    let totalCount = enemyTypes.length + towerTypes.length + 1;

    console.log('开始加载图片资源...');

    for (const type of enemyTypes) {
        const numName = ENEMY_TYPE_MAP[type] || type;
        let img = await loadImage(`assets/enemies/${numName}.png`);
        
        if (!img) {
            img = await loadImage(`assets/enemies/${type}.png`);
        }
        
        enemyImages[type] = img;
        if (img) {
            console.log(`✓ 敌人图片加载成功: ${type} -> ${numName}.png`);
        } else {
            console.log(`✗ 敌人图片加载失败，使用默认图标: ${type}`);
        }
        loadedCount++;
        console.log(`加载进度: ${loadedCount}/${totalCount}`);
    }

    for (const type of towerTypes) {
        const numName = TOWER_TYPE_MAP[type] || type;
        let img = await loadImage(`assets/towers/${numName}.png`);
        
        if (!img) {
            img = await loadImage(`assets/towers/${type}.png`);
        }
        
        towerImages[type] = img;
        if (img) {
            console.log(`✓ 炮台图片加载成功: ${type} -> ${numName}.png`);
        } else {
            console.log(`✗ 炮台图片加载失败，使用默认图标: ${type}`);
        }
        loadedCount++;
        console.log(`加载进度: ${loadedCount}/${totalCount}`);
    }

    const bgImg = await loadImage('assets/background.png');
    backgroundImage = bgImg;
    if (bgImg) {
        console.log('✓ 背景图片加载成功: background.png');
    } else {
        console.log('✗ 背景图片加载失败，使用默认背景');
    }
    loadedCount++;
    console.log(`加载进度: ${loadedCount}/${totalCount}`);

    console.log('图片资源加载完成！');
}

function loadImage(src) {
    return new Promise((resolve) => {
        const img = new Image();
        img.crossOrigin = 'anonymous';
        img.onload = () => {
            console.log(`图片加载成功: ${src}`);
            resolve(img);
        };
        img.onerror = (error) => {
            console.warn(`图片加载失败: ${src}`, error.message);
            resolve(null);
        };
        img.onabort = () => {
            console.warn(`图片加载被中止: ${src}`);
            resolve(null);
        };
        img.src = src;
    });
}

function isPathTile(col, row) {
    return PATHS.some(path => path.some(coord => coord.x === col && coord.y === row));
}

function getTileCenter(col, row) {
    return {
        x: col * TILE_SIZE + TILE_SIZE / 2,
        y: row * TILE_SIZE + TILE_SIZE / 2
    };
}

class Enemy {
    constructor(type = 'normal') {
        this.type = type;
        this.pathIndex = 0;
        this.pathId = currentPathIndex;
        currentPathIndex = (currentPathIndex + 1) % PATHS.length;
        this.setStats(type);
        this.updatePosition();
        this.maxHealth = this.health;
        this.image = enemyImages[type] || null;
    }

    setStats(type) {
        const baseStats = ENEMY_STATS_BASE[type] || ENEMY_STATS_BASE.normal;
        this.health = baseStats.health;
        this.speed = baseStats.speed * currentSpeedMultiplier;
        this.reward = baseStats.reward;
        this.color = baseStats.color || '#e74c3c';
        this.name = baseStats.name || '03';
    }

    updatePosition() {
        const path = PATHS[this.pathId];
        const coord = path[this.pathIndex];
        this.x = coord.x * TILE_SIZE + TILE_SIZE / 2;
        this.y = coord.y * TILE_SIZE + TILE_SIZE / 2;
    }

    update() {
        const path = PATHS[this.pathId];
        if (this.pathIndex >= path.length - 1) {
            lives--;
            livesDisplay.textContent = lives;
            if (lives <= 0) {
                showGameOver();
            }
            return false;
        }

        if (this.blockedBy) {
            const tower = towers.find(t => t.type === this.blockedBy.type && t.col === this.blockedBy.col && t.row === this.blockedBy.row);
            if (!tower || !tower.blockedEnemies.includes(this)) {
                this.blockedBy = null;
            } else {
                return true;
            }
        }

        const target = path[this.pathIndex + 1];
        const targetX = target.x * TILE_SIZE + TILE_SIZE / 2;
        const targetY = target.y * TILE_SIZE + TILE_SIZE / 2;

        const dx = targetX - this.x;
        const dy = targetY - this.y;
        const dist = Math.sqrt(dx * dx + dy * dy);

        if (dist < this.speed) {
            this.pathIndex++;
            this.updatePosition();
        } else {
            this.x += (dx / dist) * this.speed;
            this.y += (dy / dist) * this.speed;
        }

        return true;
    }

    draw() {
        if (this.image) {
            ctx.drawImage(this.image, this.x - 28, this.y - 28, 56, 56);
        } else {
            ctx.beginPath();
            ctx.arc(this.x, this.y, 18, 0, Math.PI * 2);
            ctx.fillStyle = this.color;
            ctx.fill();
            ctx.strokeStyle = '#fff';
            ctx.lineWidth = 3;
            ctx.stroke();
        }

        ctx.fillStyle = '#333';
        ctx.fillRect(this.x - 10, this.y - 18, 20, 4);
        ctx.fillStyle = '#27ae60';
        ctx.fillRect(this.x - 10, this.y - 18, 20 * (this.health / this.maxHealth), 4);
    }
}

class Tower {
    constructor(col, row, type) {
        this.col = col;
        this.row = row;
        this.type = type;
        const stats = TOWER_TYPES[type];
        this.damage = stats.damage;
        this.range = stats.range;
        this.fireRate = stats.fireRate;
        this.name = stats.name;
        this.sellPrice = stats.sellPrice;
        this.towerType = stats.type;
        this.splashRadius = stats.splashRadius || 0;
        this.blockCapacity = stats.blockCapacity || 0;
        this.blockRadius = stats.blockRadius || 0;
        this.lastFired = 0;
        this.target = null;
        this.blockedEnemies = [];
        this.image = towerImages[type] || null;

        const pos = getTileCenter(col, row);
        this.x = pos.x;
        this.y = pos.y;
    }

    findTarget() {
        if (this.towerType === 'melee') {
            this.findBlockableEnemies();
            return;
        }

        let closestEnemy = null;
        let closestDist = Infinity;

        for (const enemy of enemies) {
            const dx = enemy.x - this.x;
            const dy = enemy.y - this.y;
            const dist = Math.sqrt(dx * dx + dy * dy);

            if (dist <= this.range && dist < closestDist) {
                closestDist = dist;
                closestEnemy = enemy;
            }
        }

        this.target = closestEnemy;
    }

    findBlockableEnemies() {
        this.blockedEnemies = enemies.filter(enemy => {
            const dx = enemy.x - this.x;
            const dy = enemy.y - this.y;
            const dist = Math.sqrt(dx * dx + dy * dy);
            return dist <= this.blockRadius && !enemy.blockedBy;
        }).slice(0, this.blockCapacity);

        this.blockedEnemies.forEach(enemy => {
            enemy.blockedBy = this;
        });
    }

    shoot(currentTime) {
        if (currentTime - this.lastFired < this.fireRate) return;

        if (this.towerType === 'splash' && this.target) {
            bullets.push(new SplashBullet(this.x, this.y, this.target, this.damage, this.splashRadius));
            this.lastFired = currentTime;
        } else if (this.towerType === 'melee') {
            this.blockedEnemies.forEach(enemy => {
                enemy.health -= this.damage;
                if (enemy.health <= 0) {
                    gold += enemy.reward;
                    goldDisplay.textContent = gold;
                    enemies = enemies.filter(e => e !== enemy);
                }
            });
            this.blockedEnemies = this.blockedEnemies.filter(e => e.health > 0);
            this.lastFired = currentTime;
        } else if (this.target) {
            bullets.push(new Bullet(this.x, this.y, this.target, this.damage));
            this.lastFired = currentTime;
        }
    }

    update(currentTime) {
        this.findTarget();
        this.shoot(currentTime);
    }

    draw() {
        if (this.image) {
            ctx.drawImage(this.image, this.x - 32, this.y - 32, 64, 64);
        } else {
            const colors = { 
                basic: '#4a90d9', 
                fast: '#f39c12', 
                sniper: '#9b59b6',
                splash: '#e74c3c',
                melee: '#2ecc71'
            };
            const color = colors[this.type] || '#4a90d9';
            
            ctx.beginPath();
            ctx.arc(this.x, this.y, 22, 0, Math.PI * 2);
            ctx.fillStyle = color;
            ctx.fill();
            ctx.strokeStyle = '#fff';
            ctx.lineWidth = 3;
            ctx.stroke();

            if (this.towerType === 'splash') {
                ctx.beginPath();
                ctx.arc(this.x, this.y, 10, 0, Math.PI * 2);
                ctx.fillStyle = '#fff';
                ctx.fill();
            } else if (this.towerType === 'melee') {
                ctx.beginPath();
                ctx.moveTo(this.x - 14, this.y - 14);
                ctx.lineTo(this.x + 14, this.y + 14);
                ctx.moveTo(this.x + 14, this.y - 14);
                ctx.lineTo(this.x - 14, this.y + 14);
                ctx.strokeStyle = '#fff';
                ctx.lineWidth = 3;
                ctx.stroke();
            } else {
                ctx.beginPath();
                ctx.moveTo(this.x, this.y - 14);
                ctx.lineTo(this.x, this.y - 28);
                ctx.strokeStyle = '#fff';
                ctx.lineWidth = 4;
                ctx.stroke();
            }
        }

        if (selectedTower === this.type) {
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.range, 0, Math.PI * 2);
            ctx.strokeStyle = 'rgba(0, 255, 136, 0.3)';
            ctx.lineWidth = 2;
            ctx.stroke();
        }

        if (this.towerType === 'melee' && selectedTower === this.type) {
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.blockRadius, 0, Math.PI * 2);
            ctx.strokeStyle = 'rgba(255, 100, 100, 0.3)';
            ctx.lineWidth = 2;
            ctx.stroke();
        }
    }
}

class Bullet {
    constructor(x, y, target, damage) {
        this.x = x;
        this.y = y;
        this.target = target;
        this.damage = damage;
        this.speed = 10;
    }

    update() {
        if (!this.target || this.target.health <= 0) {
            return false;
        }

        const dx = this.target.x - this.x;
        const dy = this.target.y - this.y;
        const dist = Math.sqrt(dx * dx + dy * dy);

        if (dist < 6) {
            this.target.health -= this.damage;
            if (this.target.health <= 0) {
                gold += this.target.reward;
                goldDisplay.textContent = gold;
                enemies = enemies.filter(e => e !== this.target);
            }
            return false;
        }

        this.x += (dx / dist) * this.speed;
        this.y += (dy / dist) * this.speed;
        return true;
    }

    draw() {
        ctx.beginPath();
        ctx.arc(this.x, this.y, 6, 0, Math.PI * 2);
        ctx.fillStyle = '#ffd700';
        ctx.fill();
        ctx.strokeStyle = '#fff';
        ctx.lineWidth = 2;
        ctx.stroke();
    }
}

class SplashBullet {
    constructor(x, y, target, damage, splashRadius) {
        this.x = x;
        this.y = y;
        this.target = target;
        this.damage = damage;
        this.splashRadius = splashRadius;
        this.speed = 8;
        this.exploded = false;
    }

    update() {
        if (!this.target || this.target.health <= 0) {
            return false;
        }

        const dx = this.target.x - this.x;
        const dy = this.target.y - this.y;
        const dist = Math.sqrt(dx * dx + dy * dy);

        if (dist < 8 || this.exploded) {
            enemies.forEach(enemy => {
                const edx = enemy.x - this.target.x;
                const edy = enemy.y - this.target.y;
                const eDist = Math.sqrt(edx * edx + edy * edy);
                
                if (eDist <= this.splashRadius) {
                    enemy.health -= this.damage;
                    if (enemy.health <= 0) {
                        gold += enemy.reward;
                        goldDisplay.textContent = gold;
                    }
                }
            });
            
            enemies = enemies.filter(e => e.health > 0);
            return false;
        }

        this.x += (dx / dist) * this.speed;
        this.y += (dy / dist) * this.speed;
        return true;
    }

    draw() {
        ctx.beginPath();
        ctx.arc(this.x, this.y, 8, 0, Math.PI * 2);
        ctx.fillStyle = '#e74c3c';
        ctx.fill();
        ctx.strokeStyle = '#fff';
        ctx.lineWidth = 2;
        ctx.stroke();
    }
}

function drawGrid() {
    ctx.strokeStyle = GRID_COLOR;
    ctx.lineWidth = 1;

    for (let x = 0; x <= canvas.width; x += TILE_SIZE) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, canvas.height);
        ctx.stroke();
    }

    for (let y = 0; y <= canvas.height; y += TILE_SIZE) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(canvas.width, y);
        ctx.stroke();
    }
}

function drawPath() {
    ctx.fillStyle = PATH_COLOR;
    PATHS.forEach(path => {
        path.forEach(coord => {
            ctx.fillRect(coord.x * TILE_SIZE, coord.y * TILE_SIZE, TILE_SIZE, TILE_SIZE);
        });
    });

    ctx.strokeStyle = '#333';
    ctx.lineWidth = 2;
    PATHS.forEach(path => {
        for (let i = 0; i < path.length - 1; i++) {
            const from = getTileCenter(path[i].x, path[i].y);
            const to = getTileCenter(path[i + 1].x, path[i + 1].y);
            ctx.beginPath();
            ctx.moveTo(from.x, from.y);
            ctx.lineTo(to.x, to.y);
            ctx.stroke();
        }
    });
}

function drawStartEndPoints() {
    PATHS.forEach(path => {
        const start = path[0];
        const end = path[path.length - 1];
        
        ctx.fillStyle = START_COLOR;
        ctx.beginPath();
        ctx.arc(start.x * TILE_SIZE + TILE_SIZE / 2, start.y * TILE_SIZE + TILE_SIZE / 2, 10, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#fff';
        ctx.lineWidth = 2;
        ctx.stroke();

        ctx.fillStyle = END_COLOR;
        ctx.beginPath();
        ctx.arc(end.x * TILE_SIZE + TILE_SIZE / 2, end.y * TILE_SIZE + TILE_SIZE / 2, 10, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#fff';
        ctx.lineWidth = 2;
        ctx.stroke();
    });
}

function spawnEnemy() {
    const types = ['normal', 'fast', 'tank'];
    const weights = [0.6, 0.25, 0.15];
    const rand = Math.random();
    let type = 'normal';
    let cumulative = 0;
    
    for (let i = 0; i < types.length; i++) {
        cumulative += weights[i];
        if (rand < cumulative) {
            type = types[i];
            break;
        }
    }

    enemies.push(new Enemy(type));
}

function update() {
    if (!gameRunning) return;

    enemies = enemies.filter(enemy => enemy.update());
    bullets = bullets.filter(bullet => bullet.update());

    if (!gamePaused) {
        const currentTime = Date.now();
        for (const tower of towers) {
            tower.update(currentTime);
        }

        spawnTimer += 16;
        if (spawnTimer >= spawnInterval) {
            spawnEnemy();
            spawnTimer = 0;
        }
    }
}

function draw() {
    if (backgroundImage) {
        ctx.drawImage(backgroundImage, 0, 0, canvas.width, canvas.height);
    } else {
        ctx.fillStyle = '#2a2a3e';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
    }

    drawPath();
    drawStartEndPoints();
    drawGrid();

    for (const tower of towers) {
        tower.draw();
    }

    for (const enemy of enemies) {
        enemy.draw();
    }

    for (const bullet of bullets) {
        bullet.draw();
    }

    if (selectedTower) {
        ctx.fillStyle = 'rgba(0, 255, 136, 0.1)';
        for (let row = 0; row < ROWS; row++) {
            for (let col = 0; col < COLS; col++) {
                if (!isPathTile(col, row)) {
                    const hasTower = towers.some(t => t.col === col && t.row === row);
                    if (!hasTower) {
                        ctx.fillRect(col * TILE_SIZE, row * TILE_SIZE, TILE_SIZE, TILE_SIZE);
                    }
                }
            }
        }
    }
}

function gameLoop() {
    update();
    draw();
    requestAnimationFrame(gameLoop);
}

function showGameOver() {
    gameRunning = false;
    gameContainer.style.display = 'none';
    gameOverContainer.style.display = 'flex';
    finalWaveDisplay.textContent = wave;
    finalGoldDisplay.textContent = gold;
    finalLivesDisplay.textContent = lives;
}

function resetGame() {
    gold = 200;
    lives = 20;
    wave = 1;
    enemies = [];
    towers = [];
    bullets = [];
    spawnTimer = 0;
    spawnInterval = 2000;
    currentPathIndex = 0;

    goldDisplay.textContent = gold;
    livesDisplay.textContent = lives;
    waveDisplay.textContent = wave;
}

canvas.addEventListener('click', (e) => {
    if (!gameRunning) return;

    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const col = Math.floor(x / TILE_SIZE);
    const row = Math.floor(y / TILE_SIZE);

    if (selectedTower) {
        const towerType = TOWER_TYPES[selectedTower];
        const isMelee = towerType && towerType.type === 'melee';
        
        if (isMelee || !isPathTile(col, row)) {
            const hasTower = towers.some(t => t.col === col && t.row === row);
            if (!hasTower) {
                const cost = towerType.cost;
                if (gold >= cost) {
                    gold -= cost;
                    goldDisplay.textContent = gold;
                    towers.push(new Tower(col, row, selectedTower));
                }
            }
        }
    }
});

canvas.addEventListener('contextmenu', (e) => {
    e.preventDefault();
    if (!gameRunning) return;

    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const col = Math.floor(x / TILE_SIZE);
    const row = Math.floor(y / TILE_SIZE);

    const towerIndex = towers.findIndex(t => t.col === col && t.row === row);
    if (towerIndex !== -1) {
        const tower = towers[towerIndex];
        gold += tower.sellPrice;
        goldDisplay.textContent = gold;
        towers.splice(towerIndex, 1);
    }
});

document.querySelectorAll('.tower-item').forEach(item => {
    item.addEventListener('click', () => {
        if (!gameRunning) return;
        
        const type = item.dataset.type;
        if (selectedTower === type) {
            selectedTower = null;
            item.classList.remove('selected');
        } else {
            document.querySelectorAll('.tower-item').forEach(i => i.classList.remove('selected'));
            selectedTower = type;
            item.classList.add('selected');
        }
    });
});

document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
        selectedTower = null;
        document.querySelectorAll('.tower-item').forEach(i => i.classList.remove('selected'));
    }
});

speedSelect.addEventListener('change', () => {
    currentSpeedMultiplier = SPEED_MULTIPLIERS[speedSelect.value] || 1.0;
});

startBtn.addEventListener('click', () => {
    if (!gameRunning) {
        resetGame();
        gameRunning = true;
        gamePaused = false;
        startBtn.textContent = '重新开始';
        pauseBtn.textContent = '暂停';
    }
});

pauseBtn.addEventListener('click', () => {
    if (gameRunning) {
        gamePaused = !gamePaused;
        pauseBtn.textContent = gamePaused ? '继续' : '暂停';
    }
});

startGameBtn.addEventListener('click', () => {
    startContainer.style.display = 'none';
    gameContainer.style.display = 'block';
});

restartBtn.addEventListener('click', () => {
    gameOverContainer.style.display = 'none';
    gameContainer.style.display = 'block';
    resetGame();
    gameRunning = true;
    gamePaused = false;
    startBtn.textContent = '重新开始';
    pauseBtn.textContent = '暂停';
});

backToMenuBtn.addEventListener('click', () => {
    gameOverContainer.style.display = 'none';
    startContainer.style.display = 'flex';
});

loadImages().then(() => {
    gameLoop();
});