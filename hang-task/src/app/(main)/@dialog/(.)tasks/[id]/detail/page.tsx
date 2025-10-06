import TaskDetailDialog from "@/components/task-detail-dialog";

interface PageProps {
  params: Promise<{ id: string }>;
}

export default async function Page({ params }: PageProps) {
  const { id } = await params;

  return <TaskDetailDialog id={id} />;
}
