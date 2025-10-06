import { TableHead, TableRow } from "@/components/ui/table";
import { IconChevronDown, IconChevronUp } from "@tabler/icons-react";
import { flexRender, HeaderGroup } from "@tanstack/react-table";

interface Props<T> {
  headerGroup: HeaderGroup<T>;
}

export function TableRowAction<T>({ headerGroup }: Props<T>) {
  return (
    <TableRow key={headerGroup.id}>
      {headerGroup.headers.map((header) => {
        return (
          <TableHead
            key={header.id}
            colSpan={header.colSpan}
            {...(header.column.getCanSort()
              ? {
                  onClick: header.column.getToggleSortingHandler(),
                  className: "cursor-pointer select-none",
                }
              : {})}
          >
            <div className="flex items-center">
              {header.isPlaceholder
                ? null
                : flexRender(
                    header.column.columnDef.header,
                    header.getContext(),
                  )}
              {header.column.getCanSort()
                ? {
                    asc: <IconChevronUp className="ml-2 h-4 w-4" />,
                    desc: <IconChevronDown className="ml-2 h-4 w-4" />,
                  }[header.column.getIsSorted() as string]
                : null}
            </div>
          </TableHead>
        );
      })}
    </TableRow>
  );
}
