import React, { useState } from "react";
import { CourseSettings } from "../types";
import { X, Save, RefreshCw } from "lucide-react";

interface SettingsPanelProps {
  settings: CourseSettings;
  onClose: () => void;
  onSave: (settings: CourseSettings) => void;
  onReset: () => void;
}

export default function SettingsPanel({ settings, onClose, onSave, onReset }: SettingsPanelProps) {
  const [maxAbsence, setMaxAbsence] = useState(settings.maxAbsencePercent);
  const [attention, setAttention] = useState(settings.attentionThreshold);
  const [defaultWorkload, setDefaultWorkload] = useState(settings.defaultWorkload);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave({
      maxAbsencePercent: Number(maxAbsence),
      attentionThreshold: Number(attention),
      defaultWorkload: Number(defaultWorkload),
    });
  };

  return (
    <div id="settings-panel-overlay" className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center z-50 p-4">
      <div id="settings-panel-modal" className="bg-white rounded-2xl max-w-md w-full shadow-2xl border border-slate-100 p-6 space-y-6">
        
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-100 pb-4">
          <h2 className="text-lg font-bold font-display text-slate-800">
            ⚙️ Configurações de Parâmetros
          </h2>
          <button 
            onClick={onClose}
            className="p-1 text-slate-400 hover:text-slate-600 rounded-lg hover:bg-slate-50 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Info */}
        <p className="text-xs text-slate-500 leading-relaxed bg-indigo-50/50 p-3 rounded-lg border border-indigo-50">
          Valores regulamentares padrão do SENAI e outras instituições exigem mínimo de 75% de frequência (limite máximo de <strong>25% de faltas</strong>). Ajuste aqui os parâmetros de cálculo do sistema.
        </p>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold text-slate-600 uppercase">
              Limite Máximo de Faltas (%)
            </label>
            <div className="flex items-center space-x-2">
              <input
                type="number"
                min={1}
                max={100}
                value={maxAbsence}
                onChange={e => setMaxAbsence(Number(e.target.value))}
                className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500 text-sm font-semibold text-slate-700"
              />
              <span className="text-sm font-bold text-slate-400 select-none">%</span>
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold text-slate-600 uppercase">
              Limite de Alerta / Atenção (%)
            </label>
            <div className="flex items-center space-x-2">
              <input
                type="number"
                min={1}
                max={100}
                value={attention}
                onChange={e => setAttention(Number(e.target.value))}
                className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500 text-sm font-semibold text-slate-700"
              />
              <span className="text-sm font-bold text-slate-400 select-none">%</span>
            </div>
            <p className="text-[10px] text-slate-400">Ativa o status de atenção preventivo para o professor dialogar com o aluno.</p>
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold text-slate-600 uppercase">
              Carga Horária Padrão do Curso (h)
            </label>
            <input
              type="number"
              min={1}
              value={defaultWorkload}
              onChange={e => setDefaultWorkload(Number(e.target.value))}
              className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500 text-sm font-semibold text-slate-700"
            />
          </div>

          <div className="flex justify-between items-center pt-4 border-t border-slate-100">
            <button
              type="button"
              onClick={onReset}
              className="flex items-center space-x-1.5 text-xs text-rose-500 hover:text-rose-600 font-medium py-2 rounded-lg transition"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Redefinir Padrões</span>
            </button>

            <div className="flex space-x-2">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 border border-slate-200 text-slate-600 rounded-lg hover:bg-slate-50 text-sm font-medium transition"
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="flex items-center space-x-1 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-sm font-medium shadow-xs transition"
              >
                <Save className="w-4 h-4" />
                <span>Salvar</span>
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
