/* =================================================================
 * theme.js — Light / dark theme switching with persistence
 * ================================================================= */

(function () {
    const Theme = {
        init() {
            this.applySaved();
            // Delegated: any element with data-action="toggle-theme"
            document.addEventListener('click', (e) => {
                if (e.target.closest('[data-action="toggle-theme"]')) {
                    this.toggle();
                }
            });
        },

        toggle() {
            const isDark = document.documentElement.classList.toggle('dark');
            window.App.storage.set('theme', isDark ? 'dark' : 'light');
        },

        applySaved() {
            const saved = window.App.storage.get('theme');
            if (saved === 'light' ||
                (!saved && window.matchMedia('(prefers-color-scheme: light)').matches)) {
                document.documentElement.classList.remove('dark');
            } else {
                document.documentElement.classList.add('dark');
            }
        }
    };

    window.Theme = Theme;
})();
