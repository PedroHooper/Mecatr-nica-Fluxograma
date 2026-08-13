import React from 'react';
import {
  GraduationCap,
  BarChart3,
  GitFork,
  Calendar as CalendarIcon,
} from 'lucide-react';
import { CurriculumCourse } from '../types';

interface HeaderProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  selectedCourse: CurriculumCourse;
  courses: CurriculumCourse[];
  onSelectCourse: (courseId: string) => void;
  onOpenImportExport?: () => void;
  onResetData?: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  activeTab,
  setActiveTab,
  selectedCourse,
  courses,
  onSelectCourse,
}) => {
  const tabs = [
    { id: 'dashboard', label: 'Dashboard', icon: BarChart3 },
    { id: 'flowchart', label: 'Fluxograma Curricular', icon: GitFork },
    { id: 'calendar', label: 'Calendário Visual', icon: CalendarIcon },
  ];

  return (
    <header className="bg-white border-b border-slate-200 sticky top-0 z-40 text-slate-800 shadow-xs">
      {/* Top Banner Bar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2.5">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          {/* Logo & Title */}
          <div className="flex items-center gap-2.5">
            <div className="bg-blue-600 p-2 rounded-lg text-white shadow-xs">
              <GraduationCap className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-base font-bold tracking-tight text-slate-900">
                Mecatrônica Fluxograma
              </h1>
              <p className="text-[11px] text-slate-500 font-normal">
                Otimização de Grade Horária & Planejamento Acadêmico
              </p>
            </div>
          </div>

          {/* Course Selector */}
          <div className="flex items-center gap-2">
            <div className="flex items-center gap-1.5 bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1 text-xs text-slate-700">
              <span className="text-slate-500 font-medium hidden sm:inline">Curso:</span>
              <select
                value={selectedCourse.id}
                onChange={(e) => onSelectCourse(e.target.value)}
                className="bg-transparent text-slate-900 font-semibold focus:outline-none cursor-pointer pr-1"
              >
                {courses.map((c) => (
                  <option key={c.id} value={c.id} className="bg-white text-slate-900">
                    {c.name} - {c.university}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Navigation Tabs */}
        <nav className="flex items-center gap-1 overflow-x-auto mt-2.5 pt-2 border-t border-slate-100 scrollbar-none">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium whitespace-nowrap transition-all ${
                  isActive
                    ? 'bg-blue-600 text-white font-bold shadow-xs'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                }`}
              >
                <Icon className={`w-3.5 h-3.5 ${isActive ? 'text-white' : 'text-slate-500'}`} />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </nav>
      </div>
    </header>
  );
};
