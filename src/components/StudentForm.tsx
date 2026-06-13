import React, { useState, useEffect } from "react";
import { Student } from "../types";
import { X } from "lucide-react";

interface StudentFormProps {
  student?: Student | null; // if provided, we are in edit mode
  onClose: () => void;
  onSave: (student: Omit<Student, "history" | "absencesByDay">) => void;
  defaultWorkload: number;
}

export default function StudentForm({ student, onClose, onSave, defaultWorkload }: StudentFormProps) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [workload, setWorkload] = useState(defaultWorkload);
  const [absences, setAbsences] = useState(0);
  const [grade, setGrade] = useState(7.0);
  const [works, setWorks] = useState(false);
  const [livesFar, setLivesFar] = useState(false);
  const [hasScholarship, setHasScholarship] = useState(false);
  const [justifiedAbsences, setJustifiedAbsences] = useState(0);
  const [notes, setNotes] = useState("");

  useEffect(() => {
    if (student) {
      setName(student.name);
      setEmail(student.email);
      setWorkload(student.workload);
      setAbsences(student.absences);
      setGrade(student.grade);
      setWorks(student.works);
      setLivesFar(student.livesFar);
      setHasScholarship(student.hasScholarship);
      setJustifiedAbsences(student.justifiedAbsences || 0);
      setNotes(student.notes || "");
    } else {
      setName("");
      setEmail("");
      setWorkload(defaultWorkload);
      setAbsences(0);
      setGrade(7.0);
      setWorks(false);
      setLivesFar(false);
      setHasScholarship(false);
      setJustifiedAbsences(0);
      setNotes("");
    }
  }, [student, defaultWorkload]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim()) return;

    onSave({
      id: student?.id || "",
      name: name.trim(),
      email: email.trim(),
      workload: Number(workload),
      absences: Number(absences),
      grade: Number(grade),
      works,
      livesFar,
      hasScholarship,
      justifiedAbsences: Number(justifiedAbsences),
      notes: notes.trim(),
    });
  };

  return (
    <div id="student-form-overlay" className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center z-50 p-4">
      <div id="student-form-modal" className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-2xl border border-slate-100 flex flex-col">
        
        {/* Modal Header */}
        <div className="p-6 border-b border-slate-100 flex items-center justify-between">
          <h2 className="text-xl font-bold font-display text-slate-800">
            {student ? "✏️ Editar Aluno" : "🎓 Cadastrar Novo Aluno"}
          </h2>
          <button 
            onClick={onClose}
            className="p-1 px-2 text-slate-400 hover:text-slate-600 hover:bg-slate-50 rounded-lg transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Form Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-6 flex-1">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            
            {/* Nome */}
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-semibold text-slate-600 uppercase">Nome Completo</label>
              <input
                type="text"
                required
                value={name}
                onChange={e => setName(e.target.value)}
                placeholder="Ex: João da Silva"
                className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-hidden focus:ring-2 focus:ring-indigo-500 font-sans text-sm focus:border-indigo-500 transition"
              />
            </div>

            {/* Email */}
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-semibold text-slate-600 uppercase">E-mail Institucional</label>
              <input
                type="email"
                required
                value={email}
                onChange={e => setEmail(e.target.value)}
                placeholder="Ex: joao@aluno.senai.br"
                className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-hidden focus:ring-2 focus:ring-indigo-500 font-sans text-sm focus:border-indigo-500 transition"
              />
            </div>

            {/* Carga Horária */}
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-semibold text-slate-600 uppercase">Carga Horária Total (Horas)</label>
              <input
                type="number"
                required
                min={1}
                value={workload}
                onChange={e => setWorkload(Math.max(1, Number(e.target.value)))}
                placeholder="Ex: 100"
                className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-hidden focus:ring-2 focus:ring-indigo-500 font-sans text-sm focus:border-indigo-500 transition"
              />
            </div>

            {/* Faltas Iniciais */}
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-semibold text-slate-600 uppercase">Faltas Acumuladas (Horas)</label>
              <input
                type="number"
                required
                min={0}
                value={absences}
                onChange={e => setAbsences(Math.max(0, Number(e.target.value)))}
                placeholder="Ex: 0"
                className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-hidden focus:ring-2 focus:ring-indigo-500 font-sans text-sm focus:border-indigo-500 transition"
              />
            </div>

            {/* Nota Média Acadêmica */}
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-semibold text-slate-600 uppercase">Fator Desempenho (Média 0 a 10)</label>
              <input
                type="number"
                step="0.1"
                min={0}
                max={10}
                required
                value={grade}
                onChange={e => setGrade(Math.max(0, Math.min(10, Number(e.target.value))))}
                placeholder="Ex: 7.5"
                className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-hidden focus:ring-2 focus:ring-indigo-500 font-sans text-sm focus:border-indigo-500 transition"
              />
            </div>

            {/* Faltas Justificadas */}
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-semibold text-slate-600 uppercase">Faltas Justificadas (Atestados em h)</label>
              <input
                type="number"
                min={0}
                value={justifiedAbsences}
                onChange={e => setJustifiedAbsences(Math.max(0, Number(e.target.value)))}
                placeholder="Ex: 0"
                className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-hidden focus:ring-2 focus:ring-indigo-500 font-sans text-sm focus:border-indigo-500 transition"
              />
            </div>
          </div>

          {/* Contextual indicators */}
          <div className="bg-slate-50 p-4 rounded-xl space-y-3">
            <h4 className="text-xs font-bold text-slate-600 uppercase tracking-wide">🔍 Perfil de Contexto do Aluno</h4>
            <p className="text-xs text-slate-500 mt-1">Sinalize fatores de risco que ajudam a entender a ausência escolar.</p>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-2">
              <label className="flex items-center space-x-3 bg-white p-2.5 rounded-lg border border-slate-100 cursor-pointer hover:bg-slate-50 transition">
                <input
                  type="checkbox"
                  checked={works}
                  onChange={e => setWorks(e.target.checked)}
                  className="w-4 h-4 text-indigo-600 border-slate-300 rounded-sm focus:ring-indigo-500"
                />
                <span className="text-xs font-medium text-slate-700">Trabalhador Regular</span>
              </label>

              <label className="flex items-center space-x-3 bg-white p-2.5 rounded-lg border border-slate-100 cursor-pointer hover:bg-slate-50 transition">
                <input
                  type="checkbox"
                  checked={livesFar}
                  onChange={e => setLivesFar(e.target.checked)}
                  className="w-4 h-4 text-indigo-600 border-slate-300 rounded-sm focus:ring-indigo-500"
                />
                <span className="text-xs font-medium text-slate-700">Mora Longe / Transporte</span>
              </label>

              <label className="flex items-center space-x-3 bg-white p-2.5 rounded-lg border border-slate-100 cursor-pointer hover:bg-slate-50 transition">
                <input
                  type="checkbox"
                  checked={hasScholarship}
                  onChange={e => setHasScholarship(e.target.checked)}
                  className="w-4 h-4 text-indigo-600 border-slate-300 rounded-sm focus:ring-indigo-500"
                />
                <span className="text-xs font-medium text-slate-700">Bolsista de Auxílio</span>
              </label>
            </div>
          </div>

          {/* Observações Pedagógicas */}
          <div className="flex flex-col gap-1.5">
            <div className="flex justify-between items-center">
              <label className="text-xs font-semibold text-slate-600 uppercase">Observações Pedagógicas Iniciais</label>
              <span className="text-[10px] text-slate-400">Atendimento, planos ou justificativas</span>
            </div>
            <textarea
              value={notes}
              onChange={e => setNotes(e.target.value)}
              rows={3}
              placeholder="Ex: Relatou problemas de saúde no início do mês..."
              className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-hidden focus:ring-2 focus:ring-indigo-500 font-sans text-sm focus:border-indigo-500 transition"
            />
          </div>

          {/* Form Actions */}
          <div className="pt-6 border-t border-slate-100 flex items-center justify-end space-x-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 border border-slate-200 rounded-lg hover:bg-slate-50 text-slate-600 font-medium text-sm transition"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white font-medium text-sm shadow-xs transition"
            >
              {student ? "Salvar Alterações" : "Cadastrar Estudante"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
