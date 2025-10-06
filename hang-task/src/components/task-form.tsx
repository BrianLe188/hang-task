/* eslint-disable react-hooks/exhaustive-deps */
/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import ContentEditor from "@/components/content-editor";
import SelectTaskMember from "@/components/tasks/form/select-task-member";
import SelectTaskPriority from "@/components/tasks/form/select-task-priority";
import SelectTaskStatus from "@/components/tasks/form/select-task-status";
import SelectTaskType from "@/components/tasks/form/select-task-type";
import { Button } from "@/components/ui/button";
import { DatePicker } from "@/components/ui/date-picker";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import {
  ResizableHandle,
  ResizablePanel,
  ResizablePanelGroup,
} from "@/components/ui/resizable";
import FileUpload06 from "@/components/upload/file-upload-06";
import { useSessionValue } from "@/hooks/use-session-value";
import { useAppDispatch } from "@/store/hooks";
import { addMembers } from "@/store/slices/member-slice";
import {
  taskFormSchema,
  TaskFormSchemaInfer,
  TaskSchemaInfer,
} from "@/validations/task";
import { zodResolver } from "@hookform/resolvers/zod";
import { IconLoader } from "@tabler/icons-react";
import { useTranslations } from "next-intl";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { v4 } from "uuid";
import { useToast } from "@/components/ui/toast";

interface TaskFormProps {
  initialData?: TaskSchemaInfer;
}

function generateDefaultValues(obj: Partial<TaskFormSchemaInfer>) {
  return {
    clientPointerKey: v4(),
    ...obj,
  };
}

export default function TaskForm({ initialData }: TaskFormProps) {
  const { toast } = useToast();

  const t = useTranslations();
  const { userInfo } = useSessionValue();

  const dispatch = useAppDispatch();

  const form = useForm<TaskFormSchemaInfer>({
    resolver: zodResolver(taskFormSchema),
    defaultValues: generateDefaultValues(initialData || {}),
  });

  const router = useRouter();

  const [isSubmiting, setIsSubmiting] = useState(false);

  const onSubmit = async (values: TaskFormSchemaInfer) => {
    try {
      setIsSubmiting(true);
      let response = null;

      const body = JSON.stringify(values);

      if (initialData?.id) {
        response = await fetch(`/api/tasks/${initialData.id}`, {
          method: "PUT",
          body,
        });
      } else {
        response = await fetch("/api/tasks", {
          method: "POST",
          body,
        });
      }

      const data = await response.json();

      if (data) {
        toast({
          title: "",
          variant: "success",
        });
        router.back();
      }
    } catch (error: any) {
      toast({ title: error, variant: "destructive" });
    } finally {
      setIsSubmiting(true);
    }
  };

  useEffect(() => {
    if (initialData) {
      const isMember = (
        member: typeof initialData.reviewer | undefined,
      ): member is NonNullable<typeof initialData.reviewer> =>
        member !== undefined && member !== null;

      const members = [initialData?.reviewer, initialData?.assignee].filter(
        isMember,
      );
      dispatch(addMembers(members));
    }
  }, [userInfo?.id]);

  return (
    <Form {...form}>
      <ResizablePanelGroup direction="horizontal">
        <ResizablePanel defaultSize={60} minSize={40}>
          <div className="flex flex-col gap-4 overflow-y-auto pr-4 text-sm">
            <form
              onSubmit={form.handleSubmit(onSubmit)}
              className="flex flex-col gap-4"
            >
              <FormField
                name="title"
                render={({ field }) => (
                  <FormItem className="flex flex-col gap-3">
                    <FormLabel htmlFor={field.name}>
                      {t("task.title")}
                    </FormLabel>
                    <FormControl>
                      <Input
                        id={field.name}
                        placeholder={t("task.enter_title")}
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <div className="grid grid-cols-3 gap-4">
                <FormField
                  name="type"
                  render={({ field }) => (
                    <FormItem className="flex flex-col gap-3">
                      <FormLabel htmlFor={field.name}>
                        {t("task.section_type")}
                      </FormLabel>
                      <FormControl>
                        <SelectTaskType
                          id={field.name}
                          {...field}
                          onValueChange={field.onChange}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  name="priority"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel htmlFor={field.name}>
                        {t("task.priority")}
                      </FormLabel>
                      <FormControl>
                        <SelectTaskPriority
                          id={field.name}
                          {...field}
                          onValueChange={field.onChange}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  name="status"
                  render={({ field }) => (
                    <FormItem className="flex flex-col gap-3">
                      <FormLabel htmlFor={field.name}>
                        {t("task.status")}
                      </FormLabel>
                      <FormControl>
                        <SelectTaskStatus
                          id={field.name}
                          {...field}
                          onValueChange={field.onChange}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <FormField
                  name="reviewerId"
                  render={({ field }) => (
                    <FormItem className="flex flex-col gap-3">
                      <FormLabel htmlFor={field.name}>
                        {t("task.reviewer")}
                      </FormLabel>
                      <FormControl>
                        <SelectTaskMember
                          id={field.name}
                          placeholder={t("task.select_reviewer")}
                          {...field}
                          value={field.value?.toString()}
                          onValueChange={(e) => field.onChange(Number(e))}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  name="assigneeId"
                  render={({ field }) => (
                    <FormItem className="flex flex-col gap-3">
                      <FormLabel htmlFor={field.name}>
                        {t("task.assignee")}
                      </FormLabel>
                      <FormControl>
                        <SelectTaskMember
                          id={field.name}
                          placeholder={t("task.select_assignee")}
                          {...field}
                          value={field.value?.toString()}
                          onValueChange={(e) => field.onChange(Number(e))}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
              <FormField
                name="dueDate"
                render={({ field }) => (
                  <FormItem className="flex flex-col gap-3 col-span-2">
                    <FormLabel htmlFor={field.name}>
                      {t("task.due_date")}
                    </FormLabel>
                    <FormControl>
                      <DatePicker
                        id={field.name}
                        mode="single"
                        selected={field.value}
                        onSelect={field.onChange}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                name="content"
                render={({ field }) => (
                  <FormItem className="mt-3">
                    <FormControl>
                      <ContentEditor
                        value={field.value}
                        onChange={field.onChange}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <Button type="submit" className="mt-5">
                {isSubmiting ? (
                  <IconLoader className="animate-spin repeat-infinite" />
                ) : (
                  t("task.submit")
                )}
              </Button>
            </form>
          </div>
        </ResizablePanel>
        <ResizableHandle />
        <ResizablePanel defaultSize={40} minSize={40}>
          <div className="pl-4">
            <FileUpload06
              pointerKey={form.getValues("clientPointerKey")}
              accept=".xls,.xlsx,.doc,.docx,image/*,.pdf"
            />
          </div>
        </ResizablePanel>
      </ResizablePanelGroup>
    </Form>
  );
}
