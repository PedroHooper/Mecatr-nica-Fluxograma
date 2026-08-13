import React, { useState, useEffect } from 'react';
import {
  Zap,
  Briefcase,
  Clock,
  CheckCircle2,
  AlertTriangle,
  Sliders,
  Calendar,
  Sparkles,
  ArrowRight,
  ShieldCheck,
  Award,
  Layers,
  Upload,
  FileText,
  Image as ImageIcon,
  Loader2,
  Trophy,
  Bike,
  Building2,
  X,
  RotateCw,
  FolderOpen,
} from 'lucide-react';
import { Discipline, InternshipConfig, ScheduleCombination } from '../types';
import { generateOptimalCombinations, getDayName } from '../utils/scheduleOptimizer';

interface ScheduleOptimizerProps {
  disciplines: Discipline[];
  internshipConfig: InternshipConfig;
  onUpdateInternshipConfig: (config: InternshipConfig) => void;
  onApplyCombinationToCalendar: (combination: ScheduleCombination) => void;
  onToggleNoAttendance?: (code: string) => void;
}

export const ScheduleOptimizer: React.FC<ScheduleOptimizerProps> = ({
  disciplines,
  internshipConfig,
  onUpdateInternshipConfig,
  onApplyCombinationToCalendar,
  onToggleNoAttendance,
}) => {
  const [config, setConfig] = useState<InternshipConfig>(internshipConfig);
  const [rankedCombinations, setRankedCombinations] = useState<ScheduleCombination[]>([]);
  const [selectedCombId, setSelectedCombId] = useState<string | null>(null);

  // AI Evaluation State for External Options (Text / Image)
  const [activeTab, setActiveTab] = useState<'algorithmic' | 'external_ai'>('algorithmic');
  const [textOptionsInput, setTextOptionsInput] = useState<string>('');
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [isEvaluatingAi, setIsEvaluatingAi] = useState<boolean>(false);
  const [aiRankingOutput, setAiRankingOutput] = useState<string | null>(null);
  const [aiErrorMsg, setAiErrorMsg] = useState<string | null>(null);

  // Generate combinations whenever config or disciplines change
  useEffect(() => {
    const results = generateOptimalCombinations(disciplines, config);
    setRankedCombinations(results);
    if (results.length > 0 && !selectedCombId) {
      setSelectedCombId(results[0].id);
    }
  }, [disciplines, config]);

  const handlePeriodTypeChange = (type: InternshipConfig['periodType']) => {
    let start = '07:00';
    let end = '12:00';
    let hours = 5;
    let isIntercalated = config.isIntercalated;
    let minBlock = config.minIntercalatedBlockHours || 3;

    if (type === 'morning') {
      start = '07:00';
      end = '12:00';
      hours = 5;
      isIntercalated = false;
    } else if (type === 'afternoon') {
      start = '12:00';
      end = '18:00';
      hours = 6;
      isIntercalated = false;
    } else if (type === 'night') {
      start = '18:00';
      end = '22:00';
      hours = 4;
      isIntercalated = false;
    } else if (type === 'flexible') {
      start = '07:00';
      end = '19:00';
      hours = 6;
      isIntercalated = true;
      minBlock = 3;
    }

    const updated: InternshipConfig = {
      ...config,
      periodType: type,
      startHour: start,
      endHour: end,
      dailyHours: hours,
      isIntercalated,
      minIntercalatedBlockHours: minBlock,
    };
    setConfig(updated);
    onUpdateInternshipConfig(updated);
  };

  const handleLoadSavedSchedulesFromLocalStorage = () => {
    try {
      const raw = localStorage.getItem('gc_saved_schedules');
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed) && parsed.length > 0) {
          const formatted = parsed
            .map((s: any, idx: number) => {
              const itemsStr = (s.items || [])
                .map((it: any) => `[${it.disciplineCode}] ${it.turmaName || ''}`)
                .join(', ');
              return `Opção ${idx + 1}: "${s.name || 'Grade Salva'}"\nDisciplinas: ${itemsStr}`;
            })
            .join('\n\n');
          setTextOptionsInput(formatted);
          setAiErrorMsg(null);
          return;
        }
      }
    } catch (e) {
      console.error('Error reading saved schedules:', e);
    }
    // Fallback if no saved schedules in localStorage
    handleLoadExampleGradesScreenshot();
  };

  const handleLoadExampleGradesScreenshot = () => {
    const exampleText = `Opção 1: "Grade (8 matérias) - 12/08/2026 gemini"
Disciplinas: [FEMEC42072] Turma V, [FEMEC41061] Turma V, [FACOM49060] Turma V, [FEMEC41060] Turma V, [FEMEC41070] Turma V, [FEMEC42083] Turma V, [FEELT49081] Turma V, [FADIR49112]

Opção 2: "Grade (9 matérias) - 12/08/2026 loucura 2"
Disciplinas: [FEMEC42072] Turma V, [FEMEC41061] Turma V, [FEELT49040] Turma V, [FEMEC41080] Turma V, [FACOM49060] Turma V, [FEMEC41060] Turma V, [FEMEC41070] Turma V, [FEELT49081] Turma V, [FADIR49112]

Opção 3: "Grade (9 matérias) - 12/08/2026 loucura"
Disciplinas: [FEMEC42072] Turma V, [FACOM49060] Turma V, [FEMEC41060] Turma V, [FEELT49070] Turma V, [FEMEC41070] Turma V, [FEELT49080] Turma V, [FEMEC42083] Turma V, [FEELT49081] Turma V, [FADIR49112]

Opção 4: "Grade (8 matérias) - 12/08/2026"
Disciplinas: [FEMEC42072] Turma V, [FEMEC31050] Turma V, [FEMEC41061] Turma V, [FEMEC41080] Turma V, [FEMEC41060] Turma V, [FEMEC41070] Turma V, [FEELT49080] Turma V, [FADIR49112]`;

    setTextOptionsInput(exampleText);
    setAiErrorMsg(null);
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setImageFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleEvaluateExternalSchedules = async () => {
    if (!textOptionsInput.trim() && !imagePreview) {
      setAiErrorMsg('Cole o texto das opções ou selecione uma imagem com as grades horárias.');
      return;
    }

    setAiErrorMsg(null);
    setIsEvaluatingAi(true);
    setAiRankingOutput(null);

    try {
      const res = await fetch('/api/evaluate-schedules', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          textOptions: textOptionsInput,
          imageBase64: imagePreview,
          imageMimeType: imageFile?.type || 'image/png',
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || data.details || 'Erro ao avaliar as grades.');
      }

      setAiRankingOutput(data.rankingMarkdown);
    } catch (err: any) {
      setAiErrorMsg(err.message || 'Falha na comunicação com o avaliador de IA.');
    } finally {
      setIsEvaluatingAi(false);
    }
  };

  const selectedCombination = rankedCombinations.find((c) => c.id === selectedCombId) || rankedCombinations[0];

  return (
    <div className="space-y-6">
      {/* Module Title Banner & Mode Switch */}
      <div className="bg-gradient-to-r from-blue-700 via-indigo-700 to-blue-800 border border-blue-600 rounded-2xl p-6 shadow-md text-white relative overflow-hidden space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 relative z-10">
          <div>
            <div className="flex items-center gap-2 text-blue-200 text-xs font-semibold uppercase tracking-wider mb-1">
              <Building2 className="w-4 h-4 text-amber-300" />
              <span>Otimizador de Estágio • Engenharia Mecatrônica UFU ↔ MBRF</span>
            </div>
            <h2 className="text-2xl font-bold text-white">
              Conciliação Santa Mônica ↔ Obras e Projetos MBRF
            </h2>
            <p className="text-xs text-blue-100 mt-1 max-w-xl">
              Análise logística priorizando <strong>1. Tempo Contínuo MBRF</strong>, <strong>2. Volume de Matérias</strong> e <strong>3. Minimização do Deslocamento de Moto</strong> (Santa Mônica ↔ Fábrica).
            </p>
          </div>

          {/* Mode Switcher Tabs */}
          <div className="flex bg-blue-950/50 p-1.5 rounded-xl border border-blue-500/40 shrink-0">
            <button
              onClick={() => setActiveTab('algorithmic')}
              className={`px-4 py-2 rounded-lg text-xs font-bold transition flex items-center gap-2 ${
                activeTab === 'algorithmic'
                  ? 'bg-white text-blue-900 shadow-md font-extrabold'
                  : 'text-blue-100 hover:text-white'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Catálogo Ativo UFU ({rankedCombinations.length})</span>
            </button>

            <button
              onClick={() => setActiveTab('external_ai')}
              className={`px-4 py-2 rounded-lg text-xs font-bold transition flex items-center gap-2 ${
                activeTab === 'external_ai'
                  ? 'bg-amber-400 text-slate-950 shadow-md font-black'
                  : 'text-blue-100 hover:text-white'
              }`}
            >
              <Trophy className="w-3.5 h-3.5" />
              <span>Avaliador de Opções (Texto/Imagem)</span>
            </button>
          </div>
        </div>

        {/* Priority Rules Bar */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-3 border-t border-blue-500/40 text-xs text-blue-100">
          <div className="flex items-center gap-2 bg-blue-950/30 p-2.5 rounded-xl border border-blue-400/30">
            <Clock className="w-4 h-4 text-emerald-300 shrink-0" />
            <div>
              <strong className="text-emerald-200 block text-[11px] uppercase">Critério 1 (Peso Máximo)</strong>
              <span>Turno contínuo sem interrupções (manhãs/tardes/dias livres MBRF).</span>
            </div>
          </div>

          <div className="flex items-center gap-2 bg-blue-950/30 p-2.5 rounded-xl border border-blue-400/30">
            <Award className="w-4 h-4 text-sky-300 shrink-0" />
            <div>
              <strong className="text-sky-200 block text-[11px] uppercase">Critério 2 (Peso Alto)</strong>
              <span>Volume de disciplinas para acelerar a formação em Mecatrônica.</span>
            </div>
          </div>

          <div className="flex items-center gap-2 bg-blue-950/30 p-2.5 rounded-xl border border-blue-400/30">
            <Bike className="w-4 h-4 text-amber-300 shrink-0" />
            <div>
              <strong className="text-amber-200 block text-[11px] uppercase">Critério 3 (Peso Médio)</strong>
              <span>Sem janelas/grades picotadas (minimiza moto Santa Mônica ↔ MBRF).</span>
            </div>
          </div>
        </div>
      </div>

      {/* EXTERNAL AI EVALUATOR TAB (Text or Image options) */}
      {activeTab === 'external_ai' && (
        <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs space-y-6 animate-in fade-in">
          {/* Estágio Obrigatório Notice Banner */}
          <div className="bg-amber-50 border border-amber-200 rounded-xl p-3.5 flex items-start gap-3">
            <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
            <div className="text-xs text-amber-900 leading-relaxed">
              <strong className="text-amber-900 font-bold block mb-0.5">Regra do Estágio Obrigatório (2.700h):</strong>
              Como você ainda não atingiu o requisito de 2.700h concluídas, a disciplina de <strong>Estágio Obrigatório (FEMEC42120)</strong> está bloqueada e não será sugerida. A análise da IA foca 100% no aperfeiçoamento e conciliação do seu <strong>Estágio Não Obrigatório / Prático na MBRF (Obras e Projetos)</strong>.
            </div>
          </div>

          <div className="border-b border-slate-100 pb-4">
            <h3 className="text-base font-extrabold text-slate-900 flex items-center gap-2">
              <Trophy className="w-5 h-5 text-amber-500" />
              <span>Avaliador e Ranqueador de Opções de Grades (Texto ou Imagem)</span>
            </h3>
            <p className="text-xs text-slate-500 mt-1">
              Cole opções de horários ou utilize as opções salvas para que a inteligência artificial analise e ranqueie do 1º lugar ao pior conforme o pódio oficial MBRF.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Input Form Column */}
            <div className="space-y-4">
              {/* Quick Load Action Buttons */}
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={handleLoadSavedSchedulesFromLocalStorage}
                  className="px-3 py-1.5 bg-blue-50 hover:bg-blue-100 text-blue-700 border border-blue-200 rounded-lg text-xs font-semibold transition flex items-center gap-1.5 shadow-xs"
                >
                  <FolderOpen className="w-3.5 h-3.5 text-blue-600" />
                  <span>Puxar Grades Salvas do Histórico</span>
                </button>
                <button
                  type="button"
                  onClick={handleLoadExampleGradesScreenshot}
                  className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200 rounded-lg text-xs font-semibold transition flex items-center gap-1.5 shadow-xs"
                >
                  <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                  <span>Carregar Exemplo do Print (Loucura 1, 2, Gemini)</span>
                </button>
              </div>

              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1.5 flex items-center justify-between">
                  <span className="flex items-center gap-1.5">
                    <FileText className="w-3.5 h-3.5 text-blue-600" />
                    Opções de Grades em Texto
                  </span>
                  <span className="text-[10px] text-slate-400 font-normal">Insira nomes e matérias</span>
                </label>
                <textarea
                  rows={7}
                  value={textOptionsInput}
                  onChange={(e) => setTextOptionsInput(e.target.value)}
                  placeholder={`Insira aqui as opções de grade. Exemplo:\n\nOpção 1: "Grade (8 matérias) - 12/08/2026 gemini"\nDisciplinas: [FEMEC42072] Turma V, [FEMEC41061] Turma V, [FACOM49060] Turma V...`}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-xs text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-amber-500 font-mono"
                />
              </div>

              {/* Image Upload Area */}
              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1.5 flex items-center gap-1.5">
                  <ImageIcon className="w-3.5 h-3.5 text-amber-500" />
                  Foto ou Print da Grade Horária (Opcional)
                </label>
                <div className="border-2 border-dashed border-slate-200 hover:border-amber-500/80 rounded-xl p-4 bg-slate-50/60 text-center cursor-pointer transition relative">
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImageChange}
                    className="absolute inset-0 opacity-0 cursor-pointer w-full h-full"
                  />
                  {imagePreview ? (
                    <div className="space-y-2 relative">
                      <img
                        src={imagePreview}
                        alt="Preview"
                        className="max-h-36 mx-auto rounded-lg border border-slate-200 object-contain shadow-xs"
                      />
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setImageFile(null);
                          setImagePreview(null);
                        }}
                        className="text-xs text-rose-600 hover:underline flex items-center justify-center gap-1 mx-auto font-bold"
                      >
                        <X className="w-3.5 h-3.5" />
                        Remover imagem
                      </button>
                    </div>
                  ) : (
                    <div className="space-y-1 py-2">
                      <Upload className="w-6 h-6 text-slate-400 mx-auto" />
                      <p className="text-xs text-slate-700 font-medium">
                        Clique para anexar ou arraste o print da grade horária
                      </p>
                      <p className="text-[10px] text-slate-400">PNG, JPG, WEBP até 10MB</p>
                    </div>
                  )}
                </div>
              </div>

              {aiErrorMsg && (
                <div className="bg-rose-50 border border-rose-200 text-rose-800 p-3 rounded-xl text-xs flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" />
                  <span>{aiErrorMsg}</span>
                </div>
              )}

              <div className="flex gap-2">
                <button
                  onClick={handleEvaluateExternalSchedules}
                  disabled={isEvaluatingAi}
                  className="flex-1 py-3 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs uppercase tracking-wider transition flex items-center justify-center gap-2 shadow-sm disabled:opacity-50"
                >
                  {isEvaluatingAi ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Avaliando Critérios MBRF...</span>
                    </>
                  ) : (
                    <>
                      <Trophy className="w-4 h-4" />
                      <span>Ranquear e Gerar Pódio com IA</span>
                    </>
                  )}
                </button>

                {aiRankingOutput && (
                  <button
                    onClick={handleEvaluateExternalSchedules}
                    disabled={isEvaluatingAi}
                    title="Recarregar / Reavaliar com IA"
                    className="px-4 py-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 border border-slate-200 text-xs font-bold transition flex items-center gap-2 shadow-xs disabled:opacity-50"
                  >
                    <RotateCw className={`w-4 h-4 text-amber-600 ${isEvaluatingAi ? 'animate-spin' : ''}`} />
                    <span className="hidden sm:inline">Refresh IA</span>
                  </button>
                )}
              </div>
            </div>

            {/* Results Output Column */}
            <div className="bg-slate-50 border border-slate-200 rounded-xl p-5 space-y-4 max-h-[550px] overflow-y-auto">
              <div className="flex items-center justify-between border-b border-slate-200 pb-2">
                <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center gap-2">
                  <Award className="w-4 h-4 text-amber-600" />
                  Pódio Ranqueado (Resultado)
                </h4>
                {aiRankingOutput && (
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={handleEvaluateExternalSchedules}
                      disabled={isEvaluatingAi}
                      className="text-[10px] px-2 py-1 rounded bg-amber-100 text-amber-800 hover:bg-amber-200 border border-amber-300 font-bold transition flex items-center gap-1"
                    >
                      <RotateCw className={`w-3 h-3 ${isEvaluatingAi ? 'animate-spin' : ''}`} />
                      <span>Reavaliar / Refresh</span>
                    </button>
                  </div>
                )}
              </div>

              {aiRankingOutput ? (
                <div className="prose prose-xs max-w-none space-y-3 text-slate-800 text-xs leading-relaxed whitespace-pre-wrap font-sans">
                  {aiRankingOutput}
                </div>
              ) : (
                <div className="py-16 text-center space-y-3 text-slate-400">
                  <Trophy className="w-10 h-10 mx-auto text-slate-300" />
                  <p className="text-xs text-slate-600 font-semibold">Nenhum resultado gerado ainda.</p>
                  <p className="text-[11px] text-slate-400 max-w-xs mx-auto">
                    Clique em <strong>"Puxar Grades Salvas do Histórico"</strong> ou <strong>"Carregar Exemplo"</strong> e depois em <strong>"Ranquear e Gerar Pódio com IA"</strong>.
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ALGORITHMIC CATALOG TAB */}
      {activeTab === 'algorithmic' && (
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Form: Internship Preferences */}
        <div className="lg:col-span-4 space-y-6">
          <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs space-y-4">
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2 border-b border-slate-100 pb-3">
              <Briefcase className="w-4 h-4 text-blue-600" />
              <span>Configurações do Estágio na MBRF</span>
            </h3>

            {/* Shift Preset */}
            <div>
              <label className="text-xs font-semibold text-slate-700 block mb-2">
                Turno do Estágio
              </label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => handlePeriodTypeChange('morning')}
                  className={`p-2.5 rounded-xl border text-xs font-semibold transition flex flex-col items-center gap-1 ${
                    config.periodType === 'morning' && !config.isIntercalated
                      ? 'bg-blue-600 text-white border-blue-600 shadow-xs'
                      : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  <span>Manhã</span>
                  <span className="text-[10px] font-mono font-normal opacity-80">07:00 - 12:00</span>
                </button>

                <button
                  type="button"
                  onClick={() => handlePeriodTypeChange('afternoon')}
                  className={`p-2.5 rounded-xl border text-xs font-semibold transition flex flex-col items-center gap-1 ${
                    config.periodType === 'afternoon' && !config.isIntercalated
                      ? 'bg-blue-600 text-white border-blue-600 shadow-xs'
                      : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  <span>Tarde</span>
                  <span className="text-[10px] font-mono font-normal opacity-80">12:00 - 18:00</span>
                </button>

                <button
                  type="button"
                  onClick={() => handlePeriodTypeChange('night')}
                  className={`p-2.5 rounded-xl border text-xs font-semibold transition flex flex-col items-center gap-1 ${
                    config.periodType === 'night' && !config.isIntercalated
                      ? 'bg-blue-600 text-white border-blue-600 shadow-xs'
                      : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  <span>Noturno</span>
                  <span className="text-[10px] font-mono font-normal opacity-80">18:00 - 22:00</span>
                </button>

                <button
                  type="button"
                  onClick={() => handlePeriodTypeChange('flexible')}
                  className={`p-2.5 rounded-xl border text-xs font-semibold transition flex flex-col items-center gap-1 ${
                    config.periodType === 'flexible' || config.isIntercalated
                      ? 'bg-emerald-600 text-white border-emerald-600 shadow-xs'
                      : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  <span>Intercalado / Flexível</span>
                  <span className="text-[10px] font-mono font-normal opacity-80">Fracionar janelas</span>
                </button>
              </div>
            </div>

            {/* Intercalated Toggle Option */}
            <div className="bg-slate-50 border border-slate-200 rounded-xl p-3.5 space-y-3">
              <label className="flex items-center justify-between cursor-pointer">
                <div>
                  <span className="text-xs font-semibold text-slate-800 block">
                    Permitir Estágio Intercalado / Flexível
                  </span>
                  <span className="text-[10px] text-emerald-700 font-medium">
                    (Sem necessidade de 6h diretas)
                  </span>
                </div>
                <input
                  type="checkbox"
                  checked={!!config.isIntercalated}
                  onChange={(e) => {
                    const updated: InternshipConfig = {
                      ...config,
                      isIntercalated: e.target.checked,
                      periodType: e.target.checked ? 'flexible' : config.periodType,
                      minIntercalatedBlockHours: config.minIntercalatedBlockHours || 3,
                    };
                    setConfig(updated);
                    onUpdateInternshipConfig(updated);
                  }}
                  className="w-4 h-4 rounded text-emerald-600 focus:ring-emerald-500 bg-white border-slate-300"
                />
              </label>

              {config.isIntercalated && (
                <div className="pt-2 border-t border-slate-200 space-y-2">
                  <label className="text-[11px] font-semibold text-slate-700 block">
                    Mínimo de Horas por Bloco Intercalado
                  </label>
                  <div className="grid grid-cols-3 gap-1.5">
                    {[3, 4, 5].map((hours) => (
                      <button
                        key={hours}
                        type="button"
                        onClick={() => {
                          const updated: InternshipConfig = {
                            ...config,
                            minIntercalatedBlockHours: hours,
                          };
                          setConfig(updated);
                          onUpdateInternshipConfig(updated);
                        }}
                        className={`py-1.5 px-2 rounded-lg text-xs font-bold border transition ${
                          (config.minIntercalatedBlockHours || 3) === hours
                            ? 'bg-emerald-600 text-white border-emerald-600 shadow-xs'
                            : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100'
                        }`}
                      >
                        {hours}h Mínimo
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Start and End hour */}
            <div className="grid grid-cols-2 gap-3 pt-2">
              <div>
                <label className="text-xs text-slate-500 block mb-1 font-medium">Início Estágio</label>
                <input
                  type="time"
                  value={config.startHour}
                  onChange={(e) => {
                    const updated = { ...config, startHour: e.target.value };
                    setConfig(updated);
                    onUpdateInternshipConfig(updated);
                  }}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-1.5 text-xs text-slate-900 font-mono focus:outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <label className="text-xs text-slate-500 block mb-1 font-medium">Fim Estágio</label>
                <input
                  type="time"
                  value={config.endHour}
                  onChange={(e) => {
                    const updated = { ...config, endHour: e.target.value };
                    setConfig(updated);
                    onUpdateInternshipConfig(updated);
                  }}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-1.5 text-xs text-slate-900 font-mono focus:outline-none focus:border-blue-500"
                />
              </div>
            </div>

            {/* Max Disciplines */}
            <div className="pt-2">
              <div className="flex items-center justify-between text-xs mb-1">
                <span className="text-slate-700 font-semibold">Máximo de Disciplinas por Semestre</span>
                <span className="font-bold font-mono text-blue-600">{config.maxDisciplines} matérias</span>
              </div>
              <input
                type="range"
                min="2"
                max="7"
                value={config.maxDisciplines}
                onChange={(e) => {
                  const updated = { ...config, maxDisciplines: parseInt(e.target.value, 10) };
                  setConfig(updated);
                  onUpdateInternshipConfig(updated);
                }}
                className="w-full accent-blue-600 cursor-pointer"
              />
            </div>
          </div>

          {/* Fast Toggle: Professores que Não Fazem Chamada (Matérias Fantasmas) */}
          {onToggleNoAttendance && (
            <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs space-y-3">
              <div className="flex items-center justify-between border-b border-slate-100 pb-2.5">
                <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-amber-600" />
                  <span>Matérias Fantasmas (Sem Chamada)</span>
                </h3>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-50 text-amber-800 border border-amber-200">
                  {disciplines.filter((d) => d.noAttendance).length} liberadas
                </span>
              </div>
              <p className="text-[11px] text-slate-500 leading-relaxed">
                Marque as disciplinas sem presença cobrada pelo professor. Os horários delas serão contabilizados como <strong>TEMPO LIVRE</strong> para estagiar na MBRF!
              </p>

              <div className="space-y-1.5 max-h-48 overflow-y-auto pr-1 scrollbar-thin">
                {disciplines
                  .filter((d) => d.status !== 'concluida')
                  .slice(0, 20)
                  .map((d) => (
                    <label
                      key={d.code}
                      className={`flex items-center justify-between p-2 rounded-xl border text-xs cursor-pointer transition ${
                        d.noAttendance
                          ? 'bg-amber-50 border-amber-200 text-amber-900'
                          : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
                      }`}
                    >
                      <div className="flex items-center gap-2 truncate pr-2">
                        <input
                          type="checkbox"
                          checked={d.noAttendance || false}
                          onChange={() => onToggleNoAttendance(d.code)}
                          className="w-3.5 h-3.5 rounded text-amber-600 focus:ring-amber-500 bg-white border-slate-300"
                        />
                        <span className="font-mono text-[10px] text-blue-600 font-bold">{d.code}</span>
                        <span className="truncate text-[11px] font-medium">{d.name}</span>
                      </div>
                      {d.noAttendance && (
                        <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-amber-100 text-amber-800 shrink-0 border border-amber-200">
                          Sem Chamada
                        </span>
                      )}
                    </label>
                  ))}
              </div>
            </div>
          )}
        </div>

        {/* Right Output: Ranked Combinations (Pódio) */}
        <div className="lg:col-span-8 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <Trophy className="w-5 h-5 text-amber-500" />
              <span>Pódio de Grades Otimizadas (Resultado)</span>
            </h3>
            <span className="text-xs text-slate-500">
              {rankedCombinations.length} combinações avaliadas
            </span>
          </div>

          {rankedCombinations.length === 0 ? (
            <div className="bg-white border border-slate-200 rounded-2xl p-8 text-center space-y-3 shadow-xs">
              <AlertTriangle className="w-8 h-8 text-amber-500 mx-auto" />
              <h4 className="text-base font-bold text-slate-900">Nenhuma combinação compatível encontrada</h4>
              <p className="text-xs text-slate-500 max-w-md mx-auto">
                Tente alterar a janela do estágio ({config.startHour} às {config.endHour}) ou marcar matérias "Sem Chamada".
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {rankedCombinations.map((comb) => {
                const isSelected = selectedCombId === comb.id;
                const medalSymbol =
                  comb.rank === 1 ? '🏆 1º Lugar' : comb.rank === 2 ? '🥈 2º Lugar' : comb.rank === 3 ? '🥉 3º Lugar' : `${comb.rank}º Lugar`;

                return (
                  <div
                    key={comb.id}
                    onClick={() => setSelectedCombId(comb.id)}
                    className={`bg-white border rounded-2xl p-5 cursor-pointer transition-all space-y-4 ${
                      isSelected
                        ? 'border-amber-400 shadow-md ring-2 ring-amber-400/20'
                        : 'border-slate-200 hover:border-slate-300 shadow-xs'
                    }`}
                  >
                    {/* Header Row */}
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-3">
                      <div className="flex items-center gap-3">
                        <div
                          className={`px-3 py-1.5 rounded-xl font-extrabold text-xs flex items-center gap-1.5 shadow-xs shrink-0 ${
                            comb.rank === 1
                              ? 'bg-amber-400 text-slate-950 font-black'
                              : comb.rank === 2
                              ? 'bg-slate-200 text-slate-800'
                              : comb.rank === 3
                              ? 'bg-amber-100 text-amber-900 border border-amber-200'
                              : 'bg-slate-100 text-slate-700'
                          }`}
                        >
                          {medalSymbol}
                        </div>

                        <div>
                          <h4 className="text-sm font-extrabold text-slate-900">
                            {comb.podiumTitle || `Grade #${comb.rank}`}
                          </h4>
                          <span className="text-[11px] text-slate-500">
                            {comb.totalDisciplines} matérias • {comb.totalCredits} créditos • Mecatrônica UFU
                          </span>
                        </div>
                      </div>

                      {/* Score and Apply button */}
                      <div className="flex items-center gap-3 shrink-0">
                        <div className="text-right">
                          <div className="text-[9px] text-slate-400 uppercase font-bold">Aproveitamento</div>
                          <div className="text-base font-black text-amber-600 font-mono">{comb.score}%</div>
                        </div>

                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            onApplyCombinationToCalendar(comb);
                          }}
                          className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-extrabold shadow-xs transition flex items-center gap-1.5"
                        >
                          <span>Aplicar ao Calendário</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    {/* Pros and Cons Bullet Points */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3 bg-slate-50 p-3.5 rounded-xl border border-slate-200 text-xs">
                      {/* Pros */}
                      <div className="space-y-1.5">
                        <span className="text-[11px] font-bold text-emerald-700 uppercase tracking-wider block">
                          🚀 Prós Logísticos:
                        </span>
                        <ul className="space-y-1 text-slate-700">
                          {comb.prosLogisticos?.map((pro, idx) => (
                            <li key={idx} className="flex items-start gap-1.5">
                              <span className="text-emerald-600">•</span>
                              <span>{pro}</span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      {/* Cons */}
                      <div className="space-y-1.5">
                        <span className="text-[11px] font-bold text-amber-700 uppercase tracking-wider block">
                          ⚠️ Observações / Contras Logísticos:
                        </span>
                        <ul className="space-y-1 text-slate-700">
                          {comb.contrasLogisticos && comb.contrasLogisticos.length > 0 ? (
                            comb.contrasLogisticos.map((con, idx) => (
                              <li key={idx} className="flex items-start gap-1.5">
                                <span className="text-amber-600">•</span>
                                <span>{con}</span>
                              </li>
                            ))
                          ) : (
                            <li className="text-slate-400 italic">• Nenhum contra logístico relevante identificado.</li>
                          )}
                        </ul>
                      </div>
                    </div>

                    {/* Detailed Criteria Assessment */}
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs">
                      <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200 space-y-0.5">
                        <span className="text-[10px] font-bold text-emerald-700 uppercase block">
                          ⏱️ Tempo Contínuo MBRF:
                        </span>
                        <p className="text-[11px] text-slate-800 font-medium">
                          {comb.freeBlocksDescription || `${comb.continuousFreeHours}h contínuas`}
                        </p>
                      </div>

                      <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200 space-y-0.5">
                        <span className="text-[10px] font-bold text-blue-700 uppercase block">
                          📚 Volume de Matérias:
                        </span>
                        <p className="text-[11px] text-slate-800 font-medium">
                          {comb.totalDisciplines} disciplinas / {comb.totalCredits} cr
                        </p>
                      </div>

                      <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200 space-y-0.5">
                        <span className="text-[10px] font-bold text-amber-700 uppercase block">
                          🏍️ Deslocamento de Moto:
                        </span>
                        <p className="text-[11px] text-slate-800 font-medium">
                          {comb.commuteAssessment || `${comb.commuteDays} dias com idas à UFU`}
                        </p>
                      </div>
                    </div>

                    {/* Selected Class Slots Breakdown */}
                    <div className="pt-2 border-t border-slate-100">
                      <div className="text-[11px] font-bold text-slate-500 uppercase mb-2">
                        Disciplinas Selecionadas nesta Opção:
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {comb.selectedClasses.map((sel) => (
                          <div key={sel.disciplineCode} className="p-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs">
                            <div className="font-bold text-slate-900 flex items-center justify-between">
                              <div className="flex items-center gap-1.5">
                                <span className="text-blue-600 font-mono">[{sel.disciplineCode}]</span>
                                {sel.noAttendance && (
                                  <span className="px-1.5 py-0.5 rounded text-[9px] bg-amber-100 text-amber-800 border border-amber-200 font-bold">
                                    Sem Chamada
                                  </span>
                                )}
                              </div>
                              <span className="text-[10px] text-amber-700 font-bold">{sel.theoryCode} {sel.practicalCode ? `+ ${sel.practicalCode}` : ''}</span>
                            </div>
                            <div className="text-slate-600 text-[11px] truncate mt-0.5">{sel.disciplineName}</div>
                            <div className="text-[10px] text-slate-500 font-mono mt-1">
                              {sel.slots.map((s) => `${getDayName(s.day).slice(0, 3)} ${s.start}-${s.end}`).join(' • ')}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
      )}
    </div>
  );
};
