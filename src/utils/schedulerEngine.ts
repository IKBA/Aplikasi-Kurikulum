import { TeacherAssignment, ScheduleItem, ClassGroup, Subject, Teacher, DayOfWeek, WorkingDaysFormat } from '../types';

export interface GenerationResult {
  success: boolean;
  schedule: ScheduleItem[];
  unplacedCount: number;
  message: string;
}

export function autoGenerateSchedule(
  classes: ClassGroup[],
  subjects: Subject[],
  teachers: Teacher[],
  assignments: TeacherAssignment[],
  currentSchedule: ScheduleItem[],
  preserveFixed: boolean = true,
  format: WorkingDaysFormat = '6_DAYS',
  customDays?: DayOfWeek[],
  customPeriodsPerDay?: Record<string, number>,
  splitBigSubjects: boolean = true,
  maxJpPerMeeting: number = 3
): GenerationResult {
  const days: DayOfWeek[] = customDays || (
    format === '5_DAYS'
      ? ['SENIN', 'SELASA', 'RABU', 'KAMIS', 'JUMAT']
      : ['SENIN', 'SELASA', 'RABU', 'KAMIS', 'JUMAT', 'SABTU']
  );

  const getDayMaxPeriods = (day: string): number => {
    if (customPeriodsPerDay && customPeriodsPerDay[day] !== undefined) {
      return customPeriodsPerDay[day];
    }
    if (format === '5_DAYS') {
      return day === 'JUMAT' ? 8 : 9;
    }
    return day === 'JUMAT' ? 5 : 8;
  };

  // Map to hold items by class-day-period
  const newScheduleMap = new Map<string, ScheduleItem>();

  // Initialize all base slots
  classes.forEach(c => {
    days.forEach(day => {
      const maxPeriods = getDayMaxPeriods(day);
      for (let p = 1; p <= maxPeriods; p++) {
        const key = `${c.id}-${day}-${p}`;

        // Special slots: hanya Senin Jam ke-1 (Upacara)
        if (day === 'SENIN' && p === 1) {
          newScheduleMap.set(key, {
            id: key,
            classId: c.id,
            day,
            period: p,
            isSpecial: true,
            specialLabel: 'UPACARA BENDERA'
          });
        } else {
          // If preserving existing filled slots
          const existing = currentSchedule.find(s => s.classId === c.id && s.day === day && s.period === p);
          if (preserveFixed && existing && existing.subjectId && existing.teacherId) {
            newScheduleMap.set(key, { ...existing });
          } else {
            newScheduleMap.set(key, {
              id: key,
              classId: c.id,
              day,
              period: p
            });
          }
        }
      }
    });
  });

  // Track teacher occupancies: key = `${day}-${period}` -> Set<teacherId>
  const teacherOccupied = new Map<string, Set<string>>();

  days.forEach(day => {
    const maxPeriods = getDayMaxPeriods(day);
    for (let p = 1; p <= maxPeriods; p++) {
      teacherOccupied.set(`${day}-${p}`, new Set<string>());
    }
  });

  // Populate initial occupancies from preserved items
  newScheduleMap.forEach(item => {
    if (item.teacherId) {
      const set = teacherOccupied.get(`${item.day}-${item.period}`);
      if (set) set.add(item.teacherId);
    }
  });

  const subjectMap = new Map<string, Subject>(subjects.map(s => [s.id, s]));

  // Track class-day subject placement: key = `${classId}-${day}-${subjectId}` -> total JP placed
  const classDaySubjectJp = new Map<string, number>();

  // Populate initial occupancies from preserved items
  newScheduleMap.forEach(item => {
    if (item.teacherId) {
      const set = teacherOccupied.get(`${item.day}-${item.period}`);
      if (set) set.add(item.teacherId);
    }
    if (item.classId && item.subjectId && !item.isSpecial) {
      const key = `${item.classId}-${item.day}-${item.subjectId}`;
      classDaySubjectJp.set(key, (classDaySubjectJp.get(key) || 0) + 1);
    }
  });

  // Expand assignments into lesson blocks
  // If splitBigSubjects is active, 4 JP is split into 2 + 2, 5 JP is split into 3 + 2 (or 2 + 3)
  interface LessonBlock {
    assignmentId: string;
    classId: string;
    subjectId: string;
    teacherId: string;
    blockSize: number;
    allowSplit: boolean;
  }

  const lessonBlocks: LessonBlock[] = [];

  assignments.forEach(asg => {
    const subj = subjectMap.get(asg.subjectId);
    const shouldSplit = splitBigSubjects && (subj?.allowSplit !== false);
    let remaining = asg.totalJp;

    if (shouldSplit) {
      while (remaining > 0) {
        let size = 2;
        if (remaining >= 5) {
          size = 3; // 5 JP -> 3 JP (pertemuan 1), sisa 2 JP -> 2 JP (pertemuan 2)
        } else if (remaining === 4) {
          size = 2; // 4 JP -> 2 JP (pertemuan 1), sisa 2 JP -> 2 JP (pertemuan 2)
        } else if (remaining === 3) {
          size = maxJpPerMeeting >= 3 ? 3 : 2;
        } else if (remaining === 2) {
          size = 2;
        } else {
          size = 1;
        }

        lessonBlocks.push({
          assignmentId: asg.id,
          classId: asg.classId,
          subjectId: asg.subjectId,
          teacherId: asg.teacherId,
          blockSize: size,
          allowSplit: true
        });
        remaining -= size;
      }
    } else {
      // If splitting is disabled, keep in max allowable blocks
      while (remaining > 0) {
        const size = Math.min(remaining, maxJpPerMeeting || 4);
        lessonBlocks.push({
          assignmentId: asg.id,
          classId: asg.classId,
          subjectId: asg.subjectId,
          teacherId: asg.teacherId,
          blockSize: size,
          allowSplit: false
        });
        remaining -= size;
      }
    }
  });

  // Shuffle lesson blocks to distribute evenly across timetable
  const shuffledBlocks = [...lessonBlocks].sort(() => Math.random() - 0.5);

  let unplaced = 0;

  for (const block of shuffledBlocks) {
    let placed = false;

    // Shuffle days to prevent clustering on same days
    const shuffledDays = [...days].sort(() => Math.random() - 0.5);

    // Two-pass placement strategy:
    // Pass 1: Strict different-day placement (subject must NOT have been placed on this day yet)
    // Pass 2: Fallback (if no separate day is available, allow same day to prevent unplaced slots)
    for (const allowSameDayFallback of [false, true]) {
      if (placed) break;

      for (const day of shuffledDays) {
        if (placed) break;

        const classSubjDayKey = `${block.classId}-${day}-${block.subjectId}`;
        const existingDayJp = classDaySubjectJp.get(classSubjDayKey) || 0;

        // In strict pass, if this subject already has JP on this day in this class, skip to another day!
        if (!allowSameDayFallback && block.allowSplit && existingDayJp > 0) {
          continue;
        }

        const maxPeriods = getDayMaxPeriods(day);

        for (let p = 1; p <= maxPeriods - block.blockSize + 1; p++) {
          // Avoid spanning across morning break (break is between period 4 and 5)
          if (p <= 4 && p + block.blockSize - 1 > 4) continue;
          // In 5 days format, second break / ISOMA is between period 6 and 7
          if (format === '5_DAYS' && p <= 6 && p + block.blockSize - 1 > 6) continue;

          // Check if all periods in this block are free for this class and teacher is free
          let canPlace = true;
          for (let offset = 0; offset < block.blockSize; offset++) {
            const checkP = p + offset;
            const key = `${block.classId}-${day}-${checkP}`;
            const currentCell = newScheduleMap.get(key);

            // Is cell occupied?
            if (!currentCell || currentCell.isSpecial || currentCell.teacherId || currentCell.subjectId) {
              canPlace = false;
              break;
            }

            // Is teacher free at this slot?
            const occ = teacherOccupied.get(`${day}-${checkP}`);
            if (occ && occ.has(block.teacherId)) {
              canPlace = false;
              break;
            }
          }

          if (canPlace) {
            // Place block
            for (let offset = 0; offset < block.blockSize; offset++) {
              const placeP = p + offset;
              const key = `${block.classId}-${day}-${placeP}`;
              newScheduleMap.set(key, {
                id: key,
                classId: block.classId,
                day,
                period: placeP,
                subjectId: block.subjectId,
                teacherId: block.teacherId
              });
              teacherOccupied.get(`${day}-${placeP}`)?.add(block.teacherId);
            }
            classDaySubjectJp.set(classSubjDayKey, existingDayJp + block.blockSize);
            placed = true;
            break;
          }
        }
      }
    }

    if (!placed) {
      unplaced++;
    }
  }

  const resultItems = Array.from(newScheduleMap.values());

  return {
    success: unplaced === 0,
    schedule: resultItems,
    unplacedCount: unplaced,
    message: unplaced === 0
      ? `Jadwal ${format === '5_DAYS' ? 'Full Day (5 Hari)' : 'Normal (6 Hari)'} berhasil disusun secara otomatis tanpa bentrok!`
      : `Jadwal tersusun dengan ${unplaced} blok belum tertampung karena keterbatasan slot.`
  };
}
