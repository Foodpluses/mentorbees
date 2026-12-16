import { HowItWorksExperience } from "@/components/landing/HowItWorksExperience";
import { getHowItWorksConfig } from "@/lib/landing/how-it-works-settings";

export const dynamic = "force-dynamic";

export default async function HowItWorksPage() {
  const config = await getHowItWorksConfig();
  return <HowItWorksExperience config={config} />;
}
