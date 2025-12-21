import { dateTimeUtils } from '@/lib/utils/time';
import { Dayjs } from 'dayjs';
import React from 'react';

type DateInput = string | number | Date | Dayjs;

interface DateTimeDisplayProps {
  date: DateInput;
}

export const DateTimeDisplay: React.FC<DateTimeDisplayProps> = ({ date }) => {
  const formattedDate = dateTimeUtils.formatDate(date);
  const formattedTime = dateTimeUtils.formatTime(date);
  const isValid = dateTimeUtils.isValid(date);

  if (!isValid) {
    return (
      <div className="flex flex-col">
        <span className="text-sm text-red-500 font-medium">Invalid date</span>
      </div>
    );
  }

  return (
    <div className="flex flex-col">
      <span className="text-sm font-semibold text-gray-900">
        {formattedDate}
      </span>
      <span className="text-xs text-gray-600">
        {formattedTime}
      </span>
    </div>
  );
};
