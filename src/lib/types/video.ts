export interface CreateRoomRequest {
  interviewId: string;
  hostId: string;
  hostName: string;
}

export interface JoinRoomRequest {
  userId: string;
  username: string;
}

export interface Participant {
  userId: string;
  username: string;
}

export interface RoomResponse {
  roomId: string;
  interviewId: string;
  hostId: string;
  joinUrl: string;
  participants: Participant[];
}

export type SignalType =
  | "JOIN"
  | "OFFER"
  | "ANSWER"
  | "ICE_CANDIDATE"
  | "LEAVE";

export interface SignalMessage {
  type: SignalType;
  roomId: string;
  fromUserId: string;
  fromUsername?: string;
  toUserId?: string | null;
  sdp?: string | null;
  candidate?: string | null;
}

export interface ChatMessage {
  roomId: string;
  fromUserId: string;
  fromUserName?: string;
  content: string;
  timestamp: string;
}
