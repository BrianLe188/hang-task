"use client";

import { useSessionValue } from "@/hooks/use-session-value";
import { createActivitySocket } from "@/lib/socket";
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

export function useActivitySocket() {
  const context = useContext(SocketContext);
  if (context === initialState) {
    throw new Error("useSocket must be used within a ActivitySocketProvider.");
  }
  return context;
}

export default function ActivitySocketProvider({
  children,
}: PropsWithChildren) {
  const { userInfo } = useSessionValue();

  const [socket, setSocket] = useState<Socket | null>(null);

  useEffect(() => {
    if (!userInfo?.id) return;

    const sock = createActivitySocket(userInfo.id);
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
