import React from 'react';
import {
  ArrowUpRight,
  Briefcase,
  Cake,
  Calculator,
  CalendarCheck,
  CalendarRange,
  Clock,
  Flag,
  Globe,
  Hash,
  Landmark,
  Moon,
  Repeat,
  Sunrise,
  Timer,
  Users,
} from 'lucide-react';
import { ToolDefinition } from '../../services/tools/toolsRegistry';

export const ToolIcon: React.FC<{
  name: ToolDefinition['iconName'];
  className?: string;
}> = ({ name, className = 'w-4 h-4' }) => {
  switch (name) {
    case 'Calculator':
      return <Calculator className={className} strokeWidth={1.65} />;
    case 'Globe':
      return <Globe className={className} strokeWidth={1.65} />;
    case 'Hash':
      return <Hash className={className} strokeWidth={1.65} />;
    case 'CalendarRange':
      return <CalendarRange className={className} strokeWidth={1.65} />;
    case 'Cake':
      return <Cake className={className} strokeWidth={1.65} />;
    case 'CalendarCheck':
      return <CalendarCheck className={className} strokeWidth={1.65} />;
    case 'Briefcase':
      return <Briefcase className={className} strokeWidth={1.65} />;
    case 'Landmark':
      return <Landmark className={className} strokeWidth={1.65} />;
    case 'Timer':
      return <Timer className={className} strokeWidth={1.65} />;
    case 'Clock':
      return <Clock className={className} strokeWidth={1.65} />;
    case 'Users':
      return <Users className={className} strokeWidth={1.65} />;
    case 'Repeat':
      return <Repeat className={className} strokeWidth={1.65} />;
    case 'Moon':
      return <Moon className={className} strokeWidth={1.65} />;
    case 'Sunrise':
      return <Sunrise className={className} strokeWidth={1.65} />;
    case 'Flag':
      return <Flag className={className} strokeWidth={1.65} />;
  }
};

interface ToolCardProps {
  tool: ToolDefinition;
  onSelect: (route: string) => void;
  variant?: 'directory' | 'dark-landing' | 'compact';
  showCategory?: boolean;
  darkMode?: boolean;
}

export const ToolCard: React.FC<ToolCardProps> = ({
  tool,
  onSelect,
  variant = 'directory',
  showCategory = false,
}) => {
  const handleClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    e.preventDefault();
    onSelect(tool.route);
  };

  if (variant === 'compact') {
    return (
      <a
        href={tool.route}
        onClick={handleClick}
        className="group flex items-center justify-between gap-4 py-3.5 border-b border-white/[0.08] hover:border-white/[0.22] transition-colors text-left"
      >
        <div className="min-w-0">
          <div className="text-[14.5px] font-medium text-white tracking-[-0.01em] group-hover:text-white truncate">
            {tool.name}
          </div>
          <div className="text-[12.5px] text-[#7A7A7A] truncate mt-0.5">
            {tool.description}
          </div>
        </div>
        <ArrowUpRight className="w-4 h-4 shrink-0 text-[#666666] group-hover:text-white transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
      </a>
    );
  }

  if (variant === 'dark-landing') {
    return (
      <a
        href={tool.route}
        onClick={handleClick}
        className="group flex items-start justify-between gap-5 py-4.5 px-2 -mx-2 rounded-[8px] hover:bg-white/[0.03] transition-colors text-left"
      >
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-0.5">
            <h3 className="text-[15.5px] font-medium text-white tracking-[-0.015em]">
              {tool.name}
            </h3>
            <span className="text-[12px] text-[#666666]">
              {tool.categoryLabel}
            </span>
          </div>
          <p className="mt-1 text-[13.5px] leading-[1.5] text-[#858585]">
            {tool.description}
          </p>
        </div>

        <ArrowUpRight className="w-4 h-4 mt-1 shrink-0 text-[#5C5C5C] group-hover:text-white transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
      </a>
    );
  }

  // Editorial borderless row for /tools directory (no repetitive boxed card clones)
  return (
    <a
      href={tool.route}
      onClick={handleClick}
      className="group flex items-start justify-between gap-6 py-5 border-b border-white/[0.08] hover:border-white/[0.22] transition-colors text-left"
    >
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-0.5">
          <h3 className="text-[16px] font-medium text-white tracking-[-0.015em]">
            {tool.name}
          </h3>
          {showCategory && (
            <span className="text-[12px] text-[#666666]">
              {tool.categoryLabel}
            </span>
          )}
        </div>
        <p className="mt-1.5 text-[14px] leading-[1.5] text-[#858585] max-w-[540px]">
          {tool.description}
        </p>
      </div>

      <ArrowUpRight className="w-4 h-4 mt-1 shrink-0 text-[#5C5C5C] group-hover:text-white transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
    </a>
  );
};
