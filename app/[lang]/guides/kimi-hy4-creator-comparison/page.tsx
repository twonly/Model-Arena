import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArticleNavigation, type ArticleSection } from "@/components/ArticleNavigation";
import { InfoPage, infoMetadata } from "@/components/InfoPage";
import { JsonLd } from "@/components/JsonLd";
import { BRAND } from "@/lib/brand";
import { DEFAULT_LOCALE, localizedPath, normalizeLocale } from "@/lib/i18n";
import rawArticle from "@/public/articles/creator-comparisons-20261107.json";
import rawFigures from "@/public/articles/creator-comparisons-20261107/manifest.json";

type Text = { zh: string; en: string };
type Picture = { path: string; width: number; height: number; altZh: string; altEn: string };
type Figure = {
  panels: { slot: "a" | "b"; modelId: string; images: Picture[]; unavailable?: boolean }[];
  details?: Picture[];
};
type ReviewCase = {
  id: string;
  title: Text;
  prompt: Text;
  review: Text;
  preference: "a" | "b" | "both" | "unavailable";
  facts: Text[];
  figureId: string;
};
type Round = {
  id: string;
  title: Text;
  intro: Text;
  models: { id: string; label: Text; maker: Text }[];
  summary: Text;
  aggregate: { label: Text; count: number }[];
  cases: ReviewCase[];
};
type Report = {
  publishedAt: string;
  evaluatedAt: string;
  author: Text;
  title: Text;
  description: Text;
  intro: { zh: string[]; en: string[] };
  methods: Text[];
  rounds: Round[];
  finalSummary: Text;
  notes: Text[];
  sources: { id: string; title: Text; url: string }[];
};

const pathname = "/guides/kimi-hy4-creator-comparison";
const report = rawArticle as unknown as Report;
const figures = (rawFigures as unknown as { figures: Record<string, Figure> }).figures;
const pictures = Object.values(figures).flatMap(figure => [
  ...figure.panels.flatMap(panel => panel.images), ...(figure.details ?? []),
]);
const images = [...new Map(pictures.map(picture => [picture.path, picture])).values()];
const absolute = (path: string) => new URL(path, BRAND.url).href;
type Props = { params: Promise<{ lang: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const locale = normalizeLocale((await params).lang) ?? DEFAULT_LOCALE;
  const key = locale === "en" ? "en" : "zh";
  const title = report.title[key];
  const metadata = infoMetadata(locale, pathname, title, report.description[key]);
  const cover = images[0];
  const image = { url: cover.path, width: cover.width, height: cover.height, alt: key === "en" ? cover.altEn : cover.altZh };
  return {
    ...metadata,
    title: { absolute: `${title} | TOKRACE` },
    openGraph: { ...metadata.openGraph, type: "article", images: [image], publishedTime: report.publishedAt, modifiedTime: report.publishedAt },
    twitter: { ...metadata.twitter, images: [image.url] },
  };
}

export default async function CreatorComparisons({ params }: Props) {
  const locale = normalizeLocale((await params).lang) ?? DEFAULT_LOCALE;
  const en = locale === "en";
  const key = en ? "en" : "zh";
  const text = (value: Text) => value[key];
  const title = text(report.title);
  const description = text(report.description);
  const url = absolute(localizedPath(pathname, locale));
  const navigation: ArticleSection[] = [
    { id: "overview", label: en ? "What I found" : "先说感受" },
    { id: "method", label: en ? "How we tested" : "怎么测" },
    ...report.rounds.flatMap(round => [
      { id: round.id, label: text(round.title) },
      ...round.cases.map(item => ({ id: `${round.id}-${item.id}`, label: text(item.title), nested: true })),
    ]),
    { id: "final-summary", label: en ? "My overall take" : "我的总体感受" },
    { id: "sources", label: en ? "Sources and evidence" : "来源与记录" },
  ];

  function picture(item: Picture) {
    const caption = en ? item.altEn : item.altZh;
    return <figure key={item.path} className="min-w-0 overflow-hidden rounded-xl border border-line bg-card">
      <a href={item.path} target="_blank" rel="noopener noreferrer" aria-label={en ? `Open full image — ${caption}` : `打开大图 · ${caption}`}>
        <Image src={item.path} width={item.width} height={item.height} alt={caption} unoptimized
          className="block h-auto w-full" />
      </a>
      <figcaption className="px-4 py-3 text-[13px] leading-6">{caption}</figcaption>
    </figure>;
  }

  return <InfoPage locale={locale} pathname={pathname} title={title} intro={description}
    updatedAt={report.publishedAt.slice(0, 10)} sidebar={<ArticleNavigation sections={navigation} en={en} />}>
    <JsonLd data={{
      "@context": "https://schema.org", "@type": "TechArticle", "@id": url + "#article",
      headline: title, description, url, mainEntityOfPage: url, inLanguage: locale,
      datePublished: report.publishedAt, dateModified: report.publishedAt,
      author: { "@type": "Person", name: text(report.author) },
      publisher: { "@type": "Organization", name: "TOKRACE", url: BRAND.url },
      image: images.map(item => absolute(item.path)), citation: report.sources.map(source => source.url),
    }} />
    <JsonLd data={{
      "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: [
        { "@type": "ListItem", position: 1, name: "TOKRACE", item: BRAND.url },
        { "@type": "ListItem", position: 2, name: en ? "Reports" : "评测报告", item: absolute(localizedPath("/reports", locale)) },
        { "@type": "ListItem", position: 3, name: title, item: url },
      ],
    }} />
    <section id="overview" className="scroll-mt-6 space-y-4 text-[16px] leading-8 text-ink">
      {report.intro[key].map(paragraph => <p key={paragraph}>{paragraph}</p>)}
      <p className="text-[13px] text-faint">{text(report.author)} · {en ? "Tests recorded" : "实测记录"} {report.evaluatedAt}</p>
    </section>
    <section id="method" className="scroll-mt-6 rounded-2xl border border-line bg-card p-5 sm:p-7">
      <h2>{en ? "Same tasks, clearly named models" : "同一道题，先把模型和条件写清楚"}</h2>
      {report.methods.map(item => <p key={item.zh}>{text(item)}</p>)}
    </section>
    {report.rounds.map(round => {
      const total = round.aggregate.reduce((sum, item) => sum + item.count, 0);
      return <section key={round.id} id={round.id} className="scroll-mt-6 space-y-8 border-t border-line pt-8">
        <div className="space-y-4">
          <h2 className="!text-[25px]">{text(round.title)}</h2>
          <p className="text-[16px] leading-8 text-ink">{text(round.intro)}</p>
          <div className="grid gap-3 sm:grid-cols-3">
            {round.aggregate.map(item => <div key={item.label.zh} className="rounded-xl border border-line bg-card p-4">
              <p className="text-[13px]">{text(item.label)}</p>
              <p className="!mt-1 text-xl font-bold text-ink">{item.count} / {total}
                <span className="ml-3 text-sm font-normal text-faint">{Math.round(item.count / total * 1000) / 10}%</span>
              </p>
            </div>)}
          </div>
          <p>{text(round.summary)}</p>
        </div>
        {round.cases.map((item, index) => {
          const figure = figures[item.figureId];
          const verdict = item.preference === "both" ? (en ? "Overall close" : "整体接近")
            : item.preference === "unavailable" ? (en ? "Incomplete delivery" : "缺少交付")
              : `${en ? "I lean toward " : "我更偏向 "}${text(round.models[item.preference === "a" ? 0 : 1].label)}`;
          return <article key={item.id} id={`${round.id}-${item.id}`} className="scroll-mt-6 space-y-5 rounded-2xl border border-line bg-card p-4 sm:p-6">
            <header>
              <p className="text-xs font-bold tracking-wider">NO. {String(index + 1).padStart(2, "0")}</p>
              <h3 className="mt-1 text-[22px] font-bold leading-8 text-ink">{text(item.title)}</h3>
              <p className="!mt-2">{text(item.prompt)}</p>
              <span className="mt-3 inline-block rounded-full border border-line bg-paper px-3 py-1 text-xs font-semibold text-ink">{verdict}</span>
            </header>
            <div className="grid items-start gap-5 lg:grid-cols-2">
              {figure.panels.map(panel => {
                const model = round.models[panel.slot === "a" ? 0 : 1];
                return <div key={panel.slot} className="min-w-0 space-y-3">
                  <h4 className="rounded-lg border border-line bg-paper px-3 py-2 text-sm font-bold text-ink">{text(model.label)}</h4>
                  {panel.images.length ? panel.images.map(picture) : <div className="flex min-h-64 items-center rounded-xl border border-line bg-paper p-6 text-ink">
                    <p>{en ? "Hy4 returned a refusal in all three attempts at this task. The API supplied no specific explanation, and no completed scene was delivered." : "混元 4 同题尝试三次均被接口拒绝继续，接口未说明具体原因，未交付完整场景。"}</p>
                  </div>}
                </div>;
              })}
            </div>
            {figure.details?.length ? <div className="grid items-start gap-4 md:grid-cols-2">{figure.details.map(picture)}</div> : null}
            <p className="text-[16px] leading-8 text-ink">{text(item.review)}</p>
            {item.facts.length ? <details className="rounded-lg border border-line bg-paper px-4 py-3">
              <summary className="cursor-pointer text-[13px]">{en ? "What was checked" : "查看核对记录"}</summary>
              {item.facts.map(fact => <p key={fact.zh} className="!mt-2 text-[13px]">{text(fact)}</p>)}
            </details> : null}
          </article>;
        })}
      </section>;
    })}
    <section id="final-summary" className="scroll-mt-6 rounded-2xl border border-line bg-card p-5 sm:p-7">
      <h2>{en ? "My overall take" : "我的总体感受"}</h2>
      <p className="text-[16px] leading-8 text-ink">{text(report.finalSummary)}</p>
      {report.notes.map(note => <p key={note.zh}>{text(note)}</p>)}
    </section>
    <section id="sources" className="scroll-mt-6 border-t border-line pt-6">
      <h2>{en ? "Sources and evidence" : "来源与记录"}</h2>
      {report.sources.map(source => <p key={source.id}><a href={source.url}>{text(source.title)}</a></p>)}
      <p><a href="/articles/creator-comparisons-20261107.json">{en ? "Bilingual report data" : "中英文图文报告数据"}</a> · <a href="/articles/creator-comparisons-20261107/manifest.json">{en ? "Image provenance and hashes" : "图片来源与哈希清单"}</a></p>
      <p><Link href={localizedPath("/guides/kimi-k3-1-pro-creative", locale)}>{en ? "Earlier Kimi creative evaluation" : "更早的 Kimi 创作评测"}</Link> · <Link href={localizedPath("/guides/tencent-hy4-creative", locale)}>{en ? "Separate Hy4 visual and creative tests" : "独立的 Hy4 视觉与创作评测"}</Link></p>
    </section>
  </InfoPage>;
}
