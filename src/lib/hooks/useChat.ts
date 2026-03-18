"use client";

import { useCallback, useRef, useState } from "react";
import type { ChatMessage, Participant } from "../types/video";

interface UseChatOptions {
  roomId: string;
  userId: string;
  userName?: string;
  sendFn: (message: ChatMessage) => void;
}

export function useChat({ roomId, userId, userName, sendFn }: UseChatOptions) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [nameMap, setNameMap] = useState<Record<string, string>>(() => {
    const map: Record<string, string> = {};
    if (userName) map[userId] = userName;
    return map;
  });
  const panelOpenRef = useRef(false);
  const sendFnRef = useRef(sendFn);
  sendFnRef.current = sendFn;

  const updateNamesFromParticipants = useCallback(
    (participants: Participant[]) => {
      setNameMap((prev) => {
        const next = { ...prev };
        let changed = false;
        for (const p of participants) {
          if (p.username && next[p.userId] !== p.username) {
            next[p.userId] = p.username;
            changed = true;
          }
        }
        return changed ? next : prev;
      });
    },
    []
  );

  const handleIncoming = useCallback((msg: ChatMessage) => {
    setMessages((prev) => [...prev, msg]);
    if (msg.fromUserName) {
      setNameMap((prev) => {
        if (prev[msg.fromUserId] === msg.fromUserName) return prev;
        return { ...prev, [msg.fromUserId]: msg.fromUserName! };
      });
    }
    if (!panelOpenRef.current) {
      setUnreadCount((prev) => prev + 1);
    }
  }, []);

  const sendMessage = useCallback(
    (content: string) => {
      if (!content.trim()) return;
      sendFnRef.current({
        roomId,
        fromUserId: userId,
        fromUserName: userName,
        content: content.trim(),
        timestamp: new Date().toISOString(),
      });
    },
    [roomId, userId, userName]
  );

  const setPanelOpen = useCallback((open: boolean) => {
    panelOpenRef.current = open;
    if (open) setUnreadCount(0);
  }, []);

  const getDisplayName = useCallback(
    (id: string) => nameMap[id] ?? id,
    [nameMap]
  );

  return {
    messages,
    unreadCount,
    handleIncoming,
    sendMessage,
    setPanelOpen,
    getDisplayName,
    updateNamesFromParticipants,
  };
}
