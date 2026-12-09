import { AdminSectionHeader } from "@/components/admin/AdminForm";
import { PaymentSettingsForm } from "@/components/admin/PaymentSettingsForm";
import { requireAdmin } from "@/lib/admin";
import {
  getPaymentConfig,
  toPublicPaymentConfig,
} from "@/lib/payments/settings";

export const dynamic = "force-dynamic";

export default async function AdminPaymentSettingsPage() {
  await requireAdmin();
  const config = toPublicPaymentConfig(await getPaymentConfig());

  return (
    <div className="space-y-6">
      <AdminSectionHeader
        title="Payment gateways"
        description="Enable Stripe or Paystack, store test and live credentials, and choose which mode is active for checkout."
      />
      <PaymentSettingsForm config={config} />
    </div>
  );
}
