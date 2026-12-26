"use client";

import { PencilSimpleIcon, XIcon } from "@phosphor-icons/react";
import { useRouter } from "next/navigation";
import { type SubmitEvent, useCallback, useEffect, useState } from "react";
import { updateProfileAction } from "@/actions/profile";
import { AvatarUploader, BannerUploader } from "@/components/AvatarUploader";
import { INPUT_LIMITS } from "@/lib/validation";

interface EditProfileFormProps {
  initialName: string;
  initialBio: string | null;
  currentImage: string | null;
  currentBanner: string | null;
}

export function EditProfileForm({
  initialName,
  initialBio,
  currentImage,
  currentBanner,
}: EditProfileFormProps) {
  const router = useRouter();
  const [isOpen, setIsOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<"details" | "branding">("details");
  const [name, setName] = useState(initialName);
  const [bio, setBio] = useState(initialBio ?? "");
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const handleClose = useCallback(() => {
    setIsOpen(false);
    setActiveTab("details");
    setName(initialName);
    setBio(initialBio ?? "");
    setError(null);
  }, [initialName, initialBio]);

  useEffect(() => {
    setName(initialName);
    setBio(initialBio ?? "");
  }, [initialName, initialBio]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") handleClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen, handleClose]);

  async function handleSubmit(e: SubmitEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setSaving(true);

    const formData = new FormData();
    formData.append("name", name);
    formData.append("bio", bio);

    const result = await updateProfileAction(formData);
    setSaving(false);

    if ("error" in result && result.error) {
      setError(result.error);
      return;
    }

    setIsOpen(false);
    router.refresh();
  }

  return (
    <>
      <button
        type="button"
        onClick={() => {
          setName(initialName);
          setBio(initialBio ?? "");
          setError(null);
          setActiveTab("details");
          setIsOpen(true);
        }}
        className="flex items-center gap-2 rounded-full border border-zinc-700 bg-zinc-900 px-4 py-2 text-sm font-semibold text-zinc-100 transition-colors hover:bg-zinc-800"
      >
        <PencilSimpleIcon size={16} weight="bold" />
        <span>Edit Profile</span>
      </button>

      {isOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="edit-profile-heading"
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
        >
          <button
            type="button"
            aria-label="Close edit profile modal"
            onClick={handleClose}
            className="fixed inset-0 bg-black/75 backdrop-blur-xs"
          />

          <div className="relative z-10 w-full max-w-lg rounded-2xl border border-zinc-800 bg-zinc-950 p-6 shadow-2xl">
            <div className="mb-4 flex items-center justify-between">
              <h2
                id="edit-profile-heading"
                className="text-base font-bold text-white"
              >
                Edit Channel
              </h2>
              <button
                type="button"
                onClick={handleClose}
                aria-label="Close"
                className="text-zinc-400 hover:text-white"
              >
                <XIcon size={18} weight="bold" />
              </button>
            </div>

            {/* Two Tabs for the Name, Banner*/}
            <div className="mb-5 flex gap-2 border-b border-zinc-800">
              <button
                type="button"
                onClick={() => setActiveTab("details")}
                className={`border-b-2 px-3 pb-2 text-sm font-medium transition-colors ${
                  activeTab === "details"
                    ? "border-white text-white"
                    : "border-transparent text-zinc-400 hover:text-zinc-200"
                }`}
              >
                Name & Bio
              </button>
              <button
                type="button"
                onClick={() => setActiveTab("branding")}
                className={`border-b-2 px-3 pb-2 text-sm font-medium transition-colors ${
                  activeTab === "branding"
                    ? "border-white text-white"
                    : "border-transparent text-zinc-400 hover:text-zinc-200"
                }`}
              >
                Banner & Avatar
              </button>
            </div>

            {activeTab === "details" ? (
              <>
                {error && (
                  <p role="alert" className="mb-3 text-sm text-red-400">
                    {error}
                  </p>
                )}

                <form onSubmit={handleSubmit} className="space-y-4">
                  <div>
                    <div className="mb-1 flex items-center justify-between">
                      <label
                        htmlFor="profile-channel-name"
                        className="block text-xs font-medium text-zinc-400"
                      >
                        Channel Name
                      </label>
                      <span className="text-[11px] text-zinc-500">
                        {name.length}/{INPUT_LIMITS.CHANNEL_NAME_MAX}
                      </span>
                    </div>
                    <input
                      id="profile-channel-name"
                      type="text"
                      required
                      maxLength={INPUT_LIMITS.CHANNEL_NAME_MAX}
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="w-full rounded-lg border border-zinc-800 bg-black px-3 py-2 text-sm text-white outline-none focus:border-zinc-500"
                    />
                  </div>

                  <div>
                    <div className="mb-1 flex items-center justify-between">
                      <label
                        htmlFor="profile-channel-bio"
                        className="block text-xs font-medium text-zinc-400"
                      >
                        Bio / Description
                      </label>
                      <span className="text-[11px] text-zinc-500">
                        {bio.length}/{INPUT_LIMITS.CHANNEL_BIO_MAX}
                      </span>
                    </div>
                    <textarea
                      id="profile-channel-bio"
                      rows={3}
                      maxLength={INPUT_LIMITS.CHANNEL_BIO_MAX}
                      value={bio}
                      onChange={(e) => setBio(e.target.value)}
                      placeholder="Tell viewers what your channel is about..."
                      className="w-full rounded-lg border border-zinc-800 bg-black px-3 py-2 text-sm text-white outline-none focus:border-zinc-500"
                    />
                  </div>

                  <div className="flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={handleClose}
                      className="rounded-full border border-zinc-700 px-4 py-1.5 text-sm text-zinc-300 hover:bg-zinc-900"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={saving}
                      className="rounded-full bg-white px-4 py-1.5 text-sm font-bold text-black hover:bg-zinc-200 disabled:opacity-50"
                    >
                      {saving ? "Saving..." : "Save Changes"}
                    </button>
                  </div>
                </form>
              </>
            ) : (
              <div className="space-y-6">
                <div>
                  <p className="mb-2 text-xs font-medium text-zinc-400">
                    Channel Banner
                  </p>
                  <div className="overflow-hidden rounded-xl border border-zinc-800 bg-black p-2">
                    <BannerUploader
                      currentBanner={currentBanner}
                      name={initialName}
                      isOwner={true}
                    />
                  </div>
                </div>

                <div>
                  <p className="mb-2 text-xs font-medium text-zinc-400">
                    Profile Picture
                  </p>
                  <div className="rounded-xl border border-zinc-800 bg-black p-4">
                    <AvatarUploader
                      currentImage={currentImage}
                      name={initialName}
                      isOwner={true}
                    />
                  </div>
                </div>

                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={handleClose}
                    className="rounded-full bg-white px-4 py-1.5 text-sm font-bold text-black hover:bg-zinc-200"
                  >
                    Done
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}
