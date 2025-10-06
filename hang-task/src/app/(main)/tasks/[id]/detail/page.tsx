import TaskDetail from "@/components/task-detail";

export default async function Page({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  const taskId = parseInt(id);

  return <TaskDetail id={taskId} />;
}
