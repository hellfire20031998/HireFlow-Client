"use client";

import { Suspense, useCallback, useEffect, useRef, useState } from "react";
import { useParams, useSearchParams, useRouter } from "next/navigation";
import { getRoom } from "@/lib/api/videoService";
import type { RoomResponse, SignalMessage, ChatMessage } from "@/lib/types/video";
import { useStompClient } from "@/lib/hooks/useStompClient";
import { useWebRTC } from "@/lib/hooks/useWebRTC";
import { useChat } from "@/lib/hooks/useChat";
import { VideoGrid } from "@/components/video/VideoGrid";
import { ControlBar } from "@/components/video/ControlBar";
import { ParticipantList } from "@/components/video/ParticipantList";
import { ChatPanel } from "@/components/video/ChatPanel";
import { useAuth } from "@/contexts/AuthContext";

interface Toast {
  message: string;
  type: "info" | "error";
}

function VideoCallRoom() {
  const params = useParams();
  const searchParams = useSearchParams();
  const router = useRouter();
  const { user, accessToken } = useAuth();

  const roomId = params.roomId as string;
  const userId =
    searchParams.get("userId") ?? user?.id?.toString() ?? "anonymous";
  const userName =
    user?.first_name && user?.last_name
      ? `${user.first_name} ${user.last_name}`
      : user?.username ?? userId;

  const [room, setRoom] = useState<RoomResponse | null>(null);
  const [connected, setConnected] = useState(false);
  const [showParticipants, setShowParticipants] = useState(false);
  const [showChat, setShowChat] = useState(false);
  const [toast, setToast] = useState<Toast | null>(null);
  const joinSent = useRef(false);

  const showToast = useCallback(
    (message: string, type: Toast["type"] = "info") => {
      setToast({ message, type });
      setTimeout(() => setToast(null), 4000);
    },
    []
  );

  /* ---- Stable refs to break circular hook dependencies ---- */
  const sendSignalRef = useRef<(signal: SignalMessage) => void>(() => {});
  const stableSendSignal = useCallback(
    (signal: SignalMessage) => sendSignalRef.current(signal),
    []
  );
  const sendChatRef = useRef<(msg: ChatMessage) => void>(() => {});
  const stableSendChat = useCallback(
    (msg: ChatMessage) => sendChatRef.current(msg),
    []
  );

  /* ---- WebRTC ---- */
  const {
    localStream,
    remoteStreams,
    micEnabled,
    cameraEnabled,
    mediaError,
    initMedia,
    handleSignal,
    toggleMic,
    toggleCamera,
    leaveCall,
  } = useWebRTC({ roomId, userId, userName, sendSignal: stableSendSignal });

  /* ---- Chat ---- */
  const {
    messages: chatMessages,
    unreadCount,
    handleIncoming: handleChatIncoming,
    sendMessage: sendChatMessage,
    setPanelOpen,
    getDisplayName,
    updateNamesFromParticipants,
  } = useChat({ roomId, userId, userName, sendFn: stableSendChat });

  /* ---- STOMP ---- */
  const { sendSignal, sendChat, disconnect: disconnectStomp } = useStompClient({
    roomId,
    onSignal: handleSignal,
    onChat: handleChatIncoming,
    onConnect: () => setConnected(true),
    onDisconnect: () => setConnected(false),
    onError: (msg) => showToast(msg, "error"),
  });

  sendSignalRef.current = sendSignal;
  sendChatRef.current = sendChat;

  /* ---- Send JOIN once STOMP is connected and media resolved ---- */
  useEffect(() => {
    if (connected && (localStream || mediaError) && !joinSent.current) {
      joinSent.current = true;
      sendSignalRef.current({
        type: "JOIN",
        roomId,
        fromUserId: userId,
        fromUsername: userName,
      });
    }
  }, [connected, localStream, mediaError, roomId, userId, userName]);

  /* ---- Fetch room details + init media on mount ---- */
  useEffect(() => {
    if (!roomId || !userId) return;

    getRoom(roomId, accessToken ?? undefined)
      .then((r) => {
        setRoom(r);
        updateNamesFromParticipants(r.participants);
      })
      .catch(() => showToast("Failed to load room details", "error"));

    initMedia();
  }, [roomId, userId, accessToken, initMedia, showToast, updateNamesFromParticipants]);

  /* ---- Surface media errors ---- */
  useEffect(() => {
    if (mediaError) showToast(mediaError, "error");
  }, [mediaError, showToast]);

  /* ---- Panel toggles (mutually exclusive) ---- */
  const toggleChat = useCallback(() => {
    setShowChat((v) => {
      const next = !v;
      setPanelOpen(next);
      if (next) setShowParticipants(false);
      return next;
    });
  }, [setPanelOpen]);

  const toggleParticipants = useCallback(() => {
    setShowParticipants((v) => {
      const next = !v;
      if (next) {
        setShowChat(false);
        setPanelOpen(false);
      }
      return next;
    });
  }, [setPanelOpen]);

  /* ---- Leave handler ---- */
  const handleLeave = useCallback(() => {
    leaveCall();
    disconnectStomp();
    router.push("/interview");
  }, [leaveCall, disconnectStomp, router]);

  /* ---- Guard: missing params ---- */
  if (!roomId || !userId) {
    return (
      <div className="flex h-screen items-center justify-center bg-slate-950 text-red-400">
        Missing room ID or user ID. Please join from the interview page.
      </div>
    );
  }

  return (
    <div className="flex h-screen flex-col bg-slate-950">
      {/* ---- Top bar ---- */}
      <div className="flex items-center justify-between border-b border-slate-800 bg-slate-900 px-4 py-3">
        <div className="flex items-center gap-3">
          <h1 className="text-sm font-semibold text-white">Video Interview</h1>
          <span className="rounded-full bg-slate-800 px-3 py-1 text-xs text-slate-400">
            Room: {roomId.length > 12 ? `${roomId.slice(0, 12)}...` : roomId}
          </span>
          {room?.interviewId && (
            <span className="hidden rounded-full bg-slate-800 px-3 py-1 text-xs text-slate-400 sm:inline-block">
              Interview: {room.interviewId}
            </span>
          )}
        </div>

        <div className="flex items-center gap-3">
          <span
            className={`h-2 w-2 rounded-full ${
              connected ? "bg-emerald-400" : "bg-amber-400 animate-pulse"
            }`}
          />
          <span className="text-xs text-slate-400">
            {connected ? "Connected" : "Connecting..."}
          </span>
          <button
            type="button"
            onClick={() => {
              const link =
                room?.joinUrl ??
                `http://localhost:8010/video/rooms/${roomId}`;
              navigator.clipboard.writeText(link).then(
                () => showToast("Invite link copied to clipboard"),
                () => showToast("Failed to copy link", "error")
              );
            }}
            className="flex items-center gap-1.5 rounded-md bg-cyan-500/10 px-3 py-1.5 text-xs font-medium text-cyan-400 hover:bg-cyan-500/20 transition-colors"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
              strokeWidth={1.5}
              stroke="currentColor"
              className="h-3.5 w-3.5"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M13.19 8.688a4.5 4.5 0 0 1 1.242 7.244l-4.5 4.5a4.5 4.5 0 0 1-6.364-6.364l1.757-1.757m9.86-2.504a4.5 4.5 0 0 0-1.242-7.244l-4.5-4.5a4.5 4.5 0 0 0-6.364 6.364L5.25 9.69"
              />
            </svg>
            Share Invite
          </button>
          <button
            type="button"
            onClick={toggleParticipants}
            className={`rounded-md px-3 py-1.5 text-xs transition-colors ${
              showParticipants
                ? "bg-cyan-500/20 text-cyan-400"
                : "bg-slate-800 text-slate-300 hover:bg-slate-700"
            }`}
          >
            Participants ({room?.participants.length ?? 0})
          </button>
        </div>
      </div>

      {/* ---- Main content ---- */}
      <div className="relative flex flex-1 overflow-hidden">
        <VideoGrid
          localStream={localStream}
          remoteStreams={remoteStreams}
          localUserId={userId}
        />

        {showParticipants && (
          <ParticipantList
            participants={room?.participants ?? []}
            currentUserId={userId}
            onClose={() => setShowParticipants(false)}
          />
        )}

        {showChat && (
          <ChatPanel
            messages={chatMessages}
            currentUserId={userId}
            getDisplayName={getDisplayName}
            onSend={sendChatMessage}
            onClose={toggleChat}
          />
        )}
      </div>

      {/* ---- Controls ---- */}
      <ControlBar
        micEnabled={micEnabled}
        cameraEnabled={cameraEnabled}
        onToggleMic={toggleMic}
        onToggleCamera={toggleCamera}
        onToggleChat={toggleChat}
        chatUnread={unreadCount}
        onLeave={handleLeave}
      />

      {/* ---- Toast ---- */}
      {toast && (
        <div
          className={`fixed bottom-24 left-1/2 z-50 -translate-x-1/2 rounded-lg px-4 py-2.5 text-sm font-medium shadow-lg transition-opacity ${
            toast.type === "error"
              ? "bg-red-600/90 text-white"
              : "bg-slate-700/90 text-slate-200"
          }`}
        >
          {toast.message}
        </div>
      )}
    </div>
  );
}

export default function VideoCallRoomPage() {
  return (
    <Suspense
      fallback={
        <div className="flex h-screen items-center justify-center bg-slate-950 text-slate-400">
          Loading video room...
        </div>
      }
    >
      <VideoCallRoom />
    </Suspense>
  );
}
