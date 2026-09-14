/* =================================================================
 * prosthetic-viewer.js — KINETIC-GUARD subpage canvases:
 *   1. 3D interactive gait & sensor simulator
 *   2. Live telemetry waveform (pitch angle vs risk score)
 * Only activates on pages that contain the canvases.
 * ================================================================= */

(function () {
    const ProstheticViewer = {

        init() {
            this.initProstheticCanvas();
            this.initWaveformCanvas();
        },

        /* ---------------- 3D prosthetic limb simulator ---------------- */
        initProstheticCanvas() {
            const canvas = document.getElementById('prosthetic-canvas');
            if (!canvas) return;
            const ctx = canvas.getContext('2d');

            let rotationAngle = 0;
            let isDragging = false;
            let previousMouseX = 0;
            let showSensors = true;
            let isWalking = true;
            let walkTime = 0;

            const resize = () => {
                if (!canvas.parentElement) return;
                canvas.width = canvas.parentElement.clientWidth;
                canvas.height = 480;
            };
            resize();
            window.addEventListener('resize', resize);

            canvas.addEventListener('mousedown', (e) => {
                isDragging = true;
                previousMouseX = e.clientX;
            });
            window.addEventListener('mouseup', () => { isDragging = false; });
            canvas.addEventListener('mousemove', (e) => {
                if (isDragging) {
                    rotationAngle += (e.clientX - previousMouseX) * 0.01;
                    previousMouseX = e.clientX;
                }
            });

            const sensorsBtn = document.getElementById('btn-toggle-sensors');
            if (sensorsBtn) {
                sensorsBtn.addEventListener('click', () => {
                    showSensors = !showSensors;
                });
            }

            const walkBtn = document.getElementById('btn-toggle-walk');
            const walkLabel = document.getElementById('label-walk');

            const updateWalkLabel = () => {
                if (!walkLabel) return;
                const lang = window.Language ? window.Language.getLang() : 'en';
                walkLabel.textContent = isWalking
                    ? (lang === 'zh' ? '模拟步态运动' : 'Simulate Gait')
                    : (lang === 'zh' ? '静态观察' : 'Static View');
            };

            if (walkBtn) {
                walkBtn.addEventListener('click', () => {
                    isWalking = !isWalking;
                    updateWalkLabel();
                });
            }
            document.addEventListener('languagechange', updateWalkLabel);

            const draw = () => {
                ctx.clearRect(0, 0, canvas.width, canvas.height);

                const isDark = document.documentElement.classList.contains('dark');
                const centerX = canvas.width / 2;
                const centerY = canvas.height / 2 - 20;
                const lang = window.Language ? window.Language.getLang() : 'en';

                if (isWalking) walkTime += 0.035;

                const pitchSwing = isWalking ? Math.sin(walkTime) * 0.22 : 0;
                const kneeFlexion = isWalking ? Math.max(0, Math.sin(walkTime + 0.8) * 0.35) : 0;

                ctx.save();
                ctx.translate(centerX, centerY);

                const cosR = Math.cos(rotationAngle);
                ctx.rotate(pitchSwing);

                // Socket / Upper Frame
                ctx.fillStyle = isDark ? '#334155' : '#e2e8f0';
                ctx.strokeStyle = isDark ? '#64748b' : '#94a3b8';
                ctx.lineWidth = 2;
                ctx.beginPath();
                ctx.moveTo(-45 * cosR, -140);
                ctx.lineTo(45 * cosR, -140);
                ctx.lineTo(28 * cosR, -40);
                ctx.lineTo(-28 * cosR, -40);
                ctx.closePath();
                ctx.fill();
                ctx.stroke();

                // Arduino Board Bracket on Frame
                ctx.fillStyle = isDark ? '#1e293b' : '#ffffff';
                ctx.strokeStyle = '#ea580c';
                ctx.lineWidth = 1.5;
                ctx.fillRect(-22 * cosR, -105, 44 * cosR, 35);
                ctx.strokeRect(-22 * cosR, -105, 44 * cosR, 35);
                ctx.fillStyle = '#ea580c';
                ctx.font = 'bold 9px monospace';
                ctx.fillText('ARDUINO UNO', -20 * cosR, -85);

                // Knee Servo Joint Section
                ctx.translate(0, -40);
                ctx.rotate(kneeFlexion);

                ctx.fillStyle = isDark ? '#0f172a' : '#334155';
                ctx.strokeStyle = '#0284c7';
                ctx.lineWidth = 2;
                ctx.beginPath();
                ctx.arc(0, 0, 18, 0, Math.PI * 2);
                ctx.fill();
                ctx.stroke();

                // IMU Marker
                if (showSensors) {
                    ctx.fillStyle = '#0284c7';
                    ctx.beginPath();
                    ctx.arc(-18 * cosR, 0, 5, 0, Math.PI * 2);
                    ctx.fill();
                    ctx.font = 'bold 10px monospace';
                    const imuText = lang === 'zh' ? 'MPU6050 陀螺仪' : 'MPU6050 IMU';
                    ctx.fillText(imuText, -18 * cosR - 85, 4);
                }

                // Shank Shaft
                ctx.fillStyle = isDark ? '#475569' : '#64748b';
                ctx.strokeStyle = isDark ? '#1e293b' : '#334155';
                ctx.lineWidth = 1.5;
                ctx.fillRect(-8 * cosR, 0, 16 * cosR, 135);
                ctx.strokeRect(-8 * cosR, 0, 16 * cosR, 135);

                // Ankle & Foot
                ctx.translate(0, 135);
                ctx.strokeStyle = isDark ? '#cbd5e1' : '#1e293b';
                ctx.lineWidth = 3;
                ctx.beginPath();
                ctx.moveTo(-15 * cosR, 5);
                ctx.lineTo(10 * cosR, 20);
                ctx.lineTo(55 * cosR, 20);
                ctx.stroke();

                // FSR Sensors Array
                if (showSensors) {
                    ctx.fillStyle = '#ea580c';
                    ctx.beginPath();
                    ctx.arc(-10 * cosR, 10, 4.5, 0, Math.PI * 2);
                    ctx.arc(45 * cosR, 20, 4.5, 0, Math.PI * 2);
                    ctx.fill();

                    ctx.fillStyle = '#ea580c';
                    ctx.font = 'bold 9px monospace';
                    const fsrText = lang === 'zh' ? 'FSR 压力计阵列' : 'FSR Sensor Array';
                    ctx.fillText(fsrText, 5 * cosR, 34);
                }

                ctx.restore();
                requestAnimationFrame(draw);
            };

            draw();
        },

        /* ---------------- Telemetry waveform ---------------- */
        initWaveformCanvas() {
            const waveCanvas = document.getElementById('waveform-canvas');
            if (!waveCanvas) return;
            const waveCtx = waveCanvas.getContext('2d');

            let waveOffset = 0;

            const resize = () => {
                if (!waveCanvas.parentElement) return;
                waveCanvas.width = waveCanvas.parentElement.clientWidth;
                waveCanvas.height = 160;
            };
            resize();
            window.addEventListener('resize', resize);

            const drawWaveforms = () => {
                waveCtx.clearRect(0, 0, waveCanvas.width, waveCanvas.height);

                const isDark = document.documentElement.classList.contains('dark');
                waveCtx.strokeStyle = isDark ? 'rgba(255, 255, 255, 0.05)' : 'rgba(15, 23, 42, 0.06)';
                waveCtx.lineWidth = 1;
                for (let x = 0; x < waveCanvas.width; x += 30) {
                    waveCtx.beginPath();
                    waveCtx.moveTo(x, 0);
                    waveCtx.lineTo(x, waveCanvas.height);
                    waveCtx.stroke();
                }

                waveOffset += 0.04;

                // Pitch Angle (Cyan)
                waveCtx.strokeStyle = '#0284c7';
                waveCtx.lineWidth = 2;
                waveCtx.beginPath();
                for (let x = 0; x < waveCanvas.width; x++) {
                    const t = (x * 0.02) + waveOffset;
                    const val = Math.sin(t) * 25 + Math.cos(t * 2) * 8;
                    const y = waveCanvas.height / 2 - val;
                    if (x === 0) waveCtx.moveTo(x, y);
                    else waveCtx.lineTo(x, y);
                }
                waveCtx.stroke();

                // Risk Score (Orange)
                waveCtx.strokeStyle = '#ea580c';
                waveCtx.lineWidth = 2;
                waveCtx.beginPath();
                for (let x = 0; x < waveCanvas.width; x++) {
                    const t = (x * 0.02) + waveOffset;
                    const rawPitch = Math.abs(Math.sin(t) * 25);
                    const riskVal = rawPitch > 18 ? (rawPitch - 18) * 4 : 5;
                    const y = waveCanvas.height - 20 - riskVal;
                    if (x === 0) waveCtx.moveTo(x, y);
                    else waveCtx.lineTo(x, y);
                }
                waveCtx.stroke();

                requestAnimationFrame(drawWaveforms);
            };

            drawWaveforms();
        }
    };

    window.ProstheticViewer = ProstheticViewer;
})();
