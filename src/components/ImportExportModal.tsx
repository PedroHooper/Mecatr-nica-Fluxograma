import React, { useState } from 'react';
import {
  X,
  Upload,
  Download,
  FileSpreadsheet,
  FileText,
  CheckCircle2,
  AlertTriangle,
  Copy,
  Sparkles,
} from 'lucide-react';
import { Discipline, CurriculumCourse } from '../types';

interface ImportExportModalProps {
  course: CurriculumCourse;
  disciplines: Discipline[];
  onClose: () => void;
  onImportDisciplines: (newDisciplines: Discipline[]) => void;
}

export const ImportExportModal: React.FC<ImportExportModalProps> = ({
  course,
  disciplines,
  onClose,
  onImportDisciplines,
}) => {
  const [importText, setImportText] = useState('');
  const [importSuccess, setImportSuccess] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleJsonImport = () => {
    try {
      setErrorMessage(null);
      const parsed = JSON.parse(importText);
      if (Array.isArray(parsed)) {
        onImportDisciplines(parsed as Discipline[]);
        setImportSuccess(true);
        setTimeout(() => onClose(), 1200);
      } else {
        throw new Error('O formato esperado é uma lista JSON de disciplinas.');
      }
    } catch (err: any) {
      setErrorMessage(`Erro ao importar: ${err.message || 'JSON inválido'}`);
    }
  };

  const handleExportCSV = () => {
    const headers = ['Codigo', 'Nome', 'Periodo', 'CargaHoraria', 'Creditos', 'Tipo', 'Status', 'PreRequisitos'];
    const rows = disciplines.map((d) => [
      d.code,
      `"${d.name.replace(/"/g, '""')}"`,
      d.period,
      d.workload,
      d.credits,
      d.type,
      d.status,
      `"${d.prerequisites.join(';')}"`,
    ]);

    const csvContent = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `grade_horaria_${course.code}_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleExportJSON = () => {
    const jsonStr = JSON.stringify(disciplines, null, 2);
    const blob = new Blob([jsonStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `curriculo_${course.code}_backup.json`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white border border-slate-200 rounded-xl max-w-xl w-full p-5 shadow-xl relative text-slate-800">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-500 hover:text-slate-800 transition"
        >
          <X className="w-4 h-4" />
        </button>

        <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2 mb-1">
          <Upload className="w-5 h-5 text-blue-600" />
          <span>Importar e Exportar Dados</span>
        </h3>
        <p className="text-xs text-slate-500 mb-5">
          Exporte backups em Excel/CSV ou JSON, ou importe novos currículos acadêmicos.
        </p>

        {/* Export Options */}
        <div className="space-y-3 mb-5">
          <h4 className="text-[10px] font-bold text-slate-700 uppercase tracking-wider">Exportar Matriz Atual</h4>
          <div className="grid grid-cols-2 gap-3">
            <button
              onClick={handleExportCSV}
              className="p-3 rounded-lg bg-slate-50 border border-slate-200 hover:border-emerald-500 hover:bg-emerald-50/30 text-xs font-semibold flex items-center gap-3 transition group"
            >
              <div className="p-2 rounded bg-emerald-100 text-emerald-700 group-hover:scale-105 transition">
                <FileSpreadsheet className="w-4 h-4" />
              </div>
              <div className="text-left">
                <div className="text-slate-900">Planilha Excel (.CSV)</div>
                <div className="text-[10px] text-slate-500 font-normal">Tabela de matérias e status</div>
              </div>
            </button>

            <button
              onClick={handleExportJSON}
              className="p-3 rounded-lg bg-slate-50 border border-slate-200 hover:border-blue-500 hover:bg-blue-50/30 text-xs font-semibold flex items-center gap-3 transition group"
            >
              <div className="p-2 rounded bg-blue-100 text-blue-700 group-hover:scale-105 transition">
                <FileText className="w-4 h-4" />
              </div>
              <div className="text-left">
                <div className="text-slate-900">Arquivo JSON</div>
                <div className="text-[10px] text-slate-500 font-normal">Estrutura completa com turmas</div>
              </div>
            </button>
          </div>
        </div>

        {/* Import JSON Box */}
        <div className="space-y-3 pt-4 border-t border-slate-200">
          <h4 className="text-[10px] font-bold text-slate-700 uppercase tracking-wider">Importar Estrutura Disciplinas (JSON/CSV)</h4>
          <textarea
            value={importText}
            onChange={(e) => setImportText(e.target.value)}
            placeholder="Cole aqui o conteúdo JSON com as disciplinas do curso..."
            className="w-full bg-slate-50 border border-slate-200 rounded-lg p-3 text-xs font-mono text-slate-800 h-28 focus:outline-none focus:border-blue-500 focus:bg-white"
          />

          {errorMessage && (
            <div className="p-2.5 rounded-lg bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 flex-shrink-0 text-rose-600" />
              <span>{errorMessage}</span>
            </div>
          )}

          {importSuccess && (
            <div className="p-2.5 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 flex-shrink-0 text-emerald-600" />
              <span>Disciplinas importadas com sucesso!</span>
            </div>
          )}

          <button
            onClick={handleJsonImport}
            disabled={!importText.trim()}
            className="w-full py-2.5 rounded-lg bg-blue-600 hover:bg-blue-700 disabled:bg-slate-200 disabled:text-slate-400 text-white text-xs font-bold transition shadow-xs"
          >
            Confirmar Importação
          </button>
        </div>
      </div>
    </div>
  );
};
