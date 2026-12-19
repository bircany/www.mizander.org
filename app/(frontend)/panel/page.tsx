import { redirect } from "next/navigation";

import { requireAdminUser } from "@/lib/admin/data";
import { PANEL_ROUTE_ACCESS } from "@/lib/auth/panel-access";

export const dynamic = "force-dynamic";

export default async function PanelHomePage() {
  const user = await requireAdminUser(PANEL_ROUTE_ACCESS.dashboard);
  redirect(user.role === "admin" ? "/panel/ozet" : "/panel/kurban/yukle");
}
