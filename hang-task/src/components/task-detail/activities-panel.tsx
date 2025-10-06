import { TaskSchemaInfer } from "@/validations/task";
import Activities from "./activities";
import InputMessage from "./input-message";

export default async function ActivitiesPanel({
  task,
}: {
  task: TaskSchemaInfer;
}) {
  return (
    <div className="flex flex-col h-full">
      <Activities taskId={task.id} />
      <InputMessage taskId={task.id} />
    </div>
  );
}
