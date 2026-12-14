import { BarChart3, BookOpen, GraduationCap, Newspaper } from "lucide-react";
import { ReadingProgress } from "@/components/reactbits";
import { CommandPalette } from "@/components/uisdk/CommandPalette";
import { QuickArchiveDrawer } from "@/components/uisdk/QuickArchiveDrawer";
import { ReadingConsolePopover } from "@/components/uisdk/ReadingConsolePopover";
import type { FontFamily, FontScale } from "@/lib/typography";
import { cn } from "@/lib/utils";
import type { DigestSummaryRow } from "@/types/digest";

export interface NavbarProps {
  siteTitle: string;
  siteSubtitle: string;
  currentPath: string;
  isDark: boolean;
  fontScale: FontScale;
  fontFamily: FontFamily;
  recentDigests: DigestSummaryRow[];
  totalIssues: number;
  onNavigate: (path: string) => void;
  onToggleTheme: () => void;
  onFontScaleChange: (scale: FontScale) => void;
  onFontFamilyChange: (family: FontFamily) => void;
}

export function Navbar({
  siteTitle,
  siteSubtitle,
  currentPath,
  isDark,
  fontScale,
  fontFamily,
  recentDigests,
  totalIssues,
  onNavigate,
  onToggleTheme,
  onFontScaleChange,
  onFontFamilyChange,
}: NavbarProps) {
  const navItems = [
    { href: "/", label: "今日头版", icon: Newspaper, active: currentPath === "/" },
    {
      href: "/study",
      label: "刷题八股",
      icon: GraduationCap,
      active: currentPath.startsWith("/study"),
    },
    {
      href: "/archive",
      label: "往期归档",
      icon: BookOpen,
      active:
        currentPath.startsWith("/archive") || currentPath.startsWith("/digest/"),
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
      <header className="sticky top-0 z-30 border-b border-border bg-background/92 backdrop-blur-md">
        {/* Top Editorial Edition Strip */}
        <div className="border-b border-border/70 bg-secondary/45">
          <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-1.5 text-[11px] text-muted-foreground sm:px-6">
            <div className="flex items-center gap-2 font-mono tracking-wider uppercase">
              <span className="inline-block h-1.5 w-1.5 rounded-full bg-primary" />
              <span>DAILY BRIEF · INDEPENDENT TECH &amp; MACRO DISPATCH</span>
            </div>
            <div className="hidden items-center gap-3 sm:flex">
              <span>每日 08:00 CST 自动刊发</span>
              <span className="text-border">|</span>
              <span>{siteSubtitle}</span>
            </div>
          </div>
        </div>

        {/* Main Masthead Navigation */}
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <a
            href="/"
            onClick={(e) => {
              e.preventDefault();
              onNavigate("/");
            }}
            className="group flex items-baseline gap-2.5 text-left"
          >
            <span className="font-editorial text-xl font-bold tracking-tight text-foreground transition-colors group-hover:text-primary sm:text-2xl">
              {siteTitle}
            </span>
            <span className="hidden font-mono text-[10px] font-medium uppercase tracking-[0.18em] text-muted-foreground sm:inline">
              THE EDITION
            </span>
          </a>

          <div className="flex flex-1 flex-wrap items-center justify-end gap-2 sm:flex-initial sm:gap-3">
            <nav className="flex items-center gap-1">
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
                      "relative inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-semibold transition-colors sm:px-3 sm:text-sm",
                      item.active
                        ? "text-foreground"
                        : "text-muted-foreground hover:text-foreground"
                    )}
                  >
                    <Icon className="h-3.5 w-3.5 opacity-80" />
                    <span>{item.label}</span>
                    {item.active && (
                      <span
                        aria-hidden="true"
                        className="absolute inset-x-2.5 -bottom-[13px] h-[2px] bg-primary"
                      />
                    )}
                  </a>
                );
              })}
            </nav>

            <div className="flex items-center gap-2">
              <CommandPalette
                isDark={isDark}
                fontScale={fontScale}
                fontFamily={fontFamily}
                recentDigests={recentDigests}
                onNavigate={onNavigate}
                onToggleTheme={onToggleTheme}
                onFontScaleChange={onFontScaleChange}
                onFontFamilyChange={onFontFamilyChange}
              />

              <QuickArchiveDrawer
                recent={recentDigests}
                totalIssues={totalIssues}
                onNavigate={onNavigate}
              />

              <ReadingConsolePopover
                isDark={isDark}
                fontScale={fontScale}
                fontFamily={fontFamily}
                onToggleTheme={onToggleTheme}
                onFontScaleChange={onFontScaleChange}
                onFontFamilyChange={onFontFamilyChange}
              />
            </div>
          </div>
        </div>
      </header>
    </>
  );
}
