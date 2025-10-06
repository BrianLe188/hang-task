import ActivitySocketProvider from "@/contexts/activity-socket-context";
import { PropsWithChildren } from "react";

export default function SocketWrapper({ children }: PropsWithChildren) {
  return <ActivitySocketProvider>{children}</ActivitySocketProvider>;
}
