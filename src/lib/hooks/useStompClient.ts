"use client";

import { useEffect, useRef, useCallback } from "react";
import { Client, type IMessage } from "@stomp/stompjs";
import type { SignalMessage, ChatMessage } from "../types/video";

const BROKER_URL = "ws://localhost:7999/ws";

interface UseStompClientOptions {
  roomId: string;
  onSignal: (signal: SignalMessage) => void;
  onChat?: (message: ChatMessage) => void;
  onConnect?: () => void;
  onDisconnect?: () => void;
  onError?: (error: string) => void;
}

export function useStompClient({
  roomId,
  onSignal,
  onChat,
  onConnect,
  onDisconnect,
  onError,
}: UseStompClientOptions) {
  const clientRef = useRef<Client | null>(null);
  const onSignalRef = useRef(onSignal);
  const onChatRef = useRef(onChat);
  const onConnectRef = useRef(onConnect);
  const onDisconnectRef = useRef(onDisconnect);
  const onErrorRef = useRef(onError);

  onSignalRef.current = onSignal;
  onChatRef.current = onChat;
  onConnectRef.current = onConnect;
  onDisconnectRef.current = onDisconnect;
  onErrorRef.current = onError;

  useEffect(() => {
    if (!roomId) return;

    const client = new Client({
      brokerURL: BROKER_URL,
      reconnectDelay: 5000,
      onConnect: () => {
        client.subscribe(
          `/topic/room/${roomId}`,
          (message: IMessage) => {
            try {
              const signal: SignalMessage = JSON.parse(message.body);
              onSignalRef.current(signal);
            } catch {
              console.error("Failed to parse signal message");
            }
          }
        );

        client.subscribe(
          `/topic/room/${roomId}/chat`,
          (message: IMessage) => {
            try {
              const chat: ChatMessage = JSON.parse(message.body);
              onChatRef.current?.(chat);
            } catch {
              console.error("Failed to parse chat message");
            }
          }
        );

        onConnectRef.current?.();
      },
      onDisconnect: () => {
        onDisconnectRef.current?.();
      },
      onStompError: (frame) => {
        onErrorRef.current?.(frame.headers?.message ?? "STOMP error");
      },
      onWebSocketError: () => {
        onErrorRef.current?.("WebSocket connection failed");
      },
    });

    clientRef.current = client;
    client.activate();

    return () => {
      client.deactivate();
      clientRef.current = null;
    };
  }, [roomId]);

  const sendSignal = useCallback((signal: SignalMessage) => {
    const client = clientRef.current;
    if (client?.connected) {
      client.publish({
        destination: "/app/signal",
        body: JSON.stringify(signal),
      });
    }
  }, []);

  const sendChat = useCallback((message: ChatMessage) => {
    const client = clientRef.current;
    if (client?.connected) {
      client.publish({
        destination: "/app/chat",
        body: JSON.stringify(message),
      });
    }
  }, []);

  const disconnect = useCallback(() => {
    clientRef.current?.deactivate();
    clientRef.current = null;
  }, []);

  return { sendSignal, sendChat, disconnect };
}
