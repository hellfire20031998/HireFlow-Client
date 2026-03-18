import axios from "axios";
import type {
  CreateRoomRequest,
  JoinRoomRequest,
  RoomResponse,
} from "../types/video";

const api = axios.create({
  baseURL: "http://localhost:8010/video",
});

function authHeaders(token?: string): Record<string, string> {
  if (!token) return {};
  const bare = token.replace(/^Bearer\s+/i, "").trim();
  return bare ? { Authorization: `Bearer ${bare}` } : {};
}

export async function createRoom(
  req: CreateRoomRequest,
  accessToken?: string
): Promise<RoomResponse> {
  const { data } = await api.post<RoomResponse>("/rooms", req, {
    headers: authHeaders(accessToken),
  });
  return data;
}

export async function joinRoom(
  roomId: string,
  req: JoinRoomRequest,
  accessToken?: string
): Promise<RoomResponse> {
  const { data } = await api.post<RoomResponse>(`/rooms/${roomId}/join`, req, {
    headers: authHeaders(accessToken),
  });
  return data;
}

export async function getRoom(
  roomId: string,
  accessToken?: string
): Promise<RoomResponse> {
  const { data } = await api.get<RoomResponse>(`/rooms/${roomId}`, {
    headers: authHeaders(accessToken),
  });
  return data;
}
