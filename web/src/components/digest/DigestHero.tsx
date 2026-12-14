import {
  Check,
  Clock,
  Cpu,
  GitBranch,
  Globe,
  Mail,
  Share2,
  Sparkles,
  TrendingUp,
  Wrench,
} from "lucide-react";
import { useState } from "react";
import { BlurText, CountUp, ShinyText } from "@/components/reactbits";
import { Badge } from "@/components/ui/badge";
import { toast } from "@/components/uisdk/TechToaster";
import { TechTooltip } from "@/components/uisdk/TechTooltip";
import type { DigestDetailResponse } from "@/types/digest";

export interface DigestHeroProps {
  digest: DigestDetailResponse;
  isDemo?: boolean;
}

export function DigestHero({ digest, isDemo = false }: DigestHeroProps) {
  const [copied, setCopied] = useState(false);
  const { content } = digest;
  const techCount = content.tech?.length ?? 0;
  const totalTodayStars = content.github.reduce(
    (sum, item) => sum + (item.todayStars ?? 0),
    0
  );

  const issueNumber = content.issueNumber ?? digest.issueNumber;
  const issueLabel = `NO. ${String(issueNumber).padStart(3, "0")}`;

  const emailBadgeText =
    digest.emailStatus === "sent"
      ? "邮件已投递"
      : digest.emailStatus === "skipped"
        ? isDemo
          ? "示例预览"
          : "仅归档"
        : digest.emailStatus === "failed"
          ? "投递失败"
          : "待投递";

  const handleCopyLink = async () => {
    try {
      const shareUrl = `${window.location.origin}/digest/${content.digestDate}`;
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      toast("已复制本期分享链接", { description: shareUrl });
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      toast("复制失败", { description: "请手动复制浏览器地址栏链接" });
    }
  };

  const kpis = [
    {
      label: "GitHub 开源",
      value: content.github.length,
      icon: GitBranch,
      accentClass: "text-[#2B4C7E] dark:text-[#6F94CC]",
      href: "#sec-github",
      padZero: 2,
    },
    {
      label: "AI 前沿",
      value: content.ai.length,
      icon: Cpu,
      accentClass: "text-[#1F6F54] dark:text-[#4CB38D]",
      href: "#sec-ai",
      padZero: 2,
    },
    {
      label: "技术资讯",
      value: techCount,
      icon: Wrench,
      accentClass: "text-[#246685] dark:text-[#5AA5C7]",
      href: "#sec-tech",
      padZero: 2,
    },
    {
      label: "全球时事",
      value: content.news.length,
      icon: Globe,
      accentClass: "text-[#A6622B] dark:text-[#D99757]",
      href: "#sec-news",
      padZero: 2,
    },
  ];

  return (
    <section className="space-y-6">
      {/* Editorial Broadsheet Masthead */}
      <div className="editorial-double-rule pt-5">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-4 text-xs sm:text-sm">
          <div className="flex flex-wrap items-center gap-2.5">
            <ShinyText className="font-mono text-xs font-bold uppercase tracking-[0.16em] sm:text-sm">
              ISSUE {issueLabel}
            </ShinyText>
            <span className="text-border">/</span>
            <span className="font-medium text-foreground">
              {content.displayDate}
            </span>
            {content.readTimeMinutes && (
              <>
                <span className="text-border">·</span>
                <span className="inline-flex items-center gap-1.5 text-muted-foreground">
                  <Clock className="h-3.5 w-3.5" />
                  约 {content.readTimeMinutes} 分钟通读
                </span>
              </>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Badge
              variant={digest.emailStatus === "sent" ? "emerald" : "slate"}
            >
              {emailBadgeText}
            </Badge>
            <TechTooltip label="本期撰稿使用的 Cloudflare Workers AI 模型">
              <span className="hidden items-center gap-1.5 rounded-full border border-border/80 bg-secondary/60 px-2.5 py-0.5 font-mono text-xs text-muted-foreground sm:inline-flex">
                <Sparkles className="h-3 w-3 text-primary" />
                {digest.llmModel}
              </span>
            </TechTooltip>
          </div>
        </div>

        {/* Front-Page Editorial Display Headline */}
        <div className="py-6 sm:py-8">
          <h1 className="font-editorial max-w-4xl text-3xl font-bold leading-[1.2] tracking-tight text-foreground sm:text-4xl lg:text-[42px]">
            <BlurText text={content.headline} delay={36} stepDuration={0.44} />
          </h1>

          {/* Editor's Lead Deck */}
          <p className="mt-5 max-w-3xl border-l-2 border-primary pl-4 text-base leading-[1.88] text-foreground/85 sm:text-[17px]">
            {content.editorLead}
          </p>

          {/* Action Strip */}
          <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              {totalTodayStars > 0 && (
                <Badge
                  variant="emerald"
                  className="font-mono text-xs py-1 px-2.5"
                >
                  <TrendingUp className="h-3.5 w-3.5" />
                  今日追踪仓库净增{" "}
                  <CountUp to={totalTodayStars} prefix="+" duration={1.2} />{" "}
                  Stars
                </Badge>
              )}
              <Badge
                variant="outline"
                className="font-mono text-xs py-1 px-2.5"
              >
                {content.digestDate.replace(/-/g, ".")} · 共{" "}
                {content.github.length +
                  content.ai.length +
                  techCount +
                  content.news.length}{" "}
                篇深度精选
              </Badge>
            </div>

            <div className="flex items-center gap-2.5">
              {!isDemo && (
                <TechTooltip label="在新窗口打开本期 React Email 邮件原稿">
                  <a
                    href={`/digest/${content.digestDate}/email`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex h-9 items-center gap-1.5 rounded-full border border-border bg-card px-4 text-xs font-semibold text-foreground shadow-[0_1px_2px_rgba(23,22,20,0.04)] transition-colors hover:border-foreground/30 hover:bg-secondary/75 sm:text-sm"
                  >
                    <Mail className="h-3.5 w-3.5 text-primary" />
                    <span>查看邮件原稿</span>
                  </a>
                </TechTooltip>
              )}
              <TechTooltip label="复制本期固定链接并弹出通知">
                <button
                  type="button"
                  onClick={handleCopyLink}
                  className="inline-flex h-9 items-center gap-1.5 rounded-full border border-border bg-card px-4 text-xs font-semibold text-foreground shadow-[0_1px_2px_rgba(23,22,20,0.04)] transition-colors hover:border-foreground/30 hover:bg-secondary/75 cursor-pointer sm:text-sm"
                >
                  {copied ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-[#1F6F54] dark:text-[#4CB38D]" />
                      <span>已复制链接</span>
                    </>
                  ) : (
                    <>
                      <Share2 className="h-3.5 w-3.5 text-primary" />
                      <span>分享本期</span>
                    </>
                  )}
                </button>
              </TechTooltip>
            </div>
          </div>
        </div>

        {/* Hairline Broadsheet KPI Strip */}
        <div className="grid grid-cols-2 divide-x divide-y divide-border overflow-hidden rounded-xl border border-border bg-card sm:grid-cols-4 sm:divide-y-0">
          {kpis.map((kpi, idx) => {
            const Icon = kpi.icon;
            return (
              <a
                key={kpi.label}
                href={kpi.href}
                className="group flex flex-col justify-between px-5 py-4 transition-colors hover:bg-secondary/50"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium text-muted-foreground group-hover:text-foreground sm:text-sm">
                    {kpi.label}
                  </span>
                  <Icon className={`h-4 w-4 ${kpi.accentClass} opacity-85`} />
                </div>
                <div className="mt-2.5 flex items-baseline justify-between">
                  <CountUp
                    to={kpi.value}
                    padZero={kpi.padZero}
                    delay={idx * 0.08}
                    className="font-editorial text-3xl font-bold tracking-tight text-foreground"
                  />
                  <span className="font-mono text-[11px] uppercase tracking-wider text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100">
                    跳转 →
                  </span>
                </div>
              </a>
            );
          })}
        </div>
      </div>
    </section>
  );
}
