export type DisciplineStatus = 'concluida' | 'em_andamento' | 'nao_cursada' | 'bloqueada';

export type DisciplineType = 'obrigatoria' | 'optativa' | 'estagio' | 'complementar';

export type DisciplineCategory = 'obrigatoria' | 'optativa_geral' | 'optativa_humanas' | 'estagio' | 'complementar';

export type DayOfWeek = 1 | 2 | 3 | 4 | 5 | 6; // 1=Seg, 2=Ter, 3=Qua, 4=Qui, 5=Sex, 6=Sáb

export type ClassType = 'teorica' | 'pratica';

export interface ScheduleSlot {
  day: DayOfWeek;
  start: string; // e.g., "07:10"
  end: string;   // e.g., "08:00"
  type: ClassType;
  classCode: string; // e.g. "T1", "VA"
  room?: string;
}

export interface DisciplineClassOption {
  id: string;
  disciplineCode: string;
  theoryClassCode: string; // e.g., "FEMEC42060-T1"
  theorySlots: ScheduleSlot[];
  practicalClassCode?: string; // e.g., "VA"
  practicalSlots?: ScheduleSlot[];
  professor?: string;
  vacancies?: number;
}

export interface Discipline {
  code: string;
  name: string;
  period: number; // Período recomendado (1..10), ou 0 para optativas e requisitos
  workload: number; // Carga horária (horas)
  credits: number;
  type: DisciplineType;
  category?: DisciplineCategory;
  minHoursRequired?: number; // p.ex., 2700 para Estágio Obrigatório, 1500 para Humanidades
  prerequisites: string[]; // Códigos das disciplinas pré-requisito
  corequisites?: string[]; // Códigos das disciplinas co-requisito
  status: DisciplineStatus;
  room?: string;
  professor?: string;
  classOptions: DisciplineClassOption[];
  selectedClassOptionId?: string; // Id da turma selecionada pelo aluno
  color?: string;
  noAttendance?: boolean; // Professor não faz chamada (presença livre / ignora conflito com estágio)
}

export interface InternshipConfig {
  dailyHours: number; // e.g. 4, 5, 6
  periodType: 'morning' | 'afternoon' | 'night' | 'flexible' | 'custom' | 'none';
  isIntercalated?: boolean; // Permite intercalar as horas de estágio entre janelas de aulas
  minIntercalatedBlockHours?: number; // Mínimo de horas por bloco intercalado (padrão = 3h)
  targetWeeklyHours?: number; // Carga semanal de estágio (ex: 30h para 6h/dia)
  startHour: string; // e.g. "07:00"
  endHour: string;   // e.g. "12:00"
  maxDisciplines: number;
  weights: {
    continuousFreeHours: number;
    minCommutes: number;
    minWindows: number;
    maxCompletedCourses: number;
    minGraduationDelay: number;
  };
}

export interface SelectedClassChoice {
  disciplineCode: string;
  disciplineName: string;
  classOptionId: string;
  theoryCode: string;
  practicalCode?: string;
  slots: ScheduleSlot[];
  color?: string;
  noAttendance?: boolean;
}

export interface ScheduleCombination {
  id: string;
  rank: number;
  score: number; // 0..100
  selectedClasses: SelectedClassChoice[];
  hasConflict: boolean;
  conflicts: string[];
  continuousFreeHours: number;
  windowHours: number; // Horas vagas / janelas
  commuteDays: number; // Quantidade de dias com aula na faculdade
  totalCredits: number;
  totalWorkload: number;
  totalDisciplines: number;
  isInternshipCompatible: boolean;
  rankingReason: string;
  podiumTitle?: string;
  prosLogisticos?: string[];
  contrasLogisticos?: string[];
  freeBlocksDescription?: string;
  commuteAssessment?: string;
}

export interface Scenario {
  id: string;
  title: string;
  description: string;
  config: InternshipConfig;
  bestCombination?: ScheduleCombination | null;
  graduationForecastSemester: string; // e.g. "2027/2"
  remainingSemesters: number;
  impactNote: string;
}

export interface ChatMessage {
  id: string;
  sender: 'user' | 'assistant';
  text: string;
  timestamp: Date;
  quickActions?: { label: string; prompt: string }[];
}

export interface CurriculumCourse {
  id: string;
  name: string;
  university: string;
  code: string;
  totalPeriods: number;
  totalCredits: number;
  totalWorkload: number;
  mandatoryWorkload?: number; // 3690h
  internshipWorkload?: number; // 180h
  humanitiesWorkload?: number; // 30h
  electiveWorkload?: number; // 180h
  complementaryWorkload?: number; // 90h
  disciplines: Discipline[];
}

export interface GraduationPathNode {
  periodIndex: number; // 1, 2, 3...
  periodLabel: string; // e.g. "Próximo Período (2026/2)"
  disciplines: Discipline[];
  credits: number;
  isCriticalPath: boolean;
  recommendedInternshipHours: number;
}

export interface ComplementaryActivity {
  id: string;
  title: string;
  category: string;
  hours: number;
  date?: string;
}

