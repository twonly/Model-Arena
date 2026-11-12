"use client";

import { useState } from "react";
import { KEEPCHAT } from "./content";
import styles from "./keepchat.module.css";

export function ExportPreview({ en }: { en: boolean }) {
  const [mobile, setMobile] = useState(false);
  return <div className={styles.previewBox}>
    <div className={styles.previewBar}>
      <span><i />{en ? "Actual exported HTML" : "真实导出的 HTML 文件"}</span>
      <div className={styles.toggle} aria-label={en ? "Preview width" : "预览宽度"}>
        <button type="button" aria-pressed={!mobile} onClick={() => setMobile(false)}>{en ? "Desktop" : "桌面"}</button>
        <button type="button" aria-pressed={mobile} onClick={() => setMobile(true)}>{en ? "Mobile" : "手机"}</button>
      </div>
    </div>
    <div className={styles.previewStage}>
      <iframe title={en ? "Moon ramen: exported ChatGPT conversation in Chinese" : "水豚月球拉面店：导出的 ChatGPT 对话"} src={`${KEEPCHAT.example}#message-2`} loading="lazy" sandbox="allow-same-origin" style={{ maxWidth: mobile ? 390 : "100%" }} />
    </div>
    <div className={styles.previewBottom}><span>{en ? "Scroll up or down inside to read the whole conversation." : "在文件中上下滚动，读完这段对话。"}</span><a href={KEEPCHAT.example} target="_blank" rel="noopener noreferrer">{en ? "Open full example ↗" : "打开完整示例 ↗"}</a></div>
  </div>;
}

export function MoodMenu({ en }: { en: boolean }) {
  const [mood, setMood] = useState(0);
  const items = en ? [
    { label: "Need a rest", icon: "☾", title: "One slow evening, please.", text: "Take a seat. Even a moon orbit can wait until after dinner." },
    { label: "Feeling adventurous", icon: "✧", title: "A small bowl. A big universe.", text: "Start with one brave bite. You can explore the rest of the galaxy tomorrow." },
    { label: "Missing home", icon: "⌂", title: "Something warm, from far away.", text: "Look out of the window. That little blue planet left a light on for you." },
  ] : [
    { label: "想躺平", icon: "☾", title: "今晚，允许自己慢一点。", text: "先坐下吃面吧。绕月飞行的事，明天再说。" },
    { label: "想冒险", icon: "✧", title: "一小碗面，一大口宇宙。", text: "勇敢从第一口开始，剩下的星系可以慢慢探索。" },
    { label: "想家", icon: "⌂", title: "离家很远，也要热乎乎的。", text: "看看窗外。那颗蓝色的小星球，还为你留着一盏灯。" },
  ];
  return <div className={styles.moodCard}>
    <div className={styles.moodIntro}><span className={styles.eyebrow}>{en ? "A LITTLE PLAY BREAK" : "先来一口快乐"}</span><h3>{en ? "What’s your cosmic mood?" : "今天，你是哪种宇宙心情？"}</h3><p>{en ? "A playful web extra inspired by our fictional chat." : "从示例对话延伸的一个网页小互动。"}</p></div>
    <div className={styles.moodControls} aria-label={en ? "Choose a mood" : "选择心情"}>{items.map((item, i) => <button key={item.label} type="button" aria-pressed={mood === i} onClick={() => setMood(i)}><span aria-hidden="true">{item.icon}</span>{item.label}</button>)}</div>
    <div className={styles.moodAnswer} aria-live="polite" aria-atomic="true"><span aria-hidden="true">{items[mood].icon}</span><div><strong>{items[mood].title}</strong><p>{items[mood].text}</p></div></div>
    <p className={styles.finePrint}>{en ? "This interaction belongs to the landing page. KeepChat exports static conversation snapshots." : "互动属于本介绍页；留存导出的是对话的静态快照。"}</p>
  </div>;
}
