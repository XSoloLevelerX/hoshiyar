import { LanguageSchema } from "@/core";
import { EmbedApp } from "@/components/EmbedApp";
import { DEFAULT_LANGUAGE } from "@/i18n";

export const dynamic = "force-dynamic";

export default async function EmbedPage({ searchParams }: { searchParams: Promise<{ language?: string }> }) {
  const params = await searchParams;
  const parsed = LanguageSchema.safeParse(params.language);
  return <EmbedApp language={parsed.success ? parsed.data : DEFAULT_LANGUAGE} />;
}
