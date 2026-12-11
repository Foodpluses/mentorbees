import { LegalDocumentView } from "@/components/legal/LegalDocumentView";
import { getLegalConfig } from "@/lib/legal/settings";

export const dynamic = "force-dynamic";

export default async function TermsPage() {
  const legal = await getLegalConfig();

  return (
    <LegalDocumentView
      kind="terms"
      title={legal.termsTitle}
      effectiveDate={legal.termsEffectiveDate}
      body={legal.termsBody}
    />
  );
}
