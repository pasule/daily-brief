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
import { BlurText, CountUp, ShinyText, SpotlightCard } from "@/components/reactbits";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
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
      accentClass: "text-indigo-400",
      glowClass: "from-indigo-500/20 via-transparent to-transparent",
      href: "#sec-github",
      padZero: 2,
    },
    {
      label: "AI 前沿",
      value: content.ai.length,
      icon: Cpu,
      accentClass: "text-emerald-400",
      glowClass: "from-emerald-500/20 via-transparent to-transparent",
      href: "#sec-ai",
      padZero: 2,
    },
    {
      label: "技术资讯",
      value: techCount,
      icon: Wrench,
      accentClass: "text-sky-400",
      glowClass: "from-sky-500/20 via-transparent to-transparent",
      href: "#sec-tech",
      padZero: 2,
    },
    {
      label: "全球时事",
      value: content.news.length,
      icon: Globe,
      accentClass: "text-amber-400",
      glowClass: "from-amber-500/20 via-transparent to-transparent",
      href: "#sec-news",
      padZero: 2,
    },
  ];

  return (
    <section className="space-y-5">
      {/* High-Tech Intelligence Hero Card */}
      <SpotlightCard className="relative rounded-2xl border-border/90 bg-card/95 p-6 sm:p-9">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-sky-400 via-indigo-400 to-emerald-400"
        />

        {/* Telemetry Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border/80 pb-4 text-sm">
          <div className="flex flex-wrap items-center gap-2.5">
            <ShinyText className="font-mono text-sm font-bold uppercase tracking-[0.16em]">
              ISSUE {issueLabel}
            </ShinyText>
            <span className="text-border">/</span>
            <span className="font-medium text-foreground">{content.displayDate}</span>
            {content.readTimeMinutes && (
              <>
                <span className="text-border">·</span>
                <span className="inline-flex items-center gap-1.5 text-muted-foreground">
                  <Clock className="h-4 w-4 text-primary" />
                  约 {content.readTimeMinutes} 分钟阅读
                </span>
              </>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Badge variant={digest.emailStatus === "sent" ? "emerald" : "slate"}>
              {emailBadgeText}
            </Badge>
            <TechTooltip label="本期撰稿使用的 Cloudflare Workers AI 模型">
              <span className="inline-flex items-center gap-1.5 rounded-md border border-border bg-secondary/70 px-2.5 py-1 font-mono text-xs text-foreground/85">
                <Sparkles className="h-3.5 w-3.5 text-primary" />
                {digest.llmModel}
              </span>
            </TechTooltip>
          </div>
        </div>

        {/* Display Headline + Lead */}
        <div className="py-6 sm:py-7">
          <h1 className="font-display max-w-5xl text-3xl font-bold leading-[1.22] tracking-tight text-foreground sm:text-4xl lg:text-[42px]">
            <BlurText text={content.headline} delay={34} stepDuration={0.42} />
          </h1>

          <p className="mt-5 max-w-4xl border-l-2 border-primary/80 pl-4 text-base leading-[1.88] text-foreground/85 sm:text-[17px]">
            {content.editorLead}
          </p>

          <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2.5">
              {totalTodayStars > 0 && (
                <Badge variant="emerald" className="font-mono text-sm py-1 px-3">
                  <TrendingUp className="h-4 w-4" />
                  GitHub 今日净增 <CountUp to={totalTodayStars} prefix="+" duration={1.1} /> Stars
                </Badge>
              )}
              <Badge variant="outline" className="font-mono text-xs py-1 px-3">
                {content.digestDate.replace(/-/g, ".")} · 共{" "}
                {content.github.length + content.ai.length + techCount + content.news.length} 条精选
              </Badge>
            </div>

            <div className="flex items-center gap-2.5">
              {!isDemo && (
                <TechTooltip label="在新窗口打开本期 React Email 邮件原稿">
                  <Button
                    asChild
                    variant="outline"
                    size="sm"
                    className="h-9 rounded-lg border-border bg-secondary/70 px-3.5 text-sm hover:border-primary/50"
                  >
                    <a
                      href={`/digest/${content.digestDate}/email`}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <Mail className="h-4 w-4 text-primary" />
                      查看邮件版
                    </a>
                  </Button>
                </TechTooltip>
              )}
              <TechTooltip label="复制本期固定链接并弹出通知">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={handleCopyLink}
                  className="h-9 rounded-lg border-border bg-secondary/70 px-3.5 text-sm hover:border-primary/50"
                >
                  {copied ? (
                    <>
                      <Check className="h-4 w-4 text-emerald-400" />
                      已复制
                    </>
                  ) : (
                    <>
                      <Share2 className="h-4 w-4 text-primary" />
                      分享链接
                    </>
                  )}
                </Button>
              </TechTooltip>
            </div>
          </div>
        </div>
      </SpotlightCard>

      {/* 4 Tech Bento KPI Cards */}
      <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-4">
        {kpis.map((kpi, idx) => {
          const Icon = kpi.icon;
          return (
            <a key={kpi.label} href={kpi.href} className="group block">
              <SpotlightCard className="relative h-full p-5 transition-all duration-200 group-hover:-translate-y-0.5 group-hover:border-primary/45">
                <div
                  aria-hidden="true"
                  className={`pointer-events-none absolute inset-0 bg-gradient-to-br ${kpi.glowClass} opacity-60`}
                />
                <div className="relative flex items-center justify-between">
                  <span className="text-sm font-semibold text-muted-foreground group-hover:text-foreground">
                    {kpi.label}
                  </span>
                  <Icon className={`h-5 w-5 ${kpi.accentClass}`} />
                </div>
                <div className="relative mt-3 flex items-baseline justify-between">
                  <CountUp
                    to={kpi.value}
                    padZero={kpi.padZero}
                    delay={idx * 0.08}
                    className="font-mono text-3xl font-bold tracking-tight text-foreground sm:text-4xl"
                  />
                  <span className="font-mono text-xs text-primary opacity-0 transition-opacity group-hover:opacity-100">
                    跳转 →
                  </span>
                </div>
              </SpotlightCard>
            </a>
          );
        })}
      </div>
    </section>
  );
}
