"use client";

import { PropsWithChildren } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import { useRouter } from "next/navigation";

export default function DialogWrapper({
  children,
  ...props
}: PropsWithChildren & { className?: string }) {
  const router = useRouter();

  const onBack = () => router.back();

  return (
    <Dialog open onOpenChange={onBack}>
      <DialogTitle className="hidden"></DialogTitle>
      <DialogContent {...props}>{children}</DialogContent>
      <DialogDescription className="hidden"></DialogDescription>
    </Dialog>
  );
}
