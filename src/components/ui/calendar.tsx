import { useState } from "react";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";
import { formatLocalDateToISO, parseLocalDate } from "@/lib/date";

interface CalendarProps {
  value?: string; // YYYY-MM-DD format
  onChange: (date: string) => void;
  onClose?: () => void;
}

const MONTHS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

const DAYS = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];

export function Calendar({ value, onChange, onClose }: CalendarProps) {
  const parsedSelectedDate = value ? parseLocalDate(value) : null;
  const [currentDate, setCurrentDate] = useState(() => {
    if (parsedSelectedDate) {
      return new Date(
        parsedSelectedDate.getFullYear(),
        parsedSelectedDate.getMonth(),
        1
      );
    }
    const today = new Date();
    return new Date(today.getFullYear(), today.getMonth(), 1);
  });

  const selectedDate = parsedSelectedDate;
  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  const firstDayOfMonth = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const daysInPrevMonth = new Date(year, month, 0).getDate();

  const handleDateClick = (
    day: number,
    isPrevMonth?: boolean,
    isNextMonth?: boolean
  ) => {
    let date: Date;
    if (isPrevMonth) {
      date = new Date(year, month - 1, day);
    } else if (isNextMonth) {
      date = new Date(year, month + 1, day);
    } else {
      date = new Date(year, month, day);
    }
    const dateString = formatLocalDateToISO(date);
    // Call onChange immediately
    onChange(dateString);
    // Close after a small delay to ensure state updates
    if (onClose) {
      setTimeout(() => {
        onClose();
      }, 50);
    }
  };

  const handlePrevMonth = () => {
    setCurrentDate(new Date(year, month - 1, 1));
  };

  const handleNextMonth = () => {
    setCurrentDate(new Date(year, month + 1, 1));
  };

  const handleMonthChange = (newMonth: number) => {
    setCurrentDate(new Date(year, newMonth, 1));
  };

  const handleYearChange = (newYear: number) => {
    setCurrentDate(new Date(newYear, month, 1));
  };

  // Generate calendar days
  const calendarDays: Array<{
    day: number;
    isCurrentMonth: boolean;
    isPrevMonth: boolean;
    isNextMonth: boolean;
  }> = [];

  // Previous month days
  for (let i = firstDayOfMonth - 1; i >= 0; i--) {
    calendarDays.push({
      day: daysInPrevMonth - i,
      isCurrentMonth: false,
      isPrevMonth: true,
      isNextMonth: false,
    });
  }

  // Current month days
  for (let day = 1; day <= daysInMonth; day++) {
    calendarDays.push({
      day,
      isCurrentMonth: true,
      isPrevMonth: false,
      isNextMonth: false,
    });
  }

  // Next month days to fill the grid
  const remainingDays = 42 - calendarDays.length; // 6 rows * 7 days
  for (let day = 1; day <= remainingDays; day++) {
    calendarDays.push({
      day,
      isCurrentMonth: false,
      isPrevMonth: false,
      isNextMonth: true,
    });
  }

  // Generate year options (current year ± 10 years)
  const currentYear = new Date().getFullYear();
  const yearOptions = [];
  for (let y = currentYear - 10; y <= currentYear + 10; y++) {
    yearOptions.push(y);
  }

  const selectedDateString = selectedDate
    ? formatLocalDateToISO(selectedDate)
    : null;
  const todayString = formatLocalDateToISO(new Date());

  return (
    <div
      data-calendar
      className="w-64 p-3 bg-background rounded-lg shadow-[0px_1px_3px_0px_rgba(0,0,0,0.10)] outline outline-1 outline-offset-[-1px] outline-border inline-flex flex-col justify-start items-start gap-4"
      onClick={(e) => e.stopPropagation()}
      onMouseDown={(e) => e.stopPropagation()}
      style={{ pointerEvents: "auto" }}
    >
      {/* Header with navigation and month/year selectors */}
      <div className="self-stretch inline-flex justify-between items-center px-1">
        {/* Previous month button */}
        <button
          type="button"
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            handlePrevMonth();
          }}
          className="size-8 min-w-8 rounded-md flex justify-center items-center gap-2.5 hover:bg-accent cursor-pointer flex-shrink-0"
          aria-label="View previous month"
        >
          <div className="size-4 relative overflow-hidden">
            <svg
              width="8"
              height="8"
              viewBox="0 0 8 8"
              fill="none"
              className="absolute left-[6px] top-[4px]"
            >
              <path
                d="M4 0L0 4L4 8"
                stroke="currentColor"
                strokeWidth="1"
                fill="none"
                className="text-foreground"
              />
            </svg>
          </div>
        </button>

        {/* Month and Year selectors */}
        <div className="w-40 flex justify-center items-center gap-1.5">
          {/* Month selector */}
          <div className="h-8 pl-2 pr-1 bg-background rounded-md shadow-[0px_1px_2px_0px_rgba(0,0,0,0.10)] outline outline-1 outline-offset-[-1px] outline-border flex justify-start items-center gap-1 relative group">
            <div className="flex justify-center items-center gap-2.5">
              <div className="justify-start text-foreground text-sm font-medium leading-5">
                {MONTHS[month]}
              </div>
            </div>
            <ChevronDown className="size-3 text-foreground" />
            <select
              value={month}
              onChange={(e) => {
                e.stopPropagation();
                handleMonthChange(Number(e.target.value));
              }}
              onClick={(e) => e.stopPropagation()}
              className="absolute inset-0 opacity-0 cursor-pointer z-10"
              aria-label="Select month"
            >
              {MONTHS.map((_, index) => (
                <option key={index} value={index}>
                  {MONTHS[index]}
                </option>
              ))}
            </select>
          </div>

          {/* Year selector */}
          <div className="h-8 pl-2 pr-1 bg-background rounded-md shadow-[0px_1px_2px_0px_rgba(0,0,0,0.10)] outline outline-1 outline-offset-[-1px] outline-border flex justify-start items-center gap-1 relative group">
            <div className="flex justify-center items-center gap-2.5">
              <div className="justify-start text-foreground text-sm font-medium leading-5">
                {year}
              </div>
            </div>
            <ChevronDown className="size-3 text-foreground" />
            <select
              value={year}
              onChange={(e) => {
                e.stopPropagation();
                handleYearChange(Number(e.target.value));
              }}
              onClick={(e) => e.stopPropagation()}
              className="absolute inset-0 opacity-0 cursor-pointer z-10"
              aria-label="Select year"
            >
              {yearOptions.map((y) => (
                <option key={y} value={y}>
                  {y}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Next month button */}
        <button
          type="button"
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            handleNextMonth();
          }}
          className="size-8 min-w-8 rounded-md flex justify-center items-center gap-2.5 hover:bg-accent cursor-pointer flex-shrink-0"
          aria-label="View next month"
        >
          <div className="size-4 relative overflow-hidden">
            <svg
              width="8"
              height="8"
              viewBox="0 0 8 8"
              fill="none"
              className="absolute left-[6px] top-[4px]"
            >
              <path
                d="M0 0L4 4L0 8"
                stroke="currentColor"
                strokeWidth="1"
                fill="none"
                className="text-foreground"
              />
            </svg>
          </div>
        </button>
      </div>

      {/* Calendar grid */}
      <div className="self-stretch flex flex-col justify-start items-start">
        {/* Day headers */}
        <div className="self-stretch inline-flex justify-start items-center">
          {DAYS.map((day) => (
            <div
              key={day}
              className="w-8 h-5 rounded-md flex justify-center items-center gap-2.5"
            >
              <div className="justify-start text-muted-foreground text-xs font-normal leading-4">
                {day}
              </div>
            </div>
          ))}
        </div>

        {/* Calendar days */}
        <div className="self-stretch flex flex-col justify-start items-start">
          {Array.from({ length: 6 }).map((_, weekIndex) => (
            <div
              key={weekIndex}
              className="self-stretch pt-2 inline-flex justify-start items-start"
            >
              {calendarDays
                .slice(weekIndex * 7, (weekIndex + 1) * 7)
                .map(
                  (
                    { day, isCurrentMonth, isPrevMonth, isNextMonth },
                    dayIndex
                  ) => {
                    let date: Date;
                    if (isPrevMonth) {
                      date = new Date(year, month - 1, day);
                    } else if (isNextMonth) {
                      date = new Date(year, month + 1, day);
                    } else {
                      date = new Date(year, month, day);
                    }
                    const dateString = formatLocalDateToISO(date);
                    const isSelected = selectedDateString
                      ? dateString === selectedDateString
                      : false;
                    const isToday = dateString === todayString;
                    const readableLabel = new Intl.DateTimeFormat("en-US", {
                      month: "long",
                      day: "numeric",
                      year: "numeric",
                    }).format(date);

                    return (
                      <button
                        key={`${weekIndex}-${dayIndex}`}
                        type="button"
                        onMouseDown={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                        }}
                        onClick={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          console.log("Button clicked:", day, isCurrentMonth);
                          handleDateClick(day, isPrevMonth, isNextMonth);
                        }}
                        className={cn(
                          "size-8 rounded-md flex justify-center items-center gap-2.5 hover:bg-accent active:bg-accent transition-colors cursor-pointer relative z-10",
                          !isCurrentMonth && "opacity-50",
                          isSelected && "bg-primary",
                          isSelected && "text-primary-foreground"
                        )}
                        style={{ WebkitTapHighlightColor: "transparent" }}
                        aria-label={readableLabel}
                        aria-pressed={isSelected}
                        aria-current={isToday ? "date" : undefined}
                      >
                        <span
                          className={cn(
                            "text-sm font-normal leading-5 pointer-events-none select-none",
                            isSelected && "text-primary-foreground"
                          )}
                        >
                          {day}
                        </span>
                      </button>
                    );
                  }
                )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
