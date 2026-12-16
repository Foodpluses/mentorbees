import { Suspense } from "react";
import { AdminSectionHeader } from "@/components/admin/AdminForm";
import { HowItWorksEditor } from "@/components/admin/HowItWorksEditor";
import { ToastFromQuery } from "@/components/ui/ToastFromQuery";
import { requireAdmin } from "@/lib/admin";
import { getHowItWorksConfig } from "@/lib/landing/how-it-works-settings";
import {
  resetHowItWorksSettings,
  saveHowItWorksSettings,
} from "./actions";

export const dynamic = "force-dynamic";

export default async function AdminHowItWorksPage() {
  await requireAdmin();
  const config = await getHowItWorksConfig();

  return (
    <div className="space-y-6">
      <Suspense fallback={null}>
        <ToastFromQuery flags={["saved", "reset"]} />
      </Suspense>

      <AdminSectionHeader
        title="How it works page"
        description="Edit each section in tabs. Upload images with live thumbnails — changes go live on save."
      />

      <HowItWorksEditor
        config={config}
        saveAction={saveHowItWorksSettings}
        resetAction={resetHowItWorksSettings}
      />
    </div>
  );
}
