// Typed onto the typewriter's sheet, newest first. This page is the CV, but
// a readable one: two or three bullets per job, each with the one fact worth
// keeping. The long versions are on the Projects page. Text in a reader's
// language is a { en, zh } pair (src/lang.ts); dates stay as they are.
// [text](/projects/<id>) in a bullet links to that project's tray.

import type { Text } from '../lang'

export type Job = {
  company: Text
  url: string
  role: Text
  place: Text
  start: string
  end: string
  bullets: Text[]
}

export const experience: Job[] = [
  {
    "company": {
      "zh": "小鹏汽车",
      "en": "XPENG"
    },
    "url": "/projects/xpeng",
    "role": {
      "zh": "智能语音助手小P",
      "en": "Xiao P voice assistant"
    },
    "place": "",
    "start": "",
    "end": "",
    "bullets": [
      {
        "zh": "参与模型评测与选型、多轮对话策略。",
        "en": "Worked on model evaluation and selection, and multi-turn dialogue strategy."
      }
    ]
  },
  {
    "company": {
      "zh": "网易有道",
      "en": "NetEase Youdao"
    },
    "url": "/projects/youdao",
    "role": {
      "zh": "活动策划与用户增长",
      "en": "Campaign planning and user growth"
    },
    "place": "",
    "start": "",
    "end": "",
    "bullets": [
      {
        "zh": "参与 KOC 调研、暑期打卡活动策划与运营复盘。",
        "en": "Contributed to KOC research, summer check-in campaign planning and operational review."
      }
    ]
  },
  {
    "company": {
      "zh": "乐信圣文",
      "en": "Vita Studio"
    },
    "url": "/projects/vita",
    "role": {
      "zh": "海外运营实习",
      "en": "International operations internship"
    },
    "place": "",
    "start": "",
    "end": "",
    "bullets": [
      {
        "zh": "参与 Vita Mahjong 海外达人合作与内容效果复盘。",
        "en": "Worked on international creator collaboration and content review for Vita Mahjong."
      }
    ]
  }
]
export type School = { school: Text; degree: Text; start: string; end: string }
export const education: School[] = []
