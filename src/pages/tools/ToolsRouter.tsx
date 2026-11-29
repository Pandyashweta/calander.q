import React from 'react';
import { ToolSlug } from '../../services/tools/toolsRegistry';
import { PublicToolsNavigationProps } from '../../components/tools/ToolLayout';
import { ToolsHome } from './ToolsHome';
import { DateCalculatorPage } from './DateCalculator';
import { DateConverterPage } from './DateConverter';
import { WeekNumberPage } from './WeekNumber';
import { DayOfYearPage } from './DayOfYear';
import { AgeCalculatorPage } from './AgeCalculator';
import { LeapYearPage } from './LeapYear';
import { WorkingDaysPage } from './WorkingDays';
import { FiscalYearPage } from './FiscalYear';
import { CountdownPage } from './Countdown';
import { TimeZoneConverterPage } from './TimeZoneConverter';
import { MeetingPlannerPage } from './MeetingPlanner';
import { RecurrenceGeneratorPage } from './RecurrenceGenerator';
import { MoonPhasePage } from './MoonPhase';
import { SunriseSunsetPage } from './SunriseSunset';
import { HolidayFinderPage } from './HolidayFinder';

interface ToolsRouterProps extends PublicToolsNavigationProps {
  activeSlug: ToolSlug | 'directory';
}

export const ToolsRouter: React.FC<ToolsRouterProps> = ({ activeSlug, ...navProps }) => {
  // Public website tools always use the unified obsidian dark website palette,
  // completely decoupled from the standalone Calendar App's light/dark theme toggle.
  const websiteNavProps: PublicToolsNavigationProps = {
    ...navProps,
    darkMode: true,
  };

  switch (activeSlug) {
    case 'directory':
      return <ToolsHome {...websiteNavProps} />;
    case 'date-calculator':
      return <DateCalculatorPage {...websiteNavProps} />;
    case 'date-converter':
      return <DateConverterPage {...websiteNavProps} />;
    case 'week-number':
      return <WeekNumberPage {...websiteNavProps} />;
    case 'day-of-year':
      return <DayOfYearPage {...websiteNavProps} />;
    case 'age-calculator':
      return <AgeCalculatorPage {...websiteNavProps} />;
    case 'leap-year':
      return <LeapYearPage {...websiteNavProps} />;
    case 'working-days':
      return <WorkingDaysPage {...websiteNavProps} />;
    case 'fiscal-year':
      return <FiscalYearPage {...websiteNavProps} />;
    case 'countdown':
      return <CountdownPage {...websiteNavProps} />;
    case 'time-zone-converter':
      return <TimeZoneConverterPage {...websiteNavProps} />;
    case 'meeting-planner':
      return <MeetingPlannerPage {...websiteNavProps} />;
    case 'recurrence-generator':
      return <RecurrenceGeneratorPage {...websiteNavProps} />;
    case 'moon-phase':
      return <MoonPhasePage {...websiteNavProps} />;
    case 'sunrise-sunset':
      return <SunriseSunsetPage {...websiteNavProps} />;
    case 'holiday-finder':
      return <HolidayFinderPage {...websiteNavProps} />;
  }
};
