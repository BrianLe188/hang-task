"use client";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectProps,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { IconFlagFilled } from "@tabler/icons-react";
import { useTranslations } from "next-intl";

export default function SelectTaskPriority({
  id,
  ...props
}: SelectProps & { id?: string }) {
  const t = useTranslations();

  return (
    <Select {...props}>
      <SelectTrigger id={id} className="w-full">
        <SelectValue placeholder={t("task.select_priority")} />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value="urgent">
          <IconFlagFilled className="text-red-500" />
          {t("task.urgent")}
        </SelectItem>
        <SelectItem value="high">
          <IconFlagFilled className="text-yellow-500" />
          {t("task.high")}
        </SelectItem>
        <SelectItem value="normal">
          <IconFlagFilled className="text-blue-500" />
          {t("task.normal")}
        </SelectItem>
        <SelectItem value="low">
          <IconFlagFilled className="text-gray-500" />
          {t("task.low")}
        </SelectItem>
      </SelectContent>
    </Select>
  );
}
