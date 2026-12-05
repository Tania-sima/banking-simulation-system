
import React, { useEffect, useState } from 'react';
import {
  Calendar as CalendarIcon,
  ChevronLeft,
  ChevronRight,
  Plus,
  CalendarX,
  CheckCircle,
  Trash2,
  Pencil,
} from 'lucide-react';

export default function SchedulePanel({
  reminders = [],
  selectedDate = new Date(),
  setSelectedDate = () => {},
  onOpenReminderModal = () => {},
  onEditReminder = () => {},
  onPayScheduledBill = () => {},
  onDeleteReminder = () => {},
  reminderLoading = false,
  reminderError = '',
}) {
  const [viewDate, setViewDate] = useState(
    () => new Date(
      selectedDate.getFullYear(),
      selectedDate.getMonth(),
      1
    )
  );

  // Selected date change hole calendar month sync korbe
  useEffect(() => {
    setViewDate(
      new Date(
        selectedDate.getFullYear(),
        selectedDate.getMonth(),
        1
      )
    );
  }, [selectedDate]);

  const year = viewDate.getFullYear();
  const month = viewDate.getMonth();

  const today = new Date();

  const isCurrentMonth =
    today.getFullYear() === year &&
    today.getMonth() === month;

  const firstDayOfWeek = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const monthNames = [
    'January', 'February', 'March', 'April',
    'May', 'June', 'July', 'August',
    'September', 'October', 'November', 'December',
  ];

  const getDateKey = (date) => {
    return [
      date.getFullYear(),
      String(date.getMonth() + 1).padStart(2, '0'),
      String(date.getDate()).padStart(2, '0'),
    ].join('-');
  };

  const getReminderDateKey = (reminder) => {
    return reminder.dateKey || reminder.date || '';
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-BD', {
      style: 'currency',
      currency: 'BDT',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(Number(amount) || 0);
  };

  const getReminderStatus = (reminder) => {
    if (
      reminder.isCompleted ||
      reminder.status === 'completed'
    ) {
      return 'completed';
    }

    const reminderDate = getReminderDateKey(reminder);
    const reminderTime = reminder.time || '23:59';

    const currentDate = getDateKey(today);

    const currentTime = [
      String(today.getHours()).padStart(2, '0'),
      String(today.getMinutes()).padStart(2, '0'),
    ].join(':');

    if (
      reminderDate &&
      `${reminderDate} ${reminderTime}` <
        `${currentDate} ${currentTime}`
    ) {
      return 'overdue';
    }

    return 'pending';
  };

  const getTypeLabel = (type) => {
    const labels = {
      bill_payment: 'Bill Payment',
      loan_installment: 'Loan Installment',
      savings_deposit: 'Savings Deposit',
      fund_transfer: 'Fund Transfer',
    };

    return labels[type] || 'Financial Reminder';
  };

  const getStatusStyle = (status) => {
    if (status === 'completed') {
      return 'bg-emerald-50 text-emerald-700';
    }

    if (status === 'overdue') {
      return 'bg-rose-50 text-rose-600';
    }

    return 'bg-amber-50 text-amber-700';
  };

  const handlePrevMonth = () => {
    setViewDate(new Date(year, month - 1, 1));
  };

  const handleNextMonth = () => {
    setViewDate(new Date(year, month + 1, 1));
  };

  const selectedDayNum = selectedDate.getDate();
  const selectedMonthNum = selectedDate.getMonth();
  const selectedYearNum = selectedDate.getFullYear();

  const selectedDateFormatted =
    `${selectedDayNum} ${monthNames[selectedMonthNum].slice(0, 3)} ${selectedYearNum}`;

  const selectedDateKey = getDateKey(selectedDate);

  const dailyReminders = reminders.filter(
    (reminder) =>
      getReminderDateKey(reminder) === selectedDateKey
  );

  return (
    <aside className="w-full lg:w-80 lg:min-w-80 border-t lg:border-t-0 lg:border-l border-slate-200/80 p-5 lg:p-6 flex flex-col justify-between bg-white shrink-0">

      <div>
        {/* Calendar Header */}
        <div className="flex justify-between items-center mb-3">
          <h2 className="font-bold text-sm text-[#0B2545] flex items-center space-x-1.5">
            <CalendarIcon className="w-4 h-4 text-[#028090]" />
          </h2>

          <div className="flex items-center space-x-1">
            <button
              type="button"
              onClick={handlePrevMonth}
              className="p-1 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition cursor-pointer"
              aria-label="Previous month"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>

            <span className="text-xs font-bold text-[#0B2545] px-1 min-w-[100px] text-center">
              {monthNames[month]} {year}
            </span>

            <button
              type="button"
              onClick={handleNextMonth}
              className="p-1 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition cursor-pointer"
              aria-label="Next month"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Calendar */}
        <div className="border border-slate-100 rounded-2xl p-3 mb-5 shadow-2xs bg-slate-50/40">
          <div className="grid grid-cols-7 gap-1 text-center text-[10px] font-semibold text-slate-400 mb-2">
            <span>Su</span>
            <span>Mo</span>
            <span>Tu</span>
            <span>We</span>
            <span>Th</span>
            <span>Fr</span>
            <span>Sa</span>
          </div>

          <div className="grid grid-cols-7 gap-1 text-center text-xs text-slate-700">
            {Array.from({ length: firstDayOfWeek }).map((_, i) => (
              <span
                key={`empty-${i}`}
                className="h-6 w-6"
              />
            ))}

            {Array.from(
              { length: daysInMonth },
              (_, i) => i + 1
            ).map((day) => {
              const dayKey = getDateKey(
                new Date(year, month, day)
              );

              const isToday =
                isCurrentMonth && today.getDate() === day;

              const isSelected =
                selectedYearNum === year &&
                selectedMonthNum === month &&
                selectedDayNum === day;

              const hasReminder = reminders.some(
                (reminder) =>
                  getReminderDateKey(reminder) === dayKey
              );

              return (
                <button
                  type="button"
                  key={`day-${day}`}
                  onClick={() =>
                    setSelectedDate(new Date(year, month, day))
                  }
                  className={`h-6 w-6 mx-auto rounded-full flex flex-col items-center justify-center text-[11px] font-medium transition cursor-pointer relative ${
                    isSelected
                      ? 'bg-[#028090] text-white font-bold shadow-xs'
                      : isToday
                      ? 'border border-[#028090] text-[#028090] font-bold'
                      : 'hover:bg-slate-200/70 text-slate-700'
                  }`}
                >
                  <span>{day}</span>

                  {hasReminder && !isSelected && (
                    <span className="w-1 h-1 bg-[#028090] rounded-full absolute bottom-0.5" />
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Scheduled Obligations */}
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-xs font-bold text-slate-800">
            Scheduled Obligations
          </h3>

          <span className="text-[10.5px] font-semibold text-[#028090]">
            {selectedDateFormatted}
          </span>
        </div>

        {/* Add Reminder */}
        <button
          type="button"
          onClick={onOpenReminderModal}
          className="w-full mb-3 h-10 shrink-0 bg-[#0B2545] hover:bg-[#134074] text-white rounded-xl text-xs font-semibold shadow-xs transition flex items-center justify-center gap-1.5 cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5" />

          <span>
            Add Reminder for {selectedDayNum}{' '}
            {monthNames[selectedMonthNum].slice(0, 3)}
          </span>
        </button>

        {/* Loading */}
        {reminderLoading && (
          <div className="py-6 flex items-center justify-center gap-2 text-xs text-slate-500">
            <span className="w-4 h-4 rounded-full border-2 border-slate-200 border-t-[#028090] animate-spin" />
            Loading reminders...
          </div>
        )}

        {/* Error */}
        {!reminderLoading && reminderError && (
          <div className="p-3 rounded-xl border border-rose-100 bg-rose-50 text-xs text-rose-600">
            {reminderError}
          </div>
        )}

        {/* Reminder List */}
        {!reminderLoading && !reminderError && (
          <div className="space-y-2.5">
            {dailyReminders.length === 0 ? (
              <div className="py-7 px-4 border border-dashed border-slate-200 rounded-xl text-center flex flex-col items-center justify-center">
                <CalendarX className="w-5 h-5 text-slate-300 mb-1" />

                <p className="text-xs font-semibold text-slate-500">
                  No Obligations Due
                </p>

                <p className="text-[10px] text-slate-400 mt-0.5">
                  Nothing scheduled for {selectedDateFormatted}.
                </p>
              </div>
            ) : (
              dailyReminders.map((rem) => {
                const status = getReminderStatus(rem);
                const isCompleted = status === 'completed';

                return (
                  <div
                    key={rem.id}
                    className="p-3 rounded-xl border border-slate-200/80 hover:border-[#028090]/40 bg-white transition shadow-2xs space-y-2"
                  >
                    {/* Reminder Information */}
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center space-x-2 min-w-0">
                        <div className="w-6 h-6 shrink-0 rounded-full flex items-center justify-center text-xs font-bold bg-rose-50 text-rose-600">
                          ↑
                        </div>

                        <div className="min-w-0">
                          <p className="text-xs font-bold text-slate-800 leading-tight break-words">
                            {rem.title}
                          </p>

                          <p className="text-[10px] text-slate-400 mt-0.5">
                            {getTypeLabel(rem.type)}
                          </p>

                          <p className="text-[10px] text-slate-400">
                            Due: {getReminderDateKey(rem)} • {rem.time || '09:00'}
                          </p>
                        </div>
                      </div>

                      <span className="text-xs font-bold text-slate-900 whitespace-nowrap">
                        {formatCurrency(rem.amount)}
                      </span>
                    </div>

                    {rem.description && (
                      <p className="text-[10px] text-slate-500">
                        {rem.description}
                      </p>
                    )}

                    {/* Status and Actions */}
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`px-2 py-1 rounded-md text-[9px] font-bold capitalize ${getStatusStyle(status)}`}
                      >
                        {status}
                      </span>

                      <div className="flex items-center gap-1.5">

                        {/* Edit */}
                        <button
                          type="button"
                          onClick={() => onEditReminder(rem)}
                          className="p-1.5 rounded-lg text-slate-400 hover:bg-blue-50 hover:text-blue-600 transition cursor-pointer"
                          title="Edit reminder"
                          aria-label="Edit reminder"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                        </button>

                        {/* Delete */}
                        <button
                          type="button"
                          onClick={() => onDeleteReminder(rem.id)}
                          className="p-1.5 rounded-lg text-slate-400 hover:bg-rose-50 hover:text-rose-600 transition cursor-pointer"
                          title="Delete reminder"
                          aria-label="Delete reminder"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>

                        {/* Complete / Undo */}
                        <button
                          type="button"
                          onClick={() => onPayScheduledBill(rem)}
                          className={`py-1.5 px-2 rounded-lg text-[10px] font-semibold flex items-center justify-center space-x-1.5 transition cursor-pointer ${
                            isCompleted
                              ? 'bg-amber-50 hover:bg-amber-100 text-amber-700'
                              : 'bg-emerald-50 hover:bg-emerald-100 text-emerald-700'
                          }`}
                        >
                          <CheckCircle className="w-3 h-3" />

                          <span>
                            {isCompleted
                              ? 'Undo Complete'
                              : 'Mark Complete'}
                          </span>
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        )}
      </div>
    </aside>
  );
}
