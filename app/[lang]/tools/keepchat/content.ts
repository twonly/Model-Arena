export const KEEPCHAT = {
  path: "/tools/keepchat",
  version: "1.0.5",
  github: "https://github.com/twonly/keepchat",
  download: "https://github.com/twonly/keepchat/releases/download/v1.0.5/keepchat-1.0.5.zip",
  store: "https://chromewebstore.google.com/detail/jnonapmhmcmlmbolfbagcpgjifjchgia",
  privacy: "https://github.com/twonly/keepchat/blob/main/PRIVACY.md",
  example: "/keepchat/moon-ramen.html",
  updated: "2026-11-13",
} as const;

export const faq = {
  zh: [
    ["如何导出 ChatGPT 对话，并保留图片？", "安装留存后，打开已完成的 ChatGPT 对话，点击插件的“打开导出预览”。核对消息与图片后保存为 HTML。图片优先直接内嵌；无法读取时尝试裁取原页面截图，仍失败会明确提示。"],
    ["多轮对话和分享链接可以导出吗？", "支持普通 /c/ 对话、/share/ 和 /s/t_… 分享页。自动滚动收集当前分支中已呈现的多轮消息。其他分支、未加载内容和附件原文件不属于完整保存范围。"],
    ["ChatGPT 长对话自动卸载内容，会漏掉前面的消息吗？", "ChatGPT 会卸载屏幕外的消息，以减少长页面的负担。1.0.5 增强了自动滚动扫描与跨轮次去重：沿当前分支逐轮收集和合并，避免只保存当前位置的片段，也避免复用临时编号时覆盖早先消息。扫描中仍无法加载的内容或达到扫描限制时，请检查预览和保存说明。"],
    ["为什么滚动后弹窗里的消息和图片数量会变化？", "弹窗显示的是“当前页面”已加载数量，不是整段对话总数。打开导出预览后，留存会自动切回原对话扫描，结束后返回预览并显示实际收集总数。读取期间请保持原对话在前台；中途切换标签页会停止并提示重试，可按 Esc 取消。"],
    ["接收方需要 ChatGPT 账号或这个插件吗？", "不需要。下载 HTML 后，用浏览器打开即可离线阅读。某些聊天应用需要先下载附件，再选择浏览器打开。点击外部链接时仍需联网。"],
    ["能导出 PDF 和 Markdown 吗？", "可以。PDF 使用浏览器的打印 / 另存为 PDF，分页可能与原页不同。Markdown 适合编辑，会保留文本、代码和表格；排版与内嵌图片的呈现取决于阅读器。"],
    ["动画、Canvas 和交互应用也会继续运行吗？", "导出的是静态快照，原页面脚本不会运行。可读取的 Canvas 可以保存为图片；复杂图形、动画、嵌入式应用和动态工具不保证完整保留。本页的心情菜单是网页演示，不代表导出文件保留了应用交互。"],
    ["免费吗？对话会上传到哪里？", "插件免费，以 MIT 许可证开源，不需要 API Key。对话在本机处理，不上传给开发者；读取时会请求原页引用的图片、字体和样式资源。预览保存在本机，可手动清除；超过 24 小时的缓存会在下次访问时清理。分享前请检查文件中的个人信息。"],
  ],
  en: [
    ["How do I export a ChatGPT conversation with images?", "Install KeepChat, open a completed conversation, and choose 打开导出预览 (Open export preview). Review messages and images, then save HTML. KeepChat first embeds readable images, then attempts cropped screenshots for eligible visible images. Missing resources are reported."],
    ["Does it support multi-turn chats and shared links?", "Yes: ordinary /c/ conversations, /share/ and /s/t_… pages. It scrolls to collect rendered messages in the current branch. Other branches, unloaded content and original attachment files are outside the snapshot's scope."],
    ["What if ChatGPT unloads earlier messages in a long conversation?", "ChatGPT can unload offscreen messages to reduce the cost of rendering long pages. Version 1.0.5 improves scrolling and per-round deduplication: it collects and merges the current branch instead of relying only on the content loaded at your starting position. Reused temporary identifiers no longer overwrite earlier rounds. Review capture notes if content cannot load or scanning limits are reached."],
    ["Why do the popup counts change when I scroll?", "The popup reports currently loaded page content, not the full conversation total. KeepChat switches to the source tab to scan, then returns to the preview with collected totals. Keep the source tab active during capture; switching it into the background stops the scan with a retry prompt. Press Esc to cancel."],
    ["Does the reader need ChatGPT or the extension?", "No. Download the HTML and open it in a browser to read offline. Some messaging apps require downloading the attachment first. External links still need a connection when clicked."],
    ["Can I save PDF and Markdown?", "Yes. PDF uses the browser's Print / Save as PDF flow and may change pagination. Markdown keeps editable text, code and tables; layout and embedded image support depend on the reader."],
    ["Will animations, Canvas and interactive apps keep running?", "The archive is a static snapshot: source-page scripts do not run. Readable Canvas content can be saved as an image, but complex graphics, animation and embedded apps may not be preserved. This page's mood menu is a web demo, not an exported interactive app."],
    ["Is it free, and where does my conversation go?", "The extension is free and MIT-licensed, with no API key. Conversation content is processed locally, not uploaded to the developer. Capture requests original image, font and stylesheet resources. Previews stay on your device, can be cleared manually, and expire on the next cache access after 24 hours. Review private information before sharing."],
  ],
};

export function pageCopy(en: boolean) {
  return en ? {
    title: "KeepChat — Export Long ChatGPT Conversations with Images",
    description: "Export long ChatGPT chats with images. KeepChat handles offscreen message unloading with scrolling and deduplication. Free HTML, PDF and Markdown exports.",
  } : {
    title: "留存 KeepChat — ChatGPT 长对话导出，保留图片与排版",
    description: "ChatGPT 对话太长、自动卸载屏幕外内容？留存 KeepChat 1.0.5 增强自动滚动扫描与跨轮次去重，收集当前分支的多轮消息、图片、代码和表格，导出离线 HTML、Markdown 或打印 PDF。免费开源，本机处理。",
  };
}
