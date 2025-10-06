/* eslint-disable @typescript-eslint/no-unused-vars */
"use client";

import InfiniteScroll from "@/components/ui/infinite-scroll";
import { useActivitySocket } from "@/contexts/activity-socket-context";
import { useSessionValue } from "@/hooks/use-session-value";
import { objectToSearchParam } from "@/lib/utils";
import { ActivityBaseSchemaInfer } from "@/validations/activity";
import { IconLoader } from "@tabler/icons-react";
import { ColumnFiltersState, SortingState } from "@tanstack/react-table";
import { useTranslations } from "next-intl";
import qs from "query-string";
import { memo, useCallback, useEffect, useRef, useState } from "react";
import UserAvatar from "../user-avatar";

async function fetchActivities(query: {
  page?: number;
  take?: number;
  orderBy?: SortingState | string;
  filter?: ColumnFiltersState;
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

  if (query?.filter) {
    Object.assign(
      query,
      query.filter.reduce(
        (prev, next) => ({
          ...prev,
          [next.id]: next.value,
        }),
        {} as Record<string, unknown>,
      ),
    );
    delete query.filter;
  }

  const response = await fetch(`/api/activities?${qs.stringify(query)}`);

  const { rows, total, error, totalPages } = await response.json();

  if (error) {
    return { rows: [], total: 0, totalPages: 0 };
  }

  return {
    rows: (rows as ActivityBaseSchemaInfer[])
      .map((item) => ({
        ...item,
        createdAt: new Date(item.createdAt!),
      }))
      .sort((a, b) => a.createdAt.getTime() - b.createdAt.getTime()),
    total,
    totalPages,
  };
}

export default function Activities({ taskId }: { taskId: number }) {
  const t = useTranslations();
  const { socket } = useActivitySocket();
  const { userInfo } = useSessionValue();

  const [activities, setActivities] = useState<ActivityBaseSchemaInfer[]>([]);
  const [page, setPage] = useState(1);
  const take = 10;
  const [isLoading, setIsLoading] = useState(false);
  const [hasMore, setHasMore] = useState(true);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  const onNext = useCallback(async () => {
    setIsLoading(true);
    try {
      const { rows, totalPages } = await fetchActivities({
        page,
        take,
        orderBy: [
          {
            id: "createdAt",
            desc: true,
          },
        ],
        filter: [
          {
            id: "taskId",
            value: taskId,
          },
        ],
      });
      if (rows) {
        setActivities((prev) => [...rows, ...prev]);
        setPage((prev) => prev + 1);
        if (page >= totalPages) setHasMore(false);
      }
    } catch (error) {
    } finally {
      setIsLoading(false);
    }
  }, [page, taskId]);

  useEffect(() => {
    if (!socket) return;

    const newActivityListener = (activity: ActivityBaseSchemaInfer) => {
      setActivities((state) => [...state, activity]);
    };

    socket.emit("join-task", { taskId });

    socket.on("new-activity", newActivityListener);

    return () => {
      socket.off("new-activity", newActivityListener);
    };
  }, [socket, taskId]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [activities]);

  return (
    <div className="flex-1 px-2 py-2 space-y-2 overflow-y-auto">
      <InfiniteScroll
        hasMore={hasMore}
        isLoading={isLoading}
        next={onNext}
        threshold={1}
      >
        {(hasMore || isLoading) && (
          <div className="py-4 flex justify-center">
            <IconLoader className="animate-spin" />
          </div>
        )}
      </InfiniteScroll>
      {activities.length === 0 ? (
        <div className="text-muted-foreground text-sm text-center">
          {t("task.no_activities")}
        </div>
      ) : (
        activities.map((activity) => (
          <ActivityContent
            key={activity.id}
            activity={activity}
            isSender={activity.creatorId === userInfo?.id}
          />
        ))
      )}
      <div ref={messagesEndRef} />
    </div>
  );
}

const ActivityContent = memo(
  ({
    activity,
    isSender,
  }: {
    activity: ActivityBaseSchemaInfer;
    isSender?: boolean;
  }) => {
    const t = useTranslations();

    const type = activity.type;
    const value = activity.extra?.value || "";
    const createdAt = activity.createdAt;
    const creator = activity.creator;

    switch (type) {
      case "send_message": {
        return (
          <div
            className={`flex flex-col space-y-1 ${isSender ? "items-end" : "items-start"}`}
          >
            <div
              className={`flex items-end gap-2 ${isSender ? "flex-row-reverse" : ""}`}
            >
              <UserAvatar name={creator.name} src={creator?.picture} />
              <div>
                <div className="text-xs font-medium text-muted-foreground mb-1 text-balance">
                  {creator.name}
                </div>
                <div
                  className={`max-w-[70vw] px-4 py-2 rounded-lg text-sm whitespace-pre-line ${
                    isSender
                      ? "bg-primary text-primary-foreground rounded-br-none"
                      : "bg-muted text-foreground rounded-bl-none"
                  }`}
                >
                  {value}
                </div>
              </div>
            </div>
            <div className="text-xs text-muted-foreground mt-1">
              <span>{new Date(createdAt).toLocaleString()}</span>
            </div>
          </div>
        );
      }
      default:
        return (
          <div className="font-medium border rounded-lg p-2 bg-muted">
            {t(`task.${type}`)}: {value}
            <div className="text-xs text-muted-foreground">
              <span>{new Date(createdAt).toLocaleString()}</span>
            </div>
          </div>
        );
    }
  },
);

ActivityContent.displayName = "ActivityContent";
