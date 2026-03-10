import React, { useState, useMemo } from 'react';
import { 
  format, 
  startOfMonth, 
  endOfMonth, 
  startOfWeek, 
  endOfWeek, 
  eachDayOfInterval, 
  isSameMonth, 
  isSameDay, 
  addMonths, 
  subMonths,
  parseISO,
  isValid
} from 'date-fns';
import { id, enUS } from 'date-fns/locale';
import { 
  ChevronLeft, 
  ChevronRight, 
  Filter,
  GripVertical,
  Calendar as CalendarIcon,
  Tag
} from 'lucide-react';
import { 
  DndContext, 
  closestCenter,
  PointerSensor,
  useSensor,
  useSensors,
  DragOverlay,
  DragStartEvent,
  DragEndEvent,
  DragOverEvent
} from '@dnd-kit/core';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

interface ContentRow {
  no: number;
  tanggal: string;
  hari: string;
  jenis: string; // T/M/B
  tujuan: string;
  hookType: string;
  headline: string;
  fullNarrative: string;
  caption: string;
  format: string;
  refLink: string;
  visualNotes: string;
}

interface CalendarViewProps {
  content: ContentRow[];
  onUpdateContent: (newContent: ContentRow[]) => void;
  theme: 'dark' | 'light';
  language: 'id' | 'en';
}

const TYPE_COLORS: Record<string, string> = {
  'TOFU': 'bg-blue-500/10 text-blue-500 border-blue-500/20',
  'MOFU': 'bg-purple-500/10 text-purple-500 border-purple-500/20',
  'BOFU': 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20',
};

const TYPE_LABELS: Record<string, string> = {
  'TOFU': 'TOFU',
  'MOFU': 'MOFU',
  'BOFU': 'BOFU',
};

export const CalendarView: React.FC<CalendarViewProps> = ({ content, onUpdateContent, theme, language }) => {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [filter, setFilter] = useState<string | null>(null);
  const [activeId, setActiveId] = useState<number | null>(null);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    })
  );

  const monthStart = startOfMonth(currentDate);
  const monthEnd = endOfMonth(monthStart);
  const startDate = startOfWeek(monthStart);
  const endDate = endOfWeek(monthEnd);

  const calendarDays = eachDayOfInterval({
    start: startDate,
    end: endDate,
  });

  const filteredContent = useMemo(() => {
    if (!filter) return content;
    return content.filter(item => item.jenis.includes(filter));
  }, [content, filter]);

  const handleDragStart = (event: DragStartEvent) => {
    setActiveId(event.active.id as number);
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    setActiveId(null);

    if (over && active.id !== over.id) {
      const activeItem = content.find(item => item.no === active.id);
      if (activeItem) {
        const newDate = over.id as string; // The date string YYYY-MM-DD
        const newContent = content.map(item => {
          if (item.no === active.id) {
            const dateObj = parseISO(newDate);
            return { 
              ...item, 
              tanggal: newDate,
              hari: format(dateObj, 'EEEE', { locale: language === 'id' ? id : enUS })
            };
          }
          return item;
        });
        onUpdateContent(newContent);
      }
    }
  };

  const nextMonth = () => setCurrentDate(addMonths(currentDate, 1));
  const prevMonth = () => setCurrentDate(subMonths(currentDate, 1));

  const activeItem = useMemo(() => 
    content.find(item => item.no === activeId), 
    [content, activeId]
  );

  return (
    <div className={cn(
      "w-full rounded-2xl border transition-all duration-300 overflow-hidden",
      theme === 'dark' ? "bg-zinc-900/40 border-zinc-800" : "bg-white border-zinc-200 shadow-sm"
    )}>
      {/* Header */}
      <div className={cn(
        "p-4 border-b flex flex-col sm:flex-row items-center justify-between gap-4",
        theme === 'dark' ? "border-zinc-800 bg-zinc-900/50" : "border-zinc-100 bg-zinc-50"
      )}>
        <div className="flex items-center gap-4">
          <div className={cn(
            "p-2 rounded-xl",
            theme === 'dark' ? "bg-zinc-800 text-white" : "bg-white text-black shadow-sm"
          )}>
            <CalendarIcon className="w-5 h-5" />
          </div>
          <div>
            <h3 className={cn(
              "text-lg font-medium",
              theme === 'dark' ? "text-white" : "text-black"
            )}>
              {format(currentDate, 'MMMM yyyy')}
            </h3>
            <p className="text-[10px] uppercase tracking-widest text-zinc-500 font-bold">
              {language === 'id' ? 'Kalender Konten' : 'Content Calendar'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <div className="flex bg-zinc-800/50 p-1 rounded-lg border border-zinc-700/50">
            {['TOFU', 'MOFU', 'BOFU'].map((t) => (
              <button
                key={t}
                onClick={() => setFilter(filter === t ? null : t)}
                className={cn(
                  "px-3 py-1 rounded-md text-[10px] font-bold uppercase tracking-wider transition-all",
                  filter === t 
                    ? (theme === 'dark' ? "bg-white text-black" : "bg-black text-white")
                    : (theme === 'dark' ? "text-zinc-500 hover:text-zinc-300" : "text-zinc-400 hover:text-zinc-600")
                )}
              >
                {t}
              </button>
            ))}
          </div>
          <div className="flex gap-1">
            <button 
              onClick={prevMonth}
              className={cn(
                "p-2 rounded-lg transition-colors",
                theme === 'dark' ? "hover:bg-zinc-800 text-zinc-400" : "hover:bg-zinc-100 text-zinc-500"
              )}
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <button 
              onClick={nextMonth}
              className={cn(
                "p-2 rounded-lg transition-colors",
                theme === 'dark' ? "hover:bg-zinc-800 text-zinc-400" : "hover:bg-zinc-100 text-zinc-500"
              )}
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>

      {/* Grid */}
      <DndContext 
        sensors={sensors}
        collisionDetection={closestCenter}
        onDragStart={handleDragStart}
        onDragEnd={handleDragEnd}
      >
        <div className="grid grid-cols-7 border-b border-zinc-800/50">
          {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
            <div key={day} className={cn(
              "p-3 text-center text-[10px] uppercase tracking-widest font-bold",
              theme === 'dark' ? "text-zinc-500 border-r border-zinc-800/50" : "text-zinc-400 border-r border-zinc-100"
            )}>
              {day}
            </div>
          ))}
        </div>

        <div className="grid grid-cols-7 auto-rows-fr">
          {calendarDays.map((day, idx) => {
            const dateStr = format(day, 'yyyy-MM-dd');
            const dayContent = filteredContent.filter(item => item.tanggal === dateStr);
            const isCurrentMonth = isSameMonth(day, monthStart);

            return (
              <DayCell 
                key={dateStr}
                day={day}
                isCurrentMonth={isCurrentMonth}
                content={dayContent}
                theme={theme}
                dateStr={dateStr}
              />
            );
          })}
        </div>

        <DragOverlay>
          {activeItem ? (
            <div className={cn(
              "p-2 rounded-lg border shadow-2xl scale-105 transition-transform",
              theme === 'dark' ? "bg-zinc-800 border-zinc-700" : "bg-white border-zinc-200"
            )}>
              <div className="flex items-center gap-2 mb-1">
                <span className={cn(
                  "px-1.5 py-0.5 rounded text-[8px] font-bold border",
                  TYPE_COLORS[activeItem.jenis.split(' ')[0]] || "bg-zinc-500/10 text-zinc-500 border-zinc-500/20"
                )}>
                  {activeItem.jenis.split(' ')[0]}
                </span>
                <span className="text-[10px] font-medium text-zinc-400">#{activeItem.no}</span>
              </div>
              <p className={cn(
                "text-xs font-medium line-clamp-2",
                theme === 'dark' ? "text-white" : "text-black"
              )}>
                {activeItem.headline}
              </p>
            </div>
          ) : null}
        </DragOverlay>
      </DndContext>
    </div>
  );
};

import { useDroppable } from '@dnd-kit/core';

const DayCell = ({ day, isCurrentMonth, content, theme, dateStr }: { 
  day: Date; 
  isCurrentMonth: boolean; 
  content: ContentRow[]; 
  theme: 'dark' | 'light';
  dateStr: string;
}) => {
  const { setNodeRef, isOver } = useDroppable({
    id: dateStr,
  });

  return (
    <div 
      ref={setNodeRef}
      className={cn(
        "min-h-[120px] p-2 border-r border-b transition-colors relative",
        theme === 'dark' ? "border-zinc-800/50" : "border-zinc-100",
        !isCurrentMonth && (theme === 'dark' ? "bg-zinc-950/20" : "bg-zinc-50/50"),
        isOver && (theme === 'dark' ? "bg-zinc-800/50" : "bg-blue-50")
      )}
    >
      <span className={cn(
        "text-[10px] font-mono",
        isCurrentMonth 
          ? (theme === 'dark' ? "text-zinc-400" : "text-zinc-500") 
          : (theme === 'dark' ? "text-zinc-700" : "text-zinc-300")
      )}>
        {format(day, 'd')}
      </span>

      <div className="mt-2 space-y-1">
        {content.map((item) => (
          <DraggableContentItem key={item.no} item={item} theme={theme} />
        ))}
      </div>
    </div>
  );
};

import { useDraggable } from '@dnd-kit/core';

const DraggableContentItem = ({ item, theme }: { item: ContentRow; theme: 'dark' | 'light' }) => {
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
    id: item.no,
  });

  const style = transform ? {
    transform: `translate3d(${transform.x}px, ${transform.y}px, 0)`,
  } : undefined;

  const typePrefix = item.jenis.split(' ')[0];

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...listeners}
      {...attributes}
      className={cn(
        "p-2 rounded-lg border cursor-grab active:cursor-grabbing transition-all group relative",
        theme === 'dark' 
          ? "bg-zinc-800/50 border-zinc-700/50 hover:border-zinc-600" 
          : "bg-white border-zinc-200 hover:border-zinc-300 shadow-sm",
        isDragging && "opacity-0"
      )}
    >
      <div className="flex items-center justify-between gap-2 mb-1">
        <span className={cn(
          "px-1.5 py-0.5 rounded text-[8px] font-bold border",
          TYPE_COLORS[typePrefix] || "bg-zinc-500/10 text-zinc-500 border-zinc-500/20"
        )}>
          {typePrefix}
        </span>
        <GripVertical className="w-3 h-3 text-zinc-600 opacity-0 group-hover:opacity-100 transition-opacity" />
      </div>
      <p className={cn(
        "text-[10px] font-medium leading-tight line-clamp-2",
        theme === 'dark' ? "text-zinc-200" : "text-zinc-700"
      )}>
        {item.headline}
      </p>
    </div>
  );
};
