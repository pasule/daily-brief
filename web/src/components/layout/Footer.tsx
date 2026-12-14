export interface FooterProps {
  siteTitle: string;
}

export function Footer({ siteTitle }: FooterProps) {
  return (
    <footer className="mt-20 border-t border-border bg-secondary/30">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-3 px-4 py-8 text-xs text-muted-foreground sm:flex-row sm:px-6 sm:text-sm">
        <div className="flex items-center gap-2.5">
          <span className="font-editorial font-bold text-foreground">
            {siteTitle}
          </span>
          <span className="text-border">·</span>
          <span>每日 08:00 CST 自动采集、核验与刊发</span>
        </div>
        <div className="font-mono text-[11px] tracking-wide">
          Cloudflare Workers · Workflows · D1 · UI SDK · React Bits
        </div>
      </div>
    </footer>
  );
}
