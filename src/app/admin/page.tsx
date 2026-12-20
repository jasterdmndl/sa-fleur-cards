import type { Metadata } from "next";
import { BRAND } from "@/config/brand";
import { isAdminAuthenticated } from "@/modules/auth/session";
import { getCardRepository, isUsingLocalStorage } from "@/modules/cards/compose";
import { getBaseUrl } from "@/lib/utils";
import { AdminLogin } from "@/components/admin/admin-login";
import { AdminDashboard } from "@/components/admin/admin-dashboard";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: `Admin | ${BRAND.name}`,
  robots: { index: false, follow: false },
};

export default async function AdminPage() {
  const authenticated = await isAdminAuthenticated();
  if (!authenticated) {
    return <AdminLogin />;
  }

  const repo = getCardRepository();
  const cards = await repo.list();
  return (
    <AdminDashboard
      initialCards={cards}
      initialBaseUrl={getBaseUrl()}
      isLocalDevStorage={isUsingLocalStorage()}
    />
  );
}
