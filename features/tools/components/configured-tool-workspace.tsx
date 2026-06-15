"use client";

import { useState } from "react";
import {
  Braces,
  Binary,
  Calendar,
  CaseSensitive,
  Clock3,
  Code2,
  Database,
  FileCode2,
  Fingerprint,
  GitCompare,
  Globe,
  Hash,
  KeyRound,
  Link2,
  ListOrdered,
  Lock,
  Palette,
  Regex,
  Replace,
  Route,
  ShieldCheck,
  Sparkle,
  Table2,
  Terminal,
  Text,
  Thermometer,
  Type,
  Undo2,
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
import { compareJson, minifyJson, validateJsonReport } from "@/features/tools/logic/json-ops";
import { jsonToTypeScript } from "@/features/tools/logic/json-to-typescript";
import { parseCronExpression } from "@/features/tools/logic/cron";
import { diffText } from "@/features/tools/logic/text-diff";
import { formatHtml, formatSql, formatXml } from "@/features/tools/logic/formatters";
import { lookupHttpStatus, lookupMimeType, parseUserAgent } from "@/features/tools/logic/web-info";
import { buildQueryParams, buildUtmUrl, curlToFetch, fetchToCurl, parseContentType, parseHttpHeaders } from "@/features/tools/logic/network-tools";
import { jsonToJsonSchema, testJsonPath } from "@/features/tools/logic/jsonpath";
import { validateJsonSchema } from "@/features/tools/logic/json-schema";
import { formatYaml } from "@/features/tools/logic/yaml-ops";
import {
  convertNumberBase,
  escapeJavaScriptString,
  formatCss,
  formatJavaScript,
  unescapeJavaScriptString,
} from "@/features/tools/logic/code-formatters";
import { generateFakeData } from "@/features/tools/logic/fake-data";
import {
  convertCase,
  generateLorem,
  generateSlug,
  transformHtmlEntity,
  type CaseMode,
} from "@/features/tools/logic/text-transforms";
import { csvToJson, jsonToCsv } from "@/features/tools/logic/csv-json";
import {
  analyzePasswordStrength,
  generateRandomNumber,
  generateRandomString,
  generateSecureToken,
  type TokenFormat,
} from "@/features/tools/logic/security-ops";
import { cleanText, findReplaceText, type TextCleanMode } from "@/features/tools/logic/text-cleanup";
import { convertUnit, UNIT_CATEGORIES, type UnitCategory } from "@/features/tools/logic/unit-convert";
import { transformUnicode } from "@/features/tools/logic/unicode";
import { convertColor, type ColorFormat } from "@/features/tools/logic/color-convert";
import { transformLines, type LineSortMode } from "@/features/tools/logic/line-ops";
import { typescriptToJsonSchema } from "@/features/tools/logic/typescript-schema";
import { countCharacters } from "@/features/tools/logic/character-count";
import { calculateDate, type DateCalcOp } from "@/features/tools/logic/date-calc";
import { COMMON_TIMEZONES, convertTimezone } from "@/features/tools/logic/timezone";
import { formatTimestampReport } from "@/features/tools/logic/timestamp";
import { GeneratorToolWorkspace } from "@/components/tool-shell/generator-tool-workspace";
import { SplitToolWorkspace } from "@/components/tool-shell/split-tool-workspace";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { generatePassword, generateUlid, generateUuid } from "@/features/tools/logic/generators";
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

const SAMPLE_JSON_A = `{
  "name": "Toolsly",
  "version": "1.0.0",
  "features": ["json", "base64"]
}`;

const SAMPLE_JSON_B = `{
  "name": "Toolsly",
  "version": "1.0.1",
  "features": ["json", "base64", "regex"]
}`;

function breadcrumb(tool: ToolDefinition) {
  const category = toolCategoryMap[tool.category];
  return [{ label: category.name, href: "/tools" }, { label: tool.name }];
}

function JsonValidatorWorkspace({ tool }: { tool: ToolDefinition }) {
  const [stripComments, setStripComments] = useState(false);
  return (
    <SplitToolWorkspace
      tool={tool}
      icon={<Braces className="size-5" />}
      breadcrumb={breadcrumb(tool)}
      inputLabel="JSON"
      inputHint="Paste JSON to validate"
      inputLanguage="json"
      sampleInput={SAMPLE_JSON_A}
      transform={({ input }) => validateJsonReport(input, { stripComments })}
      supportsDebug
      runDeps={[stripComments]}
      primaryActionLabel="Validate"
      actionTrailing={
        <div className="flex items-center gap-2">
          <Switch id="strip-json" checked={stripComments} onCheckedChange={(v) => setStripComments(v === true)} />
          <Label htmlFor="strip-json" className="text-xs font-normal text-muted-foreground">
            Strip comments
          </Label>
        </div>
      }
      statusRight={({ error, output }) => [
        {
          label: "Status",
          value: error ? "Invalid JSON" : output ? "Valid ✓" : "Waiting",
          tone: error ? "error" : output ? "success" : "muted",
        },
      ]}
    />
  );
}

function JsonCompareWorkspace({ tool }: { tool: ToolDefinition }) {
  const [sortKeys, setSortKeys] = useState(false);
  return (
    <SplitToolWorkspace
      tool={tool}
      icon={<GitCompare className="size-5" />}
      breadcrumb={breadcrumb(tool)}
      inputLabel="JSON A"
      inputHint="First document"
      inputLanguage="json"
      sampleInput={SAMPLE_JSON_A}
      initialSecondaryInput={SAMPLE_JSON_B}
      secondaryInput={{ label: "JSON B", hint: "Second document", language: "json" }}
      transform={({ input, secondaryInput }) => compareJson(input, secondaryInput, { sortKeys })}
      runDeps={[sortKeys]}
      primaryActionLabel="Compare"
      actionTrailing={
        <div className="flex items-center gap-2">
          <Switch id="sort-compare" checked={sortKeys} onCheckedChange={(v) => setSortKeys(v === true)} />
          <Label htmlFor="sort-compare" className="text-xs font-normal text-muted-foreground">
            Sort keys first
          </Label>
        </div>
      }
      statusRight={({ error, output }) => [
        {
          label: "Status",
          value: error ? "Compare error" : output?.startsWith("✓") ? "Equal ✓" : output ? "Diff found" : "Waiting",
          tone: error ? "error" : output ? "success" : "muted",
        },
      ]}
    />
  );
}

function CaseConverterWorkspace({ tool }: { tool: ToolDefinition }) {
  const [caseMode, setCaseMode] = useState<CaseMode>("lower");
  const modes: { id: CaseMode; label: string }[] = [
    { id: "lower", label: "lower" },
    { id: "upper", label: "UPPER" },
    { id: "title", label: "Title" },
    { id: "sentence", label: "Sentence" },
    { id: "camel", label: "camelCase" },
    { id: "pascal", label: "PascalCase" },
    { id: "snake", label: "snake_case" },
    { id: "kebab", label: "kebab-case" },
  ];

  return (
    <SplitToolWorkspace
      tool={tool}
      icon={<CaseSensitive className="size-5" />}
      breadcrumb={breadcrumb(tool)}
      inputHint="Text to convert"
      sampleInput="Hello World from Toolsly"
      transform={({ input }) => convertCase(input, caseMode)}
      runDeps={[caseMode]}
      actionItems={modes.map((mode) => ({
        id: mode.id,
        label: mode.label,
        active: caseMode === mode.id,
        onClick: () => setCaseMode(mode.id),
      }))}
      primaryActionLabel="Convert"
    />
  );
}

function LineSorterWorkspace({ tool }: { tool: ToolDefinition }) {
  const [mode, setMode] = useState<LineSortMode>("asc");
  const modes: { id: LineSortMode; label: string }[] = [
    { id: "asc", label: "A→Z" },
    { id: "desc", label: "Z→A" },
    { id: "reverse", label: "Reverse" },
    { id: "dedupe", label: "Dedupe" },
    { id: "shuffle", label: "Shuffle" },
  ];

  return (
    <SplitToolWorkspace
      tool={tool}
      icon={<ListOrdered className="size-5" />}
      breadcrumb={breadcrumb(tool)}
      inputHint="One line per row"
      sampleInput={"zebra\napple\nbanana\napple"}
      transform={({ input }) => transformLines(input, mode)}
      runDeps={[mode]}
      actionItems={modes.map((item) => ({
        id: item.id,
        label: item.label,
        active: mode === item.id,
        onClick: () => setMode(item.id),
      }))}
      primaryActionLabel="Transform"
    />
  );
}

function ColorConverterWorkspace({ tool }: { tool: ToolDefinition }) {
  const [target, setTarget] = useState<ColorFormat>("hex");
  const targets: { id: ColorFormat; label: string }[] = [
    { id: "hex", label: "HEX" },
    { id: "rgb", label: "RGB" },
    { id: "hsl", label: "HSL" },
  ];

  return (
    <SplitToolWorkspace
      tool={tool}
      icon={<Palette className="size-5" />}
      breadcrumb={breadcrumb(tool)}
      inputHint="#hex, rgb(), or hsl()"
      sampleInput="#06b6d4"
      transform={({ input }) => convertColor(input, target)}
      runDeps={[target]}
      actionItems={targets.map((item) => ({
        id: item.id,
        label: item.label,
        active: target === item.id,
        onClick: () => setTarget(item.id),
      }))}
      primaryActionLabel="Convert"
    />
  );
}

function LoremIpsumWorkspace({ tool }: { tool: ToolDefinition }) {
  const [paragraphs, setParagraphs] = useState(3);

  return (
    <GeneratorToolWorkspace
      key={paragraphs}
      tool={tool}
      icon={<Text className="size-5" />}
      breadcrumb={breadcrumb(tool)}
      generate={() => generateLorem(paragraphs).output}
      autoGenerateOnMount
      outputLabel={`${paragraphs} paragraph(s)`}
      emptyHint="Click Generate for placeholder text"
      actionTrailing={
        <DropdownMenu>
          <DropdownMenuTrigger>
            <Button variant="outline" size="sm">
              Paragraphs: {paragraphs}
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            {[1, 2, 3, 5, 8].map((n) => (
              <DropdownMenuItem key={n} onClick={() => setParagraphs(n)}>
                {n} paragraphs
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>
      }
    />
  );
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

function TokenGeneratorWorkspace({ tool }: { tool: ToolDefinition }) {
  const [length, setLength] = useState(32);
  const [format, setFormat] = useState<TokenFormat>("hex");

  return (
    <GeneratorToolWorkspace
      key={`${length}-${format}`}
      tool={tool}
      icon={<KeyRound className="size-5" />}
      breadcrumb={breadcrumb(tool)}
      generate={() => generateSecureToken(length, format)}
      autoGenerateOnMount
      outputLabel={`${length} chars (${format})`}
      emptyHint="Click Generate for a secure token"
      actionTrailing={
        <>
          <DropdownMenu>
            <DropdownMenuTrigger>
              <Button variant="outline" size="sm">
                Length: {length}
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              {[16, 32, 48, 64, 128].map((n) => (
                <DropdownMenuItem key={n} onClick={() => setLength(n)}>
                  {n} characters
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
          <DropdownMenu>
            <DropdownMenuTrigger>
              <Button variant="outline" size="sm">
                {format === "hex" ? "Hex" : "Base64URL"}
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={() => setFormat("hex")}>Hex</DropdownMenuItem>
              <DropdownMenuItem onClick={() => setFormat("base64url")}>Base64URL</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </>
      }
    />
  );
}

function RandomNumberGeneratorWorkspace({ tool }: { tool: ToolDefinition }) {
  const min = 1;
  const max = 100;
  const [count, setCount] = useState(5);

  return (
    <GeneratorToolWorkspace
      key={`${min}-${max}-${count}`}
      tool={tool}
      icon={<Sparkle className="size-5" />}
      breadcrumb={breadcrumb(tool)}
      generate={() => generateRandomNumber(min, max, count)}
      autoGenerateOnMount
      outputLabel={`${count} number(s), ${min}–${max}`}
      emptyHint="Click Generate for random numbers"
      actionTrailing={
        <DropdownMenu>
          <DropdownMenuTrigger>
            <Button variant="outline" size="sm">
              Count: {count}
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            {[1, 5, 10, 20, 50].map((n) => (
              <DropdownMenuItem key={n} onClick={() => setCount(n)}>
                {n} numbers
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>
      }
    />
  );
}

function RandomStringGeneratorWorkspace({ tool }: { tool: ToolDefinition }) {
  const [length, setLength] = useState(16);
  const [charset, setCharset] = useState("alphanumeric");

  return (
    <GeneratorToolWorkspace
      key={`${length}-${charset}`}
      tool={tool}
      icon={<Type className="size-5" />}
      breadcrumb={breadcrumb(tool)}
      generate={() => generateRandomString(length, charset)}
      autoGenerateOnMount
      outputLabel={`${length} chars`}
      emptyHint="Click Generate for a random string"
      actionTrailing={
        <>
          <DropdownMenu>
            <DropdownMenuTrigger>
              <Button variant="outline" size="sm">
                Length: {length}
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              {[8, 16, 24, 32, 64].map((n) => (
                <DropdownMenuItem key={n} onClick={() => setLength(n)}>
                  {n} characters
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
          <DropdownMenu>
            <DropdownMenuTrigger>
              <Button variant="outline" size="sm">
                Charset
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              {[
                { id: "alphanumeric", label: "Alphanumeric" },
                { id: "alpha", label: "Letters only" },
                { id: "numeric", label: "Numbers only" },
                { id: "hex", label: "Hex" },
                { id: "symbols", label: "With symbols" },
              ].map((item) => (
                <DropdownMenuItem key={item.id} onClick={() => setCharset(item.id)}>
                  {item.label}
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
        </>
      }
    />
  );
}

function UnitConverterWorkspace({ tool }: { tool: ToolDefinition }) {
  const [category, setCategory] = useState<UnitCategory>("length");
  const units = UNIT_CATEGORIES[category];
  const [fromUnit, setFromUnit] = useState(units[0].id);
  const [toUnit, setToUnit] = useState(units[1]?.id ?? units[0].id);

  const categories: { id: UnitCategory; label: string }[] = [
    { id: "length", label: "Length" },
    { id: "weight", label: "Weight" },
    { id: "temperature", label: "Temp" },
    { id: "data", label: "Data" },
  ];

  return (
    <SplitToolWorkspace
      tool={tool}
      icon={<Thermometer className="size-5" />}
      breadcrumb={breadcrumb(tool)}
      inputHint="Numeric value to convert"
      sampleInput="100"
      transform={({ input }) => convertUnit(input, fromUnit, toUnit, category)}
      runDeps={[category, fromUnit, toUnit]}
      actionItems={categories.map((item) => ({
        id: item.id,
        label: item.label,
        active: category === item.id,
        onClick: () => {
          setCategory(item.id);
          const nextUnits = UNIT_CATEGORIES[item.id];
          setFromUnit(nextUnits[0].id);
          setToUnit(nextUnits[1]?.id ?? nextUnits[0].id);
        },
      }))}
      actionTrailing={
        <>
          <DropdownMenu>
            <DropdownMenuTrigger>
              <Button variant="outline" size="sm">
                From: {units.find((u) => u.id === fromUnit)?.label ?? fromUnit}
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              {units.map((unit) => (
                <DropdownMenuItem key={unit.id} onClick={() => setFromUnit(unit.id)}>
                  {unit.label}
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
          <DropdownMenu>
            <DropdownMenuTrigger>
              <Button variant="outline" size="sm">
                To: {units.find((u) => u.id === toUnit)?.label ?? toUnit}
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              {units.map((unit) => (
                <DropdownMenuItem key={unit.id} onClick={() => setToUnit(unit.id)}>
                  {unit.label}
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
        </>
      }
      primaryActionLabel="Convert"
    />
  );
}

function FindReplaceWorkspace({ tool }: { tool: ToolDefinition }) {
  const [replace, setReplace] = useState("");
  const [useRegex, setUseRegex] = useState(false);

  return (
    <SplitToolWorkspace
      tool={tool}
      icon={<Replace className="size-5" />}
      breadcrumb={breadcrumb(tool)}
      inputHint="Source text"
      sampleInput="Hello Toolsly! Toolsly is fast."
      initialSecondaryInput="Toolsly"
      secondaryInput={{ label: "Find", hint: "Text or regex pattern" }}
      transform={({ input, secondaryInput }) => findReplaceText(input, secondaryInput, replace, useRegex)}
      runDeps={[replace, useRegex]}
      actionTrailing={
        <>
          <Input
            value={replace}
            onChange={(event) => setReplace(event.target.value)}
            placeholder="Replace with"
            className="h-8 w-40 text-xs"
          />
          <div className="flex items-center gap-2">
            <Switch id="regex-fr" checked={useRegex} onCheckedChange={(v) => setUseRegex(v === true)} />
            <Label htmlFor="regex-fr" className="text-xs font-normal text-muted-foreground">
              Regex
            </Label>
          </div>
        </>
      }
      primaryActionLabel="Replace"
    />
  );
}

function TextCleanerWorkspace({ tool }: { tool: ToolDefinition }) {
  const [mode, setMode] = useState<TextCleanMode>("trim");
  const modes: { id: TextCleanMode; label: string }[] = [
    { id: "trim", label: "Trim lines" },
    { id: "remove-blank", label: "Remove blanks" },
    { id: "collapse", label: "Collapse spaces" },
    { id: "normalize", label: "Normalize" },
  ];

  return (
    <SplitToolWorkspace
      tool={tool}
      icon={<Undo2 className="size-5" />}
      breadcrumb={breadcrumb(tool)}
      inputHint="Text to clean up"
      sampleInput={"  Hello world  \n\n  Second line  \twith tabs"}
      transform={({ input }) => cleanText(input, mode)}
      runDeps={[mode]}
      actionItems={modes.map((item) => ({
        id: item.id,
        label: item.label,
        active: mode === item.id,
        onClick: () => setMode(item.id),
      }))}
      primaryActionLabel="Clean"
    />
  );
}

function CsvJsonConverterWorkspace({ tool }: { tool: ToolDefinition }) {
  return (
    <SplitToolWorkspace
      tool={tool}
      icon={<Table2 className="size-5" />}
      breadcrumb={breadcrumb(tool)}
      inputHint="CSV or JSON"
      sampleInput={SAMPLE_CSV}
      transform={({ input, mode }) => (mode === "encode" ? csvToJson(input) : jsonToCsv(input))}
      modeToggle={{
        show: () => true,
        encodeLabel: "CSV → JSON",
        decodeLabel: "JSON → CSV",
      }}
      primaryActionLabel="Convert"
      downloadFileName="converted.json"
    />
  );
}

function TextDiffWorkspace({ tool }: { tool: ToolDefinition }) {
  return (
    <SplitToolWorkspace
      tool={tool}
      icon={<GitCompare className="size-5" />}
      breadcrumb={breadcrumb(tool)}
      inputLabel="Text A"
      inputHint="Original text"
      sampleInput={"line one\nline two\nline three"}
      initialSecondaryInput={"line one\nline 2\nline three"}
      secondaryInput={{ label: "Text B", hint: "Changed text" }}
      transform={({ input, secondaryInput }) => diffText(input, secondaryInput)}
      primaryActionLabel="Diff"
    />
  );
}

function UtmBuilderWorkspace({ tool }: { tool: ToolDefinition }) {
  const [source, setSource] = useState("google");
  const [medium, setMedium] = useState("cpc");
  const [campaign, setCampaign] = useState("spring_sale");

  return (
    <SplitToolWorkspace
      tool={tool}
      icon={<Link2 className="size-5" />}
      breadcrumb={breadcrumb(tool)}
      inputHint="Base URL"
      sampleInput="https://toolsly.dev/tools"
      transform={({ input }) => buildUtmUrl(input, { source, medium, campaign })}
      runDeps={[source, medium, campaign]}
      actionTrailing={
        <>
          <Input value={source} onChange={(e) => setSource(e.target.value)} placeholder="utm_source" className="h-8 w-28 text-xs" />
          <Input value={medium} onChange={(e) => setMedium(e.target.value)} placeholder="utm_medium" className="h-8 w-28 text-xs" />
          <Input value={campaign} onChange={(e) => setCampaign(e.target.value)} placeholder="utm_campaign" className="h-8 w-32 text-xs" />
        </>
      }
      primaryActionLabel="Build"
    />
  );
}

function FakeDataGeneratorWorkspace({ tool }: { tool: ToolDefinition }) {
  const [count, setCount] = useState(5);
  const [type, setType] = useState<"person" | "company" | "address" | "mixed">("mixed");

  return (
    <GeneratorToolWorkspace
      key={`${count}-${type}`}
      tool={tool}
      icon={<Database className="size-5" />}
      breadcrumb={breadcrumb(tool)}
      generate={() => generateFakeData(count, type).output}
      autoGenerateOnMount
      outputLabel={`${count} ${type} records`}
      emptyHint="Click Generate for fake JSON data"
      actionTrailing={
        <>
          <DropdownMenu>
            <DropdownMenuTrigger>
              <Button variant="outline" size="sm">Count: {count}</Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              {[3, 5, 10, 20, 50].map((n) => (
                <DropdownMenuItem key={n} onClick={() => setCount(n)}>{n} records</DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
          <DropdownMenu>
            <DropdownMenuTrigger>
              <Button variant="outline" size="sm">{type}</Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              {(["mixed", "person", "company", "address"] as const).map((t) => (
                <DropdownMenuItem key={t} onClick={() => setType(t)}>{t}</DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
        </>
      }
    />
  );
}

function YamlFormatterWorkspace({ tool }: { tool: ToolDefinition }) {
  const [mode, setMode] = useState<"format" | "minify" | "to-json">("format");
  const modes = [
    { id: "format" as const, label: "Format" },
    { id: "minify" as const, label: "Minify" },
    { id: "to-json" as const, label: "→ JSON" },
  ];

  return (
    <SplitToolWorkspace
      tool={tool}
      icon={<FileCode2 className="size-5" />}
      breadcrumb={breadcrumb(tool)}
      inputHint="YAML or JSON"
      sampleInput={"name: Toolsly\nversion: 1.0.0\nfeatures:\n  - json\n  - base64"}
      transform={({ input }) => formatYaml(input, mode)}
      runDeps={[mode]}
      actionItems={modes.map((item) => ({
        id: item.id,
        label: item.label,
        active: mode === item.id,
        onClick: () => setMode(item.id),
      }))}
      primaryActionLabel="Transform"
    />
  );
}

function NumberBaseConverterWorkspace({ tool }: { tool: ToolDefinition }) {
  const [fromBase, setFromBase] = useState(10);
  const bases = [
    { id: 2, label: "Bin" },
    { id: 8, label: "Oct" },
    { id: 10, label: "Dec" },
    { id: 16, label: "Hex" },
  ];

  return (
    <SplitToolWorkspace
      tool={tool}
      icon={<Hash className="size-5" />}
      breadcrumb={breadcrumb(tool)}
      inputHint="Number in selected base"
      sampleInput="255"
      transform={({ input }) => convertNumberBase(input, fromBase, fromBase)}
      runDeps={[fromBase]}
      actionItems={bases.map((item) => ({
        id: String(item.id),
        label: item.label,
        active: fromBase === item.id,
        onClick: () => setFromBase(item.id),
      }))}
      primaryActionLabel="Convert"
    />
  );
}

function DateCalculatorWorkspace({ tool }: { tool: ToolDefinition }) {
  const [op, setOp] = useState<DateCalcOp>("add-days");
  const [amount, setAmount] = useState("7");
  const ops: { id: DateCalcOp; label: string }[] = [
    { id: "add-days", label: "+ Days" },
    { id: "subtract-days", label: "− Days" },
    { id: "add-weeks", label: "+ Weeks" },
    { id: "diff-days", label: "Diff" },
  ];

  return (
    <SplitToolWorkspace
      tool={tool}
      icon={<Calendar className="size-5" />}
      breadcrumb={breadcrumb(tool)}
      inputLabel={op === "diff-days" ? "Start date" : "Date"}
      inputHint="YYYY-MM-DD or ISO date"
      sampleInput={new Date().toISOString().slice(0, 10)}
      initialSecondaryInput={op === "diff-days" ? new Date(Date.now() + 7 * 86400000).toISOString().slice(0, 10) : amount}
      secondaryInput={op === "diff-days" ? { label: "End date", hint: "Second date" } : undefined}
      transform={({ input, secondaryInput }) =>
        op === "diff-days" ? calculateDate(input, secondaryInput, op) : calculateDate(input, amount, op)
      }
      runDeps={[op, amount]}
      actionItems={ops.map((item) => ({
        id: item.id,
        label: item.label,
        active: op === item.id,
        onClick: () => setOp(item.id),
      }))}
      actionTrailing={
        op !== "diff-days" ? (
          <Input value={amount} onChange={(e) => setAmount(e.target.value)} className="h-8 w-16 text-xs" />
        ) : null
      }
      primaryActionLabel="Calculate"
    />
  );
}

function TimezoneConverterWorkspace({ tool }: { tool: ToolDefinition }) {
  const [fromZone, setFromZone] = useState("UTC");
  const [toZone, setToZone] = useState("America/New_York");

  return (
    <SplitToolWorkspace
      tool={tool}
      icon={<Clock3 className="size-5" />}
      breadcrumb={breadcrumb(tool)}
      inputHint="Date/time to convert"
      sampleInput={new Date().toISOString()}
      transform={({ input }) => convertTimezone(input, fromZone, toZone)}
      runDeps={[fromZone, toZone]}
      actionTrailing={
        <>
          <select value={fromZone} onChange={(e) => setFromZone(e.target.value)} className="h-8 rounded-md border border-border bg-background px-2 text-xs">
            {COMMON_TIMEZONES.map((z) => (
              <option key={`from-${z}`} value={z}>{z}</option>
            ))}
          </select>
          <span className="text-xs text-muted-foreground">→</span>
          <select value={toZone} onChange={(e) => setToZone(e.target.value)} className="h-8 rounded-md border border-border bg-background px-2 text-xs">
            {COMMON_TIMEZONES.map((z) => (
              <option key={`to-${z}`} value={z}>{z}</option>
            ))}
          </select>
        </>
      }
      primaryActionLabel="Convert"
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
          generate={() => generateUuid()}
          autoGenerateOnMount
          outputLabel="RFC 4122 UUID"
          emptyHint="Click Generate — or press the button below"
        />
      );

    case "password-generator":
      return <PasswordGeneratorWorkspace tool={tool} />;

    case "json-validator":
      return <JsonValidatorWorkspace tool={tool} />;

    case "json-compare":
      return <JsonCompareWorkspace tool={tool} />;

    case "case-converter":
      return <CaseConverterWorkspace tool={tool} />;

    case "html-encode":
      return (
        <SplitToolWorkspace
          tool={tool}
          icon={<Type className="size-5" />}
          breadcrumb={breadcrumb(tool)}
          inputHint="HTML or plain text"
          sampleInput={'<div class="title">Hello & "world"</div>'}
          transform={({ input, mode }) => transformHtmlEntity(input, mode)}
          modeToggle={{ show: () => true, encodeLabel: "Encode", decodeLabel: "Decode" }}
          primaryActionLabel="Transform"
        />
      );

    case "timestamp-converter":
      return (
        <SplitToolWorkspace
          tool={tool}
          icon={<Clock3 className="size-5" />}
          breadcrumb={breadcrumb(tool)}
          inputHint="Unix timestamp or ISO date"
          sampleInput={String(Date.now())}
          transform={({ input }) => formatTimestampReport(input)}
          primaryActionLabel="Convert"
          statusRight={({ error, output }) => [
            {
              label: "Status",
              value: error ? "Invalid" : output ? "Parsed ✓" : "Waiting",
              tone: error ? "error" : output ? "success" : "muted",
            },
          ]}
        />
      );

    case "slug-generator":
      return (
        <SplitToolWorkspace
          tool={tool}
          icon={<Link2 className="size-5" />}
          breadcrumb={breadcrumb(tool)}
          inputHint="Title or phrase"
          sampleInput="Toolsly Developer Utility Workspace"
          transform={({ input }) => generateSlug(input)}
          primaryActionLabel="Generate"
        />
      );

    case "lorem-ipsum-generator":
      return <LoremIpsumWorkspace tool={tool} />;

    case "line-sorter":
      return <LineSorterWorkspace tool={tool} />;

    case "color-converter":
      return <ColorConverterWorkspace tool={tool} />;

    case "password-strength-checker":
      return (
        <SplitToolWorkspace
          tool={tool}
          icon={<ShieldCheck className="size-5" />}
          breadcrumb={breadcrumb(tool)}
          inputHint="Password to analyze"
          sampleInput="MyStr0ng!Pass"
          transform={({ input }) => analyzePasswordStrength(input)}
          primaryActionLabel="Analyze"
          statusRight={({ output }) => [
            {
              label: "Strength",
              value: output.match(/Strength: (.+)/)?.[1] ?? "—",
              tone: output.includes("Very strong") || output.includes("Strong") ? "success" : "muted",
            },
          ]}
        />
      );

    case "token-generator":
      return <TokenGeneratorWorkspace tool={tool} />;

    case "random-number-generator":
      return <RandomNumberGeneratorWorkspace tool={tool} />;

    case "random-string-generator":
      return <RandomStringGeneratorWorkspace tool={tool} />;

    case "unit-converter":
      return <UnitConverterWorkspace tool={tool} />;

    case "unicode-encode":
      return (
        <SplitToolWorkspace
          tool={tool}
          icon={<Binary className="size-5" />}
          breadcrumb={breadcrumb(tool)}
          inputHint="Text or \\uXXXX escapes"
          sampleInput="Hello 世界"
          transform={({ input, mode }) => transformUnicode(input, mode)}
          modeToggle={{ show: () => true, encodeLabel: "Encode", decodeLabel: "Decode" }}
          primaryActionLabel="Transform"
        />
      );

    case "find-replace":
      return <FindReplaceWorkspace tool={tool} />;

    case "text-cleaner":
      return <TextCleanerWorkspace tool={tool} />;

    case "csv-json-converter":
      return <CsvJsonConverterWorkspace tool={tool} />;

    case "json-minifier":
      return (
        <SplitToolWorkspace
          tool={tool}
          icon={<Braces className="size-5" />}
          breadcrumb={breadcrumb(tool)}
          inputHint="JSON to minify"
          inputLanguage="json"
          sampleInput={SAMPLE_JSON_A}
          transform={({ input }) => minifyJson(input)}
          primaryActionLabel="Minify"
        />
      );

    case "json-to-typescript":
      return (
        <SplitToolWorkspace
          tool={tool}
          icon={<Braces className="size-5" />}
          breadcrumb={breadcrumb(tool)}
          inputHint="JSON sample"
          inputLanguage="json"
          sampleInput={SAMPLE_JSON_A}
          transform={({ input }) => jsonToTypeScript(input)}
          outputLanguage="typescript"
          primaryActionLabel="Generate"
        />
      );

    case "cron-parser":
      return (
        <SplitToolWorkspace
          tool={tool}
          icon={<Calendar className="size-5" />}
          breadcrumb={breadcrumb(tool)}
          inputHint="Cron expression (5 fields)"
          sampleInput="0 9 * * 1-5"
          transform={({ input }) => parseCronExpression(input)}
          primaryActionLabel="Parse"
        />
      );

    case "ulid-generator":
      return (
        <GeneratorToolWorkspace
          tool={tool}
          icon={<Fingerprint className="size-5" />}
          breadcrumb={breadcrumb(tool)}
          generate={() => generateUlid()}
          autoGenerateOnMount
          outputLabel="ULID"
          emptyHint="Click Generate for a new ULID"
        />
      );

    case "text-diff":
      return <TextDiffWorkspace tool={tool} />;

    case "html-formatter":
      return (
        <SplitToolWorkspace
          tool={tool}
          icon={<FileCode2 className="size-5" />}
          breadcrumb={breadcrumb(tool)}
          inputHint="HTML markup"
          sampleInput="<div><p>Hello <strong>Toolsly</strong></p></div>"
          transform={({ input }) => formatHtml(input)}
          primaryActionLabel="Format"
        />
      );

    case "sql-formatter":
      return (
        <SplitToolWorkspace
          tool={tool}
          icon={<Database className="size-5" />}
          breadcrumb={breadcrumb(tool)}
          inputHint="SQL query"
          sampleInput="select id, name from users where active = true order by created_at desc limit 10"
          transform={({ input }) => formatSql(input)}
          primaryActionLabel="Format"
        />
      );

    case "xml-formatter":
      return (
        <SplitToolWorkspace
          tool={tool}
          icon={<FileCode2 className="size-5" />}
          breadcrumb={breadcrumb(tool)}
          inputHint="XML document"
          sampleInput={'<root><item id="1">Toolsly</item></root>'}
          transform={({ input }) => formatXml(input)}
          primaryActionLabel="Format"
        />
      );

    case "http-status-lookup":
      return (
        <SplitToolWorkspace
          tool={tool}
          icon={<Globe className="size-5" />}
          breadcrumb={breadcrumb(tool)}
          inputHint="HTTP status code"
          sampleInput="404"
          transform={({ input }) => lookupHttpStatus(input)}
          primaryActionLabel="Lookup"
        />
      );

    case "mime-type-lookup":
      return (
        <SplitToolWorkspace
          tool={tool}
          icon={<Globe className="size-5" />}
          breadcrumb={breadcrumb(tool)}
          inputHint="Extension or MIME type"
          sampleInput="json"
          transform={({ input }) => lookupMimeType(input)}
          primaryActionLabel="Lookup"
        />
      );

    case "user-agent-parser":
      return (
        <SplitToolWorkspace
          tool={tool}
          icon={<Globe className="size-5" />}
          breadcrumb={breadcrumb(tool)}
          inputHint="User-Agent string"
          sampleInput="Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/120.0.0.0 Safari/537.36"
          transform={({ input }) => parseUserAgent(input)}
          primaryActionLabel="Parse"
        />
      );

    case "query-param-builder":
      return (
        <SplitToolWorkspace
          tool={tool}
          icon={<Link2 className="size-5" />}
          breadcrumb={breadcrumb(tool)}
          inputHint="key=value per line"
          sampleInput={"q=toolsly\npage=1\nsort=name"}
          transform={({ input }) => buildQueryParams(input)}
          primaryActionLabel="Build"
        />
      );

    case "curl-to-fetch":
      return (
        <SplitToolWorkspace
          tool={tool}
          icon={<Terminal className="size-5" />}
          breadcrumb={breadcrumb(tool)}
          inputHint="cURL command"
          sampleInput={'curl -X GET "https://api.example.com/users" -H "Authorization: Bearer token"'}
          transform={({ input }) => curlToFetch(input)}
          outputLanguage="javascript"
          primaryActionLabel="Convert"
        />
      );

    case "utm-builder":
      return <UtmBuilderWorkspace tool={tool} />;

    case "fake-data-generator":
      return <FakeDataGeneratorWorkspace tool={tool} />;

    case "fetch-to-curl":
      return (
        <SplitToolWorkspace
          tool={tool}
          icon={<Terminal className="size-5" />}
          breadcrumb={breadcrumb(tool)}
          inputHint="JavaScript fetch code"
          sampleInput={'const response = await fetch("https://api.example.com/users", {\n  method: "GET",\n  headers: { "Authorization": "Bearer token" },\n});'}
          transform={({ input }) => fetchToCurl(input)}
          outputLanguage="plaintext"
          primaryActionLabel="Convert"
        />
      );

    case "http-header-parser":
      return (
        <SplitToolWorkspace
          tool={tool}
          icon={<Route className="size-5" />}
          breadcrumb={breadcrumb(tool)}
          inputHint="Raw HTTP headers"
          sampleInput={"Content-Type: application/json\nAuthorization: Bearer token\nAccept: */*"}
          transform={({ input }) => parseHttpHeaders(input)}
          primaryActionLabel="Parse"
        />
      );

    case "content-type-parser":
      return (
        <SplitToolWorkspace
          tool={tool}
          icon={<Route className="size-5" />}
          breadcrumb={breadcrumb(tool)}
          inputHint="Content-Type value"
          sampleInput="application/json; charset=utf-8"
          transform={({ input }) => parseContentType(input)}
          primaryActionLabel="Parse"
        />
      );

    case "jsonpath-tester":
      return (
        <SplitToolWorkspace
          tool={tool}
          icon={<Braces className="size-5" />}
          breadcrumb={breadcrumb(tool)}
          inputLabel="JSON"
          inputHint="JSON document"
          inputLanguage="json"
          sampleInput={SAMPLE_JSON_A}
          initialSecondaryInput="$.features"
          secondaryInput={{ label: "JSONPath", hint: "e.g. $.name or $.features[0]" }}
          transform={({ input, secondaryInput }) => testJsonPath(input, secondaryInput)}
          primaryActionLabel="Query"
        />
      );

    case "json-schema-validator":
      return (
        <SplitToolWorkspace
          tool={tool}
          icon={<Braces className="size-5" />}
          breadcrumb={breadcrumb(tool)}
          inputLabel="JSON data"
          inputHint="Data to validate"
          inputLanguage="json"
          sampleInput={'{"name":"Toolsly","version":"1.0.0"}'}
          initialSecondaryInput={'{\n  "type": "object",\n  "properties": {\n    "name": { "type": "string" },\n    "version": { "type": "string" }\n  },\n  "required": ["name"]\n}'}
          secondaryInput={{ label: "JSON Schema", hint: "Schema definition", language: "json" }}
          transform={({ input, secondaryInput }) => validateJsonSchema(input, secondaryInput)}
          primaryActionLabel="Validate"
        />
      );

    case "json-to-json-schema":
      return (
        <SplitToolWorkspace
          tool={tool}
          icon={<Braces className="size-5" />}
          breadcrumb={breadcrumb(tool)}
          inputHint="Sample JSON"
          inputLanguage="json"
          sampleInput={SAMPLE_JSON_A}
          transform={({ input }) => jsonToJsonSchema(input)}
          primaryActionLabel="Generate"
          downloadFileName="schema.json"
        />
      );

    case "yaml-formatter":
      return <YamlFormatterWorkspace tool={tool} />;

    case "css-formatter":
      return (
        <SplitToolWorkspace
          tool={tool}
          icon={<FileCode2 className="size-5" />}
          breadcrumb={breadcrumb(tool)}
          inputHint="CSS stylesheet"
          sampleInput=".card{padding:1rem;margin:0 auto;background:#111;color:#fff;border-radius:8px}"
          transform={({ input }) => formatCss(input)}
          primaryActionLabel="Format"
        />
      );

    case "javascript-formatter":
      return (
        <SplitToolWorkspace
          tool={tool}
          icon={<Code2 className="size-5" />}
          breadcrumb={breadcrumb(tool)}
          inputHint="JavaScript code"
          sampleInput={"function greet(name){return `Hello, ${name}!`;}"}
          transform={({ input }) => formatJavaScript(input)}
          outputLanguage="javascript"
          primaryActionLabel="Format"
        />
      );

    case "string-escaper":
      return (
        <SplitToolWorkspace
          tool={tool}
          icon={<Type className="size-5" />}
          breadcrumb={breadcrumb(tool)}
          inputHint="Plain text or escaped string"
          sampleInput={'Hello "world"\nNew line'}
          transform={({ input, mode }) =>
            mode === "encode" ? escapeJavaScriptString(input) : unescapeJavaScriptString(input)
          }
          modeToggle={{ show: () => true, encodeLabel: "Escape", decodeLabel: "Unescape" }}
          primaryActionLabel="Transform"
        />
      );

    case "number-base-converter":
      return <NumberBaseConverterWorkspace tool={tool} />;

    case "json-diff-viewer":
      return <JsonCompareWorkspace tool={tool} />;

    case "typescript-to-json-schema":
      return (
        <SplitToolWorkspace
          tool={tool}
          icon={<Code2 className="size-5" />}
          breadcrumb={breadcrumb(tool)}
          inputHint="TypeScript interface or type"
          inputLanguage="typescript"
          sampleInput={'export interface User {\n  id: number;\n  name: string;\n  active?: boolean;\n}'}
          transform={({ input }) => typescriptToJsonSchema(input)}
          outputLanguage="json"
          primaryActionLabel="Generate"
          downloadFileName="schema.json"
        />
      );

    case "character-counter":
      return (
        <SplitToolWorkspace
          tool={tool}
          icon={<Type className="size-5" />}
          breadcrumb={breadcrumb(tool)}
          inputHint="Text to analyze"
          sampleInput="Toolsly — local-first developer utilities."
          transform={({ input }) => countCharacters(input)}
          primaryActionLabel="Count"
        />
      );

    case "timezone-converter":
      return <TimezoneConverterWorkspace tool={tool} />;

    case "date-calculator":
      return <DateCalculatorWorkspace tool={tool} />;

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
