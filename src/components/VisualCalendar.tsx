import React, { useState, useMemo } from 'react';
import {
  Calendar as CalendarIcon,
  Clock,
  AlertTriangle,
  Briefcase,
  Download,
  MapPin,
  Plus,
  Trash2,
  X,
  Check,
  Search,
  ShieldCheck,
  Layers,
  ChevronDown,
  ChevronUp,
  Settings2,
  SlidersHorizontal,
  Info,
  CheckCircle2,
  RefreshCw,
  Wand2,
  Lightbulb,
  Zap,
  Save,
  FolderOpen,
  BookmarkCheck,
} from 'lucide-react';

interface SavedSchedule {
  id: string;
  name: string;
  savedAt: string;
  items: {
    disciplineCode: string;
    disciplineName?: string;
    selectedClassOptionId?: string;
    turmaName?: string;
    noAttendance?: boolean;
  }[];
}
import {
  Discipline,
  ScheduleSlot,
  InternshipConfig,
  ScheduleCombination,
  DayOfWeek,
  DisciplineStatus,
  SelectedClassChoice,
  DisciplineClassOption,
} from '../types';
import { TIME_SLOTS } from '../data/mockCurriculums';
import { getDayName, slotsOverlap, timeToMinutes, slotOverlapsInternship } from '../utils/scheduleOptimizer';
import { applyUpdatedSchedules } from '../data/updatedClassSchedules';

// High-contrast, vibrant palette for calendar disciplines
const CALENDAR_PALETTE = [
  { bg: '#1d4ed8', border: '#60a5fa', badgeBg: '#1e3a8a', label: 'Azul' },
  { bg: '#047857', border: '#34d399', badgeBg: '#064e3b', label: 'Verde' },
  { bg: '#6d28d9', border: '#a78bfa', badgeBg: '#4c1d95', label: 'Roxo' },
  { bg: '#b45309', border: '#fbbf24', badgeBg: '#78350f', label: 'Âmbar' },
  { bg: '#0e7490', border: '#22d3ee', badgeBg: '#164e63', label: 'Ciano' },
  { bg: '#be123c', border: '#fb7185', badgeBg: '#881337', label: 'Rosa' },
  { bg: '#4338ca', border: '#818cf8', badgeBg: '#312e81', label: 'Índigo' },
  { bg: '#a21caf', border: '#e879f9', badgeBg: '#701a75', label: 'Fúcsia' },
  { bg: '#0f766e', border: '#2dd4bf', badgeBg: '#134e4a', label: 'Teal' },
  { bg: '#c2410c', border: '#fb923c', badgeBg: '#7c2d12', label: 'Laranja' },
  { bg: '#4d7c0f', border: '#a3e635', badgeBg: '#365314', label: 'Lima' },
  { bg: '#7e22ce', border: '#c084fc', badgeBg: '#581c87', label: 'Púrpura' },
];

interface VisualCalendarProps {
  disciplines: Discipline[];
  activeCombination: ScheduleCombination | null;
  internshipConfig: InternshipConfig;
  onClearCalendar: () => void;
  onExportPDF: () => void;
  onUpdateStatus?: (code: string, newStatus: DisciplineStatus) => void;
  onToggleNoAttendance?: (code: string) => void;
  onSelectClassOption?: (code: string, optionId: string) => void;
  onBatchUpdateDisciplines?: (updater: (prev: Discipline[]) => Discipline[]) => void;
}

const formatTurmaName = (code: string) => {
  if (!code) return '';
  return code.toLowerCase().startsWith('turma') ? code : `Turma ${code}`;
};

export const VisualCalendar: React.FC<VisualCalendarProps> = ({
  disciplines,
  activeCombination,
  internshipConfig,
  onClearCalendar,
  onExportPDF,
  onUpdateStatus,
  onToggleNoAttendance,
  onSelectClassOption,
  onBatchUpdateDisciplines,
}) => {
  const [showSaturday, setShowSaturday] = useState(false);
  const [isManagerOpen, setIsManagerOpen] = useState(false);
  const [selectedDisciplineToAdd, setSelectedDisciplineToAdd] = useState<string>('');
  const [selectedTurmaToAdd, setSelectedTurmaToAdd] = useState<string>('');
  const [disciplineSearchTerm, setDisciplineSearchTerm] = useState<string>('');

  // Saved Schedules state
  const [savedSchedules, setSavedSchedules] = useState<SavedSchedule[]>(() => {
    try {
      const raw = localStorage.getItem('gc_saved_schedules');
      return raw ? JSON.parse(raw) : [];
    } catch (e) {
      return [];
    }
  });
  const [isSaveModalOpen, setIsSaveModalOpen] = useState(false);
  const [isSavedSchedulesDrawerOpen, setIsSavedSchedulesDrawerOpen] = useState(false);
  const [scheduleNameInput, setScheduleNameInput] = useState('');
  const [saveSuccessMsg, setSaveSuccessMsg] = useState('');

  const days: DayOfWeek[] = showSaturday ? [1, 2, 3, 4, 5, 6] : [1, 2, 3, 4, 5];

  // Map active disciplines (status === 'em_andamento') to distinct colors
  const disciplineColorMap = useMemo(() => {
    const map: Record<
      string,
      { bg: string; border: string; badgeBg: string; label: string }
    > = {};
    const enrolled = disciplines.filter((d) => d.status === 'em_andamento');
    enrolled.forEach((d, idx) => {
      map[d.code] = CALENDAR_PALETTE[idx % CALENDAR_PALETTE.length];
    });
    return map;
  }, [disciplines]);

  // Currently enrolled disciplines on calendar
  const activeDisciplinesOnCalendar = useMemo(() => {
    return disciplines.filter((d) => d.status === 'em_andamento');
  }, [disciplines]);

  // Collect all active class choices to render on calendar
  const activeChoices: SelectedClassChoice[] = useMemo(() => {
    const result: SelectedClassChoice[] = [];
    const enrolled = disciplines.filter((d) => d.status === 'em_andamento');
    const processedEnrolled = applyUpdatedSchedules(enrolled);
    for (const disc of processedEnrolled) {
      if (disc.classOptions && disc.classOptions.length > 0) {
        const opt =
          disc.classOptions.find((o) => o.id === disc.selectedClassOptionId) ||
          disc.classOptions[0];
        const allSlots = [...opt.theorySlots, ...(opt.practicalSlots || [])];
        result.push({
          disciplineCode: disc.code,
          disciplineName: disc.name,
          classOptionId: opt.id,
          theoryCode: opt.theoryClassCode,
          practicalCode: opt.practicalClassCode,
          slots: allSlots,
          color: disc.color || '#3b82f6',
          noAttendance: disc.noAttendance || false,
        });
      }
    }
    return result;
  }, [disciplines]);

  // Collect individual slots to render on grid with distinct colors & practical vs theoretical markers
  const slotsToRender = useMemo(() => {
    const list: {
      slot: ScheduleSlot;
      disciplineCode: string;
      disciplineName: string;
      colorObj: { bg: string; border: string; badgeBg: string; label: string };
      hasInternshipConflict: boolean;
      noAttendance: boolean;
      isPractical: boolean;
    }[] = [];

    for (const choice of activeChoices) {
      const disc = disciplines.find((d) => d.code === choice.disciplineCode);
      const noAttendance = choice.noAttendance || disc?.noAttendance || false;
      const colorObj = disciplineColorMap[choice.disciplineCode] || CALENDAR_PALETTE[0];

      for (const slot of choice.slots) {
        const hasInternshipConflict = slotOverlapsInternship(slot, internshipConfig, noAttendance);
        const isPractical = slot.type === 'pratica';

        list.push({
          slot,
          disciplineCode: choice.disciplineCode,
          disciplineName: choice.disciplineName,
          colorObj,
          hasInternshipConflict,
          noAttendance,
          isPractical,
        });
      }
    }
    return list;
  }, [activeChoices, disciplines, disciplineColorMap, internshipConfig]);

  // Deduplicated Conflict Analysis
  const conflictsAnalysis = useMemo(() => {
    // 1. Pairwise Class Conflicts (Deduplicated per discipline pair)
    const classConflictPairsMap = new Map<
      string,
      {
        discA: string;
        nameA: string;
        discB: string;
        nameB: string;
        slots: { day: DayOfWeek; start: string; end: string }[];
      }
    >();

    for (let i = 0; i < activeChoices.length; i++) {
      for (let j = i + 1; j < activeChoices.length; j++) {
        const choiceA = activeChoices[i];
        const choiceB = activeChoices[j];

        if (choiceA.disciplineCode === choiceB.disciplineCode || choiceA.disciplineName === choiceB.disciplineName) continue;

        const overlappingSlots: { day: DayOfWeek; start: string; end: string }[] = [];

        for (const slotA of choiceA.slots) {
          for (const slotB of choiceB.slots) {
            if (slotsOverlap(slotA, slotB)) {
              overlappingSlots.push({
                day: slotA.day,
                start: slotA.start,
                end: slotA.end,
              });
            }
          }
        }

        if (overlappingSlots.length > 0) {
          const key = [choiceA.disciplineCode, choiceB.disciplineCode].sort().join('::');
          classConflictPairsMap.set(key, {
            discA: choiceA.disciplineCode,
            nameA: choiceA.disciplineName,
            discB: choiceB.disciplineCode,
            nameB: choiceB.disciplineName,
            slots: overlappingSlots,
          });
        }
      }
    }

    const classConflicts = Array.from(classConflictPairsMap.values());

    // 2. Internship Conflicts (Deduplicated per discipline)
    const internshipMap = new Map<
      string,
      {
        disciplineCode: string;
        disciplineName: string;
        slots: { day: DayOfWeek; start: string; end: string }[];
      }
    >();

    for (const choice of activeChoices) {
      if (choice.noAttendance) continue;
      const confSlots: { day: DayOfWeek; start: string; end: string }[] = [];
      for (const slot of choice.slots) {
        if (slotOverlapsInternship(slot, internshipConfig, false)) {
          confSlots.push({ day: slot.day, start: slot.start, end: slot.end });
        }
      }
      if (confSlots.length > 0) {
        internshipMap.set(choice.disciplineCode, {
          disciplineCode: choice.disciplineCode,
          disciplineName: choice.disciplineName,
          slots: confSlots,
        });
      }
    }

    const internshipConflicts = Array.from(internshipMap.values());

    return {
      classConflicts,
      internshipConflicts,
      totalCount: classConflicts.length + internshipConflicts.length,
    };
  }, [activeChoices, internshipConfig]);

  // Helper to check if internship block covers a time slot
  const isInternshipSlot = (day: DayOfWeek, slotStart: string, slotEnd: string) => {
    if (internshipConfig.periodType === 'none' || day > 5) return false;
    const startM = timeToMinutes(slotStart);
    const endM = timeToMinutes(slotEnd);

    let iStartM = timeToMinutes(internshipConfig.startHour);
    let iEndM = timeToMinutes(internshipConfig.endHour);

    return Math.max(startM, iStartM) < Math.min(endM, iEndM);
  };

  // Available disciplines to add (not currently enrolled on calendar)
  const availableDisciplinesToAdd = useMemo(() => {
    return disciplines.filter((d) => d.status !== 'em_andamento');
  }, [disciplines]);

  // Filtered disciplines based on search input (name, code, or period)
  const filteredAvailableDisciplines = useMemo(() => {
    if (!disciplineSearchTerm.trim()) return availableDisciplinesToAdd;
    const term = disciplineSearchTerm.toLowerCase().trim();
    return availableDisciplinesToAdd.filter(
      (d) =>
        d.code.toLowerCase().includes(term) ||
        d.name.toLowerCase().includes(term) ||
        (d.period && `${d.period}`.includes(term))
    );
  }, [availableDisciplinesToAdd, disciplineSearchTerm]);

  // Save current schedule snapshot
  const handleSaveCurrentSchedule = () => {
    const activeList = disciplines.filter((d) => d.status === 'em_andamento');
    if (activeList.length === 0) {
      alert('Sua grade atual está vazia. Adicione disciplinas antes de salvar!');
      return;
    }
    const name =
      scheduleNameInput.trim() ||
      `Grade (${activeList.length} matérias) - ${new Date().toLocaleDateString('pt-BR')} ${new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}`;

    const newSchedule: SavedSchedule = {
      id: 'sched_' + Date.now(),
      name,
      savedAt: new Date().toLocaleDateString('pt-BR') + ' às ' + new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }),
      items: activeList.map((d) => {
        const opt = d.classOptions?.find((o) => o.id === d.selectedClassOptionId) || d.classOptions?.[0];
        return {
          disciplineCode: d.code,
          disciplineName: d.name,
          selectedClassOptionId: opt?.id,
          turmaName: opt ? formatTurmaName(opt.theoryClassCode) : '',
          noAttendance: d.noAttendance || false,
        };
      }),
    };

    const updated = [newSchedule, ...savedSchedules];
    setSavedSchedules(updated);
    try {
      localStorage.setItem('gc_saved_schedules', JSON.stringify(updated));
    } catch (e) {
      console.error(e);
    }

    setScheduleNameInput('');
    setIsSaveModalOpen(false);
    setSaveSuccessMsg(`Grade "${name}" salva com sucesso!`);
    setTimeout(() => setSaveSuccessMsg(''), 4000);
  };

  // Restore saved schedule onto active calendar
  const handleLoadSavedSchedule = (sched: SavedSchedule) => {
    const savedCodes = new Set(sched.items.map((i) => i.disciplineCode));
    const savedItemMap = new Map(sched.items.map((i) => [i.disciplineCode, i]));

    if (onBatchUpdateDisciplines) {
      onBatchUpdateDisciplines((prevList) =>
        prevList.map((d) => {
          if (savedCodes.has(d.code)) {
            const itemData = savedItemMap.get(d.code)!;
            return {
              ...d,
              status: 'em_andamento',
              selectedClassOptionId: itemData.selectedClassOptionId || d.classOptions?.[0]?.id,
              noAttendance: itemData.noAttendance || false,
            };
          } else if (d.status === 'em_andamento') {
            return {
              ...d,
              status: 'nao_cursada',
            };
          }
          return d;
        })
      );
    } else {
      sched.items.forEach((item) => {
        onUpdateStatus?.(item.disciplineCode, 'em_andamento');
        if (item.selectedClassOptionId) {
          onSelectClassOption?.(item.disciplineCode, item.selectedClassOptionId);
        }
      });
    }

    setSaveSuccessMsg(`Grade "${sched.name}" carregada e ativa na tela!`);
    setTimeout(() => setSaveSuccessMsg(''), 4000);
    setIsSavedSchedulesDrawerOpen(false);
  };

  // Delete saved schedule from storage
  const handleDeleteSavedSchedule = (id: string) => {
    const updated = savedSchedules.filter((s) => s.id !== id);
    setSavedSchedules(updated);
    try {
      localStorage.setItem('gc_saved_schedules', JSON.stringify(updated));
    } catch (e) {
      console.error(e);
    }
  };

  // Selected discipline object for adding
  const selectedDisciplineObj = useMemo(() => {
    return disciplines.find((d) => d.code === selectedDisciplineToAdd) || null;
  }, [disciplines, selectedDisciplineToAdd]);

  const handleSelectDisciplineToAddChange = (code: string) => {
    setSelectedDisciplineToAdd(code);
    const disc = disciplines.find((d) => d.code === code);
    if (disc && disc.classOptions.length > 0) {
      setSelectedTurmaToAdd(disc.classOptions[0].id);
    } else {
      setSelectedTurmaToAdd('');
    }
  };

  const handleAddDiscipline = () => {
    if (!selectedDisciplineToAdd) return;
    if (onUpdateStatus) {
      onUpdateStatus(selectedDisciplineToAdd, 'em_andamento');
    }
    if (onSelectClassOption && selectedTurmaToAdd) {
      onSelectClassOption(selectedDisciplineToAdd, selectedTurmaToAdd);
    }
    setSelectedDisciplineToAdd('');
    setSelectedTurmaToAdd('');
  };

  const handleRemoveDiscipline = (code: string) => {
    if (onUpdateStatus) {
      onUpdateStatus(code, 'nao_cursada');
    }
  };

  // Helper to verify if a class option is completely free of conflicts with enrolled list
  const isOptionConflictFree = (
    discCode: string,
    option: DisciplineClassOption,
    enrolledList: Discipline[],
    internConfig: InternshipConfig
  ): boolean => {
    const optSlots = [...option.theorySlots, ...(option.practicalSlots || [])];

    for (const other of enrolledList) {
      if (other.code === discCode || other.status !== 'em_andamento') continue;
      const otherOpt =
        other.classOptions?.find((o) => o.id === other.selectedClassOptionId) ||
        other.classOptions?.[0];
      if (!otherOpt) continue;
      const otherSlots = [...otherOpt.theorySlots, ...(otherOpt.practicalSlots || [])];

      for (const sA of optSlots) {
        for (const sB of otherSlots) {
          if (slotsOverlap(sA, sB)) return false;
        }
      }
    }

    const discObj = enrolledList.find((d) => d.code === discCode);
    if (!discObj?.noAttendance) {
      for (const s of optSlots) {
        if (slotOverlapsInternship(s, internConfig, false)) return false;
      }
    }

    return true;
  };

  // Helper to get smart resolution suggestion for class vs class conflict
  const getSuggestionForConflict = (discA: string, discB: string) => {
    const dA = disciplines.find((d) => d.code === discA);
    const dB = disciplines.find((d) => d.code === discB);
    const enrolledList = disciplines.filter((d) => d.status === 'em_andamento');

    if (dA && dA.classOptions.length > 1) {
      const currentOptId = dA.selectedClassOptionId || dA.classOptions[0]?.id;
      const altOpt = dA.classOptions.find(
        (o) => o.id !== currentOptId && isOptionConflictFree(dA.code, o, enrolledList, internshipConfig)
      );
      if (altOpt && onSelectClassOption) {
        const turmaLabel = formatTurmaName(altOpt.theoryClassCode);
        return {
          text: `Mudar ${dA.code} para ${turmaLabel} elimina esta colisão de horários.`,
          actionLabel: `⚡ Mudar ${dA.code} para ${turmaLabel}`,
          execute: () => onSelectClassOption(dA.code, altOpt.id),
        };
      }
    }

    if (dB && dB.classOptions.length > 1) {
      const currentOptId = dB.selectedClassOptionId || dB.classOptions[0]?.id;
      const altOpt = dB.classOptions.find(
        (o) => o.id !== currentOptId && isOptionConflictFree(dB.code, o, enrolledList, internshipConfig)
      );
      if (altOpt && onSelectClassOption) {
        const turmaLabel = formatTurmaName(altOpt.theoryClassCode);
        return {
          text: `Mudar ${dB.code} para ${turmaLabel} elimina esta colisão de horários.`,
          actionLabel: `⚡ Mudar ${dB.code} para ${turmaLabel}`,
          execute: () => onSelectClassOption(dB.code, altOpt.id),
        };
      }
    }

    return {
      text: `Remova ${dB?.code || discB} para manter a grade 100% consistente.`,
      actionLabel: `❌ Remover ${dB?.code || discB}`,
      execute: () => handleRemoveDiscipline(dB?.code || discB),
    };
  };

  // Helper to get smart resolution suggestion for internship conflict
  const getSuggestionForInternshipConflict = (discCode: string) => {
    const d = disciplines.find((disc) => disc.code === discCode);
    const enrolledList = disciplines.filter((disc) => disc.status === 'em_andamento');

    if (d && d.classOptions.length > 1) {
      const currentOptId = d.selectedClassOptionId || d.classOptions[0]?.id;
      const altOpt = d.classOptions.find(
        (o) => o.id !== currentOptId && isOptionConflictFree(d.code, o, enrolledList, internshipConfig)
      );
      if (altOpt && onSelectClassOption) {
        const tLabel = formatTurmaName(altOpt.theoryClassCode);
        return {
          text: `Alterne para ${tLabel} de ${d.code} para desocupar o período de estágio.`,
          actionLabel: `⚡ Mudar para ${tLabel}`,
          execute: () => onSelectClassOption(d.code, altOpt.id),
        };
      }
    }

    if (d && !d.noAttendance && onToggleNoAttendance) {
      return {
        text: `Marque "Sem Chamada" em ${d.code} caso não exija presença no horário de estágio.`,
        actionLabel: `🔓 Marcar "Sem Chamada" em ${d.code}`,
        execute: () => onToggleNoAttendance(d.code),
      };
    }

    return {
      text: `Remova ${d?.code || discCode} da grade para priorizar o seu estágio.`,
      actionLabel: `❌ Remover ${d?.code || discCode}`,
      execute: () => handleRemoveDiscipline(d?.code || discCode),
    };
  };

  // Global Auto-Resolve Shortcut (Atomic Batch Update)
  const handleAutoResolveAll = () => {
    if (onBatchUpdateDisciplines) {
      onBatchUpdateDisciplines((prevDisciplines) => {
        let updated = [...prevDisciplines];
        const enrolled = updated.filter((d) => d.status === 'em_andamento');

        for (const disc of enrolled) {
          const discOpt =
            disc.classOptions?.find((o) => o.id === disc.selectedClassOptionId) ||
            disc.classOptions?.[0];
          if (!discOpt) continue;

          // Check if disc currently has conflict
          if (!isOptionConflictFree(disc.code, discOpt, enrolled, internshipConfig)) {
            // Find conflict-free alternative
            const altOpt = disc.classOptions?.find((o) =>
              isOptionConflictFree(disc.code, o, enrolled, internshipConfig)
            );

            if (altOpt) {
              updated = updated.map((d) =>
                d.code === disc.code ? { ...d, selectedClassOptionId: altOpt.id } : d
              );
            } else if (!disc.noAttendance) {
              // Waive attendance if no alternative turma exists
              updated = updated.map((d) =>
                d.code === disc.code ? { ...d, noAttendance: true } : d
              );
            }
          }
        }
        return updated;
      });
    } else {
      // Fallback
      conflictsAnalysis.classConflicts.forEach((c) => {
        const sug = getSuggestionForConflict(c.discA, c.discB);
        if (sug) sug.execute();
      });

      conflictsAnalysis.internshipConflicts.forEach((c) => {
        const sug = getSuggestionForInternshipConflict(c.disciplineCode);
        if (sug) sug.execute();
      });
    }
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12">
      {/* Top Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white border border-slate-200 p-4 rounded-2xl shadow-sm">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-blue-50 border border-blue-200 text-blue-600">
            <CalendarIcon className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-lg font-extrabold text-slate-900 flex items-center gap-2">
              Calendário da Grade Semestral
              <span className="text-xs bg-blue-50 text-blue-700 border border-blue-200 font-bold px-2.5 py-0.5 rounded-full">
                {activeDisciplinesOnCalendar.length} Matérias Ativas
              </span>
            </h2>
            <p className="text-xs text-slate-500">
              Visualização interativa por dia e horário com detecção em tempo real de conflitos.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          {/* Toggle Saturday */}
          <button
            onClick={() => setShowSaturday(!showSaturday)}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-1.5 border ${
              showSaturday
                ? 'bg-blue-600 text-white border-blue-600 shadow-xs'
                : 'bg-slate-100 text-slate-700 border-slate-200 hover:bg-slate-200'
            }`}
          >
            <span>Sábado</span>
            <span className="text-[10px] opacity-75">{showSaturday ? 'Ativado' : 'Oculto'}</span>
          </button>

          {/* Manage Active Schedule Drawer Toggle */}
          <button
            onClick={() => setIsManagerOpen(!isManagerOpen)}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-1.5 border shadow-xs ${
              isManagerOpen
                ? 'bg-blue-50 text-blue-700 border-blue-300'
                : 'bg-slate-100 hover:bg-slate-200 text-slate-700 border-slate-200'
            }`}
          >
            <SlidersHorizontal className="w-3.5 h-3.5 text-blue-600" />
            <span>Gerenciar Matérias ({activeDisciplinesOnCalendar.length})</span>
            {isManagerOpen ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
          </button>

          {/* Save Current Schedule Button */}
          <button
            onClick={() => {
              if (activeDisciplinesOnCalendar.length === 0) {
                alert('Sua grade atual está vazia! Adicione disciplinas antes de salvar.');
                return;
              }
              setScheduleNameInput(
                `Grade (${activeDisciplinesOnCalendar.length} matérias) - ${new Date().toLocaleDateString('pt-BR')}`
              );
              setIsSaveModalOpen(true);
            }}
            title="Salvar a combinação atual da grade para ver ou restaurar mais tarde"
            className="px-3.5 py-1.5 rounded-xl bg-emerald-50 hover:bg-emerald-100 border border-emerald-300 text-emerald-800 font-bold text-xs transition flex items-center gap-1.5 shadow-xs"
          >
            <Save className="w-3.5 h-3.5 text-emerald-600" />
            <span>Salvar Grade</span>
          </button>

          {/* View Saved Schedules Toggle */}
          <button
            onClick={() => setIsSavedSchedulesDrawerOpen(!isSavedSchedulesDrawerOpen)}
            title="Ver e restaurar grades salvas anteriormente"
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-1.5 border shadow-xs ${
              isSavedSchedulesDrawerOpen
                ? 'bg-amber-50 text-amber-800 border-amber-300'
                : 'bg-slate-100 hover:bg-slate-200 text-slate-700 border-slate-200'
            }`}
          >
            <FolderOpen className="w-3.5 h-3.5 text-amber-600" />
            <span>Grades Salvas ({savedSchedules.length})</span>
            {isSavedSchedulesDrawerOpen ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
          </button>

          {/* Clear Calendar Button */}
          <button
            onClick={onClearCalendar}
            title="Limpar todas as matérias ativas da grade"
            className="px-3 py-1.5 rounded-xl bg-rose-50 hover:bg-rose-100 border border-rose-200 text-rose-700 font-bold text-xs transition flex items-center gap-1.5"
          >
            <Trash2 className="w-3.5 h-3.5 text-rose-600" />
            <span>Limpar Grade</span>
          </button>

          {/* Export PDF/Print Button */}
          <button
            onClick={onExportPDF}
            className="px-3.5 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs transition flex items-center gap-1.5 shadow-sm"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Imprimir / PDF</span>
          </button>
        </div>
      </div>

      {/* Success Banner */}
      {saveSuccessMsg && (
        <div className="bg-emerald-50 border border-emerald-300 text-emerald-800 px-4 py-3 rounded-2xl flex items-center justify-between text-xs font-bold shadow-sm animate-in fade-in slide-in-from-top-2">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>{saveSuccessMsg}</span>
          </div>
          <button onClick={() => setSaveSuccessMsg('')} className="text-emerald-600 hover:text-emerald-900">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* SAVE SCHEDULE MODAL */}
      {isSaveModalOpen && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-2xl p-6 max-w-md w-full shadow-2xl space-y-4 animate-in fade-in zoom-in-95">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-sm font-extrabold text-slate-900 flex items-center gap-2">
                <Save className="w-4 h-4 text-emerald-600" />
                Salvar Grade para Ver Mais Tarde
              </h3>
              <button onClick={() => setIsSaveModalOpen(false)} className="text-slate-400 hover:text-slate-700">
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-xs text-slate-600">
              Dê um nome para esta combinação de matérias e horários para poder restaurá-la a qualquer momento:
            </p>

            <div>
              <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-1">
                Nome da Grade
              </label>
              <input
                type="text"
                value={scheduleNameInput}
                onChange={(e) => setScheduleNameInput(e.target.value)}
                placeholder="Ex: Opção 1 - Matutino / Grade Preferida"
                className="w-full bg-slate-50 border border-slate-200 text-slate-900 text-xs rounded-xl px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-emerald-500 font-medium"
                autoFocus
              />
            </div>

            <div className="bg-slate-50 border border-slate-200 rounded-xl p-3 text-xs space-y-1.5">
              <span className="font-bold text-slate-500 text-[10px] uppercase tracking-wider block">
                Conteúdo a ser salvo ({activeDisciplinesOnCalendar.length} matérias):
              </span>
              <div className="max-h-32 overflow-y-auto space-y-1 pr-1">
                {activeDisciplinesOnCalendar.map((d) => {
                  const opt = d.classOptions?.find((o) => o.id === d.selectedClassOptionId) || d.classOptions?.[0];
                  return (
                    <div key={d.code} className="flex items-center justify-between text-slate-700 text-[11px]">
                      <span className="truncate mr-2">• [{d.code}] {d.name}</span>
                      <span className="font-mono text-amber-700 font-bold text-[10px] shrink-0">
                        {opt ? formatTurmaName(opt.theoryClassCode) : 'Sem turma'}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
              <button
                onClick={() => setIsSaveModalOpen(false)}
                className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition"
              >
                Cancelar
              </button>
              <button
                onClick={handleSaveCurrentSchedule}
                className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-extrabold transition flex items-center gap-1.5 shadow-sm"
              >
                <Save className="w-3.5 h-3.5" />
                <span>Confirmar e Salvar</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* SAVED SCHEDULES DRAWER */}
      {isSavedSchedulesDrawerOpen && (
        <div className="bg-white border border-amber-200 rounded-2xl p-4 shadow-md space-y-4 animate-in fade-in slide-in-from-top-2">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <div>
              <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <FolderOpen className="w-4 h-4 text-amber-600" />
                Grades de Horário Salvas ({savedSchedules.length})
              </h3>
              <p className="text-xs text-slate-500">
                Selecione uma grade para ver ou restaurar a combinação no calendário.
              </p>
            </div>
            <button
              onClick={() => setIsSavedSchedulesDrawerOpen(false)}
              className="text-slate-400 hover:text-slate-700 p-1"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {savedSchedules.length === 0 ? (
            <div className="py-8 text-center space-y-2">
              <BookmarkCheck className="w-8 h-8 text-slate-400 mx-auto" />
              <p className="text-xs text-slate-500">
                Você ainda não possui nenhuma grade salva no navegador.
              </p>
              <p className="text-[11px] text-slate-500">
                Monte suas disciplinas na tela e clique no botão verde <strong className="text-emerald-700">"Salvar Grade"</strong> acima!
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
              {savedSchedules.map((sched) => (
                <div
                  key={sched.id}
                  className="bg-slate-50 border border-slate-200 hover:border-amber-400 rounded-xl p-3.5 space-y-3 transition shadow-xs flex flex-col justify-between"
                >
                  <div className="space-y-1.5">
                    <div className="flex items-start justify-between gap-2">
                      <h4 className="text-xs font-extrabold text-slate-900 line-clamp-1">{sched.name}</h4>
                      <button
                        onClick={() => handleDeleteSavedSchedule(sched.id)}
                        title="Excluir esta grade salva"
                        className="text-slate-400 hover:text-rose-600 transition p-0.5 shrink-0"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <span className="text-[10px] text-slate-500 block font-mono">Salva em {sched.savedAt}</span>

                    <div className="pt-2 flex flex-wrap gap-1 max-h-24 overflow-y-auto pr-1">
                      {sched.items.map((it) => (
                        <span
                          key={it.disciplineCode}
                          className="text-[10px] px-2 py-0.5 rounded bg-white border border-slate-200 text-slate-700 font-medium shadow-2xs"
                        >
                          [{it.disciplineCode}] {it.turmaName || ''}
                        </span>
                      ))}
                    </div>
                  </div>

                  <button
                    onClick={() => handleLoadSavedSchedule(sched)}
                    className="w-full py-2 rounded-lg bg-amber-500 hover:bg-amber-600 text-white font-extrabold text-xs transition flex items-center justify-center gap-1.5 shadow-xs mt-2"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                    <span>Carregar esta Grade</span>
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ACTIVE SCHEDULE MANAGER DRAWER */}
      {isManagerOpen && (
        <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-md space-y-4 animate-in fade-in slide-in-from-top-2">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <Plus className="w-4 h-4 text-emerald-600" />
              Adicionar ou Modificar Turmas na Grade Atual
            </h3>
            <span className="text-xs text-slate-500">
              Pesquise uma disciplina por nome ou código para incluir na grade.
            </span>
          </div>

          {/* Add New Discipline Row with Live Search */}
          <div className="space-y-3">
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
              {/* Search input */}
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  placeholder="Pesquisar por nome, código ou período (ex: FEMEC, Cálculo, Fluidos)..."
                  value={disciplineSearchTerm}
                  onChange={(e) => setDisciplineSearchTerm(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 text-slate-900 text-xs rounded-xl pl-9 pr-8 py-2.5 focus:outline-none focus:ring-2 focus:ring-blue-500 placeholder:text-slate-400 font-medium"
                />
                {disciplineSearchTerm && (
                  <button
                    onClick={() => setDisciplineSearchTerm('')}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 p-0.5"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              {/* Filtered Dropdown */}
              <select
                value={selectedDisciplineToAdd}
                onChange={(e) => handleSelectDisciplineToAddChange(e.target.value)}
                className="bg-slate-50 border border-slate-200 text-slate-900 text-xs rounded-xl px-3 py-2.5 flex-1 focus:ring-2 focus:ring-blue-500 font-medium truncate min-w-[200px]"
              >
                <option value="">
                  -- {filteredAvailableDisciplines.length === 0 ? 'Nenhuma disciplina encontrada' : `Selecionar disciplina (${filteredAvailableDisciplines.length} disponíveis)`} --
                </option>
                {filteredAvailableDisciplines.map((d) => (
                  <option key={d.code} value={d.code}>
                    [{d.code}] {d.name} ({d.period}º Período - {d.workload}h)
                  </option>
                ))}
              </select>

              {/* Select Turma if discipline has options */}
              {selectedDisciplineObj && selectedDisciplineObj.classOptions.length > 0 && (
                <select
                  value={selectedTurmaToAdd}
                  onChange={(e) => setSelectedTurmaToAdd(e.target.value)}
                  className="bg-slate-50 border border-slate-200 text-amber-800 font-bold text-xs rounded-xl px-3 py-2.5 min-w-[150px] focus:ring-2 focus:ring-amber-500"
                >
                  {selectedDisciplineObj.classOptions.map((opt) => (
                    <option key={opt.id} value={opt.id}>
                      {formatTurmaName(opt.theoryClassCode)} {opt.practicalClassCode ? `+ ${opt.practicalClassCode}` : ''}
                    </option>
                  ))}
                </select>
              )}

              <button
                onClick={handleAddDiscipline}
                disabled={!selectedDisciplineToAdd}
                className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-40 disabled:hover:bg-emerald-600 text-white font-extrabold text-xs transition flex items-center justify-center gap-1.5 shadow-sm shrink-0"
              >
                <Plus className="w-4 h-4" />
                <span>Adicionar à Grade</span>
              </button>
            </div>

            {/* Quick interactive search result list if searching */}
            {disciplineSearchTerm && filteredAvailableDisciplines.length > 0 && (
              <div className="bg-slate-50 border border-slate-200 rounded-xl p-3 max-h-48 overflow-y-auto space-y-1.5 text-xs">
                <div className="text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1 flex items-center justify-between">
                  <span>Resultados da busca ({filteredAvailableDisciplines.length}):</span>
                  <span className="text-[10px] text-blue-600 font-normal">Clique para escolher a turma</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                  {filteredAvailableDisciplines.slice(0, 10).map((d) => (
                    <div
                      key={d.code}
                      onClick={() => handleSelectDisciplineToAddChange(d.code)}
                      className={`p-2 rounded-lg border cursor-pointer transition flex items-center justify-between ${
                        selectedDisciplineToAdd === d.code
                          ? 'bg-blue-50 border-blue-400 text-blue-900 font-bold shadow-2xs'
                          : 'bg-white hover:bg-slate-100 border-slate-200 text-slate-700'
                      }`}
                    >
                      <div className="truncate pr-2">
                        <span className="font-mono text-[10px] text-blue-600 font-bold mr-1">[{d.code}]</span>
                        <span className="truncate">{d.name}</span>
                      </div>
                      <span className="text-[10px] px-1.5 py-0.5 rounded bg-slate-100 text-slate-600 shrink-0 font-medium border border-slate-200">
                        {d.period}º P
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* List of Currently Active Disciplines with Turma Selector */}
          <div className="pt-2 border-t border-slate-100">
            <h4 className="text-xs font-bold text-slate-600 uppercase tracking-wider mb-2">
              Matérias Atuais na Grade Semestral ({activeDisciplinesOnCalendar.length})
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2">
              {activeDisciplinesOnCalendar.length === 0 ? (
                <div className="col-span-full py-4 text-center text-xs text-slate-400 italic">
                  Nenhuma matéria adicionada ainda. Selecione acima ou ative pelo fluxograma.
                </div>
              ) : (
                activeDisciplinesOnCalendar.map((d) => (
                  <div
                    key={d.code}
                    className="p-2.5 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between gap-2 shadow-2xs"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5 text-xs font-bold text-slate-900 truncate">
                        <span className="text-blue-600">[{d.code}]</span>
                        <span className="truncate">{d.name}</span>
                      </div>
                      <div className="flex items-center gap-2 mt-1 text-[11px]">
                        {d.classOptions && d.classOptions.length > 1 && onSelectClassOption ? (
                          <select
                            value={d.selectedClassOptionId || d.classOptions[0]?.id}
                            onChange={(e) => onSelectClassOption(d.code, e.target.value)}
                            className="bg-white border border-slate-300 text-amber-800 font-bold text-[10px] rounded px-1.5 py-0.5"
                          >
                            {d.classOptions.map((opt) => (
                              <option key={opt.id} value={opt.id}>
                                Turma {opt.theoryClassCode} {opt.practicalClassCode ? `+ ${opt.practicalClassCode}` : ''}
                              </option>
                            ))}
                          </select>
                        ) : (
                          <span className="text-[11px] text-slate-600 font-medium">
                            Turma {d.classOptions[0]?.theoryClassCode || 'A'} {d.classOptions[0]?.practicalClassCode ? `+ ${d.classOptions[0]?.practicalClassCode}` : ''}
                          </span>
                        )}

                        {onToggleNoAttendance && (
                          <button
                            onClick={() => onToggleNoAttendance(d.code)}
                            title={d.noAttendance ? 'Exigir chamada' : 'Dispensar chamada (Sem Chamada)'}
                            className={`px-1.5 py-0.5 rounded text-[10px] font-bold border transition ${
                              d.noAttendance
                                ? 'bg-amber-100 text-amber-800 border-amber-300'
                                : 'bg-slate-200 text-slate-600 border-slate-300 hover:bg-slate-300'
                            }`}
                          >
                            {d.noAttendance ? '🔓 Sem Chamada' : '🔒 Com Chamada'}
                          </button>
                        )}
                      </div>
                    </div>

                    <button
                      onClick={() => handleRemoveDiscipline(d.code)}
                      title="Remover da grade"
                      className="p-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-600 transition border border-rose-200 shrink-0"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* PROMINENT CONFLICT DIAGNOSTIC BANNER */}
      {conflictsAnalysis.totalCount > 0 ? (
        <div className="bg-rose-50 border-2 border-rose-300 rounded-2xl p-4 shadow-sm space-y-3">
          <div className="flex items-center justify-between border-b border-rose-200 pb-2.5 flex-wrap gap-2">
            <div className="flex items-center gap-2 text-rose-800">
              <AlertTriangle className="w-5 h-5 text-rose-600 animate-bounce" />
              <h3 className="text-sm font-bold uppercase tracking-wider">
                Atenção: {conflictsAnalysis.totalCount} Conflito(s) de Horário Identificado(s)
              </h3>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={handleAutoResolveAll}
                className="px-3.5 py-1.5 rounded-xl bg-amber-400 hover:bg-amber-500 text-slate-950 font-extrabold text-xs transition flex items-center gap-1.5 shadow-sm ring-2 ring-amber-300/50"
              >
                <Zap className="w-4 h-4 fill-current text-slate-950" />
                <span>Auto-Resolver Todos os Conflitos</span>
              </button>
              <span className="text-xs font-bold bg-rose-100 text-rose-800 px-2.5 py-1 rounded-full border border-rose-300">
                Necessita Ajuste
              </span>
            </div>
          </div>

          <div className="space-y-3 text-xs">
            {/* Pairwise Class Conflicts */}
            {conflictsAnalysis.classConflicts.map((c, i) => {
              const discAObj = disciplines.find((d) => d.code === c.discA);
              const discBObj = disciplines.find((d) => d.code === c.discB);
              const suggestion = getSuggestionForConflict(c.discA, c.discB);

              return (
                <div
                  key={`class-${i}`}
                  className="p-3 rounded-xl bg-white border border-rose-200 text-rose-900 space-y-2 shadow-2xs"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="flex items-start gap-2">
                      <span className="font-bold text-amber-800 bg-amber-100 px-1.5 py-0.5 rounded text-[10px] shrink-0 mt-0.5 border border-amber-300">
                        ⚡ SOBREPOSIÇÃO DE AULAS
                      </span>
                      <div>
                        <span className="font-bold text-slate-900">
                          [{c.discA}] {c.nameA}
                        </span>{' '}
                        colide com{' '}
                        <span className="font-bold text-slate-900">
                          [{c.discB}] {c.nameB}
                        </span>
                        <div className="text-[11px] text-rose-700 mt-0.5 font-medium flex items-center gap-1 flex-wrap">
                          <span>📅 Horários conflitantes:</span>
                          {c.slots.map((s, idx) => (
                            <span key={idx} className="bg-rose-50 px-1.5 py-0.5 rounded border border-rose-200 font-mono text-[10px] text-rose-800">
                              {getDayName(s.day)} ({s.start} - {s.end})
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center flex-wrap gap-1.5 shrink-0">
                      {/* Allow switching turma for discA if multiple exist */}
                      {discAObj && discAObj.classOptions.length > 1 && onSelectClassOption && (
                        <select
                          onChange={(e) => onSelectClassOption(c.discA, e.target.value)}
                          value={discAObj.selectedClassOptionId || discAObj.classOptions[0]?.id}
                          className="bg-slate-50 text-amber-900 text-[10px] font-bold border border-amber-300 rounded-lg px-2 py-1"
                        >
                          {discAObj.classOptions.map((opt) => (
                            <option key={opt.id} value={opt.id}>
                              Trocar {c.discA} ({formatTurmaName(opt.theoryClassCode)})
                            </option>
                          ))}
                        </select>
                      )}

                      {/* Allow switching turma for discB if multiple exist */}
                      {discBObj && discBObj.classOptions.length > 1 && onSelectClassOption && (
                        <select
                          onChange={(e) => onSelectClassOption(c.discB, e.target.value)}
                          value={discBObj.selectedClassOptionId || discBObj.classOptions[0]?.id}
                          className="bg-slate-50 text-blue-900 text-[10px] font-bold border border-blue-300 rounded-lg px-2 py-1"
                        >
                          {discBObj.classOptions.map((opt) => (
                            <option key={opt.id} value={opt.id}>
                              Trocar {c.discB} ({formatTurmaName(opt.theoryClassCode)})
                            </option>
                          ))}
                        </select>
                      )}

                      {onToggleNoAttendance && (
                        <button
                          onClick={() => onToggleNoAttendance(c.discA)}
                          className="px-2 py-1 rounded-lg bg-amber-500 hover:bg-amber-600 text-white font-bold text-[10px] transition"
                        >
                          Liberar Chamada ({c.discA})
                        </button>
                      )}

                      <button
                        onClick={() => handleRemoveDiscipline(c.discB)}
                        className="px-2 py-1 rounded-lg bg-rose-600 hover:bg-rose-700 text-white font-bold text-[10px] transition"
                      >
                        Remover ({c.discB})
                      </button>
                    </div>
                  </div>

                  {/* Smart Suggestion Shortcut Box */}
                  {suggestion && (
                    <div className="p-2.5 rounded-lg bg-amber-50 border border-amber-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-[11px] text-amber-900">
                      <div className="flex items-center gap-2">
                        <Lightbulb className="w-4 h-4 text-amber-600 shrink-0" />
                        <span>
                          <strong className="text-amber-800 font-bold uppercase tracking-tight">Sugestão:</strong>{' '}
                          {suggestion.text}
                        </span>
                      </div>
                      <button
                        onClick={suggestion.execute}
                        className="px-3 py-1 rounded-lg bg-amber-400 hover:bg-amber-500 text-slate-950 font-black text-[10px] transition shrink-0 flex items-center gap-1 shadow-2xs"
                      >
                        <Zap className="w-3 h-3 fill-current text-slate-950" />
                        <span>Atalho: {suggestion.actionLabel}</span>
                      </button>
                    </div>
                  )}
                </div>
              );
            })}

            {/* Internship Conflicts */}
            {conflictsAnalysis.internshipConflicts.map((c, i) => {
              const suggestion = getSuggestionForInternshipConflict(c.disciplineCode);

              return (
                <div
                  key={`internship-${i}`}
                  className="p-3 rounded-xl bg-white border border-amber-300 text-amber-900 space-y-2 shadow-2xs"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="flex items-start gap-2">
                      <span className="font-bold text-amber-900 bg-amber-100 px-1.5 py-0.5 rounded text-[10px] shrink-0 mt-0.5 border border-amber-300">
                        💼 CONFLITO COM ESTÁGIO
                      </span>
                      <div>
                        <span className="font-bold text-slate-900">
                          [{c.disciplineCode}] {c.disciplineName}
                        </span>{' '}
                        ocorre no horário de estágio ({internshipConfig.startHour} - {internshipConfig.endHour})
                        <div className="text-[11px] text-amber-800 mt-0.5 font-medium flex items-center gap-1 flex-wrap">
                          <span>📅 Horários no estágio:</span>
                          {c.slots.map((s, idx) => (
                            <span key={idx} className="bg-amber-50 px-1.5 py-0.5 rounded border border-amber-200 font-mono text-[10px]">
                              {getDayName(s.day)} ({s.start} - {s.end})
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      {onToggleNoAttendance && (
                        <button
                          onClick={() => onToggleNoAttendance(c.disciplineCode)}
                          className="px-2.5 py-1 rounded-lg bg-amber-500 hover:bg-amber-600 text-white font-bold text-[10px] transition"
                        >
                          Marcar "Sem Chamada"
                        </button>
                      )}
                      <button
                        onClick={() => handleRemoveDiscipline(c.disciplineCode)}
                        className="px-2.5 py-1 rounded-lg bg-rose-600 hover:bg-rose-700 text-white font-bold text-[10px] transition"
                      >
                        Remover da Grade
                      </button>
                    </div>
                  </div>

                  {/* Smart Suggestion Box */}
                  {suggestion && (
                    <div className="p-2.5 rounded-lg bg-amber-50 border border-amber-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-[11px] text-amber-900">
                      <div className="flex items-center gap-2">
                        <Lightbulb className="w-4 h-4 text-amber-600 shrink-0" />
                        <span>
                          <strong className="text-amber-800 font-bold uppercase tracking-tight">Sugestão:</strong>{' '}
                          {suggestion.text}
                        </span>
                      </div>
                      <button
                        onClick={suggestion.execute}
                        className="px-3 py-1 rounded-lg bg-amber-400 hover:bg-amber-500 text-slate-950 font-black text-[10px] transition shrink-0 flex items-center gap-1 shadow-2xs"
                      >
                        <Zap className="w-3 h-3 fill-current text-slate-950" />
                        <span>Atalho: {suggestion.actionLabel}</span>
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      ) : (
        /* No Conflicts Badge */
        <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-3 flex items-center justify-between text-xs text-emerald-800">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            <span className="font-semibold">
              Grade sem conflitos detectados! Todos os horários de aula e estágio estão compatíveis.
            </span>
          </div>
          <span className="text-[10px] font-bold bg-emerald-100 text-emerald-800 px-2.5 py-0.5 rounded-full border border-emerald-300">
            Grade Perfeita
          </span>
        </div>
      )}

      {/* Visual Legend Bar */}
      <div className="bg-white border border-slate-200 rounded-xl p-3 flex flex-wrap items-center justify-between gap-4 text-xs text-slate-700 shadow-2xs">
        <div className="flex items-center gap-4 flex-wrap">
          <span className="flex items-center gap-1.5 font-medium">
            <span className="w-3.5 h-3.5 rounded bg-blue-600 border-l-2 border-l-white inline-block shadow-xs" />
            <span>Aulas Teóricas (Cor única por matéria)</span>
          </span>
          <span className="flex items-center gap-1.5 font-medium">
            <span
              className="w-3.5 h-3.5 rounded border-l-2 border-l-amber-400 border-dashed border border-amber-300 inline-block shadow-xs"
              style={{
                backgroundColor: '#059669',
                backgroundImage:
                  'repeating-linear-gradient(135deg, rgba(255,255,255,0.25), rgba(255,255,255,0.25) 4px, transparent 4px, transparent 8px)',
              }}
            />
            <span>Aulas Práticas / Laboratório (Listradas 🔬)</span>
          </span>
          <span className="flex items-center gap-1.5 font-medium">
            <span className="w-3.5 h-3.5 rounded bg-amber-100 border border-amber-300 inline-block" />
            <span>Horário de Estágio</span>
          </span>
          <span className="flex items-center gap-1.5 font-medium">
            <span className="w-3.5 h-3.5 rounded bg-rose-600 ring-2 ring-rose-300 inline-block animate-pulse" />
            <span>Conflito / Colisão</span>
          </span>
        </div>
      </div>

      {/* Timetable Grid View */}
      <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm overflow-x-auto scrollbar-thin">
        <div className="min-w-[900px]">
          {/* Calendar Header Row */}
          <div className="grid grid-cols-7 border-b border-slate-200 pb-2 text-center text-xs font-bold uppercase tracking-wider text-slate-700">
            <div className="py-2 text-slate-800 text-[11px] font-extrabold uppercase border-r border-slate-200 bg-slate-50 rounded-lg mx-0.5 flex flex-col items-center justify-center">
              <span>HORÁRIO</span>
              <span className="text-[9px] text-slate-500 font-normal normal-case">Início | Fim</span>
            </div>
            {days.map((day) => (
              <div key={day} className="py-2 bg-slate-100/80 text-slate-800 rounded-lg mx-0.5 flex items-center justify-center font-bold">
                {getDayName(day)}
              </div>
            ))}
          </div>

          {/* Time Slots Rows */}
          <div className="divide-y divide-slate-200">
            {TIME_SLOTS.map((timeSlot) => (
              <React.Fragment key={timeSlot.id}>
                <div className="grid grid-cols-7 min-h-[56px] text-xs">
                  {/* Time Label (Horário Start & End + Period Badge) */}
                  <div className="p-1.5 font-mono text-[11px] text-slate-700 font-semibold flex items-center justify-between bg-slate-50 border-r border-slate-200 px-2.5">
                    <div className="flex items-center gap-1.5">
                      <span className="px-1.5 py-0.5 rounded bg-slate-200 text-slate-800 text-[10px] font-black border border-slate-300 shadow-2xs">
                        {timeSlot.periodCode || timeSlot.id}
                      </span>
                      <span className="text-slate-900 font-bold">{timeSlot.start}</span>
                    </div>
                    <span className="text-slate-500 text-[10px]">{timeSlot.end}</span>
                  </div>

                  {/* Day Columns */}
                  {days.map((day) => {
                    const isInternship = isInternshipSlot(day, timeSlot.start, timeSlot.end);

                    // Find matching class slots for this day and start time
                    const matches = slotsToRender.filter((item) => {
                      if (item.slot.day !== day) return false;
                      const itemStartM = timeToMinutes(item.slot.start);
                      const itemEndM = timeToMinutes(item.slot.end);
                      const slotStartM = timeToMinutes(timeSlot.start);
                      const slotEndM = timeToMinutes(timeSlot.end);

                      return Math.max(itemStartM, slotStartM) < Math.min(itemEndM, slotEndM);
                    });

                    const hasHardCollision = matches.length > 1;

                    return (
                      <div
                        key={day}
                        className={`p-1 border-r border-slate-200/80 relative transition ${
                          hasHardCollision
                            ? 'bg-rose-50 border-2 border-rose-400'
                            : isInternship
                            ? 'bg-amber-50/70 border-amber-200/80'
                            : 'hover:bg-slate-50/50'
                        }`}
                      >
                        {/* Collision Warning Banner */}
                        {hasHardCollision && (
                          <div className="text-[8px] font-extrabold uppercase tracking-tight bg-rose-600 text-white px-1 py-0.5 rounded mb-1 text-center shadow-xs">
                            ⚡ COLISÃO ({matches.length} Aulas)
                          </div>
                        )}

                        {/* Watermark for Internship */}
                        {isInternship && matches.length === 0 && (
                          <div className="absolute inset-0 flex items-center justify-center pointer-events-none opacity-40 text-[9px] font-bold uppercase text-amber-700 tracking-widest">
                            Estágio
                          </div>
                        )}

                        {/* Render Class Card Blocks */}
                        {matches.map((item, idx) => (
                          <div
                            key={idx}
                            style={{
                              backgroundColor: item.colorObj.bg,
                              backgroundImage: item.isPractical
                                ? 'repeating-linear-gradient(135deg, rgba(255,255,255,0.22), rgba(255,255,255,0.22) 8px, transparent 8px, transparent 16px)'
                                : 'none',
                            }}
                            className={`p-1.5 rounded-lg text-white font-medium text-[11px] shadow-sm mb-1 relative transition-all hover:scale-[1.01] ${
                              item.isPractical
                                ? 'border-l-4 border-l-amber-300 border-2 border-dashed border-amber-200/80'
                                : 'border-l-4 border-l-white/90 border-t border-r border-b border-white/20'
                            } ${
                              item.hasInternshipConflict
                                ? 'ring-2 ring-rose-500 ring-offset-1 ring-offset-white animate-pulse'
                                : hasHardCollision
                                ? 'ring-2 ring-amber-300'
                                : ''
                            }`}
                          >
                            <div className="font-bold flex items-center justify-between">
                              <span className="flex items-center gap-1">
                                {item.disciplineCode}
                                {item.noAttendance && (
                                  <span className="text-[8px] bg-black/50 font-bold px-1 py-0.2 rounded text-amber-200 border border-amber-400/40">
                                    Sem Chamada
                                  </span>
                                )}
                              </span>
                              <span className="text-[9px] font-bold px-1 py-0.2 rounded bg-black/30 border border-white/20">
                                {item.isPractical ? '🔬 Lab' : '📘 Teórica'}
                              </span>
                            </div>

                            <div className="text-[10px] leading-tight truncate mt-0.5 opacity-95 font-semibold">
                              {item.disciplineName}
                            </div>

                            {item.slot.room && (
                              <div className="text-[9px] font-mono mt-0.5 opacity-90 flex items-center gap-0.5">
                                <MapPin className="w-2.5 h-2.5 text-amber-300" />
                                {item.slot.room}
                              </div>
                            )}

                            {item.hasInternshipConflict && (
                              <div className="text-[8px] font-bold text-white mt-1 bg-rose-600 px-1 py-0.2 rounded shadow-xs">
                                💼 Colide c/ Estágio
                              </div>
                            )}

                            {/* Quick In-Card Conflict Resolution Shortcut */}
                            {(hasHardCollision || item.hasInternshipConflict) && (
                              <div className="mt-1 pt-1 border-t border-white/25 flex items-center justify-between gap-1">
                                {/* Cycle next Turma button if multiple options exist */}
                                {(() => {
                                  const dObj = disciplines.find((d) => d.code === item.disciplineCode);
                                  if (dObj && dObj.classOptions.length > 1 && onSelectClassOption) {
                                    const currId = dObj.selectedClassOptionId || dObj.classOptions[0]?.id;
                                    const currentIdx = dObj.classOptions.findIndex((o) => o.id === currId);
                                    const nextOpt = dObj.classOptions[(currentIdx + 1) % dObj.classOptions.length];
                                    return (
                                      <button
                                        onClick={() => onSelectClassOption(item.disciplineCode, nextOpt.id)}
                                        title={`Mudar para ${formatTurmaName(nextOpt.theoryClassCode)}`}
                                        className="px-1 py-0.5 rounded bg-black/60 hover:bg-black/80 text-amber-200 text-[9px] font-extrabold flex items-center gap-0.5 border border-amber-300/40 transition shadow-xs"
                                      >
                                        <RefreshCw className="w-2.5 h-2.5" />
                                        <span>T{nextOpt.theoryClassCode}</span>
                                      </button>
                                    );
                                  }
                                  return null;
                                })()}

                                {onToggleNoAttendance && (
                                  <button
                                    onClick={() => onToggleNoAttendance(item.disciplineCode)}
                                    title={item.noAttendance ? 'Exigir presença' : 'Liberar chamada (Sem Chamada)'}
                                    className="px-1 py-0.5 rounded bg-black/60 hover:bg-black/80 text-amber-100 text-[9px] font-bold transition border border-white/20"
                                  >
                                    {item.noAttendance ? '🔒' : '🔓'}
                                  </button>
                                )}

                                <button
                                  onClick={() => handleRemoveDiscipline(item.disciplineCode)}
                                  title="Remover matéria da grade"
                                  className="px-1 py-0.5 rounded bg-rose-700 hover:bg-rose-800 text-white text-[9px] font-bold transition border border-rose-400/50"
                                >
                                  <X className="w-2.5 h-2.5" />
                                </button>
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    );
                  })}
                </div>

                {/* Interval / Break Rows */}
                {timeSlot.id === 'M6' && (
                  <div className="bg-amber-50 border-y border-amber-200 py-1 px-3 text-[10px] font-bold text-amber-800 flex items-center justify-between col-span-7 tracking-wider my-0.5">
                    <span className="flex items-center gap-1.5">
                      <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
                      INTERVALO / ALMOÇO (12:20 - 13:10)
                    </span>
                    <span className="text-[9px] font-mono text-amber-700 uppercase">50 min</span>
                  </div>
                )}

                {timeSlot.id === 'T6' && (
                  <div className="bg-amber-50 border-y border-amber-200 py-1 px-3 text-[10px] font-bold text-amber-800 flex items-center justify-between col-span-7 tracking-wider my-0.5">
                    <span className="flex items-center gap-1.5">
                      <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
                      INTERVALO / JANTAR (18:30 - 19:00)
                    </span>
                    <span className="text-[9px] font-mono text-amber-700 uppercase">30 min</span>
                  </div>
                )}
              </React.Fragment>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
