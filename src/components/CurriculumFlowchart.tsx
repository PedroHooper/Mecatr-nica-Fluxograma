import React, { useState, useEffect } from 'react';
import {
  CheckCircle2,
  Clock,
  AlertOctagon,
  HelpCircle,
  Search,
  Filter,
  Info,
  ChevronRight,
  Sparkles,
  Lock,
  Briefcase,
  GraduationCap,
  Award,
  BookOpen,
  AlertCircle,
  Plus,
  Layers,
  Check,
  X,
  PlusCircle,
  Trash2,
  FileText,
} from 'lucide-react';
import { Discipline, DisciplineStatus, CurriculumCourse, ComplementaryActivity } from '../types';
import { applyUpdatedSchedules } from '../data/updatedClassSchedules';

const UFU_CATALOG_GERAIS = [
  { code: 'FEELT49500', name: 'Acionamentos', workload: 90, credits: 6 },
  { code: 'FEMEC41504', name: 'Acústica Básica', workload: 60, credits: 4 },
  { code: 'FACOM49500', name: 'Arquitetura de Redes TCP/IP', workload: 60, credits: 4 },
  { code: 'FEELT49501', name: 'Computação Gráfica', workload: 60, credits: 4 },
  { code: 'FEMEC41084', name: 'Conformação Mecânica', workload: 60, credits: 4 },
  { code: 'IEUFU49500', name: 'Economia de Empresas 1', workload: 30, credits: 2 },
  { code: 'FAGEN49500', name: 'Empreendedorismo', workload: 60, credits: 4 },
  { code: 'FACOM49501', name: 'Engenharia de Software', workload: 60, credits: 4 },
  { code: 'FEMEC43910', name: 'Estruturas Inteligentes', workload: 60, credits: 4 },
  { code: 'FEMEC41512', name: 'Fundamentos da Dinâmica de Veículos', workload: 60, credits: 4 },
  { code: 'FEMEC41085', name: 'Fundição e Soldagem', workload: 75, credits: 5 },
  { code: 'FEMEC41083', name: 'Geração e Distribuição de Vapor', workload: 45, credits: 3 },
  { code: 'FEMEC41518', name: 'Gestão da Qualidade Total', workload: 45, credits: 3 },
  { code: 'FACOM49502', name: 'Inteligência Artificial', workload: 60, credits: 4 },
  { code: 'FACOM49503', name: 'Inteligência Computacional', workload: 60, credits: 4 },
  { code: 'FEELT49502', name: 'Interface Homem Máquina', workload: 60, credits: 4 },
  { code: 'LIBRAS01', name: 'Língua Brasileira de Sinais I - LIBRAS', workload: 60, credits: 4 },
  { code: 'LIBRAS02', name: 'Língua Brasileira de Sinais II - LIBRAS', workload: 60, credits: 4 },
  { code: 'FEELT49503', name: 'Linguagens Lógicas e Funcionais', workload: 60, credits: 4 },
  { code: 'FEMEC41516', name: 'Logística Empresarial', workload: 45, credits: 3 },
  { code: 'FEMEC41091', name: 'Manutenção', workload: 30, credits: 2 },
  { code: 'FEMEC41066', name: 'Máquinas de Fluxo e Sistemas Hidráulicos', workload: 60, credits: 4 },
  { code: 'FEMEC41075', name: 'Máquinas Térmicas', workload: 75, credits: 5 },
  { code: 'FEMEC41062', name: 'Mecânica dos Fluidos II', workload: 45, credits: 3 },
  { code: 'FEMEC41065', name: 'Mecânica dos Materiais Aplicada', workload: 60, credits: 4 },
  { code: 'FEMEC41042', name: 'Microestrutura e Propriedade dos Materiais', workload: 60, credits: 4 },
  { code: 'INFIS49500', name: 'Ondas e Óptica', workload: 90, credits: 6 },
  { code: 'INFIS49501', name: 'Laboratório de Ondas e Óptica', workload: 30, credits: 2 },
  { code: 'FEELT49504', name: 'Periféricos e Interface', workload: 60, credits: 4 },
  { code: 'FACOM49504', name: 'Processamento Digital de Imagens', workload: 60, credits: 4 },
  { code: 'FEELT49505', name: 'Programação Orientada a Objetos', workload: 60, credits: 4 },
  { code: 'FEMEC41082', name: 'Refrigeração e Ar Condicionado', workload: 75, credits: 5 },
  { code: 'FEMEC41511', name: 'Segurança do Trabalho', workload: 30, credits: 2 },
  { code: 'FEELT49506', name: 'Sistemas em Tempo Real', workload: 60, credits: 4 },
  { code: 'FEMEC41063', name: 'Sistemas Térmicos', workload: 60, credits: 4 },
  { code: 'FACOM49505', name: 'Teoria dos Grafos', workload: 60, credits: 4 },
  { code: 'FEMEC41530', name: 'Tópicos Especiais em Engenharia de Fabricação', workload: 45, credits: 3 },
  { code: 'FEMEC41522', name: 'Tópicos Especiais em Engenharia de Produção', workload: 45, credits: 3 },
  { code: 'FEMEC41524', name: 'Tópicos Especiais em Projeto Mecânico', workload: 45, credits: 3 },
  { code: 'FEMEC41521', name: 'Tópicos Especiais em Térmo-Fluídos', workload: 45, credits: 3 },
  { code: 'FEMEC42501', name: 'Tópicos Especiais I', workload: 60, credits: 4 },
  { code: 'FEMEC42502', name: 'Tópicos Especiais II', workload: 60, credits: 4 },
  { code: 'FEMEC42503', name: 'Tópicos Especiais III', workload: 60, credits: 4 },
  { code: 'FEMEC42504', name: 'Tópicos Especiais IV', workload: 60, credits: 4 },
  { code: 'FEMEC41071', name: 'Transferência de Calor II', workload: 60, credits: 4 },
  { code: 'FEMEC41052', name: 'Usinagem I', workload: 60, credits: 4 },
  { code: 'FEMEC41064', name: 'Usinagem II', workload: 45, credits: 3 },
  { code: 'FEMEC41515', name: 'Ventilação Industrial', workload: 45, credits: 3 },
  { code: 'FEMEC41072', name: 'Vibração de Sistemas Mecânicos', workload: 60, credits: 4 },
];

const UFU_CATALOG_HUMANAS = [
  { code: 'FADIR49111', name: 'Direito e Legislação', workload: 45, credits: 3 },
  { code: 'FADIR49110', name: 'Ciências Sociais e Jurídicas', workload: 60, credits: 4 },
  { code: 'FADIR49112', name: 'Direito Empresarial 1', workload: 60, credits: 4 },
];

interface CurriculumFlowchartProps {
  course: CurriculumCourse;
  disciplines: Discipline[];
  complementaryActivities?: ComplementaryActivity[];
  setComplementaryActivities?: React.Dispatch<React.SetStateAction<ComplementaryActivity[]>>;
  onSelectDiscipline: (discipline: Discipline) => void;
  onUpdateStatus: (code: string, newStatus: DisciplineStatus) => void;
  onAddCustomDiscipline?: (discipline: Discipline) => void;
  onDeleteDiscipline?: (code: string) => void;
}

export const CurriculumFlowchart: React.FC<CurriculumFlowchartProps> = ({
  course,
  disciplines,
  complementaryActivities: propCompActivities,
  setComplementaryActivities: propSetCompActivities,
  onSelectDiscipline,
  onUpdateStatus,
  onAddCustomDiscipline,
  onDeleteDiscipline,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedFilter, setSelectedFilter] = useState<'all' | 'concluida' | 'em_andamento' | 'nao_cursada' | 'bloqueada'>('all');
  const [hoveredCode, setHoveredCode] = useState<string | null>(null);
  const [activeViewSection, setActiveViewSection] = useState<'mandatory' | 'optativas'>('mandatory');

  // Custom Elective Modal State
  const [isAddElectiveOpen, setIsAddElectiveOpen] = useState(false);
  const [addElectiveTab, setAddElectiveTab] = useState<'catalog' | 'custom'>('catalog');
  const [selectedCatalogCode, setSelectedCatalogCode] = useState(UFU_CATALOG_GERAIS[0].code);
  const [newCode, setNewCode] = useState('');
  const [newName, setNewName] = useState('');
  const [newHours, setNewHours] = useState('60');
  const [newCategory, setNewCategory] = useState<'optativa_geral' | 'optativa_humanas'>('optativa_geral');
  const [newInitialStatus, setNewInitialStatus] = useState<DisciplineStatus>('em_andamento');

  // Complementary Activities Local Fallback State
  const [localCompActivities, setLocalCompActivities] = useState<ComplementaryActivity[]>(() => {
    const saved = localStorage.getItem(`gc_comp_activities_${course.id}`);
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      } catch (e) {}
    }
    return [
      { id: '1', title: 'Iniciação Científica (PET Mecatrônica / PIBIC)', category: 'Iniciação Científica', hours: 60, date: '2025/1' },
      { id: '2', title: 'Curso de Extensão em Python & ROS para Robótica', category: 'Cursos de Extensão', hours: 30, date: '2025/2' },
    ];
  });

  const complementaryActivities = propCompActivities || localCompActivities;
  const setComplementaryActivities = propSetCompActivities || setLocalCompActivities;

  const [isAddActivityOpen, setIsAddActivityOpen] = useState(false);
  const [actTitle, setActTitle] = useState('');
  const [actCategory, setActCategory] = useState('Iniciação Científica');
  const [actHours, setActHours] = useState('30');

  useEffect(() => {
    localStorage.setItem(`gc_comp_activities_${course.id}`, JSON.stringify(complementaryActivities));
  }, [complementaryActivities, course.id]);

  const totalCompActivityHours = complementaryActivities.reduce((sum, a) => sum + a.hours, 0);

  // Set of completed discipline codes and total completed workload
  const completedCodes = new Set(
    disciplines.filter((d) => d.status === 'concluida').map((d) => d.code)
  );
  const totalCompletedHours = disciplines
    .filter((d) => d.status === 'concluida')
    .reduce((acc, d) => acc + d.workload, 0);

  // Compute computed status for blocked items
  const processedDisciplines = disciplines.map((disc) => {
    let computedStatus: DisciplineStatus = disc.status;
    if (disc.status !== 'concluida' && disc.status !== 'em_andamento') {
      const allPrereqsDone = disc.prerequisites.every((pr) => completedCodes.has(pr));
      const hoursRequirementMet = disc.minHoursRequired ? totalCompletedHours >= disc.minHoursRequired : true;
      if (!allPrereqsDone || !hoursRequirementMet) {
        computedStatus = 'bloqueada';
      }
    }
    return { ...disc, computedStatus };
  });

  // Filter disciplines
  const filtered = processedDisciplines.filter((disc) => {
    const matchesSearch =
      disc.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      disc.code.toLowerCase().includes(searchQuery.toLowerCase());

    if (!matchesSearch) return false;

    if (selectedFilter === 'all') return true;
    return disc.computedStatus === selectedFilter;
  });

  // Hover relationship computation
  const hoveredDisc = processedDisciplines.find((d) => d.code === hoveredCode);
  const highlightedPrereqs = new Set(hoveredDisc ? hoveredDisc.prerequisites : []);
  const highlightedDependents = new Set(
    hoveredCode
      ? processedDisciplines
          .filter((d) => d.prerequisites.includes(hoveredCode))
          .map((d) => d.code)
      : []
  );

  // Group by Period (1..totalPeriods)
  const periods = Array.from({ length: course.totalPeriods }, (_, i) => i + 1);

  // Special Non-Period Disciplines
  const humanasDiscs = processedDisciplines.filter((d) => d.category === 'optativa_humanas');
  const geraisDiscs = processedDisciplines.filter((d) => d.category === 'optativa_geral');
  const complementarDisc = processedDisciplines.find((d) => d.code === 'FEMEC42110');
  const estagioDisc = processedDisciplines.find((d) => d.code === 'FEMEC42120');

  // Completed & In-progress hours per category
  const completedHumanasHours = humanasDiscs
    .filter((d) => d.status === 'concluida')
    .reduce((acc, d) => acc + d.workload, 0);
  const inProgressHumanasHours = humanasDiscs
    .filter((d) => d.status === 'em_andamento')
    .reduce((acc, d) => acc + d.workload, 0);
  const remainingHumanasHours = Math.max(0, 30 - completedHumanasHours);

  const completedGeraisHours = geraisDiscs
    .filter((d) => d.status === 'concluida')
    .reduce((acc, d) => acc + d.workload, 0);
  const inProgressGeraisHours = geraisDiscs
    .filter((d) => d.status === 'em_andamento')
    .reduce((acc, d) => acc + d.workload, 0);
  const remainingGeraisHours = Math.max(0, 180 - completedGeraisHours);

  // Auto-validate FEMEC42110 when user has logged 90h+ complementary activities
  useEffect(() => {
    if (totalCompActivityHours >= 90 && complementarDisc && complementarDisc.status !== 'concluida') {
      onUpdateStatus('FEMEC42110', 'concluida');
    }
  }, [totalCompActivityHours, complementarDisc, onUpdateStatus]);

  // Handler to add catalog elective
  const handleAddCatalogElective = () => {
    const catalogItem =
      UFU_CATALOG_GERAIS.find((c) => c.code === selectedCatalogCode) ||
      UFU_CATALOG_HUMANAS.find((c) => c.code === selectedCatalogCode);

    if (!catalogItem) return;

    const isHumanas = UFU_CATALOG_HUMANAS.some((c) => c.code === catalogItem.code);

    const rawDisc: Discipline = {
      code: catalogItem.code,
      name: catalogItem.name,
      period: 0,
      workload: catalogItem.workload,
      credits: catalogItem.credits,
      type: 'optativa',
      category: isHumanas ? 'optativa_humanas' : 'optativa_geral',
      minHoursRequired: isHumanas ? 1500 : undefined,
      prerequisites: [],
      status: newInitialStatus,
      color: isHumanas ? '#6366f1' : '#2563eb',
      classOptions: [],
    };

    const [disc] = applyUpdatedSchedules([rawDisc]);

    if (onAddCustomDiscipline) {
      onAddCustomDiscipline(disc);
    }
    setIsAddElectiveOpen(false);
  };

  // Handler to save custom elective
  const handleSaveCustomElective = () => {
    if (!newCode || !newName) return;
    const hrs = parseInt(newHours) || 60;
    const rawCustomDisc: Discipline = {
      code: newCode.toUpperCase(),
      name: newName,
      period: 0,
      workload: hrs,
      credits: Math.round(hrs / 15),
      type: 'optativa',
      category: newCategory,
      minHoursRequired: newCategory === 'optativa_humanas' ? 1500 : undefined,
      prerequisites: [],
      status: newInitialStatus,
      color: newCategory === 'optativa_humanas' ? '#6366f1' : '#2563eb',
      classOptions: [],
    };
    const [customDisc] = applyUpdatedSchedules([rawCustomDisc]);
    if (onAddCustomDiscipline) {
      onAddCustomDiscipline(customDisc);
    }
    setIsAddElectiveOpen(false);
    setNewCode('');
    setNewName('');
  };

  // Handler to add complementary activity
  const handleAddActivity = () => {
    if (!actTitle) return;
    const hrs = parseInt(actHours) || 30;
    const newAct: ComplementaryActivity = {
      id: Date.now().toString(),
      title: actTitle,
      category: actCategory,
      hours: hrs,
      date: '2026/1',
    };
    setComplementaryActivities((prev) => [...prev, newAct]);
    setActTitle('');
    setIsAddActivityOpen(false);
  };

  const handleDeleteActivity = (id: string) => {
    setComplementaryActivities((prev) => prev.filter((a) => a.id !== id));
  };

  return (
    <div className="space-y-6">
      {/* Top Section View Selector */}
      <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-xs flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        {/* Navigation Tabs */}
        <div className="flex items-center gap-1.5 p-1 bg-slate-100 rounded-xl border border-slate-200 text-xs font-semibold">
          <button
            onClick={() => setActiveViewSection('mandatory')}
            className={`px-3.5 py-2 rounded-lg transition flex items-center gap-2 ${
              activeViewSection === 'mandatory'
                ? 'bg-blue-600 text-white shadow-xs font-bold'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200'
            }`}
          >
            <GraduationCap className="w-4 h-4" />
            <span>Grade Obrigatória (1º ao 10º Semestre)</span>
          </button>
          <button
            onClick={() => setActiveViewSection('optativas')}
            className={`px-3.5 py-2 rounded-lg transition flex items-center gap-2 relative ${
              activeViewSection === 'optativas'
                ? 'bg-blue-600 text-white shadow-xs font-bold'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200'
            }`}
          >
            <Award className="w-4 h-4 text-amber-500" />
            <span>Optativas, Horas complementares e Estágio</span>
            <span className="w-2 h-2 rounded-full bg-amber-400 animate-ping absolute top-1.5 right-1.5" />
          </button>
        </div>

        {/* Search & Status Filters */}
        <div className="flex flex-col sm:flex-row items-center gap-3">
          <div className="relative w-full sm:w-64">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Buscar matéria ou código..."
              className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-9 pr-4 py-2 text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:border-blue-500 font-medium"
            />
          </div>

          <div className="flex items-center gap-1 text-xs">
            <button
              onClick={() => setSelectedFilter('all')}
              className={`px-2.5 py-1.5 rounded-lg border font-bold transition ${
                selectedFilter === 'all'
                  ? 'bg-blue-600 text-white border-blue-600'
                  : 'bg-slate-100 text-slate-700 border-slate-200 hover:bg-slate-200'
              }`}
            >
              Todas
            </button>
            <button
              onClick={() => setSelectedFilter('concluida')}
              className={`px-2.5 py-1.5 rounded-lg border font-bold flex items-center gap-1 transition ${
                selectedFilter === 'concluida'
                  ? 'bg-emerald-600 text-white border-emerald-600'
                  : 'bg-emerald-50 text-emerald-800 border-emerald-200 hover:bg-emerald-100'
              }`}
            >
              Concluídas
            </button>
            <button
              onClick={() => setSelectedFilter('em_andamento')}
              className={`px-2.5 py-1.5 rounded-lg border font-bold flex items-center gap-1 transition ${
                selectedFilter === 'em_andamento'
                  ? 'bg-blue-600 text-white border-blue-600'
                  : 'bg-blue-50 text-blue-800 border-blue-200 hover:bg-blue-100'
              }`}
            >
              Matriculadas
            </button>
          </div>
        </div>
      </div>

      {/* Mandatory Grade Flowchart (1º to 10º Period) */}
      {(activeViewSection === 'all' || activeViewSection === 'mandatory') && (
        <div className="space-y-3">
          <div className="flex items-center justify-between px-1">
            <div className="flex items-center gap-2 text-slate-800 font-bold text-sm">
              <GraduationCap className="w-5 h-5 text-blue-600" />
              <span>Grade Semestral Obrigatória (1º ao 10º Período • 3.690 Horas)</span>
            </div>
            <span className="text-xs text-slate-400">
              Arraste horizontalmente para navegar pelos 10 períodos
            </span>
          </div>

          <div className="overflow-x-auto pb-4 scrollbar-thin">
            <div className="min-w-[1200px] grid grid-cols-10 gap-3">
              {periods.map((periodNum) => {
                const periodDiscs = filtered.filter(
                  (d) => d.period === periodNum && d.type === 'obrigatoria'
                );

                return (
                  <div key={periodNum} className="space-y-3">
                    {/* Period Column Header */}
                    <div className="bg-slate-100 border border-slate-200 rounded-xl p-2.5 text-center">
                      <span className="text-xs font-bold uppercase tracking-wider text-blue-700">
                        {periodNum}º Período
                      </span>
                      <div className="text-[10px] text-slate-500 mt-0.5 font-medium">
                        {periodDiscs.length} matérias
                      </div>
                    </div>

                    {/* Disciplines Column */}
                    <div className="space-y-2.5 min-h-[300px]">
                      {periodDiscs.map((disc) => {
                        const isHovered = hoveredCode === disc.code;
                        const isPrereqOfHovered = highlightedPrereqs.has(disc.code);
                        const isDependentOfHovered = highlightedDependents.has(disc.code);

                        let borderBgClass = '';
                        let badgeLabel = '';
                        let badgeClass = '';

                        switch (disc.computedStatus) {
                          case 'concluida':
                            borderBgClass = 'bg-emerald-50 border-emerald-300 text-emerald-950 hover:border-emerald-500';
                            badgeLabel = 'Concluída';
                            badgeClass = 'bg-emerald-100 text-emerald-800 border-emerald-300';
                            break;
                          case 'em_andamento':
                            borderBgClass = 'bg-blue-50 border-blue-300 text-blue-950 hover:border-blue-500';
                            badgeLabel = 'Matriculada';
                            badgeClass = 'bg-blue-100 text-blue-800 border-blue-300';
                            break;
                          case 'bloqueada':
                            borderBgClass = 'bg-rose-50 border-rose-200 text-rose-950 hover:border-rose-400';
                            badgeLabel = 'Bloqueada';
                            badgeClass = 'bg-rose-100 text-rose-800 border-rose-300';
                            break;
                          case 'nao_cursada':
                          default:
                            borderBgClass = 'bg-white border-slate-200 text-slate-800 hover:border-slate-400';
                            badgeLabel = 'Disponível';
                            badgeClass = 'bg-slate-100 text-slate-600 border-slate-200';
                            break;
                        }

                        let ringGlow = '';
                        if (isHovered) ringGlow = 'ring-2 ring-blue-500 scale-[1.02] shadow-md z-20';
                        else if (isPrereqOfHovered) ringGlow = 'ring-2 ring-amber-400 animate-pulse z-10';
                        else if (isDependentOfHovered) ringGlow = 'ring-2 ring-purple-400 z-10';

                        return (
                          <div
                            key={disc.code}
                            onMouseEnter={() => setHoveredCode(disc.code)}
                            onMouseLeave={() => setHoveredCode(null)}
                            onClick={() => onSelectDiscipline(disc)}
                            className={`border rounded-xl p-3 cursor-pointer transition-all duration-200 shadow-xs relative group flex flex-col justify-between min-h-[170px] overflow-hidden ${borderBgClass} ${ringGlow}`}
                          >
                            {/* Header: Code & Status Badge */}
                            <div>
                              <div className="flex items-center justify-between gap-1 mb-1.5">
                                <span className="font-mono text-[10px] font-bold text-slate-500 tracking-tight truncate">
                                  {disc.code}
                                </span>
                                <span className={`text-[9px] px-1.5 py-0.5 rounded border font-bold flex items-center gap-1 ${badgeClass}`}>
                                  {badgeLabel}
                                </span>
                              </div>

                              {/* Title */}
                              <h4 className="text-xs font-bold leading-snug line-clamp-2 text-slate-900 group-hover:text-blue-700 transition">
                                {disc.name}
                              </h4>
                            </div>

                            {/* Middle info */}
                            <div className="py-1 text-[10px] space-y-0.5">
                              <div className="flex items-center justify-between text-slate-500">
                                <span className="font-medium">{disc.credits} cr • {disc.workload}h</span>
                                {disc.noAttendance && (
                                  <span className="text-[9px] px-1.5 py-0.2 rounded bg-amber-100 text-amber-800 font-bold border border-amber-300">
                                    Sem Chamada
                                  </span>
                                )}
                                {disc.computedStatus === 'bloqueada' && (
                                  <Lock className="w-3 h-3 text-rose-500" title="Pré-requisito pendente" />
                                )}
                              </div>

                              {disc.prerequisites.length > 0 && (
                                <div className="text-[9px] text-slate-400 truncate">
                                  Pré: {disc.prerequisites.join(', ')}
                                </div>
                              )}
                            </div>

                            {/* Always Visible & Touch-Friendly Status Segmented Control */}
                            <div className="pt-2 border-t border-slate-200 grid grid-cols-3 gap-1 w-full overflow-hidden">
                              <button
                                type="button"
                                title="Marcar como Concluída"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  onUpdateStatus(disc.code, 'concluida');
                                }}
                                className={`py-1 px-1 rounded text-[10px] font-bold flex items-center justify-center transition min-w-0 ${
                                  disc.status === 'concluida'
                                    ? 'bg-emerald-600 text-white shadow-xs'
                                    : 'bg-slate-100 text-slate-500 hover:text-emerald-700 hover:bg-emerald-50'
                                }`}
                              >
                                <Check className="w-3.5 h-3.5 shrink-0" />
                              </button>

                              <button
                                type="button"
                                title="Marcar como Matriculada"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  onUpdateStatus(disc.code, 'em_andamento');
                                }}
                                className={`py-1 px-1 rounded text-[10px] font-bold flex items-center justify-center transition min-w-0 ${
                                  disc.status === 'em_andamento'
                                    ? 'bg-blue-600 text-white shadow-xs'
                                    : 'bg-slate-100 text-slate-500 hover:text-blue-700 hover:bg-blue-50'
                                }`}
                              >
                                <Clock className="w-3.5 h-3.5 shrink-0" />
                              </button>

                              <button
                                type="button"
                                title="Marcar como Pendente"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  onUpdateStatus(disc.code, 'nao_cursada');
                                }}
                                className={`py-1 px-1 rounded text-[10px] font-bold flex items-center justify-center transition min-w-0 ${
                                  disc.status === 'nao_cursada'
                                    ? 'bg-slate-700 text-white shadow-xs'
                                    : 'bg-slate-100 text-slate-500 hover:text-slate-900 hover:bg-slate-200'
                                }`}
                              >
                                <X className="w-3.5 h-3.5 shrink-0" />
                              </button>
                            </div>
                          </div>
                        );
                      })}

                      {periodDiscs.length === 0 && (
                        <div className="border border-dashed border-slate-200 rounded-xl p-4 text-center text-[10px] text-slate-400">
                          Nenhuma matéria
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Dedicated Section: Optativas, Horas complementares e Estágio */}
      {(activeViewSection === 'all' || activeViewSection === 'optativas') && (
        <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs space-y-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-100 pb-4">
            <div>
              <div className="flex items-center gap-2 text-blue-700 text-xs font-bold uppercase tracking-wider">
                <Award className="w-4 h-4 text-amber-500" />
                <span>Área Exclusiva • Optativas, Horas Complementares e Estágio</span>
              </div>
              <h3 className="text-lg font-bold text-slate-900 mt-1">
                Optativas, Horas complementares e Estágio
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Gerencie disciplinas eletivas do catálogo UFU, valide atividades complementares e acompanhe o Estágio Obrigatório.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                onClick={() => setIsAddElectiveOpen(!isAddElectiveOpen)}
                className="px-3.5 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold flex items-center gap-2 transition shadow-xs"
              >
                <PlusCircle className="w-4 h-4" />
                <span>+ Adicionar Optativa</span>
              </button>

              <button
                onClick={() => setIsAddActivityOpen(!isAddActivityOpen)}
                className="px-3.5 py-2 rounded-xl bg-amber-600 hover:bg-amber-500 text-white text-xs font-bold flex items-center gap-2 transition shadow-xs"
              >
                <Sparkles className="w-4 h-4" />
                <span>+ Atividade Complementar</span>
              </button>
            </div>
          </div>

          {/* Modal / Panel for Adding Optativa (Catalog or Custom) */}
          {isAddElectiveOpen && (
            <div className="bg-slate-50 border border-blue-200 rounded-xl p-5 space-y-4 animate-fadeIn">
              <div className="flex items-center justify-between border-b border-slate-200 pb-3">
                <div className="flex items-center gap-2 text-xs font-bold text-blue-700 uppercase tracking-wider">
                  <Plus className="w-4 h-4 text-blue-600" />
                  <span>Cadastrar Disciplina Optativa</span>
                </div>

                <div className="flex items-center gap-2">
                  <div className="flex bg-white border border-slate-200 rounded-lg p-0.5 text-xs font-semibold">
                    <button
                      onClick={() => setAddElectiveTab('catalog')}
                      className={`px-3 py-1 rounded-md transition ${
                        addElectiveTab === 'catalog'
                          ? 'bg-blue-600 text-white font-bold'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      Catálogo UFU
                    </button>
                    <button
                      onClick={() => setAddElectiveTab('custom')}
                      className={`px-3 py-1 rounded-md transition ${
                        addElectiveTab === 'custom'
                          ? 'bg-blue-600 text-white font-bold'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      Personalizada
                    </button>
                  </div>

                  <button
                    onClick={() => setIsAddElectiveOpen(false)}
                    className="p-1 text-slate-400 hover:text-slate-700 rounded-lg hover:bg-slate-200"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {addElectiveTab === 'catalog' ? (
                <div className="space-y-3">
                  <div>
                    <label className="block text-slate-600 text-xs font-bold mb-1.5">
                      Selecione uma Matéria do Catálogo Oficial UFU:
                    </label>
                    <select
                      value={selectedCatalogCode}
                      onChange={(e) => setSelectedCatalogCode(e.target.value)}
                      className="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-xs text-slate-900 focus:outline-none focus:border-blue-500"
                    >
                      <optgroup label="Optativas Gerais / Técnicas">
                        {UFU_CATALOG_GERAIS.map((c) => (
                          <option key={c.code} value={c.code}>
                            {c.code} - {c.name} ({c.workload}h • {c.credits} cr)
                          </option>
                        ))}
                      </optgroup>
                      <optgroup label="Optativas de Humanidades">
                        {UFU_CATALOG_HUMANAS.map((c) => (
                          <option key={c.code} value={c.code}>
                            {c.code} - {c.name} ({c.workload}h • {c.credits} cr)
                          </option>
                        ))}
                      </optgroup>
                    </select>
                  </div>

                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2">
                    <div className="flex items-center gap-2 text-xs">
                      <span className="text-slate-600 font-medium">Marcar com Status Inicial:</span>
                      <select
                        value={newInitialStatus}
                        onChange={(e) => setNewInitialStatus(e.target.value as DisciplineStatus)}
                        className="bg-white border border-slate-300 rounded-lg px-2.5 py-1 text-xs text-slate-900"
                      >
                        <option value="em_andamento">⏱ Matriculada (Exibir no Calendário)</option>
                        <option value="concluida">✓ Concluída (Abater horas)</option>
                        <option value="nao_cursada">○ Pendente / A Cursar</option>
                      </select>
                    </div>

                    <button
                      onClick={handleAddCatalogElective}
                      className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl font-bold text-xs flex items-center justify-center gap-2 shadow-xs transition"
                    >
                      <Check className="w-4 h-4" />
                      <span>Adicionar do Catálogo</span>
                    </button>
                  </div>
                </div>
              ) : (
                <div className="space-y-3 text-xs">
                  <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                    <div>
                      <label className="block text-slate-600 text-[10px] font-bold mb-1">Código</label>
                      <input
                        type="text"
                        value={newCode}
                        onChange={(e) => setNewCode(e.target.value)}
                        placeholder="Ex: FACOM49099"
                        className="w-full bg-white border border-slate-300 rounded-lg px-3 py-1.5 text-slate-900 placeholder-slate-400"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="block text-slate-600 text-[10px] font-bold mb-1">Nome da Disciplina</label>
                      <input
                        type="text"
                        value={newName}
                        onChange={(e) => setNewName(e.target.value)}
                        placeholder="Ex: Tópicos Avançados em Robótica"
                        className="w-full bg-white border border-slate-300 rounded-lg px-3 py-1.5 text-slate-900 placeholder-slate-400"
                      />
                    </div>
                    <div>
                      <label className="block text-slate-600 text-[10px] font-bold mb-1">Carga Horária (Horas)</label>
                      <input
                        type="number"
                        value={newHours}
                        onChange={(e) => setNewHours(e.target.value)}
                        placeholder="60"
                        className="w-full bg-white border border-slate-300 rounded-lg px-3 py-1.5 text-slate-900"
                      />
                    </div>
                  </div>

                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2">
                    <div className="flex items-center gap-4">
                      <label className="flex items-center gap-1.5 text-slate-700 font-medium cursor-pointer">
                        <input
                          type="radio"
                          name="optCategory"
                          checked={newCategory === 'optativa_geral'}
                          onChange={() => setNewCategory('optativa_geral')}
                          className="accent-blue-600"
                        />
                        <span>Optativa Geral / Técnica</span>
                      </label>
                      <label className="flex items-center gap-1.5 text-slate-700 font-medium cursor-pointer">
                        <input
                          type="radio"
                          name="optCategory"
                          checked={newCategory === 'optativa_humanas'}
                          onChange={() => setNewCategory('optativa_humanas')}
                          className="accent-blue-600"
                        />
                        <span>Optativa de Humanidades</span>
                      </label>
                    </div>

                    <button
                      onClick={handleSaveCustomElective}
                      className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl font-bold text-xs flex items-center justify-center gap-2 shadow-xs transition"
                    >
                      <Check className="w-4 h-4" />
                      <span>Salvar Optativa Personalizada</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Modal / Panel for Adding Complementary Activity */}
          {isAddActivityOpen && (
            <div className="bg-amber-50/60 border border-amber-200 rounded-xl p-5 space-y-4 animate-fadeIn">
              <div className="flex items-center justify-between border-b border-amber-200 pb-3">
                <div className="flex items-center gap-2 text-xs font-bold text-amber-800 uppercase tracking-wider">
                  <Sparkles className="w-4 h-4 text-amber-600" />
                  <span>Registrar Atividade Acadêmica Complementar</span>
                </div>
                <button
                  onClick={() => setIsAddActivityOpen(false)}
                  className="p-1 text-slate-400 hover:text-slate-700 rounded-lg hover:bg-amber-100"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                <div className="sm:col-span-2">
                  <label className="block text-slate-600 text-[10px] font-bold mb-1">Título da Atividade / Projeto</label>
                  <input
                    type="text"
                    value={actTitle}
                    onChange={(e) => setActTitle(e.target.value)}
                    placeholder="Ex: Monitoria de Cálculo II, Projeto PET, Iniciação Científica..."
                    className="w-full bg-white border border-slate-300 rounded-lg px-3 py-1.5 text-slate-900 placeholder-slate-400"
                  />
                </div>

                <div>
                  <label className="block text-slate-600 text-[10px] font-bold mb-1">Horas Comprovadas</label>
                  <input
                    type="number"
                    value={actHours}
                    onChange={(e) => setActHours(e.target.value)}
                    placeholder="30"
                    className="w-full bg-white border border-slate-300 rounded-lg px-3 py-1.5 text-slate-900"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-slate-600 text-[10px] font-bold mb-1">Categoria UFU</label>
                  <select
                    value={actCategory}
                    onChange={(e) => setActCategory(e.target.value)}
                    className="w-full bg-white border border-slate-300 rounded-lg px-3 py-1.5 text-slate-900"
                  >
                    <option value="Iniciação Científica">Iniciação Científica (PIBIC / PIBITI / PET)</option>
                    <option value="Monitoria">Monitoria Acadêmica</option>
                    <option value="Estágio Não-Obrigatório">Estágio Não-Obrigatório Comprovado</option>
                    <option value="Empresa Júnior & Extensão">Empresa Júnior & Projetos de Extensão</option>
                    <option value="Cursos de Extensão">Cursos, Minicursos & Eventos Científicos</option>
                  </select>
                </div>

                <div className="flex items-end">
                  <button
                    onClick={handleAddActivity}
                    className="w-full py-1.5 bg-amber-600 hover:bg-amber-500 text-white rounded-lg font-bold text-xs transition flex items-center justify-center gap-1.5 shadow-xs"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Registrar e Abater</span>
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* 4 Dedicated Cards Grid (White Theme) */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            {/* 1. Optativas Gerais / Técnicas (Mínimo 180h) */}
            <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-4 shadow-xs hover:shadow-md transition">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <div className="flex items-center gap-3">
                  <div className="p-2.5 rounded-xl bg-blue-50 text-blue-600 border border-blue-200">
                    <GraduationCap className="w-6 h-6" />
                  </div>
                  <div>
                    <h4 className="text-base font-bold text-slate-900">Optativas Gerais e Técnicas</h4>
                    <div className="text-xs text-slate-500 mt-0.5">
                      Exigência UFU: Mínimo de 180 Horas
                    </div>
                  </div>
                </div>

                <div className="text-right">
                  <span className="font-mono text-sm font-extrabold text-emerald-600">
                    {completedGeraisHours}h / 180h
                  </span>
                  <div className="text-[10px] text-slate-500">
                    {completedGeraisHours >= 180 ? (
                      <span className="text-emerald-600 font-bold">Meta Cumprida ✓</span>
                    ) : (
                      <span className="text-amber-600 font-bold">Faltam {remainingGeraisHours}h</span>
                    )}
                  </div>
                </div>
              </div>

              {/* Progress Bar */}
              <div className="space-y-1">
                <div className="flex justify-between text-[10px] font-bold">
                  <span className="text-slate-500">Progresso de Abatimento</span>
                  <span className="text-blue-600">{Math.min(100, Math.round((completedGeraisHours / 180) * 100))}%</span>
                </div>
                <div className="w-full bg-slate-100 rounded-full h-2 overflow-hidden border border-slate-200">
                  <div
                    className="bg-gradient-to-r from-blue-500 to-emerald-500 h-full transition-all duration-300"
                    style={{ width: `${Math.min(100, (completedGeraisHours / 180) * 100)}%` }}
                  />
                </div>
              </div>

              <div className="space-y-2 max-h-[320px] overflow-y-auto pr-1 scrollbar-thin">
                {geraisDiscs.map((disc) => (
                  <div
                    key={disc.code}
                    className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3 transition hover:border-slate-300"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-xs font-bold text-blue-700">{disc.code}</span>
                        <h5 className="text-xs font-bold text-slate-900">{disc.name}</h5>
                      </div>
                      <div className="text-[10px] text-slate-500 mt-0.5">
                        {disc.workload}h • {disc.credits} Créditos
                      </div>
                    </div>

                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        onClick={() => onUpdateStatus(disc.code, 'concluida')}
                        className={`px-2.5 py-1 rounded-lg text-xs font-bold transition ${
                          disc.status === 'concluida'
                            ? 'bg-emerald-600 text-white shadow-xs'
                            : 'bg-white border border-slate-200 text-slate-600 hover:text-emerald-700 hover:bg-emerald-50'
                        }`}
                      >
                        ✓ Concluída
                      </button>
                      <button
                        onClick={() => onUpdateStatus(disc.code, 'em_andamento')}
                        className={`px-2.5 py-1 rounded-lg text-xs font-bold transition ${
                          disc.status === 'em_andamento'
                            ? 'bg-blue-600 text-white shadow-xs'
                            : 'bg-white border border-slate-200 text-slate-600 hover:text-blue-700 hover:bg-blue-50'
                        }`}
                      >
                        ⏱ Matriculada
                      </button>
                      <button
                        onClick={() => onUpdateStatus(disc.code, 'nao_cursada')}
                        className={`px-2.5 py-1 rounded-lg text-xs font-bold transition ${
                          disc.status === 'nao_cursada'
                            ? 'bg-slate-700 text-white shadow-xs'
                            : 'bg-white border border-slate-200 text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                        }`}
                      >
                        ○ Pendente
                      </button>

                      {onDeleteDiscipline && (
                        <button
                          onClick={() => onDeleteDiscipline(disc.code)}
                          title="Remover Optativa"
                          className="p-1 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition ml-1"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                ))}

                {geraisDiscs.length === 0 && (
                  <div className="text-center py-6 text-slate-400 text-xs border border-dashed border-slate-200 rounded-xl">
                    Nenhuma optativa geral cadastrada. Clique em "+ Adicionar Optativa" para incluir matérias do catálogo.
                  </div>
                )}
              </div>
            </div>

            {/* 2. Optativas de Humanidades e Ciências Sociais (Mínimo 30h • Pré: 1.500h) */}
            <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-4 shadow-xs hover:shadow-md transition">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <div className="flex items-center gap-3">
                  <div className="p-2.5 rounded-xl bg-indigo-50 text-indigo-600 border border-indigo-200">
                    <BookOpen className="w-6 h-6" />
                  </div>
                  <div>
                    <h4 className="text-base font-bold text-slate-900">Optativas de Humanidades</h4>
                    <div className="text-xs text-slate-500 mt-0.5">
                      Exigência UFU: Mínimo de 30 Horas (Pré: 1.500h)
                    </div>
                  </div>
                </div>

                <div className="text-right">
                  <span className="font-mono text-sm font-extrabold text-emerald-600">
                    {completedHumanasHours}h / 30h
                  </span>
                  <div className="text-[10px] text-slate-500">
                    {completedHumanasHours >= 30 ? (
                      <span className="text-emerald-600 font-bold">Meta Cumprida ✓</span>
                    ) : (
                      <span className="text-amber-600 font-bold">Faltam {remainingHumanasHours}h</span>
                    )}
                  </div>
                </div>
              </div>

              {/* Progress Bar */}
              <div className="space-y-1">
                <div className="flex justify-between text-[10px] font-bold">
                  <span className="text-slate-500">Progresso de Abatimento</span>
                  <span className="text-indigo-600">{Math.min(100, Math.round((completedHumanasHours / 30) * 100))}%</span>
                </div>
                <div className="w-full bg-slate-100 rounded-full h-2 overflow-hidden border border-slate-200">
                  <div
                    className="bg-gradient-to-r from-indigo-500 to-emerald-500 h-full transition-all duration-300"
                    style={{ width: `${Math.min(100, (completedHumanasHours / 30) * 100)}%` }}
                  />
                </div>
              </div>

              <div className="space-y-2 max-h-[320px] overflow-y-auto pr-1 scrollbar-thin">
                {humanasDiscs.map((disc) => (
                  <div
                    key={disc.code}
                    className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3 transition hover:border-slate-300"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-xs font-bold text-blue-700">{disc.code}</span>
                        <h5 className="text-xs font-bold text-slate-900">{disc.name}</h5>
                      </div>
                      <div className="text-[10px] text-slate-500 mt-0.5">
                        {disc.workload}h • {disc.credits} Créditos
                      </div>
                    </div>

                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        onClick={() => onUpdateStatus(disc.code, 'concluida')}
                        className={`px-2.5 py-1 rounded-lg text-xs font-bold transition ${
                          disc.status === 'concluida'
                            ? 'bg-emerald-600 text-white shadow-xs'
                            : 'bg-white border border-slate-200 text-slate-600 hover:text-emerald-700 hover:bg-emerald-50'
                        }`}
                      >
                        ✓ Concluída
                      </button>
                      <button
                        onClick={() => onUpdateStatus(disc.code, 'em_andamento')}
                        className={`px-2.5 py-1 rounded-lg text-xs font-bold transition ${
                          disc.status === 'em_andamento'
                            ? 'bg-blue-600 text-white shadow-xs'
                            : 'bg-white border border-slate-200 text-slate-600 hover:text-blue-700 hover:bg-blue-50'
                        }`}
                      >
                        ⏱ Matriculada
                      </button>
                      <button
                        onClick={() => onUpdateStatus(disc.code, 'nao_cursada')}
                        className={`px-2.5 py-1 rounded-lg text-xs font-bold transition ${
                          disc.status === 'nao_cursada'
                            ? 'bg-slate-700 text-white shadow-xs'
                            : 'bg-white border border-slate-200 text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                        }`}
                      >
                        ○ Pendente
                      </button>

                      {onDeleteDiscipline && (
                        <button
                          onClick={() => onDeleteDiscipline(disc.code)}
                          title="Remover Optativa"
                          className="p-1 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition ml-1"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                ))}

                {humanasDiscs.length === 0 && (
                  <div className="text-center py-6 text-slate-400 text-xs border border-dashed border-slate-200 rounded-xl">
                    Nenhuma optativa de humanidades cadastrada.
                  </div>
                )}
              </div>
            </div>

            {/* 3. Atividades Acadêmicas Complementares (90h - FEMEC42110) */}
            <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-4 flex flex-col justify-between shadow-xs hover:shadow-md transition">
              <div className="space-y-3">
                <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                  <div className="flex items-center gap-3">
                    <div className="p-2.5 rounded-xl bg-amber-50 text-amber-600 border border-amber-200">
                      <Sparkles className="w-6 h-6" />
                    </div>
                    <div>
                      <h4 className="text-base font-bold text-slate-900">Atividades Complementares</h4>
                      <div className="text-xs text-slate-500 mt-0.5">
                        FEMEC42110 • Exigência UFU: Mínimo de 90 Horas
                      </div>
                    </div>
                  </div>

                  <div className="text-right">
                    <span className="font-mono text-sm font-extrabold text-amber-600">
                      {totalCompActivityHours}h / 90h
                    </span>
                    <div className="text-[10px] text-slate-500">
                      {totalCompActivityHours >= 90 ? (
                        <span className="text-emerald-600 font-bold">Validado ✓</span>
                      ) : (
                        <span className="text-amber-600 font-bold">Faltam {Math.max(0, 90 - totalCompActivityHours)}h</span>
                      )}
                    </div>
                  </div>
                </div>

                {/* Progress Bar */}
                <div className="space-y-1">
                  <div className="flex justify-between text-[10px] font-bold">
                    <span className="text-slate-500">Progresso de Registro</span>
                    <span className="text-amber-600">{Math.min(100, Math.round((totalCompActivityHours / 90) * 100))}%</span>
                  </div>
                  <div className="w-full bg-slate-100 rounded-full h-2 overflow-hidden border border-slate-200">
                    <div
                      className="bg-gradient-to-r from-amber-500 to-emerald-500 h-full transition-all duration-300"
                      style={{ width: `${Math.min(100, (totalCompActivityHours / 90) * 100)}%` }}
                    />
                  </div>
                </div>

                {/* Logged Activities List */}
                <div className="space-y-2 max-h-[180px] overflow-y-auto pr-1 scrollbar-thin">
                  {complementaryActivities.map((act) => (
                    <div
                      key={act.id}
                      className="p-2.5 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between text-xs"
                    >
                      <div className="space-y-0.5">
                        <div className="font-bold text-slate-900 flex items-center gap-2">
                          <span>{act.title}</span>
                          <span className="px-1.5 py-0.5 bg-amber-100 text-amber-900 text-[9px] rounded border border-amber-200 font-mono">
                            {act.category}
                          </span>
                        </div>
                        <div className="text-[10px] text-slate-500">
                          {act.hours} Horas Registradas
                        </div>
                      </div>

                      <button
                        onClick={() => handleDeleteActivity(act.id)}
                        title="Remover Atividade"
                        className="p-1 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}

                  {complementaryActivities.length === 0 && (
                    <div className="text-center py-4 text-slate-400 text-xs border border-dashed border-slate-200 rounded-xl">
                      Nenhuma atividade registrada. Clique em "+ Atividade Complementar".
                    </div>
                  )}
                </div>
              </div>

              {/* Validation Action */}
              <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
                <div className="text-xs">
                  <span className="text-slate-400 block text-[10px]">Status no Histórico UFU:</span>
                  <span className="font-bold text-slate-800">
                    {complementarDisc?.status === 'concluida' ? 'FEMEC42110 - Concluída (90h)' : 'FEMEC42110 - Pendente'}
                  </span>
                </div>

                <button
                  onClick={() => onUpdateStatus('FEMEC42110', complementarDisc?.status === 'concluida' ? 'nao_cursada' : 'concluida')}
                  className={`px-4 py-2 rounded-xl text-xs font-bold border transition flex items-center gap-2 ${
                    complementarDisc?.status === 'concluida'
                      ? 'bg-emerald-600 text-white border-emerald-500 shadow-xs'
                      : 'bg-slate-100 text-slate-700 border-slate-300 hover:bg-slate-200'
                  }`}
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>{complementarDisc?.status === 'concluida' ? '90h Validadas no Histórico ✓' : 'Validar 90h Complementares'}</span>
                </button>
              </div>
            </div>

            {/* 4. Estágio Obrigatório (180h - FEMEC42120) */}
            <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-4 flex flex-col justify-between shadow-xs hover:shadow-md transition">
              <div className="space-y-3">
                <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                  <div className="flex items-center gap-3">
                    <div className="p-2.5 rounded-xl bg-emerald-50 text-emerald-600 border border-emerald-200">
                      <Briefcase className="w-6 h-6" />
                    </div>
                    <div>
                      <h4 className="text-base font-bold text-slate-900">Estágio Obrigatório</h4>
                      <div className="text-xs text-slate-500 mt-0.5">
                        FEMEC42120 • Exigência UFU: 180 Horas
                      </div>
                    </div>
                  </div>

                  <div className="text-right">
                    <span className="font-mono text-sm font-extrabold text-emerald-600">
                      {estagioDisc?.status === 'concluida' ? '180h / 180h' : estagioDisc?.status === 'em_andamento' ? '180h (Em curso)' : '0h / 180h'}
                    </span>
                    <div className="text-[10px] text-slate-500">
                      {estagioDisc?.status === 'concluida' ? (
                        <span className="text-emerald-600 font-bold">Meta Cumprida ✓</span>
                      ) : estagioDisc?.status === 'em_andamento' ? (
                        <span className="text-blue-600 font-bold">Matriculado ⏱</span>
                      ) : (
                        <span className="text-amber-600 font-bold">Pendente ○</span>
                      )}
                    </div>
                  </div>
                </div>

                {/* Progress Bar */}
                <div className="space-y-1">
                  <div className="flex justify-between text-[10px] font-bold">
                    <span className="text-slate-500">Progresso do Estágio</span>
                    <span className="text-emerald-600">
                      {estagioDisc?.status === 'concluida' ? '100%' : estagioDisc?.status === 'em_andamento' ? '50%' : '0%'}
                    </span>
                  </div>
                  <div className="w-full bg-slate-100 rounded-full h-2 overflow-hidden border border-slate-200">
                    <div
                      className="bg-gradient-to-r from-emerald-500 to-teal-500 h-full transition-all duration-300"
                      style={{
                        width: estagioDisc?.status === 'concluida' ? '100%' : estagioDisc?.status === 'em_andamento' ? '50%' : '0%',
                      }}
                    />
                  </div>
                </div>

                {/* Card Item Info */}
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs font-bold text-blue-700">FEMEC42120</span>
                    <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold border ${
                      estagioDisc?.status === 'concluida'
                        ? 'bg-emerald-100 text-emerald-800 border-emerald-300'
                        : estagioDisc?.status === 'em_andamento'
                        ? 'bg-blue-100 text-blue-800 border-blue-300'
                        : 'bg-slate-200 text-slate-700 border-slate-300'
                    }`}>
                      {estagioDisc?.status === 'concluida' ? 'Concluído' : estagioDisc?.status === 'em_andamento' ? 'Em Andamento' : 'Pendente'}
                    </span>
                  </div>

                  <h5 className="text-xs font-bold text-slate-900">
                    Estágio Curricular Obrigatório em Mecatrônica
                  </h5>

                  <p className="text-[10px] text-slate-500 leading-relaxed">
                    Atividade prática profissional externa supervisionada. Requisito mínimo de integralização: 2.700 horas cumpridas na graduação.
                  </p>
                </div>
              </div>

              {/* Status Action Buttons */}
              <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                <span className="text-[10px] font-bold text-slate-500">Alterar Status:</span>
                <div className="flex items-center gap-1">
                  <button
                    onClick={() => onUpdateStatus('FEMEC42120', 'concluida')}
                    className={`px-2.5 py-1 rounded-lg text-xs font-bold transition ${
                      estagioDisc?.status === 'concluida'
                        ? 'bg-emerald-600 text-white shadow-xs'
                        : 'bg-white text-slate-600 hover:text-emerald-700 hover:bg-emerald-50 border border-slate-200'
                    }`}
                  >
                    ✓ Concluído
                  </button>
                  <button
                    onClick={() => onUpdateStatus('FEMEC42120', 'em_andamento')}
                    className={`px-2.5 py-1 rounded-lg text-xs font-bold transition ${
                      estagioDisc?.status === 'em_andamento'
                        ? 'bg-blue-600 text-white shadow-xs'
                        : 'bg-white text-slate-600 hover:text-blue-700 hover:bg-blue-50 border border-slate-200'
                    }`}
                  >
                    ⏱ Matriculado
                  </button>
                  <button
                    onClick={() => onUpdateStatus('FEMEC42120', 'nao_cursada')}
                    className={`px-2.5 py-1 rounded-lg text-xs font-bold transition ${
                      estagioDisc?.status === 'nao_cursada'
                        ? 'bg-slate-700 text-white shadow-xs'
                        : 'bg-white text-slate-600 hover:text-slate-900 hover:bg-slate-100 border border-slate-200'
                    }`}
                  >
                    ○ Pendente
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
