"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { joinRoom } from "@/lib/api/videoService";
import { useAuth } from "@/contexts/AuthContext";

export function JoinRoomForm() {
  const router = useRouter();
  const { user, accessToken } = useAuth();
  const [roomId, setRoomId] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const usrId = user?.id?.toString();
    if (!roomId.trim() || !usrId) return;

    const username =
      user?.first_name && user?.last_name
        ? `${user.first_name} ${user.last_name}`
        : user?.username ?? usrId;

    setLoading(true);
    setError(null);
    try {
      await joinRoom(
        roomId.trim(),
        { userId: usrId, username },
        accessToken ?? undefined
      );
      router.push(
        `/interview/${roomId.trim()}?userId=${encodeURIComponent(usrId)}`
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to join room");
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label className="mb-1 block text-sm font-medium text-slate-300">
          Room ID
        </label>
        <input
          type="text"
          value={roomId}
          onChange={(e) => setRoomId(e.target.value)}
          placeholder="550e8400-e29b-41d4-a716-..."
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
        className="w-full rounded-lg bg-emerald-500 px-4 py-2.5 text-sm font-semibold text-slate-950 hover:bg-emerald-400 disabled:opacity-50"
      >
        {loading ? "Joining..." : "Join Room"}
      </button>
    </form>
  );
}
