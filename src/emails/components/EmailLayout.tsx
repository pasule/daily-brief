import { Body, Container, Head, Html, Preview } from "@react-email/components";
import type { ReactNode } from "react";
import { EMAIL_THEME } from "../styles";

export interface EmailLayoutProps {
  title: string;
  previewText: string;
  children: ReactNode;
}

export function EmailLayout({ title, previewText, children }: EmailLayoutProps) {
  return (
    <Html lang="zh-CN">
      <Head>
        <title>{title}</title>
      </Head>
      <Preview>{previewText}</Preview>
      <Body
        style={{
          margin: 0,
          padding: "24px 12px",
          backgroundColor: EMAIL_THEME.bg,
          fontFamily: EMAIL_THEME.fontFamily,
          color: EMAIL_THEME.ink,
          WebkitFontSmoothing: "antialiased",
        }}
      >
        <Container
          style={{
            maxWidth: "680px",
            width: "100%",
            margin: "0 auto",
            backgroundColor: EMAIL_THEME.surface,
            borderRadius: "12px",
            overflow: "hidden",
            border: `1px solid ${EMAIL_THEME.border}`,
          }}
        >
          {children}
        </Container>
      </Body>
    </Html>
  );
}
