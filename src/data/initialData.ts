import {
  Teacher,
  Subject,
  ClassGroup,
  TimeSlot,
  SchoolInfo,
  ScheduleItem,
  TeacherAssignment,
  ScheduleConfig,
  DutyAssignment,
  DutyJournalEntry,
  DayOfWeek,
  WorkingDaysFormat,
  FullDayVariant,
  AdditionalDuty,
  AdditionalDutyPreset
} from '../types';

export const initialSchoolInfo: SchoolInfo = {
  name: 'SMA NEGERI 1 LASOLO',
  npsn: '40402772',
  address: 'Jl. Poros Lasolo - Tinobu, Kec. Lasolo, Kab. Konawe Utara, Sulawesi Tenggara',
  semester: 'Ganjil',
  academicYear: '2026/2027',
  principalName: 'SURASDIN, S.Pd., M.M',
  principalNip: '197309082000121003',
  vicePrincipalName: 'SUPARMAN, S.Pd',
  vicePrincipalNip: '197504122002121008',
  city: 'Tinobu',
  signDate: '13 Juli 2026'
};

export const initialTeachers: Teacher[] = [
  { id: 't1', code: 1, name: 'Surasdin, S.Pd., M.M', nip: '197309082000121003', color: '#1e3a8a' },
  { id: 't2', code: 2, name: 'Suparman, S.Pd', nip: '197504122002121008', color: '#0369a1' },
  { id: 't3', code: 3, name: 'Aslina, S.Pd', nip: '197802152005012011', color: '#0d9488' },
  { id: 't4', code: 4, name: 'Asni Budugani, S.Pd', nip: '198006202008012015', color: '#059669' },
  { id: 't5', code: 5, name: 'Arniatin, S.Pd', nip: '198203102009022008', color: '#65a30d' },
  { id: 't6', code: 6, name: 'Rosalnawati, S.Pd', nip: '198308252010012022', color: '#ca8a04' },
  { id: 't7', code: 7, name: 'Riyani, S.Pd', nip: '198501142011012017', color: '#d97706' },
  { id: 't8', code: 8, name: 'Dr. Kamria, S.Pd., M.Si', nip: '197607092003122005', color: '#ea580c' },
  { id: 't9', code: 9, name: 'Abdul Kadir, S.Pd', nip: '197709182006041012', color: '#dc2626' },
  { id: 't10', code: 10, name: 'Hermawati, S.Pd', nip: '198111052008012019', color: '#e11d48' },
  { id: 't11', code: 11, name: 'Nurjana, S.Pd', nip: '198404162010012028', color: '#c026d3' },
  { id: 't12', code: 12, name: 'Hasnawati, S.Pd', nip: '198312012009032009', color: '#9333ea' },
  { id: 't13', code: 13, name: 'Arbais, S.Pd', nip: '197905222007011014', color: '#7c3aed' },
  { id: 't14', code: 14, name: 'Abd. Hadide L., S.Ag., M.Pd', nip: '197401032000031004', color: '#4f46e5' },
  { id: 't15', code: 15, name: 'Hendri, S.Pd', nip: '198609302011011009', color: '#2563eb' },
  { id: 't16', code: 16, name: 'Abdul Gani, S.Ag', nip: '197208142001121003', color: '#0891b2' },
  { id: 't17', code: 17, name: 'Elvira Hastaria R., S.Pd., Gr', nip: '199002172015032006', color: '#0d9488' },
  { id: 't18', code: 18, name: 'Dr. Asrianti, S.Pd, Gr., M.Pd', nip: '198805112014022003', color: '#16a34a' },
  { id: 't19', code: 19, name: 'Irpan Jaya, S.Pd., Gr', nip: '199104082019031011', color: '#84cc16' },
  { id: 't20', code: 20, name: 'Rima Melati, S.Pd, Gr., M.Pd', nip: '198906232015032007', color: '#eab308' },
  { id: 't21', code: 21, name: 'Rusminah Paturusi, S.Sos., Gr', nip: '198710122014032004', color: '#f97316' },
  { id: 't22', code: 22, name: 'Hasrani, S.Pd., Gr', nip: '199201052020122014', color: '#ef4444' },
  { id: 't23', code: 23, name: 'Muh. Ikbar, S.Pd., Gr', nip: '199307192022211007', color: '#f43f5e' },
  { id: 't24', code: 24, name: 'Yunita Ratnasari, S.Pd., Gr', nip: '199403282023212016', color: '#d946ef' },
  { id: 't25', code: 25, name: 'Muhammad Fitrah Ramadhan, S.Si., Gr', nip: '199505142024211009', color: '#a855f7' },
  { id: 't26', code: 26, name: 'Lilan Ardilan, S.Pd., Gr', nip: '199211202022211005', color: '#6366f1' },
  { id: 't27', code: 27, name: 'Siti Nurlana, S.Pd., Gr', nip: '199309152023212021', color: '#3b82f6' },
  { id: 't28', code: 28, name: 'Arisman, S.Pd., Gr', nip: '199108042020121008', color: '#06b6d4' },
  { id: 't29', code: 29, name: 'Ainun Zalssabilla, S.Pd., Gr', nip: '199612052024212018', color: '#14b8a6' },
  { id: 't30', code: 30, name: 'Eka Rachmania L.M., S.Pd., Gr', nip: '199407222023212019', color: '#22c55e' },
  { id: 't31', code: 31, name: 'Hasrawia, S.Pd', nip: '198703142014032002', color: '#84cc16' },
  { id: 't32', code: 32, name: 'Asnita, S.Pd., Gr', nip: '199010082019032014', color: '#f59e0b' },
  { id: 't33', code: 33, name: 'Ayu Firdayanti, S.Pd., Gr', nip: '199501172022212012', color: '#f97316' },
  { id: 't34', code: 34, name: 'Niken Sulastri, S.Si., Gr', nip: '199304192020122015', color: '#ef4444' },
];

export const initialSubjects: Subject[] = [
  { id: 'sA', code: 'A', name: 'Pendidikan Agama dan BP', category: 'umum', color: '#10b981', defaultJp: 3, jpGradeX: 3, jpGradeXI: 3, jpGradeXII: 3, allowSplit: false },
  { id: 'sB', code: 'B', name: 'Pendidikan Pancasila', category: 'umum', color: '#3b82f6', defaultJp: 2, jpGradeX: 2, jpGradeXI: 2, jpGradeXII: 2, allowSplit: false },
  { id: 'sC', code: 'C', name: 'Bahasa Indonesia', category: 'umum', color: '#f59e0b', defaultJp: 4, jpGradeX: 4, jpGradeXI: 3, jpGradeXII: 3, allowSplit: true, splitPattern: 'auto' },
  { id: 'sC1', code: 'C1', name: 'Bahasa Indonesia Tingkat Lanjut', category: 'pilihan', color: '#d97706', defaultJp: 5, jpGradeX: 0, jpGradeXI: 5, jpGradeXII: 5, allowSplit: true, splitPattern: 'auto' },
  { id: 'sD', code: 'D', name: 'Bahasa Inggris', category: 'umum', color: '#8b5cf6', defaultJp: 3, jpGradeX: 3, jpGradeXI: 3, jpGradeXII: 3, allowSplit: false },
  { id: 'sE', code: 'E', name: 'Matematika', category: 'umum', color: '#ec4899', defaultJp: 4, jpGradeX: 4, jpGradeXI: 3, jpGradeXII: 3, allowSplit: true, splitPattern: 'auto' },
  { id: 'sF', code: 'F', name: 'PJOK', category: 'umum', color: '#06b6d4', defaultJp: 3, jpGradeX: 3, jpGradeXI: 3, jpGradeXII: 3, allowSplit: false },
  { id: 'sG', code: 'G', name: 'Sejarah', category: 'umum', color: '#84cc16', defaultJp: 2, jpGradeX: 2, jpGradeXI: 2, jpGradeXII: 2, allowSplit: false },
  { id: 'sG1', code: 'G1', name: 'Sejarah Tingkat Lanjut', category: 'pilihan', color: '#65a30d', defaultJp: 5, jpGradeX: 0, jpGradeXI: 5, jpGradeXII: 5, allowSplit: true, splitPattern: 'auto' },
  { id: 'sH', code: 'H', name: 'Prakarya Kerajinan', category: 'umum', color: '#14b8a6', defaultJp: 2, jpGradeX: 2, jpGradeXI: 2, jpGradeXII: 2, allowSplit: false },
  { id: 'sI', code: 'I', name: 'Seni dan Budaya', category: 'umum', color: '#a855f7', defaultJp: 2, jpGradeX: 2, jpGradeXI: 2, jpGradeXII: 2, allowSplit: false },
  { id: 'sJ', code: 'J', name: 'Biologi', category: 'pilihan', color: '#22c55e', defaultJp: 5, jpGradeX: 3, jpGradeXI: 5, jpGradeXII: 5, allowSplit: true, splitPattern: 'auto' },
  { id: 'sK', code: 'K', name: 'Fisika', category: 'pilihan', color: '#38bdf8', defaultJp: 5, jpGradeX: 3, jpGradeXI: 5, jpGradeXII: 5, allowSplit: true, splitPattern: 'auto' },
  { id: 'sL', code: 'L', name: 'Kimia', category: 'pilihan', color: '#fb923c', defaultJp: 5, jpGradeX: 3, jpGradeXI: 5, jpGradeXII: 5, allowSplit: true, splitPattern: 'auto' },
  { id: 'sM', code: 'M', name: 'Geografi', category: 'pilihan', color: '#a3e635', defaultJp: 5, jpGradeX: 3, jpGradeXI: 5, jpGradeXII: 5, allowSplit: true, splitPattern: 'auto' },
  { id: 'sN', code: 'N', name: 'Ekonomi', category: 'pilihan', color: '#f43f5e', defaultJp: 5, jpGradeX: 3, jpGradeXI: 5, jpGradeXII: 5, allowSplit: true, splitPattern: 'auto' },
  { id: 'sO', code: 'O', name: 'Sosiologi', category: 'pilihan', color: '#6366f1', defaultJp: 5, jpGradeX: 3, jpGradeXI: 5, jpGradeXII: 5, allowSplit: true, splitPattern: 'auto' },
  { id: 'sP', code: 'P', name: 'Informatika', category: 'umum', color: '#0284c7', defaultJp: 3, jpGradeX: 3, jpGradeXI: 4, jpGradeXII: 4, allowSplit: true, splitPattern: 'auto' },
  { id: 'sQ', code: 'Q', name: 'Koding & Kecerdasan Artifisial', category: 'pilihan', color: '#7c3aed', defaultJp: 3, jpGradeX: 2, jpGradeXI: 3, jpGradeXII: 3, allowSplit: false },
  { id: 'sS', code: 'S', name: 'Bimbingan dan Konseling', category: 'bk', color: '#e11d48', defaultJp: 1, jpGradeX: 1, jpGradeXI: 1, jpGradeXII: 1, allowSplit: false },
];

export const initialClasses: ClassGroup[] = [
  { id: 'c1', name: 'X.A', grade: 'X', roomName: 'Ruang 01', homeroomTeacherId: 't3' },
  { id: 'c2', name: 'X.B', grade: 'X', roomName: 'Ruang 02', homeroomTeacherId: 't4' },
  { id: 'c3', name: 'X.C', grade: 'X', roomName: 'Ruang 03', homeroomTeacherId: 't5' },
  { id: 'c4', name: 'X.D', grade: 'X', roomName: 'Ruang 04', homeroomTeacherId: 't6' },
  { id: 'c5', name: 'X.E', grade: 'X', roomName: 'Ruang 05', homeroomTeacherId: 't7' },
  { id: 'c6', name: 'XI.A', grade: 'XI', roomName: 'Ruang 06', homeroomTeacherId: 't9' },
  { id: 'c7', name: 'XI.B', grade: 'XI', roomName: 'Ruang 07', homeroomTeacherId: 't10' },
  { id: 'c8', name: 'XI.C', grade: 'XI', roomName: 'Ruang 08', homeroomTeacherId: 't11' },
  { id: 'c9', name: 'XI.D', grade: 'XI', roomName: 'Ruang 09', homeroomTeacherId: 't12' },
  { id: 'c10', name: 'XI.E', grade: 'XI', roomName: 'Ruang 10', homeroomTeacherId: 't13' },
  { id: 'c11', name: 'XI.F', grade: 'XI', roomName: 'Ruang 11', homeroomTeacherId: 't14' },
  { id: 'c12', name: 'XII.A', grade: 'XII', roomName: 'Ruang 12', homeroomTeacherId: 't15' },
  { id: 'c13', name: 'XII.B', grade: 'XII', roomName: 'Ruang 13', homeroomTeacherId: 't16' },
  { id: 'c14', name: 'XII.C', grade: 'XII', roomName: 'Ruang 14', homeroomTeacherId: 't17' },
  { id: 'c15', name: 'XII.D', grade: 'XII', roomName: 'Ruang 15', homeroomTeacherId: 't18' },
  { id: 'c16', name: 'XII.E', grade: 'XII', roomName: 'Ruang 16', homeroomTeacherId: 't19' },
  { id: 'c17', name: 'XII.F', grade: 'XII', roomName: 'Ruang 17', homeroomTeacherId: 't20' },
];

export const initialTimeSlots6Days: Record<string, { period: number; startTime: string; endTime: string; special?: string }[]> = {
  SENIN: [
    { period: 1, startTime: '07.15', endTime: '08.00', special: 'UPACARA BENDERA' },
    { period: 2, startTime: '08.00', endTime: '08.45' },
    { period: 3, startTime: '08.45', endTime: '09.30' },
    { period: 4, startTime: '09.30', endTime: '10.15' },
    // Istirahat: 10.15 - 10.45
    { period: 5, startTime: '10.45', endTime: '11.30' },
    { period: 6, startTime: '11.30', endTime: '12.15' },
    { period: 7, startTime: '12.15', endTime: '13.00' },
    { period: 8, startTime: '13.00', endTime: '13.45' },
    { period: 9, startTime: '13.45', endTime: '14.30' },
    { period: 10, startTime: '14.30', endTime: '15.15' },
  ],
  SELASA: [
    { period: 1, startTime: '07.15', endTime: '08.00' },
    { period: 2, startTime: '08.00', endTime: '08.45' },
    { period: 3, startTime: '08.45', endTime: '09.30' },
    { period: 4, startTime: '09.30', endTime: '10.15' },
    // Istirahat: 10.15 - 10.45
    { period: 5, startTime: '10.45', endTime: '11.30' },
    { period: 6, startTime: '11.30', endTime: '12.15' },
    { period: 7, startTime: '12.15', endTime: '13.00' },
    { period: 8, startTime: '13.00', endTime: '13.45' },
    { period: 9, startTime: '13.45', endTime: '14.30' },
    { period: 10, startTime: '14.30', endTime: '15.15' },
  ],
  RABU: [
    { period: 1, startTime: '07.15', endTime: '08.00' },
    { period: 2, startTime: '08.00', endTime: '08.45' },
    { period: 3, startTime: '08.45', endTime: '09.30' },
    { period: 4, startTime: '09.30', endTime: '10.15' },
    // Istirahat: 10.15 - 10.45
    { period: 5, startTime: '10.45', endTime: '11.30' },
    { period: 6, startTime: '11.30', endTime: '12.15' },
    { period: 7, startTime: '12.15', endTime: '13.00' },
    { period: 8, startTime: '13.00', endTime: '13.45' },
    { period: 9, startTime: '13.45', endTime: '14.30' },
    { period: 10, startTime: '14.30', endTime: '15.15' },
  ],
  KAMIS: [
    { period: 1, startTime: '07.15', endTime: '08.00' },
    { period: 2, startTime: '08.00', endTime: '08.45' },
    { period: 3, startTime: '08.45', endTime: '09.30' },
    { period: 4, startTime: '09.30', endTime: '10.15' },
    // Istirahat: 10.15 - 10.45
    { period: 5, startTime: '10.45', endTime: '11.30' },
    { period: 6, startTime: '11.30', endTime: '12.15' },
    { period: 7, startTime: '12.15', endTime: '13.00' },
    { period: 8, startTime: '13.00', endTime: '13.45' },
    { period: 9, startTime: '13.45', endTime: '14.30' },
    { period: 10, startTime: '14.30', endTime: '15.15' },
  ],
  JUMAT: [
    { period: 1, startTime: '07.30', endTime: '08.15' },
    { period: 2, startTime: '08.15', endTime: '09.00' },
    // Istirahat: 09.00 - 09.15
    { period: 3, startTime: '09.15', endTime: '10.00' },
    { period: 4, startTime: '10.00', endTime: '10.45' },
    { period: 5, startTime: '10.45', endTime: '11.30' },
  ],
  SABTU: [
    { period: 1, startTime: '07.15', endTime: '08.00' },
    { period: 2, startTime: '08.00', endTime: '08.45' },
    { period: 3, startTime: '08.45', endTime: '09.30' },
    { period: 4, startTime: '09.30', endTime: '10.15' },
    // Istirahat: 10.15 - 10.45
    { period: 5, startTime: '10.45', endTime: '11.30' },
    { period: 6, startTime: '11.30', endTime: '12.15' },
    { period: 7, startTime: '12.15', endTime: '13.00' },
    { period: 8, startTime: '13.00', endTime: '13.45' },
    { period: 9, startTime: '13.45', endTime: '14.30' },
    { period: 10, startTime: '14.30', endTime: '15.15' },
  ],
};

// Alokasi Waktu 5 Hari Kerja (Full Day School) - Varian 10 JP (Senin-Kamis) & 5 JP (Jumat)
// Sesuai kode jam pelajaran resmi (Apel Pagi: 07.00 - 07.15, Istirahat: 10.15 - 10.45)
export const initialTimeSlots5Days_10JP: Record<string, { period: number; startTime: string; endTime: string; special?: string }[]> = {
  SENIN: [
    { period: 1, startTime: '07.15', endTime: '08.00', special: 'UPACARA BENDERA' },
    { period: 2, startTime: '08.00', endTime: '08.45' },
    { period: 3, startTime: '08.45', endTime: '09.30' },
    { period: 4, startTime: '09.30', endTime: '10.15' },
    // Istirahat: 10.15 - 10.45 (30 menit)
    { period: 5, startTime: '10.45', endTime: '11.30' },
    { period: 6, startTime: '11.30', endTime: '12.15' },
    { period: 7, startTime: '12.15', endTime: '13.00' },
    { period: 8, startTime: '13.00', endTime: '13.45' },
    { period: 9, startTime: '13.45', endTime: '14.30' },
    { period: 10, startTime: '14.30', endTime: '15.15' },
  ],
  SELASA: [
    { period: 1, startTime: '07.15', endTime: '08.00' },
    { period: 2, startTime: '08.00', endTime: '08.45' },
    { period: 3, startTime: '08.45', endTime: '09.30' },
    { period: 4, startTime: '09.30', endTime: '10.15' },
    // Istirahat: 10.15 - 10.45
    { period: 5, startTime: '10.45', endTime: '11.30' },
    { period: 6, startTime: '11.30', endTime: '12.15' },
    { period: 7, startTime: '12.15', endTime: '13.00' },
    { period: 8, startTime: '13.00', endTime: '13.45' },
    { period: 9, startTime: '13.45', endTime: '14.30' },
    { period: 10, startTime: '14.30', endTime: '15.15' },
  ],
  RABU: [
    { period: 1, startTime: '07.15', endTime: '08.00' },
    { period: 2, startTime: '08.00', endTime: '08.45' },
    { period: 3, startTime: '08.45', endTime: '09.30' },
    { period: 4, startTime: '09.30', endTime: '10.15' },
    // Istirahat: 10.15 - 10.45
    { period: 5, startTime: '10.45', endTime: '11.30' },
    { period: 6, startTime: '11.30', endTime: '12.15' },
    { period: 7, startTime: '12.15', endTime: '13.00' },
    { period: 8, startTime: '13.00', endTime: '13.45' },
    { period: 9, startTime: '13.45', endTime: '14.30' },
    { period: 10, startTime: '14.30', endTime: '15.15' },
  ],
  KAMIS: [
    { period: 1, startTime: '07.15', endTime: '08.00' },
    { period: 2, startTime: '08.00', endTime: '08.45' },
    { period: 3, startTime: '08.45', endTime: '09.30' },
    { period: 4, startTime: '09.30', endTime: '10.15' },
    // Istirahat: 10.15 - 10.45
    { period: 5, startTime: '10.45', endTime: '11.30' },
    { period: 6, startTime: '11.30', endTime: '12.15' },
    { period: 7, startTime: '12.15', endTime: '13.00' },
    { period: 8, startTime: '13.00', endTime: '13.45' },
    { period: 9, startTime: '13.45', endTime: '14.30' },
    { period: 10, startTime: '14.30', endTime: '15.15' },
  ],
  JUMAT: [
    { period: 1, startTime: '07.30', endTime: '08.15' },
    { period: 2, startTime: '08.15', endTime: '09.00' },
    // Istirahat: 09.00 - 09.15 (15 menit)
    { period: 3, startTime: '09.15', endTime: '10.00' },
    { period: 4, startTime: '10.00', endTime: '10.45' },
    { period: 5, startTime: '10.45', endTime: '11.30' },
  ],
};

// Alokasi Waktu 5 Hari Kerja - Varian Alternatif 9 JP (Senin-Kamis) & 8 JP (Jumat)
export const initialTimeSlots5Days_9JP: Record<string, { period: number; startTime: string; endTime: string; special?: string }[]> = {
  SENIN: [
    { period: 1, startTime: '07.15', endTime: '08.00', special: 'UPACARA BENDERA' },
    { period: 2, startTime: '08.00', endTime: '08.45' },
    { period: 3, startTime: '08.45', endTime: '09.30' },
    { period: 4, startTime: '09.30', endTime: '10.15' },
    // Istirahat: 10.15 - 10.45
    { period: 5, startTime: '10.45', endTime: '11.30' },
    { period: 6, startTime: '11.30', endTime: '12.15' },
    { period: 7, startTime: '12.15', endTime: '13.00' },
    { period: 8, startTime: '13.00', endTime: '13.45' },
    { period: 9, startTime: '13.45', endTime: '14.30' },
  ],
  SELASA: [
    { period: 1, startTime: '07.15', endTime: '08.00' },
    { period: 2, startTime: '08.00', endTime: '08.45' },
    { period: 3, startTime: '08.45', endTime: '09.30' },
    { period: 4, startTime: '09.30', endTime: '10.15' },
    { period: 5, startTime: '10.45', endTime: '11.30' },
    { period: 6, startTime: '11.30', endTime: '12.15' },
    { period: 7, startTime: '12.15', endTime: '13.00' },
    { period: 8, startTime: '13.00', endTime: '13.45' },
    { period: 9, startTime: '13.45', endTime: '14.30' },
  ],
  RABU: [
    { period: 1, startTime: '07.15', endTime: '08.00' },
    { period: 2, startTime: '08.00', endTime: '08.45' },
    { period: 3, startTime: '08.45', endTime: '09.30' },
    { period: 4, startTime: '09.30', endTime: '10.15' },
    { period: 5, startTime: '10.45', endTime: '11.30' },
    { period: 6, startTime: '11.30', endTime: '12.15' },
    { period: 7, startTime: '12.15', endTime: '13.00' },
    { period: 8, startTime: '13.00', endTime: '13.45' },
    { period: 9, startTime: '13.45', endTime: '14.30' },
  ],
  KAMIS: [
    { period: 1, startTime: '07.15', endTime: '08.00' },
    { period: 2, startTime: '08.00', endTime: '08.45' },
    { period: 3, startTime: '08.45', endTime: '09.30' },
    { period: 4, startTime: '09.30', endTime: '10.15' },
    { period: 5, startTime: '10.45', endTime: '11.30' },
    { period: 6, startTime: '11.30', endTime: '12.15' },
    { period: 7, startTime: '12.15', endTime: '13.00' },
    { period: 8, startTime: '13.00', endTime: '13.45' },
    { period: 9, startTime: '13.45', endTime: '14.30' },
  ],
  JUMAT: [
    { period: 1, startTime: '07.30', endTime: '08.15' },
    { period: 2, startTime: '08.15', endTime: '09.00' },
    // Istirahat: 09.00 - 09.15
    { period: 3, startTime: '09.15', endTime: '10.00' },
    { period: 4, startTime: '10.00', endTime: '10.45' },
    { period: 5, startTime: '10.45', endTime: '11.30' },
    // Istirahat Siang / Sholat Jumat: 11.30 - 13.00
    { period: 6, startTime: '13.00', endTime: '13.45' },
    { period: 7, startTime: '13.45', endTime: '14.30' },
    { period: 8, startTime: '14.30', endTime: '15.15' },
  ],
};

// Default time slots untuk 5 hari (menggunakan varian 10 JP & 5 JP sesuai permintaan)
export const initialTimeSlots5Days = initialTimeSlots5Days_10JP;

export const initialTimeSlots = initialTimeSlots6Days;

export const defaultScheduleConfig6Days: ScheduleConfig = {
  format: '6_DAYS',
  days: ['SENIN', 'SELASA', 'RABU', 'KAMIS', 'JUMAT', 'SABTU'],
  periodsPerDay: { SENIN: 8, SELASA: 8, RABU: 8, KAMIS: 8, JUMAT: 5, SABTU: 8 },
  timeSlots: initialTimeSlots6Days,
  splitBigSubjects: true,
  maxJpPerMeeting: 3
};

// Default Full Day 5 Hari: 10 JP (Senin - Kamis) & 5 JP (Jumat)
export const defaultScheduleConfig5Days_10JP: ScheduleConfig = {
  format: '5_DAYS',
  fullDayVariant: '10_JP_FRIDAY_5',
  days: ['SENIN', 'SELASA', 'RABU', 'KAMIS', 'JUMAT'],
  periodsPerDay: { SENIN: 10, SELASA: 10, RABU: 10, KAMIS: 10, JUMAT: 5 },
  timeSlots: initialTimeSlots5Days_10JP,
  splitBigSubjects: true,
  maxJpPerMeeting: 3
};

// Varian Full Day 5 Hari Alternatif: 9 JP (Senin - Kamis) & 8 JP (Jumat)
export const defaultScheduleConfig5Days_9JP: ScheduleConfig = {
  format: '5_DAYS',
  fullDayVariant: '9_JP_FRIDAY_8',
  days: ['SENIN', 'SELASA', 'RABU', 'KAMIS', 'JUMAT'],
  periodsPerDay: { SENIN: 9, SELASA: 9, RABU: 9, KAMIS: 9, JUMAT: 8 },
  timeSlots: initialTimeSlots5Days_9JP,
  splitBigSubjects: true,
  maxJpPerMeeting: 3
};

export const defaultScheduleConfig5Days: ScheduleConfig = defaultScheduleConfig5Days_10JP;

// Raw cell matrix as captured directly from SMAN 1 Lasolo 2026/2027 Timetable
// Format: class index -> day -> array of entries e.g. "C/6" or "UPACARA" or ""
export const rawScheduleData: Record<string, Record<string, string[]>> = {
  'X.A': {
    SENIN: ['UPACARA', '', 'C/6', 'C/6', 'E/17', 'E/17', 'M/28', 'M/28'],
    SELASA: ['M/28', 'A/31', 'A/31', 'A/31', 'L/25', 'L/25', 'L/25', 'H/30'],
    RABU: ['H/30', 'F/19', 'F/19', 'F/19', 'E/17', 'E/17', 'G/24', 'G/24'],
    KAMIS: ['G/24', 'B/12', 'B/12', 'K/34', 'K/34', 'K/34', 'O/21', 'O/21'],
    JUMAT: ['', 'O/21', 'J/30', 'J/30', 'J/30'],
    SABTU: ['C/6', 'C/6', 'N/3', 'N/3', 'N/3', 'P/23', 'P/23', 'D/10'],
  },
  'X.B': {
    SENIN: ['UPACARA', '', 'O/21', 'O/21', 'O/21', 'H/30', 'H/30', 'P/23'],
    SELASA: ['P/23', 'F/19', 'F/19', 'F/19', 'D/10', 'D/10', 'D/10', 'C/6'],
    RABU: ['C/6', 'B/12', 'B/12', 'L/25', 'L/25', 'L/25', 'K/34', 'K/34'],
    KAMIS: ['K/34', 'M/28', 'M/28', 'M/28', 'J/30', 'J/30', 'J/30', 'E/17'],
    JUMAT: ['', 'E/17', 'N/3', 'N/3', 'N/3'],
    SABTU: ['E/17', 'E/17', 'C/6', 'C/6', 'A/31', 'A/31', 'A/31', 'G/24'],
  },
  'X.C': {
    SENIN: ['UPACARA', '', 'D/10', 'D/10', 'D/10', 'B/12', 'B/12', 'C/6'],
    SELASA: ['C/6', 'M/28', 'M/28', 'M/28', 'C/6', 'C/6', 'N/3', 'N/3'],
    RABU: ['N/3', 'O/21', 'O/21', 'O/21', 'J/30', 'J/30', 'J/30', 'E/15'],
    KAMIS: ['E/15', 'P/23', 'P/23', 'F/19', 'F/19', 'F/19', 'L/11', 'L/11'],
    JUMAT: ['', 'L/11', 'H/32', 'H/32', 'K/34'],
    SABTU: ['K/34', 'K/34', 'E/15', 'E/15', 'G/24', 'G/24', 'G/24', 'A/31'],
  },
  'X.D': {
    SENIN: ['UPACARA', '', 'C/33', 'C/33', 'P/23', 'P/23', 'D/10', 'D/10'],
    SELASA: ['D/10', 'O/21', 'O/21', 'O/21', 'G/24', 'G/24', 'G/24', 'E/15'],
    RABU: ['E/15', 'J/30', 'J/30', 'J/30', 'F/19', 'F/19', 'F/19', 'B/12'],
    KAMIS: ['B/12', 'N/3', 'N/3', 'N/3', 'K/32', 'K/32', 'K/32', 'E/15'],
    JUMAT: ['', 'E/15', 'A/6', 'A/6', 'A/6'],
    SABTU: ['H/30', 'H/30', 'M/28', 'M/28', 'M/28', 'C/33', 'C/33', 'L/11'],
  },
  'X.E': {
    SENIN: ['UPACARA', '', 'H/30', 'H/30', 'C/33', 'C/33', 'L/11', 'L/11'],
    SELASA: ['L/11', 'P/23', 'P/23', 'J/30', 'J/30', 'J/30', 'A/31', 'A/31'],
    RABU: ['A/31', 'D/10', 'D/10', 'D/10', 'E/15', 'E/15', 'M/28', 'M/28'],
    KAMIS: ['M/28', 'K/32', 'K/32', 'K/32', 'G/24', 'G/24', 'G/24', 'B/12'],
    JUMAT: ['', 'B/12', 'O/21', 'O/21', 'O/21'],
    SABTU: ['C/33', 'C/33', 'F/19', 'F/19', 'F/19', 'N/3', 'N/3', 'N/3'],
  },
  'XI.A': {
    SENIN: ['UPACARA', '', 'K/34', 'K/34', 'K/34', 'J/25', 'J/25', 'C/22'],
    SELASA: ['C/22', 'L/11', 'L/11', 'E/15', 'E/15', 'Q/23', 'Q/23', 'Q/23'],
    RABU: ['S/29', 'L/11', 'L/11', 'L/11', 'G/9', 'G/9', 'A/31', 'A/31'],
    KAMIS: ['A/31', 'I/13', 'I/13', 'E/15', 'E/15', 'B/12', 'B/12', 'K/34'],
    JUMAT: ['', 'K/34', 'C/22', 'C/22', 'D/20'],
    SABTU: ['D/20', 'D/20', 'J/25', 'J/25', 'J/25', 'F/19', 'F/19', 'F/19'],
  },
  'XI.B': {
    SENIN: ['UPACARA', '', 'C/22', 'C/22', 'F/19', 'F/19', 'F/19', 'B/12'],
    SELASA: ['B/12', 'E/15', 'E/15', 'L/11', 'L/11', 'L/11', 'D/20', 'D/20'],
    RABU: ['D/20', 'G/9', 'G/9', 'K/34', 'K/34', 'K/34', 'J/25', 'J/25'],
    KAMIS: ['J/25', 'A/31', 'A/31', 'A/31', 'L/11', 'L/11', 'C1/33', 'C1/33'],
    JUMAT: ['', 'C1/33', 'K/34', 'K/34', 'C/22'],
    SABTU: ['C/22', 'S/29', 'C1/33', 'C1/33', 'E/15', 'E/15', 'I/13', 'I/13'],
  },
  'XI.C': {
    SENIN: ['UPACARA', '', 'E/15', 'E/15', 'C/22', 'C/22', 'A/31', 'A/31'],
    SELASA: ['A/31', 'C/22', 'C/22', 'F/26', 'F/26', 'F/26', 'K/34', 'K/34'],
    RABU: ['K/34', 'C1/33', 'C1/33', 'C1/33', 'D/20', 'D/20', 'D/20', 'L/11'],
    KAMIS: ['L/11', 'K/34', 'K/34', 'B/12', 'B/12', 'E/15', 'E/15', 'J/25'],
    JUMAT: ['', 'J/25', 'C1/33', 'C1/33', 'S/29'],
    SABTU: ['I/13', 'I/13', 'L/11', 'L/11', 'L/11', 'J/25', 'J/25', 'J/25'],
  },
  'XI.D': {
    SENIN: ['UPACARA', '', 'A/31', 'A/31', 'A/31', 'O/21', 'O/21', 'E/15'],
    SELASA: ['E/15', 'N/5', 'N/5', 'B/12', 'B/12', 'E/15', 'E/15', 'C/22'],
    RABU: ['C/22', 'M/28', 'M/28', 'S/29', 'C/22', 'C/22', 'O/21', 'O/21'],
    KAMIS: ['O/21', 'D/20', 'D/20', 'D/20', 'C1/33', 'C1/33', 'M/28', 'M/28'],
    JUMAT: ['', 'M/28', 'I/13', 'I/13', 'F/26'],
    SABTU: ['F/26', 'F/26', 'N/5', 'N/5', 'N/5', 'G/9', 'G/9', 'C1/33'],
  },
  'XI.E': {
    SENIN: ['UPACARA', '', 'B/12', 'B/12', 'E/15', 'E/15', 'G1/9', 'G1/9'],
    SELASA: ['G1/9', 'G/9', 'G/9', 'N/5', 'N/5', 'M/28', 'M/28', 'O/21'],
    RABU: ['O/21', 'E/15', 'E/15', 'M/28', 'M/28', 'M/28', 'S/29', 'C/22'],
    KAMIS: ['C/22', 'O/21', 'O/21', 'O/21', 'A/31', 'A/31', 'A/31', 'C/22'],
    JUMAT: ['', 'C/22', 'N/5', 'N/5', 'N/5'],
    SABTU: ['G1/9', 'G1/9', 'D/10', 'D/10', 'D/10', 'F/26', 'F/26', 'F/26'],
  },
  'XI.F': {
    SENIN: ['UPACARA', '', 'M/28', 'M/28', 'M/28', 'S/29', 'N/5', 'N/5'],
    SELASA: ['N/5', 'B/12', 'B/12', 'C/22', 'C/22', 'O/27', 'O/27', 'M/28'],
    RABU: ['M/28', 'C/22', 'C/22', 'A/31', 'A/31', 'A/31', 'G1/9', 'G1/9'],
    KAMIS: ['G1/9', 'E/15', 'E/15', 'F/26', 'F/26', 'F/26', 'D/10', 'D/10'],
    JUMAT: ['', 'D/10', 'G1/9', 'G1/9', 'O/27'],
    SABTU: ['O/27', 'O/27', 'G/9', 'G/9', 'I/13', 'I/13', 'E/15', 'E/15'],
  },
  'XII.A': {
    SENIN: ['UPACARA', '', 'P/16', 'P/16', 'P/16', 'C/4', 'C/4', 'E/17'],
    SELASA: ['E/17', 'G/24', 'G/24', 'J/32', 'J/32', 'C/4', 'C/4', 'P/16'],
    RABU: ['P/16', 'A/6', 'A/6', 'A/6', 'S/7', 'B/12', 'B/12', 'L/2'],
    KAMIS: ['L/2', 'D/8', 'D/8', 'D/8', 'I/13', 'I/13', 'K/23', 'K/23'],
    JUMAT: ['', 'K/23', 'E/17', 'E/17', 'F/18'],
    SABTU: ['F/18', 'F/18', 'K/23', 'K/23', 'J/32', 'J/32', 'J/32', 'L/2'],
  },
  'XII.B': {
    SENIN: ['UPACARA', '', 'E/17', 'E/17', 'L/2', 'L/2', 'D/8', 'D/8'],
    SELASA: ['D/8', 'F/18', 'F/18', 'F/18', 'P/16', 'P/16', 'P/16', 'E/17'],
    RABU: ['E/17', 'P/16', 'P/16', 'B/12', 'B/12', 'K/23', 'K/23', 'I/13'],
    KAMIS: ['I/13', 'G/24', 'G/24', 'K/23', 'K/23', 'K/23', 'S/7', 'J/32'],
    JUMAT: ['', 'J/32', 'C/4', 'C/4', 'J/32'],
    SABTU: ['J/32', 'J/32', 'C/4', 'C/4', 'L/2', 'L/2', 'L/2', 'A/6'],
  },
  'XII.C': {
    SENIN: ['UPACARA', '', 'F/18', 'F/18', 'F/18', 'J/32', 'J/32', 'L/2'],
    SELASA: ['L/2', 'C/4', 'C/4', 'K/23', 'K/23', 'E/17', 'E/17', 'G/24'],
    RABU: ['G/24', 'K/23', 'K/23', 'K/23', 'D/8', 'D/8', 'D/8', 'E/17'],
    KAMIS: ['E/17', 'P/16', 'P/16', 'P/16', 'L/2', 'L/2', 'L/2', 'I/13'],
    JUMAT: ['', 'I/13', 'S/7', 'B/12', 'B/12'],
    SABTU: ['C/4', 'C/4', 'P/16', 'P/16', 'A/6', 'A/6', 'A/6', 'J/32'],
  },
  'XII.D': {
    SENIN: ['UPACARA', '', 'D/8', 'D/8', 'D/8', 'O/27', 'O/27', 'C/4'],
    SELASA: ['C/4', 'E/17', 'E/17', 'C/4', 'C/4', 'N/5', 'N/5', 'M/14'],
    RABU: ['M/14', 'A/14', 'A/14', 'A/14', 'I/13', 'I/13', 'S/7', 'P/16'],
    KAMIS: ['P/16', 'E/17', 'E/17', 'N/5', 'N/5', 'N/5', 'O/27', 'O/27'],
    JUMAT: ['', 'O/27', 'F/18', 'F/18', 'F/18'],
    SABTU: ['B/12', 'B/12', 'G/24', 'G/24', 'P/16', 'P/16', 'P/16', 'M/14'],
  },
  'XII.E': {
    SENIN: ['UPACARA', '', 'C/4', 'C/4', 'F/26', 'F/26', 'F/26', 'G/24'],
    SELASA: ['G/24', 'M/14', 'M/14', 'E/17', 'E/17', 'B/12', 'B/12', 'N/5'],
    RABU: ['N/5', 'D/20', 'D/20', 'D/20', 'P/16', 'P/16', 'O/27', 'O/27'],
    KAMIS: ['O/27', 'C/4', 'C/4', 'E/17', 'E/17', 'S/7', 'N/5', 'N/5'],
    JUMAT: ['', 'N/5', 'O/27', 'O/27', 'M/14'],
    SABTU: ['M/14', 'M/14', 'I/13', 'I/13', 'A/14', 'A/14', 'A/14', 'P/16'],
  },
  'XII.F': {
    SENIN: ['UPACARA', '', 'I/13', 'I/13', 'G/9', 'G/9', 'P/16', 'P/16'],
    SELASA: ['P/16', 'D/20', 'D/20', 'D/20', 'A/14', 'A/14', 'A/14', 'B/12'],
    RABU: ['B/12', 'E/17', 'E/17', 'O/27', 'O/27', 'O/27', 'M/14', 'M/14'],
    KAMIS: ['M/14', 'O/27', 'O/27', 'C/4', 'C/4', 'E/17', 'E/17', 'P/16'],
    JUMAT: ['', 'P/16', 'M/14', 'M/14', 'S/7'],
    SABTU: ['N/5', 'N/5', 'F/26', 'F/26', 'F/26', 'N/5', 'N/5', 'N/5'],
  },
};

// Generate parsed ScheduleItem list from rawScheduleData
export const generateInitialSchedule = (classes: ClassGroup[], subjects: Subject[], teachers: Teacher[]): ScheduleItem[] => {
  const items: ScheduleItem[] = [];
  const days: ('SENIN' | 'SELASA' | 'RABU' | 'KAMIS' | 'JUMAT' | 'SABTU')[] = ['SENIN', 'SELASA', 'RABU', 'KAMIS', 'JUMAT', 'SABTU'];

  classes.forEach(c => {
    const classData = rawScheduleData[c.name];
    if (!classData) return;

    days.forEach(day => {
      const periods = classData[day] || [];
      periods.forEach((codeStr, idx) => {
        const periodNum = idx + 1;
        const id = `${c.id}-${day}-${periodNum}`;

        if (codeStr === 'UPACARA' && periodNum === 1) {
          items.push({
            id,
            classId: c.id,
            day,
            period: periodNum,
            isSpecial: true,
            specialLabel: 'UPACARA BENDERA'
          });
        } else if (codeStr && codeStr.includes('/')) {
          const [subjCode, teacherCodeStr] = codeStr.split('/');
          const teacherCode = parseInt(teacherCodeStr, 10);
          const subj = subjects.find(s => s.code === subjCode);
          const teacher = teachers.find(t => t.code === teacherCode);

          items.push({
            id,
            classId: c.id,
            day,
            period: periodNum,
            subjectId: subj?.id,
            teacherId: teacher?.id
          });
        } else {
          // Regular empty slot ready to be scheduled
          items.push({
            id,
            classId: c.id,
            day,
            period: periodNum
          });
        }
      });
    });
  });

  return items;
};

// Generate initial teacher assignments (SK Beban Mengajar) from preloaded schedule
export const generateInitialAssignments = (classes: ClassGroup[], subjects: Subject[], teachers: Teacher[]): TeacherAssignment[] => {
  const initialSched = generateInitialSchedule(classes, subjects, teachers);
  const map = new Map<string, TeacherAssignment>();

  initialSched.forEach(s => {
    if (s.teacherId && s.subjectId && !s.isSpecial) {
      const key = `${s.teacherId}-${s.subjectId}-${s.classId}`;
      const existing = map.get(key);
      if (existing) {
        existing.totalJp += 1;
      } else {
        map.set(key, {
          id: 'asg_' + key,
          teacherId: s.teacherId,
          subjectId: s.subjectId,
          classId: s.classId,
          totalJp: 1
        });
      }
    }
  });

  return Array.from(map.values());
};

// SOP Tugas Pokok Guru Piket Sesuai Standar Kemendikbud
export const SOP_GURU_PIKET = [
  {
    title: 'Penyambutan Siswa & Budaya 5S',
    desc: 'Hadir 15 menit sebelum bel masuk sekolah (06.45 WITA) di gerbang utama untuk menyambut siswa dan menerapkan budaya Senyum, Sapa, Salam, Sopan, Santun serta memantau ketertiban dan kerapian seragam atribut.'
  },
  {
    title: 'Pengendalian KBM & Bel Pergantian Jam',
    desc: 'Memastikan bel masuk dan pergantian jam berbunyi tepat waktu, memantau kehadiran pendidik di ruang kelas jam ke-1 s.d. jam terakhir, serta mengkondisikan kelas yang belum dimasuki guru.'
  },
  {
    title: 'Penanganan Guru Izin / Berhalangan & Substitusi',
    desc: 'Mengkoordinasikan pemberian lembar tugas mandiri bagi guru yang berhalangan hadir (sakit/izin/dinas luar) dan mendampingi atau memanggil guru pengganti (inval/substitusi).'
  },
  {
    title: 'Pelayanan Tamu Kedinasan & Izin Siswa',
    desc: 'Menerima tamu dinas maupun orang tua/wali siswa secara ramah di lobi/meja piket, mencatat di buku tamu, serta memvalidasi surat izin keluar lingkungan sekolah bagi siswa berkepentingan mendesak.'
  },
  {
    title: 'Pencatatan Jurnal & Pengawasan Ketertiban',
    desc: 'Mengawasi lingkungan sekolah selama jam istirahat, mencatat rekapitulasi siswa terlambat di buku catatan piket, serta mengisi Buku Jurnal Piket Harian sebelum KBM berakhir.'
  }
];

// Data Default Jadwal Guru Piket SMAN 1 Lasolo
export const initialDutyAssignments: DutyAssignment[] = [
  // SENIN
  { id: 'duty_1', day: 'SENIN', teacherId: 't8', role: 'Koordinator Piket', locationOrTask: 'Meja Utama Piket & Monitoring KBM', notes: 'Koordinasi umum upacara dan piket harian' },
  { id: 'duty_2', day: 'SENIN', teacherId: 't13', role: 'Piket Gerbang & 5S', locationOrTask: 'Gerbang Depan Sekolah', notes: 'Sambut siswa dan cek atribut seragam' },
  { id: 'duty_3', day: 'SENIN', teacherId: 't17', role: 'Piket KBM & Monitoring Kelas', locationOrTask: 'Lantai 1 & 2', notes: 'Kontrol kelancaran guru jam 1-8' },
  { id: 'duty_4', day: 'SENIN', teacherId: 't26', role: 'Piket Pelayanan Tamu & Izin', locationOrTask: 'Lobi Sekolah', notes: 'Buku tamu dinas & surat izin siswa' },
  { id: 'duty_5', day: 'SENIN', teacherId: 't27', role: 'Anggota Piket', locationOrTask: 'Area Kelas X & XI', notes: 'Membantu penanganan kelas kosong' },
  { id: 'duty_6', day: 'SENIN', teacherId: 't34', role: 'Anggota Piket', locationOrTask: 'Area Kelas XII & Lab', notes: 'Membantu rekap kehadiran siswa' },

  // SELASA
  { id: 'duty_7', day: 'SELASA', teacherId: 't6', role: 'Koordinator Piket', locationOrTask: 'Meja Utama Piket', notes: 'Memimpin piket Selasa dan cek jurnal' },
  { id: 'duty_8', day: 'SELASA', teacherId: 't9', role: 'Piket Gerbang & 5S', locationOrTask: 'Gerbang Depan Sekolah', notes: 'Penertiban siswa terlambat' },
  { id: 'duty_9', day: 'SELASA', teacherId: 't10', role: 'Piket KBM & Monitoring Kelas', locationOrTask: 'Lantai 1 & 2', notes: 'Distribusi tugas guru izin' },
  { id: 'duty_10', day: 'SELASA', teacherId: 't14', role: 'Piket Pelayanan Tamu & Izin', locationOrTask: 'Lobi Sekolah', notes: 'Layanan administrasi tamu' },
  { id: 'duty_11', day: 'SELASA', teacherId: 't32', role: 'Anggota Piket', locationOrTask: 'Area Kelas', notes: 'Monitoring ketertiban KBM' },
  { id: 'duty_12', day: 'SELASA', teacherId: 't33', role: 'Anggota Piket', locationOrTask: 'Perpustakaan & UKS', notes: 'Membantu piket UKS/Siswa sakit' },

  // RABU
  { id: 'duty_13', day: 'RABU', teacherId: 't2', role: 'Koordinator Piket', locationOrTask: 'Meja Utama Piket', notes: 'Wakasek / Koordinator piket Rabu' },
  { id: 'duty_14', day: 'RABU', teacherId: 't15', role: 'Piket Gerbang & 5S', locationOrTask: 'Gerbang Depan', notes: 'Penyambutan siswa pagi 5S' },
  { id: 'duty_15', day: 'RABU', teacherId: 't16', role: 'Piket KBM & Monitoring Kelas', locationOrTask: 'Blok Barat & Timur', notes: 'Kontrol kelas kosong & tugas mandiri' },
  { id: 'duty_16', day: 'RABU', teacherId: 't18', role: 'Piket Pelayanan Tamu & Izin', locationOrTask: 'Ruang Piket', notes: 'Pencatatan izin siswa darurat' },
  { id: 'duty_17', day: 'RABU', teacherId: 't30', role: 'Anggota Piket', locationOrTask: 'Area Kelas X', notes: 'Membantu pengisian jurnal' },
  { id: 'duty_18', day: 'RABU', teacherId: 't31', role: 'Anggota Piket', locationOrTask: 'Area Kelas XI & XII', notes: 'Pencegahan siswa nongkrong di kantin' },

  // KAMIS
  { id: 'duty_19', day: 'KAMIS', teacherId: 't3', role: 'Koordinator Piket', locationOrTask: 'Meja Utama Piket', notes: 'Koordinator piket hari Kamis' },
  { id: 'duty_20', day: 'KAMIS', teacherId: 't11', role: 'Piket Gerbang & 5S', locationOrTask: 'Gerbang Utama', notes: 'Sambut siswa pagi' },
  { id: 'duty_21', day: 'KAMIS', teacherId: 't19', role: 'Piket KBM & Monitoring Kelas', locationOrTask: 'Gedung KBM', notes: 'Memantau kedisiplinan jam KBM' },
  { id: 'duty_22', day: 'KAMIS', teacherId: 't20', role: 'Piket Pelayanan Tamu & Izin', locationOrTask: 'Lobi Utama', notes: 'Penerimaan tamu & pencatatan' },
  { id: 'duty_23', day: 'KAMIS', teacherId: 't23', role: 'Anggota Piket', locationOrTask: 'Area Lab & KBM', notes: 'Membantu inval guru berhalangan' },
  { id: 'duty_24', day: 'KAMIS', teacherId: 't29', role: 'Anggota Piket', locationOrTask: 'Area Lapangan & Kantin', notes: 'Kontrol lingkungan saat jam istirahat' },

  // JUMAT
  { id: 'duty_25', day: 'JUMAT', teacherId: 't5', role: 'Koordinator Piket', locationOrTask: 'Meja Utama Piket', notes: 'Koordinator piket Jumat bersih & ibadah' },
  { id: 'duty_26', day: 'JUMAT', teacherId: 't4', role: 'Piket Gerbang & 5S', locationOrTask: 'Gerbang Utama', notes: 'Sambut siswa pagi hari Jumat' },
  { id: 'duty_27', day: 'JUMAT', teacherId: 't12', role: 'Piket KBM & Monitoring Kelas', locationOrTask: 'Ruang Belajar', notes: 'Monitoring KBM singkat Jumat' },
  { id: 'duty_28', day: 'JUMAT', teacherId: 't21', role: 'Piket Pelayanan Tamu & Izin', locationOrTask: 'Lobi Sekolah', notes: 'Penerimaan tamu dan surat izin' },
  { id: 'duty_29', day: 'JUMAT', teacherId: 't24', role: 'Anggota Piket', locationOrTask: 'Masjid & Lapangan', notes: 'Persiapan sholat Jumat & penertiban' },

  // SABTU (Untuk format 6 hari)
  { id: 'duty_30', day: 'SABTU', teacherId: 't7', role: 'Koordinator Piket', locationOrTask: 'Meja Utama Piket', notes: 'Koordinator piket Sabtu pengembangan diri' },
  { id: 'duty_31', day: 'SABTU', teacherId: 't22', role: 'Piket Gerbang & 5S', locationOrTask: 'Gerbang Depan', notes: 'Sambut siswa dan penertiban atribut' },
  { id: 'duty_32', day: 'SABTU', teacherId: 't25', role: 'Piket KBM & Monitoring Kelas', locationOrTask: 'Ruang KBM', notes: 'Monitoring kegiatan belajar & ekskul' },
  { id: 'duty_33', day: 'SABTU', teacherId: 't28', role: 'Piket Pelayanan Tamu & Izin', locationOrTask: 'Lobi Sekolah', notes: 'Penerimaan tamu & izin ekstrakurikuler' },
  { id: 'duty_34', day: 'SABTU', teacherId: 't1', role: 'Anggota Piket', locationOrTask: 'Pengarah / Seluruh Area', notes: 'Supervisi umum dan keliling lingkungan' },
];

// Sample Jurnal Piket Harian
export const initialDutyJournals: DutyJournalEntry[] = [
  {
    id: 'jrn_1',
    date: '2026-11-09',
    day: 'SENIN',
    dutyTeacherIds: ['t8', 't13', 't17', 't26'],
    coordinatorTeacherId: 't8',
    kbmCondition: 'Tertib & Lancar',
    incidents: 'Upacara bendera berjalan khidmat. 3 siswa terlambat dibina dan diarahkan membersihkan taman sebelum masuk kelas jam ke-2.',
    lateStudents: 'Ahmad (X.A), Rifki (XI.C), Putri (XII.B)',
    notes: 'KBM jam 1 s.d 8 berlangsung kondusif. Guru izin: Abdul Kadir (dinas luar) telah diberikan lembar tugas mandiri di kelas X.C.',
    createdAt: '2026-11-09T14:00:00.000Z'
  }
];

// Helper to rebalance schedule between 5 Days and 6 Days format
export function rebalanceScheduleForFormat(
  currentSchedule: ScheduleItem[],
  targetFormat: WorkingDaysFormat,
  classes: ClassGroup[],
  variant: FullDayVariant = '10_JP_FRIDAY_5'
): ScheduleItem[] {
  if (targetFormat === '5_DAYS') {
    const result: ScheduleItem[] = [];
    const saturdayItemsByClass = new Map<string, ScheduleItem[]>();

    currentSchedule.forEach(s => {
      if (s.day === 'SABTU') {
        if (!s.isSpecial && (s.subjectId || s.teacherId)) {
          const list = saturdayItemsByClass.get(s.classId) || [];
          list.push(s);
          saturdayItemsByClass.set(s.classId, list);
        }
      } else {
        result.push(s);
      }
    });

    const weekDays: ('SENIN' | 'SELASA' | 'RABU' | 'KAMIS' | 'JUMAT')[] = ['SENIN', 'SELASA', 'RABU', 'KAMIS', 'JUMAT'];
    const getTargetMaxP = (d: string): number => {
      if (variant === '9_JP_FRIDAY_8') {
        return d === 'JUMAT' ? 8 : 9;
      }
      return d === 'JUMAT' ? 5 : 10;
    };

    classes.forEach(c => {
      const satItems = saturdayItemsByClass.get(c.id) || [];
      let satIdx = 0;

      weekDays.forEach(d => {
        const maxP = getTargetMaxP(d);
        for (let p = 1; p <= maxP; p++) {
          const existing = result.find(s => s.classId === c.id && s.day === d && s.period === p);
          if (!existing) {
            if (satIdx < satItems.length && !satItems[satIdx].isSpecial) {
              const itemToPlace = satItems[satIdx++];
              result.push({
                id: `${c.id}-${d}-${p}`,
                classId: c.id,
                day: d,
                period: p,
                subjectId: itemToPlace.subjectId,
                teacherId: itemToPlace.teacherId
              });
            } else {
              result.push({
                id: `${c.id}-${d}-${p}`,
                classId: c.id,
                day: d,
                period: p
              });
            }
          }
        }
      });
    });

    // If switching to 10_JP_FRIDAY_5, trim any Friday slots > 5 if coming from 9_JP_FRIDAY_8
    if (variant === '10_JP_FRIDAY_5') {
      return result.filter(s => {
        if (s.day === 'JUMAT' && s.period > 5) return false;
        return true;
      });
    }

    return result;
  } else {
    // Target 6_DAYS
    const result: ScheduleItem[] = [];
    const overflowItemsByClass = new Map<string, ScheduleItem[]>();

    currentSchedule.forEach(s => {
      if (s.day !== 'SABTU') {
        const maxP = s.day === 'JUMAT' ? 5 : 8;
        if (s.period > maxP) {
          if (!s.isSpecial && (s.subjectId || s.teacherId)) {
            const list = overflowItemsByClass.get(s.classId) || [];
            list.push(s);
            overflowItemsByClass.set(s.classId, list);
          }
        } else {
          result.push(s);
        }
      }
    });

    classes.forEach(c => {
      const overflow = overflowItemsByClass.get(c.id) || [];
      let overIdx = 0;

      for (let p = 1; p <= 8; p++) {
        const existing = currentSchedule.find(s => s.classId === c.id && s.day === 'SABTU' && s.period === p);
        if (existing && (existing.subjectId || existing.teacherId || existing.isSpecial)) {
          result.push(existing);
        } else if (overIdx < overflow.length) {
          const item = overflow[overIdx++];
          result.push({
            id: `${c.id}-SABTU-${p}`,
            classId: c.id,
            day: 'SABTU',
            period: p,
            subjectId: item.subjectId,
            teacherId: item.teacherId
          });
        } else {
          result.push({
            id: `${c.id}-SABTU-${p}`,
            classId: c.id,
            day: 'SABTU',
            period: p
          });
        }
      }
    });

    return result;
  }
}

// Preset Standar Tugas Tambahan Guru Sesuai Permendikdasmen No. 11 Tahun 2025 (Regulasi Terbaru 2025)
// Mencabut Permendikbud No. 15 Tahun 2018 & Permendikbudristek No. 25 Tahun 2024
// Total Beban Kerja Guru: 37 Jam 30 Menit / Minggu (Tatap Muka KBM 24 - 40 JP / Ekuivalensi Tugas Tambahan)
export const ADDITIONAL_DUTY_PRESETS: AdditionalDutyPreset[] = [
  {
    name: 'Wakil Kepala Sekolah (Kurikulum)',
    category: 'struktural',
    defaultJp: 12,
    description: 'Membantu Kepala Sekolah dalam perencanaan KBM, kurikulum, distribusi beban mengajar, dan evaluasi pembelajaran (Permendikdasmen 11/2025)'
  },
  {
    name: 'Wakil Kepala Sekolah (Kesiswaan)',
    category: 'struktural',
    defaultJp: 12,
    description: 'Membantu Kepala Sekolah dalam pembinaan karakter, kedisiplinan murid, dan kegiatan OSIS (Permendikdasmen 11/2025)'
  },
  {
    name: 'Wakil Kepala Sekolah (Sarana & Prasarana)',
    category: 'struktural',
    defaultJp: 12,
    description: 'Membantu Kepala Sekolah dalam pengelolaan inventaris, ruang belajar, dan fasilitas sekolah (Permendikdasmen 11/2025)'
  },
  {
    name: 'Wakil Kepala Sekolah (Humas)',
    category: 'struktural',
    defaultJp: 12,
    description: 'Membantu Kepala Sekolah dalam menjalin kemitraan orang tua murid, komite, dan instansi luar (Permendikdasmen 11/2025)'
  },
  {
    name: 'Kepala Perpustakaan Sekolah',
    category: 'struktural',
    defaultJp: 12,
    description: 'Pengelolaan bahan pustaka, literasi sekolah, dan fasilitas perpustakaan (Permendikdasmen 11/2025)'
  },
  {
    name: 'Kepala Laboratorium IPA / Komputer',
    category: 'struktural',
    defaultJp: 12,
    description: 'Pengelolaan ruang dan bahan praktikum IPA/Komputer, keselamatan kerja, dan jadwal lab (Permendikdasmen 11/2025)'
  },
  {
    name: 'Ketua Program Keahlian / Jurusan',
    category: 'struktural',
    defaultJp: 12,
    description: 'Pengembangan program kompetensi keahlian dan kemitraan dunia usaha/industri pada SMK (Permendikdasmen 11/2025)'
  },
  {
    name: 'Koordinator Bimbingan & Konseling (BK)',
    category: 'bimbingan_konseling',
    defaultJp: 12,
    description: 'Mengkoordinasikan pemetaan potensi dan konseling bagi murid (beban minimal 5 rombel/tahun, Permendikdasmen 11/2025)'
  },
  {
    name: 'Guru Wali (Pendampingan Murid Personal)',
    category: 'wali_kelas',
    defaultJp: 2,
    description: 'Peran baru Permendikdasmen 11/2025 untuk mendampingi perkembangan personal murid secara holistik dari awal masuk hingga lulus'
  },
  {
    name: 'Wali Kelas',
    category: 'wali_kelas',
    defaultJp: 2,
    description: 'Membimbing administrasi rombel, rapor, presensi, dan pembinaan moral murid (2 JP/rombel, Permendikdasmen 11/2025)'
  },
  {
    name: 'Pembina OSIS',
    category: 'pembina_ekskul',
    defaultJp: 2,
    description: 'Pembinaan kepengurusan OSIS, kepemimpinan murid, dan agenda peringatan hari besar (Permendikdasmen 11/2025)'
  },
  {
    name: 'Pembina Pramuka',
    category: 'pembina_ekskul',
    defaultJp: 2,
    description: 'Pembinaan gugus depan Gerakan Pramuka satuan pendidikan (Permendikdasmen 11/2025)'
  },
  {
    name: 'Pembina PMR & UKS',
    category: 'pembina_ekskul',
    defaultJp: 2,
    description: 'Pembinaan Palang Merah Remaja dan pelayanan pertolongan pertama kesehatan murid (Permendikdasmen 11/2025)'
  },
  {
    name: 'Pembina Paskibra',
    category: 'pembina_ekskul',
    defaultJp: 2,
    description: 'Pembinaan Pasukan Pengibar Bendera sekolah untuk upacara dan lomba baris-berbaris (Permendikdasmen 11/2025)'
  },
  {
    name: 'Pembina Rohis / Keagamaan',
    category: 'pembina_ekskul',
    defaultJp: 2,
    description: 'Pembinaan kegiatan kerohanian, sholat berjamaah, dan kegiatan keagamaan murid (Permendikdasmen 11/2025)'
  },
  {
    name: 'Pembina Olahraga & Seni',
    category: 'pembina_ekskul',
    defaultJp: 2,
    description: 'Pembinaan klub olahraga prestasi (voli, futsal, bulutangkis) dan sanggar seni budaya (Permendikdasmen 11/2025)'
  },
  {
    name: 'Koordinator Komunitas Belajar (Kombel) / PKB / MGMP',
    category: 'tim_khusus',
    defaultJp: 2,
    description: 'Penggerak Komunitas Belajar (Kombel) intra sekolah dan koordinator Pengembangan Keprofesian Berkelanjutan (Permendikdasmen 11/2025)'
  },
  {
    name: 'Tim Pencegahan & Penanganan Kekerasan (TPPK)',
    category: 'tim_khusus',
    defaultJp: 2,
    description: 'Satgas TPPK satuan pendidikan sesuai Permendikbudristek No. 46/2023 & Permendikdasmen 11/2025'
  },
  {
    name: 'Tim Penjaminan Mutu Satuan Pendidikan (TPMPS)',
    category: 'tim_khusus',
    defaultJp: 2,
    description: 'Pengembangan, pelaksanaan, dan pemantauan standar mutu pendidikan sekolah (Permendikdasmen 11/2025)'
  },
  {
    name: 'Guru Piket Mingguan',
    category: 'tim_khusus',
    defaultJp: 1,
    description: 'Piket ketertiban, penyambutan 5S, monitoring jam KBM, dan layanan tamu dinas (Permendikdasmen 11/2025)'
  },
  {
    name: 'Tugas Tambahan Lainnya',
    category: 'lainnya',
    defaultJp: 2,
    description: 'Penugasan khusus lainnya berdasarkan Surat Keputusan Kepala Sekolah sesuai regulasi 2025'
  }
];

// Data Default Tugas Tambahan Guru SMAN 1 Lasolo TP 2026/2027
export const initialAdditionalDuties: AdditionalDuty[] = [
  // 1. Unsur Pimpinan & Struktural
  {
    id: 'adt_1',
    teacherId: 't2', // Suparman, S.Pd
    dutyName: 'Wakil Kepala Sekolah (Kurikulum)',
    category: 'struktural',
    equivalentJp: 12,
    skNumber: '800/011/SMAN1-LSL/2026',
    skDate: '13 Juli 2026',
    notes: 'Penanggung jawab pembagian beban mengajar & jadwal pelajaran'
  },
  {
    id: 'adt_2',
    teacherId: 't3', // Aslina, S.Pd
    dutyName: 'Wakil Kepala Sekolah (Kesiswaan)',
    category: 'struktural',
    equivalentJp: 12,
    skNumber: '800/011/SMAN1-LSL/2026',
    skDate: '13 Juli 2026',
    notes: 'Penanggung jawab kegiatan kesiswaan, kedisiplinan & OSIS'
  },
  {
    id: 'adt_3',
    teacherId: 't13', // Arbais, S.Pd
    dutyName: 'Wakil Kepala Sekolah (Sarana & Prasarana)',
    category: 'struktural',
    equivalentJp: 12,
    skNumber: '800/011/SMAN1-LSL/2026',
    skDate: '13 Juli 2026',
    notes: 'Pengelolaan aset, ruang belajar, dan sarana KBM'
  },
  {
    id: 'adt_4',
    teacherId: 't5', // Arniatin, S.Pd
    dutyName: 'Wakil Kepala Sekolah (Humas)',
    category: 'struktural',
    equivalentJp: 12,
    skNumber: '800/011/SMAN1-LSL/2026',
    skDate: '13 Juli 2026',
    notes: 'Kerjasama instansi, komite sekolah & kemitraan masyarakat'
  },
  {
    id: 'adt_5',
    teacherId: 't7', // Riyani, S.Pd
    dutyName: 'Kepala Perpustakaan Sekolah',
    category: 'struktural',
    equivalentJp: 12,
    skNumber: '800/012/SMAN1-LSL/2026',
    skDate: '13 Juli 2026',
    notes: 'Pengelolaan perpustakaan sekolah & penggerak literasi'
  },
  {
    id: 'adt_6',
    teacherId: 't8', // Dr. Kamria, S.Pd., M.Si
    dutyName: 'Kepala Laboratorium IPA / Komputer',
    category: 'struktural',
    equivalentJp: 12,
    skNumber: '800/012/SMAN1-LSL/2026',
    skDate: '13 Juli 2026',
    notes: 'Pengelolaan ruang laboratorium sains, fisika, kimia, biologi & TIK'
  },

  // 2. Wali Kelas Fase E (Kelas X)
  {
    id: 'adt_7',
    teacherId: 't3',
    dutyName: 'Wali Kelas X.A',
    category: 'wali_kelas',
    equivalentJp: 2,
    skNumber: '800/014/SMAN1-LSL/2026',
    skDate: '13 Juli 2026',
    notes: 'Pembimbing rombel X.A (Ruang 01)'
  },
  {
    id: 'adt_8',
    teacherId: 't4',
    dutyName: 'Wali Kelas X.B',
    category: 'wali_kelas',
    equivalentJp: 2,
    skNumber: '800/014/SMAN1-LSL/2026',
    skDate: '13 Juli 2026',
    notes: 'Pembimbing rombel X.B (Ruang 02)'
  },
  {
    id: 'adt_9',
    teacherId: 't5',
    dutyName: 'Wali Kelas X.C',
    category: 'wali_kelas',
    equivalentJp: 2,
    skNumber: '800/014/SMAN1-LSL/2026',
    skDate: '13 Juli 2026',
    notes: 'Pembimbing rombel X.C (Ruang 03)'
  },
  {
    id: 'adt_10',
    teacherId: 't6',
    dutyName: 'Wali Kelas X.D',
    category: 'wali_kelas',
    equivalentJp: 2,
    skNumber: '800/014/SMAN1-LSL/2026',
    skDate: '13 Juli 2026',
    notes: 'Pembimbing rombel X.D (Ruang 04)'
  },
  {
    id: 'adt_11',
    teacherId: 't7',
    dutyName: 'Wali Kelas X.E',
    category: 'wali_kelas',
    equivalentJp: 2,
    skNumber: '800/014/SMAN1-LSL/2026',
    skDate: '13 Juli 2026',
    notes: 'Pembimbing rombel X.E (Ruang 05)'
  },

  // 3. Wali Kelas Fase F (Kelas XI)
  {
    id: 'adt_12',
    teacherId: 't9',
    dutyName: 'Wali Kelas XI.A',
    category: 'wali_kelas',
    equivalentJp: 2,
    skNumber: '800/014/SMAN1-LSL/2026',
    skDate: '13 Juli 2026',
    notes: 'Pembimbing rombel XI.A (Ruang 06)'
  },
  {
    id: 'adt_13',
    teacherId: 't10',
    dutyName: 'Wali Kelas XI.B',
    category: 'wali_kelas',
    equivalentJp: 2,
    skNumber: '800/014/SMAN1-LSL/2026',
    skDate: '13 Juli 2026',
    notes: 'Pembimbing rombel XI.B (Ruang 07)'
  },
  {
    id: 'adt_14',
    teacherId: 't11',
    dutyName: 'Wali Kelas XI.C',
    category: 'wali_kelas',
    equivalentJp: 2,
    skNumber: '800/014/SMAN1-LSL/2026',
    skDate: '13 Juli 2026',
    notes: 'Pembimbing rombel XI.C (Ruang 08)'
  },
  {
    id: 'adt_15',
    teacherId: 't12',
    dutyName: 'Wali Kelas XI.D',
    category: 'wali_kelas',
    equivalentJp: 2,
    skNumber: '800/014/SMAN1-LSL/2026',
    skDate: '13 Juli 2026',
    notes: 'Pembimbing rombel XI.D (Ruang 09)'
  },
  {
    id: 'adt_16',
    teacherId: 't13',
    dutyName: 'Wali Kelas XI.E',
    category: 'wali_kelas',
    equivalentJp: 2,
    skNumber: '800/014/SMAN1-LSL/2026',
    skDate: '13 Juli 2026',
    notes: 'Pembimbing rombel XI.E (Ruang 10)'
  },
  {
    id: 'adt_17',
    teacherId: 't14',
    dutyName: 'Wali Kelas XI.F',
    category: 'wali_kelas',
    equivalentJp: 2,
    skNumber: '800/014/SMAN1-LSL/2026',
    skDate: '13 Juli 2026',
    notes: 'Pembimbing rombel XI.F (Ruang 11)'
  },

  // 4. Wali Kelas Fase F (Kelas XII)
  {
    id: 'adt_18',
    teacherId: 't15',
    dutyName: 'Wali Kelas XII.A',
    category: 'wali_kelas',
    equivalentJp: 2,
    skNumber: '800/014/SMAN1-LSL/2026',
    skDate: '13 Juli 2026',
    notes: 'Pembimbing rombel XII.A (Ruang 12)'
  },
  {
    id: 'adt_19',
    teacherId: 't16',
    dutyName: 'Wali Kelas XII.B',
    category: 'wali_kelas',
    equivalentJp: 2,
    skNumber: '800/014/SMAN1-LSL/2026',
    skDate: '13 Juli 2026',
    notes: 'Pembimbing rombel XII.B (Ruang 13)'
  },
  {
    id: 'adt_20',
    teacherId: 't17',
    dutyName: 'Wali Kelas XII.C',
    category: 'wali_kelas',
    equivalentJp: 2,
    skNumber: '800/014/SMAN1-LSL/2026',
    skDate: '13 Juli 2026',
    notes: 'Pembimbing rombel XII.C (Ruang 14)'
  },
  {
    id: 'adt_21',
    teacherId: 't18',
    dutyName: 'Wali Kelas XII.D',
    category: 'wali_kelas',
    equivalentJp: 2,
    skNumber: '800/014/SMAN1-LSL/2026',
    skDate: '13 Juli 2026',
    notes: 'Pembimbing rombel XII.D (Ruang 15)'
  },
  {
    id: 'adt_22',
    teacherId: 't19',
    dutyName: 'Wali Kelas XII.E',
    category: 'wali_kelas',
    equivalentJp: 2,
    skNumber: '800/014/SMAN1-LSL/2026',
    skDate: '13 Juli 2026',
    notes: 'Pembimbing rombel XII.E (Ruang 16)'
  },
  {
    id: 'adt_23',
    teacherId: 't20',
    dutyName: 'Wali Kelas XII.F',
    category: 'wali_kelas',
    equivalentJp: 2,
    skNumber: '800/014/SMAN1-LSL/2026',
    skDate: '13 Juli 2026',
    notes: 'Pembimbing rombel XII.F (Ruang 17)'
  },

  // 5. Pembina Organisasi & Ekstrakurikuler
  {
    id: 'adt_24',
    teacherId: 't9', // Abdul Kadir, S.Pd
    dutyName: 'Pembina OSIS',
    category: 'pembina_ekskul',
    equivalentJp: 2,
    skNumber: '800/015/SMAN1-LSL/2026',
    skDate: '13 Juli 2026',
    notes: 'Pembina kegiatan kesiswaan & kepengurusan OSIS'
  },
  {
    id: 'adt_25',
    teacherId: 't4', // Asni Budugani, S.Pd
    dutyName: 'Pembina Pramuka',
    category: 'pembina_ekskul',
    equivalentJp: 2,
    skNumber: '800/015/SMAN1-LSL/2026',
    skDate: '13 Juli 2026',
    notes: 'Pembina Gugus Depan Pramuka SMAN 1 Lasolo'
  },
  {
    id: 'adt_26',
    teacherId: 't17', // Elvira Hastaria R., S.Pd., Gr
    dutyName: 'Pembina PMR & UKS',
    category: 'pembina_ekskul',
    equivalentJp: 2,
    skNumber: '800/015/SMAN1-LSL/2026',
    skDate: '13 Juli 2026',
    notes: 'Pembina Palang Merah Remaja dan ruang UKS'
  },
  {
    id: 'adt_27',
    teacherId: 't19', // Irpan Jaya, S.Pd., Gr
    dutyName: 'Pembina Paskibra',
    category: 'pembina_ekskul',
    equivalentJp: 2,
    skNumber: '800/015/SMAN1-LSL/2026',
    skDate: '13 Juli 2026',
    notes: 'Pelatih & pembina Pasukan Pengibar Bendera'
  },
  {
    id: 'adt_28',
    teacherId: 't14', // Abd. Hadide L., S.Ag., M.Pd
    dutyName: 'Pembina Rohis / Keagamaan',
    category: 'pembina_ekskul',
    equivalentJp: 2,
    skNumber: '800/015/SMAN1-LSL/2026',
    skDate: '13 Juli 2026',
    notes: 'Pembina kegiatan kerohanian Islam & ibadah siswa'
  },
  {
    id: 'adt_29',
    teacherId: 't15', // Hendri, S.Pd
    dutyName: 'Pembina Olahraga & Seni',
    category: 'pembina_ekskul',
    equivalentJp: 2,
    skNumber: '800/015/SMAN1-LSL/2026',
    skDate: '13 Juli 2026',
    notes: 'Koordinator kompetisi O2SN & FLS2N'
  },

  // 6. Tim Khusus Sekolah
  {
    id: 'adt_30',
    teacherId: 't11', // Nurjana, S.Pd
    dutyName: 'Koordinator PKB / PKG',
    category: 'tim_khusus',
    equivalentJp: 2,
    skNumber: '800/016/SMAN1-LSL/2026',
    skDate: '13 Juli 2026',
    notes: 'Koordinator penilaian kinerja guru & pengembangan keprofesian'
  },
  {
    id: 'adt_31',
    teacherId: 't18', // Dr. Asrianti, S.Pd, Gr., M.Pd
    dutyName: 'Tim Pencegahan & Penanganan Kekerasan (TPPK)',
    category: 'tim_khusus',
    equivalentJp: 2,
    skNumber: '800/016/SMAN1-LSL/2026',
    skDate: '13 Juli 2026',
    notes: 'Ketua Satgas TPPK satuan pendidikan'
  },
  {
    id: 'adt_32',
    teacherId: 't2', // Suparman, S.Pd
    dutyName: 'Tim Penjaminan Mutu Pendidikan Sekolah (TPMPS)',
    category: 'tim_khusus',
    equivalentJp: 2,
    skNumber: '800/016/SMAN1-LSL/2026',
    skDate: '13 Juli 2026',
    notes: 'Sekretaris tim penjaminan mutu sekolah'
  }
];

