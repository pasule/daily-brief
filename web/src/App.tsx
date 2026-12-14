import { useCallback, useEffect, useState } from "react";
import { Footer } from "@/components/layout/Footer";
import { Navbar } from "@/components/layout/Navbar";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import type { FontScale } from "@/components/uisdk/CommandPalette";
import { TechToaster, toast } from "@/components/uisdk/TechToaster";
import { fetchArchiveDigests } from "@/lib/api";
import { ArchivePage } from "@/pages/ArchivePage";
import { DigestDetailPage } from "@/pages/DigestDetailPage";
import { HomePage } from "@/pages/HomePage";
import { InsightsPage } from "@/pages/InsightsPage";
import type { DigestSummaryRow, SiteMeta } from "@/types/digest";

interface RouteState {
  pathname: string;
  search: string;
}

function readLocation(): RouteState {
  return {
    pathname: window.location.pathname,
    search: window.location.search,
  };
}

export function App() {
  const [route, setRoute] = useState<RouteState>(readLocation);
  const [siteMeta, setSiteMeta] = useState<SiteMeta>({
    siteTitle: "每日热点简报",
    siteSubtitle: "GitHub · AI · 技术资讯 · 全球时事精选",
  });

  // Dark Tech mode by default; user can switch to Light Tech anytime
  const [isDark, setIsDark] = useState(true);
  // Larger readable font scale ("large" = 17.5px root) by default
  const [fontScale, setFontScale] = useState<FontScale>("large");
  const [recentDigests, setRecentDigests] = useState<DigestSummaryRow[]>([]);
  const [totalIssues, setTotalIssues] = useState(0);

  useEffect(() => {
    const savedTheme = localStorage.getItem("daily-brief-tech-theme");
    const nextDark = savedTheme ? savedTheme === "dark" : true;
    setIsDark(nextDark);
    document.documentElement.classList.toggle("dark", nextDark);

    const savedScale = localStorage.getItem("daily-brief-font-scale");
    const validScale: FontScale =
      savedScale === "normal" || savedScale === "large" || savedScale === "xlarge"
        ? savedScale
        : "large";
    setFontScale(validScale);
    document.documentElement.setAttribute("data-font-scale", validScale);
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    fetchArchiveDigests({ limit: 12, offset: 0 }, controller.signal)
      .then((res) => {
        setRecentDigests(res.items);
        setTotalIssues(res.total);
      })
      .catch(() => {
        // Ignore silent background prefetch errors
      });
    return () => controller.abort();
  }, []);

  useEffect(() => {
    const handlePopState = () => {
      setRoute(readLocation());
    };
    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, []);

  const toggleTheme = useCallback(() => {
    setIsDark((prev) => {
      const next = !prev;
      document.documentElement.classList.toggle("dark", next);
      localStorage.setItem("daily-brief-tech-theme", next ? "dark" : "light");
      toast(next ? "已切换至深空科技模式" : "已切换至明亮科技模式");
      return next;
    });
  }, []);

  const handleFontScaleChange = useCallback((scale: FontScale) => {
    setFontScale(scale);
    document.documentElement.setAttribute("data-font-scale", scale);
    localStorage.setItem("daily-brief-font-scale", scale);
  }, []);

  const navigate = useCallback((path: string) => {
    if (path !== `${window.location.pathname}${window.location.search}`) {
      window.history.pushState({}, "", path);
    }
    setRoute(readLocation());
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, []);

  const handleSiteMeta = useCallback((meta: SiteMeta) => {
    setSiteMeta(meta);
  }, []);

  const params = new URLSearchParams(route.search);
  const archiveQuery = params.get("q") ?? "";
  const archivePage = Math.max(1, Number.parseInt(params.get("page") ?? "1", 10) || 1);

  const digestMatch = /^\/digest\/(\d{4}-\d{2}-\d{2})\/?$/.exec(route.pathname);

  let pageNode: React.ReactNode;
  if (route.pathname === "/" || route.pathname === "") {
    pageNode = <HomePage onNavigate={navigate} onSiteMetaLoaded={handleSiteMeta} />;
  } else if (route.pathname === "/archive" || route.pathname === "/archive/") {
    pageNode = (
      <ArchivePage query={archiveQuery} page={archivePage} onNavigate={navigate} />
    );
  } else if (route.pathname === "/insights" || route.pathname === "/insights/") {
    pageNode = <InsightsPage onNavigate={navigate} onSiteMetaLoaded={handleSiteMeta} />;
  } else if (digestMatch?.[1]) {
    pageNode = (
      <DigestDetailPage
        date={digestMatch[1]}
        onNavigate={navigate}
        onSiteMetaLoaded={handleSiteMeta}
      />
    );
  } else {
    pageNode = (
      <Card className="mx-auto max-w-xl border-dashed">
        <CardContent className="space-y-4 p-10 text-center">
          <h1 className="font-display text-2xl font-bold text-foreground">404 · 页面不存在</h1>
          <p className="text-base text-muted-foreground">
            未找到路径 <code className="font-mono">{route.pathname}</code>
          </p>
          <Button type="button" onClick={() => navigate("/")}>
            返回情报头版
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="relative flex min-h-screen flex-col bg-background text-foreground">
      <div
        aria-hidden="true"
        className="tech-ambient-glow pointer-events-none fixed inset-x-0 top-0 h-[440px]"
      />
      <Navbar
        siteTitle={siteMeta.siteTitle}
        siteSubtitle={siteMeta.siteSubtitle}
        currentPath={route.pathname}
        isDark={isDark}
        fontScale={fontScale}
        recentDigests={recentDigests}
        totalIssues={totalIssues}
        onNavigate={navigate}
        onToggleTheme={toggleTheme}
        onFontScaleChange={handleFontScaleChange}
      />
      <main className="relative z-10 mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6 sm:py-10">
        {pageNode}
      </main>
      <Footer siteTitle={siteMeta.siteTitle} />
      <TechToaster />
    </div>
  );
}
