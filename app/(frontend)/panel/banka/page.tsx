import { BankAccountForm } from "@/components/admin/bank-account-form";
import { ManagementShell } from "@/components/admin/management-shell";
import { PanelPageHeader } from "@/components/admin/panel-ui";
import { requireAdminUser } from "@/lib/admin/data";
import { getPageAdminRecords } from "@/lib/admin/page-data";
import { PANEL_ROUTE_ACCESS } from "@/lib/auth/panel-access";
import { parseEftGuidance } from "@/lib/eft-guidance";

export const dynamic = "force-dynamic";

export default async function BankAccountPage() {
  const user = await requireAdminUser(PANEL_ROUTE_ACCESS.bank);
  const record = (await getPageAdminRecords()).find((page) => page.slug === "eft-havale-bilgileri");
  const account = parseEftGuidance("", (record?.translations.tr.content || "").split(/\r?\n/)).accounts[0];

  return (
    <ManagementShell currentPath="/panel/banka" name={user.name || user.email} role={user.role}>
      <div className="space-y-6">
        <PanelPageHeader description="Bağışçıların ödeme sayfasında göreceği hesap bilgileri." eyebrow="Ödeme" title="Banka / IBAN" />
        <BankAccountForm account={{ bankName: account?.bankName || "", accountHolder: account?.accountHolder || "", iban: account?.iban || "" }} />
      </div>
    </ManagementShell>
  );
}
