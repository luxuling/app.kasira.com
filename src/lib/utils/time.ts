import dayjs, { Dayjs } from 'dayjs';
import relativeTime from 'dayjs/plugin/relativeTime';
import localizedFormat from 'dayjs/plugin/localizedFormat';

dayjs.extend(relativeTime);
dayjs.extend(localizedFormat);

type DateInput = string | number | Date | Dayjs;

export const dateTimeUtils = {
  formatDate: (date: DateInput, format: string = 'MMM DD, YYYY'): string => {
    return dayjs(date).format(format);
  },

  formatTime: (date: DateInput, format: string = 'HH:mm:ss'): string => {
    return dayjs(date).format(format);
  },

  formatDateTime: (date: DateInput, format: string = 'MMM DD, YYYY HH:mm'): string => {
    return dayjs(date).format(format);
  },

  formatISO: (date: DateInput): string => {
    return dayjs(date).toISOString();
  },

  formatRelative: (date: DateInput): string => {
    return dayjs(date).fromNow();
  },

  formatLocalized: (date: DateInput): string => {
    return dayjs(date).format('LLLL');
  },

  isToday: (date: DateInput): boolean => {
    return dayjs(date).isSame(dayjs(), 'day');
  },

  isValid: (date: DateInput): boolean => {
    return dayjs(date).isValid();
  },

  isBefore: (date: DateInput, compareDate: DateInput): boolean => {
    return dayjs(date).isBefore(compareDate);
  },

  isAfter: (date: DateInput, compareDate: DateInput): boolean => {
    return dayjs(date).isAfter(compareDate);
  },

  diff: (date1: DateInput, date2: DateInput, unit: 'day' | 'hour' | 'minute' | 'second' = 'day'): number => {
    return dayjs(date1).diff(dayjs(date2), unit);
  },

  add: (date: DateInput, amount: number, unit: 'day' | 'hour' | 'minute' | 'second' | 'month' | 'year'): Date => {
    return dayjs(date).add(amount, unit).toDate();
  },

  subtract: (date: DateInput, amount: number, unit: 'day' | 'hour' | 'minute' | 'second' | 'month' | 'year'): Date => {
    return dayjs(date).subtract(amount, unit).toDate();
  },

  startOf: (date: DateInput, unit: 'day' | 'month' | 'year' | 'week'): Date => {
    return dayjs(date).startOf(unit).toDate();
  },

  endOf: (date: DateInput, unit: 'day' | 'month' | 'year' | 'week'): Date => {
    return dayjs(date).endOf(unit).toDate();
  }
};
