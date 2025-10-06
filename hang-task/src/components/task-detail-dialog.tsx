import DialogWrapper from "@/components/dialog-wrapper";
import PageLoading from "@/components/page-loading";
import TaskDetail from "@/components/task-detail";
import { Suspense } from "react";

interface Props {
  id: string;
}

export default function TaskDetailDialog({ id }: Props) {
  const taskId = parseInt(id);

  return (
    <DialogWrapper className="min-w-4/5 min-h-1/3">
      <Suspense fallback={<PageLoading />}>
        <TaskDetail id={taskId} />
      </Suspense>
    </DialogWrapper>
  );
}
