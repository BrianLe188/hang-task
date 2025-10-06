"use client";

import { io } from "socket.io-client";

export function createNotificationSocket(userId: number) {
  return io(`${process.env.NEXT_PUBLIC_SOCKET_URL}/notifications`, {
    transports: ["websocket"],
    query: { userId },
  });
}

export function createActivitySocket(userId: number) {
  return io(`${process.env.NEXT_PUBLIC_SOCKET_URL}/activities`, {
    transports: ["websocket"],
    query: { userId },
  });
}
