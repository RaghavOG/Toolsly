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

const KanbanWorkspace = dynamic(
  () =>
    import("@/features/tools/components/kanban-workspace").then((mod) => ({
      default: mod.KanbanWorkspace,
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

const CaseConverterWorkspace = dynamic(
  () =>
    import("@/features/tools/components/case-converter-workspace").then((mod) => ({
      default: mod.CaseConverterWorkspace,
    })),
  { loading: WorkspaceSkeleton, ssr: false },
);

const JsonCompareWorkspace = dynamic(
  () =>
    import("@/features/tools/components/json-compare-workspace").then((mod) => ({
      default: mod.JsonCompareWorkspace,
    })),
  { loading: WorkspaceSkeleton, ssr: false },
);

const TokenGeneratorWorkspace = dynamic(
  () =>
    import("@/features/tools/components/token-generator-workspace").then((mod) => ({
      default: mod.TokenGeneratorWorkspace,
    })),
  { loading: WorkspaceSkeleton, ssr: false },
);

const QueryParamBuilderWorkspace = dynamic(
  () =>
    import("@/features/tools/components/query-param-builder-workspace").then((mod) => ({
      default: mod.QueryParamBuilderWorkspace,
    })),
  { loading: WorkspaceSkeleton, ssr: false },
);

const ContentTypeParserWorkspace = dynamic(
  () =>
    import("@/features/tools/components/content-type-parser-workspace").then((mod) => ({
      default: mod.ContentTypeParserWorkspace,
    })),
  { loading: WorkspaceSkeleton, ssr: false },
);

const HttpHeaderParserWorkspace = dynamic(
  () =>
    import("@/features/tools/components/http-header-parser-workspace").then((mod) => ({
      default: mod.HttpHeaderParserWorkspace,
    })),
  { loading: WorkspaceSkeleton, ssr: false },
);

const FakeDataGeneratorWorkspace = dynamic(
  () =>
    import("@/features/tools/components/fake-data-generator-workspace").then((mod) => ({
      default: mod.FakeDataGeneratorWorkspace,
    })),
  { loading: WorkspaceSkeleton, ssr: false },
);

const TimezoneConverterWorkspace = dynamic(
  () =>
    import("@/features/tools/components/timezone-converter-workspace").then((mod) => ({
      default: mod.TimezoneConverterWorkspace,
    })),
  { loading: WorkspaceSkeleton, ssr: false },
);

const CalculatorWorkspace = dynamic(
  () =>
    import("@/features/tools/components/calculator-workspace").then((mod) => ({
      default: mod.CalculatorWorkspace,
    })),
  { loading: WorkspaceSkeleton, ssr: false },
);

const DateCalculatorWorkspace = dynamic(
  () =>
    import("@/features/tools/components/date-calculator-workspace").then((mod) => ({
      default: mod.DateCalculatorWorkspace,
    })),
  { loading: WorkspaceSkeleton, ssr: false },
);

const FindReplaceWorkspace = dynamic(
  () =>
    import("@/features/tools/components/find-replace-workspace").then((mod) => ({
      default: mod.FindReplaceWorkspace,
    })),
  { loading: WorkspaceSkeleton, ssr: false },
);

const LineSorterWorkspace = dynamic(
  () =>
    import("@/features/tools/components/line-sorter-workspace").then((mod) => ({
      default: mod.LineSorterWorkspace,
    })),
  { loading: WorkspaceSkeleton, ssr: false },
);

const CsvJsonConverterWorkspace = dynamic(
  () =>
    import("@/features/tools/components/csv-json-converter-workspace").then((mod) => ({
      default: mod.CsvJsonConverterWorkspace,
    })),
  { loading: WorkspaceSkeleton, ssr: false },
);

const JsonpathTesterWorkspace = dynamic(
  () =>
    import("@/features/tools/components/jsonpath-tester-workspace").then((mod) => ({
      default: mod.JsonpathTesterWorkspace,
    })),
  { loading: WorkspaceSkeleton, ssr: false },
);

const NumberBaseConverterWorkspace = dynamic(
  () =>
    import("@/features/tools/components/number-base-converter-workspace").then((mod) => ({
      default: mod.NumberBaseConverterWorkspace,
    })),
  { loading: WorkspaceSkeleton, ssr: false },
);

const UtmBuilderWorkspace = dynamic(
  () =>
    import("@/features/tools/components/utm-builder-workspace").then((mod) => ({
      default: mod.UtmBuilderWorkspace,
    })),
  { loading: WorkspaceSkeleton, ssr: false },
);

const CsvViewerWorkspace = dynamic(
  () =>
    import("@/features/tools/components/csv-viewer-workspace").then((mod) => ({
      default: mod.CsvViewerWorkspace,
    })),
  { loading: WorkspaceSkeleton, ssr: false },
);

const LoremIpsumGeneratorWorkspace = dynamic(
  () =>
    import("@/features/tools/components/lorem-ipsum-generator-workspace").then((mod) => ({
      default: mod.LoremIpsumGeneratorWorkspace,
    })),
  { loading: WorkspaceSkeleton, ssr: false },
);

const RandomNumberGeneratorWorkspace = dynamic(
  () =>
    import("@/features/tools/components/random-number-generator-workspace").then((mod) => ({
      default: mod.RandomNumberGeneratorWorkspace,
    })),
  { loading: WorkspaceSkeleton, ssr: false },
);

const RandomStringGeneratorWorkspace = dynamic(
  () =>
    import("@/features/tools/components/random-string-generator-workspace").then((mod) => ({
      default: mod.RandomStringGeneratorWorkspace,
    })),
  { loading: WorkspaceSkeleton, ssr: false },
);

const UnitConverterWorkspace = dynamic(
  () =>
    import("@/features/tools/components/unit-converter-workspace").then((mod) => ({
      default: mod.UnitConverterWorkspace,
    })),
  { loading: WorkspaceSkeleton, ssr: false },
);

const TextCleanerWorkspace = dynamic(
  () =>
    import("@/features/tools/components/text-cleaner-workspace").then((mod) => ({
      default: mod.TextCleanerWorkspace,
    })),
  { loading: WorkspaceSkeleton, ssr: false },
);

const JsonMinifierWorkspace = dynamic(
  () =>
    import("@/features/tools/components/json-minifier-workspace").then((mod) => ({
      default: mod.JsonMinifierWorkspace,
    })),
  { loading: WorkspaceSkeleton, ssr: false },
);

const JsonToTypescriptWorkspace = dynamic(
  () =>
    import("@/features/tools/components/json-to-typescript-workspace").then((mod) => ({
      default: mod.JsonToTypescriptWorkspace,
    })),
  { loading: WorkspaceSkeleton, ssr: false },
);

const TextDiffWorkspace = dynamic(
  () =>
    import("@/features/tools/components/text-diff-workspace").then((mod) => ({
      default: mod.TextDiffWorkspace,
    })),
  { loading: WorkspaceSkeleton, ssr: false },
);

const HtmlFormatterWorkspace = dynamic(
  () =>
    import("@/features/tools/components/html-formatter-workspace").then((mod) => ({
      default: mod.HtmlFormatterWorkspace,
    })),
  { loading: WorkspaceSkeleton, ssr: false },
);

const SqlFormatterWorkspace = dynamic(
  () =>
    import("@/features/tools/components/sql-formatter-workspace").then((mod) => ({
      default: mod.SqlFormatterWorkspace,
    })),
  { loading: WorkspaceSkeleton, ssr: false },
);

const XmlFormatterWorkspace = dynamic(
  () =>
    import("@/features/tools/components/xml-formatter-workspace").then((mod) => ({
      default: mod.XmlFormatterWorkspace,
    })),
  { loading: WorkspaceSkeleton, ssr: false },
);

const CurlToFetchWorkspace = dynamic(
  () =>
    import("@/features/tools/components/curl-to-fetch-workspace").then((mod) => ({
      default: mod.CurlToFetchWorkspace,
    })),
  { loading: WorkspaceSkeleton, ssr: false },
);

const FetchToCurlWorkspace = dynamic(
  () =>
    import("@/features/tools/components/fetch-to-curl-workspace").then((mod) => ({
      default: mod.FetchToCurlWorkspace,
    })),
  { loading: WorkspaceSkeleton, ssr: false },
);

const JsonSchemaValidatorWorkspace = dynamic(
  () =>
    import("@/features/tools/components/json-schema-validator-workspace").then((mod) => ({
      default: mod.JsonSchemaValidatorWorkspace,
    })),
  { loading: WorkspaceSkeleton, ssr: false },
);

const JsonToJsonSchemaWorkspace = dynamic(
  () =>
    import("@/features/tools/components/json-to-json-schema-workspace").then((mod) => ({
      default: mod.JsonToJsonSchemaWorkspace,
    })),
  { loading: WorkspaceSkeleton, ssr: false },
);

const YamlFormatterWorkspace = dynamic(
  () =>
    import("@/features/tools/components/yaml-formatter-workspace").then((mod) => ({
      default: mod.YamlFormatterWorkspace,
    })),
  { loading: WorkspaceSkeleton, ssr: false },
);

const CssFormatterWorkspace = dynamic(
  () =>
    import("@/features/tools/components/css-formatter-workspace").then((mod) => ({
      default: mod.CssFormatterWorkspace,
    })),
  { loading: WorkspaceSkeleton, ssr: false },
);

const JavascriptFormatterWorkspace = dynamic(
  () =>
    import("@/features/tools/components/javascript-formatter-workspace").then((mod) => ({
      default: mod.JavascriptFormatterWorkspace,
    })),
  { loading: WorkspaceSkeleton, ssr: false },
);

const StringEscaperWorkspace = dynamic(
  () =>
    import("@/features/tools/components/string-escaper-workspace").then((mod) => ({
      default: mod.StringEscaperWorkspace,
    })),
  { loading: WorkspaceSkeleton, ssr: false },
);

const TypescriptToJsonSchemaWorkspace = dynamic(
  () =>
    import("@/features/tools/components/typescript-to-json-schema-workspace").then((mod) => ({
      default: mod.TypescriptToJsonSchemaWorkspace,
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
  // if (tool.slug === "webhook-tester") {
  //   return <RestRequestBuilderWorkspace tool={tool} mode="webhook" />;
  // }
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
  if (tool.slug === "case-converter") {
    return <CaseConverterWorkspace tool={tool} />;
  }
  if (tool.slug === "json-compare" || tool.slug === "json-diff-viewer") {
    return <JsonCompareWorkspace tool={tool} />;
  }
  if (tool.slug === "token-generator") {
    return <TokenGeneratorWorkspace tool={tool} />;
  }
  if (tool.slug === "query-param-builder") {
    return <QueryParamBuilderWorkspace tool={tool} />;
  }
  if (tool.slug === "content-type-parser") {
    return <ContentTypeParserWorkspace tool={tool} />;
  }
  if (tool.slug === "http-header-parser") {
    return <HttpHeaderParserWorkspace tool={tool} />;
  }
  if (tool.slug === "fake-data-generator") {
    return <FakeDataGeneratorWorkspace tool={tool} />;
  }
  if (tool.slug === "timezone-converter") {
    return <TimezoneConverterWorkspace tool={tool} />;
  }
  if (tool.slug === "calculator") {
    return <CalculatorWorkspace tool={tool} />;
  }
  if (tool.slug === "date-calculator") {
    return <DateCalculatorWorkspace tool={tool} />;
  }
  if (tool.slug === "find-replace") {
    return <FindReplaceWorkspace tool={tool} />;
  }
  if (tool.slug === "line-sorter") {
    return <LineSorterWorkspace tool={tool} />;
  }
  if (tool.slug === "csv-json-converter") {
    return <CsvJsonConverterWorkspace tool={tool} />;
  }
  if (tool.slug === "jsonpath-tester") {
    return <JsonpathTesterWorkspace tool={tool} />;
  }
  if (tool.slug === "number-base-converter") {
    return <NumberBaseConverterWorkspace tool={tool} />;
  }
  if (tool.slug === "utm-builder") {
    return <UtmBuilderWorkspace tool={tool} />;
  }
  if (tool.slug === "csv-viewer") {
    return <CsvViewerWorkspace tool={tool} />;
  }
  if (tool.slug === "lorem-ipsum-generator") {
    return <LoremIpsumGeneratorWorkspace tool={tool} />;
  }
  if (tool.slug === "random-number-generator") {
    return <RandomNumberGeneratorWorkspace tool={tool} />;
  }
  if (tool.slug === "random-string-generator") {
    return <RandomStringGeneratorWorkspace tool={tool} />;
  }
  if (tool.slug === "unit-converter") {
    return <UnitConverterWorkspace tool={tool} />;
  }
  if (tool.slug === "text-cleaner") {
    return <TextCleanerWorkspace tool={tool} />;
  }
  if (tool.slug === "json-minifier") {
    return <JsonMinifierWorkspace tool={tool} />;
  }
  if (tool.slug === "json-to-typescript") {
    return <JsonToTypescriptWorkspace tool={tool} />;
  }
  if (tool.slug === "text-diff") {
    return <TextDiffWorkspace tool={tool} />;
  }
  if (tool.slug === "html-formatter") {
    return <HtmlFormatterWorkspace tool={tool} />;
  }
  if (tool.slug === "sql-formatter") {
    return <SqlFormatterWorkspace tool={tool} />;
  }
  if (tool.slug === "xml-formatter") {
    return <XmlFormatterWorkspace tool={tool} />;
  }
  if (tool.slug === "curl-to-fetch") {
    return <CurlToFetchWorkspace tool={tool} />;
  }
  if (tool.slug === "fetch-to-curl") {
    return <FetchToCurlWorkspace tool={tool} />;
  }
  if (tool.slug === "json-schema-validator") {
    return <JsonSchemaValidatorWorkspace tool={tool} />;
  }
  if (tool.slug === "json-to-json-schema") {
    return <JsonToJsonSchemaWorkspace tool={tool} />;
  }
  if (tool.slug === "yaml-formatter") {
    return <YamlFormatterWorkspace tool={tool} />;
  }
  if (tool.slug === "css-formatter") {
    return <CssFormatterWorkspace tool={tool} />;
  }
  if (tool.slug === "javascript-formatter") {
    return <JavascriptFormatterWorkspace tool={tool} />;
  }
  if (tool.slug === "string-escaper") {
    return <StringEscaperWorkspace tool={tool} />;
  }
  if (tool.slug === "typescript-to-json-schema") {
    return <TypescriptToJsonSchemaWorkspace tool={tool} />;
  }
  if (tool.slug === "checklist-tool") {
    return <ChecklistWorkspace tool={tool} />;
  }
  if (tool.slug === "kanban-board") {
    return <KanbanWorkspace tool={tool} />;
  }
  if (WORKSPACE_TOOL_SLUGS.has(tool.slug)) {
    return <ConfiguredToolWorkspace tool={tool} />;
  }
  return <ConfiguredToolWorkspace tool={tool} />;
}
