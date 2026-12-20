import type { Metadata } from "next";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { BRAND } from "@/config/brand";
import { ADMIN_COOKIE_NAME, isAdminAuthenticated } from "@/modules/auth/session";
import { getCardRepository, isUsingLocalStorage } from "@/modules/cards/compose";
import { logServerError } from "@/lib/logger";
import { getBaseUrl } from "@/lib/utils";
import { AdminLogin } from "@/components/admin/admin-login";
import { AdminDashboard } from "@/components/admin/admin-dashboard";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: `Admin | ${BRAND.name}`,
  robots: { index: false, follow: false },
};

async function signOut() {
  "use server";
  (await cookies()).delete(ADMIN_COOKIE_NAME);
  redirect("/admin");
}

export default async function AdminPage() {
  const authenticated = await isAdminAuthenticated();
  if (!authenticated) {
    return <AdminLogin />;
  }

  let cards;
  try {
    const repo = getCardRepository();
    cards = await repo.list();
  } catch (error) {
    logServerError("AdminPage.list", error);
    return (
      <main className="flex min-h-screen items-center justify-center bg-[var(--bg)] px-6 py-12 text-[var(--ink)]">
        <div className="w-full max-w-md rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 shadow-sm">
          <h1 className="text-lg font-semibold tracking-tight">Unable to load cards</h1>
          <p className="mt-2 text-sm leading-relaxed text-[var(--muted)]">
            The admin session is active, but the server could not connect to Convex. Make sure{" "}
            <code className="rounded bg-[var(--bg)] px-1 py-0.5 text-xs text-[var(--ink)]">
              NEXT_PUBLIC_CONVEX_URL
            </code>{" "}
            and{" "}
            <code className="rounded bg-[var(--bg)] px-1 py-0.5 text-xs text-[var(--ink)]">
              CONVEX_ADMIN_SECRET
            </code>{" "}
            in Vercel match your Convex Production Environment Variables.
          </p>
          <div className="mt-6 flex items-center gap-3">
            <a
              href="/admin"
              className="inline-flex h-10 items-center justify-center rounded-lg bg-[var(--ink)] px-4 text-sm font-medium text-[var(--surface)] transition hover:opacity-90"
            >
              Try again
            </a>
            <form action={signOut}>
              <button
                type="submit"
                className="inline-flex h-10 items-center justify-center rounded-lg border border-[var(--border)] bg-transparent px-4 text-sm font-medium text-[var(--ink)] transition hover:bg-[var(--bg)]"
              >
                Sign out
              </button>
            </form>
          </div>
        </div>
      </main>
    );
  }

  return (
    <AdminDashboard
      initialCards={cards}
      initialBaseUrl={getBaseUrl()}
      isLocalDevStorage={isUsingLocalStorage()}
    />
  );
}
