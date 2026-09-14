# Celia Portfolio

个人作品集网站，支持中英双语切换与明暗主题。

## 目录结构

```
celia-portfolio/
├── index.html              # 首页（作品列表 + 联系方式）
├── css/
│   ├── main.css            # 基础样式 / 字体 / 滚动条
│   ├── components.css      # 组件（光标、手风琴、Toast、网格底纹等）
│   ├── animations.css      # 关键帧动画
│   └── responsive.css      # 媒体查询
├── js/
│   ├── data.js             # 内容数据（运行时数据源）
│   ├── theme.js            # 明暗主题切换
│   ├── language.js         # 中英双语切换
│   ├── navigation.js       # 手风琴 / 剪贴板 / 返回 / 进度条
│   ├── rabbit-animation.js # 首页像素兔子 Canvas 动画
│   ├── prosthetic-viewer.js # 假肢 3D 模拟器 + 波形遥测
│   └── main.js             # 主入口（初始化 + 自定义光标）
├── pages/
│   ├── prosthetic.html     # KINETIC-GUARD 案例详情
│   ├── meituan.html        # MEDIATION 配送系统
│   ├── cbd.html            # JINGSHAN 文旅策划
│   └── village.html        # QIANJU 心理学研究
├── data/
│   ├── projects.json       # 项目列表（参考用）
│   └── profile.json        # 个人信息（参考用）
└── assets/
    └── images/
        ├── profile/        # 头像 / 首页背景
        └── projects/
            ├── prosthetic/ # 假肢项目图片
            ├── meituan/    # 配送系统图片
            ├── cbd/        # 文旅策划图片
            └── village/    # 心理学研究图片
```

## 本地运行

直接用浏览器打开 `index.html` 即可，无需服务器。

> 注意：Tailwind CSS 和 Lucide Icons 通过 CDN 加载，首次打开需联网。
> 本地 JSON 文件无法通过 `file://` 协议 fetch，因此运行时数据由 `js/data.js` 提供；
> `data/*.json` 仅供编辑参考。

## 替换图片

将图片文件放入 `assets/images/projects/<项目名>/` 目录，文件名与 HTML 中 `src` 引用一致即可。

| 项目 | 目录 | 需要的图片 |
|------|------|-----------|
| KINETIC-GUARD | `prosthetic/` | `hardware.jpg`, `prototype.jpg`, `render.jpg` |
| MEDIATION | `meituan/` | `cover.jpg`, `research.jpg`, `user-flow.jpg`, `architecture.jpg`, `prototype.jpg`, `final.jpg` |
| JINGSHAN | `cbd/` | `cover.jpg`, `concept.jpg`, `render-01.jpg`, `render-02.jpg`, `render-03.jpg` |
| QIANJU | `village/` | `cover.jpg`, `map.jpg`, `analysis.jpg`, `result.jpg` |

未放置图片时会自动显示占位图（placehold.co）。

## 修改文字内容

- 首页个人信息：编辑 `js/data.js` 中的 `PORTFOLIO_DATA.profile`
- 项目列表：编辑 `js/data.js` 中的 `PORTFOLIO_DATA.projects`
- 子页面文字：编辑对应 HTML 文件中的 `data-en` / `data-zh` 属性
```
