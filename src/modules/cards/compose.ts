import type { CardRepository } from "./ports/card-repository";
import { ConvexCardRepository } from "./adapters/convex-card-repository";
import { LocalCardRepository } from "./adapters/local-card-repository";

let cachedRepository: CardRepository | null = null;

export function getCardRepository(): CardRepository {
  if (cachedRepository) {
    return cachedRepository;
  }

  const convexUrl = process.env.NEXT_PUBLIC_CONVEX_URL?.trim();
  if (convexUrl) {
    const adminSecret = process.env.CONVEX_ADMIN_SECRET?.trim() ?? "";
    cachedRepository = new ConvexCardRepository(convexUrl, adminSecret);
    return cachedRepository;
  }

  if (process.env.NODE_ENV === "production") {
    throw new Error(
      "NEXT_PUBLIC_CONVEX_URL is required in production. Configure Convex env vars before deploying."
    );
  }

  cachedRepository = new LocalCardRepository();
  return cachedRepository;
}

export function isUsingLocalStorage(): boolean {
  return !process.env.NEXT_PUBLIC_CONVEX_URL?.trim();
}
