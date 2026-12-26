import { llmsTxt } from "@/lib/seo/llms";

export function GET() {
  return new Response(llmsTxt(false), { headers: { "Content-Type": "text/markdown; charset=utf-8" } });
}
