import { LegalDocumentView } from "@/components/legal/LegalDocumentView";
import { getLegalConfig } from "@/lib/legal/settings";

export const dynamic = "force-dynamic";

export default async function PrivacyPage() {
  const legal = await getLegalConfig();

  return (
    <LegalDocumentView
      kind="privacy"
      title={legal.privacyTitle}
      effectiveDate={legal.privacyEffectiveDate}
      body={legal.privacyBody}
    />
  );
}
