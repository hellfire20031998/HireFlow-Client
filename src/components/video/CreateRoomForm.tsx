"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createRoom } from "@/lib/api/videoService";
import { useAuth } from "@/contexts/AuthContext";

export function CreateRoomForm() {
  const router = useRouter();
  const { user, accessToken } = useAuth();
  const [interviewId, setInterviewId] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const hostId = user?.id?.toString();
    if (!interviewId.trim() || !hostId) return;

    const hostName =
      user?.first_name && user?.last_name
        ? `${user.first_name} ${user.last_name}`
        : user?.username ?? hostId;

    setLoading(true);
    setError(null);
    try {
      const room = await createRoom(
        { interviewId: interviewId.trim(), hostId, hostName },
        accessToken ?? undefined
      );
      router.push(
        `/interview/${room.roomId}?userId=${encodeURIComponent(hostId)}`
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to create room");
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label className="mb-1 block text-sm font-medium text-slate-300">
          Interview ID
        </label>
        <input
          type="text"
          value={interviewId}
          onChange={(e) => setInterviewId(e.target.value)}
          placeholder="interview-abc-123"
          required
          className="w-full rounded-lg border border-slate-700 bg-slate-800 px-3 py-2 text-sm text-white placeholder-slate-500 focus:border-cyan-500 focus:outline-none focus:ring-1 focus:ring-cyan-500"
        />
      </div>

      {error && (
        <div className="rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-sm text-red-300">
          {error}
        </div>
      )}

      <button
        type="submit"
        disabled={loading || !user?.id}
        className="w-full rounded-lg bg-cyan-500 px-4 py-2.5 text-sm font-semibold text-slate-950 hover:bg-cyan-400 disabled:opacity-50"
      >
        {loading ? "Creating..." : "Create Room"}
      </button>
    </form>
  );
}
