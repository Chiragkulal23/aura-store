import { io, Socket } from 'socket.io-client';
import { getSocketBase } from '@/config/api';

const SOCKET_URL = getSocketBase();

let socket: Socket | null = null;

export function getSocket() {
  if (!socket) {
    socket = io(SOCKET_URL, {
      transports: ['websocket'],
      withCredentials: true,
    });
  }
  return socket;
}

export function joinAdminRoom() {
  const s = getSocket();
  s.emit('joinAdmin');
}

export function joinUserRoom(userId: string) {
  const s = getSocket();
  if (userId) {
    s.emit('joinUser', userId);
  }
}
