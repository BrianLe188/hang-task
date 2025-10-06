"use server";

import { auth, signIn } from "@/auth";

export async function getSessionValue() {
  const session = await auth();

  return {
    userInfo: session?.user.info,
    accessToken: session?.user.access_token,
  };
}

export async function googleSignIn() {
  await signIn("google", { redirectTo: "/" });
}
