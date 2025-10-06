"use client";

import * as React from "react";
import { ChevronDownIcon } from "lucide-react";
import { type DateRange } from "react-day-picker";

import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { useTranslations } from "next-intl";

interface Props {
  selected: DateRange;
  onSelect: (range?: DateRange) => void;
}

export default function Calendar23({ selected: value, onSelect }: Props) {
  const t = useTranslations();

  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          id="dates"
          className="justify-between font-normal w-full"
        >
          {value?.from && value?.to
            ? `${value.from.toLocaleDateString()} - ${value.to.toLocaleDateString()}`
            : t("task.select_date_range")}
          <ChevronDownIcon />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-auto overflow-hidden p-0">
        <Calendar
          mode="range"
          selected={value}
          captionLayout="dropdown"
          onSelect={onSelect}
        />
      </PopoverContent>
    </Popover>
  );
}
