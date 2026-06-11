/* ==========================================================================
   霓虹奧德賽 (Neon Odyssey) 核心遊戲引擎
   ========================================================================== */

// --- 1. 音效合成器 (Web Audio API) ---
class SoundSynthesizer {
    constructor() {
        this.ctx = null;
        this.muted = false;
    }

    init() {
        if (!this.ctx) {
            this.ctx = new (window.AudioContext || window.webkitAudioContext)();
        }
    }

    play(type) {
        if (this.muted) return;
        this.init();
        if (this.ctx.state === 'suspended') {
            this.ctx.resume();
        }

        const t = this.ctx.currentTime;
        
        switch(type) {
            case 'laser': {
                // 雷射發射聲：頻率由高變低
                const osc = this.ctx.createOscillator();
                const gain = this.ctx.createGain();
                osc.type = 'sawtooth';
                osc.frequency.setValueAtTime(880, t);
                osc.frequency.exponentialRampToValueAtTime(110, t + 0.15);
                
                gain.gain.setValueAtTime(0.12, t);
                gain.gain.linearRampToValueAtTime(0.01, t + 0.15);
                
                osc.connect(gain);
                gain.connect(this.ctx.destination);
                osc.start(t);
                osc.stop(t + 0.15);
                break;
            }
            case 'laser-heavy': {
                // 雷射雷達/重型雷射：頻率較低、長度較長
                const osc = this.ctx.createOscillator();
                const gain = this.ctx.createGain();
                osc.type = 'sawtooth';
                osc.frequency.setValueAtTime(440, t);
                osc.frequency.exponentialRampToValueAtTime(80, t + 0.3);
                
                gain.gain.setValueAtTime(0.18, t);
                gain.gain.linearRampToValueAtTime(0.01, t + 0.3);
                
                osc.connect(gain);
                gain.connect(this.ctx.destination);
                osc.start(t);
                osc.stop(t + 0.3);
                break;
            }
            case 'explosion': {
                // 爆炸聲：白噪音與低頻震盪相結合
                try {
                    const bufferSize = this.ctx.sampleRate * 0.4; // 0.4秒
                    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
                    const data = buffer.getChannelData(0);
                    for (let i = 0; i < bufferSize; i++) {
                        data[i] = Math.random() * 2 - 1;
                    }
                    
                    const noise = this.ctx.createBufferSource();
                    noise.buffer = buffer;
                    
                    const filter = this.ctx.createBiquadFilter();
                    filter.type = 'lowpass';
                    filter.frequency.setValueAtTime(800, t);
                    filter.frequency.exponentialRampToValueAtTime(50, t + 0.4);
                    
                    const gain = this.ctx.createGain();
                    gain.gain.setValueAtTime(0.25, t);
                    gain.gain.exponentialRampToValueAtTime(0.01, t + 0.4);
                    
                    noise.connect(filter);
                    filter.connect(gain);
                    gain.connect(this.ctx.destination);
                    
                    noise.start(t);
                    noise.stop(t + 0.4);
                } catch(e) {
                    // 備用爆炸聲 (若不支持 Buffer 創建)
                    const osc = this.ctx.createOscillator();
                    const gain = this.ctx.createGain();
                    osc.type = 'triangle';
                    osc.frequency.setValueAtTime(150, t);
                    osc.frequency.linearRampToValueAtTime(20, t + 0.4);
                    gain.gain.setValueAtTime(0.2, t);
                    gain.gain.linearRampToValueAtTime(0.01, t + 0.4);
                    osc.connect(gain);
                    gain.connect(this.ctx.destination);
                    osc.start(t);
                    osc.stop(t + 0.4);
                }
                break;
            }
            case 'powerup': {
                // 道具拾取聲：琶音上行
                const now = t;
                const notes = [261.63, 329.63, 392.00, 523.25]; // C major chord
                notes.forEach((freq, idx) => {
                    const osc = this.ctx.createOscillator();
                    const gain = this.ctx.createGain();
                    osc.type = 'sine';
                    osc.frequency.setValueAtTime(freq, now + idx * 0.06);
                    gain.gain.setValueAtTime(0.1, now + idx * 0.06);
                    gain.gain.linearRampToValueAtTime(0.01, now + idx * 0.06 + 0.15);
                    osc.connect(gain);
                    gain.connect(this.ctx.destination);
                    osc.start(now + idx * 0.06);
                    osc.stop(now + idx * 0.06 + 0.15);
                });
                break;
            }
            case 'damage': {
                // 飛船受傷聲：低沉鋸齒波
                const osc = this.ctx.createOscillator();
                const gain = this.ctx.createGain();
                osc.type = 'sawtooth';
                osc.frequency.setValueAtTime(180, t);
                osc.frequency.setValueAtTime(90, t + 0.1);
                
                gain.gain.setValueAtTime(0.2, t);
                gain.gain.linearRampToValueAtTime(0.01, t + 0.2);
                
                osc.connect(gain);
                gain.connect(this.ctx.destination);
                osc.start(t);
                osc.stop(t + 0.2);
                break;
            }
            case 'gameover': {
                // 遊戲結束聲：和弦下行
                const now = t;
                const notes = [392.00, 311.13, 261.63, 196.00]; // G minor-ish drop
                notes.forEach((freq, idx) => {
                    const osc = this.ctx.createOscillator();
                    const gain = this.ctx.createGain();
                    osc.type = 'triangle';
                    osc.frequency.setValueAtTime(freq, now + idx * 0.12);
                    gain.gain.setValueAtTime(0.15, now + idx * 0.12);
                    gain.gain.linearRampToValueAtTime(0.01, now + idx * 0.12 + 0.3);
                    osc.connect(gain);
                    gain.connect(this.ctx.destination);
                    osc.start(now + idx * 0.12);
                    osc.stop(now + idx * 0.12 + 0.3);
                });
                break;
            }
        }
    }
}

const sound = new SoundSynthesizer();

// --- 2. 遊戲初始化與狀態管理 ---
const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

const startScreen = document.getElementById('start-screen');
const gameOverScreen = document.getElementById('game-over-screen');
const hud = document.getElementById('hud');
const scoreDisplay = document.getElementById('score-display');
const multiplierDisplay = document.getElementById('multiplier-display');
const shieldBar = document.getElementById('shield-bar');
const energyBar = document.getElementById('energy-bar');
const powerupSlots = document.getElementById('powerup-slots');
const startHighscore = document.getElementById('start-highscore');
const finalScore = document.getElementById('final-score');
const finalHighscore = document.getElementById('final-highscore');

// 按鈕監聽
document.getElementById('start-btn').addEventListener('click', startGame);
document.getElementById('restart-btn').addEventListener('click', startGame);
document.getElementById('menu-btn').addEventListener('click', showMainMenu);

// 音效開關
const audioToggle = document.getElementById('audio-toggle');
const soundOnIcon = document.getElementById('sound-on-icon');
const soundOffIcon = document.getElementById('sound-off-icon');

audioToggle.addEventListener('click', () => {
    sound.muted = !sound.muted;
    if (sound.muted) {
        soundOnIcon.classList.add('hidden');
        soundOffIcon.classList.remove('hidden');
    } else {
        sound.init(); // 啟用 AudioContext
        soundOnIcon.classList.remove('hidden');
        soundOffIcon.classList.add('hidden');
        sound.play('powerup');
    }
});

// 畫布大小自適應
function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
}
window.addEventListener('resize', resizeCanvas);
resizeCanvas();

// 遊戲狀態與實體集合
let gameState = 'START'; // START, PLAYING, GAMEOVER
let score = 0;
let multiplier = 1;
let highscore = parseInt(localStorage.getItem('neon_odyssey_highscore')) || 0;
startHighscore.textContent = formatScore(highscore);

let player;
let bullets = [];
let enemies = [];
let powerups = [];
let particles = [];
let stars = [];
let lastEnemySpawnTime = 0;
let lastPowerupSpawnTime = 0;
let enemySpawnInterval = 1200; // ms, 隨分數下降（增強難度）
let screenShakeAmount = 0;

// 控制輸入
let pointerX = window.innerWidth / 2;
let pointerY = window.innerHeight * 0.8;

window.addEventListener('mousemove', (e) => {
    pointerX = e.clientX;
    pointerY = e.clientY;
});

window.addEventListener('touchmove', (e) => {
    if (e.touches.length > 0) {
        pointerX = e.touches[0].clientX;
        pointerY = e.touches[0].clientY;
    }
}, { passive: true });

// 產生星空背景
function initStars() {
    stars = [];
    for (let i = 0; i < 150; i++) {
        stars.push({
            x: Math.random() * canvas.width,
            y: Math.random() * canvas.height,
            speed: Math.random() * 2 + 0.5,
            size: Math.random() * 2,
            color: Math.random() > 0.5 ? '#00f2fe' : '#ff007f'
        });
    }
}
initStars();

// --- 3. 類別定義 (Entities) ---

// 玩家太空船
class Player {
    constructor() {
        this.x = canvas.width / 2;
        this.y = canvas.height * 0.8;
        this.radius = 20;
        this.speed = 0.15; // 平滑插值 (lerp) 係數
        
        // 數值
        this.maxShield = 100;
        this.shield = 100;
        this.maxEnergy = 100;
        this.energy = 100;
        
        // 自動發射定時器
        this.lastFireTime = 0;
        this.fireInterval = 160; // ms
        
        // 增益效果定時器
        this.doubleShotTimer = 0;
        this.heavyLaserTimer = 0;
    }

    update(dt) {
        // 平滑移向滑鼠/手指位置
        this.x += (pointerX - this.x) * this.speed;
        // 限制飛船邊界
        this.x = Math.max(this.radius * 2, Math.min(canvas.width - this.radius * 2, this.x));
        
        this.y += (pointerY - this.y) * this.speed;
        this.y = Math.max(canvas.height * 0.4, Math.min(canvas.height - this.radius * 2, this.y));

        // 噴射粒子
        if (Math.random() > 0.3) {
            particles.push(new Particle(
                this.x + (Math.random() * 10 - 5),
                this.y + 20,
                Math.random() * 2 - 1,
                Math.random() * 3 + 4,
                Math.random() > 0.5 ? '#ff007f' : '#9b51e0',
                2.5,
                150
            ));
        }

        // 自動射擊
        const now = Date.now();
        if (now - this.lastFireTime > this.fireInterval) {
            this.fire();
            this.lastFireTime = now;
        }

        // 遞減增益時間
        if (this.doubleShotTimer > 0) this.doubleShotTimer -= dt;
        if (this.heavyLaserTimer > 0) this.heavyLaserTimer -= dt;

        // 護盾自動微量回復
        if (this.shield < this.maxShield && this.energy > 0) {
            this.shield += 0.05;
        }
    }

    fire() {
        if (this.heavyLaserTimer > 0) {
            // 重型雷射
            sound.play('laser-heavy');
            bullets.push(new Bullet(this.x, this.y - 20, 0, -16, '#ffd700', 6, 2.5));
            // 散射微型子彈
            bullets.push(new Bullet(this.x, this.y - 20, -3, -14, '#ffd700', 3, 1));
            bullets.push(new Bullet(this.x, this.y - 20, 3, -14, '#ffd700', 3, 1));
        } else if (this.doubleShotTimer > 0) {
            // 雙重射擊
            sound.play('laser');
            bullets.push(new Bullet(this.x - 12, this.y - 10, 0, -12, '#ff007f', 4, 1.2));
            bullets.push(new Bullet(this.x + 12, this.y - 10, 0, -12, '#ff007f', 4, 1.2));
        } else {
            // 普通單發
            sound.play('laser');
            bullets.push(new Bullet(this.x, this.y - 20, 0, -12, '#00f2fe', 3.5, 1));
        }
    }

    takeDamage(amount) {
        if (this.shield > 0) {
            this.shield -= amount;
            if (this.shield < 0) {
                this.energy += this.shield; // 超出護盾的部分扣除血量
                this.shield = 0;
            }
        } else {
            this.energy -= amount;
        }
        
        screenShakeAmount = Math.min(25, screenShakeAmount + amount * 0.8);
        sound.play('damage');
        
        // 受傷閃爍粒子
        for (let i = 0; i < 15; i++) {
            particles.push(new Particle(
                this.x,
                this.y,
                (Math.random() - 0.5) * 12,
                (Math.random() - 0.5) * 12,
                '#ffffff',
                3,
                250
            ));
        }

        if (this.energy <= 0) {
            this.energy = 0;
            explode(this.x, this.y, '#ffffff', 45);
            endGame();
        }
    }

    draw() {
        ctx.save();
        
        // 設置霓虹發光
        ctx.shadowBlur = 15;
        ctx.shadowColor = varColor('--neon-cyan');

        // 繪製飛船本體 (幾何極簡科技風)
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 2;
        ctx.fillStyle = 'rgba(0, 242, 254, 0.15)';
        
        ctx.beginPath();
        ctx.moveTo(this.x, this.y - 22); // 船頭
        ctx.lineTo(this.x - 18, this.y + 16); // 左翼
        ctx.lineTo(this.x - 6, this.y + 8); // 左內折
        ctx.lineTo(this.x + 6, this.y + 8); // 右內折
        ctx.lineTo(this.x + 18, this.y + 16); // 右翼
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // 噴氣口發光核
        ctx.shadowColor = varColor('--neon-magenta');
        ctx.fillStyle = '#ff007f';
        ctx.beginPath();
        ctx.arc(this.x, this.y + 10, 5, 0, Math.PI * 2);
        ctx.fill();

        // 繪製飛船護盾外環 (如果護盾值大於 0)
        if (this.shield > 0) {
            ctx.shadowColor = varColor('--neon-cyan');
            ctx.strokeStyle = `rgba(0, 242, 254, ${0.15 + (this.shield / 100) * 0.45})`;
            ctx.lineWidth = 1.5 + (this.shield / 100) * 2.5;
            ctx.beginPath();
            ctx.arc(this.x, this.y - 2, this.radius * 1.6, 0, Math.PI * 2);
            ctx.stroke();
        }

        ctx.restore();
    }
}

// 子彈類別
class Bullet {
    constructor(x, y, vx, vy, color, radius, damage) {
        this.x = x;
        this.y = y;
        this.vx = vx;
        this.vy = vy;
        this.color = color;
        this.radius = radius;
        this.damage = damage;
    }

    update() {
        this.x += this.vx;
        this.y += this.vy;
    }

    draw() {
        ctx.save();
        ctx.shadowBlur = 10;
        ctx.shadowColor = this.color;
        ctx.fillStyle = this.color;
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
    }
}

// 敵人類別
class Enemy {
    constructor(x, type) {
        this.x = x;
        this.y = -40;
        this.type = type; // 'asteroid', 'scout', 'bomber'
        this.angle = 0;
        this.rotationSpeed = (Math.random() - 0.5) * 0.05;
        
        switch (type) {
            case 'scout':
                this.radius = 16;
                this.speed = Math.random() * 2.5 + 4;
                this.health = 1;
                this.color = '#ff007f';
                break;
            case 'bomber':
                this.radius = 32;
                this.speed = Math.random() * 1.2 + 1.5;
                this.health = 5;
                this.color = '#9b51e0';
                break;
            case 'asteroid':
            default:
                this.radius = Math.random() * 22 + 14;
                this.speed = Math.random() * 2 + 2;
                this.health = Math.ceil(this.radius / 10);
                this.color = '#00f2fe';
                break;
        }
    }

    update() {
        this.y += this.speed;
        this.angle += this.rotationSpeed;
    }

    draw() {
        ctx.save();
        ctx.shadowBlur = 8;
        ctx.shadowColor = this.color;
        ctx.strokeStyle = this.color;
        ctx.lineWidth = 2;
        ctx.fillStyle = 'rgba(10, 10, 25, 0.8)';

        ctx.translate(this.x, this.y);
        ctx.rotate(this.angle);

        ctx.beginPath();
        if (this.type === 'asteroid') {
            // 繪製不規則多邊形隕石
            const points = 8;
            for (let i = 0; i < points; i++) {
                const angle = (i / points) * Math.PI * 2;
                // 用正弦波增加粗糙度
                const dist = this.radius * (0.85 + Math.sin(i * 1.7) * 0.15);
                const px = Math.cos(angle) * dist;
                const py = Math.sin(angle) * dist;
                if (i === 0) ctx.moveTo(px, py);
                else ctx.lineTo(px, py);
            }
        } else if (this.type === 'scout') {
            // 快速偵察機
            ctx.moveTo(0, 15);
            ctx.lineTo(-12, -10);
            ctx.lineTo(0, -4);
            ctx.lineTo(12, -10);
        } else if (this.type === 'bomber') {
            // 重型轟炸機
            ctx.moveTo(0, 22);
            ctx.lineTo(-24, 6);
            ctx.lineTo(-18, -16);
            ctx.lineTo(0, -6);
            ctx.lineTo(18, -16);
            ctx.lineTo(24, 6);
        }
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        ctx.restore();
    }
}

// 道具 (PowerUp)
class PowerUp {
    constructor(x, y, type) {
        this.x = x;
        this.y = y;
        this.type = type; // 'shield', 'double', 'laser', 'health'
        this.radius = 14;
        this.vy = 2.5;
        this.bobAngle = Math.random() * Math.PI;
        
        switch (type) {
            case 'shield':
                this.color = '#00f2fe';
                this.label = 'S';
                break;
            case 'double':
                this.color = '#ff007f';
                this.label = 'D';
                break;
            case 'laser':
                this.color = '#ffd700';
                this.label = 'L';
                break;
            case 'health':
                this.color = '#39ff14';
                this.label = 'H';
                break;
        }
    }

    update() {
        this.y += this.vy;
        this.bobAngle += 0.05;
        // 浮動左右擺動
        this.x += Math.sin(this.bobAngle) * 0.6;
    }

    draw() {
        ctx.save();
        ctx.shadowBlur = 15;
        ctx.shadowColor = this.color;
        ctx.strokeStyle = this.color;
        ctx.lineWidth = 2.5;
        
        // 呼吸發光背景
        const glowOpacity = 0.15 + Math.sin(this.bobAngle * 2) * 0.1;
        ctx.fillStyle = `rgba(${hexToRgb(this.color)}, ${glowOpacity})`;
        
        ctx.beginPath();
        // 外層六角形環
        for (let i = 0; i < 6; i++) {
            const angle = (i / 6) * Math.PI * 2;
            const px = this.x + Math.cos(angle) * this.radius;
            const py = this.y + Math.sin(angle) * this.radius;
            if (i === 0) ctx.moveTo(px, py);
            else ctx.lineTo(px, py);
        }
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // 內部字母標記
        ctx.fillStyle = '#ffffff';
        ctx.font = `bold 12px ${varColor('--font-game')}`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(this.label, this.x, this.y);
        ctx.restore();
    }
}

// 粒子 (Particle)
class Particle {
    constructor(x, y, vx, vy, color, size, maxLife) {
        this.x = x;
        this.y = y;
        this.vx = vx;
        this.vy = vy;
        this.color = color;
        this.size = size;
        this.maxLife = maxLife;
        this.life = maxLife;
    }

    update(dt) {
        this.x += this.vx;
        this.y += this.vy;
        this.life -= dt;
    }

    draw() {
        const alpha = Math.max(0, this.life / this.maxLife);
        ctx.save();
        ctx.fillStyle = this.color;
        ctx.globalAlpha = alpha;
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size * alpha, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
    }
}

// --- 4. 遊戲核心循環與邏輯 (Engine loop) ---
let lastTime = Date.now();

function gameLoop() {
    if (gameState !== 'PLAYING') return;

    const now = Date.now();
    const dt = now - lastTime;
    lastTime = now;

    // 清空背景
    ctx.fillStyle = '#07070c';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // 處理鏡頭震動 (Screen Shake)
    ctx.save();
    if (screenShakeAmount > 0.5) {
        const dx = (Math.random() - 0.5) * screenShakeAmount;
        const dy = (Math.random() - 0.5) * screenShakeAmount;
        ctx.translate(dx, dy);
        screenShakeAmount *= 0.88; // 衰減震動
    }

    // 1. 更新與繪製星空背景 (Parallax)
    stars.forEach(star => {
        star.y += star.speed;
        if (star.y > canvas.height) {
            star.y = 0;
            star.x = Math.random() * canvas.width;
        }
        ctx.fillStyle = star.color;
        ctx.fillRect(star.x, star.y, star.size, star.size);
    });

    // 2. 更新玩家
    player.update(dt);
    player.draw();

    // 3. 處理子彈
    for (let i = bullets.length - 1; i >= 0; i--) {
        const b = bullets[i];
        b.update();
        b.draw();
        
        // 超出畫布邊界刪除
        if (b.y < -20 || b.y > canvas.height + 20 || b.x < -20 || b.x > canvas.width + 20) {
            bullets.splice(i, 1);
        }
    }

    // 4. 生成敵軍
    if (now - lastEnemySpawnTime > enemySpawnInterval) {
        spawnEnemy();
        lastEnemySpawnTime = now;
    }

    // 5. 更新敵軍與碰撞
    for (let i = enemies.length - 1; i >= 0; i--) {
        const e = enemies[i];
        e.update();
        e.draw();

        // 敵機飛出畫布扣減能量 (漏掉敵機扣分)
        if (e.y > canvas.height + 40) {
            enemies.splice(i, 1);
            player.takeDamage(5); // 扣 5% 生命值作為懲罰
            resetMultiplier();
            continue;
        }

        // 敵軍與玩家碰撞
        const distToPlayer = Math.hypot(e.x - player.x, e.y - player.y);
        if (distToPlayer < e.radius + player.radius) {
            player.takeDamage(Math.ceil(e.radius / 1.5));
            explode(e.x, e.y, e.color, 15);
            enemies.splice(i, 1);
            continue;
        }

        // 敵軍與子彈碰撞
        for (let j = bullets.length - 1; j >= 0; j--) {
            const b = bullets[j];
            const distToBullet = Math.hypot(e.x - b.x, e.y - b.y);
            if (distToBullet < e.radius + b.radius) {
                e.health -= b.damage;
                // 產生火花
                for (let k = 0; k < 4; k++) {
                    particles.push(new Particle(
                        b.x, b.y,
                        (Math.random() - 0.5) * 6,
                        (Math.random() - 0.5) * 6,
                        b.color, 2, 120
                    ));
                }
                
                bullets.splice(j, 1);

                if (e.health <= 0) {
                    // 摧毀敵軍
                    sound.play('explosion');
                    explode(e.x, e.y, e.color, Math.ceil(e.radius / 1.2));
                    
                    // 加分與連擊乘數
                    score += Math.ceil(e.radius * 10) * multiplier;
                    incrementMultiplier();

                    // 機率掉落道具
                    if (Math.random() < 0.18) {
                        spawnPowerUp(e.x, e.y);
                    }

                    enemies.splice(i, 1);
                    break;
                }
            }
        }
    }

    // 6. 更新與收集道具
    for (let i = powerups.length - 1; i >= 0; i--) {
        const p = powerups[i];
        p.update();
        p.draw();

        // 超出邊界
        if (p.y > canvas.height + 30) {
            powerups.splice(i, 1);
            continue;
        }

        // 玩家拾取
        const dist = Math.hypot(p.x - player.x, p.y - player.y);
        if (dist < p.radius + player.radius) {
            collectPowerUp(p);
            powerups.splice(i, 1);
        }
    }

    // 7. 更新粒子
    for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.update(dt);
        if (p.life <= 0) {
            particles.splice(i, 1);
        } else {
            p.draw();
        }
    }

    // 還原鏡頭震動座標系
    ctx.restore();

    // 8. 更新 HUD 的 DOM 介面
    updateHUD();

    requestAnimationFrame(gameLoop);
}

// --- 5. 遊戲輔助控制與邏輯方法 ---

function spawnEnemy() {
    const x = Math.random() * (canvas.width - 80) + 40;
    
    // 依機率決定類型
    const r = Math.random();
    let type = 'asteroid';
    if (r < 0.2 && score > 8000) {
        type = 'bomber';
    } else if (r < 0.45 && score > 3000) {
        type = 'scout';
    }
    
    enemies.push(new Enemy(x, type));
}

function spawnPowerUp(x, y) {
    const types = ['shield', 'double', 'laser', 'health'];
    const type = types[Math.floor(Math.random() * types.length)];
    powerups.push(new PowerUp(x, y, type));
}

function collectPowerUp(p) {
    sound.play('powerup');
    
    // 浮空文字特效
    for (let i = 0; i < 8; i++) {
        particles.push(new Particle(
            p.x, p.y,
            (Math.random() - 0.5) * 8,
            (Math.random() - 0.5) * 8,
            p.color, 3.5, 300
        ));
    }

    switch (p.type) {
        case 'shield':
            player.shield = Math.min(player.maxShield, player.shield + 40);
            break;
        case 'health':
            player.energy = Math.min(player.maxEnergy, player.energy + 30);
            break;
        case 'double':
            player.doubleShotTimer = 8000; // 8秒雙倍射擊
            player.heavyLaserTimer = 0; // 互斥
            break;
        case 'laser':
            player.heavyLaserTimer = 6000; // 6秒重型雷射
            player.doubleShotTimer = 0; // 互斥
            break;
    }
}

function explode(x, y, color, count) {
    screenShakeAmount = Math.min(30, screenShakeAmount + count * 0.4);
    for (let i = 0; i < count; i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = Math.random() * 8 + 3;
        particles.push(new Particle(
            x, y,
            Math.cos(angle) * speed,
            Math.sin(angle) * speed,
            color,
            Math.random() * 3.5 + 1.5,
            Math.random() * 400 + 300
        ));
    }
}

// 連擊乘數系統
function incrementMultiplier() {
    if (multiplier < 10) {
        multiplier += 1;
    }
}

function resetMultiplier() {
    multiplier = 1;
}

// 格式化分數顯示 (例如 003,240)
function formatScore(num) {
    return num.toString().padStart(6, '0').replace(/\B(?=(\d{3})+(?!\d))/g, ",");
}

function updateHUD() {
    scoreDisplay.textContent = formatScore(score);
    multiplierDisplay.textContent = `x${multiplier}`;
    
    // 更新血條與能量條寬度百分比
    shieldBar.style.width = `${player.shield}%`;
    energyBar.style.width = `${player.energy}%`;
    
    // 更新 Buff 卡槽
    let activePowerupsHTML = '';
    if (player.doubleShotTimer > 0) {
        activePowerupsHTML += `<div class="powerup-icon double" title="雙重發射: ${Math.ceil(player.doubleShotTimer/1000)}s">D</div>`;
    }
    if (player.heavyLaserTimer > 0) {
        activePowerupsHTML += `<div class="powerup-icon laser" title="重型雷射: ${Math.ceil(player.heavyLaserTimer/1000)}s">L</div>`;
    }
    powerupSlots.innerHTML = activePowerupsHTML;

    // 難度隨分數動態攀升
    enemySpawnInterval = Math.max(450, 1200 - Math.floor(score / 500) * 50);
}

// --- 6. 遊戲流程控製方法 ---

function startGame() {
    sound.init();
    sound.play('powerup');

    gameState = 'PLAYING';
    score = 0;
    multiplier = 1;
    enemySpawnInterval = 1200;

    bullets = [];
    enemies = [];
    powerups = [];
    particles = [];
    
    player = new Player();
    pointerX = window.innerWidth / 2;
    pointerY = window.innerHeight * 0.8;

    startScreen.classList.add('hidden');
    gameOverScreen.classList.add('hidden');
    hud.classList.remove('hidden');

    lastTime = Date.now();
    lastEnemySpawnTime = Date.now();
    
    // 開始遊戲循環
    requestAnimationFrame(gameLoop);
}

function endGame() {
    gameState = 'GAMEOVER';
    sound.play('gameover');

    // 儲存高分
    if (score > highscore) {
        highscore = score;
        localStorage.setItem('neon_odyssey_highscore', highscore);
    }

    finalScore.textContent = formatScore(score);
    finalHighscore.textContent = formatScore(highscore);

    // 顯示結束面板
    hud.classList.add('hidden');
    gameOverScreen.classList.remove('hidden');
}

function showMainMenu() {
    gameState = 'START';
    startHighscore.textContent = formatScore(highscore);
    
    gameOverScreen.classList.add('hidden');
    startScreen.classList.remove('hidden');
    hud.classList.add('hidden');
    
    // 繪製靜態星空背景
    ctx.fillStyle = '#07070c';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
}

// --- 7. CSS 色彩解析輔助器 ---
function varColor(cssVarName) {
    return getComputedStyle(document.documentElement).getPropertyValue(cssVarName).trim();
}

function hexToRgb(hex) {
    let c;
    if(/^#([A-Fa-f0-9]{3}){1,2}$/.test(hex)){
        c= hex.substring(1).split('');
        if(c.length== 3){
            c= [c[0], c[0], c[1], c[1], c[2], c[2]];
        }
        c= '0x' + c.join('');
        return [(c>>16)&255, (c>>8)&255, c&255].join(',');
    }
    return '0,242,254'; // 預設 cyan
}

// 初次載入渲染靜態畫面
showMainMenu();
