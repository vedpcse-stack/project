const { Server } = require('socket.io');

const userSockets = new Map(); // userId -> Set of socketIds

const initSocket = (server) => {
  const io = new Server(server, {
    cors: {
      origin: '*',
      methods: ['GET', 'POST', 'PUT', 'DELETE']
    }
  });

  io.on('connection', (socket) => {
    console.log(`Socket connected: ${socket.id}`);

    socket.on('register', (userId) => {
      if (userId) {
        if (!userSockets.has(userId)) {
          userSockets.set(userId, new Set());
        }
        userSockets.get(userId).add(socket.id);
        console.log(`User ${userId} registered socket ${socket.id}`);
      }
    });

    socket.on('disconnect', () => {
      console.log(`Socket disconnected: ${socket.id}`);
      for (const [userId, sockets] of userSockets.entries()) {
        if (sockets.has(socket.id)) {
          sockets.delete(socket.id);
          if (sockets.size === 0) {
            userSockets.delete(userId);
          }
          console.log(`User ${userId} de-registered socket ${socket.id}`);
          break;
        }
      }
    });
  });

  return io;
};

const sendRealtimeNotification = (io, userId, notification) => {
  const sockets = userSockets.get(userId.toString());
  if (sockets && io) {
    sockets.forEach((socketId) => {
      io.to(socketId).emit('notification', notification);
    });
    console.log(`Realtime notification sent to user ${userId} on sockets: ${Array.from(sockets).join(', ')}`);
  }
};

module.exports = {
  initSocket,
  sendRealtimeNotification
};
