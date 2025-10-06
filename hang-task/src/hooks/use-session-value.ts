import { useSession } from "next-auth/react";

export function useSessionValue() {
  const { data: session, status } = useSession();

  return {
    userInfo: session?.user.info,
    accessToken: session?.user.access_token,
    status,
  };
}
