import { useCallback, useEffect, useState } from "react";
import { Footer } from "@/components/layout/Footer";
import { Navbar } from "@/components/layout/Navbar";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { TechToaster, toast } from "@/components/uisdk/TechToaster";
import { fetchArchiveDigests } from "@/lib/api";
import {
  FONT_FAMILY_STORAGE_KEY,
  FONT_SCALE_STORAGE_KEY,
  type FontFamily,
  type FontScale,
  THEME_STORAGE_KEY,
  isValidFontFamily,
  isValidFontScale,
} from "@/lib/typography";
import { ArchivePage } from "@/pages/ArchivePage";
import { DigestDetailPage } from "@/pages/DigestDetailPage";
import { HomePage } from "@/pages/HomePage";
import { InsightsPage } from "@/pages/InsightsPage";
import { StudyBankPage } from "@/pages/StudyBankPage";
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

  // Warm archival paper light edition by default; user can switch to warm dark ink anytime
  const [isDark, setIsDark] = useState(false);
  // Larger comfortable font scale ("large" = 17.5px root) by default
  const [fontScale, setFontScale] = useState<FontScale>("large");
  // Editorial serif-headline + crisp sans-body font pairing by default
  const [fontFamily, setFontFamily] = useState<FontFamily>("editorial");
  const [recentDigests, setRecentDigests] = useState<DigestSummaryRow[]>([]);
  const [totalIssues, setTotalIssues] = useState(0);

  useEffect(() => {
    const savedTheme = localStorage.getItem(THEME_STORAGE_KEY);
    const nextDark = savedTheme === "dark";
    setIsDark(nextDark);
    document.documentElement.classList.toggle("dark", nextDark);

    const savedScale = localStorage.getItem(FONT_SCALE_STORAGE_KEY);
    const validScale: FontScale = isValidFontScale(savedScale)
      ? savedScale
      : "large";
    setFontScale(validScale);
    document.documentElement.setAttribute("data-font-scale", validScale);

    const savedFamily = localStorage.getItem(FONT_FAMILY_STORAGE_KEY);
    const validFamily: FontFamily = isValidFontFamily(savedFamily)
      ? savedFamily
      : "editorial";
    setFontFamily(validFamily);
    document.documentElement.setAttribute("data-font-family", validFamily);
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
      localStorage.setItem(THEME_STORAGE_KEY, next ? "dark" : "light");
      toast(next ? "已切换至夜间暗纸模式" : "已切换至温润纸质浅色模式");
      return next;
    });
  }, []);

  const handleFontScaleChange = useCallback((scale: FontScale) => {
    setFontScale(scale);
    document.documentElement.setAttribute("data-font-scale", scale);
    localStorage.setItem(FONT_SCALE_STORAGE_KEY, scale);
  }, []);

  const handleFontFamilyChange = useCallback((family: FontFamily) => {
    setFontFamily(family);
    document.documentElement.setAttribute("data-font-family", family);
    localStorage.setItem(FONT_FAMILY_STORAGE_KEY, family);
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
  const archivePage = Math.max(
    1,
    Number.parseInt(params.get("page") ?? "1", 10) || 1
  );

  const digestMatch = /^\/digest\/(\d{4}-\d{2}-\d{2})\/?$/.exec(route.pathname);

  let pageNode: React.ReactNode;
  if (route.pathname === "/" || route.pathname === "") {
    pageNode = (
      <HomePage onNavigate={navigate} onSiteMetaLoaded={handleSiteMeta} />
    );
  } else if (route.pathname === "/archive" || route.pathname === "/archive/") {
    pageNode = (
      <ArchivePage
        query={archiveQuery}
        page={archivePage}
        onNavigate={navigate}
      />
    );
  } else if (route.pathname === "/study" || route.pathname === "/study/") {
    pageNode = (
      <StudyBankPage onNavigate={navigate} onSiteMetaLoaded={handleSiteMeta} />
    );
  } else if (route.pathname === "/insights" || route.pathname === "/insights/") {
    pageNode = (
      <InsightsPage onNavigate={navigate} onSiteMetaLoaded={handleSiteMeta} />
    );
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
          <h1 className="font-editorial text-2xl font-bold text-foreground">
            404 · 页面不存在
          </h1>
          <p className="text-base text-muted-foreground">
            未找到路径 <code className="font-mono">{route.pathname}</code>
          </p>
          <Button
            type="button"
            className="rounded-full"
            onClick={() => navigate("/")}
          >
            返回今日头版
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <Navbar
        siteTitle={siteMeta.siteTitle}
        siteSubtitle={siteMeta.siteSubtitle}
        currentPath={route.pathname}
        isDark={isDark}
        fontScale={fontScale}
        fontFamily={fontFamily}
        recentDigests={recentDigests}
        totalIssues={totalIssues}
        onNavigate={navigate}
        onToggleTheme={toggleTheme}
        onFontScaleChange={handleFontScaleChange}
        onFontFamilyChange={handleFontFamilyChange}
      />
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6 sm:py-10">
        {pageNode}
      </main>
      <Footer siteTitle={siteMeta.siteTitle} />
      <TechToaster />
    </div>
  );
}
