"use client";

import { Settings } from "lucide-react";

export default function SettingsPage() {
  return (
    <div className="flex flex-col h-full">
      <div className="flex-1 overflow-y-auto">
        <div className="max-w-2xl mx-auto">
          <div className="mb-8">
            <h2 className="text-2xl font-bold text-slate-800">Settings</h2>
            <p className="text-sm text-slate-500 mt-1">
              Manage your application preferences and account settings.
            </p>
          </div>

          <div className="bg-white/40 backdrop-blur-xl border border-white/60 rounded-3xl p-12 text-center">
            <Settings className="h-16 w-16 text-[#8a9df0]/50 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-slate-700">
              More settings coming soon
            </h3>
            <p className="text-slate-500 mt-2">
              Notification preferences, theme settings, and more will be available here.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}