"use client"

import * as React from "react"
import { useVirtualizer } from '@tanstack/react-virtual'
import { cn } from "@/components/lib/utils"

const Table = React.forwardRef(({
  className,
  ...props
}, ref) => {
  return (
    <div data-slot="table-container" className="relative w-full overflow-x-auto">
      <table
        ref={ref}
        data-slot="table"
        className={cn("w-full caption-bottom text-sm", className)}
        {...props} />
    </div>
  );
});
Table.displayName = 'Table';

const TableHeader = React.forwardRef(({
  className,
  ...props
}, ref) => {
  return (
    <thead
      ref={ref}
      data-slot="table-header"
      className={cn("[&_tr]:border-b", className)}
      {...props} />
  );
});
TableHeader.displayName = 'TableHeader';

const TableBody = React.forwardRef(({
  className,
  children,
  ...props
}, ref) => {
  const parentRef = React.useRef(null);
  const rowVirtualizer = useVirtualizer({
    count: React.Children.count(children),
    getScrollElement: () => parentRef.current,
    estimateSize: () => 35, // Estimated row height
    overscan: 5,
  });

  return (
    <tbody
      ref={ref}
      data-slot="table-body"
      className={cn("[&_tr:last-child]:border-0", className)}
      {...props}
    >
      <div
        ref={parentRef}
        style={{
          height: `${rowVirtualizer.getTotalSize()}px`,
          width: '100%',
          position: 'relative',
        }}
      >
        {rowVirtualizer.getVirtualItems().map((virtualRow) => (
          <div
            key={virtualRow.index}
            style={{
              position: 'absolute',
              top: 0,
              left: 0,
              width: '100%',
              height: `${virtualRow.size}px`,
              transform: `translateY(${virtualRow.start}px)`,
            }}
          >
            {React.Children.toArray(children)[virtualRow.index]}
          </div>
        ))}
      </div>
    </tbody>
  );
});
TableBody.displayName = 'TableBody';

const TableFooter = React.forwardRef(({
  className,
  ...props
}, ref) => {
  return (
    <tfoot
      ref={ref}
      data-slot="table-footer"
      className={cn("bg-muted/50 border-t font-medium [&>tr]:last:border-b-0", className)}
      {...props} />
  );
});
TableFooter.displayName = 'TableFooter';

const TableRow = React.memo(React.forwardRef(({
  className,
  ...props
}, ref) => {
  return (
    <tr
      ref={ref}
      data-slot="table-row"
      className={cn(
        "hover:bg-muted/50 data-[state=selected]:bg-muted border-b transition-colors",
        className
      )}
      {...props} />
  );
}));
TableRow.displayName = 'TableRow';

const TableHead = React.memo(React.forwardRef(({
  className,
  ...props
}, ref) => {
  return (
    <th
      ref={ref}
      data-slot="table-head"
      className={cn(
        "text-foreground h-10 px-2 text-left align-middle font-medium whitespace-nowrap [&:has([role=checkbox])]:pr-0 [&>[role=checkbox]]:translate-y-[2px]",
        className
      )}
      {...props} />
  );
}));
TableHead.displayName = 'TableHead';

const TableCell = React.memo(React.forwardRef(({
  className,
  ...props
}, ref) => {
  return (
    <td
      ref={ref}
      data-slot="table-cell"
      className={cn(
        "p-2 align-middle whitespace-nowrap [&:has([role=checkbox])]:pr-0 [&>[role=checkbox]]:translate-y-[2px]",
        className
      )}
      {...props} />
  );
}));
TableCell.displayName = 'TableCell';

function TableCaption({
  className,
  ...props
}) {
  return (
    <caption
      data-slot="table-caption"
      className={cn("text-muted-foreground mt-4 text-sm", className)}
      {...props} />
  );
}

export {
  Table,
  TableHeader,
  TableBody,
  TableFooter,
  TableHead,
  TableRow,
  TableCell,
  TableCaption,
}
