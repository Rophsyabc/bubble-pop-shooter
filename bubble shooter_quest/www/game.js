const CONFIG = {
    BUBBLE_RADIUS: 18,
    GRID_ROWS: 60,
    GRID_COLS: 10,
    COLORS: ['#FF0055', '#00FF44', '#00CCFF', '#FFCC00', '#CC00FF', '#FF9900'],
    MAX_MOVES: 35,
    SCORE_PER_POP: 100,
    WIN_SCORE: 5000
};

let gameState = {
    coins: 1000,
    currentLevel: 1,
    levelsCleared: 0,
    stars: 0,
    bestScore: 0,
    totalPopped: 0,
    powerups: { bomb: 3, aim: 3, rainbow: 2 },
    settings: { sfx: true, music: true, vibe: true, aimGuide: true, anim: true },
    lastSpin: 0
};

let gameLoop = {
    moves: 0,
    score: 0,
    grid: [],
    currentBubble: null,
    nextBubble: null,
    isShooting: false,
    activePowerup: null,
    canvas: null,
    ctx: null,
    width: 0,
    height: 0,
    mouse: { x: 0, y: 0 },
    particles: [],
    animations: [],
    combo: 0,
    launcherAngle: 0,
    launcherRecoil: 0,
    shake: 0,
    muzzleFlash: 0,
    dangerPulse: 0
};

// --- INITIALIZATION ---
window.onload = () => {
    loadState();
    updateUI();
    renderMap();
    initGame();
    AdManager.init();
    showScreen('screen-menu');
};

function loadState() {
    const saved = localStorage.getItem('bubblePopState');
    if (saved) gameState = JSON.parse(saved);
}

function saveState() {
    localStorage.setItem('bubblePopState', JSON.stringify(gameState));
}

function updateUI() {
    const coinElements = ['menu-coins', 'map-coins', 'game-coins', 'shop-coins', 'profile-coins'];
    coinElements.forEach(id => {
        const el = document.getElementById(id);
        if (el) el.innerText = gameState.coins.toLocaleString();
    });
    
    const elements = {
        'profile-lv': gameState.currentLevel,
        'pstat-levels': gameState.levelsCleared,
        'pstat-score': gameState.bestScore,
        'pstat-stars': gameState.stars,
        'pstat-bubbles': gameState.totalPopped,
        'cnt-bomb': gameState.powerups.bomb,
        'cnt-aim': gameState.powerups.aim,
        'cnt-rainbow': gameState.powerups.rainbow
    };

    for (let id in elements) {
        const el = document.getElementById(id);
        if (el) el.innerText = elements[id];
    }
}

// --- SCREEN MANAGEMENT ---
function showScreen(screenId) {
    document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
    const targetScreen = document.getElementById(screenId);
    if (targetScreen) targetScreen.classList.add('active');
    
    if (screenId === 'screen-game') {
        setTimeout(() => {
            handleResize();
            startLevel(gameState.currentLevel);
        }, 100);
    }
    if (screenId === 'screen-leaderboard') {
        renderLeaderboard('friends');
    }
}

// --- LEADERBOARD SYSTEM ---
const lbData = {
    friends: [
        { name: "FoxPop", score: 42100, avatar: "🦊", rank: 2 },
        { name: "StarPop", score: 98450, avatar: "🦄", rank: 1 },
        { name: "BubbleGuru", score: 38900, avatar: "🐸", rank: 3 },
        { name: "PopKing", score: 35200, avatar: "🦁", rank: 4 },
        { name: "Aqua", score: 31000, avatar: "🐬", rank: 5 },
        { name: "SkyHigh", score: 28400, avatar: "🦅", rank: 6 }
    ],
    global: [
        { name: "MasterShot", score: 1254000, avatar: "👑", rank: 1 },
        { name: "ZenPopper", score: 984000, avatar: "🧘", rank: 2 },
        { name: "Speedy", score: 850000, avatar: "⚡", rank: 3 },
        { name: "DrBubble", score: 720000, avatar: "👨‍🔬", rank: 4 },
        { name: "Mystic", score: 640000, avatar: "🔮", rank: 5 },
        { name: "Gladiator", score: 590000, avatar: "⚔️", rank: 6 }
    ],
    weekly: [
        { name: "WeekPro", score: 154000, avatar: "🏆", rank: 1 },
        { name: "Luna", score: 132000, avatar: "🌙", rank: 2 },
        { name: "SunRay", score: 110000, avatar: "☀️", rank: 3 },
        { name: "Nova", score: 98000, avatar: "🌠", rank: 4 },
        { name: "Comet", score: 85000, avatar: "☄️", rank: 5 },
        { name: "Mars", score: 72000, avatar: "🔴", rank: 6 }
    ]
};

function switchTab(btn, type) {
    document.querySelectorAll('.lb-tab').forEach(t => t.classList.remove('active'));
    btn.classList.add('active');
    renderLeaderboard(type);
}

function renderLeaderboard(type) {
    const list = document.getElementById('lb-list');
    if (!list) return;
    list.innerHTML = '';
    
    const data = lbData[type];
    const top3 = data.slice(0, 3);
    const others = data.slice(3);

    // Update Podium
    const podiumItems = document.querySelectorAll('.podium-item');
    if (podiumItems.length === 3) {
        // First (index 1 in DOM), Second (0), Third (2)
        const order = [1, 0, 2]; 
        const podiumData = [top3[0], top3[1], top3[2]];
        
        order.forEach((domIdx, dataIdx) => {
            const p = podiumItems[domIdx];
            const d = podiumData[dataIdx];
            p.querySelector('.podium-avatar').innerText = d.avatar;
            p.querySelector('.podium-name').innerText = d.name;
            p.querySelector('.podium-score').innerText = d.score.toLocaleString();
        });
    }

    // Update List
    others.forEach(p => {
        const row = document.createElement('div');
        row.className = 'lb-row';
        row.innerHTML = `
            <span class="lb-rank">#${p.rank}</span>
            <div class="lb-avatar">${p.avatar}</div>
            <span class="lb-name">${p.name}</span>
            <span class="lb-score">${p.score.toLocaleString()}</span>
        `;
        list.appendChild(row);
    });

    const pScore = document.getElementById('player-lb-score');
    if (pScore) pScore.innerText = gameState.bestScore.toLocaleString();
}

function handleResize() {
    if (!gameLoop.canvas) return;
    const container = gameLoop.canvas.parentElement;
    if (!container) return;
    
    gameLoop.width = container.clientWidth || window.innerWidth;
    gameLoop.height = container.clientHeight || window.innerHeight;
    
    // Calculate radius based on width first
    const padding = 10;
    let radius = Math.floor((gameLoop.width - padding) / (CONFIG.GRID_COLS * 2));
    
    // CAP the size so it never takes up more than 40% of the screen height
    const maxHeight = (gameLoop.height * 0.4) / (6 * 1.7); // Based on 6 rows
    radius = Math.min(radius, maxHeight, 22); // Max radius of 22px
    
    CONFIG.BUBBLE_RADIUS = radius;
    
    gameLoop.canvas.width = gameLoop.width;
    gameLoop.canvas.height = gameLoop.height;
}

function toast(msg) {
    const t = document.getElementById('toast');
    if (!t) return;
    t.innerText = msg;
    t.classList.add('show');
    setTimeout(() => t.classList.remove('show'), 2000);
}

// --- MAP SYSTEM ---
function renderMap() {
    const path = document.getElementById('level-path');
    if (!path) return;
    path.innerHTML = '';
    for (let i = 1; i <= 500; i++) {
        const node = document.createElement('div');
        node.className = `level-node ${i < gameState.currentLevel ? 'completed' : i === gameState.currentLevel ? 'current' : 'locked'}`;
        node.innerHTML = `<span>${i}</span>`;
        if (i === gameState.currentLevel) node.innerHTML += `<div class="node-play">Play!</div>`;
        if (i <= gameState.levelsCleared) node.innerHTML += `<div class="node-stars"><span class="mso filled gold">star</span><span class="mso filled gold">star</span><span class="mso filled gold">star</span></div>`;
        
        node.onclick = () => {
            if (i <= gameState.currentLevel) {
                gameState.currentLevel = i;
                showScreen('screen-game');
            } else toast("Level Locked!");
        };
        path.appendChild(node);
    }
}

// --- GAME LOGIC ---
function initGame() {
    gameLoop.canvas = document.getElementById('game-canvas');
    if (!gameLoop.canvas) return;
    gameLoop.ctx = gameLoop.canvas.getContext('2d');
    window.addEventListener('resize', handleResize);
    handleResize();

    gameLoop.canvas.onmousemove = (e) => {
        const rect = gameLoop.canvas.getBoundingClientRect();
        gameLoop.mouse.x = e.clientX - rect.left;
        gameLoop.mouse.y = e.clientY - rect.top;
        gameLoop.launcherAngle = Math.atan2(gameLoop.mouse.y - (gameLoop.height - 80), gameLoop.mouse.x - (gameLoop.width / 2));
    };

    gameLoop.canvas.onclick = () => {
        if (!gameLoop.isShooting && gameLoop.currentBubble) shootBubble();
    };

    requestAnimationFrame(render);
}

function applyRegionTheme(lv) {
    const gameArea = document.querySelector('.game-area');
    if (!gameArea) return;
    
    if (lv <= 100) gameArea.style.background = 'radial-gradient(circle at center, #fef7ff, #ebdcff)';
    else if (lv <= 200) gameArea.style.background = 'radial-gradient(circle at center, #001e1e, #004f4f)';
    else if (lv <= 300) gameArea.style.background = 'radial-gradient(circle at center, #fff8e1, #f59e0b)';
    else gameArea.style.background = 'radial-gradient(circle at center, #1a1a1a, #4a148c)';
}

function startLevel(lv) {
    applyRegionTheme(lv);
    gameLoop.moves = Math.max(20, CONFIG.MAX_MOVES - Math.floor(lv / 15));
    gameLoop.score = 0;
    gameLoop.combo = 0;
    gameLoop.isShooting = false;
    gameLoop.grid = [];
    gameLoop.particles = [];
    gameLoop.animations = [];
    
    // Patterns based on screenshots
    const patterns = ['star_mega', 'heart_core', 'nested_triangles', 'zigzag_x', 'archway', 'diagonal_stripes'];
    const pattern = patterns[lv % patterns.length];

    for (let r = 0; r < CONFIG.GRID_ROWS; r++) {
        gameLoop.grid[r] = [];
        const cols = (r % 2 === 0) ? CONFIG.GRID_COLS : CONFIG.GRID_COLS - 1;
        const midC = CONFIG.GRID_COLS / 2;

        for (let c = 0; c < cols; c++) {
            let active = false;
            let colorIndex = (r + c) % CONFIG.COLORS.length;

            // FUSE EVERYTHING: Ensure the first 5 rows are always a solid mass
            if (r < 5) {
                active = true;
                
                if (pattern === 'star_mega') {
                    const dist = Math.hypot(r - 4, (c - midC) * 1.2);
                    const angle = Math.atan2(r - 4, c - midC);
                    const isStar = dist < (2.5 + 2.5 * Math.abs(Math.sin(angle * 2.5)));
                    if (isStar) {
                        colorIndex = Math.floor(dist) % 2; // Pulsing 2-color star core
                    } else {
                        // Hexagonal alignment for background
                        colorIndex = 2 + (Math.floor(r / 2 + c / 2) % 4);
                    }
                } 
                else if (pattern === 'heart_core') {
                    const x = (c - midC) * 0.5, y = (r - 4) * 0.5;
                    const heart = Math.pow(x*x + y*y - 1, 3) - x*x*y*y*y;
                    if (heart < 0) {
                        colorIndex = 0; // Solid Neon Pink Heart
                    } else {
                        // Diagonal 60-degree color alignment
                        colorIndex = 1 + (Math.floor(c + r * 0.5) % 5);
                    }
                }
                else if (pattern === 'nested_triangles') {
                    // Deep 3D-effect color bands
                    colorIndex = Math.floor(r / 2) % 6;
                }
                else if (pattern === 'zigzag_x') {
                    // Hex-grid honeycomb color blocks
                    colorIndex = (Math.floor(r / 3) + Math.floor(c / 3)) % 6;
                }
                else if (pattern === 'archway') {
                    // Vibrant neon spectrum rings
                    const dist = Math.hypot(r - 0, (c - midC) * 1.5);
                    colorIndex = Math.floor(dist) % 6;
                }
                else if (pattern === 'diagonal_stripes') {
                    // Perfect 45-degree vibrant stripes
                    colorIndex = (r + c) % 6;
                }
            }

            if (active) {
                const colorCount = Math.min(CONFIG.COLORS.length, 4 + Math.floor(lv / 50));
                gameLoop.grid[r][c] = { color: CONFIG.COLORS[colorIndex % colorCount], r, c };
            } else gameLoop.grid[r][c] = null;
        }
    }
    gameLoop.currentBubble = createBubble();
    gameLoop.nextBubble = createBubble();
    updateGameUI();
}

function createBubble() {
    return { color: CONFIG.COLORS[Math.floor(Math.random() * CONFIG.COLORS.length)], x: gameLoop.width / 2, y: gameLoop.height - 80, vx: 0, vy: 0, type: null };
}

function updateGameUI() {
    const ids = { 'moves-display': gameLoop.moves, 'score-display': gameLoop.score, 'score-target': CONFIG.WIN_SCORE, 'level-display': gameState.currentLevel };
    for (let id in ids) { const el = document.getElementById(id); if (el) el.innerText = ids[id].toLocaleString(); }
    const bar = document.getElementById('score-bar');
    if (bar) bar.style.width = Math.min((gameLoop.score / CONFIG.WIN_SCORE) * 100, 100) + '%';
}

function shootBubble() {
    if (gameLoop.moves <= 0 || !gameLoop.currentBubble) return;
    const dx = gameLoop.mouse.x - gameLoop.currentBubble.x, dy = gameLoop.mouse.y - gameLoop.currentBubble.y, angle = Math.atan2(dy, dx);
    gameLoop.currentBubble.vx = Math.cos(angle) * 18;
    gameLoop.currentBubble.vy = Math.sin(angle) * 18;
    if (gameLoop.activePowerup) { gameLoop.currentBubble.type = gameLoop.activePowerup; gameLoop.activePowerup = null; document.querySelectorAll('.powerup-btn').forEach(b => b.classList.remove('active-pu')); }
    gameLoop.isShooting = true; gameLoop.moves--; gameLoop.combo = 0; gameLoop.launcherRecoil = 15;
    gameLoop.muzzleFlash = 1.0;
    if (window.navigator.vibrate) window.navigator.vibrate(10);
    updateGameUI(); playSFX('shoot');
}

function render() {
    try {
        if (!gameLoop.ctx) return requestAnimationFrame(render);
        const { ctx, width, height } = gameLoop;
        
        // --- SCREEN SHAKE ---
        ctx.save();
        if (gameLoop.shake > 0) {
            const sx = (Math.random() - 0.5) * gameLoop.shake;
            const sy = (Math.random() - 0.5) * gameLoop.shake;
            ctx.translate(sx, sy);
            gameLoop.shake *= 0.9;
            if (gameLoop.shake < 0.5) gameLoop.shake = 0;
        }

        ctx.clearRect(0, 0, width, height);
        
        // --- DANGER LINE ---
        const dangerZoneY = height - 150;
        let isDanger = false;
        if (gameLoop.grid) {
            for (let r = 0; r < gameLoop.grid.length; r++) {
                for (let c = 0; c < gameLoop.grid[r].length; c++) {
                    if (gameLoop.grid[r][c]) {
                        const pos = getBubbleCoords(r, c);
                        if (pos.y > dangerZoneY - 100) isDanger = true;
                    }
                }
            }
        }
        if (isDanger) {
            gameLoop.dangerPulse += 0.05;
            const alpha = 0.3 + Math.abs(Math.sin(gameLoop.dangerPulse)) * 0.4;
            ctx.beginPath();
            ctx.setLineDash([10, 10]);
            ctx.moveTo(0, dangerZoneY);
            ctx.lineTo(width, dangerZoneY);
            ctx.strokeStyle = `rgba(255, 0, 0, ${alpha})`;
            ctx.lineWidth = 3;
            ctx.stroke();
            ctx.setLineDash([]);
            // Danger Label
            ctx.fillStyle = `rgba(255, 0, 0, ${alpha})`;
            ctx.font = '900 12px inherit';
            ctx.textAlign = 'center';
            ctx.fillText('DANGER ZONE', width / 2, dangerZoneY - 10);
        }

        // Particles
        for (let i = gameLoop.particles.length - 1; i >= 0; i--) {
            const p = gameLoop.particles[i]; p.x += p.vx; p.y += p.vy; p.vy += 0.2; p.life -= 0.02;
            if (p.life <= 0) { gameLoop.particles.splice(i, 1); continue; }
            ctx.beginPath(); ctx.arc(p.x, p.y, p.size * p.life, 0, Math.PI * 2); ctx.fillStyle = p.color; ctx.globalAlpha = p.life; ctx.fill(); ctx.globalAlpha = 1;
        }

        // Launcher
        drawLauncher(ctx);

        // Muzzle Flash
        if (gameLoop.muzzleFlash > 0) {
            const angle = gameLoop.launcherAngle;
            const tipX = width / 2 + Math.cos(angle) * 50;
            const tipY = height - 80 + Math.sin(angle) * 50;
            const grad = ctx.createRadialGradient(tipX, tipY, 0, tipX, tipY, 40 * gameLoop.muzzleFlash);
            grad.addColorStop(0, 'rgba(255, 255, 255, 0.8)');
            grad.addColorStop(1, 'rgba(255, 200, 0, 0)');
            ctx.beginPath(); ctx.arc(tipX, tipY, 40 * gameLoop.muzzleFlash, 0, Math.PI * 2);
            ctx.fillStyle = grad; ctx.fill();
            gameLoop.muzzleFlash -= 0.1;
        }

        // Grid
        if (gameLoop.grid) {
            for (let r = 0; r < gameLoop.grid.length; r++) {
                for (let c = 0; c < gameLoop.grid[r].length; c++) {
                    const b = gameLoop.grid[r][c];
                    if (b) { const pos = getBubbleCoords(r, c); drawBubble(ctx, pos.x, pos.y, b.color, b.type); }
                }
            }
        }
        
        // Active Bubble
        if (gameLoop.currentBubble) {
            if (gameLoop.isShooting) {
                gameLoop.currentBubble.x += gameLoop.currentBubble.vx; gameLoop.currentBubble.y += gameLoop.currentBubble.vy;
                if (gameLoop.currentBubble.x < CONFIG.BUBBLE_RADIUS || gameLoop.currentBubble.x > width - CONFIG.BUBBLE_RADIUS) { gameLoop.currentBubble.vx *= -1; playSFX('bounce'); }
                checkCollision();
            }
            drawBubble(ctx, gameLoop.currentBubble.x, gameLoop.currentBubble.y, gameLoop.currentBubble.color, gameLoop.currentBubble.type);
        }
        
        // Aim Guide
        if (gameLoop.currentBubble && !gameLoop.isShooting) drawAimLine(ctx);

        // Particles & Animations
        gameLoop.animations.forEach((a, i) => {
            ctx.fillStyle = `rgba(167, 0, 157, ${a.life})`;
            ctx.font = '900 20px inherit';
            ctx.textAlign = 'center';
            ctx.fillText(a.text, a.x, a.y);
            a.y -= 1; a.life -= 0.02;
            if (a.life <= 0) gameLoop.animations.splice(i, 1);
        });

        ctx.restore();
    } catch (e) { console.error(e); }
    requestAnimationFrame(render);
}

function drawLauncher(ctx) {
    const centerX = gameLoop.width / 2, centerY = gameLoop.height - 80;
    ctx.save();
    ctx.translate(centerX, centerY);
    ctx.rotate(gameLoop.launcherAngle);
    
    // 1. Cannon Body (Dark Metallic)
    ctx.fillStyle = '#1a0033';
    ctx.beginPath();
    ctx.roundRect(-25 + gameLoop.launcherRecoil, -28, 55, 56, 12);
    ctx.fill();

    // 2. Chrome Barrel
    const barrelGrad = ctx.createLinearGradient(0, -18, 0, 18);
    barrelGrad.addColorStop(0, '#7c3aed');
    barrelGrad.addColorStop(0.5, '#c026d3');
    barrelGrad.addColorStop(1, '#7c3aed');
    
    ctx.fillStyle = barrelGrad;
    ctx.beginPath();
    ctx.roundRect(5 + gameLoop.launcherRecoil, -20, 50, 40, 8);
    ctx.fill();

    // 3. Glowing Core
    const pulse = Math.sin(Date.now() / 200) * 0.3 + 0.7;
    ctx.shadowBlur = 15 * pulse;
    ctx.shadowColor = '#00f2ff';
    ctx.fillStyle = '#00f2ff';
    ctx.beginPath();
    ctx.arc(10 + gameLoop.launcherRecoil, 0, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;

    // 4. Muzzle Flash (When Shooting)
    if (gameLoop.muzzleFlash > 0) {
        ctx.fillStyle = `rgba(255, 255, 255, ${gameLoop.muzzleFlash})`;
        ctx.beginPath();
        ctx.arc(60, 0, 20 * gameLoop.muzzleFlash, 0, Math.PI * 2);
        ctx.fill();
        gameLoop.muzzleFlash -= 0.1;
    }
    
    ctx.restore();
    
    // Fixed Base (Orbital Ring)
    ctx.strokeStyle = '#a7009d';
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(centerX, centerY, 35, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = '#1a0033'; ctx.beginPath(); ctx.arc(centerX, centerY, 28, 0, Math.PI * 2); ctx.fill();
}

function getBubbleCoords(r, c) {
    const spacing = CONFIG.BUBBLE_RADIUS * 2, offset = (r % 2 === 0) ? 0 : CONFIG.BUBBLE_RADIUS;
    return { x: (gameLoop.width - (CONFIG.GRID_COLS * spacing)) / 2 + CONFIG.BUBBLE_RADIUS + c * spacing + offset, y: 60 + r * (spacing * 0.85) };
}

function drawBubble(ctx, x, y, color, type = null) {
    ctx.beginPath(); ctx.arc(x, y, CONFIG.BUBBLE_RADIUS, 0, Math.PI * 2);
    let grad;
    if (type === 'rainbow') {
        grad = ctx.createConicGradient(0, x, y);
        ['#f59e0b','#ef4444','#a7009d','#3b82f6','#22c55e','#f59e0b'].forEach((c,i)=>grad.addColorStop(i/5, c));
    } else if (type === 'bomb') {
        grad = ctx.createRadialGradient(x-5, y-5, 2, x, y, CONFIG.BUBBLE_RADIUS);
        grad.addColorStop(0, '#fbbf24'); grad.addColorStop(0.5, '#ea580c'); grad.addColorStop(1, '#000000');
    } else {
        grad = ctx.createRadialGradient(x-5, y-5, 2, x, y, CONFIG.BUBBLE_RADIUS);
        grad.addColorStop(0, 'white'); grad.addColorStop(0.3, color); grad.addColorStop(1, color);
    }
    ctx.fillStyle = grad; ctx.fill();
    if (type === 'bomb') { ctx.fillStyle = 'white'; ctx.font = '14px inherit'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('💣', x, y); }
    ctx.closePath();
}

function drawAimLine(ctx) {
    if (!gameState.settings.aimGuide || !gameLoop.currentBubble) return;
    
    const centerX = gameLoop.width / 2, centerY = gameLoop.height - 80;
    const angle = gameLoop.launcherAngle;
    let curX = centerX, curY = centerY;
    let vx = Math.cos(angle) * 15, vy = Math.sin(angle) * 15;
    
    ctx.save();
    
    // Draw Laser Dots
    for (let i = 0; i < 60; i++) {
        curX += vx; curY += vy;
        
        // Wall Bounce
        if (curX < CONFIG.BUBBLE_RADIUS || curX > gameLoop.width - CONFIG.BUBBLE_RADIUS) {
            vx *= -1;
            curX += vx;
        }

        // Draw Dot
        if (i % 3 === 0) {
            ctx.fillStyle = `rgba(0, 242, 255, ${1 - i / 60})`;
            ctx.beginPath(); ctx.arc(curX, curY, 2, 0, Math.PI * 2); ctx.fill();
        }

        // Check Collision with Grid
        const hit = checkLineCollision(curX, curY);
        if (hit) {
            // Draw Ghost Bubble
            ctx.globalAlpha = 0.3;
            drawBubble(ctx, hit.x, hit.y, gameLoop.currentBubble.color, gameLoop.currentBubble.type);
            ctx.globalAlpha = 1.0;
            break;
        }
        
        // Stop at ceiling
        if (curY < 60) break;
    }
    
    ctx.restore();
}

function checkLineCollision(x, y) {
    for (let r = 0; r < gameLoop.grid.length; r++) {
        for (let c = 0; c < gameLoop.grid[r].length; c++) {
            if (gameLoop.grid[r][c]) {
                const pos = getBubbleCoords(r, c);
                const dist = Math.hypot(x - pos.x, y - pos.y);
                if (dist < CONFIG.BUBBLE_RADIUS * 2) {
                    // Find nearest empty spot
                    return findNearestSpot(x, y);
                }
            }
        }
    }
    return null;
}

function findNearestSpot(x, y) {
    let minDist = Infinity, bestSpot = null;
    for (let r = 0; r < 40; r++) {
        for (let c = 0; c < CONFIG.GRID_COLS; c++) {
            if (!gameLoop.grid[r] || !gameLoop.grid[r][c]) {
                const pos = getBubbleCoords(r, c);
                const dist = Math.hypot(x - pos.x, y - pos.y);
                if (dist < minDist) { minDist = dist; bestSpot = pos; }
            }
        }
    }
    return bestSpot;
}

function checkCollision() {
    if (!gameLoop.currentBubble) return;
    if (gameLoop.currentBubble.y < 80) { snapToGrid(); return; }
    for (let r = 0; r < gameLoop.grid.length; r++) {
        for (let c = 0; c < gameLoop.grid[r].length; c++) {
            if (gameLoop.grid[r][c]) {
                const pos = getBubbleCoords(r, c);
                if (Math.hypot(gameLoop.currentBubble.x - pos.x, gameLoop.currentBubble.y - pos.y) < CONFIG.BUBBLE_RADIUS * 1.8) { snapToGrid(); return; }
            }
        }
    }
    if (gameLoop.currentBubble.y > gameLoop.height) resetShooter();
}

function snapToGrid() {
    let bestDist = Infinity, target = { r: 0, c: 0 };
    for (let r = 0; r < CONFIG.GRID_ROWS; r++) {
        const cols = (r % 2 === 0) ? CONFIG.GRID_COLS : CONFIG.GRID_COLS - 1;
        for (let c = 0; c < cols; c++) {
            if (!gameLoop.grid[r][c]) {
                const pos = getBubbleCoords(r, c);
                const dist = Math.hypot(gameLoop.currentBubble.x - pos.x, gameLoop.currentBubble.y - pos.y);
                if (dist < bestDist) { bestDist = dist; target = { r, c }; }
            }
        }
    }
    gameLoop.grid[target.r][target.c] = { color: gameLoop.currentBubble.color, r: target.r, c: target.c, type: gameLoop.currentBubble.type };
    if (gameLoop.currentBubble.type === 'bomb') {
        const radius = getNeighbors(target.r, target.c); radius.push(target);
        popBubbles(radius.filter(n => gameLoop.grid[n.r] && gameLoop.grid[n.r][n.c]), true);
        playSFX('bomb');
    } else {
        let color = gameLoop.currentBubble.color;
        if (gameLoop.currentBubble.type === 'rainbow') {
            const n = getNeighbors(target.r, target.c).find(nb => gameLoop.grid[nb.r] && gameLoop.grid[nb.r][nb.c]);
            if (n) color = gameLoop.grid[n.r][n.c].color;
        }
        const matches = findMatches(target.r, target.c, color);
        if (matches.length >= 3 || gameLoop.currentBubble.type === 'rainbow') { gameLoop.combo++; popBubbles(matches); }
    }
    resetShooter();
}

function findMatches(r, c, color, visited = new Set()) {
    const key = `${r},${c}`; if (visited.has(key)) return []; visited.add(key);
    const bubble = gameLoop.grid[r] && gameLoop.grid[r][c];
    if (!bubble || (bubble.color !== color && bubble.type !== 'rainbow')) return [];
    let matches = [bubble];
    getNeighbors(r, c).forEach(n => matches = matches.concat(findMatches(n.r, n.c, color, visited)));
    return matches;
}

function getNeighbors(r, c) {
    const even = (r % 2 === 0);
    const deltas = even ? [{r:-1,c:-1},{r:-1,c:0},{r:0,c:-1},{r:0,c:1},{r:1,c:-1},{r:1,c:0}] : [{r:-1,c:0},{r:-1,c:1},{r:0,c:-1},{r:0,c:1},{r:1,c:0},{r:1,c:1}];
    return deltas.map(d => ({ r: r + d.r, c: c + d.c })).filter(n => gameLoop.grid[n.r] && gameLoop.grid[n.r][n.c] !== undefined);
}

function popBubbles(bubbles, isBomb = false) {
    if (bubbles.length >= 8) {
        gameLoop.shake = 10;
        const pos = getBubbleCoords(bubbles[0].r, bubbles[0].c);
        gameLoop.animations.push({ x: pos.x, y: pos.y - 40, text: "AMAZING!!", life: 1.5 });
        if (window.navigator.vibrate) window.navigator.vibrate([30, 50, 30]);
    } else if (isBomb) {
        gameLoop.shake = 15;
        if (window.navigator.vibrate) window.navigator.vibrate(50);
    }

    bubbles.forEach((b, i) => {
        setTimeout(() => {
            if (!gameLoop.grid[b.r] || !gameLoop.grid[b.r][b.c]) return;
            const pos = getBubbleCoords(b.r, b.c);
            for (let j=0; j<8; j++) gameLoop.particles.push({ x: pos.x, y: pos.y, vx: (Math.random()-0.5)*6, vy: (Math.random()-0.5)*6, color: gameLoop.grid[b.r][b.c].color, size: Math.random()*4+2, life: 1 });
            if (i === 0) {
                const comboBonus = gameLoop.combo > 1 ? ` COMBO X${gameLoop.combo}` : '';
                gameLoop.animations.push({ x: pos.x, y: pos.y, text: `+${bubbles.length * 10}${comboBonus}`, life: 1 });
            }
            gameLoop.grid[b.r][b.c] = null; gameLoop.score += CONFIG.SCORE_PER_POP * (gameLoop.combo || 1); gameState.totalPopped++;
            playSFX('pop');
            if (i === bubbles.length - 1) { dropDisconnected(); updateGameUI(); checkGameOver(); }
        }, isBomb ? 0 : i * 30);
    });
}

function dropDisconnected() {
    const connected = new Set();
    if (gameLoop.grid[0]) gameLoop.grid[0].forEach((b, c) => { if (b) traverse(0, c, connected); });
    for (let r=0; r<gameLoop.grid.length; r++) {
        for (let c=0; c<gameLoop.grid[r].length; c++) {
            if (gameLoop.grid[r][c] && !connected.has(`${r},${c}`)) {
                const pos = getBubbleCoords(r, c);
                for (let j=0; j<5; j++) gameLoop.particles.push({ x: pos.x, y: pos.y, vx: (Math.random()-0.5)*4, vy: 4+Math.random()*4, color: gameLoop.grid[r][c].color, size: Math.random()*3+1, life: 1 });
                gameLoop.grid[r][c] = null; gameLoop.score += CONFIG.SCORE_PER_POP;
            }
        }
    }
}

function traverse(r, c, visited) {
    const key = `${r},${c}`; if (visited.has(key)) return; visited.add(key);
    getNeighbors(r, c).forEach(n => { if (gameLoop.grid[n.r] && gameLoop.grid[n.r][n.c]) traverse(n.r, n.c, visited); });
}

function resetShooter() { 
    gameLoop.currentBubble = gameLoop.nextBubble; 
    gameLoop.nextBubble = createBubble(); 
    gameLoop.isShooting = false; 
    checkGameOver(); 
}

function checkGameOver() {
    let bubblesExist = false;
    let tooLow = false;
    const dangerZoneY = gameLoop.height - 150; // Bubbles reaching here = Game Over

    for (let r = 0; r < gameLoop.grid.length; r++) {
        for (let c = 0; c < gameLoop.grid[r].length; c++) {
            if (gameLoop.grid[r][c]) {
                bubblesExist = true;
                const pos = getBubbleCoords(r, c);
                if (pos.y > dangerZoneY) tooLow = true;
            }
        }
    }

    // WIN CONDITION
    if (!bubblesExist || gameLoop.score >= CONFIG.WIN_SCORE) {
        setTimeout(() => {
            const fScore = document.getElementById('final-score'); if (fScore) fScore.innerText = gameLoop.score;
            if (gameState.currentLevel === gameState.levelsCleared + 1) { gameState.levelsCleared++; gameState.currentLevel++; gameState.coins += 50; }
            if (gameLoop.score > gameState.bestScore) gameState.bestScore = gameLoop.score;
            gameState.stars += 3; saveState(); updateUI(); renderMap(); showScreen('screen-victory');
            playSFX('win');
            AdManager.showInterstitial();
        }, 500);
        return;
    }

    // LOSS CONDITION: Too low or Out of moves
    if (tooLow || gameLoop.moves <= 0) {
        setTimeout(() => {
            const fScore = document.getElementById('failed-score'); if (fScore) fScore.innerText = gameLoop.score;
            const fTarget = document.getElementById('failed-target'); if (fTarget) fTarget.innerText = CONFIG.WIN_SCORE;
            showScreen('screen-failed');
            playSFX('fail');
        }, 500);
    }
}

// --- DAILY SPIN ---
function openSpin() { document.getElementById('spin-modal').style.display = 'flex'; }
function closeSpin() { document.getElementById('spin-modal').style.display = 'none'; }
function spinWheel() {
    const btn = document.getElementById('btn-spin'), wheel = document.getElementById('wheel-container');
    if (btn.disabled) return;
    btn.disabled = true;
    const deg = 1800 + Math.random() * 360;
    wheel.style.transform = `rotate(${deg}deg)`;
    setTimeout(() => {
        const rewards = ['Bomb', 'Aim', 'Rainbow', '500 Coins', '200 Coins', 'Moves'];
        const reward = rewards[Math.floor(Math.random() * rewards.length)];
        if (reward.includes('Coins')) gameState.coins += parseInt(reward);
        else if (reward === 'Moves') toast("Bonus Moves unlocked!");
        else gameState.powerups[reward.toLowerCase()]++;
        toast(`You won: ${reward}!`);
        saveState(); updateUI(); btn.disabled = false;
        setTimeout(closeSpin, 1500);
    }, 4000);
}

// --- SOUND ENGINE (SYNTHESIZER) ---
const audioCtx = new (window.AudioContext || window.webkitAudioContext)();

const sfxCache = {};
function playSFX(type) {
    if (!gameState.settings.sfx) return;
    
    // Haptic Feedback
    if (gameState.settings.vibe && window.navigator.vibrate) {
        if (type === 'pop') window.navigator.vibrate(15);
        if (type === 'bomb') window.navigator.vibrate(80);
        if (type === 'shoot') window.navigator.vibrate(10);
    }

    try {
        if (!sfxCache[type]) {
            sfxCache[type] = new Audio(`assets/sfx/${type}.mp3`);
        }
        const sound = sfxCache[type].cloneNode();
        sound.volume = (type === 'bomb') ? 0.8 : 0.4;
        sound.play().catch(e => console.warn("SFX Blocked:", e));
    } catch (e) {
        console.error("Audio Error:", e);
    }
}

function pauseGame() { document.getElementById('pause-modal').style.display = 'flex'; }
function resumeGame() { document.getElementById('pause-modal').style.display = 'none'; }
function replayLevel() { resumeGame(); showScreen('screen-game'); }
function nextLevel() { showScreen('screen-game'); }
function buyItem(id, price) { if (gameState.coins >= price) { gameState.coins -= price; if (id !== 'mega' && id !== 'moves') gameState.powerups[id]++; else if (id === 'moves') { gameLoop.moves += 5; updateGameUI(); } toast("Purchased!"); saveState(); updateUI(); } else toast("Not enough coins!"); }
function activatePowerup(type) { if (gameState.powerups[type] > 0) { gameState.powerups[type]--; gameLoop.activePowerup = type; document.getElementById(`btn-${type}`).classList.add('active-pu'); toast(`${type} activated!`); updateUI(); } }
function toggleSetting(id, val) { gameState.settings[id] = val; saveState(); }

// --- ADMOB MANAGER (CAPACITOR INTEGRATION) ---
const AdManager = {
    // Official Google Test IDs (Use these for development)
    BANNER_ID: 'ca-app-pub-3940256099942544/6300978111',
    INTERSTITIAL_ID: 'ca-app-pub-3940256099942544/1033173712',
    REWARDED_ID: 'ca-app-pub-3940256099942544/5224354917',
    
    levelCount: 0,
    initialized: false,

    async init() {
        const { AdMob } = Capacitor.Plugins;
        if (!AdMob) return;
        try {
            await AdMob.initialize();
            this.initialized = true;
            this.showBanner();
        } catch (e) { console.error("AdMob Init Failed:", e); }
    },

    async showBanner() {
        if (!this.initialized) return;
        const { AdMob } = Capacitor.Plugins;
        try {
            await AdMob.showBanner({
                adId: this.BANNER_ID,
                position: 'BOTTOM_CENTER',
                margin: 0,
                isTesting: true
            });
        } catch (e) { console.error("Banner Failed:", e); }
    },

    async showInterstitial() {
        if (!this.initialized) return;
        const { AdMob } = Capacitor.Plugins;
        this.levelCount++;
        if (this.levelCount % 2 === 0) {
            try {
                await AdMob.prepareInterstitial({ adId: this.INTERSTITIAL_ID, isTesting: true });
                await AdMob.showInterstitial();
            } catch (e) { console.error("Interstitial Failed:", e); }
        }
    },

    async showRewarded(type) {
        if (!this.initialized) {
            this.rewardSuccess(type);
            return;
        }
        const { AdMob } = Capacitor.Plugins;
        try {
            await AdMob.prepareRewardVideoAd({ adId: this.REWARDED_ID, isTesting: true });
            const reward = await AdMob.showRewardVideoAd();
            if (reward) this.rewardSuccess(type);
        } catch (e) { console.error("Rewarded Failed:", e); }
    },

    rewardSuccess(type) {
        if (type === 'revive') {
            gameLoop.moves += 5;
            updateGameUI();
            showScreen('screen-game');
            toast("Revived! +5 Moves added.");
        }
    }
};

function continuePlaying() {
    if (gameState.coins >= 200) {
        gameState.coins -= 200;
        gameLoop.moves += 5;
        updateGameUI(); updateUI(); saveState();
        showScreen('screen-game');
        toast("Revived! +5 Moves added.");
    } else toast("Not enough coins!");
}
