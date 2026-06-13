export interface AbsenceRecord {
  date: string;
  hours: number;
  justified: boolean;
  reason?: string;
}

export interface Student {
  id: string;
  name: string;
  email: string;
  workload: number; // total course workload (e.g., 80 hours, 100 hours)
  absences: number; // total accumulated absences in hours
  grade: number; // academic average grade (0 to 10)
  works: boolean; // if student works
  livesFar: boolean; // if student lives far from school/university
  hasScholarship: boolean; // if student has a scholarship or financial help
  justifiedAbsences: number; // hours of justified absences (needs at least some documents)
  absencesByDay: {
    seg: number; // segunda-feira
    ter: number; // terça-feira
    qua: number; // quarta-feira
    qui: number; // quinta-feira
    sex: number; // sexta-feira
  };
  notes: string;
  history: AbsenceRecord[];
}

export interface CourseSettings {
  maxAbsencePercent: number; // e.g., 25
  attentionThreshold: number; // e.g., 15 (warn when student crosses this threshold, but still below 25)
  defaultWorkload: number; // e.g., 100
}
