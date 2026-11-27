import type { Text } from '../lang'
export type Note = { date: string; title: Text; body: Text }
export const portrait = {src:'/celia/celia.png.webp',alt:'Celia Chen'}
export const notes: Note[] = [
  {
    "date": "2026-11-20",
    "title": {
      "zh": "Hi, i'm Celia",
      "en": "Hi, i'm Celia"
    },
    "body": {
      "zh": "我关注AI产品、智能硬件的交互体验。\n\n我喜欢从一个具体的问题开始，把技术、设计与商业化连接起来。也在持续尝试摄影、角色创作和 AI 内容实验。\n\n这里收录了我的项目、实习经历与创作。欢迎翻翻笔记本，打开投影仪看看作品。\n\nwx：fourxeshisan-_23",
      "en": "I focus on interaction experiences for AI products and smart hardware.\n\nI like starting with a specific problem and connecting technology, design and commercialization. I also keep exploring photography, character creation and AI content experiments.\n\nHere you’ll find my projects, internships and creative work. Browse the notebook and switch on the projector to explore my work.\n\nwx: fourxeshisan-_23"
    }
  }
]
