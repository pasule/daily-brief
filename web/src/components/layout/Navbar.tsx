import { BarChart3, BookOpen, Moon, Newspaper, Search, Sun } from "lucide-react";
import { type FormEvent, useEffect, useState } from "react";
import { ReadingProgress } from "@/components/reactbits";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

export interface NavbarProps {
  siteTitle: string;
  siteSubtitle: string;
  currentPath: string;
  searchQuery?: string;
  onNavigate: (path: string) => void;
}

export function Navbar({
  siteTitle,
  siteSubtitle,
  currentPath,
  searchQuery = "",
  onNavigate,
}: NavbarProps) {
  const [query, setQuery] = useState(searchQuery);
  const [isDark, setIsDark] = useState(false);

  useEffect(() => {
    setQuery(searchQuery);
  }, [searchQuery]);

  // Paper light edition by default; respect explicit user dark mode preference
  useEffect(() => {
    const saved = localStorage.getItem("daily-brief-theme");
    const prefersDark = saved === "dark";
    setIsDark(prefersDark);
    document.documentElement.classList.toggle("dark", prefersDark);
  }, []);

  const toggleTheme = () => {
    const next = !isDark;
    setIsDark(next);
    document.documentElement.classList.toggle("dark", next);
    localStorage.setItem("daily-brief-theme", next ? "dark" : "light");
  };

  const handleSearch = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = query.trim();
    onNavigate(trimmed ? `/archive?q=${encodeURIComponent(trimmed)}` : "/archive");
  };

  const navItems = [
    { href: "/", label: "今日头版", icon: Newspaper, active: currentPath === "/" },
    {
      href: "/archive",
      label: "往期归档",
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

          <div className="flex flex-1 flex-wrap items-center justify-end gap-2 sm:flex-initial sm:gap-4">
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

            <form onSubmit={handleSearch} className="relative hidden md:block">
              <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
              <Input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="检索往期关键词…"
                className="h-8 w-44 rounded-full border-border/90 bg-card pl-8 text-xs shadow-none focus-visible:ring-1 lg:w-52"
              />
            </form>

            <Button
              type="button"
              variant="outline"
              size="icon"
              onClick={toggleTheme}
              aria-label="切换纸感浅色/深色阅读主题"
              className="h-8 w-8 rounded-full border-border/90 bg-card hover:bg-secondary"
            >
              {isDark ? <Sun className="h-3.5 w-3.5" /> : <Moon className="h-3.5 w-3.5" />}
            </Button>
          </div>
        </div>
      </header>
    </>
  );
}
