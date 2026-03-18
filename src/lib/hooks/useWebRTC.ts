"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { SignalMessage } from "../types/video";

const RTC_CONFIG: RTCConfiguration = {
  iceServers: [{ urls: "stun:stun.l.google.com:19302" }],
};

interface PeerState {
  connection: RTCPeerConnection;
  iceCandidateBuffer: RTCIceCandidateInit[];
  remoteDescriptionSet: boolean;
}

export interface RemoteStream {
  userId: string;
  stream: MediaStream;
}

interface UseWebRTCOptions {
  roomId: string;
  userId: string;
  userName?: string;
  sendSignal: (signal: SignalMessage) => void;
}

export function useWebRTC({ roomId, userId, userName, sendSignal }: UseWebRTCOptions) {
  const [localStream, setLocalStream] = useState<MediaStream | null>(null);
  const [remoteStreams, setRemoteStreams] = useState<RemoteStream[]>([]);
  const [micEnabled, setMicEnabled] = useState(true);
  const [cameraEnabled, setCameraEnabled] = useState(true);
  const [mediaError, setMediaError] = useState<string | null>(null);

  const peersRef = useRef<Map<string, PeerState>>(new Map());
  const localStreamRef = useRef<MediaStream | null>(null);
  const sendSignalRef = useRef(sendSignal);
  sendSignalRef.current = sendSignal;

  const initMedia = useCallback(async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: true,
        audio: true,
      });
      localStreamRef.current = stream;
      setLocalStream(stream);
      setMediaError(null);
    } catch (err) {
      const msg =
        err instanceof Error
          ? err.message
          : "Failed to access camera/microphone";
      setMediaError(msg);
    }
  }, []);

  const removePeer = useCallback((remoteUserId: string) => {
    const peer = peersRef.current.get(remoteUserId);
    if (peer) {
      peer.connection.close();
      peersRef.current.delete(remoteUserId);
      setRemoteStreams((prev) =>
        prev.filter((s) => s.userId !== remoteUserId)
      );
    }
  }, []);

  const flushIceCandidates = useCallback(async (peerState: PeerState) => {
    for (const candidate of peerState.iceCandidateBuffer) {
      try {
        await peerState.connection.addIceCandidate(candidate);
      } catch (err) {
        console.error("Failed to add buffered ICE candidate", err);
      }
    }
    peerState.iceCandidateBuffer = [];
  }, []);

  const createPeerConnection = useCallback(
    (remoteUserId: string): PeerState => {
      const existing = peersRef.current.get(remoteUserId);
      if (existing) return existing;

      const pc = new RTCPeerConnection(RTC_CONFIG);

      if (localStreamRef.current) {
        localStreamRef.current.getTracks().forEach((track) => {
          pc.addTrack(track, localStreamRef.current!);
        });
      }

      pc.ontrack = (event) => {
        const [remoteStream] = event.streams;
        if (remoteStream) {
          setRemoteStreams((prev) => {
            const filtered = prev.filter((s) => s.userId !== remoteUserId);
            return [...filtered, { userId: remoteUserId, stream: remoteStream }];
          });
        }
      };

      pc.onicecandidate = (event) => {
        if (event.candidate) {
          sendSignalRef.current({
            type: "ICE_CANDIDATE",
            roomId,
            fromUserId: userId,
            fromUsername: userName,
            toUserId: remoteUserId,
            candidate: JSON.stringify(event.candidate.toJSON()),
          });
        }
      };

      pc.onconnectionstatechange = () => {
        if (
          pc.connectionState === "failed" ||
          pc.connectionState === "disconnected"
        ) {
          removePeer(remoteUserId);
        }
      };

      const peerState: PeerState = {
        connection: pc,
        iceCandidateBuffer: [],
        remoteDescriptionSet: false,
      };
      peersRef.current.set(remoteUserId, peerState);
      return peerState;
    },
    [roomId, userId, userName, removePeer]
  );

  const handleSignal = useCallback(
    async (signal: SignalMessage) => {
      if (signal.fromUserId === userId) return;

      switch (signal.type) {
        case "JOIN": {
          const peerState = createPeerConnection(signal.fromUserId);
          try {
            const offer = await peerState.connection.createOffer();
            await peerState.connection.setLocalDescription(offer);
            sendSignalRef.current({
              type: "OFFER",
              roomId,
              fromUserId: userId,
              fromUsername: userName,
              toUserId: signal.fromUserId,
              sdp: JSON.stringify(peerState.connection.localDescription),
            });
          } catch (err) {
            console.error("Failed to create offer", err);
          }
          break;
        }

        case "OFFER": {
          if (signal.toUserId !== userId) return;
          const peerState = createPeerConnection(signal.fromUserId);
          try {
            await peerState.connection.setRemoteDescription(
              JSON.parse(signal.sdp!)
            );
            peerState.remoteDescriptionSet = true;
            await flushIceCandidates(peerState);
            const answer = await peerState.connection.createAnswer();
            await peerState.connection.setLocalDescription(answer);
            sendSignalRef.current({
              type: "ANSWER",
              roomId,
              fromUserId: userId,
              fromUsername: userName,
              toUserId: signal.fromUserId,
              sdp: JSON.stringify(peerState.connection.localDescription),
            });
          } catch (err) {
            console.error("Failed to handle offer", err);
          }
          break;
        }

        case "ANSWER": {
          if (signal.toUserId !== userId) return;
          const peerState = peersRef.current.get(signal.fromUserId);
          if (!peerState) return;
          try {
            await peerState.connection.setRemoteDescription(
              JSON.parse(signal.sdp!)
            );
            peerState.remoteDescriptionSet = true;
            await flushIceCandidates(peerState);
          } catch (err) {
            console.error("Failed to handle answer", err);
          }
          break;
        }

        case "ICE_CANDIDATE": {
          if (signal.toUserId !== userId) return;
          const peerState = peersRef.current.get(signal.fromUserId);
          if (!peerState) return;
          try {
            const candidate: RTCIceCandidateInit = JSON.parse(
              signal.candidate!
            );
            if (peerState.remoteDescriptionSet) {
              await peerState.connection.addIceCandidate(candidate);
            } else {
              peerState.iceCandidateBuffer.push(candidate);
            }
          } catch (err) {
            console.error("Failed to handle ICE candidate", err);
          }
          break;
        }

        case "LEAVE": {
          removePeer(signal.fromUserId);
          break;
        }
      }
    },
    [userId, userName, roomId, createPeerConnection, removePeer, flushIceCandidates]
  );

  const toggleMic = useCallback(() => {
    if (localStreamRef.current) {
      localStreamRef.current.getAudioTracks().forEach((t) => {
        t.enabled = !t.enabled;
      });
      setMicEnabled((prev) => !prev);
    }
  }, []);

  const toggleCamera = useCallback(() => {
    if (localStreamRef.current) {
      localStreamRef.current.getVideoTracks().forEach((t) => {
        t.enabled = !t.enabled;
      });
      setCameraEnabled((prev) => !prev);
    }
  }, []);

  const leaveCall = useCallback(() => {
    sendSignalRef.current({
      type: "LEAVE",
      roomId,
      fromUserId: userId,
      fromUsername: userName,
    });
    peersRef.current.forEach((peer) => peer.connection.close());
    peersRef.current.clear();
    setRemoteStreams([]);
    localStreamRef.current?.getTracks().forEach((t) => t.stop());
    localStreamRef.current = null;
    setLocalStream(null);
  }, [roomId, userId, userName]);

  useEffect(() => {
    const peers = peersRef.current;
    const getStream = () => localStreamRef.current;
    return () => {
      peers.forEach((peer) => peer.connection.close());
      peers.clear();
      getStream()?.getTracks().forEach((t) => t.stop());
      localStreamRef.current = null;
    };
  }, []);

  return {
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
  };
}
