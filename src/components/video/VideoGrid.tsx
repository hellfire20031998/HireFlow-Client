"use client";

import { useEffect, useRef } from "react";
import type { RemoteStream } from "@/lib/hooks/useWebRTC";

function VideoTile({
  stream,
  muted = false,
  label,
  isLocal = false,
}: {
  stream: MediaStream;
  muted?: boolean;
  label: string;
  isLocal?: boolean;
}) {
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    if (videoRef.current && stream) {
      videoRef.current.srcObject = stream;
    }
  }, [stream]);

  return (
    <div
      className={`relative overflow-hidden rounded-2xl bg-slate-800 ${
        isLocal ? "ring-2 ring-cyan-500/40" : ""
      }`}
    >
      <video
        ref={videoRef}
        autoPlay
        playsInline
        muted={muted}
        className="h-full w-full object-cover aspect-video"
      />
      <div className="absolute bottom-2 left-2 rounded-md bg-black/60 px-2.5 py-1 text-xs font-medium text-white backdrop-blur-sm">
        {label}
      </div>
    </div>
  );
}

interface VideoGridProps {
  localStream: MediaStream | null;
  remoteStreams: RemoteStream[];
  localUserId: string;
}

export function VideoGrid({
  localStream,
  remoteStreams,
  localUserId,
}: VideoGridProps) {
  const total = (localStream ? 1 : 0) + remoteStreams.length;

  let gridCols = "grid-cols-1";
  if (total === 2) gridCols = "grid-cols-1 md:grid-cols-2";
  else if (total >= 3) gridCols = "grid-cols-1 md:grid-cols-2 xl:grid-cols-3";

  return (
    <div className={`grid ${gridCols} gap-3 flex-1 content-center p-4`}>
      {localStream && (
        <VideoTile
          stream={localStream}
          muted
          label={`${localUserId} (You)`}
          isLocal
        />
      )}

      {remoteStreams.map(({ userId, stream }) => (
        <VideoTile key={userId} stream={stream} label={userId} />
      ))}

      {total === 0 && (
        <div className="col-span-full flex items-center justify-center rounded-2xl border border-dashed border-slate-700 bg-slate-900/50 p-16 text-slate-500">
          <div className="text-center space-y-2">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
              strokeWidth={1.5}
              stroke="currentColor"
              className="mx-auto h-10 w-10 text-slate-600"
            >
              <path
                strokeLinecap="round"
                d="m15.75 10.5 4.72-4.72a.75.75 0 0 1 1.28.53v11.38a.75.75 0 0 1-1.28.53l-4.72-4.72M4.5 18.75h9a2.25 2.25 0 0 0 2.25-2.25v-9a2.25 2.25 0 0 0-2.25-2.25h-9A2.25 2.25 0 0 0 2.25 7.5v9a2.25 2.25 0 0 0 2.25 2.25Z"
              />
            </svg>
            <p>Waiting for participants to join...</p>
          </div>
        </div>
      )}
    </div>
  );
}
