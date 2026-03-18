"use client";

import { useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { CreateRoomForm } from "@/components/video/CreateRoomForm";
import { JoinRoomForm } from "@/components/video/JoinRoomForm";
import Link from "next/link";

type Tab = "create" | "join";

export default function InterviewLobbyPage() {
  const { user } = useAuth();
  const [tab, setTab] = useState<Tab>("create");

  return (
    <div className="flex min-h-screen flex-col bg-slate-950">
      <header className="border-b border-slate-800 bg-slate-900 px-6 py-4">
        <div className="mx-auto flex max-w-5xl items-center justify-between">
          <h1 className="text-lg font-bold text-white">Video Interview</h1>
          <Link
            href="/dashboard"
            className="text-sm text-slate-400 hover:text-white"
          >
            Back to Dashboard
          </Link>
        </div>
      </header>

      <main className="flex flex-1 items-center justify-center px-4 py-12">
        <div className="w-full max-w-md space-y-6">
          {user && (
            <p className="text-center text-sm text-slate-400">
              Signed in as{" "}
              <span className="font-medium text-slate-200">
                {user.first_name && user.last_name
                  ? `${user.first_name} ${user.last_name}`
                  : user.username ?? `User #${user.id}`}
              </span>
            </p>
          )}

          {/* Toggle */}
          <div
            role="group"
            aria-label="Create or join"
            className="mx-auto inline-flex w-full rounded-lg border border-slate-700 bg-slate-900 p-0.5"
          >
            <button
              type="button"
              onClick={() => setTab("create")}
              className={`flex-1 rounded-md px-4 py-2.5 text-sm font-medium transition-colors ${
                tab === "create"
                  ? "bg-cyan-500 text-slate-950"
                  : "text-slate-300 hover:bg-slate-800 hover:text-white"
              }`}
            >
              Create Room
            </button>
            <button
              type="button"
              onClick={() => setTab("join")}
              className={`flex-1 rounded-md px-4 py-2.5 text-sm font-medium transition-colors ${
                tab === "join"
                  ? "bg-cyan-500 text-slate-950"
                  : "text-slate-300 hover:bg-slate-800 hover:text-white"
              }`}
            >
              Join Room
            </button>
          </div>

          {/* Form card */}
          <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-6 space-y-4">
            {tab === "create" ? (
              <>
                <div className="space-y-1">
                  <h2 className="text-lg font-semibold text-white">
                    Create a Room
                  </h2>
                  <p className="text-sm text-slate-400">
                    Start a new video interview session as the host.
                  </p>
                </div>
                <CreateRoomForm />
              </>
            ) : (
              <>
                <div className="space-y-1">
                  <h2 className="text-lg font-semibold text-white">
                    Join a Room
                  </h2>
                  <p className="text-sm text-slate-400">
                    Enter a room ID to join an existing interview.
                  </p>
                </div>
                <JoinRoomForm />
              </>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
