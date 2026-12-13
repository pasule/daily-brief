export function Footer({ siteTitle }: { siteTitle: string }) {
  return (
    <footer className="mt-16 border-t border-border bg-card/50">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-2 px-4 py-6 text-center text-xs text-muted-foreground sm:flex-row sm:px-6 sm:text-left">
        <div>
          <span className="font-semibold text-foreground">{siteTitle}</span> · 科技媒体
          Newsletter + 数据看板
        </div>
        <div>
          Powered by Cloudflare Workers · Workflows · D1 · React Email · shadcn/ui · Recharts
        </div>
      </div>
    </footer>
  );
}
