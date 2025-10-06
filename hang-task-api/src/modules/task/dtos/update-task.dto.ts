export class UpdateTaskDto {
  title?: string;
  content?: string;
  type?: string;
  status?: string;
  dueDate?: Date;
  priority?: string;
  reviewerId?: number;
  assigneeId?: number;
}
