"use client";

import { useEffect, useState } from "react";
import { RefreshCw, Save } from "lucide-react";
import { apiRequest } from "@/lib/api";
import type { SiteSetting } from "@/lib/types";
import { useToast } from "./toast";
import {
  EmptyState,
  Field,
  inputClass,
  PageHeader,
  primaryButtonClass,
  textareaClass,
} from "./ui";

const commonKeys = [
  "site_name",
  "contact_email",
  "contact_phone",
  "church_address",
  "facebook_url",
  "instagram_url",
  "youtube_url",
];

export default function SettingsAdmin() {
  const [settings, setSettings] = useState<SiteSetting[]>([]);
  const [form, setForm] = useState({
    key: commonKeys[0],
    value: "",
    public: true,
  });
  const [notice, setNotice] = useState("");
  const [loading, setLoading] = useState(true);
  const { showToast } = useToast();

  async function loadData() {
    setLoading(true);
    const response = await apiRequest<SiteSetting[]>("/settings", { auth: true });
    setSettings(response);
    setLoading(false);
  }

  useEffect(() => {
    loadData().catch(() => setLoading(false));
  }, []);

  function editSetting(setting: SiteSetting) {
    setForm({
      key: setting.key,
      value: setting.value,
      public: setting.public,
    });
    setNotice("");
  }

  async function saveSetting(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setNotice("");

    try {
      await apiRequest<SiteSetting>("/settings", {
        method: "PUT",
        auth: true,
        body: JSON.stringify(form),
      });
      setNotice("Setting saved.");
      showToast("Setting saved.", "success");
      await loadData();
    } catch (error) {
      const message = error instanceof Error ? error.message : "Could not save setting.";
      setNotice(message);
      showToast(message, "error");
    }
  }

  return (
    <>
      <PageHeader
        eyebrow="Configuration"
        title="Settings"
        description="Manage public website settings that can be consumed by the frontend."
      />

      <div className="grid gap-6 xl:grid-cols-[420px_1fr]">
        <form
          onSubmit={saveSetting}
          className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm"
        >
          <h2 className="text-lg font-black text-slate-950">Site Setting</h2>
          <div className="mt-5 grid gap-4">
            <Field label="Setting key">
              <input
                className={inputClass}
                list="common-settings"
                value={form.key}
                onChange={(event) =>
                  setForm((current) => ({ ...current, key: event.target.value }))
                }
                required
              />
              <datalist id="common-settings">
                {commonKeys.map((key) => (
                  <option key={key} value={key} />
                ))}
              </datalist>
            </Field>
            <Field label="Value">
              <textarea
                className={textareaClass}
                value={form.value}
                onChange={(event) =>
                  setForm((current) => ({
                    ...current,
                    value: event.target.value,
                  }))
                }
                required
              />
            </Field>
            <label className="flex items-center gap-3 rounded-lg border border-slate-200 p-3 text-sm font-bold text-slate-700">
              <input
                type="checkbox"
                checked={form.public}
                onChange={(event) =>
                  setForm((current) => ({
                    ...current,
                    public: event.target.checked,
                  }))
                }
              />
              Make available to public frontend
            </label>
          </div>

          {notice ? (
            <p className="mt-4 rounded-lg bg-slate-50 px-3 py-2 text-sm font-semibold text-slate-600">
              {notice}
            </p>
          ) : null}

          <button type="submit" className={`${primaryButtonClass} mt-5 w-full`}>
            <Save size={17} />
            Save Setting
          </button>
        </form>

        <section className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
          <div className="mb-5 flex items-center justify-between gap-4">
            <h2 className="text-lg font-black text-slate-950">
              Current Settings
            </h2>
            <button
              type="button"
              onClick={() => loadData()}
              className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-50"
              aria-label="Refresh settings"
            >
              <RefreshCw size={17} />
            </button>
          </div>
          <div className="space-y-3">
            {settings.length === 0 ? (
              <EmptyState label={loading ? "Loading settings..." : "No settings saved."} />
            ) : (
              settings.map((setting) => (
                <button
                  key={setting.id}
                  type="button"
                  onClick={() => editSetting(setting)}
                  className="block w-full rounded-lg border border-slate-200 p-4 text-left transition hover:border-[#dfaa2b]"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <p className="font-black text-slate-950">{setting.key}</p>
                      <p className="mt-1 line-clamp-2 text-sm text-slate-500">
                        {setting.value}
                      </p>
                    </div>
                    <span className="rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-black uppercase text-slate-600">
                      {setting.public ? "Public" : "Private"}
                    </span>
                  </div>
                </button>
              ))
            )}
          </div>
        </section>
      </div>
    </>
  );
}
