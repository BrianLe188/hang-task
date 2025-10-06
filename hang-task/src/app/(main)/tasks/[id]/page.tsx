import TaskForm from "@/components/task-form";
import InvalidId from "@/components/error/invalid-id";
import NotExist from "@/components/error/not-exist";
import { getTask } from "@/actions/task";

interface Props {
  params: Promise<{
    id: string;
  }>;
}

export default async function Page({ params }: Props) {
  const { id } = await params;

  const taskId = parseInt(id);

  if (isNaN(taskId)) {
    return <InvalidId type="task" />;
  }

  const task = await getTask(taskId);

  if (!task) {
    return <NotExist type="task" />;
  }

  return <TaskForm initialData={task} />;
}
