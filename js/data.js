/* =================================================================
 * data.js — Central content data (runtime source of truth)
 *
 * NOTE: data/projects.json & data/profile.json mirror this content
 * for editing/reference. Browsers block fetch() of local JSON files
 * when pages are opened via file:// , so this JS file is what the
 * site actually reads at runtime. Edit text here; replace images by
 * dropping files into assets/images/projects/<project>/.
 * ================================================================= */

window.PORTFOLIO_DATA = {

    /* ---- Personal profile & homepage copy ---- */
    profile: {
        en: {
            name: 'Celia chen',
            bio1: 'i make things',
            bio2: 'product manager / design engineer',
            worksTitle: 'works',
            contactTitle: 'contact',
            githubLabel: 'github',
            emailLabel: 'email',
            wechatLabel: 'wechat',
            toasts: {
                copied: 'Copied {label} to clipboard',
                failed: 'Failed to copy {label}',
                comingSoon: '[{project}] link coming soon'
            }
        },
        zh: {
            name: '陈思含',
            bio1: '我创造产品',
            bio2: '产品经理 / 交互设计师',
            worksTitle: '作品',
            contactTitle: '联系',
            githubLabel: 'github',
            emailLabel: '电子邮箱',
            wechatLabel: '微信',
            toasts: {
                copied: '已复制 {label} 到剪贴板',
                failed: '复制 {label} 失败',
                comingSoon: '[{project}] 页面制作中，敬请期待'
            }
        }
    },

    /* ---- Contact channels ---- */
    contacts: {
        github: 'https://github.com/celia628',
        email: '1637243262@qq.com',
        wechat: 'fourxeshisan-_23'
    },

    /* ---- Works list (homepage) ----
     * page:  path relative to site root. Empty string => "coming soon" toast.
     * imageDir: folder where replacement images should be placed.
     */
    projects: [
        {
            id: 'KINETIC-GUARD',
            page: 'pages/prosthetic.html',
            imageDir: 'assets/images/projects/prosthetic/',
            en: { title: 'KINETIC-GUARD', desc: '[Prosthetic Hardware Product 2026]' },
            zh: { title: 'KINETIC-GUARD', desc: '[假肢硬件产品 2026]' }
        },
        {
            id: 'MEDIATION',
            page: 'pages/meituan.html',
            imageDir: 'assets/images/projects/meituan/',
            en: { title: 'MEDIATION', desc: '[distribution system 2026]' },
            zh: { title: 'MEDIATION', desc: '[配送系统 2026]' }
        },
        {
            id: 'QIANJU',
            page: 'pages/village.html',
            imageDir: 'assets/images/projects/village/',
            en: { title: 'QIANJU', desc: '[data analysis 2025]' },
            zh: { title: 'QIANJU', desc: '[数据分析 2025]' }
        },
        {
            id: 'JINGSHAN',
            page: 'pages/cbd.html',
            imageDir: 'assets/images/projects/cbd/',
            en: { title: 'JINGSHAN', desc: '[Business Planning Proposal 2025]' },
            zh: { title: 'JINGSHAN', desc: '[商业策划案 2025]' }
        }
    ]
};
