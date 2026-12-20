"use client";

import { useEffect, useMemo, useRef, useState, type ChangeEvent, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Check,
  Copy,
  ExternalLink,
  LogOut,
  Pencil,
  Plus,
  QrCode,
  Search,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import {
  BOUQUET_PRESETS,
  BRAND,
  CARD_THEME_LIST,
  CARD_THEMES,
  DEFAULT_BOUQUET_PRESET_ID,
  getBouquetPresetById,
} from "@/config/brand";
import type { CardTheme, FlowerCard } from "@/modules/cards/domain/types";
import { MAX_PHOTOS } from "@/modules/cards/domain/validation";
import { ThemeToggle } from "@/components/theme-toggle";
import { QrExportDialog } from "@/components/admin/qr-export-dialog";
import { formatShortDate } from "@/lib/utils";

interface AdminDashboardProps {
  initialCards: FlowerCard[];
  initialBaseUrl: string;
  isLocalDevStorage: boolean;
}

interface CardFormState {
  recipientName: string;
  senderName: string;
  occasionTitle: string;
  specialDate: string;
  message: string;
  theme: CardTheme;
  bouquetPreset: string;
  spotifyUrl: string;
}

interface ExistingPhotoItem {
  ref: string;
  url: string;
  caption: string;
}

interface PendingPhotoItem {
  file: File;
  previewUrl: string;
  caption: string;
}

const EMPTY_FORM: CardFormState = {
  recipientName: "",
  senderName: "",
  occasionTitle: "",
  specialDate: "",
  message: "",
  theme: "cream",
  bouquetPreset: DEFAULT_BOUQUET_PRESET_ID,
  spotifyUrl: "",
};

export function AdminDashboard({
  initialCards,
  initialBaseUrl,
  isLocalDevStorage,
}: AdminDashboardProps) {
  const router = useRouter();
  const [cards, setCards] = useState<FlowerCard[]>(initialCards);
  const [baseUrl, setBaseUrl] = useState(initialBaseUrl);
  const [query, setQuery] = useState("");
  const [editingCard, setEditingCard] = useState<FlowerCard | null>(null);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [form, setForm] = useState<CardFormState>(EMPTY_FORM);
  const [bouquetPhotoFile, setBouquetPhotoFile] = useState<File | null>(null);
  const [bouquetPhotoPreview, setBouquetPhotoPreview] = useState<string | null>(null);
  const [removeBouquetPhoto, setRemoveBouquetPhoto] = useState(false);
  const [existingPhotos, setExistingPhotos] = useState<ExistingPhotoItem[]>([]);
  const [newPhotos, setNewPhotos] = useState<PendingPhotoItem[]>([]);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [banner, setBanner] = useState<{ kind: "success" | "error"; text: string } | null>(null);
  const [qrCard, setQrCard] = useState<FlowerCard | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const bouquetInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (typeof window !== "undefined" && !process.env.NEXT_PUBLIC_SITE_URL) {
      setBaseUrl(window.location.origin);
    }
  }, []);

  function revokePending(items: PendingPhotoItem[]) {
    for (const item of items) {
      URL.revokeObjectURL(item.previewUrl);
    }
  }

  function revokeBouquetPreview(url: string | null) {
    if (url && url.startsWith("blob:")) {
      URL.revokeObjectURL(url);
    }
  }

  const filteredCards = useMemo(() => {
    const trimmed = query.trim().toLowerCase();
    if (!trimmed) return cards;
    return cards.filter(
      (card) =>
        card.recipientName.toLowerCase().includes(trimmed) ||
        card.senderName.toLowerCase().includes(trimmed) ||
        card.slug.toLowerCase().includes(trimmed)
    );
  }, [cards, query]);

  const totalViews = useMemo(
    () => cards.reduce((sum, card) => sum + card.views, 0),
    [cards]
  );

  const totalSelectedPhotos = existingPhotos.length + newPhotos.length;

  function openCreateForm() {
    revokePending(newPhotos);
    revokeBouquetPreview(bouquetPhotoPreview);
    setEditingCard(null);
    setForm(EMPTY_FORM);
    setBouquetPhotoFile(null);
    setBouquetPhotoPreview(null);
    setRemoveBouquetPhoto(false);
    setExistingPhotos([]);
    setNewPhotos([]);
    setFormError(null);
    setIsFormOpen(true);
  }

  function openEditForm(card: FlowerCard) {
    revokePending(newPhotos);
    revokeBouquetPreview(bouquetPhotoPreview);
    setEditingCard(card);
    setForm({
      recipientName: card.recipientName,
      senderName: card.senderName,
      occasionTitle: card.occasionTitle ?? "",
      specialDate: card.specialDate ?? "",
      message: card.message,
      theme: card.theme,
      bouquetPreset: card.bouquetPreset,
      spotifyUrl: card.spotifyUrl ?? "",
    });
    setBouquetPhotoFile(null);
    setBouquetPhotoPreview(card.bouquetPhotoRef ? card.bouquetImageUrl : null);
    setRemoveBouquetPhoto(false);
    const combined: ExistingPhotoItem[] = card.photoRefs.map((ref, idx) => ({
      ref,
      url: card.photoUrls[idx] ?? `/api/uploads/${ref}`,
      caption: card.photoCaptions[idx] ?? "",
    }));
    setExistingPhotos(combined);
    setNewPhotos([]);
    setFormError(null);
    setIsFormOpen(true);
  }

  function closeForm() {
    revokePending(newPhotos);
    revokeBouquetPreview(bouquetPhotoPreview);
    setIsFormOpen(false);
    setEditingCard(null);
    setBouquetPhotoFile(null);
    setBouquetPhotoPreview(null);
    setRemoveBouquetPhoto(false);
    setExistingPhotos([]);
    setNewPhotos([]);
    setFormError(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
    if (bouquetInputRef.current) bouquetInputRef.current.value = "";
  }

  function handleBouquetPhotoChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0] ?? null;
    if (!file) return;
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      setFormError("Bouquet photo must be a JPEG, PNG, or WebP image.");
      event.target.value = "";
      return;
    }
    if (file.size > 4 * 1024 * 1024) {
      setFormError("Bouquet photo must be 4 MB or smaller.");
      event.target.value = "";
      return;
    }
    setFormError(null);
    revokeBouquetPreview(bouquetPhotoPreview);
    setBouquetPhotoFile(file);
    setBouquetPhotoPreview(URL.createObjectURL(file));
    setRemoveBouquetPhoto(false);
    setForm((prev) => ({ ...prev, bouquetPreset: "custom" }));
    event.target.value = "";
  }

  function selectPresetBouquet(presetId: string) {
    revokeBouquetPreview(bouquetPhotoPreview);
    setBouquetPhotoFile(null);
    setBouquetPhotoPreview(null);
    setRemoveBouquetPhoto(true);
    setForm((prev) => ({ ...prev, bouquetPreset: presetId }));
  }

  function handlePhotosChange(event: ChangeEvent<HTMLInputElement>) {
    const selected = Array.from(event.target.files ?? []);
    if (selected.length === 0) return;

    const remainingSlots = MAX_PHOTOS - (existingPhotos.length + newPhotos.length);
    if (selected.length > remainingSlots) {
      setFormError(`You can attach up to ${MAX_PHOTOS} polaroid photos per card.`);
      event.target.value = "";
      return;
    }

    const accepted: PendingPhotoItem[] = [];
    for (const file of selected) {
      if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
        setFormError("Each photo must be a JPEG, PNG, or WebP image.");
        event.target.value = "";
        return;
      }
      if (file.size > 4 * 1024 * 1024) {
        setFormError("Each photo must be 4 MB or smaller.");
        event.target.value = "";
        return;
      }
      accepted.push({ file, previewUrl: URL.createObjectURL(file), caption: "" });
    }

    setFormError(null);
    setNewPhotos((prev) => [...prev, ...accepted]);
    event.target.value = "";
  }

  function removeExistingPhoto(ref: string) {
    setExistingPhotos((prev) => prev.filter((item) => item.ref !== ref));
  }

  function removeNewPhoto(previewUrl: string) {
    setNewPhotos((prev) => {
      const target = prev.find((item) => item.previewUrl === previewUrl);
      if (target) URL.revokeObjectURL(target.previewUrl);
      return prev.filter((item) => item.previewUrl !== previewUrl);
    });
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError(null);
    setSaving(true);

    try {
      const formData = new FormData();
      formData.set("recipientName", form.recipientName);
      formData.set("senderName", form.senderName);
      formData.set("occasionTitle", form.occasionTitle);
      formData.set("specialDate", form.specialDate);
      formData.set("message", form.message);
      formData.set("theme", form.theme);
      formData.set("bouquetPreset", form.bouquetPreset);
      formData.set("spotifyUrl", form.spotifyUrl);

      const allCaptions = [
        ...existingPhotos.map((item) => item.caption),
        ...newPhotos.map((item) => item.caption),
      ];
      formData.set("photoCaptions", JSON.stringify(allCaptions));

      if (bouquetPhotoFile) {
        formData.set("bouquetPhoto", bouquetPhotoFile);
      }
      if (editingCard) {
        formData.set("removeBouquetPhoto", String(removeBouquetPhoto));
        formData.set(
          "keepPhotoRefs",
          JSON.stringify(existingPhotos.map((item) => item.ref))
        );
      }

      for (const item of newPhotos) {
        formData.append("photos", item.file);
      }

      const url = editingCard
        ? `/api/admin/cards/${encodeURIComponent(editingCard.id)}`
        : "/api/admin/cards";
      const response = await fetch(url, {
        method: editingCard ? "PATCH" : "POST",
        body: formData,
      });

      const payload = (await response.json().catch(() => ({}))) as {
        card?: FlowerCard;
        error?: string;
      };

      if (!response.ok || !payload.card) {
        setFormError(payload.error ?? "Could not save card. Please check your entries.");
        return;
      }

      const savedCard = payload.card;
      if (editingCard) {
        setCards((prev) => prev.map((item) => (item.id === savedCard.id ? savedCard : item)));
        setBanner({ kind: "success", text: `Updated card for ${savedCard.recipientName}.` });
      } else {
        setCards((prev) => [savedCard, ...prev]);
        setBanner({ kind: "success", text: `Created card for ${savedCard.recipientName}.` });
        setQrCard(savedCard);
      }
      closeForm();
    } catch {
      setFormError("Network error while saving the card.");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(card: FlowerCard) {
    setDeletingId(card.id);
    try {
      const response = await fetch(`/api/admin/cards/${encodeURIComponent(card.id)}`, {
        method: "DELETE",
      });
      if (!response.ok) {
        const payload = (await response.json().catch(() => ({}))) as { error?: string };
        setBanner({ kind: "error", text: payload.error ?? "Failed to delete card." });
        return;
      }
      setCards((prev) => prev.filter((item) => item.id !== card.id));
      setConfirmDeleteId(null);
      setBanner({ kind: "success", text: `Deleted card for ${card.recipientName}.` });
    } catch {
      setBanner({ kind: "error", text: "Network error while deleting card." });
    } finally {
      setDeletingId(null);
    }
  }

  async function handleCopyLink(card: FlowerCard) {
    const url = `${baseUrl}/c/${card.slug}`;
    try {
      await navigator.clipboard.writeText(url);
      setCopiedId(card.id);
      setTimeout(() => setCopiedId((curr) => (curr === card.id ? null : curr)), 2000);
    } catch {
      setBanner({ kind: "error", text: "Could not copy link. Open the QR dialog to copy manually." });
    }
  }

  async function handleLogout() {
    await fetch("/api/admin/logout", { method: "POST" });
    router.refresh();
  }

  return (
    <div className="min-h-screen bg-[var(--bg)] text-[var(--ink)]">
      <header className="sticky top-0 z-20 border-b border-[var(--line)] bg-[var(--bg)]/95">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-5 py-4 sm:px-6">
          <div className="flex items-center gap-4">
            <Link
              href="/"
              className="font-[family-name:var(--font-heading)] text-xl font-bold tracking-tight text-[var(--ink)]"
            >
              {BRAND.shortName}
            </Link>
            <span className="hidden text-sm text-[var(--ink-muted)] sm:inline">Cards Admin</span>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex h-10 items-center gap-1.5 rounded-full border border-[var(--line)] px-4 text-xs font-medium text-[var(--ink)] transition-colors hover:bg-[var(--surface-muted)]"
            >
              <LogOut className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
              <span className="hidden sm:inline">Sign out</span>
            </button>
            <ThemeToggle />
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-5 py-8 sm:px-6 sm:py-12">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="font-[family-name:var(--font-heading)] text-3xl font-semibold tracking-tight text-[var(--ink)]">
              Bouquet cards
            </h1>
            <p className="mt-1.5 text-sm text-[var(--ink-muted)]">
              <span className="tabular-nums font-medium text-[var(--ink)]">{cards.length}</span>{" "}
              {cards.length === 1 ? "card" : "cards"} created ·{" "}
              <span className="tabular-nums font-medium text-[var(--ink)]">{totalViews}</span> total
              scans
            </p>
          </div>

          <button
            type="button"
            onClick={openCreateForm}
            className="inline-flex h-11 items-center justify-center gap-2 rounded-full bg-[var(--ink)] px-5 text-sm font-medium text-[var(--bg)] transition-opacity hover:opacity-90"
          >
            <Plus className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
            New card
          </button>
        </div>

        {isLocalDevStorage ? (
          <div className="mt-6 rounded-xl border border-[var(--line)] bg-[var(--surface)] px-4 py-3 text-xs leading-relaxed text-[var(--ink-muted)]">
            Running in local dev storage (<code className="text-[var(--ink)]">.local-data/</code>).
            Set <code className="text-[var(--ink)]">NEXT_PUBLIC_CONVEX_URL</code> and{" "}
            <code className="text-[var(--ink)]">CONVEX_ADMIN_SECRET</code> before deploying to
            Vercel.
          </div>
        ) : null}

        {banner ? (
          <div
            role="status"
            className={`mt-5 flex items-center justify-between gap-4 rounded-xl border px-4 py-3 text-sm ${
              banner.kind === "success"
                ? "border-[var(--success)]/30 bg-[var(--success-bg)] text-[var(--success)]"
                : "border-[var(--danger)]/30 bg-[var(--danger-bg)] text-[var(--danger)]"
            }`}
          >
            <span>{banner.text}</span>
            <button
              type="button"
              onClick={() => setBanner(null)}
              aria-label="Dismiss notification"
              className="shrink-0 opacity-80 hover:opacity-100"
            >
              <X className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
            </button>
          </div>
        ) : null}

        {isFormOpen ? (
          <section
            aria-label={editingCard ? "Edit bouquet card" : "Create new bouquet card"}
            className="mt-8 rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-5 sm:p-8"
          >
            <div className="flex items-center justify-between gap-4 border-b border-[var(--line)] pb-4">
              <h2 className="font-[family-name:var(--font-heading)] text-xl font-semibold text-[var(--ink)]">
                {editingCard ? `Edit card for ${editingCard.recipientName}` : "Create new card"}
              </h2>
              <button
                type="button"
                onClick={closeForm}
                aria-label="Close card form"
                className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[var(--line)] bg-[var(--bg)] text-[var(--ink)] transition-colors hover:bg-[var(--surface-muted)]"
              >
                <X className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="mt-6 space-y-6">
              <fieldset className="space-y-3">
                <legend className="text-sm font-medium text-[var(--ink)]">
                  Ordered bouquet shown on scan
                </legend>
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-5">
                  {BOUQUET_PRESETS.map((preset) => {
                    const selected = !bouquetPhotoPreview && form.bouquetPreset === preset.id;
                    return (
                      <button
                        key={preset.id}
                        type="button"
                        onClick={() => selectPresetBouquet(preset.id)}
                        aria-pressed={selected}
                        className={`overflow-hidden rounded-xl border text-left transition-colors ${
                          selected
                            ? "border-[var(--ink)] ring-1 ring-[var(--ink)] bg-[var(--bg)]"
                            : "border-[var(--line)] bg-[var(--bg)]/60 hover:bg-[var(--bg)]"
                        }`}
                      >
                        <div className="aspect-square w-full overflow-hidden bg-[var(--surface-muted)]">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={preset.imageUrl}
                            alt={preset.name}
                            className={
                              preset.id === "pixel-bouquet"
                                ? "pixelated h-full w-full object-contain p-3"
                                : "h-full w-full object-cover"
                            }
                          />
                        </div>
                        <span className="block truncate px-2.5 py-2 text-xs font-medium text-[var(--ink)]">
                          {preset.name}
                        </span>
                      </button>
                    );
                  })}
                </div>

                <div className="flex flex-wrap items-center gap-3 pt-1">
                  {bouquetPhotoPreview ? (
                    <div className="relative h-16 w-16 overflow-hidden rounded-lg border border-[var(--ink)]">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={bouquetPhotoPreview}
                        alt="Custom ordered bouquet preview"
                        className="h-full w-full object-cover"
                      />
                    </div>
                  ) : null}

                  <label
                    htmlFor="bouquetPhotoUpload"
                    className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-full border border-[var(--line)] bg-[var(--bg)] px-4 text-xs font-medium text-[var(--ink)] transition-colors hover:bg-[var(--surface-muted)]"
                  >
                    <Upload className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                    {bouquetPhotoPreview ? "Replace custom bouquet photo" : "Upload custom bouquet photo"}
                  </label>
                  <input
                    ref={bouquetInputRef}
                    id="bouquetPhotoUpload"
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    onChange={handleBouquetPhotoChange}
                    className="sr-only"
                  />
                  {bouquetPhotoPreview ? (
                    <button
                      type="button"
                      onClick={() => selectPresetBouquet(DEFAULT_BOUQUET_PRESET_ID)}
                      className="text-xs font-medium text-[var(--danger)] underline"
                    >
                      Use preset instead
                    </button>
                  ) : null}
                </div>
              </fieldset>

              <div className="grid gap-5 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <label htmlFor="recipientName" className="block text-sm font-medium text-[var(--ink)]">
                    Recipient name
                  </label>
                  <input
                    id="recipientName"
                    required
                    maxLength={80}
                    value={form.recipientName}
                    onChange={(event) =>
                      setForm((prev) => ({ ...prev, recipientName: event.target.value }))
                    }
                    placeholder="e.g. Clara"
                    className="h-11 w-full rounded-xl border border-[var(--line)] bg-[var(--bg)] px-3.5 text-sm text-[var(--ink)]"
                  />
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="senderName" className="block text-sm font-medium text-[var(--ink)]">
                    Sender name
                  </label>
                  <input
                    id="senderName"
                    required
                    maxLength={80}
                    value={form.senderName}
                    onChange={(event) =>
                      setForm((prev) => ({ ...prev, senderName: event.target.value }))
                    }
                    placeholder="e.g. Mateo"
                    className="h-11 w-full rounded-xl border border-[var(--line)] bg-[var(--bg)] px-3.5 text-sm text-[var(--ink)]"
                  />
                </div>
              </div>

              <div className="grid gap-5 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <label htmlFor="occasionTitle" className="block text-sm font-medium text-[var(--ink)]">
                    Occasion title <span className="font-normal text-[var(--ink-muted)]">(optional)</span>
                  </label>
                  <input
                    id="occasionTitle"
                    maxLength={80}
                    value={form.occasionTitle}
                    onChange={(event) =>
                      setForm((prev) => ({ ...prev, occasionTitle: event.target.value }))
                    }
                    placeholder="e.g. Our 2nd Anniversary"
                    className="h-11 w-full rounded-xl border border-[var(--line)] bg-[var(--bg)] px-3.5 text-sm text-[var(--ink)]"
                  />
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="specialDate" className="block text-sm font-medium text-[var(--ink)]">
                    Special date postmark <span className="font-normal text-[var(--ink-muted)]">(optional)</span>
                  </label>
                  <input
                    id="specialDate"
                    maxLength={40}
                    value={form.specialDate}
                    onChange={(event) =>
                      setForm((prev) => ({ ...prev, specialDate: event.target.value }))
                    }
                    placeholder="e.g. February 14, 2026"
                    className="h-11 w-full rounded-xl border border-[var(--line)] bg-[var(--bg)] px-3.5 text-sm text-[var(--ink)]"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <div className="flex items-baseline justify-between">
                  <label htmlFor="message" className="block text-sm font-medium text-[var(--ink)]">
                    Personal message
                  </label>
                  <span className="tabular-nums text-xs text-[var(--ink-muted)]">
                    {form.message.length}/2000
                  </span>
                </div>
                <textarea
                  id="message"
                  required
                  rows={5}
                  maxLength={2000}
                  value={form.message}
                  onChange={(event) =>
                    setForm((prev) => ({ ...prev, message: event.target.value }))
                  }
                  placeholder="Write the message from the buyer..."
                  className="w-full rounded-xl border border-[var(--line)] bg-[var(--bg)] px-3.5 py-3 text-sm leading-relaxed text-[var(--ink)]"
                />
              </div>

              <fieldset className="space-y-2">
                <legend className="text-sm font-medium text-[var(--ink)]">Card theme</legend>
                <div className="grid gap-3 sm:grid-cols-3">
                  {CARD_THEME_LIST.map((themeOption) => {
                    const selected = form.theme === themeOption.id;
                    return (
                      <button
                        key={themeOption.id}
                        type="button"
                        onClick={() =>
                          setForm((prev) => ({ ...prev, theme: themeOption.id as CardTheme }))
                        }
                        aria-pressed={selected}
                        className={`flex items-start gap-3 rounded-xl border p-3.5 text-left transition-colors ${
                          selected
                            ? "border-[var(--ink)] bg-[var(--bg)]"
                            : "border-[var(--line)] bg-[var(--bg)]/60 hover:bg-[var(--bg)]"
                        }`}
                      >
                        <span
                          className="mt-0.5 h-6 w-6 shrink-0 rounded-full border"
                          style={{
                            backgroundColor: themeOption.swatch,
                            borderColor: themeOption.accentSwatch,
                          }}
                          aria-hidden="true"
                        />
                        <span>
                          <span className="block text-sm font-medium text-[var(--ink)]">
                            {themeOption.label}
                          </span>
                          <span className="mt-0.5 block text-xs leading-snug text-[var(--ink-muted)]">
                            {themeOption.description}
                          </span>
                        </span>
                      </button>
                    );
                  })}
                </div>
              </fieldset>

              <div className="space-y-1.5">
                <label htmlFor="spotifyUrl" className="block text-sm font-medium text-[var(--ink)]">
                  Spotify track, album, or playlist link{" "}
                  <span className="font-normal text-[var(--ink-muted)]">(optional)</span>
                </label>
                <input
                  id="spotifyUrl"
                  type="url"
                  value={form.spotifyUrl}
                  onChange={(event) =>
                    setForm((prev) => ({ ...prev, spotifyUrl: event.target.value }))
                  }
                  placeholder="https://open.spotify.com/track/..."
                  className="h-11 w-full rounded-xl border border-[var(--line)] bg-[var(--bg)] px-3.5 text-sm text-[var(--ink)]"
                />
                <p className="text-xs text-[var(--ink-muted)]">
                  Album cover art and title load automatically from Spotify&apos;s official oEmbed.
                </p>
              </div>

              <div className="space-y-2.5">
                <div className="flex items-baseline justify-between">
                  <label htmlFor="photoUpload" className="block text-sm font-medium text-[var(--ink)]">
                    Polaroid photos{" "}
                    <span className="font-normal text-[var(--ink-muted)]">
                      (optional, up to {MAX_PHOTOS} · JPEG/PNG/WebP, max 4 MB each)
                    </span>
                  </label>
                  <span className="tabular-nums text-xs text-[var(--ink-muted)]">
                    {totalSelectedPhotos}/{MAX_PHOTOS}
                  </span>
                </div>

                {totalSelectedPhotos > 0 ? (
                  <div className="grid gap-3 sm:grid-cols-3">
                    {existingPhotos.map((item) => (
                      <div
                        key={item.ref}
                        className="space-y-2 rounded-xl border border-[var(--line)] bg-[var(--bg)] p-2"
                      >
                        <div className="relative aspect-[4/3] w-full overflow-hidden rounded-lg">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={item.url}
                            alt="Saved card photo"
                            className="h-full w-full object-cover"
                          />
                          <button
                            type="button"
                            onClick={() => removeExistingPhoto(item.ref)}
                            aria-label="Remove saved photo"
                            className="absolute right-1.5 top-1.5 flex h-6 w-6 items-center justify-center rounded-full bg-black/70 text-white hover:bg-black"
                          >
                            <X className="h-3.5 w-3.5" strokeWidth={2} aria-hidden="true" />
                          </button>
                        </div>
                        <input
                          type="text"
                          maxLength={100}
                          value={item.caption}
                          onChange={(event) =>
                            setExistingPhotos((prev) =>
                              prev.map((photo) =>
                                photo.ref === item.ref
                                  ? { ...photo, caption: event.target.value }
                                  : photo
                              )
                            )
                          }
                          placeholder="Handwritten caption..."
                          className="h-9 w-full rounded-lg border border-[var(--line)] bg-[var(--surface)] px-2.5 text-xs text-[var(--ink)]"
                        />
                      </div>
                    ))}
                    {newPhotos.map((item) => (
                      <div
                        key={item.previewUrl}
                        className="space-y-2 rounded-xl border border-[var(--line)] bg-[var(--bg)] p-2"
                      >
                        <div className="relative aspect-[4/3] w-full overflow-hidden rounded-lg">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={item.previewUrl}
                            alt="New photo preview"
                            className="h-full w-full object-cover"
                          />
                          <button
                            type="button"
                            onClick={() => removeNewPhoto(item.previewUrl)}
                            aria-label="Remove new photo"
                            className="absolute right-1.5 top-1.5 flex h-6 w-6 items-center justify-center rounded-full bg-black/70 text-white hover:bg-black"
                          >
                            <X className="h-3.5 w-3.5" strokeWidth={2} aria-hidden="true" />
                          </button>
                        </div>
                        <input
                          type="text"
                          maxLength={100}
                          value={item.caption}
                          onChange={(event) =>
                            setNewPhotos((prev) =>
                              prev.map((photo) =>
                                photo.previewUrl === item.previewUrl
                                  ? { ...photo, caption: event.target.value }
                                  : photo
                              )
                            )
                          }
                          placeholder="Handwritten caption..."
                          className="h-9 w-full rounded-lg border border-[var(--line)] bg-[var(--surface)] px-2.5 text-xs text-[var(--ink)]"
                        />
                      </div>
                    ))}
                  </div>
                ) : null}

                {totalSelectedPhotos < MAX_PHOTOS ? (
                  <div>
                    <label
                      htmlFor="photoUpload"
                      className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-full border border-[var(--line)] bg-[var(--bg)] px-4 text-xs font-medium text-[var(--ink)] transition-colors hover:bg-[var(--surface-muted)]"
                    >
                      <Upload className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                      {totalSelectedPhotos > 0 ? "Add another photo" : "Upload photos"}
                    </label>
                    <input
                      ref={fileInputRef}
                      id="photoUpload"
                      type="file"
                      multiple
                      accept="image/jpeg,image/png,image/webp"
                      onChange={handlePhotosChange}
                      className="sr-only"
                    />
                  </div>
                ) : null}
              </div>

              {formError ? (
                <p
                  role="alert"
                  className="rounded-xl border border-[var(--danger)]/30 bg-[var(--danger-bg)] px-3.5 py-2.5 text-sm text-[var(--danger)]"
                >
                  {formError}
                </p>
              ) : null}

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex h-11 items-center justify-center rounded-full bg-[var(--ink)] px-6 text-sm font-medium text-[var(--bg)] transition-opacity hover:opacity-90 disabled:opacity-60"
                >
                  {saving
                    ? "Saving..."
                    : editingCard
                      ? "Save changes"
                      : "Create card & generate QR"}
                </button>
                <button
                  type="button"
                  onClick={closeForm}
                  className="inline-flex h-11 items-center justify-center rounded-full border border-[var(--line)] px-5 text-sm font-medium text-[var(--ink)] transition-colors hover:bg-[var(--surface-muted)]"
                >
                  Cancel
                </button>
              </div>
            </form>
          </section>
        ) : null}

        <div className="mt-8">
          <div className="relative">
            <Search
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--ink-muted)]"
              strokeWidth={1.75}
              aria-hidden="true"
            />
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search by recipient, sender, or slug..."
              aria-label="Search bouquet cards"
              className="h-11 w-full rounded-full border border-[var(--line)] bg-[var(--bg)] pl-10 pr-4 text-sm text-[var(--ink)] placeholder:text-[var(--ink-muted)]/75"
            />
          </div>
        </div>

        {filteredCards.length === 0 ? (
          <div className="mt-8 rounded-2xl border border-dashed border-[var(--line)] px-6 py-16 text-center">
            <p className="font-[family-name:var(--font-heading)] text-xl font-semibold text-[var(--ink)]">
              {cards.length === 0 ? "No bouquet cards yet" : "No matching cards"}
            </p>
            <p className="mt-2 text-sm text-[var(--ink-muted)]">
              {cards.length === 0
                ? "Create your first SA Fleur digital card to download a print-ready QR tag."
                : "Try another name or clear your search filter."}
            </p>
            {cards.length === 0 ? (
              <button
                type="button"
                onClick={openCreateForm}
                className="mt-5 inline-flex h-11 items-center gap-2 rounded-full bg-[var(--ink)] px-5 text-sm font-medium text-[var(--bg)] transition-opacity hover:opacity-90"
              >
                <Plus className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
                Create first card
              </button>
            ) : null}
          </div>
        ) : (
          <ul className="mt-6 divide-y divide-[var(--line)] border-y border-[var(--line)]">
            {filteredCards.map((card) => {
              const themeMeta = CARD_THEMES[card.theme];
              const bouquetName =
                card.bouquetPreset === "custom"
                  ? "Custom Bouquet"
                  : getBouquetPresetById(card.bouquetPreset).name;
              const isConfirmingDelete = confirmDeleteId === card.id;
              return (
                <li
                  key={card.id}
                  className="flex flex-col gap-4 py-5 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="flex min-w-0 items-center gap-3.5">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={card.bouquetImageUrl}
                      alt={bouquetName}
                      className="h-12 w-12 shrink-0 rounded-xl border border-[var(--line)] object-cover"
                    />
                    <div className="min-w-0 space-y-1">
                      <div className="flex flex-wrap items-center gap-2.5">
                        <span
                          className="h-3 w-3 shrink-0 rounded-full border"
                          style={{
                            backgroundColor: themeMeta.swatch,
                            borderColor: themeMeta.accentSwatch,
                          }}
                          title={`Theme: ${themeMeta.label}`}
                          aria-hidden="true"
                        />
                        <span className="font-[family-name:var(--font-heading)] text-lg font-semibold text-[var(--ink)]">
                          For {card.recipientName}
                        </span>
                        <span className="text-sm text-[var(--ink-muted)]">
                          from {card.senderName}
                        </span>
                      </div>

                      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[var(--ink-muted)]">
                        <span>{bouquetName}</span>
                        <code className="text-[var(--ink-muted)]">/c/{card.slug}</code>
                        <span className="tabular-nums">
                          {card.views} {card.views === 1 ? "scan" : "scans"}
                        </span>
                        <span>{formatShortDate(card.createdAt)}</span>
                        {card.spotifyUrl ? <span>Spotify</span> : null}
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setQrCard(card)}
                      className="inline-flex h-9 items-center gap-1.5 rounded-full bg-[var(--ink)] px-3.5 text-xs font-medium text-[var(--bg)] transition-opacity hover:opacity-90"
                    >
                      <QrCode className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                      QR Tag
                    </button>

                    <button
                      type="button"
                      onClick={() => handleCopyLink(card)}
                      className="inline-flex h-9 items-center gap-1.5 rounded-full border border-[var(--line)] px-3 text-xs font-medium text-[var(--ink)] transition-colors hover:bg-[var(--surface-muted)]"
                    >
                      {copiedId === card.id ? (
                        <>
                          <Check className="h-3.5 w-3.5" strokeWidth={2} aria-hidden="true" />
                          Copied
                        </>
                      ) : (
                        <>
                          <Copy className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                          Link
                        </>
                      )}
                    </button>

                    <Link
                      href={`/c/${card.slug}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`Open card for ${card.recipientName}`}
                      className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[var(--line)] text-[var(--ink)] transition-colors hover:bg-[var(--surface-muted)]"
                    >
                      <ExternalLink className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                    </Link>

                    <button
                      type="button"
                      onClick={() => openEditForm(card)}
                      aria-label={`Edit card for ${card.recipientName}`}
                      className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[var(--line)] text-[var(--ink)] transition-colors hover:bg-[var(--surface-muted)]"
                    >
                      <Pencil className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                    </button>

                    {isConfirmingDelete ? (
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          disabled={deletingId === card.id}
                          onClick={() => handleDelete(card)}
                          className="inline-flex h-9 items-center rounded-full bg-[var(--danger)] px-3 text-xs font-medium text-white transition-opacity hover:opacity-90 disabled:opacity-60"
                        >
                          {deletingId === card.id ? "Deleting..." : "Confirm"}
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(null)}
                          className="inline-flex h-9 items-center rounded-full border border-[var(--line)] px-3 text-xs font-medium text-[var(--ink)]"
                        >
                          Cancel
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(card.id)}
                        aria-label={`Delete card for ${card.recipientName}`}
                        className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[var(--line)] text-[var(--danger)] transition-colors hover:bg-[var(--danger-bg)]"
                      >
                        <Trash2 className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                      </button>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </main>

      {qrCard ? (
        <QrExportDialog
          card={qrCard}
          cardUrl={`${baseUrl}/c/${qrCard.slug}`}
          onClose={() => setQrCard(null)}
        />
      ) : null}
    </div>
  );
}
