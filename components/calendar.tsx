import {
  RiArrowLeftSLine,
  RiArrowRightSLine,
  RiCheckLine,
} from "@remixicon/react";
import { Fragment, useMemo, ReactNode } from "react";
import React, { useState, useEffect } from "react";
import { Button } from "./button";
import { Combobox } from "./combobox";
import { DrawerProps, SelectboxOption } from "./selectbox";
import styled, { css, CSSProp } from "styled-components";
import {
  getValidMultipleDate,
  isValidDateString,
  isWeekend,
  removeWeekend,
} from "../lib/date";
import { StatefulForm } from "./stateful-form";
import { FieldLane, FieldLaneProps, FieldLaneStyles } from "./field-lane";
import { useTheme } from "./../theme/provider";
import { CalendarThemeConfig } from "./../theme";
import { applyClassName } from "./../constants/classname";

export interface BaseCalendarProps extends Partial<DrawerProps> {
  options?: CalendarOption[];
  selectedDates?: string[];
  onChange?: (dates: string[]) => void;
  dayNames?: CalendarOption[];
  monthNames?: CalendarOption[];
  disableWeekend?: boolean;
  format?: CalendarFormat;
  yearPastReach?: number;
  futurePastReach?: number;
  onClick?: () => void;
  onCalendarPeriodChanged?: (date: Date) => void;
  styles?: BaseCalendarStyles;
  footer?: ReactNode;
  todayButtonCaption?: string;
  selectabilityMode?: CalendarSelectabilityMode;
  id?: string;
  name?: string;
}

export type CalendarOption = SelectboxOption;

export interface BaseCalendarStyles {
  self?: CSSProp;
  containerStyle?: CSSProp;
  labelStyle?: CSSProp;
}

interface CalendarState {
  open: boolean;
  month: string[];
  year: string[];
}

type CustomChangeEvent = {
  target: {
    name: string;
    value: string[];
  };
};

export const CalendarFormat = {
  MM_DD_YYYY: "mm/dd/yyyy",
  YYYY_MM_DD: "yyyy/mm/dd",
  DD_MM_YYYY: "dd/mm/yyyy",
} as const;

export type CalendarFormat =
  (typeof CalendarFormat)[keyof typeof CalendarFormat];

const DateBoxOpen = {
  Open: "open",
  Month: "month",
  Year: "year",
} as const;

type DateBoxOpen = (typeof DateBoxOpen)[keyof typeof DateBoxOpen];

export const CalendarSelectabilityMode = {
  Single: "single",
  Multiple: "multiple",
  Ranged: "ranged",
} as const;

export type CalendarSelectabilityMode =
  (typeof CalendarSelectabilityMode)[keyof typeof CalendarSelectabilityMode];

const DEFAULT_DAY_NAMES = [
  { text: "Su", value: "1" },
  { text: "Mo", value: "2" },
  { text: "Tu", value: "3" },
  { text: "We", value: "4" },
  { text: "Th", value: "5" },
  { text: "Fr", value: "6" },
  { text: "Sa", value: "7" },
];

const DEFAULT_MONTH_NAMES = [
  { text: "January", value: "1" },
  { text: "February", value: "2" },
  { text: "March", value: "3" },
  { text: "April", value: "4" },
  { text: "May", value: "5" },
  { text: "June", value: "6" },
  { text: "July", value: "7" },
  { text: "August", value: "8" },
  { text: "September", value: "9" },
  { text: "October", value: "10" },
  { text: "November", value: "11" },
  { text: "December", value: "12" },
];

function BaseCalendar({
  highlightedIndex,
  setHighlightedIndex,
  onChange,
  selectedDates,
  setIsOpen,
  floatingStyles,
  listRef,
  dayNames = DEFAULT_DAY_NAMES,
  monthNames = DEFAULT_MONTH_NAMES,
  disableWeekend,
  yearPastReach = 80,
  futurePastReach = 50,
  format = "mm/dd/yyyy",
  onClick,
  styles,
  footer,
  todayButtonCaption = "Today",
  onCalendarPeriodChanged,
  selectabilityMode = "single",
}: BaseCalendarProps) {
  const { currentTheme } = useTheme();
  const calendarTheme = currentTheme?.calendar;

  const today = new Date();
  const currentMonth = monthNames.find(
    (data) => Number(data.value) === today.getMonth() + 1
  );
  const currentYear = today.getFullYear();

  const initialValueState = () => {
    const raw = selectedDates?.[0];
    if (selectabilityMode === "ranged") {
      if (disableWeekend) {
        if (raw?.split("-")) {
          return isWeekend(today) ? "" : formatDate(today, format);
        }

        const value = raw?.split(", ") ?? [];
        const firstValue = value[0];
        const latestValue = value[value.length - 1];

        return `${firstValue}-${latestValue}`;
      }

      return isValidDateString(raw) ? raw : "";
    }

    if (selectabilityMode === "multiple") {
      let validDates = getValidMultipleDate(raw);

      if (disableWeekend) {
        validDates = removeWeekend(validDates);
      }

      return validDates.length > 0 ? validDates.join(", ") : "";
    }

    return isValidDateString(raw) ? raw : formatDate(today, format);
  };

  const normalized = initialValueState();

  const stateDate = useMemo(() => {
    if (!normalized) return new Date();

    const firstStr = normalized.includes(",")
      ? normalized.split(",")[0].trim()
      : normalized.includes("-")
        ? normalized.split("-")[0].trim()
        : normalized.trim();

    const d = new Date(firstStr);
    return isNaN(d.getTime()) ? new Date() : d;
  }, [normalized]);

  const [currentDate, setCurrentDate] = useState(stateDate);

  const [calendarState, setCalendarState] = useState<CalendarState>({
    open: false,
    month: [String(stateDate.getMonth() + 1)],
    year: [String(stateDate.getFullYear())],
  });

  const [selectedDatesLocal, setSelectedDatesLocal] =
    useState(initialValueState());

  const [startPicked, setStartPicked] = useState<{
    picked: boolean;
    indexPicked: Date | null;
  }>({ picked: false, indexPicked: null });

  const [highlightedIndexInternal, setHighlightedIndexInternal] = useState(0);
  const highlightedIndexChange = highlightedIndex ?? highlightedIndexInternal;

  const setHighlightedIndexChange = (index: number) => {
    if (setHighlightedIndex) {
      setHighlightedIndex(index);
    } else {
      setHighlightedIndexInternal(index);
    }
  };

  if (listRef && !listRef.current) {
    listRef.current = [];
  }

  const onChangeValueDate = (e: CustomChangeEvent) => {
    const { name, value } = e.target;
    handleChangeValueDate(name, value);
  };

  const handleChangeValueDate = (name: string, value: string[]) => {
    setCalendarState((prev) => ({ ...prev, [name]: value }));

    if (name === "month") {
      const monthIndex = Number(value[0]) - 1;
      const dateMonth = new Date(currentDate.getFullYear(), monthIndex, 1);
      setCurrentDate(dateMonth);
      if (onCalendarPeriodChanged) {
        onCalendarPeriodChanged(dateMonth);
      }
    } else if (name === "year") {
      const yearNumber = Number(value[0]);
      if (!isNaN(yearNumber)) {
        const month = currentDate.getMonth();
        const day = Math.min(
          currentDate.getDate(),
          new Date(yearNumber, month + 1, 0).getDate()
        );
        const dateYear = new Date(yearNumber, month, day);
        setCurrentDate(dateYear);
        if (onCalendarPeriodChanged) {
          onCalendarPeriodChanged(dateYear);
        }
      }
    }
  };

  const dates = useMemo(() => {
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();
    const lastDate = new Date(year, month + 1, 0).getDate();
    const arr: Date[] = [];
    for (let i = 1; i <= lastDate; i++) arr.push(new Date(year, month, i));
    return arr;
  }, [currentDate]);

  const { yearOptions } = useMemo(() => {
    const t = new Date();
    const min = new Date(
      t.getFullYear() - (yearPastReach ?? 80),
      t.getMonth(),
      t.getDate()
    );
    const max = new Date(
      t.getFullYear() + (futurePastReach ?? 50),
      t.getMonth(),
      t.getDate()
    );
    const years = Array.from(
      { length: max.getFullYear() - min.getFullYear() + 1 },
      (_, i) => ({
        text: String(min.getFullYear() + i),
        value: String(min.getFullYear() + i),
      })
    );
    return { yearOptions: years };
  }, [yearPastReach, futurePastReach]);

  const prevMonth = useMemo(
    () => new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1),
    [currentDate]
  );

  const nextMonth = useMemo(
    () => new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1),
    [currentDate]
  );

  const handleClickPrevMonth = (e: React.MouseEvent) => {
    e.preventDefault();

    if (onCalendarPeriodChanged) {
      onCalendarPeriodChanged(prevMonth);
    }
    setCurrentDate(prevMonth);
    setHighlightedIndexChange(0);
    setCalendarState((prev) => ({
      ...prev,
      month: [String(prevMonth.getMonth() + 1)],
      year: [prevMonth.getFullYear().toString()],
    }));
  };

  const handleClickNextMonth = (e: React.MouseEvent) => {
    e.preventDefault();

    setCurrentDate(nextMonth);
    if (onCalendarPeriodChanged) {
      onCalendarPeriodChanged(nextMonth);
    }
    setHighlightedIndexChange(0);
    setCalendarState((prev) => ({
      ...prev,
      month: [String(nextMonth.getMonth() + 1)],
      year: [String(nextMonth.getFullYear())],
    }));
  };

  const handleMoveToToday = () => {
    if (onCalendarPeriodChanged) {
      onCalendarPeriodChanged(today);
    }
    setCurrentDate(today);
    if (onChange) {
      onChange([formatDate(today, format)]);
    }

    setHighlightedIndexChange(0);
    setCalendarState((prev) => ({
      ...prev,
      month: [String(currentMonth)],
      year: [String(currentYear)],
    }));
  };

  const handleSelect = async (date: Date, e?: React.MouseEvent) => {
    const formattedData = formatDate(date, format);
    let newValues: string[];

    if (selectabilityMode === "multiple") {
      await setSelectedDatesLocal((prev) => {
        const values = prev ? prev.split(", ") : [];

        if (e?.shiftKey && values.length > 0) {
          const lastDate = new Date(values[values.length - 1]);
          const start = lastDate.getTime() < date.getTime() ? lastDate : date;
          const end = lastDate.getTime() > date.getTime() ? lastDate : date;

          const range: string[] = [];
          let cursor = new Date(start);

          while (cursor.getTime() <= end.getTime()) {
            if (!disableWeekend || !isWeekend(cursor)) {
              range.push(formatDate(new Date(cursor), format));
            }
            cursor.setDate(cursor.getDate() + 1);
          }

          const unique = new Set([...values, ...range]);
          newValues = Array.from(unique).sort(
            (a, b) => new Date(a).getTime() - new Date(b).getTime()
          );
        } else {
          if (values.includes(formattedData)) {
            newValues = values.filter((value) => value !== formattedData);
          } else {
            newValues = [...values, formattedData];
          }

          newValues = newValues.sort(
            (a, b) => new Date(a).getTime() - new Date(b).getTime()
          );
        }

        const finalValues = newValues.join(", ");
        if (onChange) {
          onChange([finalValues]);
        }

        return finalValues;
      });
    } else if (selectabilityMode === "ranged") {
      await setSelectedDatesLocal((prev) => {
        const values = prev ? prev.split("-") : [];
        if (!startPicked.picked) {
          newValues = [formattedData];
          setStartPicked((prev) => ({ ...prev, picked: true }));
        } else {
          if (values.includes(formattedData)) {
            if (disableWeekend) {
              newValues = [...new Set([...values, formattedData])];
            } else {
              newValues = [formattedData, formattedData];
            }
          } else {
            if (disableWeekend) {
              const startDate = new Date(values[0]);
              const endDate = date;
              const start =
                startDate.getTime() < endDate.getTime() ? startDate : endDate;
              const end =
                startDate.getTime() > endDate.getTime() ? startDate : endDate;

              const rangeValues: string[] = [];
              let cursor = new Date(start);

              while (cursor.getTime() <= end.getTime()) {
                if (!disableWeekend || !isWeekend(cursor)) {
                  rangeValues.push(formatDate(new Date(cursor), format));
                }
                cursor.setDate(cursor.getDate() + 1);
              }

              newValues = rangeValues;
            } else {
              newValues = [...new Set([...values, formattedData])];
            }
          }
          setStartPicked({ picked: false, indexPicked: null });
        }

        newValues = newValues.sort((a, b) => {
          const dateA = new Date(a);
          const dateB = new Date(b);
          return dateA.getTime() - dateB.getTime();
        });

        const finalValues = disableWeekend
          ? newValues.join(", ")
          : newValues.join("-");

        const firstValueLocal = newValues[0];
        const latestValueLocal = newValues[newValues.length - 1]
          ? `-${newValues[newValues.length - 1]}`
          : "";

        const newValuesLocal = `${firstValueLocal}${latestValueLocal}`;

        if (onChange) {
          onChange([finalValues]);
        }

        return newValuesLocal;
      });
    }

    if (selectabilityMode === "single") {
      if (onChange) {
        await onChange([formatDate(date, format)]);
      }
      await setSelectedDatesLocal(formatDate(date, format));
    }

    if (setIsOpen && selectabilityMode !== "single") {
      await setIsOpen(true);
    } else if (setIsOpen) {
      await setIsOpen(false);
    }
  };

  const emptyCellsCount = new Date(
    currentDate.getFullYear(),
    currentDate.getMonth(),
    1
  ).getDay();

  const handleClickMode = (data: DateBoxOpen) => {
    if (data === "open") {
      setCalendarState((prev) => ({
        ...prev,
        open: !calendarState.open,
      }));
    }
  };

  // for automaticly change when prop added disable weekend and today it's weekend
  useEffect(() => {
    if (selectedDates?.length > 0) {
      const newDate = new Date(selectedDates[0]);
      if (!isNaN(newDate.getTime())) {
        let validDate = newDate;

        if (disableWeekend) {
          const day = validDate.getDay();
          if (day === 6) {
            validDate.setDate(validDate.getDate() - 1);
          } else if (day === 0) {
            validDate.setDate(validDate.getDate() + 1);
          }
        }

        if (onCalendarPeriodChanged) {
          onCalendarPeriodChanged(validDate);
        }
        setCurrentDate(validDate);

        setSelectedDatesLocal(formatDate(validDate, format));

        if (selectedDates[0].length > 9) {
          if (onChange) {
            onChange([formatDate(validDate, format)]);
          }
        }
      }
    }
  }, [selectedDates?.[0], format]);

  const SELECTED_DATES = useMemo(() => {
    if (!selectedDatesLocal) return [];

    switch (selectabilityMode) {
      case "ranged":
        return selectedDatesLocal
          .split("-")
          .filter(Boolean)
          .map((dateStr) => {
            const date = new Date(dateStr.trim());
            return isNaN(date.getTime()) ? null : date;
          })
          .filter(Boolean);

      case "multiple":
        return selectedDatesLocal
          .split(", ")
          .filter(Boolean)
          .map((dateStr) => {
            const date = new Date(dateStr.trim());
            return isNaN(date.getTime()) ? null : date;
          })
          .filter(Boolean);

      case "single":
      default:
        if (selectedDatesLocal) {
          const date = new Date(selectedDatesLocal);
          return isNaN(date.getTime()) ? [] : [date];
        }
        return [];
    }
  }, [selectedDatesLocal, selectabilityMode]);

  return (
    <CalendarContainer
      aria-label="calendar-wrapper"
      onMouseDown={(e) => e.preventDefault()}
      $style={
        floatingStyles
          ? css`
              width: 100%;

              ${styles?.self}
            `
          : css`
              padding: 0.5rem;
              font-size: 0.875rem;
              min-width: 300px;
              max-width: 300px;
              display: flex;
              flex-direction: column;
              gap: 0.5rem;
              border-radius: 0.125rem;
              width: 100%;
              list-style: none;
              outline: none;
              background-color: ${calendarTheme?.backgroundColor || "#ffffff"};
              color: ${calendarTheme?.textColor};
              border: 1px solid ${calendarTheme?.borderColor || "#d1d5db"};
              box-shadow: ${calendarTheme?.boxShadow ||
              "0 1px 2px 0 rgba(0, 0, 0, 0.05);"};
              ${styles?.self};
            `
      }
    >
      <CalendarHeader>
        {!calendarState.open ? (
          <div
            style={{
              borderRadius: "2px",
              width: "100%",
              display: "flex",
              alignItems: "center",
            }}
          >
            <Button
              variant="ghost"
              styles={{
                self: css`
                  width: fit-content;
                  padding: 0.5rem;
                  font-size: 0.75rem;
                `,
              }}
              aria-label="calendar-select-date"
              onMouseDown={(e) => {
                e.preventDefault();
                if (!calendarState.open) {
                  handleClickMode("open");
                }
              }}
            >
              {currentDate
                .toLocaleString("default", {
                  month: "short",
                  year: "numeric",
                })
                .toUpperCase()}
            </Button>
          </div>
        ) : (
          <Fragment>
            <div
              style={{
                display: "flex",
                flexDirection: "row",
                gap: "4px",
              }}
            >
              <Combobox
                name="month"
                options={monthNames}
                selectedOptions={calendarState.month}
                placeholder={monthNames[0].text}
                drawerWidth={120}
                styles={{
                  containerStyle: css`
                    min-width: 90px;
                  `,
                }}
                onChange={(value: string[]) => {
                  onChangeValueDate({
                    target: { name: "month", value },
                  });
                }}
              />
              <Combobox
                name="year"
                options={yearOptions}
                selectedOptions={calendarState.year}
                placeholder={String(currentYear)}
                styles={{
                  containerStyle: css`
                    min-width: 75px;
                  `,
                }}
                onChange={(value: string[]) => {
                  onChangeValueDate({
                    target: { name: "year", value },
                  });
                }}
              />
            </div>

            <Button
              variant="ghost"
              styles={{
                containerStyle: css`
                  cursor: pointer;
                  transition: all 0.3s;
                  border-radius: 2px;
                  padding: 0px;
                  width: fit-content;
                  height: fit-content;
                `,
                self: css`
                  width: fit-content;
                  height: fit-content;
                  padding: 2px;
                `,
              }}
              icon={{
                image: RiCheckLine,
                size: 20,
              }}
              aria-label="select-date"
              onClick={() => handleClickMode("open")}
            />
          </Fragment>
        )}
        {!calendarState.open && (
          <div
            style={{
              display: "flex",
              flexDirection: "row",
              width: "100%",
              justifyContent:
                selectabilityMode === "single" ? "flex-start" : "flex-end",
            }}
          >
            <Button
              variant="ghost"
              styles={{
                containerStyle: css`
                  cursor: pointer;
                  transition: all 0.3s;
                  border-radius: 2px;
                  padding: 0px;
                  width: fit-content;
                  height: fit-content;
                `,
                self: css`
                  width: fit-content;
                  height: fit-content;
                  padding: 0px;
                `,
              }}
              icon={{
                image: RiArrowLeftSLine,
                size: 24,
              }}
              aria-label="previous-month"
              onMouseDown={handleClickPrevMonth}
            />

            <Button
              variant="ghost"
              styles={{
                containerStyle: css`
                  cursor: pointer;
                  transition: all 0.3s;
                  border-radius: 2px;
                  padding: 0px;
                  width: fit-content;
                  height: fit-content;
                `,
                self: css`
                  width: fit-content;
                  height: fit-content;
                  padding: 0px;
                `,
              }}
              onMouseDown={handleClickNextMonth}
              aria-label="next-month"
              icon={{
                image: RiArrowRightSLine,
                size: 24,
              }}
            />
          </div>
        )}

        {selectabilityMode === "single" && (
          <Button
            onClick={handleMoveToToday}
            variant="outline-default"
            aria-label="today-button"
            styles={{
              containerStyle: css`
                border-color: ${calendarTheme?.borderColor};
              `,
              self: css`
                color: ${calendarTheme?.textColor};
                width: fit-content;
                flex: 0 0 auto;
                max-height: 34px;
                max-width: none;
                font-size: 0.75rem;
                padding-left: 0.75rem;
                padding-right: 0.75rem;
                box-shadow: none;
                &:hover {
                  color: ${calendarTheme?.textColor};
                }
              `,
            }}
          >
            {todayButtonCaption}
          </Button>
        )}
      </CalendarHeader>

      <>
        <GridDay $theme={calendarTheme}>
          {dayNames.map((data, index) => (
            <div key={index}>{data.text}</div>
          ))}
        </GridDay>
        <GridDate>
          {Array(emptyCellsCount)
            .fill(null)
            .map((_, i) => (
              <li key={`empty-${i}`} />
            ))}
          {dates.map((date, i) => {
            const idx = i + emptyCellsCount + 1;
            const isHighlighted = idx === highlightedIndexChange;

            let isCurrentDate: boolean;
            let isDisabled: boolean;
            let isRangeStart: boolean;
            let isRangeEnd: boolean;
            let isInRange: boolean;
            let isHighlightedPicked: boolean;
            let isSameDate: boolean;

            if (selectabilityMode === "ranged") {
              if (startPicked.picked) {
                const selectedDate = SELECTED_DATES[0];
                isDisabled = date.getTime() < selectedDate.getTime();

                isRangeStart = date.getTime() === selectedDate.getTime();
                isHighlightedPicked =
                  date.getTime() >= selectedDate.getTime() &&
                  date.getTime() <= startPicked?.indexPicked?.getTime();
                isSameDate =
                  selectedDate.getTime() ===
                  startPicked?.indexPicked?.getTime();
              }

              if (SELECTED_DATES.length === 2 && !startPicked.picked) {
                const [startDate, endDate] = SELECTED_DATES;
                isCurrentDate =
                  date.getTime() >= startDate.getTime() &&
                  date.getTime() <= endDate.getTime();
                isRangeStart = date.getTime() === startDate.getTime();
                isRangeEnd = date.getTime() === endDate.getTime();
                isInRange =
                  date.getTime() > startDate.getTime() &&
                  date.getTime() < endDate.getTime();

                isSameDate = startDate.getTime() === endDate.getTime();

                isCurrentDate = isRangeStart || isRangeEnd || isInRange;
              } else {
                isCurrentDate = SELECTED_DATES.some(
                  (selected) =>
                    date.getDate() === selected.getDate() &&
                    date.getMonth() === selected.getMonth() &&
                    date.getFullYear() === selected.getFullYear()
                );
              }
            } else if (selectabilityMode === "multiple") {
              isCurrentDate = SELECTED_DATES.some(
                (selected) =>
                  date.getDate() === selected.getDate() &&
                  date.getMonth() === selected.getMonth() &&
                  date.getFullYear() === selected.getFullYear()
              );
            } else {
              const selectedDate = selectedDatesLocal
                ? new Date(selectedDatesLocal)
                : new Date();

              if (disableWeekend && !selectedDatesLocal) {
                const day = selectedDate.getDay();
                if (day === 6) {
                  selectedDate.setDate(selectedDate.getDate() - 1);
                } else if (day === 0) {
                  selectedDate.setDate(selectedDate.getDate() + 1);
                }
              }

              isCurrentDate =
                date.getDate() === selectedDate.getDate() &&
                date.getMonth() === selectedDate.getMonth() &&
                date.getFullYear() === selectedDate.getFullYear();
            }

            const isToday =
              date.getDate() === today.getDate() &&
              date.getMonth() === today.getMonth() &&
              date.getFullYear() === today.getFullYear();

            const isDateWeekend = isWeekend(date);

            return (
              <DateCellWrapper
                key={date.toISOString()}
                ref={(el) => {
                  if (listRef?.current) {
                    listRef.current[idx] = el;
                  }
                }}
                role="option"
                aria-selected={isHighlighted}
                id={`option-${idx}`}
                onMouseDown={async (e) => {
                  e.preventDefault();

                  if ((isDateWeekend && disableWeekend) || isDisabled) {
                    return;
                  }

                  await handleSelect(date, e);
                  if (onClick) {
                    await onClick();
                  }
                }}
                onMouseEnter={() => {
                  setHighlightedIndexChange(idx);
                  setStartPicked((prev) => ({ ...prev, indexPicked: date }));
                }}
                tabIndex={isHighlighted ? 0 : -1}
                $isHighlighted={isHighlighted}
                $isDisabled={disableWeekend || isDisabled}
                $isWeekend={
                  disableWeekend ? isDateWeekend || isDisabled : isDisabled
                }
              >
                {selectabilityMode === "ranged" && (
                  <DataCellRange
                    $theme={calendarTheme}
                    $disableWeekend={disableWeekend}
                    $isPickingProcess={startPicked.picked}
                    $isInRange={
                      disableWeekend
                        ? !isDateWeekend &&
                          ((isCurrentDate && !startPicked.picked) ||
                            (isHighlightedPicked &&
                              !isDisabled &&
                              startPicked.indexPicked?.getTime() !==
                                SELECTED_DATES[0]?.getTime()))
                        : (isCurrentDate && !startPicked.picked) ||
                          (isHighlightedPicked && !isDisabled)
                    }
                    $isRangeStart={isRangeStart}
                    $isRangeEnd={
                      isRangeEnd || (isHighlighted && startPicked.picked)
                    }
                    $isCurrentDate={
                      isCurrentDate ||
                      (isHighlighted && startPicked.picked && !isDisabled)
                    }
                    $isSameDate={isSameDate}
                  />
                )}
                <DateCell
                  $style={
                    floatingStyles
                      ? css`
                          padding: 3px;
                        `
                      : css`
                          padding: 4px;
                          margin-bottom: 3px;
                        `
                  }
                  $theme={calendarTheme}
                  $isDisabled={isDisabled}
                  $disableWeekend={disableWeekend}
                  $isWeekend={isDateWeekend}
                  $isHighlighted={isHighlighted}
                  $isCurrentDate={
                    isCurrentDate ||
                    (selectabilityMode === "ranged" &&
                      isHighlighted &&
                      startPicked.picked &&
                      !isDisabled)
                  }
                  $isInRange={isInRange && selectabilityMode === "ranged"}
                  $isToday={isToday}
                  $isPickingProcess={startPicked.picked}
                >
                  {date.getDate()}

                  {isToday && (
                    <DateCellTodayDot
                      aria-label="today-dot"
                      $isToday={isToday}
                      $isDisabled={isDisabled}
                      $isWeekend={isDateWeekend}
                      $isPickingProcess={startPicked.picked}
                      $disableWeekend={disableWeekend}
                      $isCurrentDate={isCurrentDate}
                      $theme={calendarTheme}
                    />
                  )}
                </DateCell>
              </DateCellWrapper>
            );
          })}
        </GridDate>
      </>
      <>{footer}</>
    </CalendarContainer>
  );
}

export type CalendarStyles = BaseCalendarStyles & FieldLaneStyles;

export interface CalendarProps
  extends Omit<BaseCalendarProps, "styles">,
    Omit<FieldLaneProps, "styles" | "type" | "dropdowns" | "actions"> {
  styles?: CalendarStyles;
}

function Calendar({
  label,
  showError,
  styles,
  errorMessage,
  helper,
  disabled,
  name,
  id,
  labelPosition,
  className,
  mobile,
  labelIcon,
  ...rest
}: CalendarProps) {
  const inputId = StatefulForm.sanitizeId({
    prefix: "calendar",
    name,
    id,
  });

  const {
    bodyStyle,
    controlStyle,
    containerStyle,
    labelStyle,
    helperDrawerStyle,
    helperIconStyle,
    helperArrowStyle,
    ...baseCalendartyles
  } = styles ?? {};

  return (
    <FieldLane
      id={inputId}
      labelIcon={labelIcon}
      mobile={mobile}
      showError={showError}
      errorMessage={errorMessage}
      labelPosition={labelPosition}
      label={label}
      className={applyClassName("calendar", className)}
      helper={helper}
      disabled={disabled}
      required={rest.required}
      styles={{
        bodyStyle,
        controlStyle,
        containerStyle,
        labelStyle,
        helperDrawerStyle,
        helperIconStyle,
        helperArrowStyle,
      }}
    >
      <BaseCalendar {...rest} id={inputId} styles={baseCalendartyles} />
    </FieldLane>
  );
}

const CalendarContainer = styled.div<{
  $style?: CSSProp;
}>`
  *,
  ::before,
  ::after {
    box-sizing: border-box;
  }

  ${({ $style }) => $style}
`;

const CalendarHeader = styled.div`
  display: flex;
  flex-direction: row;
  font-weight: 600;
  justify-content: space-between;
  align-items: center;
  width: 100%;
  margin-bottom: 0.5rem;
  padding-left: 0.5rem;
  padding-right: 0.5rem;
  gap: 0.5rem;
`;

const GridDay = styled.div<{ $theme?: CalendarThemeConfig }>`
  display: grid;
  grid-template-columns: repeat(7, minmax(0, 1fr));
  gap: 0.25rem;
  text-align: center;
  font-weight: 500;
  margin-bottom: 0.25rem;
  user-select: none;
  pointer-events: none;

  color: ${({ $theme }) => $theme?.dayTextColor || "#6b7280"};
`;

const GridDate = styled.div`
  display: grid;
  grid-template-columns: repeat(7, minmax(0, 1fr));
  gap: 2px;
  padding-bottom: 8px;
  width: 100%;
  overflow: hidden;
  text-align: center;
`;

const DateCellWrapper = styled.li<{
  $isHighlighted: boolean;
  $isDisabled: boolean;
  $isWeekend?: boolean;
}>`
  display: flex;
  align-self: center;
  justify-content: center;
  text-align: center;
  position: relative;
  height: 27px;

  ${({ $isHighlighted, $isDisabled, $isWeekend }) =>
    $isHighlighted &&
    (!$isDisabled || !$isWeekend) &&
    css`
      cursor: pointer;
    `}
`;

export const DateCell = styled.span<{
  $style?: CSSProp;
  $isDisabled?: boolean;
  $isWeekend?: boolean;
  $disableWeekend?: boolean;
  $isHighlighted?: boolean;
  $isCurrentDate?: boolean;
  $isToday?: boolean;
  $isInRange?: boolean;
  $isPickingProcess?: boolean;
  $theme: CalendarThemeConfig;
}>`
  width: 27px;
  height: 27px;
  border-radius: 9999px;
  position: relative;
  border: 1px solid transparent;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  user-select: none;
  text-align: center;

  ${({ $isDisabled, $isWeekend, $isPickingProcess, $theme }) =>
    ($isDisabled && $isWeekend) || ($isDisabled && $isPickingProcess)
      ? css`
          color: ${$theme?.disabledDateColor || "#d1d5db"};
        `
      : null};

  ${({ $isWeekend, $isDisabled, $isToday, $theme }) =>
    $isWeekend && !$isDisabled && !$isToday
      ? css`
          color: ${$theme?.weekendDateColor || "#fca5a5"};
        `
      : null};

  ${({ $isWeekend, $disableWeekend, $theme }) =>
    $isWeekend &&
    $disableWeekend &&
    css`
      color: ${$theme?.disabledDateColor || "#d1d5db"};
    `}

  ${({ $isHighlighted, $isDisabled, $theme }) =>
    $isHighlighted && $isDisabled
      ? css`
          color: ${$theme?.disabledDateColor || "#d1d5db"};
        `
      : $isHighlighted &&
        css`
          border-color: ${$theme?.hightlightDateColor || "#61a9f9"};
          color: ${$theme?.hightlightDateColor || "#61a9f9"};
        `};

  ${({ $isHighlighted, $isWeekend, $disableWeekend, $theme }) =>
    $isHighlighted && $isWeekend && $disableWeekend
      ? css`
          background-color: ${$theme?.backgroundColor || "white"};
          color: ${$theme?.disabledDateColor || "#d1d5db"};
          border-color: transparent;
          user-select: none;
          cursor: default;
        `
      : null};

  ${({ $isCurrentDate, $theme }) =>
    $isCurrentDate
      ? css`
          background-color: ${$theme?.hightlightDateColor || "#61a9f9"};
          color: ${$theme?.highlightedDateTextColor || "white"};
        `
      : null};

  ${({
    $isToday,
    $isHighlighted,
    $isCurrentDate,
    $isPickingProcess,
    $isDisabled,
    $isWeekend,
    $disableWeekend,
    $theme,
  }) => {
    if (
      $isToday &&
      $isWeekend &&
      $isHighlighted &&
      $isCurrentDate &&
      $disableWeekend
    ) {
      return css`
        color: ${$theme?.hightlightDateColor || "#61a9f9"};
        background-color: transparent;
      `;
    }
    if ($isToday && $isHighlighted && $isCurrentDate) {
      return css`
        color: ${$theme?.highlightedDateTextColor || "white"};
      `;
    }
    if ($isToday && $isHighlighted && !$isWeekend) {
      return css`
        color: ${$theme?.hightlightDateColor || "#61a9f9"};
      `;
    }
    if ($isToday && !$isCurrentDate && $isPickingProcess && $isDisabled) {
      return css`
        color: ${$theme?.disabledDateColor || "#d1d5db"};
      `;
    }
    if (
      $isHighlighted &&
      $isPickingProcess &&
      ($disableWeekend ? $isWeekend : "") &&
      $isCurrentDate
    ) {
      return css`
        color: ${$theme?.disabledDateColor || "#d1d5db"};
        background-color: transparent;
      `;
    }

    if ($isToday && !$isCurrentDate && !$disableWeekend) {
      return css`
        color: ${$theme?.hightlightDateColor || "#61a9f9"};
      `;
    }
    return null;
  }};

  ${({ $isInRange, $disableWeekend, $isWeekend, $theme }) =>
    $isInRange && $disableWeekend && $isWeekend
      ? css`
          background-color: transparent;
          color: ${$theme?.disabledDateColor || "#d1d5db"};
        `
      : $isInRange
        ? css`
            background-color: transparent;
            color: ${$theme?.rangeDateTextColor || "#61a9f9"};
          `
        : null};

  ${({
    $isDisabled,
    $isWeekend,
    $disableWeekend,
    $isCurrentDate,
    $isPickingProcess,
    $theme,
  }) =>
    !$isDisabled &&
    !($isWeekend && $disableWeekend) &&
    !$isCurrentDate &&
    !$isPickingProcess
      ? css`
          &:hover {
            background-color: ${$theme?.hoverDateBackgroundColor || "#eff6ff"};
            color: ${$theme?.hoverDateTextColor ||
            $theme?.hightlightDateColor ||
            "#61a9f9"};
          }
        `
      : null};

  ${({ $style }) => $style}
`;

const DataCellRange = styled.span<{
  $isInRange?: boolean;
  $isRangeStart?: boolean;
  $isRangeEnd?: boolean;
  $isSameDate?: boolean;
  $isPickingProcess?: boolean;
  $disableWeekend?: boolean;
  $isCurrentDate?: boolean;
  $theme?: CalendarThemeConfig;
}>`
  position: absolute;
  width: 45px;
  height: 25px;
  top: 50%;
  left: 0;
  transform: translateY(-50%);
  background-color: transparent;
  overflow: hidden;

  ${({ $isInRange, $isSameDate, $isPickingProcess, $theme }) =>
    $isSameDate && $isInRange && $isPickingProcess
      ? css`
          background-color: transparent;
        `
      : $isInRange &&
        css`
          background-color: ${$theme?.rangeDateBackgroundColor};
        `};

  ${({ $isRangeStart, $isPickingProcess, $isSameDate }) =>
    $isRangeStart &&
    css`
      width: ${!$isPickingProcess && $isSameDate ? "0px" : "25px"};
      left: auto;
      right: 6px;
      transform: translateX(50%) translateY(-50%);
    `};

  ${({ $isRangeEnd, $isPickingProcess, $isSameDate }) =>
    $isRangeEnd &&
    css`
      width: ${!$isPickingProcess && $isSameDate ? "0px" : "25px"};
      transform: translateX(-10%) translateY(-50%);
    `};
`;

const DateCellTodayDot = styled.div<{
  $isToday?: boolean;
  $isDisabled?: boolean;
  $isPickingProcess?: boolean;
  $disableWeekend?: boolean;
  $isWeekend?: boolean;
  $isCurrentDate?: boolean;
  $theme: CalendarThemeConfig;
}>`
  position: absolute;
  bottom: 1px;
  left: 50%;
  transform: translateX(-50%);
  width: 3px;
  height: 3px;
  background-color: ${({ $theme }) => $theme?.hightlightDateColor || "#61a9f9"};
  border: 1px solid ${({ $theme }) => $theme?.hightlightDateColor || "#61a9f9"};

  ${({
    $isDisabled,
    $isPickingProcess,
    $isToday,
    $disableWeekend,
    $isCurrentDate,
    $isWeekend,
    $theme,
  }) =>
    $isToday && $isPickingProcess && $isDisabled && !$isCurrentDate
      ? css`
          background-color: ${$theme?.disabledDateColor || "#d1d5db"};
          border-color: ${$theme?.disabledDateColor || "#d1d5db"};
        `
      : $isToday &&
        $disableWeekend &&
        !$isCurrentDate &&
        $isWeekend &&
        css`
          background-color: ${$theme?.disabledDateColor || "#d1d5db"};
          border-color: ${$theme?.disabledDateColor || "#d1d5db"};
        `}
`;

function formatDate(date: Date, format: CalendarFormat) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  switch (format) {
    case "yyyy/mm/dd":
      return `${year}/${month}/${day}`;
    case "dd/mm/yyyy":
      return `${day}/${month}/${year}`;
    case "mm/dd/yyyy":
    default:
      return `${month}/${day}/${year}`;
  }
}

export { Calendar };
