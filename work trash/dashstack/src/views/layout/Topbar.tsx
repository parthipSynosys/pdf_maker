"use client";

import { useState } from "react";
import { Menu, Search, Bell, ChevronDown } from "lucide-react";

export default function Topbar({ onMenuClick, title }: { onMenuClick: () => void; title?: string }) {
  const [langOpen, setLangOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-20 flex items-center gap-4 border-b border-surface bg-white/80 px-4 py-3 backdrop-blur lg:px-8">
      <button onClick={onMenuClick} className="rounded-lg p-2 text-ink-700 hover:bg-surface lg:hidden">
        <Menu size={22} />
      </button>

      <div className="hidden flex-1 max-w-md items-center gap-2 rounded-full bg-surface px-4 py-2.5 md:flex">
        <Search size={18} className="text-ink-300" />
        <input
          type="text"
          placeholder="Search"
          className="w-full bg-transparent text-sm text-ink-700 placeholder:text-ink-300 focus:outline-none"
        />
      </div>

      <div className="flex flex-1 items-center justify-end gap-3 md:gap-5">
        <button className="relative rounded-full bg-surface p-2.5 text-ink-700 hover:bg-primary-50">
          <Bell size={18} />
          <span className="absolute -right-1 -top-1 flex h-4 w-4 items-center justify-center rounded-full bg-red-500 text-[10px] font-bold text-white">
            6
          </span>
        </button>

        <div className="relative hidden sm:block">
          <button
            onClick={() => setLangOpen((v) => !v)}
            className="flex items-center gap-1.5 rounded-full px-2 py-1.5 text-sm font-medium text-ink-700 hover:bg-surface"
          >
            🇬🇧 <span className="hidden lg:inline">English</span> <ChevronDown size={14} />
          </button>
          {langOpen && (
            <div className="absolute right-0 mt-2 w-32 rounded-xl bg-white p-1.5 shadow-card">
              {["English", "Hindi", "Spanish"].map((l) => (
                <button key={l} className="block w-full rounded-lg px-3 py-1.5 text-left text-sm text-ink-700 hover:bg-surface">
                  {l}
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="relative">
          <button onClick={() => setProfileOpen((v) => !v)} className="flex items-center gap-2.5">
            <img
              src="https://i.pravatar.cc/64?img=47"
              alt="Moni Roy"
              className="h-9 w-9 rounded-full object-cover ring-2 ring-primary-100"
            />
            <div className="hidden text-left sm:block">
              <p className="text-sm font-semibold leading-tight text-ink-900">Moni Roy</p>
              <p className="text-xs text-ink-300">Admin</p>
            </div>
            <ChevronDown size={14} className="hidden text-ink-300 sm:block" />
          </button>
          {profileOpen && (
            <div className="absolute right-0 mt-2 w-40 rounded-xl bg-white p-1.5 shadow-card">
              <button className="block w-full rounded-lg px-3 py-1.5 text-left text-sm text-ink-700 hover:bg-surface">My Profile</button>
              <button className="block w-full rounded-lg px-3 py-1.5 text-left text-sm text-ink-700 hover:bg-surface">Settings</button>
              <button className="block w-full rounded-lg px-3 py-1.5 text-left text-sm text-red-500 hover:bg-red-50">Logout</button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
