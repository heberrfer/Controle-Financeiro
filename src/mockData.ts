import { Student, CourseSettings } from "./types";

export const INITIAL_SETTINGS: CourseSettings = {
  maxAbsencePercent: 25,
  attentionThreshold: 15,
  defaultWorkload: 100,
};

export const INITIAL_STUDENTS: Student[] = [
  {
    id: "1",
    name: "João Silva",
    email: "joao.silva@aluno.senai.br",
    workload: 100,
    absences: 28,
    grade: 5.5,
    works: true,
    livesFar: true,
    hasScholarship: false,
    justifiedAbsences: 4,
    absencesByDay: { seg: 16, ter: 4, qua: 4, qui: 2, sex: 2 },
    notes: "Aluno relata problemas constantes de transporte na segunda-feira devido ao horário de saída do trabalho (trabalho em regime de escala). Já conversado preliminarmente.",
    history: [
      { date: "2026-05-04", hours: 4, justified: false, reason: "Problema com ônibus no trajeto" },
      { date: "2026-05-11", hours: 4, justified: true, reason: "Consulta médica odontológica (Atestado apresentado)" },
      { date: "2026-05-18", hours: 4, justified: false, reason: "Atraso na saída do turno de trabalho" },
      { date: "2026-05-25", hours: 4, justified: false, reason: "Cansaço extremo e fadiga do trabalho" },
      { date: "2026-06-01", hours: 4, justified: false, reason: "Problemas pessoais" },
      { date: "2026-06-08", hours: 4, justified: false, reason: "Ausência sem justificativa informada" },
      { date: "2026-06-09", hours: 4, justified: false, reason: "Ausência sem justificativa informada" }
    ]
  },
  {
    id: "2",
    name: "Maria Souza",
    email: "maria.souza@aluno.senai.br",
    workload: 100,
    absences: 20,
    grade: 8.0,
    works: false,
    livesFar: false,
    hasScholarship: true,
    justifiedAbsences: 0,
    absencesByDay: { seg: 2, ter: 2, qua: 2, qui: 4, sex: 10 },
    notes: "Apesar de ter um excelente desempenho acadêmico (média 8.0), a aluna está com faltas acumuladas principalmente às sextas-feiras por motivos familiares. Precisa de acompanhamento preventivo.",
    history: [
      { date: "2026-05-15", hours: 4, justified: false, reason: "Viagem familiar de fim de semana" },
      { date: "2026-05-22", hours: 4, justified: false, reason: "Acompanhar mãe em consulta" },
      { date: "2026-05-29", hours: 4, justified: false, reason: "Motivos de força maior" },
      { date: "2026-06-05", hours: 4, justified: false, reason: "Ausência não justificada" },
      { date: "2026-06-11", hours: 4, justified: false, reason: "Imprevisto doméstico" }
    ]
  },
  {
    id: "3",
    name: "Pedro Santos",
    email: "pedro.santos@aluno.senai.br",
    workload: 100,
    absences: 8,
    grade: 9.2,
    works: false,
    livesFar: true,
    hasScholarship: false,
    justifiedAbsences: 0,
    absencesByDay: { seg: 0, ter: 4, qua: 0, qui: 4, sex: 0 },
    notes: "Excelente aluno, pontual e muito participativo. Faltas eventuais e justificadas informalmente devido a chuvas fortes que alagaram sua rua de acesso.",
    history: [
      { date: "2026-05-12", hours: 4, justified: false, reason: "Alagamento na rua por forte chuva" },
      { date: "2026-05-28", hours: 4, justified: false, reason: "Problemas pontuais de locomoção" }
    ]
  },
  {
    id: "4",
    name: "Ana Oliveira",
    email: "ana.oliveira@aluno.senai.br",
    workload: 100,
    absences: 23,
    grade: 6.2,
    works: true,
    livesFar: false,
    hasScholarship: false,
    justifiedAbsences: 4,
    absencesByDay: { seg: 0, ter: 2, qua: 3, qui: 14, sex: 4 },
    notes: "A aluna trabalha perto, mas nas quintas-feiras costuma fazer hora extra na empresa. Está extremamente próxima do limite de reprovação e possui baixo rendimento.",
    history: [
      { date: "2026-05-07", hours: 4, justified: false, reason: "Hora extra no trabalho" },
      { date: "2026-05-14", hours: 4, justified: true, reason: "Cuidado de dependente (atestado de acompanhamento)" },
      { date: "2026-05-21", hours: 4, justified: false, reason: "Hora extra no trabalho" },
      { date: "2026-05-28", hours: 4, justified: false, reason: "Congestionamento e atraso no trabalho" },
      { date: "2026-06-04", hours: 4, justified: false, reason: "Sobrecarga de tarefas domésticas" },
      { date: "2026-06-11", hours: 3, justified: false, reason: "Problemas pessoais" }
    ]
  },
  {
    id: "5",
    name: "Carlos Lima",
    email: "carlos.lima@aluno.senai.br",
    workload: 80,
    absences: 22,
    grade: 4.8,
    works: true,
    livesFar: true,
    hasScholarship: true,
    justifiedAbsences: 4,
    absencesByDay: { seg: 8, ter: 6, qua: 4, qui: 2, sex: 2 },
    notes: "Aluno já reprovado por excesso de faltas em relação à carga horária reduzida desta disciplina (80% frequência mínima exigida). Média acadêmica de 4.8. Requer reunião com coordenação de curso e tutoria.",
    history: [
      { date: "2026-05-04", hours: 4, justified: false, reason: "Início tardio nas aulas devido ao trabalho" },
      { date: "2026-05-05", hours: 4, justified: true, reason: "Tratamento odontológico regulamentado" },
      { date: "2026-05-11", hours: 4, justified: false, reason: "Falta de transporte público" },
      { date: "2026-05-18", hours: 4, justified: false, reason: "Sem justificativa informada" },
      { date: "2026-05-26", hours: 4, justified: false, reason: "Sobrecarga de trabalho" },
      { date: "2026-06-01", hours: 2, justified: false, reason: "Atraso no início da aula" }
    ]
  },
  {
    id: "6",
    name: "Beatriz Costa",
    email: "beatriz.costa@aluno.senai.br",
    workload: 100,
    absences: 12,
    grade: 7.5,
    works: false,
    livesFar: true,
    hasScholarship: false,
    justifiedAbsences: 0,
    absencesByDay: { seg: 2, ter: 2, qua: 6, qui: 2, sex: 0 },
    notes: "Aluna reside na região metropolitana, dependendo de transporte intermunicipal. Faltas ocasionais causadas por atrasos na linha de ônibus nos dias chuvosos.",
    history: [
      { date: "2026-05-06", hours: 4, justified: false, reason: "Quebra do ônibus metropolitano" },
      { date: "2026-05-13", hours: 4, justified: false, reason: "Problemas de trânsito na rodovia principal" },
      { date: "2026-05-20", hours: 4, justified: false, reason: "Atraso no embarque da linha Expressa" }
    ]
  },
  {
    id: "7",
    name: "André Souza",
    email: "andre.souza@aluno.senai.br",
    workload: 100,
    absences: 18,
    grade: 8.5,
    works: true,
    livesFar: true,
    hasScholarship: false,
    justifiedAbsences: 8,
    absencesByDay: { seg: 4, ter: 2, qua: 4, qui: 6, sex: 2 },
    notes: "Estudante muito esforçado, trabalha e estuda. Tem um bom desempenho nas provas, mas as faltas por cansaço físico estão se aproximando do limite de atenção.",
    history: [
      { date: "2026-05-05", hours: 2, justified: true, reason: "Atestado oficial de repouso físico" },
      { date: "2026-05-14", hours: 4, justified: true, reason: "Doação de sangue comprovada" },
      { date: "2026-05-15", hours: 4, justified: false, reason: "Cansaço e fadiga laboral extrema" },
      { date: "2026-05-27", hours: 4, justified: false, reason: "Reunião de fechamento na empresa" },
      { date: "2026-06-04", hours: 4, justified: false, reason: "Atraso na liberação corporativa" }
    ]
  },
  {
    id: "8",
    name: "Fernanda Lima",
    email: "fernanda.lima@aluno.senai.br",
    workload: 100,
    absences: 4,
    grade: 9.8,
    works: false,
    livesFar: false,
    hasScholarship: false,
    justifiedAbsences: 0,
    absencesByDay: { seg: 0, ter: 0, qua: 0, qui: 2, sex: 2 },
    notes: "Aluna exemplar com notas excelentes e frequência quase perfeita de 96%. Sempre presente, atua como monitora informal da turma ajudando colegas com dificuldades.",
    history: [
      { date: "2026-05-22", hours: 4, justified: false, reason: "Problema pessoal pontual resolvido no mesmo dia" }
    ]
  },
  {
    id: "9",
    name: "Mateus Ribeiro",
    email: "mateus.ribeiro@aluno.senai.br",
    workload: 100,
    absences: 24,
    grade: 5.0,
    works: true,
    livesFar: true,
    hasScholarship: false,
    justifiedAbsences: 0,
    absencesByDay: { seg: 4, ter: 4, qua: 4, qui: 4, sex: 8 },
    notes: "Situação extremamente preocupante. Possui 24 faltas acumuladas em uma carga horária de 100h (justamente no limiar de 25%). Se faltar mais 1 hora/classe, estará reprovado automaticamente. Média acadêmica é de 5.0 (abaixo da média desejada de 6.0).",
    history: [
      { date: "2026-05-08", hours: 4, justified: false, reason: "Sem aviso prévio" },
      { date: "2026-05-15", hours: 4, justified: false, reason: "Reclama de indisposição fadigada devido à fábrica" },
      { date: "2026-05-22", hours: 4, justified: false, reason: "Sem retorno de contato" },
      { date: "2026-05-29", hours: 4, justified: false, reason: "Problemas familiares de ordem financeira" },
      { date: "2026-06-05", hours: 4, justified: false, reason: "Faltou na sexta-feira de prova" },
      { date: "2026-06-12", hours: 4, justified: false, reason: "Extensão de horário no serviço" }
    ]
  }
];

export function getStoredData(): { students: Student[]; settings: CourseSettings } {
  try {
    const studentsStr = localStorage.getItem("students_attendance");
    const settingsStr = localStorage.getItem("course_settings");
    
    return {
      students: studentsStr ? JSON.parse(studentsStr) : INITIAL_STUDENTS,
      settings: settingsStr ? JSON.parse(settingsStr) : INITIAL_SETTINGS,
    };
  } catch (error) {
    console.error("Erro ao ler do localStorage, usando padrões:", error);
    return {
      students: INITIAL_STUDENTS,
      settings: INITIAL_SETTINGS,
    };
  }
}

export function saveStoredData(students: Student[], settings: CourseSettings) {
  try {
    localStorage.setItem("students_attendance", JSON.stringify(students));
    localStorage.setItem("course_settings", JSON.stringify(settings));
  } catch (error) {
    console.error("Erro ao salvar no localStorage:", error);
  }
}
