"use client";

import { useState } from "react";
import { UploadCloud } from "lucide-react";
import { uploadVideo } from "@/lib/api";
import { inputClass } from "./ui";
import { useToast } from "./toast";

export default function VideoUploadField({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (url: string) => void;
}) {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const { showToast } = useToast();

  async function handleFileChange(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;

    setUploading(true);
    setError("");

    try {
      const asset = await uploadVideo(file);
      onChange(asset.url);
      showToast("Video uploaded to ImageKit.", "success");
    } catch (uploadError) {
      const message =
        uploadError instanceof Error
          ? uploadError.message
          : "Video upload failed. Please try again.";
      setError(message);
      showToast(message, "error");
    } finally {
      setUploading(false);
    }
  }

  return (
    <div className="grid gap-1.5 text-sm font-bold text-slate-700">
      {label}
      <div className="grid gap-2">
        <input
          className={inputClass}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          placeholder="ImageKit video URL appears here after upload"
        />
        <label className="flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-lg border border-dashed border-slate-300 bg-slate-50 px-4 text-sm font-black text-[#0f3157] transition hover:border-[#dfaa2b] hover:bg-[#dfaa2b]/10">
          <UploadCloud size={17} />
          {uploading ? "Uploading video..." : "Upload Video From Device"}
          <input
            type="file"
            accept="video/*"
            className="sr-only"
            onChange={handleFileChange}
            disabled={uploading}
          />
        </label>
      </div>
      <span className="text-xs font-semibold text-slate-500">
        Keep videos short. Backend default limit is 25MB to protect the free ImageKit plan.
      </span>
      {error ? <span className="text-xs font-semibold text-red-600">{error}</span> : null}
    </div>
  );
}
