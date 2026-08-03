import { Game, Bounty, ShopItem, PlatformMilestone } from "../types";

export const INITIAL_GAMES: Game[] = [
  {
    id: "game_space_blaster",
    title: "Neon Space Blaster",
    description: "Battle incoming alien starships in deep space! Dodge plasma fire and collect coin powerups.",
    category: "Action",
    difficulty: "Medium",
    thumbnailEmoji: "🚀",
    thumbnailURL: "https://images.unsplash.com/photo-1550745165-9bc0b252726f?auto=format&fit=crop&w=600&q=80",
    creatorId: "official_arcade",
    creatorName: "Arcade Master",
    creatorEmail: "prohexa65@gmail.com",
    verified: true,
    verificationScore: 98,
    verificationBadge: "🛡️ AI Certified Safe",
    contentRating: "Everyone (E)",
    plays: 1420,
    likes: 312,
    createdAt: new Date().toISOString(),
    html: `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <style>
    body { margin:0; background:#070b19; color:#fff; font-family:sans-serif; overflow:hidden; display:flex; flex-direction:column; align-items:center; justify-content:center; height:100vh; }
    canvas { background:#030712; border:2px solid #3b82f6; border-radius:12px; box-shadow:0 0 20px #3b82f6aa; cursor:crosshair; }
    #ui { position:absolute; top:20px; display:flex; gap:20px; font-weight:bold; font-size:18px; text-shadow:0 0 10px #22d3ee; }
  </style>
</head>
<body>
  <div id="ui"><div>Score: <span id="score">0</span></div><div>Coins: <span id="coins">0</span></div></div>
  <canvas id="c" width="480" height="540"></canvas>
  <script>
    const canvas = document.getElementById('c'), ctx = canvas.getContext('2d');
    let score = 0, coinsEarned = 0, gameOver = false;
    let player = { x: 220, y: 460, w: 40, h: 40, speed: 6 };
    let bullets = [], enemies = [], coins = [], keys = {};

    window.addEventListener('keydown', e => keys[e.code] = true);
    window.addEventListener('keyup', e => keys[e.code] = false);

    function spawnEnemy() {
      enemies.push({ x: Math.random() * 440, y: -30, w: 32, h: 32, speed: 2 + Math.random() * 2.5 });
    }
    setInterval(() => { if (!gameOver) spawnEnemy(); }, 900);

    function update() {
      if (gameOver) return;
      if (keys['ArrowLeft'] || keys['KeyA']) player.x = Math.max(0, player.x - player.speed);
      if (keys['ArrowRight'] || keys['KeyD']) player.x = Math.min(440, player.x + player.speed);
      if (keys['Space']) {
        if (!player.lastShot || Date.now() - player.lastShot > 180) {
          bullets.push({ x: player.x + 16, y: player.y, speed: 9 });
          player.lastShot = Date.now();
        }
      }

      bullets.forEach((b, i) => {
        b.y -= b.speed;
        if (b.y < -10) bullets.splice(i, 1);
      });

      enemies.forEach((e, i) => {
        e.y += e.speed;
        if (e.y > 540) gameOver = true;
        
        bullets.forEach((b, bi) => {
          if (b.x > e.x && b.x < e.x + e.w && b.y > e.y && b.y < e.y + e.h) {
            score += 10;
            if (Math.random() > 0.5) coins.push({ x: e.x, y: e.y, speed: 2 });
            enemies.splice(i, 1);
            bullets.splice(bi, 1);
            document.getElementById('score').innerText = score;
          }
        });
      });

      coins.forEach((c, i) => {
        c.y += c.speed;
        if (c.y > 540) coins.splice(i, 1);
        if (Math.abs(c.x - player.x) < 30 && Math.abs(c.y - player.y) < 30) {
          coinsEarned += 5;
          coins.splice(i, 1);
          document.getElementById('coins').innerText = coinsEarned;
          window.parent.postMessage({ type: 'EARN_COINS', amount: 5 }, '*');
        }
      });
    }

    function draw() {
      ctx.clearRect(0,0,480,540);
      // Player
      ctx.fillStyle = '#38bdf8';
      ctx.beginPath();
      ctx.moveTo(player.x + 20, player.y);
      ctx.lineTo(player.x, player.y + 40);
      ctx.lineTo(player.x + 40, player.y + 40);
      ctx.fill();

      // Bullets
      ctx.fillStyle = '#facc15';
      bullets.forEach(b => ctx.fillRect(b.x - 2, b.y, 4, 12));

      // Enemies
      ctx.fillStyle = '#f43f5e';
      enemies.forEach(e => ctx.fillRect(e.x, e.y, e.w, e.h));

      // Coins
      ctx.fillStyle = '#eab308';
      coins.forEach(c => {
        ctx.beginPath();
        ctx.arc(c.x + 10, c.y + 10, 8, 0, Math.PI * 2);
        ctx.fill();
      });

      if (gameOver) {
        ctx.fillStyle = 'rgba(0,0,0,0.85)';
        ctx.fillRect(0,0,480,540);
        ctx.fillStyle = '#f43f5e';
        ctx.font = 'bold 32px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('GAME OVER', 240, 240);
        ctx.fillStyle = '#fff';
        ctx.font = '18px sans-serif';
        ctx.fillText('Final Score: ' + score, 240, 280);
        ctx.fillText('Press R to Restart', 240, 320);
      }
    }

    window.addEventListener('keydown', e => {
      if (gameOver && (e.code === 'KeyR' || e.code === 'Space')) {
        score = 0; coinsEarned = 0; gameOver = false; enemies = []; bullets = []; coins = [];
        document.getElementById('score').innerText = '0';
        document.getElementById('coins').innerText = '0';
      }
    });

    function loop() { update(); draw(); requestAnimationFrame(loop); }
    loop();
  </script>
</body>
</html>`
  },
  {
    id: "game_cyber_runner",
    title: "Cyberpunk Brick Breaker",
    description: "Smasher classic re-imagined with neon lasers and dynamic coin rewards!",
    category: "Retro",
    difficulty: "Easy",
    thumbnailEmoji: "🕹️",
    thumbnailURL: "https://images.unsplash.com/photo-1511512578047-dfb367046420?auto=format&fit=crop&w=600&q=80",
    creatorId: "cyber_studio",
    creatorName: "CyberStudio",
    creatorEmail: "creator@cyberstudio.dev",
    verified: true,
    verificationScore: 95,
    verificationBadge: "🛡️ Verified Arcade Classic",
    contentRating: "Everyone (E)",
    plays: 890,
    likes: 215,
    createdAt: new Date().toISOString(),
    html: `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <style>
    body { margin:0; background:#0f172a; color:#fff; font-family:sans-serif; display:flex; flex-direction:column; align-items:center; justify-content:center; height:100vh; }
    canvas { background:#020617; border:2px solid #a855f7; border-radius:12px; box-shadow:0 0 25px #a855f7aa; }
    #stats { margin-bottom:12px; font-weight:bold; font-size:20px; color:#facc15; }
  </style>
</head>
<body>
  <div id="stats">Score: <span id="score">0</span></div>
  <canvas id="c" width="480" height="400"></canvas>
  <script>
    const canvas = document.getElementById('c'), ctx = canvas.getContext('2d');
    let paddle = { x: 190, w: 100, h: 14 };
    let ball = { x: 240, y: 300, dx: 4, dy: -4, r: 8 };
    let bricks = [], score = 0, gameOver = false;

    for (let r = 0; r < 4; r++) {
      for (let c = 0; c < 6; c++) {
        bricks.push({ x: 15 + c * 75, y: 30 + r * 30, w: 68, h: 20, active: true });
      }
    }

    canvas.addEventListener('mousemove', e => {
      const rect = canvas.getBoundingClientRect();
      paddle.x = Math.max(0, Math.min(480 - paddle.w, e.clientX - rect.left - paddle.w / 2));
    });

    function update() {
      if (gameOver) return;
      ball.x += ball.dx; ball.y += ball.dy;

      if (ball.x < ball.r || ball.x > 480 - ball.r) ball.dx *= -1;
      if (ball.y < ball.r) ball.dy *= -1;

      if (ball.y > 400 - ball.r) {
        gameOver = true;
      }

      if (ball.y + ball.r >= 380 && ball.x >= paddle.x && ball.x <= paddle.x + paddle.w) {
        ball.dy = -Math.abs(ball.dy);
      }

      bricks.forEach(b => {
        if (b.active && ball.x > b.x && ball.x < b.x + b.w && ball.y > b.y && ball.y < b.y + b.h) {
          b.active = false;
          ball.dy *= -1;
          score += 20;
          document.getElementById('score').innerText = score;
          window.parent.postMessage({ type: 'EARN_COINS', amount: 10 }, '*');
        }
      });
    }

    function draw() {
      ctx.clearRect(0,0,480,400);
      // Paddle
      ctx.fillStyle = '#a855f7';
      ctx.fillRect(paddle.x, 380, paddle.w, paddle.h);
      // Ball
      ctx.fillStyle = '#22d3ee';
      ctx.beginPath(); ctx.arc(ball.x, ball.y, ball.r, 0, Math.PI * 2); ctx.fill();
      // Bricks
      bricks.forEach(b => {
        if (b.active) {
          ctx.fillStyle = '#f43f5e';
          ctx.fillRect(b.x, b.y, b.w, b.h);
        }
      });

      if (gameOver) {
        ctx.fillStyle = 'rgba(0,0,0,0.8)';
        ctx.fillRect(0,0,480,400);
        ctx.fillStyle = '#facc15';
        ctx.font = '28px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('Game Over! Score: ' + score, 240, 200);
      }
    }

    function loop() { update(); draw(); requestAnimationFrame(loop); }
    loop();
  </script>
</body>
</html>`
  }
];

export const INITIAL_BOUNTIES: Bounty[] = [
  {
    id: "bounty_space_1",
    gameId: "game_space_blaster",
    gameTitle: "Neon Space Blaster",
    title: "Space Ace Challenge",
    rules: "Score 150+ points in Neon Space Blaster to earn 500 Coins!",
    difficulty: "Medium",
    rewardCoins: 500,
    rewardRubies: 5,
    active: true,
    creatorId: "official_arcade"
  },
  {
    id: "bounty_retro_1",
    gameId: "game_cyber_runner",
    gameTitle: "Cyberpunk Brick Breaker",
    title: "Brick Smasher Boss",
    rules: "Clear at least 10 bricks in a single round.",
    difficulty: "Easy",
    rewardCoins: 300,
    rewardRubies: 2,
    active: true,
    creatorId: "cyber_studio"
  }
];

export const INITIAL_SHOP_ITEMS: ShopItem[] = [
  // Banners
  { id: "banner_cyber", name: "Cyberpunk Neon Banner", type: "banners", cost: 500, currency: "coins", description: "Vibrant glowing purple & cyan profile cover.", emoji: "🌃", gradient: "linear-gradient(135deg, #a855f7, #06b6d4)" },
  { id: "banner_gold", name: "Arcade Royalty Banner", type: "banners", cost: 1200, currency: "coins", description: "Luxurious gold foil banner for top champions.", emoji: "👑", gradient: "linear-gradient(135deg, #f59e0b, #d97706)" },
  { id: "banner_ruby", name: "Ruby Eclipse Banner", type: "banners", cost: 15, currency: "rubies", description: "Exclusive crimson ruby shimmer cover.", emoji: "💎", gradient: "linear-gradient(135deg, #ec4899, #be123c)" },

  // Glows
  { id: "glow_white", name: "Classic White Glow", type: "glows", cost: 0, currency: "coins", description: "Default clean border glow.", emoji: "⚪" },
  { id: "glow_cyan", name: "Laser Cyan Glow", type: "glows", cost: 600, currency: "coins", description: "Electric blue profile aura.", emoji: "🔷" },
  { id: "glow_gold", name: "Gold Prestige Glow", type: "glows", cost: 1500, currency: "coins", description: "Radiant golden halo.", emoji: "🟨" },
  { id: "glow_rainbow", name: "Rainbow Spectrum Glow", type: "glows", cost: 20, currency: "rubies", description: "Animated multi-color spectrum.", emoji: "🌈" },

  // Badges
  { id: "badge_creator", name: "AI Master Creator", type: "badges", cost: 800, currency: "coins", description: "Badge for game builders.", emoji: "🛠️" },
  { id: "badge_verified", name: "Verified Champion", type: "badges", cost: 10, currency: "rubies", description: "Official platform verification badge.", emoji: "✅" },

  // Powerups & Asset Packs
  { id: "power_double_coins", name: "2x Coin Multiplier Pack", type: "powerups", cost: 1000, currency: "coins", description: "Doubles coin earnings in supported HTML games.", emoji: "⚡" },
  { id: "power_ruby_pack", name: "Creator Sound FX Asset Pack", type: "powerups", cost: 25, currency: "rubies", description: "Synth sound effects library for Gemini game generator.", emoji: "🎵" }
];

export const INITIAL_MILESTONES: PlatformMilestone[] = [
  {
    id: "m_first_game",
    title: "First Steps",
    description: "Play your first game in Bounty Arcade",
    rewardCoins: 200,
    rewardRubies: 2,
    icon: "🎮",
    targetCount: 1,
    currentProgressKey: "gamesPlayed"
  },
  {
    id: "m_arcade_veteran",
    title: "Arcade Veteran",
    description: "Play 10 arcade games",
    rewardCoins: 800,
    rewardRubies: 5,
    icon: "🏆",
    targetCount: 10,
    currentProgressKey: "gamesPlayed"
  },
  {
    id: "m_bounty_hunter",
    title: "Bounty Master",
    description: "Accumulate 500 Bounty Points",
    rewardCoins: 1500,
    rewardRubies: 10,
    icon: "🎯",
    targetCount: 500,
    currentProgressKey: "bountyPoints"
  }
];
