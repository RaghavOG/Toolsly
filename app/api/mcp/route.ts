import { NextRequest, NextResponse } from "next/server";
import { handleMcpRequest, MCP_SERVER_INFO } from "@/lib/mcp/handler";
import { mcpTools } from "@/lib/mcp/tools";
import type { JsonRpcRequest } from "@/lib/mcp/types";

export const runtime = "nodejs";

export async function GET() {
  return NextResponse.json({
    ...MCP_SERVER_INFO,
    protocol: "mcp-jsonrpc-2.0",
    endpoint: "/api/mcp",
    toolsCount: mcpTools.length,
    tools: mcpTools.map((t) => ({ name: t.name, description: t.description })),
  });
}

export async function POST(request: NextRequest) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      {
        jsonrpc: "2.0",
        id: null,
        error: { code: -32700, message: "Parse error: invalid JSON" },
      },
      { status: 400 },
    );
  }

  if (Array.isArray(body)) {
    const responses = (
      await Promise.all(body.map((item) => handleMcpRequest(item as JsonRpcRequest)))
    ).filter((res) => res !== null);
    return NextResponse.json(responses);
  }

  if (!body || typeof body !== "object" || (body as JsonRpcRequest).jsonrpc !== "2.0") {
    return NextResponse.json(
      {
        jsonrpc: "2.0",
        id: null,
        error: { code: -32600, message: "Invalid Request: expected JSON-RPC 2.0" },
      },
      { status: 400 },
    );
  }

  const response = await handleMcpRequest(body as JsonRpcRequest);
  if (response === null) {
    return new NextResponse(null, { status: 204 });
  }

  return NextResponse.json(response);
}
