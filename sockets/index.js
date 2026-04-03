import { Server } from 'socket.io';

let ioInstance = null;

export function initSockets(server, origin) {
  ioInstance = new Server(server, {
    cors: {
      origin,
      methods: ['GET', 'POST', 'PUT', 'DELETE'],
    },
  });

  ioInstance.on('connection', (socket) => {
    socket.on('joinAdmin', () => {
      socket.join('admins');
    });

    socket.on('joinUser', (userId) => {
      if (userId) {
        socket.join(`user:${userId}`);
      }
    });
  });

  return ioInstance;
}

export function getIO() {
  if (!ioInstance) {
    throw new Error('Socket.io not initialized');
  }
  return ioInstance;
}

