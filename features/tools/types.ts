export type ToolCategoryId =
  | "developer"
  | "text"
  | "encoding"
  | "security"
  | "productivity";

export type ToolInputType = "text" | "file" | "none";
export type ToolOutputType = "text" | "json" | "none";
export type ToolExecutionMode = "sync" | "async" | "worker";

export type ToolDefinition = {
  id: string;
  slug: string;
  name: string;
  description: string;
  category: ToolCategoryId;
  tags: string[];
  keywords: string[];
  inputType: ToolInputType;
  outputType: ToolOutputType;
  executionMode: ToolExecutionMode;
  supportsFileDrop: boolean;
  supportsCopy: boolean;
  supportsDownload: boolean;
  featured: boolean;
  status: "available" | "coming-soon";
};

export type ToolCategory = {
  id: ToolCategoryId;
  name: string;
  description: string;
};
