import DialogWrapper from "@/components/dialog-wrapper";
import MemberDetail from "@/components/member-detail";
import PageLoading from "@/components/page-loading";
import { Suspense } from "react";

interface Props {
  id: string;
}

export default function MemberDetailDialog({ id }: Props) {
  const userId = parseInt(id);

  return (
    <DialogWrapper className="min-w-4/5 min-h-1/3">
      <Suspense fallback={<PageLoading />}>
        <MemberDetail id={userId} />
      </Suspense>
    </DialogWrapper>
  );
}
