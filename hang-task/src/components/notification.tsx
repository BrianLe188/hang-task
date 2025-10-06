/* eslint-disable react-hooks/exhaustive-deps */
/* eslint-disable @typescript-eslint/no-unused-vars */

"use client";

import React, { memo, useCallback, useEffect, useState } from "react";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Button } from "@/components/ui/button";
import { IconBell, IconLoader } from "@tabler/icons-react";
import InfiniteScroll from "@/components/ui/infinite-scroll";
import qs from "query-string";
import { useNotificationSocket } from "@/contexts/notification-socket-context";
import { NotificationBaseSchemaInfer } from "@/validations/notification";
import { Badge } from "@/components/ui/badge";
import { useSessionValue } from "@/hooks/use-session-value";
import { useRouter } from "next/navigation";
import { SortingState } from "@tanstack/react-table";
import { objectToSearchParam } from "@/lib/utils";
import { useTranslations } from "next-intl";

async function fetchNotifications(query: {
  page?: number;
  take?: number;
  receiverId?: number;
  orderBy?: SortingState | string;
}) {
  if (query?.orderBy && typeof query.orderBy !== "string") {
    query["orderBy"] = objectToSearchParam(
      query.orderBy.reduce(
        (prev, next) => ({
          ...prev,
          [next.id]: next.desc ? "desc" : "asc",
        }),
        {} as Record<string, string>,
      ),
    );
  }

  const response = await fetch(`/api/notifications?${qs.stringify(query)}`);

  const { rows, total, totalPages } = await response.json();

  return {
    rows: (rows as NotificationBaseSchemaInfer[]).map((item) => ({
      ...item,
      createdAt: new Date(item.createdAt!),
    })),
    total,
    totalPages,
  };
}

async function fetchCountNotification(query: { receiverId?: number }) {
  const response = await fetch(
    `/api/notifications/count?${qs.stringify(query)}`,
  );

  return await response.json();
}

async function deleteNotification(id: number) {
  await fetch(`/api/notifications/${id}`, { method: "DELETE" });
}

export default function Notification() {
  const t = useTranslations();
  const { socket } = useNotificationSocket();
  const { userInfo } = useSessionValue();

  const [notifications, setNotifications] = useState<
    NotificationBaseSchemaInfer[]
  >([]);
  const [page, setPage] = useState(1);
  const take = 10;
  const [isLoading, setIsLoading] = useState(false);
  const [hasMore, setHasMore] = useState(true);
  const [count, setCount] = useState(0);

  const getNotifications = useCallback(async () => {
    setIsLoading(true);
    try {
      const { rows, totalPages } = await fetchNotifications({
        page,
        take,
        receiverId: userInfo?.id,
        orderBy: [
          {
            id: "createdAt",
            desc: true,
          },
        ],
      });
      if (rows) {
        setNotifications((prev) => [...prev, ...rows]);
        setPage((prev) => prev + 1);
        if (page >= totalPages) setHasMore(false);
      }
    } catch (error) {
    } finally {
      setIsLoading(false);
    }
  }, [page, userInfo?.id]);

  const getCount = async () => {
    try {
      const data = await fetchCountNotification({ receiverId: userInfo?.id });

      setCount(data);
    } catch (error) {}
  };

  const onRemoveNotification = useCallback((id: number) => {
    setNotifications((state) => state.filter((item) => item.id !== id));
    setCount((state) => state - 1 || 0);
  }, []);

  useEffect(() => {
    if (!socket) return;

    const onNewNotification = (data: NotificationBaseSchemaInfer) => {
      setNotifications((state) => [data, ...state]);
      setCount((state) => state + 1);
    };

    socket.on("new-notification", onNewNotification);

    return () => {
      socket.off("new-notification", onNewNotification);
    };
  }, [socket]);

  useEffect(() => {
    getCount();
  }, []);

  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button className="relative" variant="ghost">
          <IconBell />
          {!!count && (
            <Badge className="absolute -top-1 -right-1 bg-red-500 dark:text-white rounded-full p-0 h-5 w-5">
              {count}
            </Badge>
          )}
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-80 p-0 bg-white dark:bg-neutral-900 border border-gray-200 dark:border-neutral-700 shadow-lg">
        <div className="px-4 py-2 border-b border-gray-200 dark:border-neutral-700 font-semibold text-lg text-gray-900 dark:text-gray-100">
          {t("notification.title")}
        </div>
        <div className="max-h-96 overflow-y-auto">
          <InfiniteScroll
            hasMore={hasMore}
            isLoading={isLoading}
            next={getNotifications}
            threshold={1}
          >
            {notifications.length === 0 && !isLoading ? (
              <div className="p-4 text-center text-gray-500 dark:text-gray-400">
                {t("notification.no_notifications")}
              </div>
            ) : (
              notifications.map((notification) => (
                <NotificationItem
                  key={notification.id}
                  notification={notification}
                  onClick={onRemoveNotification}
                />
              ))
            )}
            {isLoading && (
              <div className="py-4 flex justify-center">
                <IconLoader className="animate-spin" />
              </div>
            )}
          </InfiniteScroll>
        </div>
      </PopoverContent>
    </Popover>
  );
}

const NotificationItem = memo(
  ({
    notification,
    onClick,
  }: {
    notification: NotificationBaseSchemaInfer;
    onClick: (id: number) => void;
  }) => {
    const router = useRouter();

    const onAction = () => {
      deleteNotification(notification.id);

      onClick(notification.id);

      if (notification.extra?.taskId) {
        return router.push(`/tasks/${notification.extra.taskId}/detail`);
      }
    };

    return (
      <div
        key={notification.id}
        className="flex items-start gap-2 px-4 py-3 border-b border-gray-200 dark:border-neutral-700 last:border-b-0 hover:bg-gray-100 dark:hover:bg-neutral-800 transition-colors hover:cursor-pointer"
        onClick={onAction}
      >
        <div className="flex-1">
          <div className="text-sm text-gray-800 dark:text-gray-100">
            {notification.template}
          </div>
          <div className="text-xs text-gray-400 dark:text-gray-400 mt-1">
            {notification.createdAt.toString()}
          </div>
        </div>
      </div>
    );
  },
);

NotificationItem.displayName = "NotificationItem";
