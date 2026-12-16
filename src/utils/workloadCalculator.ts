import { Teacher, TeacherAssignment, ScheduleItem, AdditionalDuty, TeacherWorkloadSummary } from '../types';

/**
 * Single source of truth to calculate synchronized teacher workloads across the system.
 * Based on regulasi Permendikdasmen Nomor 11 Tahun 2025 tentang Pemenuhan Beban Kerja Guru
 * (mencabut Permendikbud No. 15 Tahun 2018 & Permendikbudristek No. 25 Tahun 2024).
 *
 * Standar Permendikdasmen 11/2025:
 * - Beban kerja guru: 37 Jam 30 Menit (37.5 jam) per minggu (tidak termasuk istirahat)
 * - 5 Kegiatan pokok: Merencanakan, Melaksanakan pembelajaran (tatap muka 24 - 40 JP/minggu),
 *   Menilai, Membimbing/Melatih murid (termasuk Guru Wali), dan Tugas Tambahan
 * - Jam KBM + Ekuivalensi Tugas Tambahan minimal 24 JP/minggu untuk pemenuhan sertifikasi
 */
export function calculateTeacherWorkloads(
  teachers: Teacher[],
  assignments: TeacherAssignment[],
  schedule: ScheduleItem[],
  additionalDuties: AdditionalDuty[]
): TeacherWorkloadSummary[] {
  return teachers.map(teacher => {
    // 1. JP Mengajar KBM (berdasarkan SK Penugasan assignments jika ada, atau slot jadwal aktif)
    let kbmJp = 0;
    if (assignments && assignments.length > 0) {
      kbmJp = assignments
        .filter(a => a.teacherId === teacher.id)
        .reduce((sum, a) => sum + (a.totalJp || 0), 0);
    } else {
      kbmJp = schedule.filter(s => s.teacherId === teacher.id && !s.isSpecial).length;
    }

    // 2. Tugas Tambahan Guru (Ekivalensi JP Permendikdasmen No. 11 Tahun 2025)
    const duties = (additionalDuties || []).filter(d => d.teacherId === teacher.id);
    const additionalJp = duties.reduce((sum, d) => sum + (d.equivalentJp || 0), 0);

    // 3. Total Beban Tugas Keseluruhan
    const totalJp = kbmJp + additionalJp;

    // 4. Status Standar Beban Kerja (Permendikdasmen No. 11/2025: 24 - 40 JP Tatap Muka / Ekuivalen)
    const meetsStandard = totalJp >= 24;
    const isUnderloaded = totalJp < 24;
    const isOverloaded = totalJp > 40;

    let statusLabel: TeacherWorkloadSummary['statusLabel'] = 'Kurang Jam';
    if (totalJp === 0) {
      statusLabel = 'Belum Ditugaskan';
    } else if (isOverloaded) {
      statusLabel = 'Kelebihan Beban';
    } else if (meetsStandard) {
      statusLabel = 'Memenuhi Standar';
    } else {
      statusLabel = 'Kurang Jam';
    }

    return {
      teacher,
      kbmJp,
      additionalJp,
      totalJp,
      duties,
      meetsStandard,
      isUnderloaded,
      isOverloaded,
      statusLabel,
      regulationRef: 'Permendikdasmen No. 11/2025',
      workingHoursText: '37 Jam 30 Menit / Minggu'
    };
  });
}

/**
 * Get workload summary for a single teacher.
 */
export function getSingleTeacherWorkload(
  teacherId: string,
  teachers: Teacher[],
  assignments: TeacherAssignment[],
  schedule: ScheduleItem[],
  additionalDuties: AdditionalDuty[]
): TeacherWorkloadSummary | undefined {
  const all = calculateTeacherWorkloads(teachers, assignments, schedule, additionalDuties);
  return all.find(w => w.teacher.id === teacherId);
}
