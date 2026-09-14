/* =================================================================
 * main.js — Application bootstrap & custom orb cursor
 *
 * Load order:  data.js → theme.js → language.js → navigation.js
 *              → rabbit-animation.js → prosthetic-viewer.js → main.js
 * ================================================================= */

(function () {
    const App = {
        /* ---- Safe localStorage wrapper ---- */
        storage: {
            get(key) {
                try { return localStorage.getItem(key); } catch (e) { return null; }
            },
            set(key, val) {
                try { localStorage.setItem(key, val); } catch (e) { /* noop */ }
            }
        },

        /* ---- Custom follower-orb cursor ---- */
        cursor: {
            el: null,
            mouseX: -100,
            mouseY: -100,
            cursorX: -100,
            cursorY: -100,

            init() {
                this.el = document.getElementById('custom-cursor');
                if (!this.el) return;

                document.addEventListener('mousemove', (e) => {
                    this.mouseX = e.clientX;
                    this.mouseY = e.clientY;
                });

                document.addEventListener('mousedown', () =>
                    document.body.classList.add('cursor-active'));
                document.addEventListener('mouseup', () =>
                    document.body.classList.remove('cursor-active'));

                // Hover enlarge on interactive elements (delegated)
                document.addEventListener('mouseover', (e) => {
                    if (e.target.closest('a, button, .hover-link, [data-section]')) {
                        document.body.classList.add('cursor-hover');
                    }
                });
                document.addEventListener('mouseout', (e) => {
                    if (e.target.closest('a, button, .hover-link, [data-section]')) {
                        document.body.classList.remove('cursor-hover');
                    }
                });

                this.animate();
            },

            animate() {
                const lerp = (start, end, amount) => (1 - amount) * start + amount * end;
                this.cursorX = lerp(this.cursorX, this.mouseX, 0.22);
                this.cursorY = lerp(this.cursorY, this.mouseY, 0.22);
                if (this.el) {
                    this.el.style.left = this.cursorX + 'px';
                    this.el.style.top = this.cursorY + 'px';
                }
                requestAnimationFrame(() => this.animate());
            }
        },

        /* ---- Bootstrap ---- */
        init() {
            // Determine site root for subpages (pages/*.html live one level deep)
            const path = window.location.pathname;
            if (path.includes('/pages/')) {
                document.body.dataset.base = '../';
            } else {
                document.body.dataset.base = '';
            }

            // Initialise modules (guard each call in case a module's
            // target elements are absent on the current page)
            this.cursor.init();
            if (window.Theme) Theme.init();
            if (window.Language) Language.init();
            if (window.Navigation) Navigation.init();
            if (window.RabbitAnimation) RabbitAnimation.init();
            if (window.ProstheticViewer) ProstheticViewer.init();
        }
    };

    window.App = App;

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', () => App.init());
    } else {
        App.init();
    }
})();
