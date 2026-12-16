import { ScheduleItem, Teacher, ClassGroup, Subject, TeacherAssignment, getSubjectJpForGrade } from '../types';

export interface ConflictInfo {
  type: 'TEACHER_CLASH' | 'ROOM_CLASH' | 'UNAVAILABLE' | 'OVER_ALLOCATION';
  scheduleItemId: string;
  message: string;
  severity: 'error' | 'warning';
  relatedItemIds?: string[];
}

export function detectScheduleConflicts(
  schedule: ScheduleItem[],
  teachers: Teacher[],
  classes: ClassGroup[],
  subjects: Subject[],
  assignments: TeacherAssignment[] = []
): Map<string, ConflictInfo[]> {
  const conflictMap = new Map<string, ConflictInfo[]>();

  const addConflict = (itemId: string, conflict: ConflictInfo) => {
    const list = conflictMap.get(itemId) || [];
    list.push(conflict);
    conflictMap.set(itemId, list);
  };

  const classMap = new Map(classes.map(c => [c.id, c]));
  const teacherMap = new Map(teachers.map(t => [t.id, t]));
  const subjectMap = new Map(subjects.map(s => [s.id, s]));

  // 1. Group items by day and period to check Teacher Clash
  const slotGroups = new Map<string, ScheduleItem[]>();

  schedule.forEach(item => {
    if (item.isSpecial || !item.teacherId) return;
    const key = `${item.day}-${item.period}`;
    const group = slotGroups.get(key) || [];
    group.push(item);
    slotGroups.set(key, group);
  });

  // Check each slot group for teacher duplicates
  slotGroups.forEach((items, slotKey) => {
    const teacherUsage = new Map<string, ScheduleItem[]>();

    items.forEach(item => {
      if (!item.teacherId) return;
      const tItems = teacherUsage.get(item.teacherId) || [];
      tItems.push(item);
      teacherUsage.set(item.teacherId, tItems);
    });

    teacherUsage.forEach((tItems, teacherId) => {
      if (tItems.length > 1) {
        const teacher = teacherMap.get(teacherId);
        const tName = teacher ? `Guru ${teacher.code} (${teacher.name})` : 'Guru';
        const classNames = tItems.map(it => classMap.get(it.classId)?.name || 'Kelas').join(' & ');

        tItems.forEach(item => {
          addConflict(item.id, {
            type: 'TEACHER_CLASH',
            scheduleItemId: item.id,
            severity: 'error',
            message: `Bentrok: ${tName} mengajar sekaligus di ${classNames} pada ${slotKey.replace('-', ' Jam ke-')}!`,
            relatedItemIds: tItems.map(it => it.id).filter(id => id !== item.id)
          });
        });
      }
    });
  });

  // 2. Check Teacher unavailable constraints
  schedule.forEach(item => {
    if (!item.teacherId || item.isSpecial) return;
    const teacher = teacherMap.get(item.teacherId);
    if (!teacher || !teacher.unavailableSlots) return;

    const isBlocked = teacher.unavailableSlots.some(
      slot => slot.day === item.day && slot.period === item.period
    );

    if (isBlocked) {
      addConflict(item.id, {
        type: 'UNAVAILABLE',
        scheduleItemId: item.id,
        severity: 'warning',
        message: `${teacher.name} memiliki batasan tidak bisa mengajar pada ${item.day} Jam ke-${item.period}.`
      });
    }
  });

  // 3. Check Subject Allocation in each Class (Deteksi Kelebihan Alokasi Waktu Mapel per Kelas)
  classes.forEach(cls => {
    const classItems = schedule.filter(s => s.classId === cls.id && s.subjectId && !s.isSpecial);
    const subjectUsage = new Map<string, ScheduleItem[]>();

    classItems.forEach(item => {
      if (!item.subjectId) return;
      const list = subjectUsage.get(item.subjectId) || [];
      list.push(item);
      subjectUsage.set(item.subjectId, list);
    });

    subjectUsage.forEach((items, subjId) => {
      const subj = subjectMap.get(subjId);
      if (!subj) return;

      // Alokasi yang telah ditentukan: dari penugasan guru (SK) atau standar jenjang
      // Jika ada lebih dari satu guru pengampu (team teaching / pembagian jam), jumlahkan seluruh alokasi guru
      const classSubjectAsgs = assignments.filter(a => a.classId === cls.id && a.subjectId === subjId);
      const allocatedJp = classSubjectAsgs.length > 0
        ? classSubjectAsgs.reduce((sum, a) => sum + (a.totalJp || 0), 0)
        : getSubjectJpForGrade(subj, cls.grade);

      // Cek apakah total jam mapel ini di kelas melebihi alokasi keseluruhan
      if (items.length > allocatedJp) {
        const excess = items.length - allocatedJp;
        items.forEach(item => {
          addConflict(item.id, {
            type: 'OVER_ALLOCATION',
            scheduleItemId: item.id,
            severity: 'error',
            message: `Kelebihan Alokasi: Mapel ${subj.name} di kelas ${cls.name} terjadwal ${items.length} JP (Alokasi: ${allocatedJp} JP, Kelebihan ${excess} JP)!`,
            relatedItemIds: items.map(it => it.id).filter(id => id !== item.id)
          });
        });
      }

      // Jika ada pembagian guru (team teaching), periksa juga per guru agar tidak ada guru yang melebihi porsinya
      if (classSubjectAsgs.length > 1) {
        classSubjectAsgs.forEach(asg => {
          const teacherItems = items.filter(it => it.teacherId === asg.teacherId);
          if (teacherItems.length > asg.totalJp) {
            const excess = teacherItems.length - asg.totalJp;
            const teacher = teacherMap.get(asg.teacherId);
            teacherItems.forEach(item => {
              addConflict(item.id, {
                type: 'OVER_ALLOCATION',
                scheduleItemId: item.id,
                severity: 'error',
                message: `Kelebihan Beban Guru: ${teacher?.name || 'Guru'} di kelas ${cls.name} terjadwal ${teacherItems.length} JP untuk mapel ${subj.name} (Alokasi SK: ${asg.totalJp} JP, Kelebihan ${excess} JP)!`,
                relatedItemIds: teacherItems.map(it => it.id).filter(id => id !== item.id)
              });
            });
          }
        });
      }
    });
  });

  return conflictMap;
}
