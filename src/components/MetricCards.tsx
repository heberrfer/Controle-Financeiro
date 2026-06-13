import { Student, CourseSettings } from "../types";
import { Users, AlertTriangle, XCircle, CheckCircle2, Percent } from "lucide-react";

interface MetricCardsProps {
  students: Student[];
  settings: CourseSettings;
}

export default function MetricCards({ students, settings }: MetricCardsProps) {
  const total = students.length;
  
  const reprovedCount = students.filter(s => {
    const rate = (s.absences / s.workload) * 100;
    return rate >= settings.maxAbsencePercent;
  }).length;

  const riskCount = students.filter(s => {
    const rate = (s.absences / s.workload) * 100;
    const remainingAbsences = Math.floor((s.workload * (settings.maxAbsencePercent / 100)) - s.absences);
    return (
      (rate >= settings.attentionThreshold && rate < settings.maxAbsencePercent) ||
      (remainingAbsences >= 0 && remainingAbsences <= 2 && rate < settings.maxAbsencePercent)
    );
  }).length;

  const safeCount = total - reprovedCount - riskCount;

  const avgAbsencePercent = total > 0 
    ? (students.reduce((acc, s) => acc + (s.absences / s.workload), 0) / total) * 100 
    : 0;

  return (
    <div id="metric-cards" className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4 mb-6">
      {/* Total Students */}
      <div id="metric-total-students" className="bg-white rounded-2xl p-5 border border-slate-100 shadow-xs flex items-center space-x-4">
        <div className="p-3 bg-indigo-50 text-indigo-600 rounded-xl">
          <Users className="w-6 h-6" />
        </div>
        <div>
          <p className="text-xs font-medium text-slate-400 uppercase tracking-wider">Total de Alunos</p>
          <p className="text-2xl font-bold font-display text-slate-800">{total}</p>
        </div>
      </div>

      {/* Reproved */}
      <div id="metric-reproved" className="bg-white rounded-2xl p-5 border border-slate-100 shadow-xs flex items-center space-x-4">
        <div className="p-3 bg-rose-50 text-rose-600 rounded-xl">
          <XCircle className="w-6 h-6" />
        </div>
        <div>
          <p className="text-xs font-medium text-slate-400 uppercase tracking-wider">Reprovados (≥{settings.maxAbsencePercent}%)</p>
          <p className="text-2xl font-bold font-display text-rose-600">{reprovedCount}</p>
        </div>
      </div>

      {/* In Risk */}
      <div id="metric-risk" className="bg-white rounded-2xl p-5 border border-slate-100 shadow-xs flex items-center space-x-4">
        <div className="p-3 bg-amber-50 text-amber-600 rounded-xl">
          <AlertTriangle className="w-6 h-6" />
        </div>
        <div>
          <p className="text-xs font-medium text-slate-400 uppercase tracking-wider">Em Risco (Aviso)</p>
          <p className="text-2xl font-bold font-display text-amber-500">{riskCount}</p>
        </div>
      </div>

      {/* Safe */}
      <div id="metric-safe" className="bg-white rounded-2xl p-5 border border-slate-100 shadow-xs flex items-center space-x-4">
        <div className="p-3 bg-emerald-50 text-emerald-600 rounded-xl">
          <CheckCircle2 className="w-6 h-6" />
        </div>
        <div>
          <p className="text-xs font-medium text-slate-400 uppercase tracking-wider">Frequência Segura</p>
          <p className="text-2xl font-bold font-display text-emerald-600">{safeCount}</p>
        </div>
      </div>

      {/* General Absence Average */}
      <div id="metric-avg-absences" className="bg-white rounded-2xl p-5 border border-slate-100 shadow-xs flex items-center space-x-4">
        <div className="p-3 bg-slate-50 text-slate-600 rounded-xl">
          <Percent className="w-6 h-6" />
        </div>
        <div>
          <p className="text-xs font-medium text-slate-400 uppercase tracking-wider">Média de Faltas</p>
          <p className="text-2xl font-bold font-display text-slate-700">
            {avgAbsencePercent.toFixed(1)}%
          </p>
        </div>
      </div>
    </div>
  );
}
