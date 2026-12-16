import { Suspense } from "react";
import { AdminSectionHeader } from "@/components/admin/AdminForm";
import { LandingHeroEditor } from "@/components/admin/LandingHeroEditor";
import { ToastFromQuery } from "@/components/ui/ToastFromQuery";
import { requireAdmin } from "@/lib/admin";
import {
  defaultLandingHeroConfig,
  getLandingHeroConfig,
} from "@/lib/landing/hero-settings";
import {
  resetLandingHeroSettings,
  saveLandingHeroSettings,
} from "./actions";

export const dynamic = "force-dynamic";

export default async function AdminLandingHeroPage() {
  await requireAdmin();
  const config = await getLandingHeroConfig();
  const defaults = defaultLandingHeroConfig();
  const slides = Array.from({ length: 5 }, (_, i) => {
    return (
      config.slides[i] ||
      defaults.slides[i] || {
        imageUrl: "",
        badge: "",
        title: "",
        caption: "",
      }
    );
  });

  return (
    <div className="space-y-6">
      <Suspense fallback={null}>
        <ToastFromQuery flags={["saved", "reset"]} />
      </Suspense>

      <AdminSectionHeader
        title="Landing hero & slides"
        description="Edit hero copy and upload the 5 rotating education photographs — thumbnails update as you upload."
      />

      <LandingHeroEditor
        config={config}
        slides={slides}
        saveAction={saveLandingHeroSettings}
        resetAction={resetLandingHeroSettings}
      />
    </div>
  );
}
