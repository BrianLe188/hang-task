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
  IconDotsVertical,
  IconLayoutColumns,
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
import { UserBaseSchemaInfer } from "@/validations/user";
import Link from "next/link";
import { redirect } from "next/navigation";
import qs from "query-string";
import { useEffect, useId, useMemo, useState } from "react";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";
import { useTranslations } from "next-intl";

async function deleteMember(id: number) {
  const response = await fetch(`/api/users/${id}`, { method: "DELETE" });

  if (response.ok) {
    toast.success("Deleted");
    return null;
  }
}

async function fetchTeam(query: {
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

  const response = await fetch(`/api/users?${qs.stringify(query)}`);

  const { rows, total } = await response.json();

  return {
    rows: (rows as UserBaseSchemaInfer[]).map((item) => ({
      ...item,
      createdAt: new Date(item.createdAt!),
    })),
    total,
  };
}

export function TeamTable({
  data: initialData,
}: {
  data: UserBaseSchemaInfer[];
}) {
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

  const columns = useMemo<ColumnDef<UserBaseSchemaInfer>[]>(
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
        accessorKey: "picture",
        header: t("member.picture"),
        cell: ({ row }) => (
          <UserAvatar src={row.original.picture} name={row.original.name} />
        ),
        enableSorting: false,
      },
      {
        accessorKey: "name",
        header: t("member.name"),
        cell: ({ row }) => {
          return (
            <Link
              href={`/members/${row.original.id}/detail`}
              className="hover:underline"
            >
              {row.original.name}
            </Link>
          );
        },
        enableHiding: false,
        enableSorting: true,
      },
      {
        accessorKey: "email",
        header: "Email",
        cell: ({ row }) => <p>{row.original.email}</p>,
        enableSorting: true,
      },
      {
        accessorKey: "phone",
        header: t("member.phone"),
        cell: ({ row }) => <p>{row.original.phone}</p>,
        enableSorting: false,
      },
      {
        accessorKey: "createdAt",
        header: t("member.created_at"),
        cell: ({ row }) => (
          <p>{row.original.createdAt?.toLocaleDateString()}</p>
        ),
        enableSorting: true,
      },
      {
        id: "actions",
        cell: ({ row }) => {
          const onDelete = async () => {
            await deleteMember(row.original.id);

            fetchTeam({
              page: pagination.pageIndex + 1,
              take: pagination.pageSize,
              orderBy: sorting,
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
                  <span className="sr-only">{t("member.open_menu")}</span>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-32">
                <DropdownMenuItem asChild>
                  <Link href={`/members/${row.original.id}`}>
                    {t("member.edit")}
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuItem>{t("member.make_a_copy")}</DropdownMenuItem>
                <DropdownMenuItem>{t("member.favorite")}</DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem variant="destructive" onClick={onDelete}>
                  {t("member.delete")}
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          );
        },
      },
    ],
    [pagination.pageIndex, pagination.pageSize, sorting, t],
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

  const onRedirectToNew = () => redirect("/members/new");

  useEffect(() => {
    fetchTeam({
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
                  {t("member.customize_columns")}
                </span>
                <span className="lg:hidden">{t("member.column")}</span>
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
                      {t(`member.${column.id}`)}
                    </DropdownMenuCheckboxItem>
                  );
                })}
            </DropdownMenuContent>
          </DropdownMenu>
          <Button variant="outline" size="sm" onClick={onRedirectToNew}>
            <IconPlus />
            <span className="hidden lg:inline">{t("member.add_member")}</span>
          </Button>
        </div>
      </div>
      <div className="grid grid-cols-2 items-center gap-2">
        <Input
          placeholder={t("member.search_member")}
          onChange={(event) =>
            table.getColumn("name")?.setFilterValue(event.target.value)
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
                      {t("member.no_results")}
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
