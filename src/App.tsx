import React, { useState, useEffect } from 'react';
import { Header } from './components/Header';
import { DashboardStats } from './components/DashboardStats';
import { CurriculumFlowchart } from './components/CurriculumFlowchart';
import { VisualCalendar } from './components/VisualCalendar';
import { GraduationPlanner } from './components/GraduationPlanner';
import { DisciplineModal } from './components/DisciplineModal';
import { ImportExportModal } from './components/ImportExportModal';

import { MOCK_CURRICULUM_COURSES, MOCK_UFU_ENGENHARIA_MECATRONICA } from './data/mockCurriculums';
import { applyUpdatedSchedules } from './data/updatedClassSchedules';
import {
  Discipline,
  DisciplineStatus,
  InternshipConfig,
  ScheduleCombination,
  CurriculumCourse,
  ComplementaryActivity,
} from './types';

const REMOVED_CODES = new Set(['FEMEC42501', 'FEELT49505', 'FACOM49502']);
const REMOVED_NAMES = [
  'programação orientada a objetos',
  'acionamentos elétricos',
  'inteligência artificial',
];

function sanitizeDisciplines(list: Discipline[]): Discipline[] {
  if (!Array.isArray(list)) return [];
  const result = list
    .filter((d) => {
      if (REMOVED_CODES.has(d.code)) return false;
      const lower = (d.name || '').toLowerCase();
      if (REMOVED_NAMES.some((name) => lower.includes(name))) return false;
      return true;
    })
    .map((d) => {
      const lower = (d.name || '').toLowerCase();

      // Ensure Projeto de Fim de Curso 2 is strictly in 10th period
      if (
        d.code === 'FEMEC42100' ||
        lower.includes('projeto de fim de curso 2') ||
        lower.includes('projeto de fim de curso ii')
      ) {
        return {
          ...d,
          code: 'FEMEC42100',
          name: 'Projeto de Fim de Curso 2',
          period: 10,
          type: 'obrigatoria' as const,
        };
      }

      // Fix Mecânica dos Sólidos vs Mecânica dos Fluidos I
      if (
        lower.includes('mecanica dos solidos') ||
        lower.includes('mecânica dos sólidos') ||
        lower.includes('mecanica dos sólidos') ||
        lower.includes('mecânica dos solidos')
      ) {
        return {
          ...d,
          code: 'FEMEC31050_SOLIDOS',
          name: 'Mecânica dos Sólidos',
          period: 4,
          workload: 60,
          credits: 4,
          prerequisites: ['FAMAT49020'],
        };
      }

      if (
        lower.includes('mecanica dos fluidos i') ||
        lower.includes('mecânica dos fluidos i') ||
        lower.includes('mecânica dos fluídos i') ||
        lower.includes('mecanica dos fluídos i') ||
        d.code === 'FEMEC41050' ||
        d.code === 'FEMEC42072'
      ) {
        return {
          ...d,
          code: 'FEMEC41050',
          name: 'Mecânica dos Fluidos I',
          period: 7,
          workload: 60,
          credits: 4,
          prerequisites: ['FEMEC31050_SOLIDOS'],
        };
      }

      // Ensure Elementos de Construção Mecânica has prerequisite Resistência dos Materiais (FEMEC31050)
      if (
        d.code === 'FEMEC42062' ||
        lower.includes('elementos de construcao mecanica') ||
        lower.includes('elementos de construção mecânica')
      ) {
        return {
          ...d,
          prerequisites: ['FEMEC31050_SOLIDOS'],
        };
      }

      // Ensure FADIR49111 is correctly categorized as Humanidades optativa and has updated class options
      if (d.code === 'FADIR49111') {
        const defaultOptions = [
          {
            id: 'FADIR49111-T1',
            disciplineCode: 'FADIR49111',
            theoryClassCode: 'Turma T1',
            theorySlots: [
              { day: 3 as const, start: '19:00', end: '21:40', type: 'teorica' as const, classCode: 'T1', room: 'FADIR' },
            ],
          },
        ];
        return {
          ...d,
          period: 0,
          type: 'optativa' as const,
          category: 'optativa_humanas' as const,
          minHoursRequired: 1500,
          workload: 45,
          credits: 3,
          classOptions: d.classOptions && d.classOptions.length > 0 ? d.classOptions : defaultOptions,
        };
      }
      return d;
    });

  // Deduplicate result by code and by normalized name
  const seenCodes = new Set<string>();
  const seenNames = new Set<string>();
  const uniqueResult: Discipline[] = [];

  for (const d of result) {
    const normName = (d.name || '').toLowerCase().trim();
    if (seenCodes.has(d.code) || seenNames.has(normName)) {
      continue;
    }
    seenCodes.add(d.code);
    seenNames.add(normName);
    uniqueResult.push(d);
  }

  // Ensure Mecânica dos Sólidos exists
  if (!seenCodes.has('FEMEC31050_SOLIDOS') && !seenNames.has('mecânica dos sólidos')) {
    uniqueResult.push({
      code: 'FEMEC31050_SOLIDOS',
      name: 'Mecânica dos Sólidos',
      period: 4,
      workload: 60,
      credits: 4,
      type: 'obrigatoria' as const,
      status: 'concluida',
      color: '#6366f1',
      prerequisites: ['FAMAT49020'],
      classOptions: [],
    });
  }

  // Ensure Mecânica dos Fluidos I exists
  if (!seenCodes.has('FEMEC41050') && !seenNames.has('mecânica dos fluidos i')) {
    uniqueResult.push({
      code: 'FEMEC41050',
      name: 'Mecânica dos Fluidos I',
      period: 7,
      workload: 60,
      credits: 4,
      type: 'obrigatoria' as const,
      status: 'nao_cursada',
      color: '#0284c7',
      prerequisites: ['FEMEC31050_SOLIDOS'],
      classOptions: [],
    });
  }

  // Ensure Projeto de Fim de Curso 2 exists
  if (!seenCodes.has('FEMEC42100') && !seenNames.has('projeto de fim de curso 2')) {
    uniqueResult.push({
      code: 'FEMEC42100',
      name: 'Projeto de Fim de Curso 2',
      period: 10,
      workload: 30,
      credits: 2,
      type: 'obrigatoria' as const,
      status: 'nao_cursada',
      color: '#dc2626',
      prerequisites: ['FEMEC42093'],
      classOptions: [],
    });
  }

  // Ensure Estágio Obrigatório exists for special section
  if (!seenCodes.has('FEMEC42120') && !seenNames.has('estágio obrigatório')) {
    uniqueResult.push({
      code: 'FEMEC42120',
      name: 'Estágio Obrigatório',
      period: 0,
      workload: 180,
      credits: 12,
      type: 'estagio' as any,
      category: 'estagio' as any,
      minHoursRequired: 2700,
      prerequisites: [],
      status: 'nao_cursada',
      color: '#059669',
      classOptions: [
        {
          id: 'FEMEC42120-T1',
          disciplineCode: 'FEMEC42120',
          theoryClassCode: 'Jornada Externa',
          theorySlots: [],
        },
      ],
    });
  }

  return applyUpdatedSchedules(uniqueResult);
}

export default function App() {
  const [activeCourseId, setActiveCourseId] = useState<string>(() => {
    return localStorage.getItem('gc_active_course_id') || 'femec-mecatronica-ufu';
  });

  const activeCourse: CurriculumCourse =
    MOCK_CURRICULUM_COURSES.find((c) => c.id === activeCourseId) ||
    MOCK_CURRICULUM_COURSES[0];

  const [disciplines, setDisciplines] = useState<Discipline[]>(() => {
    const saved = localStorage.getItem(`gc_disciplines_${activeCourseId}`);
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          return sanitizeDisciplines(parsed);
        }
      } catch (e) {
        console.error('Error loading saved disciplines', e);
      }
    }
    return sanitizeDisciplines(activeCourse.disciplines);
  });

  const [internshipConfig, setInternshipConfig] = useState<InternshipConfig>(() => {
    const saved = localStorage.getItem('gc_internship_config');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        console.error('Error loading internship config', e);
      }
    }
    return {
      dailyHours: 5,
      periodType: 'morning',
      startHour: '07:00',
      endHour: '12:00',
      maxDisciplines: 5,
      weights: {
        continuousFreeHours: 10,
        minCommutes: 5,
        minWindows: 5,
        maxCompletedCourses: 5,
        minGraduationDelay: 5,
      },
    };
  });

  const [complementaryActivities, setComplementaryActivities] = useState<ComplementaryActivity[]>(() => {
    const saved = localStorage.getItem(`gc_comp_activities_${activeCourseId}`);
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {}
    }
    return [
      { id: '1', title: 'Iniciação Científica - Robótica', category: 'Iniciação Científica', hours: 60, date: '2025/2' },
      { id: '2', title: 'Projeto PET Mecatrônica', category: 'Projeto de Extensão / PET', hours: 30, date: '2026/1' },
    ];
  });

  const [activeTab, setActiveTab] = useState<string>('dashboard');
  const [selectedDiscipline, setSelectedDiscipline] = useState<Discipline | null>(null);
  const [activeCombination, setActiveCombination] = useState<ScheduleCombination | null>(null);
  const [isImportExportOpen, setIsImportExportOpen] = useState<boolean>(false);

  // Save complementary activities to localStorage
  useEffect(() => {
    localStorage.setItem(`gc_comp_activities_${activeCourseId}`, JSON.stringify(complementaryActivities));
  }, [complementaryActivities, activeCourseId]);

  // Auto-validate FEMEC42110 (Atividades Complementares 90h) when 90h+ logged
  useEffect(() => {
    const totalCompHours = complementaryActivities.reduce((acc, a) => acc + a.hours, 0);
    if (totalCompHours >= 90) {
      const compDisc = disciplines.find((d) => d.code === 'FEMEC42110');
      if (compDisc && compDisc.status !== 'concluida') {
        setDisciplines((prev) =>
          prev.map((d) => (d.code === 'FEMEC42110' ? { ...d, status: 'concluida' } : d))
        );
      }
    }
  }, [complementaryActivities, disciplines]);

  // Sync active course change
  const handleCourseChange = (courseId: string) => {
    setActiveCourseId(courseId);
    localStorage.setItem('gc_active_course_id', courseId);
    const newCourse = MOCK_CURRICULUM_COURSES.find((c) => c.id === courseId) || MOCK_CURRICULUM_COURSES[0];
    const saved = localStorage.getItem(`gc_disciplines_${courseId}`);
    if (saved) {
      try {
        setDisciplines(JSON.parse(saved));
        return;
      } catch (e) {}
    }
    setDisciplines(newCourse.disciplines);
    setActiveCombination(null);
  };

  // Save disciplines to localStorage
  useEffect(() => {
    localStorage.setItem(`gc_disciplines_${activeCourseId}`, JSON.stringify(disciplines));
  }, [disciplines, activeCourseId]);

  // Save internship config
  useEffect(() => {
    localStorage.setItem('gc_internship_config', JSON.stringify(internshipConfig));
  }, [internshipConfig]);

  // Update discipline status
  const handleUpdateStatus = (code: string, newStatus: DisciplineStatus) => {
    setDisciplines((prev) =>
      prev.map((d) => (d.code === code ? { ...d, status: newStatus } : d))
    );
    if (selectedDiscipline && selectedDiscipline.code === code) {
      setSelectedDiscipline((prev) => (prev ? { ...prev, status: newStatus } : null));
    }
  };

  const handleToggleNoAttendance = (code: string) => {
    setDisciplines((prev) =>
      prev.map((d) => (d.code === code ? { ...d, noAttendance: !d.noAttendance } : d))
    );
    if (selectedDiscipline && selectedDiscipline.code === code) {
      setSelectedDiscipline((prev) => (prev ? { ...prev, noAttendance: !prev.noAttendance } : null));
    }
  };

  // Add or update custom discipline
  const handleAddCustomDiscipline = (newDisc: Discipline) => {
    const [processedDisc] = applyUpdatedSchedules([newDisc]);
    setDisciplines((prev) => {
      const exists = prev.some(
        (d) =>
          d.code === processedDisc.code ||
          (d.name && d.name.toLowerCase().trim() === processedDisc.name.toLowerCase().trim())
      );
      if (exists) {
        return prev.map((d) => {
          if (
            d.code === processedDisc.code ||
            (d.name && d.name.toLowerCase().trim() === processedDisc.name.toLowerCase().trim())
          ) {
            return {
              ...d,
              ...processedDisc,
              status: newDisc.status || d.status,
              classOptions:
                processedDisc.classOptions && processedDisc.classOptions.length > 0
                  ? processedDisc.classOptions
                  : d.classOptions,
            };
          }
          return d;
        });
      }
      return [...prev, processedDisc];
    });
  };

  // Delete custom discipline
  const handleDeleteDiscipline = (code: string) => {
    setDisciplines((prev) => prev.filter((d) => d.code !== code));
  };

  // Reset to default dataset
  const handleResetData = () => {
    if (window.confirm('Tem certeza que deseja restaurar as disciplinas para o estado inicial?')) {
      setDisciplines(sanitizeDisciplines(activeCourse.disciplines));
      setActiveCombination(null);
      localStorage.removeItem(`gc_disciplines_${activeCourseId}`);
    }
  };

  // Apply a generated schedule combination to calendar
  const handleApplyCombinationToCalendar = (combination: ScheduleCombination) => {
    setActiveCombination(combination);
    const selectedMap = new Map(combination.selectedClasses.map((c) => [c.disciplineCode, c.classOptionId]));
    setDisciplines((prev) =>
      prev.map((d) => {
        if (selectedMap.has(d.code)) {
          return {
            ...d,
            status: 'em_andamento' as const,
            selectedClassOptionId: selectedMap.get(d.code),
          };
        }
        return d;
      })
    );
    setActiveTab('calendar');
  };

  const handleSelectClassOption = (code: string, optionId: string) => {
    setDisciplines((prev) =>
      prev.map((d) => (d.code === code ? { ...d, selectedClassOptionId: optionId } : d))
    );
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans antialiased selection:bg-blue-600 selection:text-white flex flex-col">
      {/* Header Bar */}
      <Header
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        selectedCourse={activeCourse}
        courses={MOCK_CURRICULUM_COURSES}
        onSelectCourse={handleCourseChange}
        onOpenImportExport={() => setIsImportExportOpen(true)}
        onResetData={handleResetData}
      />

      {/* Main Body Content */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {activeTab === 'dashboard' && (
          <DashboardStats
            course={activeCourse}
            disciplines={disciplines}
            internshipConfig={internshipConfig}
            complementaryActivities={complementaryActivities}
            onNavigateTab={setActiveTab}
          />
        )}

        {activeTab === 'flowchart' && (
          <CurriculumFlowchart
            course={activeCourse}
            disciplines={disciplines}
            complementaryActivities={complementaryActivities}
            setComplementaryActivities={setComplementaryActivities}
            onSelectDiscipline={setSelectedDiscipline}
            onUpdateStatus={handleUpdateStatus}
            onAddCustomDiscipline={handleAddCustomDiscipline}
            onDeleteDiscipline={handleDeleteDiscipline}
          />
        )}

        {activeTab === 'calendar' && (
          <VisualCalendar
            disciplines={disciplines}
            activeCombination={activeCombination}
            internshipConfig={internshipConfig}
            onClearCalendar={() => {
              setActiveCombination(null);
              // Clear all em_andamento
              setDisciplines((prev) =>
                prev.map((d) => (d.status === 'em_andamento' ? { ...d, status: 'nao_cursada' } : d))
              );
            }}
            onExportPDF={() => window.print()}
            onUpdateStatus={handleUpdateStatus}
            onToggleNoAttendance={handleToggleNoAttendance}
            onSelectClassOption={handleSelectClassOption}
            onBatchUpdateDisciplines={(updater) => setDisciplines(updater)}
          />
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-200 bg-white py-4 text-center text-xs text-slate-500 font-medium">
        <p>Mecatrônica Fluxograma © 2026 • Sistema de Gestão e Planejamento Acadêmico</p>
      </footer>

      {/* Detail Modals */}
      {selectedDiscipline && (
        <DisciplineModal
          discipline={selectedDiscipline}
          allDisciplines={disciplines}
          onClose={() => setSelectedDiscipline(null)}
          onUpdateStatus={handleUpdateStatus}
          onToggleNoAttendance={handleToggleNoAttendance}
          onSelectDiscipline={(d) => setSelectedDiscipline(d)}
        />
      )}

      {isImportExportOpen && (
        <ImportExportModal
          course={activeCourse}
          disciplines={disciplines}
          onClose={() => setIsImportExportOpen(false)}
          onImportDisciplines={(imported) => {
            setDisciplines(imported);
            setActiveCombination(null);
          }}
        />
      )}
    </div>
  );
}
