"use client";

import { useState, useRef, useEffect } from "react";
import { DayPicker } from "react-day-picker";
import { format, parseISO, isValid } from "date-fns";
import { es } from "date-fns/locale";
import { ChevronLeft, ChevronRight } from "lucide-react";
import "react-day-picker/style.css";

interface DatePickerFieldProps {
  value: string;
  onChange: (value: string) => void;
  label: string;
  placeholder?: string;
  maxDate?: Date;
}

export default function DatePickerField({
  value,
  onChange,
  label,
  placeholder = "Seleccionar",
  maxDate,
}: DatePickerFieldProps) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  const selectedDate = value && isValid(parseISO(value)) ? parseISO(value) : undefined;

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    if (open) {
      document.addEventListener("mousedown", handleClickOutside);
      return () => document.removeEventListener("mousedown", handleClickOutside);
    }
  }, [open]);

  const handleSelect = (date: Date | undefined) => {
    if (date) {
      onChange(format(date, "yyyy-MM-dd"));
    }
    setOpen(false);
  };

  const formattedDate = selectedDate
    ? format(selectedDate, "d MMM yyyy", { locale: es })
    : "";

  return (
    <div ref={ref} className="relative flex-1">
      {/* Trigger card */}
      <button
        type="button"
        onClick={() => setOpen(!open)}
        className={`w-full bg-white rounded-2xl border overflow-hidden text-left
          hover:border-gray-300 transition-all duration-200
          ${open ? "border-primary ring-4 ring-primary/5" : "border-gray-200 focus:border-primary focus:ring-4 focus:ring-primary/5"}`}
      >
        <div
          className={`h-0.5 transition-all duration-300 ${value ? "bg-primary w-full" : "bg-transparent w-0"}`}
        />
        <div className="px-3.5 py-2.5">
          <span className="block text-[10px] font-semibold text-gray-400 uppercase tracking-wider mb-0.5">
            {label}
          </span>
          <span
            className={`block text-sm font-bold transition-colors duration-200 ${value ? "text-gray-800" : "text-gray-300"}`}
          >
            {value ? formattedDate : placeholder}
          </span>
        </div>
      </button>

      {/* Calendar popover */}
      {open && (
        <div className="absolute top-full left-0 mt-2 z-50 bg-white rounded-2xl shadow-xl border border-gray-100 p-3 animate-scale-in origin-top">
          <DayPicker
            mode="single"
            selected={selectedDate}
            onSelect={handleSelect}
            locale={es}
            disabled={maxDate ? { after: maxDate } : undefined}
            defaultMonth={selectedDate || new Date()}
            captionLayout="dropdown"
            className="rdp-custom"
            classNames={{
              month_caption: "text-sm font-bold text-gray-700 mb-2",
              day_button: "w-9 h-9 text-sm font-medium rounded-xl hover:bg-primary/10 transition-colors",
              selected: "!bg-primary !text-white hover:!bg-primary-hover",
              today: "text-primary font-bold",
              nav: "absolute right-1 top-1 flex gap-1",
              button_previous: "w-8 h-8 flex items-center justify-center rounded-lg hover:bg-gray-100",
              button_next: "w-8 h-8 flex items-center justify-center rounded-lg hover:bg-gray-100",
              month: "relative",
              weekdays: "text-[10px] font-semibold text-gray-400 uppercase",
              weekday: "w-9 py-1.5",
              day: "w-9 h-9",
              outside: "text-gray-300",
              disabled: "text-gray-300 opacity-50",
            }}
            components={{
              Chevron: ({ orientation }) =>
                orientation === "left" ? (
                  <ChevronLeft className="w-4 h-4 text-gray-500" />
                ) : (
                  <ChevronRight className="w-4 h-4 text-gray-500" />
                ),
            }}
          />
          {/* Clear button */}
          {value && (
            <button
              type="button"
              onClick={() => {
                onChange("");
                setOpen(false);
              }}
              className="w-full mt-2 py-2 text-xs font-semibold text-gray-400 hover:text-red-500 transition-colors"
            >
              Limpiar fecha
            </button>
          )}
        </div>
      )}
    </div>
  );
}
