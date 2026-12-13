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
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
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
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard API unavailable
    }
  };

  const kpis = [
    {
      label: "开源项目",
      value: String(content.github.length).padStart(2, "0"),
      icon: GitBranch,
      colorClass: "text-indigo-600 dark:text-indigo-400",
      borderClass: "border-t-indigo-500",
      href: "#sec-github",
    },
    {
      label: "AI 前沿",
      value: String(content.ai.length).padStart(2, "0"),
      icon: Cpu,
      colorClass: "text-emerald-600 dark:text-emerald-400",
      borderClass: "border-t-emerald-500",
      href: "#sec-ai",
    },
    {
      label: "技术资讯",
      value: String(techCount).padStart(2, "0"),
      icon: Wrench,
      colorClass: "text-sky-600 dark:text-sky-400",
      borderClass: "border-t-sky-500",
      href: "#sec-tech",
    },
    {
      label: "全球时事",
      value: String(content.news.length).padStart(2, "0"),
      icon: Globe,
      colorClass: "text-amber-600 dark:text-amber-400",
      borderClass: "border-t-amber-500",
      href: "#sec-news",
    },
  ];

  return (
    <section className="space-y-4">
      <div className="relative overflow-hidden rounded-2xl border border-slate-800 bg-[#0F172A] px-6 py-7 text-slate-50 shadow-sm sm:px-8 sm:py-9">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-1 bg-indigo-500"
        />

        <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-semibold tracking-wider text-indigo-300">
          <span className="font-mono uppercase">
            DAILY INTELLIGENCE · {issueLabel} · {content.digestDate.replace(/-/g, ".")}
          </span>
          <div className="flex flex-wrap items-center gap-2 text-slate-300">
            {content.readTimeMinutes && (
              <span className="inline-flex items-center gap-1 rounded-full bg-slate-800/90 px-2.5 py-0.5 text-[11px] font-medium">
                <Clock className="h-3 w-3 text-indigo-300" />
                约 {content.readTimeMinutes} 分钟阅读
              </span>
            )}
            <span className="inline-flex items-center gap-1 rounded-full bg-slate-800/90 px-2.5 py-0.5 text-[11px] font-medium">
              <Sparkles className="h-3 w-3 text-emerald-400" />
              {digest.llmModel}
            </span>
          </div>
        </div>

        <h1 className="mt-3 text-2xl font-extrabold leading-tight tracking-tight text-white sm:text-3xl">
          {content.headline}
        </h1>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-300">
            <span>{content.displayDate}</span>
            <span className="text-slate-600">·</span>
            <Badge
              variant="outline"
              className="border-slate-700 bg-slate-800/80 text-slate-200"
            >
              {emailBadgeText}
            </Badge>
            {totalTodayStars > 0 && (
              <Badge
                variant="outline"
                className="border-emerald-500/40 bg-emerald-500/15 font-mono text-emerald-300"
              >
                <TrendingUp className="h-3 w-3" />
                GitHub 今日 +{totalTodayStars.toLocaleString("en-US")} Stars
              </Badge>
            )}
          </div>

          <div className="flex items-center gap-2">
            {!isDemo && (
              <Button
                asChild
                variant="outline"
                size="sm"
                className="border-slate-700 bg-slate-800/80 text-slate-100 hover:bg-slate-700 hover:text-white"
              >
                <a
                  href={`/digest/${content.digestDate}/email`}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <Mail className="h-3.5 w-3.5" />
                  查看邮件原稿
                </a>
              </Button>
            )}
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleCopyLink}
              className="border-slate-700 bg-slate-800/80 text-slate-100 hover:bg-slate-700 hover:text-white"
            >
              {copied ? (
                <>
                  <Check className="h-3.5 w-3.5 text-emerald-400" />
                  已复制
                </>
              ) : (
                <>
                  <Share2 className="h-3.5 w-3.5" />
                  分享
                </>
              )}
            </Button>
          </div>
        </div>
      </div>

      {/* 4 KPI Statistic Cards */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {kpis.map((kpi) => {
          const Icon = kpi.icon;
          return (
            <a
              key={kpi.label}
              href={kpi.href}
              className={`group rounded-xl border border-border border-t-[3px] ${kpi.borderClass} bg-card p-4 transition-colors hover:bg-secondary/40`}
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-muted-foreground">
                  {kpi.label}
                </span>
                <Icon className={`h-4 w-4 ${kpi.colorClass}`} />
              </div>
              <div className="mt-2 font-mono text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">
                {kpi.value}
              </div>
            </a>
          );
        })}
      </div>
    </section>
  );
}
