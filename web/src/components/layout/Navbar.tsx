import { BarChart3, BookOpen, Moon, Newspaper, Search, Sun } from "lucide-react";
import { type FormEvent, useEffect, useState } from "react";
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

  useEffect(() => {
    const saved = localStorage.getItem("daily-brief-theme");
    const prefersDark =
      saved === "dark" ||
      (!saved && window.matchMedia("(prefers-color-scheme: dark)").matches);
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
    { href: "/", label: "最新一期", icon: Newspaper, active: currentPath === "/" },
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
    <header className="sticky top-0 z-30 border-b border-border/80 bg-card/85 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
        <a
          href="/"
          onClick={(e) => {
            e.preventDefault();
            onNavigate("/");
          }}
          className="flex items-center gap-2.5 text-left"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#0F172A] text-xs font-extrabold tracking-tight text-white dark:bg-indigo-500">
            DB
          </span>
          <div>
            <div className="text-sm font-extrabold tracking-tight text-foreground sm:text-base">
              {siteTitle}
            </div>
            <div className="hidden text-[11px] font-medium text-muted-foreground sm:block">
              {siteSubtitle}
            </div>
          </div>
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
                    "inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold transition-colors sm:px-3 sm:text-sm",
                    item.active
                      ? "bg-accent text-accent-foreground"
                      : "text-muted-foreground hover:bg-secondary hover:text-foreground"
                  )}
                >
                  <Icon className="h-3.5 w-3.5" />
                  <span>{item.label}</span>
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
              placeholder="搜索历史简报…"
              className="h-8 w-44 rounded-full pl-8 text-xs lg:w-52"
            />
          </form>

          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={toggleTheme}
            aria-label="切换浅色/深色主题"
            className="h-8 w-8 rounded-lg"
          >
            {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </Button>
        </div>
      </div>
    </header>
  );
}
