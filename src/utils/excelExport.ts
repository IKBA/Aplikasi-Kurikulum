import * as XLSX from 'xlsx';
import { ScheduleItem, Teacher, ClassGroup, Subject, SchoolInfo, TeacherAssignment, DayOfWeek, AdditionalDuty } from '../types';

export function exportMasterScheduleToExcel(
  schoolInfo: SchoolInfo,
  classes: ClassGroup[],
  teachers: Teacher[],
  subjects: Subject[],
  schedule: ScheduleItem[],
  customDays?: DayOfWeek[],
  getPeriodCount?: (day: string) => number
) {
  const teacherMap = new Map(teachers.map(t => [t.id, t]));
  const subjectMap = new Map(subjects.map(s => [s.id, s]));

  const days: DayOfWeek[] = customDays || [
    'SENIN', 'SELASA', 'RABU', 'KAMIS', 'JUMAT', 'SABTU'
  ];

  const getDayCount = (day: string) => {
    if (getPeriodCount) return getPeriodCount(day);
    return day === 'JUMAT' ? 5 : 8;
  };

  // Build rows
  const rows: (string | number)[][] = [];

  // Title rows
  rows.push([`JADWAL PELAJARAN ${schoolInfo.name.toUpperCase()}`]);
  rows.push([`SEMESTER ${schoolInfo.semester.toUpperCase()} TAHUN PELAJARAN ${schoolInfo.academicYear}`]);
  rows.push([]);

  // Header 1: Days
  const headerDays: string[] = ['KELAS'];
  days.forEach(day => {
    const count = getDayCount(day);
    headerDays.push(day);
    for (let i = 1; i < count; i++) {
      headerDays.push(''); // for spanning
    }
  });
  rows.push(headerDays);

  // Header 2: Period Numbers
  const headerPeriods: (string | number)[] = [''];
  days.forEach(day => {
    const count = getDayCount(day);
    for (let p = 1; p <= count; p++) {
      headerPeriods.push(p);
    }
  });
  rows.push(headerPeriods);

  // Class rows
  classes.forEach(c => {
    const row: string[] = [c.name];

    days.forEach(day => {
      const maxP = getDayCount(day);
      for (let p = 1; p <= maxP; p++) {
        const item = schedule.find(s => s.classId === c.id && s.day === day && s.period === p);
        if (!item) {
          row.push('-');
        } else if (item.isSpecial) {
          row.push(item.specialLabel || 'KEGIATAN');
        } else if (item.subjectId && item.teacherId) {
          const s = subjectMap.get(item.subjectId);
          const t = teacherMap.get(item.teacherId);
          row.push(`${s?.code || '?'}/${t?.code || '?'}`);
        } else {
          row.push('-');
        }
      }
    });

    rows.push(row);
  });

  // Empty separator
  rows.push([]);
  rows.push(['KODE MATA PELAJARAN', '', '', '', 'KODE GURU']);

  // Add legends
  const maxLegend = Math.max(subjects.length, teachers.length);
  for (let i = 0; i < maxLegend; i++) {
    const s = subjects[i];
    const t = teachers[i];

    const sText = s ? `${s.code}. ${s.name}` : '';
    const tText = t ? `${t.code}. ${t.name}${t.degree ? ', ' + t.degree : ''}` : '';

    rows.push([sText, '', '', '', tText]);
  }

  // Signature
  rows.push([]);
  rows.push(['', '', '', '', `${schoolInfo.city}, ${schoolInfo.signDate}`]);
  rows.push(['', '', '', '', 'Kepala Sekolah,']);
  rows.push([]);
  rows.push([]);
  rows.push(['', '', '', '', schoolInfo.principalName]);
  rows.push(['', '', '', '', `NIP. ${schoolInfo.principalNip}`]);

  const worksheet = XLSX.utils.aoa_to_sheet(rows);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, 'Jadwal Master');

  XLSX.writeFile(workbook, `Jadwal_Pelajaran_${schoolInfo.name.replace(/\s+/g, '_')}_${schoolInfo.academicYear.replace('/', '-')}.xlsx`);
}

export function exportTeacherWorkloadToExcel(
  schoolInfo: SchoolInfo,
  teachers: Teacher[],
  subjects: Subject[],
  classes: ClassGroup[],
  schedule: ScheduleItem[],
  assignments?: TeacherAssignment[],
  additionalDuties?: AdditionalDuty[]
) {
  const subjectMap = new Map(subjects.map(s => [s.id, s]));
  const classMap = new Map(classes.map(c => [c.id, c]));

  const rows: (string | number)[][] = [
    [`REKAPITULASI PEMBAGIAN TUGAS MENGAJAR & BEBAN KERJA GURU (PERMENDIKDASMEN NO. 11/2025)`],
    [`${schoolInfo.name.toUpperCase()} - TAHUN PELAJARAN ${schoolInfo.academicYear} - STANDAR BEBAN KERJA 37 JAM 30 MENIT/MINGGU`],
    [],
    [
      'No',
      'Kode',
      'Nama Guru',
      'NIP',
      'Mata Pelajaran yang Diampu',
      'Kelas yang Diajar',
      'JP KBM (Mengajar)',
      'Tugas Tambahan',
      'JP Ekivalensi',
      'Total JP Keseluruhan',
      'Status Pemenuhan Standar'
    ]
  ];

  teachers.forEach((t, idx) => {
    let subjNames = '';
    let classNames = '';
    let kbmJp = 0;

    if (assignments && assignments.length > 0) {
      const teacherAsgs = assignments.filter(a => a.teacherId === t.id);
      kbmJp = teacherAsgs.reduce((sum, a) => sum + (a.totalJp || 0), 0);

      const distinctSubjs = Array.from(new Set(teacherAsgs.map(a => subjectMap.get(a.subjectId)?.name || ''))).filter(Boolean);
      subjNames = distinctSubjs.join(', ');

      const distinctCls = Array.from(new Set(teacherAsgs.map(a => classMap.get(a.classId)?.name || ''))).filter(Boolean);
      classNames = distinctCls.join(', ');
    } else {
      const items = schedule.filter(s => s.teacherId === t.id && !s.isSpecial);
      kbmJp = items.length;
      const distinctSubjectIds = Array.from(new Set(items.map(s => s.subjectId).filter(Boolean))) as string[];
      subjNames = distinctSubjectIds.map(id => subjectMap.get(id)?.name || '').filter(Boolean).join(', ');
      const distinctClassIds = Array.from(new Set(items.map(s => s.classId)));
      classNames = distinctClassIds.map(id => classMap.get(id)?.name || '').filter(Boolean).join(', ');
    }

    // Tugas Tambahan
    const duties = (additionalDuties || []).filter(d => d.teacherId === t.id);
    const additionalJp = duties.reduce((sum, d) => sum + (d.equivalentJp || 0), 0);
    const dutyNames = duties.map(d => `${d.dutyName} (${d.equivalentJp} JP)`).join('; ');

    const totalJp = kbmJp + additionalJp;

    let status = 'Kurang Beban (<24 JP)';
    if (totalJp === 0) status = 'Belum Ada Beban';
    else if (totalJp >= 24 && totalJp <= 40) status = 'Memenuhi Standar (24-40 JP)';
    else if (totalJp > 40) status = 'Kelebihan Beban (>40 JP)';

    rows.push([
      idx + 1,
      t.code,
      t.name,
      t.nip || '-',
      subjNames || '-',
      classNames || '-',
      kbmJp,
      dutyNames || '-',
      additionalJp,
      totalJp,
      status
    ]);
  });

  const worksheet = XLSX.utils.aoa_to_sheet(rows);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, 'Beban Kerja Guru');

  XLSX.writeFile(workbook, `Beban_Kerja_Guru_${schoolInfo.name.replace(/[^a-zA-Z0-9]/g, '_')}_${schoolInfo.academicYear.replace('/', '-')}.xlsx`);
}

export function exportAdditionalDutiesToExcel(
  schoolInfo: SchoolInfo,
  teachers: Teacher[],
  additionalDuties: AdditionalDuty[],
  assignments?: TeacherAssignment[],
  schedule?: ScheduleItem[]
) {
  const teacherMap = new Map(teachers.map(t => [t.id, t]));

  const rows: (string | number)[][] = [
    [`DAFTAR PENETAPAN TUGAS TAMBAHAN GURU (PERMENDIKDASMEN NO. 11/2025)`],
    [`${schoolInfo.name.toUpperCase()} - TAHUN PELAJARAN ${schoolInfo.academicYear} - STANDAR BEBAN KERJA 37 JAM 30 MENIT/MINGGU`],
    [],
    [
      'No',
      'Kode',
      'Nama Guru',
      'NIP',
      'Nama Tugas Tambahan',
      'Kategori',
      'Jam Ekivalensi (JP)',
      'Nomor SK',
      'Tanggal SK',
      'KBM Mengajar (JP)',
      'Total Beban (JP)',
      'Status 24 JP',
      'Catatan / Keterangan'
    ]
  ];

  additionalDuties.forEach((duty, idx) => {
    const teacher = teacherMap.get(duty.teacherId);
    let kbmJp = 0;
    if (assignments && assignments.length > 0) {
      kbmJp = assignments.filter(a => a.teacherId === duty.teacherId).reduce((sum, a) => sum + (a.totalJp || 0), 0);
    } else if (schedule) {
      kbmJp = schedule.filter(s => s.teacherId === duty.teacherId && !s.isSpecial).length;
    }

    const allTeacherDuties = additionalDuties.filter(d => d.teacherId === duty.teacherId);
    const totalAdditionalJp = allTeacherDuties.reduce((sum, d) => sum + (d.equivalentJp || 0), 0);
    const totalJp = kbmJp + totalAdditionalJp;
    const meetsStandard = totalJp >= 24;

    rows.push([
      idx + 1,
      teacher?.code || '-',
      teacher?.name || 'Guru Tidak Dikenal',
      teacher?.nip || '-',
      duty.dutyName,
      duty.category,
      duty.equivalentJp,
      duty.skNumber || '-',
      duty.skDate || '-',
      kbmJp,
      totalJp,
      meetsStandard ? 'Memenuhi' : 'Kurang Jam',
      duty.notes || '-'
    ]);
  });

  const worksheet = XLSX.utils.aoa_to_sheet(rows);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, 'SK Tugas Tambahan');

  XLSX.writeFile(workbook, `SK_Tugas_Tambahan_Guru_${schoolInfo.name.replace(/[^a-zA-Z0-9]/g, '_')}_${schoolInfo.academicYear.replace('/', '-')}.xlsx`);
}
