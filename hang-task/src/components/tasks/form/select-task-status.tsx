"use client";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectProps,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { IconCircleDot } from "@tabler/icons-react";
import { useTranslations } from "next-intl";

export default function SelectTaskStatus({
  id,
  ...props
}: SelectProps & { id?: string }) {
  const t = useTranslations();

  return (
    <Select {...props}>
      <SelectTrigger id={id} className="w-full">
        <SelectValue placeholder={t("task.select_status")} />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value="Done">
          <IconCircleDot className="text-green-500" />
          {t("task.done")}
        </SelectItem>
        <SelectItem value="In Progress">
          <IconCircleDot className="text-blue-500" />
          {t("task.in_progress")}
        </SelectItem>
        <SelectItem value="Not Started">
          <IconCircleDot className="text-red-500" />
          {t("task.not_started")}
        </SelectItem>
      </SelectContent>
    </Select>
  );
}
