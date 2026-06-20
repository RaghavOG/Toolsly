"use client";

import dynamic from "next/dynamic";
import type { ToolDefinition } from "@/features/tools/types";
import { availableTools } from "@/features/tools/registry";

export const WORKSPACE_TOOL_SLUGS = new Set(availableTools.map((tool) => tool.slug));

const WorkspaceSkeleton = () => (
  <div className="flex min-h-[480px] animate-pulse flex-col gap-4 p-6">
    <div className="h-10 w-64 rounded bg-muted" />
    <div className="h-12 rounded-xl bg-muted" />
    <div className="grid flex-1 gap-4 lg:grid-cols-2">
      <div className="rounded-lg bg-muted" />
      <div className="rounded-lg bg-muted" />
    </div>
  </div>
);

const JsonFormatterWorkspace = dynamic(
  () =>
    import("@/features/tools/components/json-formatter-workspace").then((mod) => ({
      default: mod.JsonFormatterWorkspace,
    })),
  { loading: WorkspaceSkeleton, ssr: false },
);

const HashGeneratorWorkspace = dynamic(
  () =>
    import("@/features/tools/components/hash-generator-workspace").then((mod) => ({
      default: mod.HashGeneratorWorkspace,
    })),
  { loading: WorkspaceSkeleton, ssr: false },
);

const ImageCompressorWorkspace = dynamic(
  () =>
    import("@/features/tools/components/image-compressor-workspace").then((mod) => ({
      default: mod.ImageCompressorWorkspace,
    })),
  { loading: WorkspaceSkeleton, ssr: false },
);

const HmacGeneratorWorkspace = dynamic(
  () =>
    import("@/features/tools/components/hmac-generator-workspace").then((mod) => ({
      default: mod.HmacGeneratorWorkspace,
    })),
  { loading: WorkspaceSkeleton, ssr: false },
);

const QrCodeGeneratorWorkspace = dynamic(
  () =>
    import("@/features/tools/components/qr-code-generator-workspace").then((mod) => ({
      default: mod.QrCodeGeneratorWorkspace,
    })),
  { loading: WorkspaceSkeleton, ssr: false },
);

const MarkdownPreviewWorkspace = dynamic(
  () =>
    import("@/features/tools/components/markdown-preview-workspace").then((mod) => ({
      default: mod.MarkdownPreviewWorkspace,
    })),
  { loading: WorkspaceSkeleton, ssr: false },
);

const AesCryptoWorkspace = dynamic(
  () =>
    import("@/features/tools/components/aes-crypto-workspace").then((mod) => ({
      default: mod.AesCryptoWorkspace,
    })),
  { loading: WorkspaceSkeleton, ssr: false },
);

const JwtGeneratorWorkspace = dynamic(
  () =>
    import("@/features/tools/components/jwt-generator-workspace").then((mod) => ({
      default: mod.JwtGeneratorWorkspace,
    })),
  { loading: WorkspaceSkeleton, ssr: false },
);

const BcryptGeneratorWorkspace = dynamic(
  () =>
    import("@/features/tools/components/bcrypt-generator-workspace").then((mod) => ({
      default: mod.BcryptGeneratorWorkspace,
    })),
  { loading: WorkspaceSkeleton, ssr: false },
);

const SecureNotesWorkspace = dynamic(
  () =>
    import("@/features/tools/components/secure-notes-workspace").then((mod) => ({
      default: mod.SecureNotesWorkspace,
    })),
  { loading: WorkspaceSkeleton, ssr: false },
);

const RestRequestBuilderWorkspace = dynamic(
  () =>
    import("@/features/tools/components/rest-request-builder-workspace").then((mod) => ({
      default: mod.RestRequestBuilderWorkspace,
    })),
  { loading: WorkspaceSkeleton, ssr: false },
);

const TimerWorkspace = dynamic(
  () =>
    import("@/features/tools/components/timer-workspace").then((mod) => ({
      default: mod.TimerWorkspace,
    })),
  { loading: WorkspaceSkeleton, ssr: false },
);

const ChecklistWorkspace = dynamic(
  () =>
    import("@/features/tools/components/checklist-workspace").then((mod) => ({
      default: mod.ChecklistWorkspace,
    })),
  { loading: WorkspaceSkeleton, ssr: false },
);

const JwtDecoderWorkspace = dynamic(
  () =>
    import("@/features/tools/components/jwt-decoder-workspace").then((mod) => ({
      default: mod.JwtDecoderWorkspace,
    })),
  { loading: WorkspaceSkeleton, ssr: false },
);

const UrlEncodeWorkspace = dynamic(
  () =>
    import("@/features/tools/components/url-encode-workspace").then((mod) => ({
      default: mod.UrlEncodeWorkspace,
    })),
  { loading: WorkspaceSkeleton, ssr: false },
);

const PasswordGeneratorWorkspace = dynamic(
  () =>
    import("@/features/tools/components/password-generator-workspace").then((mod) => ({
      default: mod.PasswordGeneratorWorkspace,
    })),
  { loading: WorkspaceSkeleton, ssr: false },
);

const Base64Workspace = dynamic(
  () =>
    import("@/features/tools/components/base64-workspace").then((mod) => ({
      default: mod.Base64Workspace,
    })),
  { loading: WorkspaceSkeleton, ssr: false },
);

const RegexTesterWorkspace = dynamic(
  () =>
    import("@/features/tools/components/regex-tester-workspace").then((mod) => ({
      default: mod.RegexTesterWorkspace,
    })),
  { loading: WorkspaceSkeleton, ssr: false },
);

const TextStatsWorkspace = dynamic(
  () =>
    import("@/features/tools/components/text-stats-workspace").then((mod) => ({
      default: mod.TextStatsWorkspace,
    })),
  { loading: WorkspaceSkeleton, ssr: false },
);

const TimestampConverterWorkspace = dynamic(
  () =>
    import("@/features/tools/components/timestamp-converter-workspace").then((mod) => ({
      default: mod.TimestampConverterWorkspace,
    })),
  { loading: WorkspaceSkeleton, ssr: false },
);

const UuidGeneratorWorkspace = dynamic(
  () =>
    import("@/features/tools/components/uuid-generator-workspace").then((mod) => ({
      default: mod.UuidGeneratorWorkspace,
    })),
  { loading: WorkspaceSkeleton, ssr: false },
);

const ColorConverterWorkspace = dynamic(
  () =>
    import("@/features/tools/components/color-converter-workspace").then((mod) => ({
      default: mod.ColorConverterWorkspace,
    })),
  { loading: WorkspaceSkeleton, ssr: false },
);

const HttpStatusLookupWorkspace = dynamic(
  () =>
    import("@/features/tools/components/http-status-lookup-workspace").then((mod) => ({
      default: mod.HttpStatusLookupWorkspace,
    })),
  { loading: WorkspaceSkeleton, ssr: false },
);

const CronParserWorkspace = dynamic(
  () =>
    import("@/features/tools/components/cron-parser-workspace").then((mod) => ({
      default: mod.CronParserWorkspace,
    })),
  { loading: WorkspaceSkeleton, ssr: false },
);

const MimeTypeLookupWorkspace = dynamic(
  () =>
    import("@/features/tools/components/mime-type-lookup-workspace").then((mod) => ({
      default: mod.MimeTypeLookupWorkspace,
    })),
  { loading: WorkspaceSkeleton, ssr: false },
);

const UserAgentParserWorkspace = dynamic(
  () =>
    import("@/features/tools/components/user-agent-parser-workspace").then((mod) => ({
      default: mod.UserAgentParserWorkspace,
    })),
  { loading: WorkspaceSkeleton, ssr: false },
);

const JsonValidatorWorkspace = dynamic(
  () =>
    import("@/features/tools/components/json-validator-workspace").then((mod) => ({
      default: mod.JsonValidatorWorkspace,
    })),
  { loading: WorkspaceSkeleton, ssr: false },
);

const HtmlEncodeWorkspace = dynamic(
  () =>
    import("@/features/tools/components/html-encode-workspace").then((mod) => ({
      default: mod.HtmlEncodeWorkspace,
    })),
  { loading: WorkspaceSkeleton, ssr: false },
);

const SlugGeneratorWorkspace = dynamic(
  () =>
    import("@/features/tools/components/slug-generator-workspace").then((mod) => ({
      default: mod.SlugGeneratorWorkspace,
    })),
  { loading: WorkspaceSkeleton, ssr: false },
);

const PasswordStrengthWorkspace = dynamic(
  () =>
    import("@/features/tools/components/password-strength-workspace").then((mod) => ({
      default: mod.PasswordStrengthWorkspace,
    })),
  { loading: WorkspaceSkeleton, ssr: false },
);

const UlidGeneratorWorkspace = dynamic(
  () =>
    import("@/features/tools/components/ulid-generator-workspace").then((mod) => ({
      default: mod.UlidGeneratorWorkspace,
    })),
  { loading: WorkspaceSkeleton, ssr: false },
);

const UnicodeEncodeWorkspace = dynamic(
  () =>
    import("@/features/tools/components/unicode-encode-workspace").then((mod) => ({
      default: mod.UnicodeEncodeWorkspace,
    })),
  { loading: WorkspaceSkeleton, ssr: false },
);

const ConfiguredToolWorkspace = dynamic(
  () =>
    import("@/features/tools/components/configured-tool-workspace").then((mod) => ({
      default: mod.ConfiguredToolWorkspace,
    })),
  { loading: WorkspaceSkeleton, ssr: false },
);

export function ToolWorkspaceLazy({ tool }: { tool: ToolDefinition }) {
  if (tool.slug === "json-formatter") {
    return <JsonFormatterWorkspace tool={tool} />;
  }
  if (tool.slug === "hash-generator") {
    return <HashGeneratorWorkspace tool={tool} />;
  }
  if (tool.slug === "image-compressor" || tool.slug === "image-resizer" || tool.slug === "image-format-converter") {
    return <ImageCompressorWorkspace tool={tool} />;
  }
  if (tool.slug === "hmac-generator") {
    return <HmacGeneratorWorkspace tool={tool} />;
  }
  if (tool.slug === "qr-code-generator") {
    return <QrCodeGeneratorWorkspace tool={tool} />;
  }
  if (tool.slug === "markdown-preview") {
    return <MarkdownPreviewWorkspace tool={tool} />;
  }
  if (tool.slug === "aes-encrypt") {
    return <AesCryptoWorkspace tool={tool} />;
  }
  if (tool.slug === "jwt-generator") {
    return <JwtGeneratorWorkspace tool={tool} />;
  }
  if (tool.slug === "bcrypt-generator") {
    return <BcryptGeneratorWorkspace tool={tool} />;
  }
  if (tool.slug === "rest-request-builder") {
    return <RestRequestBuilderWorkspace tool={tool} />;
  }
  if (tool.slug === "webhook-tester") {
    return <RestRequestBuilderWorkspace tool={tool} mode="webhook" />;
  }
  if (tool.slug === "secure-notes") {
    return <SecureNotesWorkspace tool={tool} />;
  }
  if (tool.slug === "countdown-timer") {
    return <TimerWorkspace tool={tool} defaultSeconds={300} />;
  }
  if (tool.slug === "pomodoro-timer") {
    return <TimerWorkspace tool={tool} defaultSeconds={1500} pomodoro />;
  }
  if (tool.slug === "jwt-decoder") {
    return <JwtDecoderWorkspace tool={tool} />;
  }
  if (tool.slug === "url-encode") {
    return <UrlEncodeWorkspace tool={tool} />;
  }
  if (tool.slug === "password-generator") {
    return <PasswordGeneratorWorkspace tool={tool} />;
  }
  if (tool.slug === "base64") {
    return <Base64Workspace tool={tool} />;
  }
  if (tool.slug === "regex-tester") {
    return <RegexTesterWorkspace tool={tool} />;
  }
  if (tool.slug === "word-counter") {
    return <TextStatsWorkspace tool={tool} mode="words" />;
  }
  if (tool.slug === "character-counter") {
    return <TextStatsWorkspace tool={tool} mode="characters" />;
  }
  if (tool.slug === "timestamp-converter") {
    return <TimestampConverterWorkspace tool={tool} />;
  }
  if (tool.slug === "uuid-generator") {
    return <UuidGeneratorWorkspace tool={tool} />;
  }
  if (tool.slug === "color-converter") {
    return <ColorConverterWorkspace tool={tool} />;
  }
  if (tool.slug === "http-status-lookup") {
    return <HttpStatusLookupWorkspace tool={tool} />;
  }
  if (tool.slug === "cron-parser") {
    return <CronParserWorkspace tool={tool} />;
  }
  if (tool.slug === "mime-type-lookup") {
    return <MimeTypeLookupWorkspace tool={tool} />;
  }
  if (tool.slug === "user-agent-parser") {
    return <UserAgentParserWorkspace tool={tool} />;
  }
  if (tool.slug === "json-validator") {
    return <JsonValidatorWorkspace tool={tool} />;
  }
  if (tool.slug === "html-encode") {
    return <HtmlEncodeWorkspace tool={tool} />;
  }
  if (tool.slug === "slug-generator") {
    return <SlugGeneratorWorkspace tool={tool} />;
  }
  if (tool.slug === "password-strength-checker") {
    return <PasswordStrengthWorkspace tool={tool} />;
  }
  if (tool.slug === "ulid-generator") {
    return <UlidGeneratorWorkspace tool={tool} />;
  }
  if (tool.slug === "unicode-encode") {
    return <UnicodeEncodeWorkspace tool={tool} />;
  }
  if (tool.slug === "checklist-tool") {
    return <ChecklistWorkspace tool={tool} />;
  }
  if (WORKSPACE_TOOL_SLUGS.has(tool.slug)) {
    return <ConfiguredToolWorkspace tool={tool} />;
  }
  return <ConfiguredToolWorkspace tool={tool} />;
}
