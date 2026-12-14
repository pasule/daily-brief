import { Section } from "@react-email/components";
import type { DigestContent, RepoTrendSeries } from "../types";
import { AINewsCard } from "./components/AINewsCard";
import { DailyOverview } from "./components/DailyOverview";
import { DigestHeader } from "./components/DigestHeader";
import { DigestStats } from "./components/DigestStats";
import { EmailFooter } from "./components/EmailFooter";
import { EmailLayout } from "./components/EmailLayout";
import { GithubCard } from "./components/GithubCard";
import { SectionTitle } from "./components/SectionTitle";
import { StudyModuleEmail } from "./components/StudyModuleEmail";
import { TechNewsCard } from "./components/TechNewsCard";
import { Timeline } from "./components/Timeline";
import { TrendChart } from "./components/TrendChart";
import { WorldNewsCard } from "./components/WorldNewsCard";
import { EMAIL_THEME } from "./styles";

export interface DailyBriefEmailProps {
  content: DigestContent;
  siteTitle: string;
  siteSubtitle: string;
  siteUrl: string;
  repoTrends?: RepoTrendSeries[];
}

export function DailyBriefEmail({
  content,
  siteTitle,
  siteSubtitle,
  siteUrl,
  repoTrends,
}: DailyBriefEmailProps) {
  const cleanSiteUrl = siteUrl.replace(/\/+$/, "");
  const permalink = `${cleanSiteUrl}/digest/${content.digestDate}`;
  const archiveUrl = `${cleanSiteUrl}/archive`;
  const insightsUrl = `${cleanSiteUrl}/insights`;
  const studyUrl = `${cleanSiteUrl}/study`;
  const techItems = content.tech ?? [];
  const totalTodayStars = content.github.reduce(
    (sum, item) => sum + (item.todayStars ?? 0),
    0
  );

  const title = `[${siteTitle}] ${content.digestDate} · ${content.headline}`;
  const previewText = `${content.displayDate} · ${content.editorLead.slice(0, 110)}`;

  return (
    <EmailLayout title={title} previewText={previewText}>
      {/* 00. Header & Quick TOC */}
      <DigestHeader
        siteTitle={siteTitle}
        siteSubtitle={siteSubtitle}
        digestDate={content.digestDate}
        displayDate={content.displayDate}
        issueNumber={content.issueNumber}
        readTimeMinutes={content.readTimeMinutes}
        headline={content.headline}
        permalink={permalink}
        hasGithub={content.github.length > 0}
        hasAi={content.ai.length > 0}
        hasTech={techItems.length > 0}
        hasNews={content.news.length > 0}
        hasDeepDive={Boolean(content.deepDive)}
        hasStudy={Boolean(content.studyModule)}
      />

      {/* 01. KPI Stat Cards */}
      <DigestStats
        githubCount={content.github.length}
        aiCount={content.ai.length}
        techCount={techItems.length}
        newsCount={content.news.length}
        totalTodayStars={totalTodayStars}
      />

      {/* 01. Executive Summary & Top 3 Highlights */}
      <DailyOverview
        editorLead={content.editorLead}
        topHighlights={content.topHighlights}
      />

      {/* Data Visualizations (Email-Safe Charts) */}
      <TrendChart
        github={content.github}
        counts={{
          github: content.github.length,
          ai: content.ai.length,
          tech: techItems.length,
          news: content.news.length,
        }}
        repoTrends={repoTrends}
      />

      {/* 02. GitHub Trending */}
      {content.github.length > 0 && (
        <Section style={{ padding: "12px 32px 8px 32px" }}>
          <SectionTitle
            kicker="02 / OPEN SOURCE"
            title="GitHub 热门项目"
            subtitle={`${content.github.length} 个精选项目`}
            accentColor={EMAIL_THEME.brand}
          />
          {content.github.map((item) => (
            <GithubCard key={item.itemId} item={item} />
          ))}
        </Section>
      )}

      {/* 03. AI Frontier */}
      {content.ai.length > 0 && (
        <Section style={{ padding: "12px 32px 8px 32px" }}>
          <SectionTitle
            kicker="03 / AI FRONTIER"
            title="AI 前沿动态与论文"
            subtitle={`${content.ai.length} 条动态`}
            accentColor={EMAIL_THEME.emerald}
          />
          {content.ai.map((item) => (
            <AINewsCard key={item.itemId} item={item} />
          ))}
        </Section>
      )}

      {/* 04. Tech & Developer News */}
      {techItems.length > 0 && (
        <Section style={{ padding: "12px 32px 8px 32px" }}>
          <SectionTitle
            kicker="04 / TECH & ENGINEERING"
            title="技术资讯与工程生态"
            subtitle={`${techItems.length} 条精选`}
            accentColor={EMAIL_THEME.sky}
          />
          {techItems.map((item) => (
            <TechNewsCard key={item.itemId} item={item} />
          ))}
        </Section>
      )}

      {/* 05. World & Macro News */}
      {content.news.length > 0 && (
        <Section style={{ padding: "12px 32px 8px 32px" }}>
          <SectionTitle
            kicker="05 / WORLD & MACRO"
            title="全球时事与科技政策"
            subtitle={`${content.news.length} 条要闻 · 事实与分析分离`}
            accentColor={EMAIL_THEME.amber}
          />
          {content.news.map((item) => (
            <WorldNewsCard key={item.itemId} item={item} />
          ))}
        </Section>
      )}

      {/* 06. Today's Deep Dive + Timeline */}
      {content.deepDive && <Timeline deepDive={content.deepDive} />}

      {/* 07. LeetCode Hot 100 (2/day) & Java Backend Knowledge */}
      {content.studyModule && (
        <StudyModuleEmail studyModule={content.studyModule} studyUrl={studyUrl} />
      )}

      {/* 08. Daily Takeaway & Footer */}
      <EmailFooter
        dailyTakeaway={content.dailyTakeaway}
        sourceList={content.sourceList}
        generatedAt={content.generatedAt}
        permalink={permalink}
        archiveUrl={archiveUrl}
        insightsUrl={insightsUrl}
      />
    </EmailLayout>
  );
}
