import type { Metadata } from "next";
import Link from "next/link";
import { JsonLd } from "@/components/JsonLd";
import { infoMetadata } from "@/components/InfoPage";
import { BRAND } from "@/lib/brand";
import { DEFAULT_LOCALE, localizedPath, normalizeLocale } from "@/lib/i18n";
import { ExportPreview, MoodMenu } from "./Demo";
import { KEEPCHAT, faq, pageCopy } from "./content";
import styles from "./keepchat.module.css";

type Props = { params: Promise<{ lang: string }> };
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const locale = normalizeLocale((await params).lang) ?? DEFAULT_LOCALE;
  const { title, description } = pageCopy(locale === "en");
  const meta = infoMetadata(locale, KEEPCHAT.path, title, description);
  return { ...meta, title: { absolute: title }, keywords: ["ChatGPT exporter", "ChatGPT 对话导出", "ChatGPT 长对话导出", "export long ChatGPT conversations", "ChatGPT export with images", "KeepChat", "ChatGPT HTML PDF Markdown", "Chrome extension"], robots: { index: true, follow: true }, openGraph: { ...meta.openGraph, type: "website", siteName: "KeepChat · TOKRACE", images: [{ url: "/keepchat/og.png", width: 1200, height: 630, alt: title }] }, twitter: { card: "summary_large_image", title, description, images: ["/keepchat/og.png"] } };
}

export default async function KeepChatPage({ params }: Props) {
  const locale = normalizeLocale((await params).lang) ?? DEFAULT_LOCALE;
  const en = locale === "en", copy = pageCopy(en), questions = faq[en ? "en" : "zh"];
  const url = `${BRAND.url}${localizedPath(KEEPCHAT.path, locale)}`;
  const schema = { "@context": "https://schema.org", "@graph": [
    { "@type": "WebPage", "@id": `${url}#page`, url, name: copy.title, description: copy.description, inLanguage: locale, dateModified: KEEPCHAT.updated, isPartOf: { "@id": `${BRAND.url}/#website` }, mainEntity: { "@id": `${url}#app` } },
    { "@type": "SoftwareApplication", "@id": `${url}#app`, name: "KeepChat · 留存", url, description: copy.description, applicationCategory: "BrowserApplication", operatingSystem: "Chrome 120+; Chromium Edge", softwareVersion: KEEPCHAT.version, isAccessibleForFree: true, offers: { "@type": "Offer", price: "0", priceCurrency: "USD" }, downloadUrl: KEEPCHAT.download, screenshot: `${BRAND.url}/keepchat/workbench.png`, image: `${BRAND.url}/keepchat/icon.png`, license: `${KEEPCHAT.github}/blob/main/LICENSE`, sameAs: [KEEPCHAT.github], featureList: ["Offline HTML export", "Markdown export", "Browser PDF printing", "Image embedding and screenshot fallback", "Multi-turn conversation preview", "Scrolling and per-round deduplication for virtualized long conversations"] },
    { "@type": "BreadcrumbList", itemListElement: [{ "@type": "ListItem", position: 1, name: "TOKRACE", item: `${BRAND.url}${localizedPath("/", locale)}` }, { "@type": "ListItem", position: 2, name: "KeepChat", item: url }] },
    { "@type": "FAQPage", mainEntity: questions.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) },
  ] };
  return <main className={styles.page}>
    <JsonLd data={schema} />
    <a className={styles.skip} href="#keepchat-content">{en ? "Skip to content" : "跳转到正文"}</a>
    <nav className={styles.nav} aria-label={en ? "KeepChat navigation" : "留存导航"}>
      <a href="#" className={styles.brand}><img src="/keepchat/icon.png" width="38" height="38" alt="" /><span>留存 <small>KEEPCHAT</small></span></a>
      <div className={styles.navLinks}><a href="#demo">{en ? "Try the example" : "体验示例"}</a><a href="#install">{en ? "Install" : "安装"}</a><Link href={localizedPath(KEEPCHAT.path, en ? "zh-CN" : "en")} hrefLang={en ? "zh-CN" : "en"}>{en ? "中文" : "EN"}</Link><Link className={styles.back} href={localizedPath("/", locale)}>TOKRACE ↗</Link></div>
    </nav>

    <section className={styles.hero} id="keepchat-content">
      <div className={styles.heroCopy}>
        <p className={styles.eyebrow}>{en ? "FREE, OPEN-SOURCE CHATGPT EXPORTER" : "免费的 ChatGPT 对话导出插件"}</p>
        <h1>{en ? <>Good conversations.<br /><em>Worth keeping.</em></> : <>把好对话，<br /><em>好好留下。</em></>}</h1>
        <p className={styles.heroDescription}>{en ? "The idea. The image. The follow-up that made it click. Save your ChatGPT conversation as an offline file, ready to read and share." : "灵感、图片，还有让答案更好的那次追问。把 ChatGPT 对话保存成一份离线文件，保留原文与排版，随时回看，轻松分享。"}</p>
        <div className={styles.actions}><a className={styles.primary} href="#install">{en ? "Get KeepChat — free" : "免费安装留存"}<span aria-hidden="true">↗</span></a><a className={styles.textLink} href="#demo">{en ? "Read a real example" : "先读一段真实示例"}<span aria-hidden="true">↓</span></a></div>
        <p className={styles.heroNote}>{en ? "Chrome 120+ · No API key · MIT licensed" : "Chrome 120+ · 无需 API Key · MIT 开源"}</p>
        <a className={styles.releaseNote} href="#long-conversations"><strong>{en ? `v${KEEPCHAT.version} · Better long-conversation exports` : `v${KEEPCHAT.version} · 长对话导出增强`}</strong><span>{en ? "Handles ChatGPT unloading offscreen messages →" : "应对 ChatGPT 自动卸载屏幕外内容 →"}</span></a>
      </div>
      <figure className={styles.heroArt}><div className={styles.paperLabel}><span>KEEPSAKE / 001</span><span>{en ? "A FICTIONAL MOON NOODLE SHOP" : "一段虚构的月球面馆奇遇"}</span></div><img src="/keepchat/moon-ramen.webp" width="1536" height="864" fetchPriority="high" alt={en ? "ChatGPT-generated illustration of a capybara serving ramen in a cozy moon café, with Earth outside the window" : "ChatGPT 生成的水豚店长插画：温暖的月球面馆，窗外是蓝色地球"} /><figcaption><span>{en ? "Even a ramen shop on the Moon deserves a record." : "连月球上的拉面店，也值得好好记录。"}</span><span aria-hidden="true">✳</span></figcaption></figure>
    </section>

    <div className={styles.formatStrip}><p>{en ? "ONE CONVERSATION. THREE WAYS TO KEEP IT." : "一段对话，三种留存方式。"}</p><span><b>HTML</b>{en ? "Read & share" : "离线分享"}</span><span><b>PDF</b>{en ? "Print & archive" : "打印存档"}</span><span><b>MD</b>{en ? "Edit & build on" : "继续编辑"}</span></div>

    <section className={styles.section} id="demo">
      <div className={styles.sectionHeading}><div><p className={styles.eyebrow}>01 / A CONVERSATION, KEPT.</p><h2>{en ? "A capybara. A moon café.\nA conversation you can keep." : "水豚在月球开面馆，\n这段对话有点可爱。"}</h2></div><p>{en ? "We made a new, fictional conversation in ChatGPT, then exported it with KeepChat. Try the actual file below. The original example is in Chinese." : "我们在 ChatGPT 里新建了一段完全虚构的对话，再用留存导出。下面可以直接试读这份文件，看看图片、表格和追问是怎样被留下的。"}</p></div>
      <ExportPreview en={en} />
      <div className={styles.exampleActions}><span>{en ? "Fictional story · AI-generated image · No personal information" : "虚构故事 · AI 生成图片 · 不含个人信息"}</span><a className={styles.outline} href={KEEPCHAT.example} download="KeepChat-moon-ramen.html">{en ? "Download the example HTML ↓" : "下载这份示例 HTML ↓"}</a></div>
      <MoodMenu en={en} />
    </section>

    <section className={styles.features} id="long-conversations">
      <div className={styles.sectionHeading}><div><p className={styles.eyebrow}>02 / KEEP THE CONTEXT.</p><h2>{en ? "Save the thinking,\nnot just the last answer." : "从第一句提问，\n留到最后一次恍然大悟。"}</h2></div><p>{en ? "A useful record keeps the context together. Start with the page you are reading, review what was captured, and choose how to share it." : "一份有用的记录，需要上下文。就从你正在读的页面开始，核对保存结果，再选择合适的分享方式。"}</p></div>
      <div className={styles.featureGrid}>{(en ? [
        ["01", "Built for long-chat unloading", "ChatGPT unloads offscreen messages in long conversations. KeepChat scrolls through the current branch, collects each round and deduplicates remounted messages, so your starting position does not define the export."],
        ["02", "Images have a second chance", "Embed readable originals. For eligible visible images, try a cropped screenshot when fetching fails. Report what is missing."],
        ["03", "Preview before it leaves", "Check desktop and mobile layouts. Readable table columns, selectable text, code and an optional source link."],
        ["04", "A file that stays yours", "Share one HTML file. No KeepChat account for you or the reader. The extension processes conversations locally."],
      ] : [
        ["01", "应对 ChatGPT 长对话自动卸载", "对话过长时，ChatGPT 会卸载屏幕外的消息。留存自动滚动扫描当前分支，逐轮收集、合并并去重，避免只导出当前位置加载的片段。"],
        ["02", "图片，多一次保存机会", "优先内嵌可读取的原图；读取失败时，尝试裁取页面上可见的图片。缺失内容会明确提示。"],
        ["03", "先确认，再发送", "桌面与手机预览、可选择的文字、代码与表格。宽表格可以在内部左右滚动。"],
        ["04", "一份文件，留在你手中", "HTML 可以离线阅读和分享，双方都不需要留存账号。插件在本机处理对话。"],
      ]).map(([n, title, text]) => <article key={n}><span>{n}</span><h3>{title}</h3><p>{text}</p></article>)}</div>
      <div className={styles.honesty}><span aria-hidden="true">↳</span><p>{en ? "A faithful static snapshot, with boundaries: source scripts do not run; other branches, unloaded content, attachment files and complex interactive media may not be preserved. Always check the preview and capture notes." : "这是已呈现内容的静态快照：原页脚本不会运行，其他分支、未加载内容、附件原文件和复杂交互不保证完整保留。分享前，请核对预览与保存说明。"}</p></div>
    </section>

    <section className={styles.section} id="install">
      <div className={styles.sectionHeading}><div><p className={styles.eyebrow}>03 / MAKE ROOM FOR GOOD IDEAS.</p><h2>{en ? "Your next good conversation,\nready to keep." : "下一段好对话，\n就从留存开始。"}</h2></div><p>{en ? `Version ${KEEPCHAT.version} · Free and open source. The Chrome Web Store offers reviewed releases; download the latest ZIP from GitHub to get this update immediately.` : `当前版本 ${KEEPCHAT.version}，免费开源。Chrome 商店提供审核通过的版本；立即体验最新增强功能，可下载 GitHub 安装包。`}</p></div>
      <div className={styles.installGrid}><div className={styles.installCard}><img src="/keepchat/icon.png" width="66" height="66" alt="" /><h3>{en ? "KeepChat for Chrome" : "留存 · Chrome 插件"}</h3><p>{en ? "Chrome 120+ and Chromium Edge. No build tools, subscriptions or API keys." : "适用于 Chrome 120+ 与 Chromium Edge，无需构建、订阅或 API Key。"}</p><a className={styles.primary} href={KEEPCHAT.download}>{en ? `Download v${KEEPCHAT.version} ZIP` : `下载 v${KEEPCHAT.version} 安装包`}<span aria-hidden="true">↓</span></a><a className={styles.textLink} href={KEEPCHAT.store} target="_blank" rel="noopener noreferrer">{en ? "Install from Chrome Web Store ↗" : "从 Chrome 商店安装 ↗"}</a><a className={styles.textLink} href={KEEPCHAT.github} target="_blank" rel="noopener noreferrer">{en ? "Source code & release notes ↗" : "查看源码与版本说明 ↗"}</a></div>
      <ol className={styles.steps}>{(en ? [
        ["Download & unzip", "Save the ZIP above, then extract it into a permanent folder."],
        ["Load the extension", "Open chrome://extensions, enable Developer mode, select Load unpacked, and choose the folder containing manifest.json."],
        ["Scan, preview, keep", "Open a finished ChatGPT conversation. Click KeepChat → 打开导出预览 (Open export preview). Keep the source tab active while it scans; it returns to the preview when finished. Review the collected totals, then save HTML."],
      ] : [
        ["下载并解压", "将上面的 ZIP 安装包下载后，解压到一个固定文件夹。"],
        ["加载扩展", "打开 chrome://extensions，开启“开发者模式”，点击“加载已解压的扩展程序”，选择包含 manifest.json 的文件夹。"],
        ["扫描对话，预览后保存", "等待 ChatGPT 回复完成，点击留存图标 → 打开导出预览。扫描时保持原页在前台，结束后自动返回预览；核对收集总数与内容，再保存为 HTML。"],
      ]).map(([title, text], i) => <li key={title}><span>0{i + 1}</span><div><h3>{title}</h3><p>{text}</p></div></li>)}</ol></div>
      <p className={styles.installNote}>{en ? "Keep the source tab active throughout scanning; switching tabs stops capture with a retry prompt. Esc cancels. UI: Simplified Chinese; conversations in other languages are supported." : "整个扫描期间请保持原对话标签页在前台；中途切换标签页会停止并提示重试，按 Esc 可取消。插件界面为简体中文，也可保存其他语言的对话。"}</p>
    </section>

    <section className={styles.faq}><div><p className={styles.eyebrow}>A FEW GOOD QUESTIONS.</p><h2>{en ? "Before you keep it." : "你可能还想知道。"}</h2><p><a href={KEEPCHAT.privacy} target="_blank" rel="noopener noreferrer">{en ? "Read the privacy policy ↗" : "阅读完整隐私政策 ↗"}</a></p></div><div>{questions.map(([q, a]) => <details key={q}><summary>{q}<span aria-hidden="true">+</span></summary><p>{a}</p></details>)}</div></section>
    <footer className={styles.closing}><span className={styles.brand}>留存 <small>KEEPCHAT</small></span><p>{en ? "A conversation, kept." : "让好对话，留得下来。"}</p><span>{en ? "Independent, open-source software. Not affiliated with OpenAI." : "独立开发，MIT 开源。非 OpenAI 官方产品。"}</span></footer>
  </main>;
}
