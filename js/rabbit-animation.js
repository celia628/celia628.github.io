/* =================================================================
 * rabbit-animation.js — Animated pixel rabbits on the homepage
 *                         (canvas background, no external assets)
 * ================================================================= */

(function () {
    const rabbitSpriteFrame0 = [
        ".........bbb......",
        "........b###b.bb..",
        ".......b#####b##b.",
        "......b##########b",
        ".....bbbb########b",
        "....b############b",
        "...b#o###########b",
        "..b##############b",
        ".b###############b",
        ".b###############b",
        "b################b",
        ".b##############b.",
        "..bbbb.....bbbb..."
    ];

    const rabbitSpriteFrame1 = [
        "..................",
        "......bbb...bb....",
        ".....b###b.b##b...",
        "....b##########b..",
        "...bbbb########b..",
        "..b############b..",
        ".b#o############b.",
        "b################b",
        "b################b",
        ".b##############b.",
        "..b############b..",
        "...bbb......bbb..."
    ];

    const rabbitSpriteFrame2 = [
        "..................",
        "....bbb...bb......",
        "...b###b.b##b.....",
        "..b##########b....",
        ".bbbb########b....",
        "b############b....",
        "b#o###########bb..",
        ".###############b.",
        "..###############b",
        "...#############b.",
        "....b##########b..",
        ".....bbb....bbb..."
    ];

    class PixelRabbit {
        constructor(id) {
            this.id = id;
            this.reset(true);
        }

        reset(isInitial = false) {
            const scaleOptions = [1.6, 2.4, 3.4];
            this.scale = scaleOptions[Math.floor(Math.random() * scaleOptions.length)];

            const w = window.innerWidth || 1000;
            const h = window.innerHeight || 800;

            this.groundY = h * (0.78 + Math.random() * 0.14);

            this.baseSpeed = 0.5 + Math.random() * 0.5;
            this.dir = Math.random() < 0.5 ? 1 : -1;
            this.speed = this.baseSpeed * this.dir;

            if (isInitial && Math.random() < 0.6) {
                this.x = Math.random() * (w - 150) + 75;
                this.state = Math.random() < 0.35 ? 'PAUSED' : 'WALKING';
                if (this.state === 'PAUSED') {
                    this.pauseUntil = Date.now() + 2000 + Math.random() * 2000;
                }
            } else {
                this.state = 'OFFSCREEN';
                this.x = this.dir === 1 ? -120 : w + 120;
                this.respawnTime = Date.now() + 2000 + Math.random() * 6000;
            }

            this.hopProgress = 0;
            this.scheduleNextPause();
        }

        scheduleNextPause() {
            this.nextPauseDistance = 120 + Math.random() * 260;
            this.distanceRun = 0;
        }

        update(width) {
            const now = Date.now();

            if (this.state === 'OFFSCREEN') {
                if (now >= this.respawnTime) {
                    this.state = 'WALKING';
                    this.scheduleNextPause();
                }
                return;
            }

            if (this.state === 'PAUSED') {
                this.hopProgress = 0;
                if (now >= this.pauseUntil) {
                    this.state = 'WALKING';
                    this.scheduleNextPause();
                    if (Math.random() < 0.35) {
                        this.dir *= -1;
                        this.speed = this.baseSpeed * this.dir;
                    }
                }
                return;
            }

            if (this.state === 'WALKING') {
                this.x += this.speed;
                this.distanceRun += Math.abs(this.speed);
                this.hopProgress += 0.055;

                if (this.distanceRun >= this.nextPauseDistance) {
                    if (Math.sin(this.hopProgress) <= 0.12) {
                        this.state = 'PAUSED';
                        const pauseMs = 2000 + Math.random() * 2000;
                        this.pauseUntil = now + pauseMs;
                        return;
                    }
                }

                const rabbitWidth = 18 * this.scale;
                if ((this.dir === 1 && this.x > width + 100) ||
                    (this.dir === -1 && this.x < -rabbitWidth - 100)) {
                    this.reset(false);
                }
            }
        }

        draw(ctx, isDark) {
            if (this.state === 'OFFSCREEN') return;

            const isHopping = this.state === 'WALKING' && Math.sin(this.hopProgress) > 0.15;
            let frame = rabbitSpriteFrame0;
            if (isHopping) {
                frame = (Math.sin(this.hopProgress) > 0.6) ? rabbitSpriteFrame2 : rabbitSpriteFrame1;
            }

            const hopHeight = isHopping ? Math.sin(this.hopProgress) * (10 * (this.scale / 3.0)) : 0;
            const currentY = this.groundY - hopHeight;

            const palette = {
                'b': isDark ? '#ededed' : '#0a0a0a',
                '#': isDark ? '#ededed' : '#0a0a0a',
                'p': isDark ? '#a3a3a3' : '#404040',
                'o': isDark ? '#0a0a0a' : '#ededed'
            };

            const rows = frame.length;
            const cols = frame[0].length;

            for (let r = 0; r < rows; r++) {
                for (let c = 0; c < cols; c++) {
                    const char = frame[r][c];
                    if (char === '.') continue;

                    const drawC = this.dir === 1 ? c : (cols - 1 - c);
                    const px = Math.floor(this.x + drawC * this.scale);
                    const py = Math.floor(currentY + r * this.scale);

                    ctx.fillStyle = palette[char] || palette['#'];
                    ctx.fillRect(px, py, Math.ceil(this.scale), Math.ceil(this.scale));
                }
            }
        }
    }

    const RabbitAnimation = {
        canvas: null,
        ctx: null,
        rabbits: [],

        init() {
            this.canvas = document.getElementById('rabbitCanvas');
            if (!this.canvas) return;
            this.ctx = this.canvas.getContext('2d');

            this.rabbits = [
                new PixelRabbit(1),
                new PixelRabbit(2),
                new PixelRabbit(3)
            ];

            window.addEventListener('resize', () => this.resize());
            this.resize();
            this.animate();
        },

        resize() {
            if (!this.canvas) return;
            this.canvas.width = window.innerWidth;
            this.canvas.height = window.innerHeight;
            if (this.rabbits.length > 0) {
                const h = window.innerHeight;
                this.rabbits[0].groundY = h * 0.86;
                this.rabbits[1].groundY = h * 0.89;
                this.rabbits[2].groundY = h * 0.83;
            }
        },

        animate() {
            if (this.ctx && this.canvas) {
                this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
                const isDark = document.documentElement.classList.contains('dark');
                this.rabbits.forEach((rabbit) => {
                    rabbit.update(this.canvas.width);
                    rabbit.draw(this.ctx, isDark);
                });
            }
            requestAnimationFrame(() => this.animate());
        }
    };

    window.RabbitAnimation = RabbitAnimation;
})();
