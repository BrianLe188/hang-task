import StoreProvider from "@/store/provider";
import { PropsWithChildren } from "react";

export default async function InitialStateLayout({
  children,
}: PropsWithChildren) {
  return <StoreProvider>{children}</StoreProvider>;
}
