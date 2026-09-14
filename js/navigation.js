/* =================================================================
 * navigation.js — Accordions, works links, clipboard, toast,
 *                 back navigation and reading progress bar
 * ================================================================= */

(function () {
    const Navigation = {
        /* Accordion open/closed state (homepage sections) */
        sectionStates: { works: true, contact: true },

        init() {
            this.initAccordions();
            this.initWorksLinks();
            this.initCopyButtons();
            this.initBackButtons();
            this.initBulletHovers();
            this.initProgressBar();

            ['works', 'contact'].forEach((key) => this.setBullet(key));
        },

        /* ---------- Homepage accordions (works / contact) ---------- */
        initAccordions() {
            document.querySelectorAll('[data-section]').forEach((header) => {
                const key = header.getAttribute('data-section');
                header.addEventListener('click', () => this.toggleSection(key));
            });
        },

        toggleSection(key) {
            this.sectionStates[key] = !this.sectionStates[key];
            const accordion = document.getElementById(key + '-accordion');
            const bullet = document.getElementById(key + '-bullet');

            if (this.sectionStates[key]) {
                if (accordion) accordion.classList.remove('collapsed');
                if (bullet) bullet.textContent = '↑';
            } else {
                if (accordion) accordion.classList.add('collapsed');
                if (bullet) bullet.textContent = '→';
            }
        },

        setBullet(key) {
            const bullet = document.getElementById(key + '-bullet');
            if (bullet) bullet.textContent = this.sectionStates[key] ? '●' : '○';
        },

        /* ---------- Works list interactions (event delegation) ---------- */
        initWorksLinks() {
            const list = document.getElementById('works-list');
            if (!list) return;

            list.addEventListener('click', (e) => {
                const link = e.target.closest('a[data-proj-id]');
                if (!link) return;

                const proj = window.PORTFOLIO_DATA.projects.find(
                    (p) => p.id === link.getAttribute('data-proj-id')
                );
                if (!proj || !proj.page) {
                    // No subpage yet — show "coming soon" toast
                    e.preventDefault();
                    const lang = window.Language.getLang();
                    const template = window.PORTFOLIO_DATA.profile[lang].toasts.comingSoon;
                    this.showToast(template.replace('{project}', proj ? proj.id : ''));
                }
                // Otherwise let the normal anchor navigation proceed.
            });
        },

        /* ---------- Back-to-home buttons on subpages ---------- */
        initBackButtons() {
            document.addEventListener('click', (e) => {
                if (e.target.closest('[data-action="back-home"]')) {
                    const base = document.body.dataset.base || '';
                    window.location.href = base + 'index.html';
                }
            });
        },

        /* ---------- Contact: copy to clipboard ---------- */
        initCopyButtons() {
            document.querySelectorAll('[data-copy-value]').forEach((btn) => {
                btn.addEventListener('click', () => {
                    this.copyToClipboard(
                        btn.getAttribute('data-copy-value'),
                        btn.getAttribute('data-copy-label')
                    );
                });
            });
        },

        copyToClipboard(textToCopy, labelType) {
            const lang = window.Language.getLang();
            const labelName = lang === 'zh'
                ? (labelType === 'email' ? '邮箱' : '微信')
                : labelType;

            if (navigator.clipboard && window.isSecureContext) {
                navigator.clipboard.writeText(textToCopy).then(() => {
                    const msg = window.PORTFOLIO_DATA.profile[lang].toasts.copied
                        .replace('{label}', labelName);
                    this.showToast(msg);
                }).catch(() => {
                    this.fallbackCopy(textToCopy, labelName);
                });
            } else {
                this.fallbackCopy(textToCopy, labelName);
            }
        },

        fallbackCopy(text, labelName) {
            const lang = window.Language.getLang();
            const textArea = document.createElement('textarea');
            textArea.value = text;
            textArea.className = 'copy-helper-textarea';
            document.body.appendChild(textArea);
            textArea.focus();
            textArea.select();
            try {
                document.execCommand('copy');
                const msg = window.PORTFOLIO_DATA.profile[lang].toasts.copied
                    .replace('{label}', labelName);
                this.showToast(msg);
            } catch (err) {
                const msg = window.PORTFOLIO_DATA.profile[lang].toasts.failed
                    .replace('{label}', labelName);
                this.showToast(msg);
            }
            document.body.removeChild(textArea);
        },

        /* ---------- Toast ---------- */
        showToast(msg) {
            const toast = document.getElementById('toast');
            const toastMessage = document.getElementById('toastMessage');
            if (!toast || !toastMessage) return;

            toastMessage.textContent = msg;
            toast.classList.add('show');

            clearTimeout(this._toastTimeout);
            this._toastTimeout = setTimeout(() => {
                toast.classList.remove('show');
            }, 2200);
        },

        /* ---------- Bullet hover affordances ---------- */
        initBulletHovers() {
            // List-item dash swaps to an arrow on hover
            document.addEventListener('mouseover', (e) => {
                const dash = e.target.closest('.bullet-item')?.querySelector('.sub-dash');
                if (dash) dash.textContent = '→';

                const header = e.target.closest('[data-section]');
                if (header) {
                    const key = header.getAttribute('data-section');
                    const bullet = document.getElementById(key + '-bullet');
                    if (bullet) bullet.textContent = this.sectionStates[key] ? '↑' : '→';
                }
            });
            document.addEventListener('mouseout', (e) => {
                const item = e.target.closest('.bullet-item');
                if (item && e.relatedTarget && !item.contains(e.relatedTarget)) {
                    const dash = item.querySelector('.sub-dash');
                    if (dash) dash.textContent = '-';
                }

                const header = e.target.closest('[data-section]');
                if (header && (!e.relatedTarget || !header.contains(e.relatedTarget))) {
                    const key = header.getAttribute('data-section');
                    const bullet = document.getElementById(key + '-bullet');
                    if (bullet) bullet.textContent = this.sectionStates[key] ? '●' : '○';
                }
            });
        },

        /* ---------- Reading progress bar (subpages) ---------- */
        initProgressBar() {
            window.addEventListener('scroll', () => {
                const progressBar = document.getElementById('progress-bar');
                if (!progressBar) return;
                const winScroll = document.body.scrollTop || document.documentElement.scrollTop;
                const height = document.documentElement.scrollHeight - document.documentElement.clientHeight;
                const scrolled = height > 0 ? (winScroll / height) * 100 : 0;
                progressBar.style.width = scrolled + '%';
            });
        }
    };

    window.Navigation = Navigation;
})();
