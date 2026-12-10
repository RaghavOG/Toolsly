import type { Metadata } from "next";
import Link from "next/link";
import { createPageMetadata } from "@/lib/seo/metadata";
import { mcpTools } from "@/lib/mcp/tools";
import { siteConfig } from "@/lib/config/site";

export const metadata: Metadata = createPageMetadata({
  title: "MCP Server Docs",
  description:
    "Connect AI assistants to Toolsly via the Model Context Protocol (MCP) over HTTP JSON-RPC 2.0 or stdio.",
  path: "/mcp/docs",
  keywords: ["mcp server", "model context protocol", "toolsly mcp", "ai developer tools"],
});

const httpUrl = `${siteConfig.productionUrl}/api/mcp`;

const clientConfigExample = JSON.stringify(
  {
    mcpServers: {
      toolsly: {
        url: httpUrl,
      },
    },
  },
  null,
  2,
);

const stdioConfigExample = JSON.stringify(
  {
    mcpServers: {
      toolsly: {
        command: "npx",
        args: ["tsx", "mcp/server.ts"],
      },
    },
  },
  null,
  2,
);

const curlExample = `curl -X POST ${httpUrl} \\
  -H "Content-Type: application/json" \\
  -d '{
    "jsonrpc": "2.0",
    "id": 1,
    "method": "tools/call",
    "params": {
      "name": "json_format",
      "arguments": {
        "input": "{\\"hello\\":\\"world\\"}"
      }
    }
  }'`;

export default function McpDocsPage() {
  return (
    <main className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="space-y-4 border-b border-border pb-8">
        <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
          Model Context Protocol
        </p>
        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
          Toolsly MCP Server
        </h1>
        <p className="text-base text-muted-foreground">
          Expose Toolsly&apos;s developer utilities directly to AI assistants and agents over{" "}
          <code className="rounded bg-muted px-1.5 py-0.5 text-sm">HTTP JSON-RPC 2.0</code> or{" "}
          <code className="rounded bg-muted px-1.5 py-0.5 text-sm">stdio</code>.
        </p>
        <div className="flex flex-wrap gap-3 pt-2 text-sm">
          <Link
            href="/api/mcp"
            className="rounded-md border border-border bg-card px-3 py-1.5 font-medium hover:bg-muted"
          >
            GET /api/mcp
          </Link>
          <Link
            href="/tools"
            className="rounded-md border border-border bg-card px-3 py-1.5 font-medium hover:bg-muted"
          >
            Browse All Tools
          </Link>
        </div>
      </div>

      <section className="mt-10 space-y-4">
        <h2 className="text-xl font-semibold">1. Remote HTTP Endpoint</h2>
        <p className="text-sm text-muted-foreground">
          Send JSON-RPC 2.0 <code className="rounded bg-muted px-1 py-0.5">POST</code> requests
          to <code className="rounded bg-muted px-1 py-0.5">{httpUrl}</code>.
        </p>
        <pre className="overflow-x-auto rounded-lg border border-border bg-muted/50 p-4 text-xs leading-relaxed">
          <code>{clientConfigExample}</code>
        </pre>
      </section>

      <section className="mt-10 space-y-4">
        <h2 className="text-xl font-semibold">2. Local Stdio Server</h2>
        <p className="text-sm text-muted-foreground">
          Run the local stdio server from the repository root for desktop MCP clients:
        </p>
        <pre className="overflow-x-auto rounded-lg border border-border bg-muted/50 p-4 text-xs leading-relaxed">
          <code>{stdioConfigExample}</code>
        </pre>
      </section>

      <section className="mt-10 space-y-4">
        <h2 className="text-xl font-semibold">3. Example Request</h2>
        <pre className="overflow-x-auto rounded-lg border border-border bg-muted/50 p-4 text-xs leading-relaxed">
          <code>{curlExample}</code>
        </pre>
      </section>

      <section className="mt-10 space-y-4">
        <h2 className="text-xl font-semibold">
          Available MCP Tools ({mcpTools.length})
        </h2>
        <div className="divide-y divide-border rounded-lg border border-border">
          {mcpTools.map((tool) => (
            <div key={tool.name} className="p-4">
              <div className="flex items-center justify-between gap-2">
                <code className="text-sm font-semibold text-foreground">{tool.name}</code>
                {tool.inputSchema.required && tool.inputSchema.required.length > 0 && (
                  <span className="text-xs text-muted-foreground">
                    Required: {tool.inputSchema.required.join(", ")}
                  </span>
                )}
              </div>
              <p className="mt-1 text-sm text-muted-foreground">{tool.description}</p>
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}
