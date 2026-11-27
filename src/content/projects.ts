// One project is one tray of slides in the projector. The tray opens on the
// cover (the project at a glance), then one slide per picture, each with a
// short note, then the results. The details page holds the long version.
// Adding a project is one entry here; put its files in public/projects/<id>/.
// Text in a reader's language is a { en, zh } pair (src/lang.ts); names,
// terms and the metrics stay one string.
// Films are too heavy for the repo: host them on any server or bucket that
// serves video (Cloudflare R2, S3, a CDN) and point src at them. The Troupe
// example's films are served from the original site's bucket at MEDIA. A film
// made in both languages gives src and poster as { en, zh } pairs, and the
// reader's language picks one.

import type { Text } from '../lang'



type Picture = { src: string; alt: string }

export type Project = {
  id: string
  title: string
  /** Short project type shown in the project directory. */
  directoryTitle?: string
  /** where it was made: a company, a school, 'Open source' */
  org: string
  period: string
  /** one sentence: what it is */
  pitch: Text
  /** who it was made with, shown under the pitch */
  with?: { name: string; href: string }
  cover: Picture
  slides: (Picture & { title: Text; body: Text })[]
  /** a 60–90 s screen recording, shown as a slide after the cover, with a line on what it follows */
  film?: { src: Text; poster: Text; caption: Text }
  metrics: { value: string; label: string; caveat: string }[]
  results?: Picture
  /** what in the demo is illustrative rather than real */
  disclaimer?: Text
  stack: string[]
  /** the details page: background, what I did, method and trade-offs; results and links follow from the fields above */
  details: { heading: Text; body: Text[] }[]
  /** the project's own public site, when it is live */
  site?: string
  links: { label: Text; href: string }[]
}

export type Slide =
  | { kind: 'cover' }
  | { kind: 'film'; src: Text; poster: Text; caption: Text }
  | { kind: 'picture'; src: string; alt: string; title: Text; body: Text }
  | { kind: 'results' }

export function slidesOf(p: Project): Slide[] {
  return [
    { kind: 'cover' },
    ...(p.film ? [{ kind: 'film' as const, ...p.film }] : []),
    ...p.slides.map((s) => ({ kind: 'picture' as const, ...s })),
    ...(p.metrics.length ? [{ kind: 'results' as const }] : []),
  ]
}

export function contextOf(p: Project) {
  return [p.org, p.period].filter(Boolean).join(' · ')
}

export const allProjects: Project[] = [
  {
    "id": "kinx",
    "title": "KINX",
    "directoryTitle": "智能硬件",
    "org": "可穿戴硬件",
    "period": "",
    "pitch": {
      "zh": "从出行困难出发，探索失衡感知与膝关节辅助。",
      "en": "Exploring instability sensing and knee assistance through a wearable prosthesis."
    },
    "cover": {
      "src": "/celia/hardware.png.webp",
      "alt": "KINX"
    },
    "slides": [
      {
        "src": "/case-studies/assets/kinx/hero-prosthesis-cutout-v1.png.webp",
        "alt": "KINX 义肢造型",
        "title": {
          "zh": "让每一次出发，多一点信心",
          "en": "More confidence in every journey"
        },
        "body": {
          "zh": "从用户对跌倒的担忧出发，将身体姿态感知、足底压力检测与膝关节辅助连接起来。",
          "en": "Starting with concerns about falling, connect body posture sensing, plantar pressure detection and knee assistance."
        }
      }
    ],
    "metrics": [],
    "stack": [
      "用户研究",
      "传感交互",
      "硬件原型"
    ],
    "details": [
      {
        "heading": {
          "zh": "项目概览",
          "en": "Overview"
        },
        "body": [
          {
            "zh": "从出行困难出发，探索失衡感知与膝关节辅助。",
            "en": "Exploring instability sensing and knee assistance through a wearable prosthesis."
          }
        ]
      }
    ],
    "links": [
      {
        "label": {
          "zh": "阅读完整 KINX 案例",
          "en": "Read the full KINX case study"
        },
        "href": "/case-studies/pages/prosthetic.html"
      }
    ]
  },
  {
    "id": "recall",
    "title": "RECALL",
    "directoryTitle": "AI 学习产品",
    "org": "AI 产品",
    "period": "",
    "pitch": {
      "zh": "将学习资料、知识点、有来源的自测与学习反馈串起来。",
      "en": "Connect learning materials, knowledge points, source-based self-tests and feedback."
    },
    "cover": {
      "src": "/celia/recall.png.webp",
      "alt": "RECALL"
    },
    "slides": [],
    "metrics": [],
    "stack": [
      "AI",
      "产品设计"
    ],
    "details": [
      {
        "heading": {
          "zh": "项目概览",
          "en": "Overview"
        },
        "body": [
          {
            "zh": "将学习资料、知识点、有来源的自测与学习反馈串起来。",
            "en": "Connect learning materials, knowledge points, source-based self-tests and feedback."
          }
        ]
      }
    ],
    "links": [],
    "site": "https://recall-learning-agent.jaxxi628.workers.dev/"
  },
  {
    "id": "mediation",
    "title": "MEDIATION",
    "directoryTitle": "APP 交互设计",
    "org": "BISM 测绘院",
    "period": "",
    "pitch": {
      "zh": "骑手经验、AI 语音与地理信息共同参与配送决策。",
      "en": "Bringing rider experience, AI voice interaction and geographic information into delivery decisions."
    },
    "cover": {
      "src": "/celia/systems.png.webp",
      "alt": "MEDIATION"
    },
    "slides": [
      {
        "src": "/celia/rider-route.png.webp",
        "alt": "MEDIATION 1",
        "title": {
          "zh": "路线与空间",
          "en": "Routes and space"
        },
        "body": {
          "zh": "骑手经验、AI 语音与地理信息共同参与配送决策。",
          "en": "Bringing rider experience, AI voice interaction and geographic information into delivery decisions."
        }
      },
      {
        "src": "/celia/rider-voice.png.webp",
        "alt": "MEDIATION 2",
        "title": {
          "zh": "语音交互",
          "en": "Voice interaction"
        },
        "body": {
          "zh": "骑手经验、AI 语音与地理信息共同参与配送决策。",
          "en": "Bringing rider experience, AI voice interaction and geographic information into delivery decisions."
        }
      },
      {
        "src": "/celia/rider-orders.png.webp",
        "alt": "MEDIATION 3",
        "title": {
          "zh": "配送协作",
          "en": "Delivery coordination"
        },
        "body": {
          "zh": "骑手经验、AI 语音与地理信息共同参与配送决策。",
          "en": "Bringing rider experience, AI voice interaction and geographic information into delivery decisions."
        }
      }
    ],
    "metrics": [],
    "stack": [
      "用户研究",
      "交互设计",
      "AI"
    ],
    "details": [
      {
        "heading": {
          "zh": "项目概览",
          "en": "Overview"
        },
        "body": [
          {
            "zh": "骑手经验、AI 语音与地理信息共同参与配送决策。",
            "en": "Bringing rider experience, AI voice interaction and geographic information into delivery decisions."
          }
        ]
      }
    ],
    "links": []
  },
  {
    "id": "youdao",
    "title": "暑假先学30天再说",
    "org": "网易有道",
    "period": "",
    "pitch": {
      "zh": "围绕暑期会员打卡活动，参与 KOC 调研、活动策划与运营复盘。",
      "en": "KOC research, campaign planning and review for a summer learning check-in campaign."
    },
    "cover": {
      "src": "/celia/growth.png.webp",
      "alt": "暑假先学30天再说"
    },
    "slides": [],
    "metrics": [],
    "stack": [
      "用户增长",
      "活动策划"
    ],
    "details": [
      {
        "heading": {
          "zh": "项目概览",
          "en": "Overview"
        },
        "body": [
          {
            "zh": "围绕暑期会员打卡活动，参与 KOC 调研、活动策划与运营复盘。",
            "en": "KOC research, campaign planning and review for a summer learning check-in campaign."
          }
        ]
      }
    ],
    "links": []
  },
  {
    "id": "xpeng",
    "title": "小鹏 · 小P",
    "org": "小鹏汽车",
    "period": "",
    "pitch": {
      "zh": "智能语音助手小P：模型评测与选型、多轮对话策略。",
      "en": "Model evaluation and selection, and multi-turn dialogue strategy for the Xiao P voice assistant."
    },
    "cover": {
      "src": "/celia/ai.png.webp",
      "alt": "小鹏 · 小P"
    },
    "slides": [],
    "metrics": [],
    "stack": [
      "AI",
      "模型评测"
    ],
    "details": [
      {
        "heading": {
          "zh": "项目概览",
          "en": "Overview"
        },
        "body": [
          {
            "zh": "智能语音助手小P：模型评测与选型、多轮对话策略。",
            "en": "Model evaluation and selection, and multi-turn dialogue strategy for the Xiao P voice assistant."
          }
        ]
      }
    ],
    "links": [
      {
        "label": {
          "zh": "查看作品集原稿",
          "en": "View portfolio source"
        },
        "href": "https://www.figma.com/design/UyIoe3k5mbVK0zufJkgS3V/Celia-portfolio?node-id=163-133"
      }
    ]
  },
  {
    "id": "relocation",
    "title": "迁居适应",
    "directoryTitle": "数据分析与研究",
    "org": "数据研究",
    "period": "",
    "pitch": {
      "zh": "通过数据分析，理解迁居、社交圈变化与适应过程。",
      "en": "Using data analysis to understand relocation, changes in social circles and adaptation."
    },
    "cover": {
      "src": "/celia/relocation.png.webp",
      "alt": "迁居适应"
    },
    "slides": [],
    "metrics": [],
    "stack": [
      "数据分析",
      "用户研究"
    ],
    "details": [
      {
        "heading": {
          "zh": "项目概览",
          "en": "Overview"
        },
        "body": [
          {
            "zh": "通过数据分析，理解迁居、社交圈变化与适应过程。",
            "en": "Using data analysis to understand relocation, changes in social circles and adaptation."
          }
        ]
      }
    ],
    "links": []
  },
  {
    "id": "events",
    "title": "品牌周年线下活动",
    "org": "活动策划",
    "period": "",
    "pitch": {
      "zh": "从招募、社群沟通到物料与现场组织，完成活动执行与复盘。",
      "en": "Recruitment, community communication, materials and on-site coordination for a brand anniversary event."
    },
    "cover": {
      "src": "/celia/growth.png.webp",
      "alt": "品牌周年线下活动"
    },
    "slides": [],
    "metrics": [],
    "stack": [
      "活动策划",
      "运营"
    ],
    "details": [
      {
        "heading": {
          "zh": "项目概览",
          "en": "Overview"
        },
        "body": [
          {
            "zh": "从招募、社群沟通到物料与现场组织，完成活动执行与复盘。",
            "en": "Recruitment, community communication, materials and on-site coordination for a brand anniversary event."
          }
        ]
      }
    ],
    "links": []
  },
  {
    "id": "vita",
    "title": "Vita Mahjong",
    "org": "乐信圣文",
    "period": "",
    "pitch": {
      "zh": "TikTok 与 Instagram 海外达人筛选、脚本合作及内容效果复盘。",
      "en": "Creator selection, script collaboration and content review on TikTok and Instagram."
    },
    "cover": {
      "src": "/celia/growth.png.webp",
      "alt": "Vita Mahjong"
    },
    "slides": [],
    "metrics": [],
    "stack": [
      "海外运营",
      "社媒"
    ],
    "details": [
      {
        "heading": {
          "zh": "项目概览",
          "en": "Overview"
        },
        "body": [
          {
            "zh": "TikTok 与 Instagram 海外达人筛选、脚本合作及内容效果复盘。",
            "en": "Creator selection, script collaboration and content review on TikTok and Instagram."
          }
        ]
      }
    ],
    "links": []
  },
  {
    "id": "bubblucc",
    "title": "Bubblucc",
    "directoryTitle": "AIGC 视频账号",
    "org": "原创角色",
    "period": "",
    "pitch": {
      "zh": "微缩角色 CC 的脚本、分镜、AI 生成与内容实验。",
      "en": "Scripts, storyboards, AI generation and content experiments for miniature character CC."
    },
    "cover": {
      "src": "/celia/bubblucc.png.webp",
      "alt": "Bubblucc"
    },
    "slides": [],
    "metrics": [],
    "stack": [
      "AI",
      "角色创作"
    ],
    "details": [
      {
        "heading": {
          "zh": "项目概览",
          "en": "Overview"
        },
        "body": [
          {
            "zh": "微缩角色 CC 的脚本、分镜、AI 生成与内容实验。",
            "en": "Scripts, storyboards, AI generation and content experiments for miniature character CC."
          }
        ]
      }
    ],
    "links": []
  },
  {
    "id": "jingshan",
    "title": "景山历史街区更新",
    "directoryTitle": "文旅商业策划",
    "org": "空间设计",
    "period": "",
    "pitch": {
      "zh": "围绕城市文化与公共空间，探索历史街区的更新策略。",
      "en": "Exploring historic district renewal through urban culture and public space."
    },
    "cover": {
      "src": "/celia/jingshan.png.webp",
      "alt": "景山历史街区更新"
    },
    "slides": [],
    "metrics": [],
    "stack": [
      "空间设计",
      "设计研究"
    ],
    "details": [
      {
        "heading": {
          "zh": "项目概览",
          "en": "Overview"
        },
        "body": [
          {
            "zh": "围绕城市文化与公共空间，探索历史街区的更新策略。",
            "en": "Exploring historic district renewal through urban culture and public space."
          }
        ]
      }
    ],
    "links": []
  }
]

// Internship cases stay available to the typewriter without duplicate project trays.
const projectOrder = ['kinx', 'recall', 'mediation', 'bubblucc', 'events', 'relocation', 'jingshan']
export const projects: Project[] = projectOrder.map(id => allProjects.find(p => p.id === id)!)
