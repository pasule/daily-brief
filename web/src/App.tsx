import { useCallback, useEffect, useState } from "react";
import { Footer } from "@/components/layout/Footer";
import { Navbar } from "@/components/layout/Navbar";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ArchivePage } from "@/pages/ArchivePage";
import { DigestDetailPage } from "@/pages/DigestDetailPage";
import { HomePage } from "@/pages/HomePage";
import { InsightsPage } from "@/pages/InsightsPage";
import type { SiteMeta } from "@/types/digest";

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

  useEffect(() => {
    const handlePopState = () => {
      setRoute(readLocation());
    };
    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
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
          <h1 className="font-editorial text-2xl font-bold text-foreground">404 · 页面不存在</h1>
          <p className="text-sm text-muted-foreground">
            未找到路径 <code className="font-mono">{route.pathname}</code>
          </p>
          <Button type="button" onClick={() => navigate("/")}>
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
        searchQuery={archiveQuery}
        onNavigate={navigate}
      />
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6 sm:py-10">
        {pageNode}
      </main>
      <Footer siteTitle={siteMeta.siteTitle} />
    </div>
  );
}
