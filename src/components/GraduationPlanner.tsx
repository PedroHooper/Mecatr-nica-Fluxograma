import React, { useState } from 'react';
import {
  Compass,
  GitCommit,
  Calendar,
  Clock,
  CheckCircle2,
  AlertCircle,
  TrendingUp,
  ArrowRight,
  ShieldAlert,
  Sparkles,
  Zap,
  Sliders,
  Award,
  Layers,
  BookOpen,
  Info,
} from 'lucide-react';
import { Discipline, CurriculumCourse, InternshipConfig } from '../types';

interface GraduationPlannerProps {
  course: CurriculumCourse;
  disciplines: Discipline[];
  internshipConfig: InternshipConfig;
}

export const GraduationPlanner: React.FC<GraduationPlannerProps> = ({
  course,
  disciplines,
  internshipConfig,
}) => {
  // Suggest default semester credit cap based on internship daily hours
  const defaultCreditCap = React.useMemo(() => {
    if (internshipConfig.dailyHours >= 6) return 16;
    if (internshipConfig.dailyHours >= 4) return 18;
    return 22;
  }, [internshipConfig.dailyHours]);

  const [maxCreditsPerSemester, setMaxCreditsPerSemester] = useState<number>(defaultCreditCap);
  const [priorityStrategy, setPriorityStrategy] = useState<'critical_path' | 'lowest_period'>('critical_path');

  // Completed and pending metrics
  const completedDisciplines = disciplines.filter((d) => d.status === 'concluida');
  const enrolledDisciplines = disciplines.filter((d) => d.status === 'cursando');
  const pendingDisciplines = disciplines.filter((d) => d.status === 'pendente');

  const totalCredits = course.totalCredits || 240;
  const completedCredits = completedDisciplines.reduce((acc, d) => acc + d.credits, 0);
  const enrolledCredits = enrolledDisciplines.reduce((acc, d) => acc + d.credits, 0);
  const remainingCredits = Math.max(0, totalCredits - (completedCredits + enrolledCredits));

  const totalWorkload = course.totalWorkload || 3800;
  const completedWorkload = completedDisciplines.reduce((acc, d) => acc + d.workload, 0);
  const progressPercent = Math.min(100, Math.round((completedCredits / totalCredits) * 100));

  // --- Topological Simulation Engine ---
  // 1. Map of unlocks (how many pending disciplines require d.code as a prerequisite)
  const dependentsCountMap = React.useMemo(() => {
    const map = new Map<string, number>();
    disciplines.forEach((d) => map.set(d.code, 0));

    disciplines.forEach((d) => {
      d.prerequisites.forEach((prCode) => {
        map.set(prCode, (map.get(prCode) || 0) + 1);
      });
    });
    return map;
  }, [disciplines]);

  // 2. Recursive depth of prerequisite chain (Critical Path depth)
  const getPrereqDepth = (code: string, visited = new Set<string>()): number => {
    if (visited.has(code)) return 0;
    visited.add(code);

    // Find all disciplines that depend on 'code'
    const dependentDisciplines = disciplines.filter((d) => d.prerequisites.includes(code));
    if (dependentDisciplines.length === 0) return 1;

    let maxDepDepth = 0;
    for (const dep of dependentDisciplines) {
      maxDepDepth = Math.max(maxDepDepth, getPrereqDepth(dep.code, new Set(visited)));
    }
    return 1 + maxDepDepth;
  };

  // Critical path disciplines ranking
  const criticalPathDisciplines = React.useMemo(() => {
    return pendingDisciplines
      .map((disc) => ({
        discipline: disc,
        depth: getPrereqDepth(disc.code),
        dependentsCount: dependentsCountMap.get(disc.code) || 0,
      }))
      .sort((a, b) => {
        if (b.depth !== a.depth) return b.depth - a.depth;
        return b.dependentsCount - a.dependentsCount;
      })
      .slice(0, 6);
  }, [pendingDisciplines, dependentsCountMap]);

  // 3. Simulate future semesters with prerequisite satisfaction
  const futureSemestersForecast = React.useMemo(() => {
    const unlockedCodes = new Set<string>([
      ...completedDisciplines.map((d) => d.code),
      ...enrolledDisciplines.map((d) => d.code), // Currently enrolled assume completed at end of current term
    ]);

    // Work on a copy of pending disciplines (exclude concluded & enrolled)
    let pendingQueue = disciplines.filter(
      (d) => d.status !== 'concluida' && d.status !== 'cursando'
    );

    const semesters = [];
    let semesterIndex = 1;

    const currentYear = 2026;
    const currentTerm = 2; // Starting forecast from 2026/2

    while (pendingQueue.length > 0 && semesterIndex <= 12) {
      // Determine which pending disciplines have ALL prerequisites fulfilled by unlockedCodes
      const availableToTake = pendingQueue.filter((d) =>
        d.prerequisites.every((prCode) => unlockedCodes.has(prCode))
      );

      // Sort available disciplines by selected priority strategy
      availableToTake.sort((a, b) => {
        if (priorityStrategy === 'critical_path') {
          const depthA = getPrereqDepth(a.code);
          const depthB = getPrereqDepth(b.code);
          if (depthB !== depthA) return depthB - depthA;
        }
        // Fallback to recommended period order
        if (a.period !== b.period) return a.period - b.period;
        // Mandatory before optativas
        if (a.type === 'obrigatoria' && b.type !== 'obrigatoria') return -1;
        if (a.type !== 'obrigatoria' && b.type === 'obrigatoria') return 1;
        return 0;
      });

      let semCredits = 0;
      let semWorkload = 0;
      const semDisciplines: Discipline[] = [];

      if (availableToTake.length > 0) {
        for (const disc of availableToTake) {
          // Check if adding this discipline fits within credit cap
          if (semCredits + disc.credits <= maxCreditsPerSemester || semDisciplines.length === 0) {
            semDisciplines.push(disc);
            semCredits += disc.credits;
            semWorkload += disc.workload;
          }
        }
      } else if (pendingQueue.length > 0) {
        // Fallback: If no available discipline has all prerequisites met (e.g. broken prerequisite tree)
        // Force take the discipline with lowest period or highest critical path depth to prevent infinite loop
        const fallbackDisc = pendingQueue.slice().sort((a, b) => a.period - b.period)[0];
        semDisciplines.push(fallbackDisc);
        semCredits += fallbackDisc.credits;
        semWorkload += fallbackDisc.workload;
      }

      // Remove selected disciplines from pendingQueue and add to unlockedCodes for next term
      semDisciplines.forEach((d) => {
        unlockedCodes.add(d.code);
        pendingQueue = pendingQueue.filter((p) => p.code !== d.code);
      });

      const forecastYear = currentYear + Math.floor((currentTerm + semesterIndex - 2) / 2);
      const forecastSemesterNum = ((currentTerm + semesterIndex - 2) % 2) + 1;

      semesters.push({
        semesterNumber: semesterIndex,
        termLabel: `${forecastYear}/${forecastSemesterNum}`,
        relativeLabel: `Semestre +${semesterIndex}`,
        disciplines: semDisciplines,
        totalCredits: semCredits,
        totalWorkload: semWorkload,
      });

      semesterIndex++;
    }

    return semesters;
  }, [disciplines, completedDisciplines, enrolledDisciplines, maxCreditsPerSemester, priorityStrategy]);

  const estimatedTotalSemesters = futureSemestersForecast.length;
  const estimatedGraduationTerm = futureSemestersForecast.length > 0
    ? futureSemestersForecast[futureSemestersForecast.length - 1].termLabel
    : '2026/2';

  // Base estimate without internship (assuming 22 credits/semester max)
  const estimatedSemestersWithoutInternship = Math.max(1, Math.ceil(remainingCredits / 22));
  const delaySemesters = Math.max(0, estimatedTotalSemesters - estimatedSemestersWithoutInternship);

  return (
    <div className="space-y-5">
      {/* Top Overview Banner */}
      <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-xs relative overflow-hidden">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5 relative z-10">
          <div>
            <div className="flex items-center gap-1.5 text-blue-600 text-xs font-bold uppercase tracking-wider mb-1">
              <Compass className="w-4 h-4 text-blue-600" />
              <span>Planejamento Estratégico de Formatura • UFU</span>
            </div>
            <h2 className="text-xl font-bold text-slate-900">
              {course.name} ({course.code})
            </h2>
            <p className="text-xs text-slate-600 mt-1 max-w-2xl leading-relaxed">
              Algoritmo de simulação topológica que analisa a árvore de pré-requisitos, restrições de estágio e carga horária para calcular o menor tempo restante até a colar grau.
            </p>
          </div>

          <div className="flex items-center flex-wrap gap-3">
            {/* Forecast Box */}
            <div className="bg-slate-50 border border-slate-200 rounded-xl p-3 flex items-center gap-3">
              <div className="p-2.5 rounded-lg bg-emerald-100 text-emerald-700">
                <TrendingUp className="w-5 h-5" />
              </div>
              <div>
                <div className="text-[11px] text-slate-500 font-medium">Previsão de Formatura</div>
                <div className="text-lg font-extrabold text-emerald-600 font-mono">
                  {estimatedGraduationTerm}
                </div>
                <div className="text-[10px] text-slate-500 font-medium">
                  ({estimatedTotalSemesters} semestres futuros)
                </div>
              </div>
            </div>

            {/* Delay Indicator Box */}
            <div className="bg-slate-50 border border-slate-200 rounded-xl p-3 flex items-center gap-3">
              <div className="p-2.5 rounded-lg bg-amber-100 text-amber-700">
                <Clock className="w-5 h-5" />
              </div>
              <div>
                <div className="text-[11px] text-slate-500 font-medium">Impacto do Estágio</div>
                <div className="text-lg font-extrabold text-amber-600 font-mono">
                  +{delaySemesters} semestre(s)
                </div>
                <div className="text-[10px] text-slate-500 font-medium">
                  {internshipConfig.dailyHours}h/dia ({internshipConfig.startHour}-{internshipConfig.endHour})
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Global Progress Bar */}
        <div className="mt-5 pt-4 border-t border-slate-100 space-y-2">
          <div className="flex items-center justify-between text-xs font-semibold">
            <span className="text-slate-700 flex items-center gap-2">
              <Award className="w-4 h-4 text-blue-600" />
              Progresso Geral do Curso ({progressPercent}% concluído)
            </span>
            <span className="font-mono text-slate-600">
              {completedCredits} / {totalCredits} Créditos • {completedWorkload}h / {totalWorkload}h
            </span>
          </div>

          <div className="w-full bg-slate-100 rounded-full h-3 overflow-hidden flex">
            {/* Concluded */}
            <div
              className="bg-emerald-500 h-full transition-all duration-500"
              style={{ width: `${(completedCredits / totalCredits) * 100}%` }}
              title={`Concluído: ${completedCredits} cr`}
            />
            {/* Enrolled */}
            <div
              className="bg-blue-500 h-full transition-all duration-500"
              style={{ width: `${(enrolledCredits / totalCredits) * 100}%` }}
              title={`Cursando: ${enrolledCredits} cr`}
            />
          </div>

          <div className="flex items-center justify-between text-[11px] text-slate-500 pt-1">
            <div className="flex items-center gap-4">
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
                Concluído: <strong>{completedDisciplines.length}</strong> ({completedCredits} cr)
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-blue-500" />
                Cursando: <strong>{enrolledDisciplines.length}</strong> ({enrolledCredits} cr)
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-slate-300" />
                Pendente: <strong>{pendingDisciplines.length}</strong> ({remainingCredits} cr)
              </span>
            </div>
            <span className="text-slate-400 font-mono">
              Faltam {pendingDisciplines.length} matérias para diplomar
            </span>
          </div>
        </div>
      </div>

      {/* Interactive Controls & Settings for Simulation */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-xs space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100">
          <div className="flex items-center gap-2">
            <Sliders className="w-4 h-4 text-blue-600" />
            <h3 className="text-sm font-bold text-slate-900">
              Parâmetros de Simulação de Formatura
            </h3>
          </div>
          <span className="text-xs text-slate-500">
            Ajuste a carga horária desejada por semestre
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-1">
          {/* Max Credits Selector */}
          <div className="space-y-2">
            <label className="text-xs font-semibold text-slate-700 flex items-center justify-between">
              <span>Carga Máxima por Semestre:</span>
              <span className="font-mono text-blue-700 bg-blue-50 border border-blue-200 px-2 py-0.5 rounded text-xs font-bold">
                {maxCreditsPerSemester} Créditos (~{maxCreditsPerSemester * 15}h/semestre)
              </span>
            </label>
            <div className="flex items-center gap-1.5">
              {[14, 16, 18, 20, 22, 24].map((cr) => (
                <button
                  key={cr}
                  type="button"
                  onClick={() => setMaxCreditsPerSemester(cr)}
                  className={`flex-1 py-1.5 px-2 rounded-lg text-xs font-bold border transition ${
                    maxCreditsPerSemester === cr
                      ? 'bg-blue-600 text-white border-blue-600 shadow-xs'
                      : 'bg-slate-50 text-slate-700 border border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  {cr} cr
                </button>
              ))}
            </div>
            <p className="text-[11px] text-slate-500">
              💡 <strong>Recomendação:</strong> Alunos com estágio de {internshipConfig.dailyHours}h/dia devem manter entre <strong>16 cr e 18 cr</strong> para evitar retenção por reprovação.
            </p>
          </div>

          {/* Priority Strategy */}
          <div className="space-y-2">
            <label className="text-xs font-semibold text-slate-700 block">
              Estratégia de Priorização de Disciplinas:
            </label>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setPriorityStrategy('critical_path')}
                className={`p-2 rounded-lg text-left border text-xs transition ${
                  priorityStrategy === 'critical_path'
                    ? 'bg-blue-50 border-blue-300 text-blue-900 font-semibold'
                    : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100'
                }`}
              >
                <div className="font-bold flex items-center gap-1.5">
                  <GitCommit className="w-3.5 h-3.5 text-amber-500" />
                  Caminho Crítico
                </div>
                <div className="text-[10px] text-slate-500 mt-0.5">
                  Desbloqueia disciplinas gargalo primeiro
                </div>
              </button>

              <button
                type="button"
                onClick={() => setPriorityStrategy('lowest_period')}
                className={`p-2 rounded-lg text-left border text-xs transition ${
                  priorityStrategy === 'lowest_period'
                    ? 'bg-blue-50 border-blue-300 text-blue-900 font-semibold'
                    : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100'
                }`}
              >
                <div className="font-bold flex items-center gap-1.5">
                  <Layers className="w-3.5 h-3.5 text-blue-600" />
                  Períodos Anteriores
                </div>
                <div className="text-[10px] text-slate-500 mt-0.5">
                  Elimina pendências do 1º ao 5º período primeiro
                </div>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Critical Path & Strategic Bottlenecks */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Critical Path Column */}
        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-4 shadow-xs space-y-3">
          <div className="flex items-center justify-between border-b border-slate-100 pb-2.5">
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <GitCommit className="w-4 h-4 text-amber-500" />
              <span>Caminho Crítico (Disciplinas Gargalo Pendentes)</span>
            </h3>
            <span className="text-[11px] text-slate-500">Ranking de Impacto</span>
          </div>

          <p className="text-xs text-slate-600">
            Disciplinas pendentes com maior profundidade de pré-requisitos. Atrasar qualquer uma destas matérias adia diretamente a data de formatura:
          </p>

          <div className="space-y-2 pt-0.5">
            {criticalPathDisciplines.map((item, index) => {
              const d = item.discipline;
              return (
                <div key={d.code} className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between text-xs">
                  <div className="flex items-center gap-3">
                    <div className="w-7 h-7 rounded-lg bg-amber-100 text-amber-900 font-extrabold font-mono text-xs flex items-center justify-center shrink-0">
                      #{index + 1}
                    </div>
                    <div>
                      <div className="font-bold text-slate-900 flex items-center gap-2 flex-wrap">
                        <span>{d.name}</span>
                        <span className="font-mono text-blue-600 text-[11px]">({d.code})</span>
                      </div>
                      <div className="text-[11px] text-slate-500 mt-0.5">
                        {d.period}º Período • {d.credits} cr ({d.workload}h) • Pré-req: {d.prerequisites.length > 0 ? d.prerequisites.join(', ') : 'Nenhum'}
                      </div>
                    </div>
                  </div>

                  <div className="text-right shrink-0">
                    <span className="px-2.5 py-1 rounded-md bg-amber-100 text-amber-800 text-[10px] font-bold block">
                      Profundidade {item.depth}
                    </span>
                    {item.dependentsCount > 0 && (
                      <span className="text-[10px] text-slate-500 mt-0.5 block font-medium">
                        Libera {item.dependentsCount} matéria(s)
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Milestone Requirements & Career Advice */}
        <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-4 shadow-xs space-y-3">
          <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2 border-b border-slate-100 pb-2.5">
            <BookOpen className="w-4 h-4 text-blue-600" />
            <span>Requisitos Obrigatórios e Marcos de Formatura</span>
          </h3>

          <div className="space-y-2.5">
            {/* TCC Status */}
            <div className="p-3 rounded-lg bg-slate-50 border border-slate-200 text-xs space-y-1">
              <div className="font-bold text-slate-900 flex items-center justify-between">
                <span>Projeto de Fim de Curso (TCC I e II)</span>
                {disciplines.some((d) => (d.code === 'FEMEC42093' || d.code === 'FEMEC42103') && d.status === 'concluida') ? (
                  <span className="text-[10px] px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 font-bold">Concluído</span>
                ) : (
                  <span className="text-[10px] px-2 py-0.5 rounded bg-amber-100 text-amber-800 font-bold">Pendente</span>
                )}
              </div>
              <p className="text-[11px] text-slate-500 leading-relaxed">
                TCC I (FEMEC42093) exige cumprir no mínimo 1500h do curso. TCC II (FEMEC42103) exige ter concluído o TCC I.
              </p>
            </div>

            {/* Atividades Complementares Status */}
            <div className="p-3 rounded-lg bg-slate-50 border border-slate-200 text-xs space-y-1">
              <div className="font-bold text-slate-900 flex items-center justify-between">
                <span>Atividades Complementares (FEMEC42110)</span>
                {disciplines.some((d) => d.code === 'FEMEC42110' && d.status === 'concluida') ? (
                  <span className="text-[10px] px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 font-bold">90h Registradas</span>
                ) : (
                  <span className="text-[10px] px-2 py-0.5 rounded bg-amber-100 text-amber-800 font-bold">Necessário 90h</span>
                )}
              </div>
              <p className="text-[11px] text-slate-500 leading-relaxed">
                Cadastre suas horas de IC, PET, empresas juniores e eventos na aba <strong>Fluxograma Curricular</strong> para validar automaticamente as 90h.
              </p>
            </div>

            {/* Practical Internship Balance Advice */}
            <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-xs text-emerald-900 space-y-1">
              <div className="font-bold flex items-center gap-1.5 text-emerald-800">
                <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
                <span>Estratégia do Aluno-Estagiário</span>
              </div>
              <p className="text-[11px] text-emerald-800/90 leading-relaxed">
                Manter a grade em {maxCreditsPerSemester} créditos permite conciliar o estágio sem extrapolar o cansaço. A formatura em <strong>{estimatedGraduationTerm}</strong> garante a entrada formal no mercado de trabalho com diploma e bagagem prática.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Semester-by-Semester Roadmap Timeline */}
      <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-3">
          <div>
            <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <Calendar className="w-4.5 h-4.5 text-blue-600" />
              <span>Cronograma Sugerido de Disciplinas até a Formatura</span>
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Sequência planejada respeitando todos os pré-requisitos e o teto de {maxCreditsPerSemester} créditos por semestre
            </p>
          </div>
          <span className="text-xs font-mono px-3 py-1 bg-slate-100 text-slate-700 rounded-lg font-bold border border-slate-200">
            Total: {estimatedTotalSemesters} semestres restantes
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {futureSemestersForecast.map((sem) => (
            <div key={sem.semesterNumber} className="bg-slate-50 border border-slate-200 rounded-xl p-3.5 space-y-3 shadow-2xs flex flex-col justify-between">
              <div>
                {/* Semester Header */}
                <div className="flex items-center justify-between border-b border-slate-200 pb-2">
                  <div>
                    <span className="font-extrabold text-xs text-blue-700 uppercase tracking-wider block">
                      {sem.termLabel} ({sem.relativeLabel})
                    </span>
                    <span className="text-[10px] text-slate-500">
                      {sem.disciplines.length} matéria(s)
                    </span>
                  </div>
                  <span className="text-xs font-mono px-2 py-0.5 rounded bg-white border border-slate-200 text-slate-800 font-bold shadow-2xs">
                    {sem.totalCredits} cr • {sem.totalWorkload}h
                  </span>
                </div>

                {/* Disciplines List */}
                <div className="space-y-2 mt-2.5">
                  {sem.disciplines.map((disc) => {
                    const isCritical = criticalPathDisciplines.some((c) => c.discipline.code === disc.code);
                    return (
                      <div key={disc.code} className="p-2.5 rounded-lg bg-white border border-slate-200 text-xs space-y-1 shadow-2xs">
                        <div className="flex items-start justify-between gap-1">
                          <div className="font-bold text-slate-900 text-[11px] leading-tight">
                            <span className="font-mono text-blue-600 mr-1">{disc.code}</span>
                            <span>{disc.name}</span>
                          </div>
                          <span className="text-[10px] font-mono font-bold text-slate-500 shrink-0 bg-slate-50 px-1.5 py-0.5 rounded border border-slate-100">
                            {disc.credits} cr
                          </span>
                        </div>

                        <div className="flex items-center justify-between text-[10px] text-slate-500 pt-0.5">
                          <span>{disc.period}º Período • {disc.workload}h</span>
                          {isCritical ? (
                            <span className="px-1.5 py-0.5 rounded bg-amber-100 text-amber-800 font-bold text-[9px]">
                              Gargalo 🔥
                            </span>
                          ) : (
                            <span className="px-1.5 py-0.5 rounded bg-emerald-50 text-emerald-700 font-semibold text-[9px] border border-emerald-200">
                              Liberada
                            </span>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Semester Footer Milestone */}
              <div className="pt-2 border-t border-slate-200/80 text-[10px] text-slate-500 flex items-center justify-between">
                <span>Carga: {sem.totalCredits} cr</span>
                {sem.semesterNumber === estimatedTotalSemesters ? (
                  <span className="font-bold text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded text-[10px] flex items-center gap-1">
                    🎓 Colação de Grau!
                  </span>
                ) : (
                  <span className="text-slate-400 font-medium">
                    Aprovando todas → +{sem.totalCredits} cr
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
