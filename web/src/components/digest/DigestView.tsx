import {
  Collapsible,
  CollapsiblePanel,
  CollapsibleTrigger,
} from "@ui-sdk/react/collapsible";
import { ChevronDown, Database, Sparkles } from "lucide-react";
import { useState } from "react";
import { AnimatedContent, SpotlightCard } from "@/components/reactbits";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import type { DigestDetailResponse, DigestSummaryRow } from "@/types/digest";
import { AiSection } from "./AiSection";
import { DeepDiveSection } from "./DeepDiveSection";
import { DigestCharts } from "./DigestCharts";
import { DigestHero } from "./DigestHero";
import { GithubSection } from "./GithubSection";
import { StudyModuleSection } from "./StudyModuleSection";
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
  const [activeTrack, setActiveTrack] = useState("all");

  return (
    <div className="space-y-9">
      {isDemo && (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#A6622B]/35 bg-[#A6622B]/10 px-4 py-3 text-sm text-foreground">
          <div>
            <strong className="text-[#8A4F20] dark:text-[#ECC091]">
              示例预览模式：
            </strong>
            当前数据库暂无真实归档，您正在预览期刊版式与数据看板效果。
          </div>
          {onExitDemo && (
            <button
              type="button"
              onClick={onExitDemo}
              className="rounded-full border border-border bg-card px-3 py-1 text-xs font-semibold text-foreground hover:bg-secondary cursor-pointer"
            >
              退出预览
            </button>
          )}
        </div>
      )}

      <DigestHero digest={digest} isDemo={isDemo} />

      {/* @ui-sdk/react/tabs Focused Track Switcher */}
      <Tabs value={activeTrack} onValueChange={setActiveTrack}>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <TabsList ariaLabel="专栏视图切换">
            <TabsTrigger value="all">全部通览</TabsTrigger>
            {content.github.length > 0 && (
              <TabsTrigger value="github">
                GitHub ({content.github.length})
              </TabsTrigger>
            )}
            {content.ai.length > 0 && (
              <TabsTrigger value="ai">
                AI 前沿 ({content.ai.length})
              </TabsTrigger>
            )}
            {techItems.length > 0 && (
              <TabsTrigger value="tech">
                技术资讯 ({techItems.length})
              </TabsTrigger>
            )}
            {content.news.length > 0 && (
              <TabsTrigger value="news">
                全球时事 ({content.news.length})
              </TabsTrigger>
            )}
            {content.deepDive && (
              <TabsTrigger value="deep-dive">深度解读</TabsTrigger>
            )}
            {content.studyModule && (
              <TabsTrigger value="study">
                力扣与 Java ({content.studyModule.leetcode.length}+
                {content.studyModule.javaTopics.length})
              </TabsTrigger>
            )}
          </TabsList>

          <span className="hidden font-mono text-xs text-muted-foreground xl:inline">
            支持 ← → 方向键切换专栏 · Ctrl/⌘K 全局指令
          </span>
        </div>

        {/* All Tracks Continuous View */}
        <TabsContent value="all" className="mt-7">
          <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_284px]">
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

              {content.deepDive && (
                <DeepDiveSection deepDive={content.deepDive} />
              )}

              {content.studyModule && (
                <StudyModuleSection
                  studyModule={content.studyModule}
                  onNavigate={onNavigate}
                />
              )}

              {/* 08. Closing Editorial Note & @ui-sdk/react/collapsible Sources */}
              <AnimatedContent>
                <section id="sec-takeaway" className="scroll-mt-28 space-y-5">
                  <SpotlightCard className="border-primary/25 bg-card p-6 sm:p-8">
                    <div className="flex items-center gap-2 font-mono text-xs font-bold uppercase tracking-[0.16em] text-primary">
                      <Sparkles className="h-4 w-4" />
                      08 / 主编闭卷观察 · DAILY TAKEAWAY
                    </div>
                    <p className="font-editorial mt-3 text-base font-medium leading-[1.9] text-foreground sm:text-lg">
                      {content.dailyTakeaway}
                    </p>
                  </SpotlightCard>

                  {content.sourceList && content.sourceList.length > 0 && (
                    <Collapsible
                      defaultOpen
                      className="rounded-xl border border-border bg-card px-5 py-1"
                    >
                      <CollapsibleTrigger className="flex w-full items-center justify-between py-4 text-left text-sm font-bold text-foreground transition-colors hover:text-primary cursor-pointer">
                        <span className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-wider">
                          <Database className="h-4 w-4 text-primary" />
                          本期信息来源核验清单（{content.sourceList.length} 个核验渠道）
                        </span>
                        <ChevronDown className="ui-chevron h-4 w-4 text-muted-foreground transition-transform duration-200" />
                      </CollapsibleTrigger>
                      <CollapsiblePanel>
                        <div className="space-y-3 pb-5">
                          <div className="flex flex-wrap gap-2">
                            {content.sourceList.map((src) => (
                              <Badge key={src} variant="slate">
                                {src}
                              </Badge>
                            ))}
                          </div>
                          <div className="font-mono text-xs text-muted-foreground">
                            刊发时间：
                            {content.generatedAt.replace("T", " ").slice(0, 19)}{" "}
                            UTC · 引擎：{digest.llmProvider} ({digest.llmModel})
                          </div>
                        </div>
                      </CollapsiblePanel>
                    </Collapsible>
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
        </TabsContent>

        {/* Focused Single-Track Views */}
        <TabsContent value="github" className="mt-7">
          <div className="mx-auto max-w-4xl">
            <GithubSection items={content.github} />
          </div>
        </TabsContent>

        <TabsContent value="ai" className="mt-7">
          <div className="mx-auto max-w-4xl">
            <AiSection items={content.ai} />
          </div>
        </TabsContent>

        <TabsContent value="tech" className="mt-7">
          <div className="mx-auto max-w-4xl">
            <TechSection items={techItems} />
          </div>
        </TabsContent>

        <TabsContent value="news" className="mt-7">
          <div className="mx-auto max-w-4xl">
            <WorldNewsSection items={content.news} />
          </div>
        </TabsContent>

        {content.deepDive && (
          <TabsContent value="deep-dive" className="mt-7">
            <div className="mx-auto max-w-4xl">
              <DeepDiveSection deepDive={content.deepDive} />
            </div>
          </TabsContent>
        )}

        {content.studyModule && (
          <TabsContent value="study" className="mt-7">
            <div className="mx-auto max-w-4xl">
              <StudyModuleSection
                studyModule={content.studyModule}
                onNavigate={onNavigate}
              />
            </div>
          </TabsContent>
        )}
      </Tabs>
    </div>
  );
}
