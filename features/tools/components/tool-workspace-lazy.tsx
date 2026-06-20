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
  if (tool.slug === "checklist-tool") {
    return <ChecklistWorkspace tool={tool} />;
  }
  if (WORKSPACE_TOOL_SLUGS.has(tool.slug)) {
    return <ConfiguredToolWorkspace tool={tool} />;
  }
  return <ConfiguredToolWorkspace tool={tool} />;
}
