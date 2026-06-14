"use client";

import { useState } from "react";
import {
  Binary,
  Braces,
  Fingerprint,
  KeyRound,
  Link2,
  Lock,
  Regex,
  Table2,
  Type,
} from "lucide-react";
import type { ToolDefinition } from "@/features/tools/types";
import { toolCategoryMap } from "@/features/tools/registry";
import {
  countWords,
  decodeJwt,
  explainRegexLocally,
  isFullUrl,
  parseCsv,
  parseUrl,
  testRegex,
  transformBase64,
  transformUrl,
} from "@/features/tools/logic/transforms";
import { GeneratorToolWorkspace } from "@/components/tool-shell/generator-tool-workspace";
import { SplitToolWorkspace } from "@/components/tool-shell/split-tool-workspace";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { explainWithAi } from "@/lib/intelligence/explain-output";
import { hasOpenAiConfigured } from "@/lib/storage/openai-settings";

const SAMPLE_JWT =
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NTY3ODkwIiwibmFtZSI6IkpvaG4gRG9lIiwiaWF0IjoxNTE2MjM5MDIyfQ.SflKxwRJSMeKKF2QT4fwpMeJf36POk6yJV_adQssw5c";

const SAMPLE_CSV = `name,email,role
Alice,alice@example.com,admin
Bob,bob@example.com,user
Carol,carol@example.com,editor`;

const SAMPLE_REGEX = "\\d+";
const SAMPLE_TEST_STRING = "Order 42 ships in 3 days. Ref #99.";

function breadcrumb(tool: ToolDefinition) {
  const category = toolCategoryMap[tool.category];
  return [{ label: category.name, href: "/tools" }, { label: tool.name }];
}

function generatePassword(length: number): string {
  const charset = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!@#$%^&*";
  const values = crypto.getRandomValues(new Uint32Array(length));
  return Array.from(values, (value) => charset[value % charset.length]).join("");
}

function PasswordGeneratorWorkspace({ tool }: { tool: ToolDefinition }) {
  const [length, setLength] = useState(16);

  return (
    <GeneratorToolWorkspace
      tool={tool}
      icon={<Lock className="size-5" />}
      breadcrumb={breadcrumb(tool)}
      generate={() => generatePassword(length)}
      autoGenerateOnMount
      outputLabel={`${length} characters`}
      emptyHint="Click Generate to create a secure password"
      actionTrailing={
        <DropdownMenu>
          <DropdownMenuTrigger>
            <Button variant="outline" size="sm">
              Length: {length}
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            {[8, 12, 16, 24, 32, 48].map((n) => (
              <DropdownMenuItem key={n} onClick={() => setLength(n)}>
                {n} characters
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>
      }
    />
  );
}

export function ConfiguredToolWorkspace({ tool }: { tool: ToolDefinition }) {
  switch (tool.slug) {
    case "base64":
      return (
        <SplitToolWorkspace
          tool={tool}
          icon={<Binary className="size-5" />}
          breadcrumb={breadcrumb(tool)}
          inputHint="Plain text or Base64"
          sampleInput="Hello, Toolsly!"
          transform={({ input, mode }) => transformBase64(input, mode)}
          modeToggle={{ show: () => true }}
          primaryActionLabel="Transform"
        />
      );

    case "url-encode":
      return (
        <SplitToolWorkspace
          tool={tool}
          icon={<Link2 className="size-5" />}
          breadcrumb={breadcrumb(tool)}
          inputHint="URL or component"
          sampleInput="hello world & special=chars"
          transform={({ input, mode }) =>
            isFullUrl(input) ? parseUrl(input) : transformUrl(input, mode)
          }
          modeToggle={{ show: (input) => !isFullUrl(input) }}
          supportsExplain
          onExplain={async (_ctx, _output, result) => result.debug?.details?.join("\n") ?? null}
          primaryActionLabel="Transform"
        />
      );

    case "jwt-decoder":
      return (
        <SplitToolWorkspace
          tool={tool}
          icon={<KeyRound className="size-5" />}
          breadcrumb={breadcrumb(tool)}
          inputHint="Paste JWT token"
          sampleInput={SAMPLE_JWT}
          inputLanguage="plaintext"
          outputLanguage="plaintext"
          transform={({ input }) => decodeJwt(input)}
          supportsExplain
          onExplain={async (_ctx, output, result) => {
            if (hasOpenAiConfigured()) {
              const ai = await explainWithAi("JWT token", `Explain this JWT in plain English:\n${output}`);
              return ai ?? result.debug?.details?.join("\n") ?? null;
            }
            return result.debug?.details?.join("\n") ?? "Add an OpenAI key for full JWT explanation.";
          }}
          primaryActionLabel="Decode"
          statusRight={({ error, output }) => [
            {
              label: "Status",
              value: error ? "Invalid token" : output ? "Decoded ✓" : "Waiting",
              tone: error ? "error" : output ? "success" : "muted",
            },
          ]}
        />
      );

    case "csv-viewer":
      return (
        <SplitToolWorkspace
          tool={tool}
          icon={<Table2 className="size-5" />}
          breadcrumb={breadcrumb(tool)}
          inputHint="CSV data"
          inputLanguage="plaintext"
          sampleInput={SAMPLE_CSV}
          transform={({ input }) => parseCsv(input)}
          primaryActionLabel="Parse"
          statusRight={({ error, output, result }) => [
            {
              label: "Status",
              value: error ? "Parse error" : output ? (result.debug?.message ?? "Parsed ✓") : "Waiting",
              tone: error ? "error" : output ? "success" : "muted",
            },
          ]}
        />
      );

    case "regex-tester":
      return (
        <SplitToolWorkspace
          tool={tool}
          icon={<Regex className="size-5" />}
          breadcrumb={breadcrumb(tool)}
          inputLabel="Regular expression"
          inputHint="Pattern (without slashes)"
          sampleInput={SAMPLE_REGEX}
          initialSecondaryInput={SAMPLE_TEST_STRING}
          secondaryInput={{ label: "Test string", hint: "Text to match against" }}
          transform={({ input, secondaryInput, debugMode }) => testRegex(input, secondaryInput, debugMode)}
          supportsDebug
          supportsExplain
          onExplain={async ({ input }) => {
            const local = explainRegexLocally(input);
            if (hasOpenAiConfigured()) {
              const ai = await explainWithAi(
                "regex pattern",
                `Pattern: ${input}\n\nExplain what this regex matches.`,
              );
              return ai ?? local;
            }
            return local;
          }}
          primaryActionLabel="Test"
          statusRight={({ error, output }) => [
            {
              label: "Status",
              value: error ? "Invalid pattern" : output.includes("No matches") ? "No matches" : output ? "Matches found ✓" : "Waiting",
              tone: error ? "error" : output && !output.includes("No matches") ? "success" : "muted",
            },
          ]}
        />
      );

    case "word-counter":
      return (
        <SplitToolWorkspace
          tool={tool}
          icon={<Type className="size-5" />}
          breadcrumb={breadcrumb(tool)}
          inputHint="Paste text to analyze"
          sampleInput="Toolsly helps developers work faster with local-first browser utilities."
          transform={({ input }) => countWords(input)}
          primaryActionLabel="Count"
          statusRight={({ output }) => {
            const words = output.match(/Words: (\d+)/)?.[1] ?? "0";
            return [
              { label: "Words", value: words, tone: "success" },
              { label: "Status", value: output ? "Analyzed ✓" : "Waiting", tone: output ? "success" : "muted" },
            ];
          }}
        />
      );

    case "uuid-generator":
      return (
        <GeneratorToolWorkspace
          tool={tool}
          icon={<Fingerprint className="size-5" />}
          breadcrumb={breadcrumb(tool)}
          generate={() => crypto.randomUUID()}
          autoGenerateOnMount
          outputLabel="RFC 4122 UUID"
          emptyHint="Click Generate — or press the button below"
        />
      );

    case "password-generator":
      return <PasswordGeneratorWorkspace tool={tool} />;

    default:
      return (
        <div className="flex min-h-[320px] items-center justify-center rounded-xl border border-border bg-muted/20 p-8 text-muted-foreground">
          <div className="text-center">
            <Braces className="mx-auto mb-3 size-8 opacity-50" />
            <p>This tool workspace is coming soon.</p>
          </div>
        </div>
      );
  }
}

// Initialize regex secondary with sample on first load - handled via sample for primary only.
// Set secondary sample via useEffect in split workspace - optional enhancement.
