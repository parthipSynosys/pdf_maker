"use client";

import { useState } from "react";
import Card from "@/views/common/Card";
import PageHeader from "@/views/common/PageHeader";

export default function SettingsPage() {
  const [name, setName] = useState("Moni Roy");
  const [email, setEmail] = useState("moni.roy@dashstack.io");
  const [notifications, setNotifications] = useState(true);
  const [darkMode, setDarkMode] = useState(false);
  const [saved, setSaved] = useState(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <div className="flex flex-col gap-6">
      <PageHeader title="Settings" subtitle="Manage your account and application preferences." />

      <Card className="max-w-2xl">
        <div className="flex items-center gap-4 border-b border-surface pb-6">
          <img src="https://i.pravatar.cc/96?img=47" className="h-16 w-16 rounded-full object-cover" alt="avatar" />
          <div>
            <p className="font-semibold text-ink-900">{name}</p>
            <p className="text-sm text-ink-300">Admin</p>
          </div>
          <button className="ml-auto rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-ink-700 hover:bg-surface">
            Change photo
          </button>
        </div>

        <form onSubmit={handleSave} className="mt-6 flex flex-col gap-5">
          <div>
            <label className="mb-1.5 block text-sm font-medium text-ink-700">Full Name</label>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm focus:border-primary-400 focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium text-ink-700">Email Address</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm focus:border-primary-400 focus:outline-none"
            />
          </div>

          <div className="flex items-center justify-between rounded-xl bg-surface px-4 py-3">
            <div>
              <p className="text-sm font-medium text-ink-900">Email Notifications</p>
              <p className="text-xs text-ink-300">Get notified about orders and messages.</p>
            </div>
            <button
              type="button"
              onClick={() => setNotifications((v) => !v)}
              className={`h-6 w-11 rounded-full transition-colors ${notifications ? "bg-primary-500" : "bg-slate-300"}`}
            >
              <span className={`block h-5 w-5 translate-y-0.5 rounded-full bg-white shadow transition-transform ${notifications ? "translate-x-5" : "translate-x-0.5"}`} />
            </button>
          </div>

          <div className="flex items-center justify-between rounded-xl bg-surface px-4 py-3">
            <div>
              <p className="text-sm font-medium text-ink-900">Dark Mode</p>
              <p className="text-xs text-ink-300">Switch the dashboard to a dark theme.</p>
            </div>
            <button
              type="button"
              onClick={() => setDarkMode((v) => !v)}
              className={`h-6 w-11 rounded-full transition-colors ${darkMode ? "bg-primary-500" : "bg-slate-300"}`}
            >
              <span className={`block h-5 w-5 translate-y-0.5 rounded-full bg-white shadow transition-transform ${darkMode ? "translate-x-5" : "translate-x-0.5"}`} />
            </button>
          </div>

          <div className="flex items-center gap-3 pt-2">
            <button type="submit" className="rounded-xl bg-primary-500 px-6 py-2.5 text-sm font-semibold text-white hover:bg-primary-600">
              Save Changes
            </button>
            {saved && <span className="text-sm font-medium text-emerald-600">Saved!</span>}
          </div>
        </form>
      </Card>
    </div>
  );
}
