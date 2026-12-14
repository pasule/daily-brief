import { BarChart3, BookOpen, Cpu, Newspaper } from "lucide-react";
import { ReadingProgress } from "@/components/reactbits";
import { CommandPalette, type FontScale } from "@/components/uisdk/CommandPalette";
import { QuickArchiveDrawer } from "@/components/uisdk/QuickArchiveDrawer";
import { ReadingConsolePopover } from "@/components/uisdk/ReadingConsolePopover";
import { cn } from "@/lib/utils";
import type { DigestSummaryRow } from "@/types/digest";

export interface NavbarProps {
  siteTitle: string;
  siteSubtitle: string;
  currentPath: string;
  isDark: boolean;
  fontScale: FontScale;
  recentDigests: DigestSummaryRow[];
  totalIssues: number;
  onNavigate: (path: string) => void;
  onToggleTheme: () => void;
  onFontScaleChange: (scale: FontScale) => void;
}

export function Navbar({
  siteTitle,
  siteSubtitle,
  currentPath,
  isDark,
  fontScale,
  recentDigests,
  totalIssues,
  onNavigate,
  onToggleTheme,
  onFontScaleChange,
}: NavbarProps) {
  const navItems = [
    { href: "/", label: "情报头版", icon: Newspaper, active: currentPath === "/" },
    {
      href: "/archive",
      label: "历史归档",
      icon: BookOpen,
      active: currentPath.startsWith("/archive") || currentPath.startsWith("/digest/"),
    },
    {
      href: "/insights",
      label: "数据洞察",
      icon: BarChart3,
      active: currentPath.startsWith("/insights"),
    },
  ];

  return (
    <>
      <ReadingProgress />
      <header className="sticky top-0 z-30 border-b border-border/90 bg-background/85 backdrop-blur-xl">
        {/* Live Telemetry Top Strip */}
        <div className="border-b border-border/60 bg-secondary/45">
          <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-1.5 text-xs text-muted-foreground sm:px-6">
            <div className="flex items-center gap-2 font-mono tracking-wider uppercase">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
              </span>
              <span className="text-foreground/90">LIVE · DAILY INTELLIGENCE STREAM</span>
            </div>
            <div className="hidden items-center gap-3 font-mono text-xs sm:flex">
              <span>CRON 08:00 CST</span>
              <span className="text-border">|</span>
              <span>{siteSubtitle}</span>
            </div>
          </div>
        </div>

        {/* Main Tech Header */}
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <a
            href="/"
            onClick={(e) => {
              e.preventDefault();
              onNavigate("/");
            }}
            className="group flex items-center gap-3 text-left"
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-primary/40 bg-primary/15 text-primary shadow-[0_0_20px_-6px_rgba(56,189,248,0.65)] transition-transform group-hover:scale-105">
              <Cpu className="h-5 w-5" />
            </span>
            <div>
              <div className="font-display text-lg font-bold tracking-tight text-foreground transition-colors group-hover:text-primary sm:text-xl">
                {siteTitle}
              </div>
              <div className="hidden font-mono text-[11px] uppercase tracking-[0.14em] text-muted-foreground sm:block">
                AI · GITHUB · MACRO TERMINAL
              </div>
            </div>
          </a>

          <div className="flex flex-1 flex-wrap items-center justify-end gap-2 sm:flex-initial sm:gap-2.5">
            <nav className="flex items-center gap-1 rounded-xl border border-border bg-secondary/55 p-1">
              {navItems.map((item) => {
                const Icon = item.icon;
                return (
                  <a
                    key={item.href}
                    href={item.href}
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigate(item.href);
                    }}
                    className={cn(
                      "inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-semibold transition-all",
                      item.active
                        ? "bg-card text-primary shadow-xs"
                        : "text-muted-foreground hover:text-foreground"
                    )}
                  >
                    <Icon className="h-4 w-4" />
                    <span>{item.label}</span>
                  </a>
                );
              })}
            </nav>

            <CommandPalette
              isDark={isDark}
              fontScale={fontScale}
              recentDigests={recentDigests}
              onNavigate={onNavigate}
              onToggleTheme={onToggleTheme}
              onFontScaleChange={onFontScaleChange}
            />

            <QuickArchiveDrawer
              recent={recentDigests}
              totalIssues={totalIssues}
              onNavigate={onNavigate}
            />

            <ReadingConsolePopover
              isDark={isDark}
              fontScale={fontScale}
              onToggleTheme={onToggleTheme}
              onFontScaleChange={onFontScaleChange}
            />
          </div>
        </div>
      </header>
    </>
  );
}
