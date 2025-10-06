/* eslint-disable react-hooks/exhaustive-deps */
"use client";

import ContentEditor from "@/components/content-editor";
import SelectTaskMember from "@/components/tasks/form/select-task-member";
import SelectTaskPriority from "@/components/tasks/form/select-task-priority";
import SelectTaskStatus from "@/components/tasks/form/select-task-status";
import SelectTaskType from "@/components/tasks/form/select-task-type";
import { DatePicker } from "@/components/ui/date-picker";
import { TaskBaseSchemaInfer, TaskSchemaInfer } from "@/validations/task";
import {
  IconCalendar,
  IconCalendarBolt,
  IconFlag,
  IconTag,
  IconTarget,
  IconUser,
} from "@tabler/icons-react";
import debounce from "lodash/debounce";
import { useCallback, useEffect, useRef, useState } from "react";
import Attachments from "./attachments";
import FieldValue from "./field-value";
import { useTranslations } from "next-intl";
import { useAppDispatch } from "@/store/hooks";
import { addMembers } from "@/store/slices/member-slice";
import {
  ActivityBaseSchemaInfer,
  ActivityFormSchemaInfer,
} from "@/validations/activity";

async function createActivity(body: ActivityFormSchemaInfer) {
  const response = await fetch("/api/activities", {
    method: "POST",
    body: JSON.stringify(body),
  });

  const data = await response.json();

  return data as ActivityBaseSchemaInfer;
}

async function updateTask(
  id: number,
  field: keyof TaskBaseSchemaInfer,
  value: string | number,
) {
  const response = await fetch(`/api/tasks/${id}`, {
    method: "PUT",
    body: JSON.stringify({ [field]: value }),
  });

  const data = await response.json();

  if (data && field !== "content") {
    await createActivity({
      type: `update_${field}`,
      taskId: id,
      extra: {
        field,
        value,
      },
    });
  }

  return data as TaskSchemaInfer;
}

export default function MainDetailPanel({ task }: { task: TaskSchemaInfer }) {
  const t = useTranslations();
  const dispatch = useAppDispatch();

  const [content, setContent] = useState(task.content);

  const debounceUpdate = useRef(
    debounce((newContent: string) => {
      updateTask(task.id, "content", newContent);
    }, 500),
  ).current;

  const isFirstRun = useRef(true);

  const onContentChange = useCallback(
    (val: string) => {
      setContent(val);
      if (isFirstRun.current) {
        isFirstRun.current = false;
        return;
      }
      debounceUpdate(val);
    },
    [debounceUpdate],
  );

  useEffect(() => {
    if (task.assignee) {
      dispatch(addMembers([task.assignee]));
    }
  }, [task.id]);

  return (
    <div className="space-y-10 pr-6">
      <h1 className="font-bold text-2xl">{task.title}</h1>
      <div className="grid grid-cols-2 gap-10">
        <div className="space-y-4">
          <FieldValue name={t("task.status")} icon={IconTarget}>
            <SelectTaskStatus
              id="status"
              defaultValue={task.status}
              onValueChange={(value) => updateTask(task.id, "status", value)}
            />
          </FieldValue>
          <FieldValue name={t("task.due_date")} icon={IconCalendar}>
            <DatePicker mode="single" selected={new Date()} />
          </FieldValue>
          <FieldValue name={t("task.created_at")} icon={IconCalendarBolt}>
            <DatePicker mode="single" selected={new Date()} disabled />
          </FieldValue>
        </div>
        <div className="space-y-4">
          <FieldValue name={t("task.assignee")} icon={IconUser}>
            <SelectTaskMember
              id="assignee"
              placeholder={t("task.select_assignee")}
              defaultValue={task.assigneeId?.toString()}
              onValueChange={(value) =>
                updateTask(task.id, "assigneeId", value)
              }
            />
          </FieldValue>
          <FieldValue name={t("task.priority")} icon={IconFlag}>
            <SelectTaskPriority
              id="priority"
              defaultValue={task.priority?.toString()}
              onValueChange={(value) => updateTask(task.id, "priority", value)}
            />
          </FieldValue>
          <FieldValue name={t("task.type")} icon={IconTag}>
            <SelectTaskType
              id="type"
              defaultValue={task.type}
              onValueChange={(value) => updateTask(task.id, "type", value)}
            />
          </FieldValue>
        </div>
      </div>
      <div>
        <ContentEditor value={content} onChange={onContentChange} />
      </div>
      <Attachments pointerKey={task.clientPointerKey} />
    </div>
  );
}
