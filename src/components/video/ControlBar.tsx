"use client";

interface ControlBarProps {
  micEnabled: boolean;
  cameraEnabled: boolean;
  onToggleMic: () => void;
  onToggleCamera: () => void;
  onToggleChat: () => void;
  chatUnread: number;
  onLeave: () => void;
}

export function ControlBar({
  micEnabled,
  cameraEnabled,
  onToggleMic,
  onToggleCamera,
  onToggleChat,
  chatUnread,
  onLeave,
}: ControlBarProps) {
  const btnBase =
    "relative flex items-center justify-center rounded-full p-3.5 transition-colors";
  const activeBtn = "bg-slate-700 text-white hover:bg-slate-600";
  const mutedBtn = "bg-red-500/20 text-red-400 hover:bg-red-500/30";

  return (
    <div className="flex items-center justify-center gap-4 border-t border-slate-800 bg-slate-950 px-6 py-4">
      {/* Microphone */}
      <button
        type="button"
        onClick={onToggleMic}
        className={`${btnBase} ${micEnabled ? activeBtn : mutedBtn}`}
        title={micEnabled ? "Mute microphone" : "Unmute microphone"}
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          fill="none"
          viewBox="0 0 24 24"
          strokeWidth={1.5}
          stroke="currentColor"
          className="h-5 w-5"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M12 18.75a6 6 0 0 0 6-6v-1.5m-6 7.5a6 6 0 0 1-6-6v-1.5m6 7.5v3.75m-3.75 0h7.5M12 15.75a3 3 0 0 1-3-3V4.5a3 3 0 1 1 6 0v8.25a3 3 0 0 1-3 3Z"
          />
        </svg>
        {!micEnabled && (
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            className="absolute inset-0 m-auto h-5 w-5"
            fill="none"
            stroke="currentColor"
            strokeWidth={2}
            strokeLinecap="round"
          >
            <line x1="4" y1="4" x2="20" y2="20" />
          </svg>
        )}
      </button>

      {/* Camera */}
      <button
        type="button"
        onClick={onToggleCamera}
        className={`${btnBase} ${cameraEnabled ? activeBtn : mutedBtn}`}
        title={cameraEnabled ? "Turn off camera" : "Turn on camera"}
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          fill="none"
          viewBox="0 0 24 24"
          strokeWidth={1.5}
          stroke="currentColor"
          className="h-5 w-5"
        >
          <path
            strokeLinecap="round"
            d="m15.75 10.5 4.72-4.72a.75.75 0 0 1 1.28.53v11.38a.75.75 0 0 1-1.28.53l-4.72-4.72M4.5 18.75h9a2.25 2.25 0 0 0 2.25-2.25v-9a2.25 2.25 0 0 0-2.25-2.25h-9A2.25 2.25 0 0 0 2.25 7.5v9a2.25 2.25 0 0 0 2.25 2.25Z"
          />
        </svg>
        {!cameraEnabled && (
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            className="absolute inset-0 m-auto h-5 w-5"
            fill="none"
            stroke="currentColor"
            strokeWidth={2}
            strokeLinecap="round"
          >
            <line x1="4" y1="4" x2="20" y2="20" />
          </svg>
        )}
      </button>

      {/* Chat */}
      <button
        type="button"
        onClick={onToggleChat}
        className={`${btnBase} ${activeBtn}`}
        title="Toggle chat"
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          fill="none"
          viewBox="0 0 24 24"
          strokeWidth={1.5}
          stroke="currentColor"
          className="h-5 w-5"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M8.625 12a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Zm0 0H8.25m4.125 0a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Zm0 0H12m4.125 0a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Zm0 0h-.375M21 12c0 4.556-4.03 8.25-9 8.25a9.764 9.764 0 0 1-2.555-.337A5.972 5.972 0 0 1 5.41 20.97a5.969 5.969 0 0 1-.474-.065 4.48 4.48 0 0 0 .978-2.025c.09-.457-.133-.901-.467-1.226C3.93 16.178 3 14.189 3 12c0-4.556 4.03-8.25 9-8.25s9 3.694 9 8.25Z"
          />
        </svg>
        {chatUnread > 0 && (
          <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-bold text-white">
            {chatUnread > 99 ? "99+" : chatUnread}
          </span>
        )}
      </button>

      {/* Leave */}
      <button
        type="button"
        onClick={onLeave}
        className={`${btnBase} bg-red-600 text-white hover:bg-red-500`}
        title="Leave call"
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          fill="none"
          viewBox="0 0 24 24"
          strokeWidth={1.5}
          stroke="currentColor"
          className="h-5 w-5"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M15.75 9V5.25A2.25 2.25 0 0 0 13.5 3h-6a2.25 2.25 0 0 0-2.25 2.25v13.5A2.25 2.25 0 0 0 7.5 21h6a2.25 2.25 0 0 0 2.25-2.25V15m3-3h-9m9 0-3-3m3 3-3 3"
          />
        </svg>
      </button>
    </div>
  );
}
