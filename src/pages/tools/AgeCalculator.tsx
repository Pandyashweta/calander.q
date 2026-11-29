import React, { useMemo, useState } from 'react';
import { TOOLS_BY_SLUG } from '../../services/tools/toolsRegistry';
import {
  calculateAge,
  formatISODate,
  formatReadableDate,
} from '../../services/tools/dateService';
import { PublicToolsNavigationProps, ToolLayout } from '../../components/tools/ToolLayout';
import { CalculatorResult, ResultStatGrid } from '../../components/tools/CalculatorResult';

export const AgeCalculatorPage: React.FC<PublicToolsNavigationProps> = (navProps) => {
  const { darkMode } = navProps;
  const tool = TOOLS_BY_SLUG['age-calculator'];

  const [dobStr, setDobStr] = useState<string>('1996-05-15');
  const [asOfStr, setAsOfStr] = useState<string>(() => formatISODate(new Date()));

  const result = useMemo(() => calculateAge(dobStr, asOfStr), [dobStr, asOfStr]);

  const inputClass = `w-full px-3.5 py-2.5 rounded-lg border text-[14px] outline-none transition-colors ${
    darkMode
      ? 'bg-[#16161B] border-white/[0.12] text-white focus:border-white/[0.3]'
      : 'bg-white border-neutral-200 text-neutral-900 focus:border-neutral-400'
  }`;

  const labelClass = `block text-[12.5px] font-medium mb-1.5 ${
    darkMode ? 'text-neutral-300' : 'text-neutral-700'
  }`;

  return (
    <ToolLayout tool={tool} {...navProps}>
      <div className="space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="age-dob" className={labelClass}>
              Date of birth
            </label>
            <input
              id="age-dob"
              type="date"
              value={dobStr}
              onChange={(e) => setDobStr(e.target.value)}
              className={inputClass}
            />
          </div>

          <div>
            <label htmlFor="age-asof" className={labelClass}>
              Age at date (defaults to today)
            </label>
            <input
              id="age-asof"
              type="date"
              value={asOfStr}
              onChange={(e) => setAsOfStr(e.target.value)}
              className={inputClass}
            />
          </div>
        </div>

        {'error' in result ? (
          <div className="rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-[13.5px] text-red-500">
            {result.error}
          </div>
        ) : (
          <CalculatorResult
            title="Exact chronological age"
            primaryValue={`${result.years} years, ${result.months} months, ${result.days} days`}
            subtitle={
              result.isBirthdayToday
                ? `Born on a ${result.birthWeekday} · Happy birthday today!`
                : `Born on a ${result.birthWeekday} · Next birthday on ${formatReadableDate(
                    result.nextBirthdayDate
                  )} (in ${result.daysUntilNextBirthday} ${
                    result.daysUntilNextBirthday === 1 ? 'day' : 'days'
                  })`
            }
            copyText={`Age: ${result.years} years, ${result.months} months, ${result.days} days (${result.totalDaysLived.toLocaleString()} days lived, born on ${result.birthWeekday})`}
            onReset={() => {
              setDobStr('1996-05-15');
              setAsOfStr(formatISODate(new Date()));
            }}
            darkMode={darkMode}
          >
            <ResultStatGrid
              darkMode={darkMode}
              items={[
                {
                  label: 'Total days lived',
                  value: result.totalDaysLived.toLocaleString(),
                },
                {
                  label: 'Total weeks lived',
                  value: `${result.totalWeeksLived.toLocaleString()}w ${result.remainingWeekDays}d`,
                },
                {
                  label: 'Total months',
                  value: `${result.totalMonthsLived.toLocaleString()} mo`,
                },
                {
                  label: 'Next birthday',
                  value: result.isBirthdayToday ? 'Today' : `${result.daysUntilNextBirthday} days`,
                  hint: result.nextBirthdayWeekday,
                },
              ]}
            />
            {result.isLeapDayBirthday && (
              <p
                className={`mt-4 text-[12.5px] ${
                  darkMode ? 'text-amber-300/90' : 'text-amber-800'
                }`}
              >
                February 29 leap-day birthday detected: in common years, the next birthday observance is shown as March 1.
              </p>
            )}
          </CalculatorResult>
        )}
      </div>
    </ToolLayout>
  );
};
