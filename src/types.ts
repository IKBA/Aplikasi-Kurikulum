export interface Teacher {
  id: string;
  code: number; // 1 - 34
  name: string;
  degree?: string;
  nip?: string;
  phone?: string;
  color?: string;
  maxJpPerDay?: number;
  unavailableSlots?: { day: string; period: number }[];
  isHomeroom?: boolean;
  notes?: string;
}

export interface Subject {
  id: string;
  code: string; // A, B, C, C1, D, etc.
  name: string;
  category: 'umum' | 'pilihan' | 'kejuruan' | 'muatan_lokal' | 'bk';
  color: string;
  defaultJp: number;
  jpGradeX?: number; // Alokasi Kelas 10 (Fase E)
  jpGradeXI?: number; // Alokasi Kelas 11 (Fase F)
  jpGradeXII?: number; // Alokasi Kelas 12 (Fase F)
  allowSplit?: boolean; // Izinkan pecah alokasi waktu ke hari lain (misal 4 JP -> 2+2, 5 JP -> 3+2)
  splitPattern?: 'auto' | '2+2' | '3+2' | '2+1' | 'single'; // Pola distribusi alokasi pertemuan
}

export function getSubjectJpForGrade(subject: Subject, grade?: 'X' | 'XI' | 'XII'): number {
  if (grade === 'X' && subject.jpGradeX !== undefined) return subject.jpGradeX;
  if (grade === 'XI' && subject.jpGradeXI !== undefined) return subject.jpGradeXI;
  if (grade === 'XII' && subject.jpGradeXII !== undefined) return subject.jpGradeXII;
  return subject.defaultJp;
}

export interface ClassGroup {
  id: string;
  name: string; // e.g., 'X.A', 'XI.B'
  grade: 'X' | 'XI' | 'XII';
  roomName?: string;
  homeroomTeacherId?: string;
}

export type DayOfWeek = 'SENIN' | 'SELASA' | 'RABU' | 'KAMIS' | 'JUMAT' | 'SABTU';

export interface TimeSlot {
  day: DayOfWeek;
  period: number; // 1 .. 10
  startTime: string;
  endTime: string;
  isBreak?: boolean;
  specialSlot?: string; // 'UPACARA', 'SENAM', 'ISTIRAHAT'
}

export interface TeacherAssignment {
  id: string;
  teacherId: string;
  subjectId: string;
  classId: string;
  totalJp: number;
}

export interface ScheduleItem {
  id: string;
  classId: string;
  day: 'SENIN' | 'SELASA' | 'RABU' | 'KAMIS' | 'JUMAT' | 'SABTU';
  period: number; // 1 .. 8
  subjectId?: string;
  teacherId?: string;
  isSpecial?: boolean;
  specialLabel?: string;
}

export interface Substitution {
  id: string;
  date: string;
  day: string;
  period: number;
  classId: string;
  subjectId: string;
  absentTeacherId: string;
  substituteTeacherId?: string;
  reason: 'Sakit' | 'Izin' | 'Dinas Luar' | 'Lainnya';
  taskDescription: string;
  status: 'Menunggu' | 'Dikonfirmasi' | 'Selesai';
}

export interface SchoolInfo {
  name: string;
  npsn?: string;
  address?: string;
  semester: 'Ganjil' | 'Genap';
  academicYear: string;
  principalName: string;
  principalNip: string;
  vicePrincipalName: string;
  vicePrincipalNip: string;
  city: string;
  signDate: string;
}

export type WorkingDaysFormat = '5_DAYS' | '6_DAYS';

export type FullDayVariant = '10_JP_FRIDAY_5' | '9_JP_FRIDAY_8';

export interface TimeSlotConfig {
  period: number;
  startTime: string;
  endTime: string;
  special?: string;
  isBreak?: boolean;
}

export interface ScheduleConfig {
  format: WorkingDaysFormat;
  fullDayVariant?: FullDayVariant;
  days: DayOfWeek[];
  periodsPerDay: Record<string, number>;
  timeSlots: Record<string, TimeSlotConfig[]>;
  splitBigSubjects?: boolean; // Izinkan pecah alokasi mapel besar (4-5 JP) ke hari berbeda (Default: true)
  maxJpPerMeeting?: number; // Maksimal JP per pertemuan dalam 1 hari (Default: 3)
}

export type DutyRole =
  | 'Koordinator Piket'
  | 'Piket Gerbang & 5S'
  | 'Piket KBM & Monitoring Kelas'
  | 'Piket Pelayanan Tamu & Izin'
  | 'Anggota Piket';

export interface DutyAssignment {
  id: string;
  day: DayOfWeek;
  teacherId: string;
  role: DutyRole;
  locationOrTask?: string;
  notes?: string;
}

export interface DutyJournalEntry {
  id: string;
  date: string;
  day: DayOfWeek;
  dutyTeacherIds: string[];
  coordinatorTeacherId?: string;
  kbmCondition: 'Tertib & Lancar' | 'Kondusif' | 'Sebagian Kelas Kosong' | 'Kendala Cuaca / Lainnya';
  incidents: string;
  lateStudents: string;
  notes: string;
  createdAt: string;
}

export type AdditionalDutyCategory =
  | 'struktural'
  | 'wali_kelas'
  | 'pembina_ekskul'
  | 'bimbingan_konseling'
  | 'tim_khusus'
  | 'lainnya';

export interface AdditionalDuty {
  id: string;
  teacherId: string;
  dutyName: string;
  category: AdditionalDutyCategory;
  equivalentJp: number; // e.g. 12 JP, 2 JP, 1 JP
  skNumber?: string;
  skDate?: string;
  notes?: string;
}

export interface AdditionalDutyPreset {
  name: string;
  category: AdditionalDutyCategory;
  defaultJp: number;
  description: string;
}

export interface TeacherWorkloadSummary {
  teacher: Teacher;
  kbmJp: number; // Beban Mengajar KBM (assignments / schedule)
  additionalJp: number; // Total Jam Ekivalensi Tugas Tambahan
  totalJp: number; // kbmJp + additionalJp
  duties: AdditionalDuty[];
  meetsStandard: boolean; // totalJp >= 24 (Permendikdasmen 11/2025)
  isUnderloaded: boolean; // totalJp < 24
  isOverloaded: boolean; // totalJp > 40
  statusLabel: 'Memenuhi Standar' | 'Kurang Jam' | 'Kelebihan Beban' | 'Belum Ditugaskan';
  regulationRef?: string; // "Permendikdasmen No. 11/2025"
  workingHoursText?: string; // "37 Jam 30 Menit / Minggu"
}

