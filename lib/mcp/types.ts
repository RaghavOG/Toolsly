export type JsonSchemaProperty = {
  type: "string" | "number" | "boolean" | "object" | "array";
  description?: string;
  enum?: string[];
  default?: unknown;
};

export type McpToolInputSchema = {
  type: "object";
  properties: Record<string, JsonSchemaProperty>;
  required?: string[];
};

export type McpToolDefinition = {
  name: string;
  description: string;
  inputSchema: McpToolInputSchema;
};

export type McpTextContent = {
  type: "text";
  text: string;
};

export type McpToolCallResult = {
  content: McpTextContent[];
  isError?: boolean;
};

export type McpToolHandler = (
  args: Record<string, unknown>,
) => Promise<McpToolCallResult> | McpToolCallResult;

export type McpRegisteredTool = McpToolDefinition & {
  handler: McpToolHandler;
};

export type JsonRpcId = string | number | null;

export type JsonRpcRequest = {
  jsonrpc: "2.0";
  id?: JsonRpcId;
  method: string;
  params?: Record<string, unknown>;
};

export type JsonRpcResponse = {
  jsonrpc: "2.0";
  id: JsonRpcId;
  result?: unknown;
  error?: {
    code: number;
    message: string;
    data?: unknown;
  };
};
