import React from 'react';
import {
  CheckCircle2,
  Clock,
  BookOpen,
  Award,
  Calendar,
  Briefcase,
  AlertTriangle,
  ArrowUpRight,
  Sparkles,
  Zap,
  TrendingUp,
} from 'lucide-react';
import { Discipline, InternshipConfig, CurriculumCourse, ComplementaryActivity } from '../types';

interface DashboardStatsProps {
  course: CurriculumCourse;
  disciplines: Discipline[];
  internshipConfig: InternshipConfig;
  complementaryActivities?: ComplementaryActivity[];
  onNavigateTab: (tab: string) => void;
}

export const DashboardStats: React.FC<DashboardStatsProps> = ({
  course,
  disciplines,
  internshipConfig,
  complementaryActivities = [],
  onNavigateTab,
}) => {
  const totalDisciplines = disciplines.length;
  const completedDisciplines = disciplines.filter((d) => d.status === 'concluida');
  const inProgressDisciplines = disciplines.filter((d) => d.status === 'em_andamento');
  const pendingDisciplines = disciplines.filter((d) => d.status === 'nao_cursada' || d.status === 'bloqueada');

  const totalWorkload = course.totalWorkload || 4170;

  // Logged complementary activity hours
  const loggedCompHours = complementaryActivities.reduce((acc, a) => acc + a.hours, 0);
  const isCompDiscDone = disciplines.find((d) => d.code === 'FEMEC42110')?.status === 'concluida';
  const completedComplementarHours = Math.min(90, Math.max(loggedCompHours, isCompDiscDone ? 90 : 0));

  // Total completed workload across all sources
  const completedWorkloadFromDisciplines = completedDisciplines.reduce((acc, d) => acc + d.workload, 0);
  const completedWorkload = completedWorkloadFromDisciplines + (isCompDiscDone ? 0 : completedComplementarHours);

  const inProgressWorkload = inProgressDisciplines.reduce((acc, d) => acc + d.workload, 0);
  const remainingWorkload = Math.max(0, totalWorkload - completedWorkload);

  const totalCredits = course.totalCredits || 260;
  const completedCredits = completedDisciplines.reduce((acc, d) => acc + d.credits, 0) + (isCompDiscDone ? 0 : Math.round(completedComplementarHours / 15));
  const inProgressCredits = inProgressDisciplines.reduce((acc, d) => acc + d.credits, 0);
  const remainingCredits = Math.max(0, totalCredits - completedCredits);

  const completionPercentage = Math.min(100, Math.round((completedWorkload / totalWorkload) * 100)) || 0;

  // Specific requirement calculations
  const isEstagioUnlocked = completedWorkload >= 2700;
  const estagioDisc = disciplines.find((d) => d.code === 'FEMEC42120');
  const isEstagioDone = estagioDisc?.status === 'concluida';

  const isHumanasUnlocked = completedWorkload >= 1500;
  const completedHumanasHours = disciplines
    .filter((d) => d.category === 'optativa_humanas' && d.status === 'concluida')
    .reduce((acc, d) => acc + d.workload, 0);

  const completedGeraisHours = disciplines
    .filter((d) => d.category === 'optativa_geral' && d.status === 'concluida')
    .reduce((acc, d) => acc + d.workload, 0);

  // Forecast remaining semesters
  const pendingCreditsToTake = remainingCredits - inProgressCredits;
  const avgCreditsPerSemester = 20; // standard academic load
  const remainingSemesters = Math.max(1, Math.ceil(pendingCreditsToTake / avgCreditsPerSemester));

  const currentYear = 2026;
  const currentSemester = 1;
  const targetSemesterNum = currentSemester + remainingSemesters;
  const targetYear = currentYear + Math.floor((targetSemesterNum - 1) / 2);
  const targetSemLabel = `${targetYear}.${((targetSemesterNum - 1) % 2) + 1}`;

  return (
    <div className="space-y-6">
      {/* Welcome Banner */}
      <div className="bg-gradient-to-r from-blue-700 via-indigo-700 to-blue-800 border border-blue-600 rounded-2xl p-6 shadow-md text-white relative overflow-hidden">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 relative z-10">
          <div>
            <div className="flex items-center gap-2 text-blue-200 text-xs font-semibold tracking-wider uppercase mb-1">
              <Sparkles className="w-4 h-4 text-amber-300" />
              <span>Painel do Estudante • {course.name}</span>
            </div>
            <h2 className="text-2xl font-bold text-white">
              Sua Grade Acadêmica Otimizada
            </h2>
            <p className="text-sm text-blue-100 mt-1 max-w-2xl">
              Você já concluiu <strong className="text-emerald-300">{completionPercentage}%</strong> do curso ({completedCredits} de {totalCredits} créditos). Previsão estimada de formatura: <span className="text-amber-200 font-semibold">{targetSemLabel}</span>.
            </p>
          </div>
        </div>

        {/* Global Progress Bar */}
        <div className="mt-6 pt-4 border-t border-blue-500/40">
          <div className="flex items-center justify-between text-xs text-blue-100 mb-2">
            <span className="font-medium">Progresso Curricular Global</span>
            <span className="font-mono text-emerald-300 font-bold">{completedCredits} / {totalCredits} Créditos ({completionPercentage}%)</span>
          </div>
          <div className="w-full bg-blue-950/40 h-3 rounded-full overflow-hidden p-0.5 border border-blue-400/30 flex">
            <div
              className="bg-emerald-400 h-full rounded-full transition-all duration-700"
              style={{ width: `${completionPercentage}%` }}
              title={`Concluído: ${completedCredits} cr`}
            />
            <div
              className="bg-amber-300 h-full rounded-full transition-all duration-700"
              style={{ width: `${Math.round((inProgressCredits / totalCredits) * 100)}%` }}
              title={`Em andamento: ${inProgressCredits} cr`}
            />
          </div>
          <div className="flex items-center gap-6 text-xs text-blue-100 mt-2">
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-400" />
              Concluídos ({completedDisciplines.length} matérias)
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-amber-300" />
              Em Andamento ({inProgressDisciplines.length} matérias)
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-blue-300/40" />
              Pendentes ({pendingDisciplines.length} matérias)
            </span>
          </div>
        </div>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {/* Card 1: Total Disciplinas */}
        <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs hover:border-slate-300 transition">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
              Total do Curso
            </span>
            <div className="p-2 rounded-xl bg-blue-50 text-blue-600 border border-blue-100">
              <BookOpen className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-3">
            <div className="text-2xl font-extrabold text-slate-900">
              {totalDisciplines} <span className="text-sm font-normal text-slate-500">disciplinas</span>
            </div>
            <div className="flex items-center gap-2 mt-2 text-xs">
              <span className="text-emerald-600 font-bold">{completedDisciplines.length} concluídas</span>
              <span className="text-slate-300">•</span>
              <span className="text-amber-600 font-bold">{pendingDisciplines.length} pendentes</span>
            </div>
          </div>
        </div>

        {/* Card 2: Créditos Concluídos */}
        <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs hover:border-slate-300 transition">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
              Créditos Acadêmicos
            </span>
            <div className="p-2 rounded-xl bg-emerald-50 text-emerald-600 border border-emerald-100">
              <Award className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-3">
            <div className="text-2xl font-extrabold text-slate-900">
              {completedCredits} <span className="text-sm font-normal text-slate-500">/ {totalCredits} cr</span>
            </div>
            <div className="flex items-center gap-1.5 mt-2 text-xs text-slate-600">
              <TrendingUp className="w-3.5 h-3.5 text-emerald-600" />
              <span>Faltam {remainingCredits} créditos para se formar</span>
            </div>
          </div>
        </div>

        {/* Card 3: Previsão de Formatura */}
        <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs hover:border-slate-300 transition">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
              Previsão Formatura
            </span>
            <div className="p-2 rounded-xl bg-indigo-50 text-indigo-600 border border-indigo-100">
              <Calendar className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-3">
            <div className="text-2xl font-extrabold text-indigo-600">
              {targetSemLabel}
            </div>
            <div className="flex items-center gap-1.5 mt-2 text-xs text-slate-600">
              <Clock className="w-3.5 h-3.5 text-indigo-600" />
              <span>Aproximadamente {remainingSemesters} períodos restantes</span>
            </div>
          </div>
        </div>
      </div>

      {/* 5 Curriculum Pillars Breakdown */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs space-y-4">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <div>
            <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <Award className="w-5 h-5 text-blue-600" />
              <span>Matriz Curricular UFU (4.170 Horas) • Categorias Obrigatórias</span>
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Cumprimento das exigências para expedição do diploma de Engenharia Mecatrônica.
            </p>
          </div>
          <span className="font-mono text-xs font-bold text-emerald-700 bg-emerald-50 px-3 py-1 rounded-lg border border-emerald-200">
            {completedWorkload} / 4.170 Horas Totais
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-5 gap-3">
          {/* Pillar 1: Obrigatórias */}
          <div className="bg-slate-50 border border-slate-200 rounded-xl p-3.5 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-700">1. Obrigatórias</span>
              <span className="text-[10px] font-mono text-emerald-700 font-bold">3.690h</span>
            </div>
            <div className="text-lg font-extrabold text-slate-900">
              {disciplines.filter(d => d.period >= 1 && d.period <= 10 && d.status === 'concluida').reduce((acc, d) => acc + d.workload, 0)}h
            </div>
            <div className="w-full bg-slate-200 h-1.5 rounded-full overflow-hidden">
              <div
                className="bg-emerald-500 h-full rounded-full"
                style={{
                  width: `${Math.min(100, Math.round((disciplines.filter(d => d.period >= 1 && d.period <= 10 && d.status === 'concluida').reduce((acc, d) => acc + d.workload, 0) / 3690) * 100))}%`
                }}
              />
            </div>
            <div className="text-[10px] text-slate-500">64 matérias no fluxograma</div>
          </div>

          {/* Pillar 2: Estágio Obrigatório */}
          <div className="bg-slate-50 border border-slate-200 rounded-xl p-3.5 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-700">2. Estágio Obrig.</span>
              <span className="text-[10px] font-mono text-emerald-700 font-bold">180h</span>
            </div>
            <div className="text-lg font-extrabold text-slate-900">
              {isEstagioDone ? '180h' : '0h'}
            </div>
            <div className="w-full bg-slate-200 h-1.5 rounded-full overflow-hidden">
              <div
                className="bg-emerald-500 h-full rounded-full"
                style={{ width: isEstagioDone ? '100%' : '0%' }}
              />
            </div>
            <div className={`text-[10px] font-bold ${isEstagioUnlocked ? 'text-emerald-600' : 'text-rose-600'}`}>
              {isEstagioUnlocked ? '✓ Pré: 2.700h Atingido' : `Requisito 2.700h (${completedWorkload}h)`}
            </div>
          </div>

          {/* Pillar 3: Optativas Humanidades */}
          <div className="bg-slate-50 border border-slate-200 rounded-xl p-3.5 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-700">3. Humanidades</span>
              <span className="text-[10px] font-mono text-emerald-700 font-bold">30h</span>
            </div>
            <div className="text-lg font-extrabold text-slate-900">
              {completedHumanasHours}h
            </div>
            <div className="w-full bg-slate-200 h-1.5 rounded-full overflow-hidden">
              <div
                className="bg-emerald-500 h-full rounded-full"
                style={{ width: `${Math.min(100, Math.round((completedHumanasHours / 30) * 100))}%` }}
              />
            </div>
            <div className={`text-[10px] font-bold ${isHumanasUnlocked ? 'text-emerald-600' : 'text-slate-500'}`}>
              {isHumanasUnlocked ? '✓ Pré: 1.500h Atingido' : `Pré: 1.500h (${completedWorkload}h)`}
            </div>
          </div>

          {/* Pillar 4: Optativas Gerais */}
          <div className="bg-slate-50 border border-slate-200 rounded-xl p-3.5 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-700">4. Opt. Gerais</span>
              <span className="text-[10px] font-mono text-emerald-700 font-bold">180h</span>
            </div>
            <div className="text-lg font-extrabold text-slate-900">
              {completedGeraisHours}h
            </div>
            <div className="w-full bg-slate-200 h-1.5 rounded-full overflow-hidden">
              <div
                className="bg-emerald-500 h-full rounded-full"
                style={{ width: `${Math.min(100, Math.round((completedGeraisHours / 180) * 100))}%` }}
              />
            </div>
            <div className="text-[10px] text-slate-500">Mínimo 6 créditos eletivos</div>
          </div>

          {/* Pillar 5: Atividades Complementares */}
          <div className="bg-slate-50 border border-slate-200 rounded-xl p-3.5 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-700">5. Ativ. Compl.</span>
              <span className="text-[10px] font-mono text-emerald-700 font-bold">90h</span>
            </div>
            <div className="text-lg font-extrabold text-slate-900">
              {completedComplementarHours}h
            </div>
            <div className="w-full bg-slate-200 h-1.5 rounded-full overflow-hidden">
              <div
                className="bg-emerald-500 h-full rounded-full"
                style={{ width: `${Math.min(100, Math.round((completedComplementarHours / 90) * 100))}%` }}
              />
            </div>
            <div className="text-[10px] text-slate-500">Eventos, IC, monitoria</div>
          </div>
        </div>
      </div>

      {/* Progression breakdown by Period */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <BookOpen className="w-4 h-4 text-blue-600" />
              <span>Progresso por Período do Curso</span>
            </h3>
            <p className="text-xs text-slate-500">
              Visão de conclusão das disciplinas por semestre recomendado.
            </p>
          </div>
          <button
            onClick={() => onNavigateTab('flowchart')}
            className="text-xs text-blue-600 hover:text-blue-700 font-semibold flex items-center gap-1"
          >
            <span>Ver Fluxograma Interativo</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-5 md:grid-cols-10 gap-2">
          {Array.from({ length: course.totalPeriods }, (_, i) => i + 1).map((periodNum) => {
            const periodDisciplines = disciplines.filter((d) => d.period === periodNum);
            const pCompleted = periodDisciplines.filter((d) => d.status === 'concluida').length;
            const pTotal = periodDisciplines.length;
            const pRatio = pTotal > 0 ? Math.round((pCompleted / pTotal) * 100) : 0;

            let badgeColor = 'bg-slate-50 text-slate-600 border-slate-200';
            if (pRatio === 100 && pTotal > 0) badgeColor = 'bg-emerald-50 text-emerald-800 border-emerald-300';
            else if (pRatio > 0) badgeColor = 'bg-blue-50 text-blue-800 border-blue-300';

            return (
              <div
                key={periodNum}
                onClick={() => onNavigateTab('flowchart')}
                className={`border rounded-xl p-3 text-center cursor-pointer hover:border-blue-500 transition shadow-xs ${badgeColor}`}
              >
                <div className="text-xs font-bold uppercase tracking-wider mb-1">
                  {periodNum}º Per.
                </div>
                <div className="text-lg font-extrabold">
                  {pCompleted}/{pTotal}
                </div>
                <div className="w-full bg-slate-200 h-1.5 rounded-full overflow-hidden mt-1.5">
                  <div
                    className="bg-emerald-500 h-full rounded-full"
                    style={{ width: `${pRatio}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
