/* =================================================================
 * language.js — EN / 中 bilingual switching with persistence
 *
 * Static subpage copy is switched via data-en / data-zh attributes;
 * homepage copy & the works list come from PORTFOLIO_DATA (data.js).
 * ================================================================= */

(function () {
    const Language = {
        lang: 'en',

        init() {
            this.lang = window.App.storage.get('portfolio_lang') || 'en';

            document.addEventListener('click', (e) => {
                if (e.target.closest('[data-action="toggle-language"]')) {
                    this.toggle();
                }
            });

            this.apply();
        },

        toggle() {
            this.lang = this.lang === 'en' ? 'zh' : 'en';
            window.App.storage.set('portfolio_lang', this.lang);
            this.apply();
        },

        getLang() {
            return this.lang;
        },

        apply() {
            const data = window.PORTFOLIO_DATA.profile[this.lang];
            const isZh = this.lang === 'zh';

            document.documentElement.lang = this.lang;
            document.documentElement.classList.toggle('lang-zh', isZh);

            // Homepage text nodes (ignored on subpages where they don't exist)
            const setText = (id, text) => {
                const el = document.getElementById(id);
                if (el) el.textContent = text;
            };
            setText('author-name', data.name);
            setText('bio-line-1', data.bio1);
            setText('bio-line-2', data.bio2);
            setText('section-works-title', data.worksTitle);
            setText('section-contact-title', data.contactTitle);
            setText('contact-github-label', data.githubLabel);
            setText('contact-email-label', data.emailLabel);
            setText('contact-wechat-label', data.wechatLabel);

            this.renderWorks();

            // Switch every element carrying data-en / data-zh
            document.querySelectorAll('[data-en]').forEach((el) => {
                const value = el.getAttribute('data-' + this.lang);
                if (value !== null) el.textContent = value;
            });

            // Re-initialize Lucide icons after DOM text changes
            if (window.lucide) window.lucide.createIcons();

            // Let other modules (e.g. prosthetic-viewer) react
            document.dispatchEvent(
                new CustomEvent('languagechange', { detail: { lang: this.lang } })
            );
        },

        renderWorks() {
            const container = document.getElementById('works-list');
            if (!container || !window.PORTFOLIO_DATA) return;

            const base = document.body.dataset.base || '';
            container.innerHTML = '';

            window.PORTFOLIO_DATA.projects.forEach((proj) => {
                const info = proj[this.lang] || proj.en;
                const href = proj.page ? base + proj.page : '#';

                const li = document.createElement('li');
                li.className = 'flex items-baseline bullet-item group active-press';
                li.innerHTML =
                    '<span class="text-neutral-400 dark:text-neutral-500 mr-2 select-none font-mono group-hover:text-black dark:group-hover:text-white transition-colors text-xs sub-dash">-</span>' +
                    '<a href="' + href + '" data-proj-id="' + proj.id + '" ' +
                    'class="hover-link cursor-pointer group-hover:text-black dark:group-hover:text-white transition-colors">' +
                    info.title + '</a>' +
                    '<span class="text-subLight dark:text-subDark text-xs mono-font ml-2">' +
                    info.desc + '</span>' +
                    '<span class="opacity-0 group-hover:opacity-100 transition-opacity ml-1 text-xs text-neutral-400 select-none">↗</span>';

                container.appendChild(li);
            });
        }
    };

    window.Language = Language;
})();
