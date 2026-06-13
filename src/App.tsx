import React, { useState, useEffect } from "react";
import { Student, CourseSettings } from "./types";
import { getStoredData, saveStoredData, INITIAL_STUDENTS, INITIAL_SETTINGS } from "./mockData";
import MetricCards from "./components/MetricCards";
import StudentForm from "./components/StudentForm";
import StudentModal from "./components/StudentModal";
import SettingsPanel from "./components/SettingsPanel";
import { 
  Plus, Search, SlidersHorizontal, Settings, RefreshCw, 
  FileSpreadsheet, Sparkles, Filter, MoreHorizontal, Eye, 
  CheckCircle2, AlertTriangle, XCircle, Clock, BookOpen, AlertCircle
} from "lucide-react";

export default function App() {
  // Database States
  const [students, setStudents] = useState<Student[]>([]);
  const [settings, setSettings] = useState<CourseSettings>(INITIAL_SETTINGS);

  // Filters & UI State
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | "reproved" | "risk" | "safe">("all");
  const [profileFilter, setProfileFilter] = useState<"all" | "works" | "livesFar" | "scholarship" | "lowGrade">("all");

  // Selection states
  const [selectedStudent, setSelectedStudent] = useState<Student | null>(null);
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingStudent, setEditingStudent] = useState<Student | null>(null);
  const [showSettings, setShowSettings] = useState(false);

  // Clipboard export feedback
  const [copiedCSV, setCopiedCSV] = useState(false);

  // Load from LocalStorage on mount
  useEffect(() => {
    const data = getStoredData();
    setStudents(data.students);
    setSettings(data.settings);
  }, []);

  // Save changes to LocalStorage helper
  const handleSaveData = (updatedStudents: Student[], updatedSettings: CourseSettings) => {
    setStudents(updatedStudents);
    setSettings(updatedSettings);
    saveStoredData(updatedStudents, updatedSettings);
  };

  // Re-sync specific selected student modal if the background list changes
  useEffect(() => {
    if (selectedStudent) {
      const match = students.find(s => s.id === selectedStudent.id);
      if (match && JSON.stringify(match) !== JSON.stringify(selectedStudent)) {
        setSelectedStudent(match);
      }
    }
  }, [students, selectedStudent]);

  // Reset entirely to initial seed data
  const handleResetData = () => {
    if (confirm("Deseja redefinir os dados para os exemplos iniciais com alunos fictícios do SENAI? (Isto limpará modificações locais)")) {
      handleSaveData(INITIAL_STUDENTS, INITIAL_SETTINGS);
    }
  };

  // Quick edit option: Add or remove absence hours directly in the list row
  const handleQuickAbsenceAdjust = (studentId: string, hoursOffset: number) => {
    const updated = students.map(s => {
      if (s.id === studentId) {
        const newAbsCount = Math.max(0, s.absences + hoursOffset);
        
        // Also adjust the default weekday seasonality to maintain balance
        const updatedDayCount = { ...s.absencesByDay };
        // We distributes the offset to the highest existing absence day, or Friday/Monday
        let targetKey: "seg" | "ter" | "qua" | "qui" | "sex" = "seg";
        let maxVal = -1;
        Object.entries(updatedDayCount).forEach(([k, v]) => {
          const valNum = Number(v);
          if (valNum > maxVal) {
            maxVal = valNum;
            targetKey = k as any;
          }
        });

        if (hoursOffset > 0) {
          updatedDayCount[targetKey] = (updatedDayCount[targetKey] || 0) + hoursOffset;
        } else {
          updatedDayCount[targetKey] = Math.max(0, (updatedDayCount[targetKey] || 0) + hoursOffset);
        }

        // Add to logs history on top
        const dateStr = new Date().toISOString().substring(0, 10);
        const record = {
          date: dateStr,
          hours: Math.abs(hoursOffset),
          justified: false,
          reason: hoursOffset > 0 ? "Ajuste rápido (+)" : "Ajuste rápido (-)",
        };

        const updatedHistory = hoursOffset > 0 
          ? [record, ...s.history] 
          : s.history.slice(1); // pop last or do not add

        return {
          ...s,
          absences: newAbsCount,
          absencesByDay: updatedDayCount,
          history: updatedHistory,
        };
      }
      return s;
    });
    handleSaveData(updated, settings);
  };

  // Create or Update student in the DB
  const handleSaveStudentForm = (formOutput: Omit<Student, "history" | "absencesByDay">) => {
    let updatedList: Student[];
    
    if (formOutput.id) {
      // Editing Mode
      updatedList = students.map(s => {
        if (s.id === formOutput.id) {
          return {
            ...s,
            name: formOutput.name,
            email: formOutput.email,
            workload: formOutput.workload,
            absences: formOutput.absences,
            grade: formOutput.grade,
            works: formOutput.works,
            livesFar: formOutput.livesFar,
            hasScholarship: formOutput.hasScholarship,
            justifiedAbsences: formOutput.justifiedAbsences,
            notes: formOutput.notes,
          };
        }
        return s;
      });
    } else {
      // Creation Mode
      const newSt: Student = {
        id: String(Date.now()),
        name: formOutput.name,
        email: formOutput.email,
        workload: formOutput.workload,
        absences: formOutput.absences,
        grade: formOutput.grade,
        works: formOutput.works,
        livesFar: formOutput.livesFar,
        hasScholarship: formOutput.hasScholarship,
        justifiedAbsences: formOutput.justifiedAbsences,
        absencesByDay: { seg: 0, ter: 0, qua: 0, qui: 0, sex: 0 }, // starts empty
        notes: formOutput.notes,
        history: formOutput.absences > 0 ? [
          { 
            date: new Date().toISOString().substring(0, 10), 
            hours: formOutput.absences, 
            justified: false, 
            reason: "Faltas declaradas no cadastro inicial" 
          }
        ] : [],
      };
      
      // Seed absencesByDay with total absences on "seg" (Monday) as fallback initial distribution
      newSt.absencesByDay.seg = formOutput.absences;
      
      updatedList = [newSt, ...students];
    }

    handleSaveData(updatedList, settings);
    setShowAddForm(false);
    setEditingStudent(null);
  };

  // Specific student entity update from inside the detail modal
  const handleUpdateStudentFromModal = (updatedStudent: Student) => {
    const updated = students.map(s => s.id === updatedStudent.id ? updatedStudent : s);
    handleSaveData(updated, settings);
  };

  // Parameter Settings Save
  const handleSaveSettings = (newSettings: CourseSettings) => {
    handleSaveData(students, newSettings);
    setShowSettings(false);
  };

  const handleResetSettings = () => {
    if (confirm("Redefinir limites para 25% faltas e 15% atenção?")) {
      handleSaveData(students, INITIAL_SETTINGS);
      setShowSettings(false);
    }
  };

  // Filter Logic Implementation
  const filteredStudents = students.filter(student => {
    // 1. Search Query
    const searchMatch = 
      student.name.toLowerCase().includes(search.toLowerCase()) ||
      student.email.toLowerCase().includes(search.toLowerCase());

    if (!searchMatch) return false;

    // 2. Status Filter (Reproved, At Risk, Safe)
    const rate = (student.absences / student.workload) * 100;
    const isFailed = rate >= settings.maxAbsencePercent;
    const remaining = Math.floor((student.workload * (settings.maxAbsencePercent / 100)) - student.absences);
    const isRisk = !isFailed && (
      rate >= settings.attentionThreshold || 
      (remaining >= 0 && remaining <= 2)
    );

    if (statusFilter === "reproved" && !isFailed) return false;
    if (statusFilter === "risk" && !isRisk) return false;
    if (statusFilter === "safe" && (isFailed || isRisk)) return false;

    // 3. Profiles Filter
    if (profileFilter === "works" && !student.works) return false;
    if (profileFilter === "livesFar" && !student.livesFar) return false;
    if (profileFilter === "scholarship" && !student.hasScholarship) return false;
    if (profileFilter === "lowGrade" && student.grade >= 6.0) return false;

    return true;
  });

  // Calculate dynamic insights based on current database
  const totalStudentsCount = students.length;
  const workersCount = students.filter(s => s.works).length;
  const livesFarCount = students.filter(s => s.livesFar).length;

  const workersAvgAbsences = workersCount > 0 
    ? (students.filter(s => s.works).reduce((acc, s) => acc + s.absences, 0) / workersCount).toFixed(1)
    : "0.0";

  const nonWorkersAvgAbsences = (totalStudentsCount - workersCount) > 0
    ? (students.filter(s => !s.works).reduce((acc, s) => acc + s.absences, 0) / (totalStudentsCount - workersCount)).toFixed(1)
    : "0.0";

  // Build CSV and copy to clipboard for perfect Excel inclusion
  const handleExportCSVToClipboard = () => {
    // Headers in Portuguese
    let csv = "Nome;Email;Carga Horaria Total;Faltas Atuais;Faltas %;Faltas Restantes;Status;Nota Media;Trabalha;Mora Longe;Bolsista;Justificadas (h)\n";
    
    students.forEach(s => {
      const rateStr = ((s.absences / s.workload) * 100).toFixed(1).replace(".", ",");
      const maxAllowed = s.workload * (settings.maxAbsencePercent / 100);
      const remainingVal = Math.floor(maxAllowed - s.absences);
      
      const stRate = (s.absences / s.workload) * 100;
      let statusLabel = "REGULAR";
      if (stRate >= settings.maxAbsencePercent) statusLabel = "REPROVADO";
      else if (stRate >= settings.attentionThreshold || remainingVal <= 2) statusLabel = "EM RISCO";

      csv += `"${s.name}";"${s.email}";${s.workload};${s.absences};${rateStr}%;${remainingVal};"${statusLabel}";${s.grade.toFixed(1).replace(".", ",")};"${s.works ? "Sim" : "Não"}";"${s.livesFar ? "Sim" : "Não"}";"${s.hasScholarship ? "Sim" : "Não"}";${s.justifiedAbsences}\n`;
    });

    navigator.clipboard.writeText(csv);
    setCopiedCSV(true);
    setTimeout(() => setCopiedCSV(false), 3000);
  };

  return (
    <div id="app-root" className="min-h-screen bg-slate-50 font-sans text-slate-700 antialiased selection:bg-indigo-100 selection:text-indigo-900 pb-12">
      
      {/* Top Banner (Header) */}
      <header id="header-container" className="bg-slate-900 text-white shadow-md border-b border-slate-800">
        <div className="max-w-7xl mx-auto px-4 py-5 sm:px-6 lg:px-8 flex flex-col md:flex-row md:items-center justify-between gap-4">
          
          {/* Logo & Headline */}
          <div className="space-y-1">
            <div className="flex items-center space-x-3">
              <div className="p-2 bg-indigo-500/10 text-indigo-400 rounded-lg">
                <BookOpen className="w-6 h-6" />
              </div>
              <h1 className="text-xl font-bold font-display tracking-tight sm:text-2xl">
                Controle de Frequência & Alertas de Evasão
              </h1>
            </div>
            <p className="text-xs text-slate-400 font-sans pl-1">
              Plataforma pedagógica de prevenção de reprovação por falta (Critério Limitador Geral de 25%)
            </p>
          </div>

          {/* Quick Config Actions */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => {
                setEditingStudent(null);
                setShowAddForm(true);
              }}
              className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-bold transition flex items-center space-x-1.5 shadow-xs"
              id="btn-add-student"
            >
              <Plus className="w-4 h-4" />
              <span>Cadastrar Aluno</span>
            </button>

            <button
              onClick={() => setShowSettings(true)}
              className="p-2 bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-300 rounded-lg text-xs font-medium transition flex items-center space-x-1"
              title="Ajustar Condições Regulamentares"
              id="btn-settings"
            >
              <Settings className="w-4 h-4" />
              <span className="hidden sm:inline">Parâmetros ({settings.maxAbsencePercent}%)</span>
            </button>

            <button
              onClick={handleResetData}
              className="p-2 bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-400 rounded-lg hover:text-white transition"
              title="Redefinir Dados de Exemplo"
              id="btn-reset-original"
            >
              <RefreshCw className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      {/* Main Container */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-6 space-y-6">
        
        {/* Real-time KPI Metric Box list */}
        <section aria-label="Estatísticas Rápidas">
          <MetricCards students={students} settings={settings} />
        </section>

        {/* Filters and Search Tools Panel */}
        <section id="filters-section" className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs">
          <div className="flex flex-col space-y-4">
            
            {/* Row 1: Search & CSV Export */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="relative flex-1 max-w-md">
                <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400 pointer-events-none" />
                <input
                  type="text"
                  placeholder="Pesquisar aluno por nome ou e-mail..."
                  value={search}
                  onChange={e => setSearch(e.target.value)}
                  className="w-full pl-9 pr-4 py-2 border border-slate-200 rounded-lg text-sm bg-slate-50 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition font-sans"
                  id="search-input"
                />
              </div>

              {/* Excel Copy Action */}
              <button
                onClick={handleExportCSVToClipboard}
                className="flex items-center space-x-1.5 p-2 px-3 self-start md:self-auto bg-emerald-50 hover:bg-emerald-100 border border-emerald-100 text-emerald-700 hover:text-emerald-800 rounded-lg text-xs font-bold transition font-sans shadow-2xs"
                id="btn-export-csv"
                title="Copia uma linha formatada (ponto e vírgula) pronta para colar no Excel"
              >
                <FileSpreadsheet className="w-4 h-4" />
                <span>{copiedCSV ? "✓ CSV Copiado!" : "Copiar para Excel (CSV)"}</span>
              </button>
            </div>

            {/* Row 2: Status Limits & Contextual Tags */}
            <div className="pt-2 border-t border-slate-100 grid grid-cols-1 md:grid-cols-12 gap-5 items-center">
              
              {/* Status Limit Selection Filters */}
              <div className="md:col-span-7 flex flex-wrap items-center gap-1.5 text-xs">
                <span className="font-semibold text-slate-400 mr-2 flex items-center space-x-1">
                  <Filter className="w-3.5 h-3.5" />
                  <span>Situação:</span>
                </span>
                
                {/* ALL BUTTON */}
                <button
                  onClick={() => setStatusFilter("all")}
                  className={`px-3 py-1.5 rounded-lg font-medium transition ${
                    statusFilter === "all"
                      ? "bg-indigo-600 text-white font-semibold"
                      : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                  }`}
                >
                  Todos ({students.length})
                </button>

                {/* REPROVED BUTTON */}
                <button
                  onClick={() => setStatusFilter("reproved")}
                  className={`px-3 py-1.5 rounded-lg font-medium transition flex items-center space-x-1 ${
                    statusFilter === "reproved"
                      ? "bg-rose-600 text-white font-semibold"
                      : "bg-rose-50 text-rose-700 hover:bg-rose-100 border border-rose-100"
                  }`}
                >
                  <XCircle className="w-3.5 h-3.5" />
                  <span>Reprovados (≥{settings.maxAbsencePercent}%)</span>
                </button>

                {/* AT RISK BUTTON */}
                <button
                  onClick={() => setStatusFilter("risk")}
                  className={`px-3 py-1.5 rounded-lg font-medium transition flex items-center space-x-1 ${
                    statusFilter === "risk"
                      ? "bg-amber-500 text-white font-semibold"
                      : "bg-amber-50 text-amber-700 hover:bg-amber-100 border border-amber-100 animate-pulse"
                  }`}
                >
                  <AlertTriangle className="w-3.5 h-3.5" />
                  <span>Em Risco (Restam ≤2h)</span>
                </button>

                {/* SAFE BUTTON */}
                <button
                  onClick={() => setStatusFilter("safe")}
                  className={`px-3 py-1.5 rounded-lg font-medium transition flex items-center space-x-1 ${
                    statusFilter === "safe"
                      ? "bg-emerald-600 text-white font-semibold"
                      : "bg-emerald-50 text-emerald-700 hover:bg-emerald-100 border border-emerald-100"
                  }`}
                >
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>Regular</span>
                </button>
              </div>

              {/* Context Filters Split */}
              <div className="md:col-span-5 flex items-center space-x-2 text-xs">
                <span className="font-semibold text-slate-400 flex-shrink-0">Perfil:</span>
                <select
                  value={profileFilter}
                  onChange={e => setProfileFilter(e.target.value as any)}
                  className="w-full px-3 py-1.5 border border-slate-200 rounded-lg text-xs bg-slate-50 focus:outline-hidden text-slate-700 font-medium"
                >
                  <option value="all">Qualquer perfil de contexto</option>
                  <option value="works">Somente alunos Trabalhadores</option>
                  <option value="livesFar">Mora longe / Depende de ônibus</option>
                  <option value="scholarship">Estudantes com Bolsa Auxílio</option>
                  <option value="lowGrade">Rendimento Acadêmico Baixo (Nota &lt; 6,0)</option>
                </select>
              </div>
            </div>
          </div>
        </section>

        {/* Primary spreadsheet/matrix workspace and auxiliary summary widgets */}
        <div id="workspace-grid" className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          
          {/* Main Matrix Table Column (9 Cols) */}
          <div className="lg:col-span-12 bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden flex flex-col">
            
            <div className="p-5 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
              <h2 className="font-bold text-slate-800 text-sm font-display uppercase tracking-wide flex items-center space-x-1.5">
                <span>📋 Matriz de Estudantes & Rastreamento Legal</span>
                <span className="text-xs text-indigo-600 font-semibold font-mono bg-indigo-50 px-2 py-0.5 rounded-md">
                  Mostrando {filteredStudents.length} de {students.length}
                </span>
              </h2>
              
              <span className="text-[10px] text-slate-400 italic">Clique no nome para abrir relatórios individuais detalhados e diário pedagógico</span>
            </div>

            {filteredStudents.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse" id="students-table">
                  <thead>
                    <tr className="border-b border-slate-100 bg-slate-50 text-[10px] font-bold text-slate-400 uppercase tracking-wider select-none">
                      <th className="p-4 pl-6">Nome do Aluno</th>
                      <th className="p-4">Fator Desempenho (Média)</th>
                      <th className="p-4">Faltas Iniciais / Carga</th>
                      <th className="p-4">% Faltas atuais</th>
                      <th className="p-4">Margem Limite</th>
                      <th className="p-4">Faltas Restantes</th>
                      <th className="p-4">Status Legal</th>
                      <th className="p-4 pr-6 text-right">Lançar Faltas Rápidas</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredStudents.map(student => {
                      const rateVal = (student.absences / student.workload) * 100;
                      const isFailed = rateVal >= settings.maxAbsencePercent;
                      // Max absences allowed
                      const maxAllowed = student.workload * (settings.maxAbsencePercent / 100);
                      const remaining = Math.floor(maxAllowed - student.absences);
                      
                      const isRisk = !isFailed && (
                        rateVal >= settings.attentionThreshold || 
                        (remaining >= 0 && remaining <= 2)
                      );

                      // Style definitions
                      let statusBadge = (
                        <span className="px-2.5 py-1 text-[10px] font-bold font-mono rounded-md bg-emerald-50 text-emerald-700 border border-emerald-100">
                          REGULAR
                        </span>
                      );
                      let rowAlertBg = "";

                      if (isFailed) {
                        statusBadge = (
                          <span className="px-2.5 py-1 text-[10px] font-bold font-mono rounded-md bg-rose-50 text-rose-700 border border-rose-100 animate-pulse">
                            REPROVADO
                          </span>
                        );
                        rowAlertBg = "bg-rose-50/15";
                      } else if (isRisk) {
                        statusBadge = (
                          <span className="px-2.5 py-1 text-[10px] font-bold font-mono rounded-md bg-amber-50 text-amber-700 border border-amber-100">
                            EM RISCO
                          </span>
                        );
                        rowAlertBg = "bg-amber-50/10";
                      }

                      return (
                        <tr 
                          key={student.id} 
                          className={`border-b border-slate-50 hover:bg-slate-50/80 transition ${rowAlertBg}`}
                        >
                          {/* Student identity with contextual details icon buttons */}
                          <td className="p-4 pl-6">
                            <div className="flex flex-col">
                              <button
                                onClick={() => setSelectedStudent(student)}
                                className="text-left font-bold text-slate-800 hover:text-indigo-600 transition text-sm cursor-pointer"
                              >
                                {student.name}
                              </button>
                              <span className="text-[10px] text-slate-400 font-mono mt-0.5">{student.email}</span>
                              
                              {/* Attributes indicators tags */}
                              <div className="flex flex-wrap items-center gap-1 mt-1.5 select-none">
                                {student.works && (
                                  <span className="px-1.5 py-0.5 text-[9px] font-semibold text-indigo-700 bg-indigo-50 border border-indigo-100 rounded-sm">
                                    Trabalhador
                                  </span>
                                )}
                                {student.livesFar && (
                                  <span className="px-1.5 py-0.5 text-[9px] font-semibold text-indigo-700 bg-indigo-50 border border-indigo-100 rounded-sm">
                                    Mora Longe
                                  </span>
                                )}
                                {student.hasScholarship && (
                                  <span className="px-1.5 py-0.5 text-[9px] font-semibold text-emerald-700 bg-emerald-50 border border-emerald-100 rounded-sm">
                                    Bolsista
                                  </span>
                                )}
                              </div>
                            </div>
                          </td>

                          {/* Academic Average Grade */}
                          <td className="p-4">
                            <div className="flex items-center space-x-1.5">
                              <span className="text-xs font-semibold text-slate-700">
                                {student.grade.toFixed(1)}
                              </span>
                              <div className="text-[10px] font-semibold">
                                {student.grade >= 6.0 ? (
                                  <span className="text-emerald-600 bg-emerald-50 px-1 py-0.5 rounded-xs">Aprovado</span>
                                ) : (
                                  <span className="text-rose-600 bg-rose-50 px-1 py-0.5 rounded-xs animate-pulse">Recuperação</span>
                                )}
                              </div>
                            </div>
                          </td>

                          {/* Absences absolute hours */}
                          <td className="p-4">
                            <span className="text-xs font-bold font-mono text-slate-700">
                              {student.absences}h <span className="text-slate-400 text-[10px] font-normal">/ {student.workload}h</span>
                            </span>
                          </td>

                          {/* Absences rate % */}
                          <td className="p-4">
                            <div className="flex items-center space-x-2">
                              <span className={`text-xs font-semibold font-mono ${isFailed ? "text-rose-600 font-bold" : isRisk ? "text-amber-500 font-bold" : "text-emerald-600"}`}>
                                {rateVal.toFixed(1)}%
                              </span>
                              <div className="w-12 bg-slate-100 rounded-full h-1.5 overflow-hidden">
                                <div 
                                  className={`h-1.5 rounded-full ${isFailed ? "bg-rose-500" : isRisk ? "bg-amber-500" : "bg-emerald-500"}`}
                                  style={{ width: `${Math.min(100, rateVal)}%` }}
                                />
                              </div>
                            </div>
                          </td>

                          {/* Max limit percent indicator */}
                          <td className="p-4 text-xs font-medium text-slate-400">
                            {settings.maxAbsencePercent}%
                          </td>

                          {/* Remaining absences hours count till reproof */}
                          <td className="p-4">
                            {remaining < 0 ? (
                              <span className="text-[10px] font-extrabold text-rose-600 bg-rose-50 px-1.5 py-1 rounded-sm">
                                Excedido em {Math.abs(remaining)}h
                              </span>
                            ) : (
                              <span className={`text-xs font-bold font-mono ${remaining <= 2 ? "text-amber-500 animate-pulse font-extrabold" : "text-slate-600"}`}>
                                {remaining}h {remaining <= 2 ? "⚠️" : "restantes"}
                              </span>
                            )}
                          </td>

                          {/* Status Badge */}
                          <td className="p-4">
                            {statusBadge}
                          </td>

                          {/* Launch action adjustments */}
                          <td className="p-4 pr-6 text-right">
                            <div className="flex items-center justify-end space-x-1.5">
                              {/* -2h (remove absence) */}
                              <button
                                onClick={() => handleQuickAbsenceAdjust(student.id, -2)}
                                disabled={student.absences === 0}
                                className="px-2 py-1 text-[11px] font-bold font-mono border border-slate-200 rounded-md hover:bg-slate-50 text-slate-600 transition disabled:opacity-30 disabled:cursor-not-allowed"
                                title="Deduzir 2 horas (Presença retroativa)"
                              >
                                -2h
                              </button>

                              {/* +4h (add absence) */}
                              <button
                                onClick={() => handleQuickAbsenceAdjust(student.id, 4)}
                                className="px-2 py-1 text-[11px] font-bold font-mono bg-rose-50 text-rose-700 hover:bg-rose-100 rounded-md border border-rose-100 transition"
                                title="Lançar falta de 1 dia típico de aula (4 horas)"
                              >
                                +4h
                              </button>

                              <span className="text-slate-200">|</span>

                              {/* View Details */}
                              <button
                                onClick={() => setSelectedStudent(student)}
                                className="p-1 px-2 text-indigo-600 hover:text-white bg-indigo-50 hover:bg-indigo-600 rounded-md transition text-[11px] font-bold flex items-center space-x-0.5 cursor-pointer"
                                title="Análise Detalhada & Diário"
                              >
                                <Eye className="w-3.5 h-3.5" />
                                <span>Relatório</span>
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="p-8 text-center space-y-2">
                <p className="text-slate-400 text-sm font-medium">Nenhum estudante atende aos filtros de pesquisa selecionados acima.</p>
                <button
                  onClick={() => {
                    setSearch("");
                    setStatusFilter("all");
                    setProfileFilter("all");
                  }}
                  className="text-xs text-indigo-600 hover:text-indigo-800 font-semibold underline"
                >
                  Limpar todos os filtros ativos
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Informative Guidance Panel based on real SENAI-like instructor logic */}
        <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
          
          {/* Diagnostic Insights widgets box */}
          <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs space-y-4">
            <h3 className="font-bold text-slate-800 text-sm font-display uppercase tracking-wide flex items-center space-x-1.5 border-b border-slate-100 pb-3">
              <Sparkles className="w-4 h-4 text-indigo-500" />
              <span>Análise Contextual de Absenteísmo na Turma</span>
            </h3>

            <div className="grid grid-cols-2 gap-4 pb-2">
              <div className="bg-slate-50 p-3 rounded-lg text-center">
                <p className="text-[10px] uppercase font-bold text-slate-400">Trabalhadores Ativos</p>
                <p className="text-xl font-bold text-slate-700 mt-1">
                  {((workersCount / (totalStudentsCount || 1)) * 100).toFixed(0)}%
                </p>
                <p className="text-[9px] text-slate-400 mt-0.5">{workersCount} de {totalStudentsCount} alunos</p>
              </div>

              <div className="bg-slate-50 p-3 rounded-lg text-center">
                <p className="text-[10px] uppercase font-bold text-slate-400">Deslocamento Longo</p>
                <p className="text-xl font-bold text-slate-700 mt-1">
                  {((livesFarCount / (totalStudentsCount || 1)) * 100).toFixed(0)}%
                </p>
                <p className="text-[9px] text-slate-400 mt-0.5">{livesFarCount} que moram longe</p>
              </div>
            </div>

            <p className="text-xs text-slate-600 leading-relaxed">
              💡 <strong>Diagnóstico Cruzado:</strong> A média de faltas de alunos que trabalham é de <strong>{workersAvgAbsences}h</strong>, comparado com <strong>{nonWorkersAvgAbsences}h</strong> dos não-trabalhadores. Isso confirma a correlação estatística entre a dupla jornada (trabalho + estudos) e o absenteísmo na sua disciplina.
            </p>
          </div>

          {/* Quick legal compliance workflow help */}
          <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs space-y-4 flex flex-col justify-between">
            <div className="space-y-3">
              <h3 className="font-bold text-slate-800 text-sm font-display uppercase tracking-wide flex items-center space-x-1.5 border-b border-slate-100 pb-3">
                <AlertCircle className="w-4 h-4 text-indigo-500" />
                <span>Diretrizes de Intervenção Preventiva</span>
              </h3>
              
              <ul className="space-y-2 text-xs text-slate-600 leading-relaxed list-disc list-inside">
                <li><strong className="text-emerald-700">Com 15% de Faltas:</strong> Professor realiza diálogo preventivo e colhe justificativa informal.</li>
                <li><strong className="text-amber-500">Próximo de 20% de Faltas:</strong> Registro oficial de notificação preventiva via e-mail corporativo.</li>
                <li><strong className="text-rose-600">Atingiu 25%:</strong> Homologar reprova oficial e encaminhar atestados atrasados se aplicável.</li>
              </ul>
            </div>

            <p className="text-[10px] text-slate-400 pt-3 border-t border-slate-100 italic">
              *A regra geral do MEC e Regimento Escolar SENAI prevê 75% mínimo de frequência para aprovação curricular global.
            </p>
          </div>
        </section>
      </main>

      {/* MODALS TRIGGER COORDINATIONS */}

      {/* Student add & edit form overlay */}
      {showAddForm && (
        <StudentForm
          student={editingStudent}
          onClose={() => {
            setShowAddForm(false);
            setEditingStudent(null);
          }}
          onSave={handleSaveStudentForm}
          defaultWorkload={settings.defaultWorkload}
        />
      )}

      {/* Detailed analysis report card drawer modal */}
      {selectedStudent && (
        <StudentModal
          student={selectedStudent}
          settings={settings}
          onClose={() => setSelectedStudent(null)}
          onUpdateStudent={handleUpdateStudentFromModal}
        />
      )}

      {/* General Course criteria thresholds parameters drawer */}
      {showSettings && (
        <SettingsPanel
          settings={settings}
          onClose={() => setShowSettings(false)}
          onSave={handleSaveSettings}
          onReset={handleResetSettings}
        />
      )}
    </div>
  );
}
