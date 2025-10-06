"use client";

import { useSessionValue } from "@/hooks/use-session-value";
import { createNotificationSocket } from "@/lib/socket";
import {
  createContext,
  PropsWithChildren,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { Socket } from "socket.io-client";

interface InitialState {
  socket: Socket | null;
}

const initialState: InitialState = {
  socket: null,
};

const SocketContext = createContext(initialState);

export function useNotificationSocket() {
  const context = useContext(SocketContext);
  if (context === initialState) {
    throw new Error(
      "useSocket must be used within a NotificationSocketProvider.",
    );
  }
  return context;
}

export default function NotificationSocketProvider({
  children,
}: PropsWithChildren) {
  const { userInfo } = useSessionValue();

  const [socket, setSocket] = useState<Socket | null>(null);

  useEffect(() => {
    if (!userInfo?.id) return;

    const sock = createNotificationSocket(userInfo.id);
    setSocket(sock);

    return () => {
      sock.disconnect();
    };
  }, [userInfo?.id]);

  const value = useMemo(
    () => ({
      socket,
    }),
    [socket],
  );

  return (
    <SocketContext.Provider value={value}>{children}</SocketContext.Provider>
  );
}
