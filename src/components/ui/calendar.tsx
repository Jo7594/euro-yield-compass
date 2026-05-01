import * as React from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { DayPicker } from "react-day-picker";

import { cn } from "@/lib/utils";
import { buttonVariants } from "@/components/ui/button";

export type CalendarProps = React.ComponentProps<typeof DayPicker>;

function Calendar({ className, classNames, showOutsideDays = true, ...props }: CalendarProps) {
  return (
    <DayPicker
      showOutsideDays={showOutsideDays}
      className={cn("p-3", className)}
      classNames={{
        button_reset:
          "m-0 h-auto w-auto border-0 bg-transparent p-0 shadow-none focus-visible:outline-none focus-visible:ring-0",
        button: "",
        months: "flex flex-col gap-4 sm:flex-row sm:space-x-4 sm:space-y-0",
        month: "space-y-4",
        caption: "flex justify-center pt-1 relative items-center",
        caption_label: "text-sm font-medium",
        nav: "space-x-1 flex items-center",
        nav_button: cn(
          buttonVariants({ variant: "outline" }),
          "h-7 w-7 bg-transparent p-0 opacity-50 hover:opacity-100",
        ),
        nav_button_previous: "absolute left-1",
        nav_button_next: "absolute right-1",
        table: "w-full border-collapse table-fixed",
        head_row: "",
        head_cell: "w-10 text-muted-foreground text-[0.75rem] font-normal uppercase tracking-wide",
        row: "",
        cell: "relative h-10 w-10 p-0 text-center align-middle text-sm focus-within:relative focus-within:z-20",
        day: cn(
          buttonVariants({ variant: "ghost" }),
          "h-9 w-9 p-0 font-normal mx-auto rounded-md aria-selected:opacity-100",
        ),
        day_selected:
          "bg-primary text-primary-foreground hover:bg-primary hover:text-primary-foreground focus:bg-primary focus:text-primary-foreground",
        day_today: "bg-accent text-accent-foreground font-semibold",
        day_outside:
          "day-outside text-muted-foreground opacity-50 aria-selected:bg-accent/60 aria-selected:text-accent-foreground aria-selected:opacity-80",
        day_disabled: "text-muted-foreground opacity-50",
        day_range_middle: cn(
          "day-range-middle rounded-none !bg-accent !text-accent-foreground",
          "hover:!bg-accent hover:!text-accent-foreground",
        ),
        day_range_start: cn(
          "day-range-start !rounded-r-none !rounded-l-md !bg-primary !text-primary-foreground",
          "hover:!bg-primary hover:!text-primary-foreground focus:!bg-primary",
        ),
        day_range_end: cn(
          "day-range-end !rounded-l-none !rounded-r-md !bg-primary !text-primary-foreground",
          "hover:!bg-primary hover:!text-primary-foreground focus:!bg-primary",
        ),
        day_hidden: "invisible",
        ...classNames,
      }}
      components={{
        IconLeft: ({ ..._props }) => <ChevronLeft className="h-4 w-4" />,
        IconRight: ({ ..._props }) => <ChevronRight className="h-4 w-4" />,
      }}
      {...props}
    />
  );
}
Calendar.displayName = "Calendar";

export { Calendar };
