import { Database, Sparkles } from "lucide-react";
import { AnimatedContent } from "@/components/reactbits";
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
    <div className="space-y-10">
      {isDemo && (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#A6622B]/35 bg-[#A6622B]/8 px-4 py-3 text-xs text-foreground">
          <div>
            <strong className="text-[#8A4F20] dark:text-[#ECC091]">示例预览模式：</strong>
            当前数据库暂无真实归档，您正在预览编辑部杂志风排版与交互数据看板效果。
          </div>
          {onExitDemo && (
            <button
              type="button"
              onClick={onExitDemo}
              className="rounded-full border border-border bg-card px-3 py-1 font-medium text-foreground hover:bg-secondary cursor-pointer"
            >
              退出预览
            </button>
          )}
        </div>
      )}

      <DigestHero digest={digest} isDemo={isDemo} />

      <div className="grid items-start gap-10 lg:grid-cols-[minmax(0,1fr)_272px]">
        <div className="min-w-0 space-y-12">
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

          {/* 07. Editor's Closing Note & Verified Sources */}
          <AnimatedContent>
            <section id="sec-takeaway" className="scroll-mt-28 space-y-5">
              <div className="relative overflow-hidden rounded-xl border border-foreground/15 bg-[#171614] p-6 text-[#F2EFE9] sm:p-8 dark:border-border dark:bg-[#1E1C19]">
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 top-0 h-[3px] bg-primary"
                />
                <div className="flex items-center gap-2 font-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-[#E4A18F]">
                  <Sparkles className="h-3.5 w-3.5" />
                  07 / 主编闭卷观察 · EDITOR&apos;S CLOSING NOTE
                </div>
                <p className="font-editorial mt-3 text-base leading-[1.85] text-[#F2EFE9]/92 sm:text-[17.5px]">
                  “{content.dailyTakeaway}”
                </p>
              </div>

              {content.sourceList && content.sourceList.length > 0 && (
                <div className="rounded-xl border border-border bg-card p-5">
                  <div className="mb-2.5 flex items-center gap-1.5 font-mono text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                    <Database className="h-3.5 w-3.5" />
                    本期信息来源核验清单（{content.sourceList.length} 个渠道）
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {content.sourceList.map((src) => (
                      <Badge key={src} variant="slate">
                        {src}
                      </Badge>
                    ))}
                  </div>
                  <div className="mt-3 font-mono text-[11px] text-muted-foreground">
                    刊发时间：{content.generatedAt.replace("T", " ").slice(0, 19)} UTC · 引擎：
                    {digest.llmProvider} / {digest.llmModel}
                  </div>
                </div>
              )}
            </section>
          </AnimatedContent>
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
