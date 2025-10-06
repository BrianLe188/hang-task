import AppLayout from "@/layouts/app-layout";
import { PropsWithChildren, ReactNode } from "react";

export default function Layout({
  children,
  dialog,
}: PropsWithChildren & { dialog: ReactNode }) {
  return (
    <AppLayout>
      {children}
      {dialog}
    </AppLayout>
  );
}
