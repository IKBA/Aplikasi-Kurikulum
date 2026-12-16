import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Substitution } from '../types';
import { Clock, Plus, Trash2, CheckCircle2, AlertCircle, UserCheck } from 'lucide-react';

export const SubstitutionView: React.FC = () => {
  const {
    substitutions,
    addSubstitution,
    updateSubstitution,
    deleteSubstitution,
    teachers,
    subjects,
    classes,
    schedule,
    activeDays,
    getPeriodsForDay
  } = useApp();
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Form state
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [day, setDay] = useState<string>(activeDays[0] || 'SENIN');
  const [period, setPeriod] = useState<number>(1);
  const [classId, setClassId] = useState<string>(classes[0]?.id || '');
  const [absentTeacherId, setAbsentTeacherId] = useState<string>(teachers[0]?.id || '');
  const [subjectId, setSubjectId] = useState<string>(subjects[0]?.id || '');
  const [substituteTeacherId, setSubstituteTeacherId] = useState<string>('');
  const [reason, setReason] = useState<'Sakit' | 'Izin' | 'Dinas Luar' | 'Lainnya'>('Dinas Luar');
  const [taskDescription, setTaskDescription] = useState('');

  const teacherMap = new Map(teachers.map(t => [t.id, t]));
  const subjectMap = new Map(subjects.map(s => [s.id, s]));
  const classMap = new Map(classes.map(c => [c.id, c]));

  // Auto-fill subject & absent teacher when class, day, period is selected
  const handleSlotChange = (newClassId: string, newDay: any, newPeriod: number) => {
    setClassId(newClassId);
    setDay(newDay);
    setPeriod(newPeriod);

    const scheduled = schedule.find(
      s => s.classId === newClassId && s.day === newDay && s.period === newPeriod && !s.isSpecial
    );

    if (scheduled) {
      if (scheduled.teacherId) setAbsentTeacherId(scheduled.teacherId);
      if (scheduled.subjectId) setSubjectId(scheduled.subjectId);
    }
  };

  // Find teachers who are FREE (not teaching) at this exact day & period
  const availableTeachers = React.useMemo(() => {
    // Teachers teaching at this day & period
    const busyTeacherIds = new Set(
      schedule
        .filter(s => s.day === day && s.period === period && s.teacherId && !s.isSpecial)
        .map(s => s.teacherId!)
    );

    return teachers.filter(t => t.id !== absentTeacherId && !busyTeacherIds.has(t.id));
  }, [teachers, schedule, day, period, absentTeacherId]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    addSubstitution({
      date,
      day,
      period,
      classId,
      subjectId,
      absentTeacherId,
      substituteTeacherId: substituteTeacherId || undefined,
      reason,
      taskDescription: taskDescription.trim() || 'Mengerjakan tugas mandiri / materi pengayaan',
      status: substituteTeacherId ? 'Dikonfirmasi' : 'Menunggu'
    });
    setIsModalOpen(false);
    setTaskDescription('');
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
        <div>
          <h2 className="text-lg font-bold text-slate-800 flex items-center space-x-2">
            <Clock className="w-5 h-5 text-emerald-600" />
            <span>Tabel Substitusi & Guru Piket Harian</span>
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            Pencatatan guru berhalangan hadir dan rekomendasi otomatis guru yang sedang jam bebas (kosong).
          </p>
        </div>

        <button
          onClick={() => setIsModalOpen(true)}
          className="inline-flex items-center space-x-2 bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 rounded-xl text-xs font-bold transition shadow-sm"
        >
          <Plus className="w-4 h-4" />
          <span>Catat Guru Izin / Pengganti</span>
        </button>
      </div>

      {/* Substitutions List */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        {substitutions.length === 0 ? (
          <div className="text-center py-12 px-4 text-slate-400">
            <Clock className="w-10 h-10 mx-auto text-slate-300 mb-2" />
            <p className="text-sm font-semibold text-slate-600">Belum ada catatan guru izin / substitusi</p>
            <p className="text-xs text-slate-400 mt-1">
              Klik tombol di atas untuk mencatat guru izin dan menugaskan guru pengganti dari daftar guru yang sedang jam kosong.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-600 border-collapse">
              <thead className="bg-slate-50 text-slate-500 font-bold uppercase tracking-wider text-[11px] border-b border-slate-200">
                <tr>
                  <th className="py-3 px-4">Tanggal & Waktu</th>
                  <th className="py-3 px-4">Kelas & Mapel</th>
                  <th className="py-3 px-4">Guru Berhalangan</th>
                  <th className="py-3 px-4">Guru Pengganti (Substitusi)</th>
                  <th className="py-3 px-4">Tugas Siswa</th>
                  <th className="py-3 px-4 text-center">Status</th>
                  <th className="py-3 px-4 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-medium">
                {substitutions.map(sub => {
                  const absent = teacherMap.get(sub.absentTeacherId);
                  const subTeacher = sub.substituteTeacherId ? teacherMap.get(sub.substituteTeacherId) : null;
                  const cls = classMap.get(sub.classId);
                  const subj = subjectMap.get(sub.subjectId);

                  return (
                    <tr key={sub.id} className="hover:bg-slate-50/70 transition">
                      <td className="py-3 px-4">
                        <div className="font-bold text-slate-800">{sub.date}</div>
                        <div className="text-[11px] text-slate-500">
                          {sub.day}, Jam ke-{sub.period}
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        <div className="font-bold text-slate-800">Kelas {cls?.name}</div>
                        <div className="text-[11px] text-emerald-700">{subj?.name}</div>
                      </td>
                      <td className="py-3 px-4">
                        <div className="font-bold text-red-700">{absent?.name}</div>
                        <span className="inline-block mt-0.5 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-red-50 text-red-700 border border-red-200">
                          {sub.reason}
                        </span>
                      </td>
                      <td className="py-3 px-4">
                        {subTeacher ? (
                          <div>
                            <div className="font-bold text-emerald-800">{subTeacher.name}</div>
                            <span className="text-[10px] text-slate-400">Kode: {subTeacher.code}</span>
                          </div>
                        ) : (
                          <span className="text-amber-600 font-semibold italic text-[11px]">
                            Belum ditentukan
                          </span>
                        )}
                      </td>
                      <td className="py-3 px-4 text-slate-700 max-w-xs truncate">
                        {sub.taskDescription}
                      </td>
                      <td className="py-3 px-4 text-center">
                        <span
                          className={`inline-flex items-center space-x-1 px-2.5 py-1 rounded-full text-[10px] font-bold ${
                            sub.status === 'Dikonfirmasi'
                              ? 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                              : 'bg-amber-100 text-amber-800 border border-amber-200'
                          }`}
                        >
                          {sub.status}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-right">
                        <button
                          onClick={() => deleteSubstitution(sub.id)}
                          className="p-1.5 text-slate-400 hover:text-red-600 rounded-lg transition"
                          title="Hapus"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Modal Add Substitution */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg overflow-hidden animate-in fade-in zoom-in-95 duration-150">
            <div className="px-5 py-4 bg-slate-50 border-b border-slate-100 flex items-center justify-between">
              <h3 className="font-bold text-slate-800 text-sm">
                Catat Guru Izin & Rekomendasi Guru Pengganti
              </h3>
              <button
                onClick={() => setIsModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 text-sm font-bold"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-5 space-y-3.5 text-xs">
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-slate-600 font-semibold mb-1">Tanggal</label>
                  <input
                    type="date"
                    required
                    value={date}
                    onChange={e => setDate(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-slate-600 font-semibold mb-1">Hari</label>
                  <select
                    value={day}
                    onChange={e => handleSlotChange(classId, e.target.value, period)}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 text-xs"
                  >
                    {activeDays.map(d => (
                      <option key={d} value={d}>
                        {d}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-slate-600 font-semibold mb-1">Jam ke-</label>
                  <select
                    value={period}
                    onChange={e => handleSlotChange(classId, day, parseInt(e.target.value, 10))}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 text-xs"
                  >
                    {Array.from({ length: getPeriodsForDay(day) }, (_, i) => i + 1).map(p => (
                      <option key={p} value={p}>
                        Jam ke-{p}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-600 font-semibold mb-1">Kelas</label>
                  <select
                    value={classId}
                    onChange={e => handleSlotChange(e.target.value, day, period)}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 text-xs"
                  >
                    {classes.map(c => (
                      <option key={c.id} value={c.id}>
                        Kelas {c.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-slate-600 font-semibold mb-1">Mata Pelajaran</label>
                  <select
                    value={subjectId}
                    onChange={e => setSubjectId(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 text-xs"
                  >
                    {subjects.map(s => (
                      <option key={s.id} value={s.id}>
                        {s.code}. {s.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-600 font-semibold mb-1">Guru Berhalangan</label>
                  <select
                    value={absentTeacherId}
                    onChange={e => setAbsentTeacherId(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 text-xs font-semibold text-red-700"
                  >
                    {teachers.map(t => (
                      <option key={t.id} value={t.id}>
                        {t.code}. {t.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-slate-600 font-semibold mb-1">Alasan</label>
                  <select
                    value={reason}
                    onChange={e => setReason(e.target.value as any)}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 text-xs"
                  >
                    <option value="Dinas Luar">Dinas Luar / Pelatihan</option>
                    <option value="Sakit">Sakit</option>
                    <option value="Izin">Izin Keperluan Keluarga</option>
                    <option value="Lainnya">Lainnya</option>
                  </select>
                </div>
              </div>

              {/* Smart Recommendation for Available Teachers */}
              <div className="p-3 bg-emerald-50/70 border border-emerald-200 rounded-xl space-y-1.5">
                <div className="flex items-center space-x-1.5 text-emerald-800 font-bold text-xs">
                  <UserCheck className="w-4 h-4 text-emerald-600" />
                  <span>Rekomendasi Guru yang Jam Bebas ({day} Jam ke-{period}):</span>
                </div>
                <p className="text-[11px] text-emerald-700">
                  {availableTeachers.length} guru tidak sedang mengajar pada jam ini dan siap ditugaskan:
                </p>
                <select
                  value={substituteTeacherId}
                  onChange={e => setSubstituteTeacherId(e.target.value)}
                  className="w-full px-3 py-2 bg-white border border-emerald-300 rounded-lg text-xs font-semibold text-slate-800 focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
                >
                  <option value="">-- Pilih Guru Pengganti / Guru Piket --</option>
                  {availableTeachers.map(t => (
                    <option key={t.id} value={t.id}>
                      {t.code}. {t.name} (Jam Bebas)
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-slate-600 font-semibold mb-1">Tugas / Catatan untuk Siswa</label>
                <textarea
                  rows={2}
                  placeholder="Misal: Mengerjakan LKS hal 45 No 1-10, kumpulkan di meja piket..."
                  value={taskDescription}
                  onChange={e => setTaskDescription(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 text-xs"
                />
              </div>

              <div className="pt-3 border-t border-slate-100 flex justify-end space-x-2">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 border border-slate-200 text-slate-600 rounded-xl hover:bg-slate-50 font-semibold transition"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-bold transition shadow-sm"
                >
                  Simpan Substitusi
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
