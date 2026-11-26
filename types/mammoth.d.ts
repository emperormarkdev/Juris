declare module "mammoth" {
  export interface ExtractResult {
    value: string;
    messages: Array<{ type: string; message: string }>;
  }

  export function extractRawText(input: { buffer: Buffer }): Promise<ExtractResult>;
  export function convertToHtml(input: { buffer: Buffer }): Promise<ExtractResult>;
}
