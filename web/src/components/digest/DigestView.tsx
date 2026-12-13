import { Database, Sparkles } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import type { DigestDetailResponse, DigestSummaryRow } from "@/types/digest";
import { AiSection } from "./AiSection";
import { DeepDiveSection } from "./DeepDiveSection";
import { DigestCharts } from "./DigestCharts";
import { DigestHero } from "./DigestHero";
import { GithubSection } from "./GithubSection";
import { TableOfContents } from "./TableOfContents";
import { TechSection } from "./TechSection";
import { TopHighlights } from "./TopHighlights";
import { WorldNewsSection } from "./WorldNewsSection";

export interface DigestViewProps {
  digest: DigestDetailResponse;
  recent?: DigestSummaryRow[];
  totalIssues?: number;
  isDemo?: boolean;
  onExitDemo?: () => void;
  onNavigate: (path: string) => void;
}

export function DigestView({
  digest,
  recent,
  totalIssues,
  isDemo = false,
  onExitDemo,
  onNavigate,
}: DigestViewProps) {
  const { content } = digest;
  const techItems = content.tech ?? [];

  return (
    <div className="space-y-6">
      {isDemo && (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-amber-300/80 bg-amber-50 px-4 py-3 text-xs text-amber-900 dark:border-amber-500/40 dark:bg-amber-500/15 dark:text-amber-200">
          <div>
            <strong>示例预览模式：</strong>
            当前数据库暂无真实归档，您正在查看静态示例简报（非实时新闻），用于预览新版 shadcn/ui 看板与可视化效果。
          </div>
          {onExitDemo && (
            <button
              type="button"
              onClick={onExitDemo}
              className="rounded-md border border-amber-400/70 bg-white/80 px-2.5 py-1 font-semibold text-amber-900 hover:bg-white cursor-pointer dark:bg-amber-950/60 dark:text-amber-100"
            >
              退出预览
            </button>
          )}
        </div>
      )}

      <DigestHero digest={digest} isDemo={isDemo} />

      <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_270px]">
        <div className="min-w-0 space-y-10">
          <TopHighlights
            editorLead={content.editorLead}
            topHighlights={content.topHighlights}
          />

          <DigestCharts
            content={content}
            repoTrends={digest.repoTrends}
            historyStats={digest.historyStats}
          />

          <GithubSection items={content.github} />

          <AiSection items={content.ai} />

          <TechSection items={techItems} />

          <WorldNewsSection items={content.news} />

          {content.deepDive && <DeepDiveSection deepDive={content.deepDive} />}

          {/* 07. Daily Takeaway & Source Metadata */}
          <section id="sec-takeaway" className="scroll-mt-24 space-y-4">
            <div className="rounded-2xl border border-slate-800 bg-[#0F172A] p-6 text-slate-100">
              <div className="flex items-center gap-2 font-mono text-xs font-bold uppercase tracking-widest text-indigo-300">
                <Sparkles className="h-4 w-4" />
                07 / 主编洞察 · DAILY TAKEAWAY
              </div>
              <p className="mt-2.5 text-sm leading-relaxed text-slate-200 sm:text-[15px]">
                {content.dailyTakeaway}
              </p>
            </div>

            {content.sourceList && content.sourceList.length > 0 && (
              <div className="rounded-xl border border-border bg-card p-4">
                <div className="mb-2 flex items-center gap-1.5 text-xs font-bold text-muted-foreground">
                  <Database className="h-3.5 w-3.5" />
                  本期数据来源（{content.sourceList.length} 个核验渠道）
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {content.sourceList.map((src) => (
                    <Badge key={src} variant="slate">
                      {src}
                    </Badge>
                  ))}
                </div>
                <div className="mt-2.5 font-mono text-[11px] text-muted-foreground">
                  生成时间：{content.generatedAt.replace("T", " ").slice(0, 19)} UTC · Provider:{" "}
                  {digest.llmProvider} ({digest.llmModel})
                </div>
              </div>
            )}
          </section>
        </div>

        <TableOfContents
          content={content}
          recent={recent}
          totalIssues={totalIssues}
          onNavigate={onNavigate}
        />
      </div>
    </div>
  );
}
