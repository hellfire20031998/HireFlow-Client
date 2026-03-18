"use client";

import type { Participant } from "@/lib/types/video";

interface ParticipantListProps {
  participants: Participant[];
  currentUserId: string;
  onClose: () => void;
}

export function ParticipantList({
  participants,
  currentUserId,
  onClose,
}: ParticipantListProps) {
  return (
    <div className="flex w-72 flex-col border-l border-slate-800 bg-slate-900">
      <div className="flex items-center justify-between border-b border-slate-800 px-4 py-3">
        <h2 className="text-sm font-semibold text-white">
          Participants ({participants.length})
        </h2>
        <button
          type="button"
          onClick={onClose}
          className="rounded-md p-1 text-slate-400 hover:bg-slate-800 hover:text-white"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
            strokeWidth={2}
            stroke="currentColor"
            className="h-4 w-4"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M6 18 18 6M6 6l12 12"
            />
          </svg>
        </button>
      </div>

      <ul className="flex-1 space-y-1 overflow-y-auto p-3">
        {participants.map((p) => (
          <li
            key={p.userId}
            className="flex items-center gap-2.5 rounded-lg bg-slate-800/50 px-3 py-2.5 text-sm text-slate-300"
          >
            <span className="h-2 w-2 shrink-0 rounded-full bg-emerald-400" />
            <span className="truncate">{p.username || p.userId}</span>
            {p.userId === currentUserId && (
              <span className="ml-auto shrink-0 text-xs text-slate-500">
                You
              </span>
            )}
          </li>
        ))}

        {participants.length === 0 && (
          <li className="py-6 text-center text-sm text-slate-500">
            No participants yet
          </li>
        )}
      </ul>
    </div>
  );
}
