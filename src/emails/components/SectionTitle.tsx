import { Column, Heading, Row, Text } from "@react-email/components";
import { EMAIL_THEME } from "../styles";

export interface SectionTitleProps {
  kicker: string;
  title: string;
  subtitle?: string;
  accentColor: string;
}

export function SectionTitle({
  kicker,
  title,
  subtitle,
  accentColor,
}: SectionTitleProps) {
  return (
    <div
      style={{
        marginBottom: "14px",
        paddingBottom: "10px",
        borderBottom: `2px solid ${accentColor}`,
      }}
    >
      <Row>
        <Column align="left">
          <Text
            style={{
              margin: "0 0 3px 0",
              fontSize: "11px",
              fontWeight: 700,
              letterSpacing: "0.1em",
              textTransform: "uppercase",
              color: accentColor,
            }}
          >
            {kicker}
          </Text>
          <Heading
            as="h2"
            style={{
              margin: 0,
              fontSize: "20px",
              fontWeight: 800,
              lineHeight: "1.3",
              color: EMAIL_THEME.ink,
            }}
          >
            {title}
          </Heading>
        </Column>
        {subtitle && (
          <Column align="right" style={{ verticalAlign: "bottom" }}>
            <Text
              style={{
                margin: 0,
                fontSize: "12px",
                fontWeight: 600,
                color: EMAIL_THEME.inkMuted,
              }}
            >
              {subtitle}
            </Text>
          </Column>
        )}
      </Row>
    </div>
  );
}
