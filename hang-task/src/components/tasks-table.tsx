"use client";

import {
  closestCenter,
  DndContext,
  KeyboardSensor,
  MouseSensor,
  TouchSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
  type UniqueIdentifier,
} from "@dnd-kit/core";
import { restrictToVerticalAxis } from "@dnd-kit/modifiers";
import {
  arrayMove,
  SortableContext,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import {
  IconChevronDown,
  IconCircleCheckFilled,
  IconDotsVertical,
  IconFlagFilled,
  IconLayoutColumns,
  IconLoader,
  IconPlus,
} from "@tabler/icons-react";
import {
  ColumnDef,
  ColumnFiltersState,
  getCoreRowModel,
  getFacetedRowModel,
  getFacetedUniqueValues,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  SortingState,
  useReactTable,
  VisibilityState,
} from "@tanstack/react-table";

import DragHandle from "@/components/table/drag-handle";
import DraggableRow from "@/components/table/draggable-row";
import TablePagination from "@/components/table/table-pagination";
import { TableRowAction } from "@/components/table/table-row-action";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Tabs, TabsContent } from "@/components/ui/tabs";
import UserAvatar from "@/components/user-avatar";
import { objectToSearchParam } from "@/lib/utils";
import { TaskSchemaInfer } from "@/validations/task";
import Link from "next/link";
import { redirect } from "next/navigation";
import qs from "query-string";
import { useEffect, useId, useMemo, useState } from "react";
import { Input } from "@/components/ui/input";
import SelectTaskStatus from "@/components/tasks/form/select-task-status";
import SelectTaskMember from "@/components/tasks/form/select-task-member";
import { toast } from "sonner";
import Calendar23 from "@/components/calendar-23";
import { DateRange } from "react-day-picker";
import { useTranslations } from "next-intl";

async function deleteTask(id: number) {
  const response = await fetch(`/api/tasks/${id}`, { method: "DELETE" });

  if (response.ok) {
    toast.success("Deleted");
  }
}

async function fetchTasks(query: {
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
        (prev, next) => {
          if (next.id === "dueDate") {
            return { ...prev, ...(next.value as object) };
          }

          return {
            ...prev,
            [next.id]: next.value,
          };
        },
        {} as Record<string, unknown>,
      ),
    );
    delete query.filter;
  }

  const response = await fetch(`/api/tasks?${qs.stringify(query)}`);

  const { rows, total, error, message } = await response.json();

  if (error) {
    toast.error(message.join(", "));
    return { rows: [], total: 0 };
  }

  return {
    rows: (rows as TaskSchemaInfer[]).map((item) => ({
      ...item,
      ...(item?.dueDate ? { dueDate: new Date(item.dueDate) } : {}),
      createdAt: new Date(item.createdAt!),
    })),
    total,
  };
}

export function TasksTable({ data: initialData }: { data: TaskSchemaInfer[] }) {
  const t = useTranslations();

  const [data, setData] = useState(() => initialData);
  const [rowSelection, setRowSelection] = useState({});
  const [columnVisibility, setColumnVisibility] = useState<VisibilityState>({});
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([]);
  const [sorting, setSorting] = useState<SortingState>([
    { id: "createdAt", desc: true },
  ]);
  const [pagination, setPagination] = useState({
    pageIndex: 0,
    pageSize: 10,
  });
  const [total, setTotal] = useState(0);

  const sortableId = useId();
  const sensors = useSensors(
    useSensor(MouseSensor, {}),
    useSensor(TouchSensor, {}),
    useSensor(KeyboardSensor, {}),
  );

  const dataIds = useMemo<UniqueIdentifier[]>(
    () => data?.map(({ id }) => id) || [],
    [data],
  );

  const columns = useMemo<ColumnDef<TaskSchemaInfer>[]>(
    () => [
      {
        id: "drag",
        header: () => null,
        cell: ({ row }) => <DragHandle id={row.original.id} />,
      },
      {
        id: "select",
        header: ({ table }) => (
          <div className="flex items-center justify-center">
            <Checkbox
              checked={
                table.getIsAllPageRowsSelected() ||
                (table.getIsSomePageRowsSelected() && "indeterminate")
              }
              onCheckedChange={(value) =>
                table.toggleAllPageRowsSelected(!!value)
              }
              aria-label="Select all"
            />
          </div>
        ),
        cell: ({ row }) => (
          <div className="flex items-center justify-center">
            <Checkbox
              checked={row.getIsSelected()}
              onCheckedChange={(value) => row.toggleSelected(!!value)}
              aria-label="Select row"
            />
          </div>
        ),
        enableSorting: false,
        enableHiding: false,
      },
      {
        accessorKey: "title",
        header: t("task.title"),
        cell: ({ row }) => {
          return (
            <Link
              href={`/tasks/${row.original.id}/detail`}
              className="hover:underline"
            >
              {row.original.title}
            </Link>
          );
        },
        enableHiding: false,
      },
      {
        accessorKey: "type",
        header: t("task.section_type"),
        cell: ({ row }) => (
          <div className="w-32">
            <Badge variant="outline" className="text-muted-foreground px-1.5">
              {row.original.type}
            </Badge>
          </div>
        ),
        enableSorting: false,
      },
      {
        accessorKey: "status",
        header: t("task.status"),
        cell: ({ row }) => (
          <Badge variant="outline" className="text-muted-foreground px-1.5">
            {row.original.status === "Done" ? (
              <IconCircleCheckFilled className="fill-green-500 dark:fill-green-400" />
            ) : (
              <IconLoader />
            )}
            {row.original.status}
          </Badge>
        ),
        enableSorting: false,
      },
      {
        accessorKey: "priority",
        header: t("task.priority"),
        cell: ({ row }) => (
          <Badge variant="outline" className="text-muted-foreground px-1.5">
            {row.original.priority === "urgent" && (
              <>
                <IconFlagFilled className="text-red-500" />
                {t("task.urgent")}
              </>
            )}
            {row.original.priority === "high" && (
              <>
                <IconFlagFilled className="text-yellow-500" />
                {t("task.high")}
              </>
            )}
            {row.original.priority === "normal" && (
              <>
                <IconFlagFilled className="text-blue-500" />
                {t("task.normal")}
              </>
            )}
            {row.original.priority === "low" && (
              <>
                <IconFlagFilled className="text-gray-500" />
                {t("task.low")}
              </>
            )}
          </Badge>
        ),
        enableSorting: false,
      },
      {
        accessorKey: "reviewerId",
        header: t("task.reviewer"),
        cell: ({ row }) => {
          const reviewer = row.original.reviewer;

          const isAssigned = reviewer.id;

          if (isAssigned) {
            return (
              <Link
                href={`/members/${reviewer.id}/detail`}
                className="flex items-center gap-2"
              >
                <UserAvatar name={reviewer.name} src={reviewer.picture} />
                <span>{reviewer.name}</span>
              </Link>
            );
          }

          return (
            <>
              <Label
                htmlFor={`${row.original.id}-reviewer`}
                className="sr-only"
              >
                {t("task.reviewer")}
              </Label>
              <Select>
                <SelectTrigger
                  className="w-38 **:data-[slot=select-value]:block **:data-[slot=select-value]:truncate"
                  size="sm"
                  id={`${row.original.id}-reviewer`}
                >
                  <SelectValue placeholder={t("task.assign_reviewer")} />
                </SelectTrigger>
                <SelectContent align="end">
                  <SelectItem value="Eddie Lake">Eddie Lake</SelectItem>
                  <SelectItem value="Jamik Tashpulatov">
                    Jamik Tashpulatov
                  </SelectItem>
                </SelectContent>
              </Select>
            </>
          );
        },
        enableSorting: false,
      },
      {
        accessorKey: "assigneeId",
        header: t("task.assignee"),
        cell: ({ row }) => {
          const assignee = row.original.assignee;
          const isAssigned = assignee?.id;

          if (isAssigned) {
            return (
              <Link
                href={`/members/${assignee.id}/detail`}
                className="flex items-center gap-2"
              >
                <UserAvatar name={assignee.name} src={assignee.picture} />
                <span>{assignee.name}</span>
              </Link>
            );
          }

          return (
            <>
              <Label
                htmlFor={`${row.original.id}-assignee`}
                className="sr-only"
              >
                Assignee
              </Label>
              <Select>
                <SelectTrigger
                  className="w-38 **:data-[slot=select-value]:block **:data-[slot=select-value]:truncate"
                  size="sm"
                  id={`${row.original.id}-assignee`}
                >
                  <SelectValue placeholder={t("task.assign_assignee")} />
                </SelectTrigger>
                <SelectContent align="end">
                  <SelectItem value="Emily Whalen">Emily Whalen</SelectItem>
                  <SelectItem value="Eddie Lake">Eddie Lake</SelectItem>
                  <SelectItem value="Jamik Tashpulatov">
                    Jamik Tashpulatov
                  </SelectItem>
                </SelectContent>
              </Select>
            </>
          );
        },
        enableSorting: false,
      },
      {
        accessorKey: "dueDate",
        header: t("task.due_date"),
        cell: ({ row }) =>
          row.original?.dueDate ? (
            <p>{row.original.dueDate.toLocaleDateString()}</p>
          ) : (
            ""
          ),
        enableSorting: true,
      },
      {
        accessorKey: "createdAt",
        header: t("task.created_at"),
        cell: ({ row }) => (
          <p>{row.original.createdAt?.toLocaleDateString()}</p>
        ),
        enableSorting: true,
      },
      {
        id: "actions",
        cell: ({ row }) => {
          const onDelete = async () => {
            await deleteTask(row.original.id);

            fetchTasks({
              page: pagination.pageIndex + 1,
              take: pagination.pageSize,
              orderBy: sorting,
              filter: columnFilters,
            }).then(({ rows, total }) => {
              setData(rows);
              setTotal(total);
            });
          };

          return (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="ghost"
                  className="data-[state=open]:bg-muted text-muted-foreground flex size-8"
                  size="icon"
                >
                  <IconDotsVertical />
                  <span className="sr-only">{"task.open_menu"}</span>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-32">
                <DropdownMenuItem asChild>
                  <Link href={`/tasks/${row.original.id}`}>
                    {t("task.edit")}
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuItem>{t("task.make_a_copy")}</DropdownMenuItem>
                <DropdownMenuItem>{t("task.favorite")}</DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem variant="destructive" onClick={onDelete}>
                  {t("task.delete")}
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          );
        },
      },
    ],
    [columnFilters, pagination.pageIndex, pagination.pageSize, sorting, t],
  );

  const pageCount = Math.ceil(total / pagination.pageSize);

  const table = useReactTable({
    data,
    columns,
    state: {
      sorting,
      columnVisibility,
      rowSelection,
      columnFilters,
      pagination,
    },
    manualPagination: true,
    manualSorting: true,
    manualFiltering: true,
    pageCount,
    enableRowSelection: true,
    enableSortingRemoval: false,
    getRowId: (row) => row.id.toString(),
    onRowSelectionChange: setRowSelection,
    onSortingChange: setSorting,
    onColumnFiltersChange: setColumnFilters,
    onColumnVisibilityChange: setColumnVisibility,
    onPaginationChange: setPagination,
    getCoreRowModel: getCoreRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFacetedRowModel: getFacetedRowModel(),
    getFacetedUniqueValues: getFacetedUniqueValues(),
  });

  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    if (active && over && active.id !== over.id) {
      setData((data) => {
        const oldIndex = dataIds.indexOf(active.id);
        const newIndex = dataIds.indexOf(over.id);
        return arrayMove(data, oldIndex, newIndex);
      });
    }
  }

  const onRedirectToNew = () => redirect("/tasks/new");

  useEffect(() => {
    fetchTasks({
      page: pagination.pageIndex + 1,
      take: pagination.pageSize,
      orderBy: sorting,
      filter: columnFilters,
    }).then(({ rows, total }) => {
      setData(rows);
      setTotal(total);
    });
  }, [pagination.pageIndex, pagination.pageSize, sorting, columnFilters]);

  return (
    <Tabs
      defaultValue="outline"
      className="w-full flex-col justify-start gap-6"
    >
      <div className="flex items-center">
        <div className="flex items-center gap-2">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" size="sm">
                <IconLayoutColumns />
                <span className="hidden lg:inline">
                  {t("task.customize_columns")}
                </span>
                <span className="lg:hidden">{t("task.columns")}</span>
                <IconChevronDown />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56">
              {table
                .getAllColumns()
                .filter(
                  (column) =>
                    typeof column.accessorFn !== "undefined" &&
                    column.getCanHide(),
                )
                .map((column) => {
                  return (
                    <DropdownMenuCheckboxItem
                      key={column.id}
                      className="capitalize"
                      checked={column.getIsVisible()}
                      onCheckedChange={(value) =>
                        column.toggleVisibility(!!value)
                      }
                    >
                      {t(`task.${column.id}`)}
                    </DropdownMenuCheckboxItem>
                  );
                })}
            </DropdownMenuContent>
          </DropdownMenu>
          <Button variant="outline" size="sm" onClick={onRedirectToNew}>
            <IconPlus />
            <span className="hidden lg:inline">{t("task.add_task")}</span>
          </Button>
        </div>
      </div>
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 items-center gap-2">
        <Input
          placeholder={t("task.search_title")}
          onChange={(event) =>
            table.getColumn("title")?.setFilterValue(event.target.value)
          }
        />
        <SelectTaskStatus
          onValueChange={(value) =>
            table.getColumn("status")?.setFilterValue(value)
          }
        />
        <SelectTaskMember
          placeholder={t("task.select_reviewer")}
          onValueChange={(value) =>
            table.getColumn("reviewerId")?.setFilterValue(value)
          }
        />
        <SelectTaskMember
          placeholder={t("task.select_assignee")}
          onValueChange={(value) =>
            table.getColumn("assigneeId")?.setFilterValue(value)
          }
        />
        <Calendar23
          selected={table.getColumn("dueDate")?.getFilterValue() as DateRange}
          onSelect={(value) =>
            table.getColumn("dueDate")?.setFilterValue(value)
          }
        />
      </div>
      <TabsContent
        value="outline"
        className="relative flex flex-col gap-4 overflow-auto"
      >
        <div className="overflow-hidden rounded-lg border">
          <DndContext
            collisionDetection={closestCenter}
            modifiers={[restrictToVerticalAxis]}
            onDragEnd={handleDragEnd}
            sensors={sensors}
            id={sortableId}
          >
            <Table>
              <TableHeader className="bg-muted sticky top-0 z-10">
                {table.getHeaderGroups().map((headerGroup) => (
                  <TableRowAction
                    key={headerGroup.id}
                    headerGroup={headerGroup}
                  />
                ))}
              </TableHeader>
              <TableBody className="**:data-[slot=table-cell]:first:w-8">
                {table.getRowModel().rows?.length ? (
                  <SortableContext
                    items={dataIds}
                    strategy={verticalListSortingStrategy}
                  >
                    {table.getRowModel().rows.map((row) => (
                      <DraggableRow key={row.id} row={row} />
                    ))}
                  </SortableContext>
                ) : (
                  <TableRow>
                    <TableCell
                      colSpan={columns.length}
                      className="h-24 text-center"
                    >
                      {t("task.no_results")}
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </DndContext>
        </div>
        <div className="flex items-center justify-between px-4">
          <div className="text-muted-foreground hidden flex-1 text-sm lg:flex">
            {table.getFilteredSelectedRowModel().rows.length} of{" "}
            {table.getFilteredRowModel().rows.length} row(s) selected.
          </div>
          <TablePagination table={table} />
        </div>
      </TabsContent>
    </Tabs>
  );
}
