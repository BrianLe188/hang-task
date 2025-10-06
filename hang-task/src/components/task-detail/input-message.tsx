"use client";

import { sendMessage } from "@/actions/activity";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { IconSend } from "@tabler/icons-react";
import { useTranslations } from "next-intl";
import { ChangeEvent, KeyboardEvent, useState } from "react";

interface Props {
  taskId: number;
}

export default function InputMessage({ taskId }: Props) {
  const t = useTranslations();

  const [message, setMessage] = useState("");

  const onChangeMessage = (e: ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;

    setMessage(value);
  };

  const onKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    const key = e.key;
    if (key === "Enter") {
      onSubmit();
    }
  };

  const onSubmit = async () => {
    if (message && taskId) {
      await sendMessage({
        taskId,
        type: "send_message",
        extra: { value: message },
      });

      setMessage("");
    }
  };

  return (
    <div className="pl-6 mb-1 mr-1 relative">
      <Input
        className="px-5 pr-14 py-6"
        placeholder={t("task.enter_message")}
        value={message}
        onChange={onChangeMessage}
        onKeyDown={onKeyDown}
      />
      <Button
        variant={"ghost"}
        size={"icon"}
        className="absolute top-1/2 -translate-y-1/2 right-3"
        onClick={onSubmit}
      >
        <IconSend className="text-gray-500" />
      </Button>
    </div>
  );
}
