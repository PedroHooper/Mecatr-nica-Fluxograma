import React from 'react';
import {
  X,
  CheckCircle2,
  Clock,
  BookOpen,
  User,
  MapPin,
  Lock,
  Unlock,
  ArrowRight,
  Sparkles,
} from 'lucide-react';
import { Discipline, DisciplineStatus } from '../types';
import { getDayName } from '../utils/scheduleOptimizer';

interface DisciplineModalProps {
  discipline: Discipline | null;
  allDisciplines: Discipline[];
  onClose: () => void;
  onUpdateStatus: (code: string, newStatus: DisciplineStatus) => void;
  onToggleNoAttendance?: (code: string) => void;
  onSelectDiscipline: (discipline: Discipline) => void;
}

export const DisciplineModal: React.FC<DisciplineModalProps> = ({
  discipline,
  allDisciplines,
  onClose,
  onUpdateStatus,
  onToggleNoAttendance,
  onSelectDiscipline,
}) => {
  if (!discipline) return null;

  // Find prerequisites details
  const prereqObjects = discipline.prerequisites
    .map((code) => allDisciplines.find((d) => d.code === code))
    .filter(Boolean) as Discipline[];

  // Find dependent disciplines
  const dependentObjects = allDisciplines.filter((d) =>
    d.prerequisites.includes(discipline.code)
  );

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white border border-slate-200 rounded-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-xl p-5 text-slate-800 relative animate-in fade-in zoom-in duration-200">
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-500 hover:text-slate-800 transition"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Modal Header */}
        <div className="space-y-1.5 pr-8">
          <div className="flex items-center gap-2">
            <span className="font-mono text-xs font-bold px-2 py-0.5 rounded bg-blue-50 text-blue-700 border border-blue-200">
              {discipline.code}
            </span>
            <span className="text-xs px-2 py-0.5 rounded bg-slate-100 text-slate-700 font-medium">
              {discipline.period}º Período • {discipline.credits} Créditos • {discipline.workload}h
            </span>
            <span className="text-xs px-2 py-0.5 rounded bg-slate-100 text-slate-600 font-medium">
              {discipline.type === 'obrigatoria' ? 'Obrigatória' : 'Optativa'}
            </span>
          </div>

          <h3 className="text-lg font-bold text-slate-900">{discipline.name}</h3>

          {discipline.room && (
            <div className="flex items-center gap-4 text-xs text-slate-500 pt-0.5">
              <span className="flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5 text-amber-500" />
                {discipline.room}
              </span>
            </div>
          )}
        </div>

        {/* Status Changer */}
        <div className="mt-4 p-3 rounded-lg bg-slate-50 border border-slate-200">
          <span className="text-[10px] font-bold text-slate-600 uppercase tracking-wider block mb-2">
            Alterar Status da Disciplina
          </span>
          <div className="grid grid-cols-3 gap-2">
            <button
              onClick={() => onUpdateStatus(discipline.code, 'concluida')}
              className={`p-2 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 transition border ${
                discipline.status === 'concluida'
                  ? 'bg-emerald-600 text-white border-emerald-600 shadow-xs'
                  : 'bg-white text-emerald-700 border-emerald-200 hover:bg-emerald-50'
              }`}
            >
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>Concluída</span>
            </button>

            <button
              onClick={() => onUpdateStatus(discipline.code, 'em_andamento')}
              className={`p-2 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 transition border ${
                discipline.status === 'em_andamento'
                  ? 'bg-blue-600 text-white border-blue-600 shadow-xs'
                  : 'bg-white text-blue-700 border-blue-200 hover:bg-blue-50'
              }`}
            >
              <Clock className="w-3.5 h-3.5" />
              <span>Matriculada</span>
            </button>

            <button
              onClick={() => onUpdateStatus(discipline.code, 'nao_cursada')}
              className={`p-2 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 transition border ${
                discipline.status === 'nao_cursada'
                  ? 'bg-slate-700 text-white border-slate-700'
                  : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100'
              }`}
            >
              <BookOpen className="w-3.5 h-3.5" />
              <span>Não Cursada</span>
            </button>
          </div>
        </div>

        {/* Attendance Toggle */}
        {onToggleNoAttendance && (
          <div className="mt-3 p-3 rounded-lg bg-amber-50/80 border border-amber-200 flex items-center justify-between text-xs">
            <div>
              <div className="font-bold text-amber-950 flex items-center gap-1.5">
                <span>Controle de Frequência / Chamada</span>
                {discipline.noAttendance && (
                  <span className="px-2 py-0.5 rounded-full text-[10px] bg-amber-600 text-white font-extrabold">
                    Sem Chamada
                  </span>
                )}
              </div>
              <p className="text-[11px] text-amber-800 mt-0.5">
                {discipline.noAttendance
                  ? 'Esta matéria ignora conflitos com horário de estágio e outras disciplinas.'
                  : 'Marque se o professor não faz chamada (não exige presença física).'}
              </p>
            </div>
            <button
              onClick={() => onToggleNoAttendance(discipline.code)}
              className={`px-3 py-1.5 rounded-lg font-bold text-xs transition border shadow-xs flex items-center gap-1.5 shrink-0 ml-3 ${
                discipline.noAttendance
                  ? 'bg-amber-600 text-white border-amber-600 hover:bg-amber-700'
                  : 'bg-white text-slate-700 border-slate-300 hover:bg-amber-100'
              }`}
            >
              <CheckCircle2 className={`w-3.5 h-3.5 ${discipline.noAttendance ? 'text-white' : 'text-slate-400'}`} />
              <span>{discipline.noAttendance ? 'Não Faz Chamada' : 'Faz Chamada'}</span>
            </button>
          </div>
        )}

        {/* Prerequisites & Dependents */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mt-4">
          {/* Prerequisites */}
          <div className="bg-slate-50 border border-slate-200 rounded-lg p-3">
            <h4 className="text-[10px] font-bold uppercase tracking-wider text-slate-700 flex items-center gap-1.5 mb-2">
              <Lock className="w-3.5 h-3.5 text-amber-500" />
              <span>Pré-requisitos Exigidos ({prereqObjects.length})</span>
            </h4>
            {prereqObjects.length > 0 ? (
              <div className="space-y-1.5">
                {prereqObjects.map((pr) => (
                  <div
                    key={pr.code}
                    onClick={() => onSelectDiscipline(pr)}
                    className="p-2 rounded bg-white border border-slate-200 hover:border-blue-500 cursor-pointer flex items-center justify-between text-xs transition"
                  >
                    <div>
                      <span className="font-mono font-bold text-blue-600 mr-1.5 text-[11px]">{pr.code}</span>
                      <span className="text-slate-800 text-[11px]">{pr.name}</span>
                    </div>
                    <span
                      className={`text-[10px] px-1.5 py-0.5 rounded font-bold ${
                        pr.status === 'concluida'
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-rose-100 text-rose-800'
                      }`}
                    >
                      {pr.status === 'concluida' ? 'Ok' : 'Pendente'}
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs text-slate-500">Nenhum pré-requisito exigido.</p>
            )}
          </div>

          {/* Dependents */}
          <div className="bg-slate-50 border border-slate-200 rounded-lg p-3">
            <h4 className="text-[10px] font-bold uppercase tracking-wider text-slate-700 flex items-center gap-1.5 mb-2">
              <Unlock className="w-3.5 h-3.5 text-emerald-600" />
              <span>Disciplinas Bloqueadas por Esta ({dependentObjects.length})</span>
            </h4>
            {dependentObjects.length > 0 ? (
              <div className="space-y-1.5">
                {dependentObjects.map((dep) => (
                  <div
                    key={dep.code}
                    onClick={() => onSelectDiscipline(dep)}
                    className="p-2 rounded bg-white border border-slate-200 hover:border-blue-500 cursor-pointer flex items-center justify-between text-xs transition"
                  >
                    <div>
                      <span className="font-mono font-bold text-blue-600 mr-1.5 text-[11px]">{dep.code}</span>
                      <span className="text-slate-800 text-[11px]">{dep.name}</span>
                    </div>
                    <ArrowRight className="w-3.5 h-3.5 text-slate-400" />
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs text-slate-500">Nenhuma disciplina depende desta diretamente.</p>
            )}
          </div>
        </div>

        {/* Available Class Options / Turmas */}
        <div className="mt-4">
          <h4 className="text-[10px] font-bold uppercase tracking-wider text-slate-700 mb-2">
            Turmas e Horários Disponíveis
          </h4>
          <div className="space-y-2">
            {discipline.classOptions.map((opt) => (
              <div key={opt.id} className="p-3 rounded-lg bg-slate-50 border border-slate-200 text-xs">
                <div className="flex items-center justify-between font-bold text-slate-900 mb-1.5">
                  <span className="text-blue-600">{opt.theoryClassCode}</span>
                </div>

                {/* Theory slots */}
                <div className="space-y-1">
                  <span className="text-[10px] text-slate-500 uppercase font-bold">Aulas Teóricas:</span>
                  <div className="flex flex-wrap gap-1.5">
                    {opt.theorySlots.map((s, i) => (
                      <span key={i} className="px-2 py-0.5 rounded bg-white border border-slate-200 font-mono text-slate-700 text-[11px]">
                        {getDayName(s.day)} ({s.start} - {s.end}) {s.room && `• ${s.room}`}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Practical slots */}
                {opt.practicalSlots && opt.practicalSlots.length > 0 && (
                  <div className="space-y-1 mt-1.5">
                    <span className="text-[10px] text-amber-600 uppercase font-bold">Turma Prática ({opt.practicalClassCode}):</span>
                    <div className="flex flex-wrap gap-1.5">
                      {opt.practicalSlots.map((s, i) => (
                        <span key={i} className="px-2 py-0.5 rounded bg-amber-50 border border-amber-200 font-mono text-amber-900 text-[11px]">
                          {getDayName(s.day)} ({s.start} - {s.end}) {s.room && `• ${s.room}`}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
