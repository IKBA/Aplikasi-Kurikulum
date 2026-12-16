import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { UserCheck, Printer } from 'lucide-react';

export const TeacherScheduleView: React.FC = () => {
  const {
    teachers,
    schedule,
    subjects,
    classes,
    schoolInfo,
    activeDays,
    getPeriodsForDay,
    getTimeSlotsForDay,
    getTeacherWorkload
  } = useApp();
  const [selectedTeacherId, setSelectedTeacherId] = useState<string>(teachers[0]?.id || '');

  const selectedTeacher = teachers.find(t => t.id === selectedTeacherId) || teachers[0];
  const subjectMap = new Map(subjects.map(s => [s.id, s]));
  const classMap = new Map(classes.map(c => [c.id, c]));

  const days = activeDays;
  const maxDayPeriod = Math.max(...activeDays.map(d => getPeriodsForDay(d)), 8);
  const periods = Array.from({ length: maxDayPeriod }, (_, i) => i + 1);
  const mondaySlots = getTimeSlotsForDay('SENIN');

  // Total JP & Workload for this teacher
  const teacherScheduleItems = schedule.filter(
    s => s.teacherId === selectedTeacher?.id && !s.isSpecial && activeDays.includes(s.day as any)
  );

  const workload = selectedTeacher ? getTeacherWorkload(selectedTeacher.id) : null;
  const kbmJp = workload?.kbmJp ?? teacherScheduleItems.length;
  const additionalJp = workload?.additionalJp ?? 0;
  const totalBebanJp = workload?.totalJp ?? (kbmJp + additionalJp);
  const teacherDuties = workload?.duties ?? [];

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="space-y-6">
      {/* Scoped Print Style: Format Kertas F4 Portrait (215 x 330 mm) Proporsional 1 Halaman */}
      <style>{`
        @media print {
          @page {
            size: 215mm 330mm; /* Standar Kertas F4 / Folio Portrait */
            margin: 8mm 10mm 8mm 10mm;
          }
          html, body {
            width: 215mm !important;
            height: 330mm !important;
            margin: 0 !important;
            padding: 0 !important;
            background: #fff !important;
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
          }
          .print-teacher-sheet {
            width: 100% !important;
            max-width: 100% !important;
            page-break-inside: avoid !important;
            break-inside: avoid !important;
            page-break-after: avoid !important;
            break-after: avoid !important;
            padding: 0 !important;
            margin: 0 !important;
          }
          .print-period-row {
            height: 12.8mm !important;
          }
        }
      `}</style>

      {/* Controls Bar (Layar Saja) */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4 print:hidden">
        <div className="flex items-center space-x-3">
          <UserCheck className="w-5 h-5 text-emerald-600" />
          <div>
            <h2 className="text-base font-bold text-slate-800">
              Jadwal Mengajar Personal Guru
            </h2>
            <p className="text-xs text-slate-500">
              Cetak slip jadwal mengajar resmi per guru format kertas F4 (215 x 330 mm) proporsional 1 halaman penuh.
            </p>
          </div>
        </div>

        <div className="flex items-center space-x-3">
          <select
            value={selectedTeacherId}
            onChange={e => setSelectedTeacherId(e.target.value)}
            className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-800 focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
          >
            {teachers.map(t => (
              <option key={t.id} value={t.id}>
                {t.code}. {t.name}
              </option>
            ))}
          </select>

          <button
            onClick={handlePrint}
            className="flex items-center space-x-1.5 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold transition shadow-sm"
          >
            <Printer className="w-4 h-4" />
            <span>Cetak Jadwal Guru (F4)</span>
          </button>
        </div>
      </div>

      {/* Printable Sheet (Kertas F4 Portrait 215 x 330 mm) */}
      <div className="bg-white rounded-2xl border border-slate-300 shadow-md p-6 sm:p-8 max-w-4xl mx-auto print:border-none print:shadow-none print:p-0 print:m-0 print:max-w-none print:w-full print-teacher-sheet text-slate-900 font-sans">
        
        {/* Kop Surat Resmi Madrasah / Sekolah */}
        <div className="text-center pb-2 mb-2 border-b-[3px] border-double border-slate-900 print:pb-1.5 print:mb-2">
          <p className="text-[11px] print:text-[10px] tracking-widest uppercase font-semibold text-slate-700">
            PEMERINTAH PROVINSI SULAWESI TENGGARA
          </p>
          <p className="text-[11px] print:text-[10px] tracking-widest uppercase font-semibold text-slate-700">
            DINAS PENDIDIKAN DAN KEBUDAYAAN
          </p>
          <h1 className="text-lg sm:text-xl print:text-base font-black text-slate-900 tracking-wide uppercase mt-0.5">
            {schoolInfo.name}
          </h1>
          <p className="text-[10px] print:text-[9px] text-slate-600 leading-tight">
            {schoolInfo.address} {schoolInfo.npsn ? `• NPSN: ${schoolInfo.npsn}` : ''}
          </p>
        </div>

        {/* Judul Dokumen */}
        <div className="text-center mb-3 print:mb-2">
          <h2 className="text-sm print:text-xs font-black uppercase tracking-wider text-slate-900">
            JADWAL MENGAJAR GURU TAHUN PELAJARAN {schoolInfo.academicYear}
          </h2>
          <div className="inline-block mt-0.5 px-3 py-0.5 bg-emerald-100/80 border border-emerald-400 rounded text-emerald-950 text-[10px] print:text-[9.5px] font-bold uppercase tracking-wider">
            SEMESTER {schoolInfo.semester.toUpperCase()}
          </div>
        </div>

        {/* Profil & Beban Kerja Guru (Kotak Terstruktur Rapi) */}
        <div className="border border-slate-700 rounded-lg p-2.5 print:p-2 mb-3 print:mb-2 bg-slate-50/70 text-xs print:text-[10.5px]">
          <div className="grid grid-cols-2 gap-x-4 gap-y-1">
            <div className="space-y-0.5">
              <div className="flex">
                <span className="w-24 text-slate-600 font-medium">Nama Guru</span>
                <span className="font-bold text-slate-900">: {selectedTeacher?.name}</span>
              </div>
              <div className="flex">
                <span className="w-24 text-slate-600 font-medium">NIP</span>
                <span className="font-mono font-bold text-slate-900">: {selectedTeacher?.nip || '-'}</span>
              </div>
              <div className="flex">
                <span className="w-24 text-slate-600 font-medium">Kode Guru</span>
                <span className="font-bold text-emerald-800">: [{selectedTeacher?.code}]</span>
              </div>
            </div>
            <div className="space-y-0.5">
              <div className="flex">
                <span className="w-32 text-slate-600 font-medium">Beban Mengajar (KBM)</span>
                <span className="font-bold text-slate-900">: {kbmJp} JP / minggu</span>
              </div>
              <div className="flex">
                <span className="w-32 text-slate-600 font-medium">Tugas Tambahan</span>
                <span className="font-bold text-slate-900">: {additionalJp} JP</span>
              </div>
              <div className="flex">
                <span className="w-32 text-slate-600 font-medium">Total Beban Kerja</span>
                <span className="font-extrabold text-emerald-800">
                  : {totalBebanJp} JP / minggu {workload?.meetsStandard ? '(Memenuhi Standar)' : ''}
                </span>
              </div>
            </div>
          </div>

          {/* Rincian Tugas Tambahan Berdasarkan SK Satuan Pendidikan */}
          {teacherDuties.length > 0 && (
            <div className="mt-1.5 pt-1.5 border-t border-slate-300 text-[10px] print:text-[9.5px] text-slate-700">
              <span className="font-bold text-slate-900">📌 Tugas Tambahan yang Ditetapkan: </span>
              {teacherDuties.map((d, idx) => (
                <span key={d.id}>
                  {idx > 0 && ' | '}
                  <strong>{d.dutyName}</strong> (Ekuivalensi: {d.equivalentJp} JP)
                  {d.skNumber && ` • SK: ${d.skNumber}`}
                  {d.notes && ` • ${d.notes}`}
                </span>
              ))}
            </div>
          )}
        </div>

        {/* Tabel Jadwal Pelajaran Mingguan */}
        <div className="overflow-x-auto print:overflow-visible">
          <table className="w-full text-center border-collapse text-xs print:text-[10px] border border-slate-800 print:border-black table-fixed">
            <thead>
              <tr className="bg-slate-900 text-white font-bold uppercase text-[11px] print:text-[9.5px]">
                <th className="py-2 px-1 border border-slate-700 print:border-black w-12 print:w-[12mm]">Jam</th>
                <th className="py-2 px-1 border border-slate-700 print:border-black w-24 print:w-[26mm]">Waktu (WITA)</th>
                {days.map(d => (
                  <th key={d} className="py-2 px-1 border border-slate-700 print:border-black">
                    {d}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {periods.map(p => {
                // Break times (Sesuai Kode Jam Resmi: Istirahat 10.15 - 10.45 WITA sebelum Jam ke-5)
                const isBreak1 = p === 5;
                const slotInfo = mondaySlots.find(ts => ts.period === p);

                return (
                  <React.Fragment key={p}>
                    {/* Baris Istirahat Resmi */}
                    {isBreak1 && (
                      <tr className="bg-amber-100/90 font-black text-amber-950 text-center text-xs print:text-[10px] print:h-[6.5mm] border-y-2 border-amber-400 print:border-black">
                        <td colSpan={days.length + 2} className="py-1 border border-black tracking-widest uppercase">
                          ☕ ISTIRAHAT (10.15 - 10.45 WITA)
                        </td>
                      </tr>
                    )}

                    {/* Baris Jam Pelajaran */}
                    <tr className="border-b border-slate-400 print:border-black print-period-row h-12 print:h-[12.8mm]">
                      {/* Kolom Jam Ke */}
                      <td className="py-1 px-1 font-extrabold text-slate-800 bg-slate-100/80 border border-slate-400 print:border-black text-xs print:text-[11px] align-middle">
                        {p}
                      </td>

                      {/* Kolom Rentang Waktu */}
                      <td className="py-1 px-1 text-slate-600 font-mono font-semibold text-[11px] print:text-[10px] border border-slate-400 print:border-black bg-slate-50/50 align-middle">
                        {slotInfo ? `${slotInfo.startTime} - ${slotInfo.endTime}` : '-'}
                      </td>

                      {/* Kolom Tiap Hari */}
                      {days.map(day => {
                        const maxP = getPeriodsForDay(day);

                        // Untuk jam di luar KBM (misal Jumat Jam 6-10): render satu sel vertikal rapi (rowSpan)
                        if (p > maxP) {
                          if (p === maxP + 1) {
                            const remainingRows = periods.length - maxP;
                            return (
                              <td
                                key={`${day}-${p}`}
                                rowSpan={remainingRows}
                                className="bg-slate-100/80 text-slate-600 border border-slate-400 print:border-black text-center align-middle p-2"
                              >
                                <div className="flex flex-col items-center justify-center space-y-1">
                                  <span className="text-base print:text-sm">
                                    {day === 'JUMAT' ? '🕌' : '🏁'}
                                  </span>
                                  <span className="font-bold text-xs print:text-[10.5px] text-slate-800">
                                    {day === 'JUMAT' ? 'Sholat Jumat & Kepulangan' : 'Selesai KBM'}
                                  </span>
                                  <span className="text-[10px] print:text-[9px] text-slate-500">
                                    {day === 'JUMAT'
                                      ? 'KBM berakhir pukul 11.30 WITA'
                                      : 'Kegiatan Belajar Mengajar Selesai'}
                                  </span>
                                </div>
                              </td>
                            );
                          }
                          // Baris selanjutnya sudah tercover oleh rowSpan
                          return null;
                        }

                        // Agenda Khusus: Upacara Bendera Senin Jam 1
                        if (day === 'SENIN' && p === 1) {
                          return (
                            <td
                              key={`${day}-${p}`}
                              className="py-1 px-1.5 bg-amber-50 text-amber-950 font-bold border border-slate-400 print:border-black text-center align-middle"
                            >
                              <div className="font-bold text-xs print:text-[10.5px]">
                                🇮🇩 Upacara Bendera
                              </div>
                              <div className="text-[9.5px] print:text-[8.5px] text-amber-800 mt-0.5">
                                07.15 - 08.00 WITA
                              </div>
                            </td>
                          );
                        }

                        // Cek apakah guru ini mengajar di hari dan jam ini
                        const item = schedule.find(
                          s => s.teacherId === selectedTeacher?.id && s.day === day && s.period === p && !s.isSpecial
                        );

                        if (item) {
                          const cls = classMap.get(item.classId);
                          const subj = item.subjectId ? subjectMap.get(item.subjectId) : null;

                          return (
                            <td
                              key={`${day}-${p}`}
                              className="py-1 px-2 bg-emerald-50/90 border border-slate-400 print:border-black text-left align-middle"
                            >
                              <div className="flex flex-col justify-center h-full">
                                <div className="inline-block px-1.5 py-0.5 bg-emerald-700 text-white font-black text-[11px] print:text-[10px] rounded w-fit mb-0.5 shadow-xs">
                                  Kelas {cls?.name}
                                </div>
                                <div className="font-extrabold text-slate-900 text-xs print:text-[11px] leading-tight">
                                  {subj?.name}
                                </div>
                                {cls?.roomName && (
                                  <div className="text-[9.5px] print:text-[8.5px] text-emerald-800 font-semibold mt-0.5">
                                    Ruang: {cls.roomName}
                                  </div>
                                )}
                              </div>
                            </td>
                          );
                        }

                        // Jam Kosong / Bebas Mengajar (Terbaca Jelas & Elegan)
                        return (
                          <td
                            key={`${day}-${p}`}
                            className="py-1 px-1 border border-slate-400 print:border-black text-center align-middle bg-white"
                          >
                            <span className="text-slate-400 font-medium text-xs print:text-[10.5px]">
                              — Jam Bebas —
                            </span>
                          </td>
                        );
                      })}
                    </tr>
                  </React.Fragment>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Kolom Tanda Tangan Resmi Kepala Sekolah & Guru */}
        <div className="mt-4 print:mt-3 pt-2 text-xs print:text-[11px] text-slate-900">
          <div className="flex justify-between items-start">
            <div className="text-center w-60">
              <p className="text-slate-700">Mengetahui,</p>
              <p className="font-semibold text-slate-900">Kepala Sekolah</p>
              <div className="h-16 print:h-14 flex items-center justify-center">
                {/* Area cap dan tanda tangan basah */}
              </div>
              <p className="font-bold underline text-slate-900">{schoolInfo.principalName}</p>
              <p className="text-[11px] print:text-[10px] text-slate-700 font-mono">NIP. {schoolInfo.principalNip}</p>
            </div>

            <div className="text-center w-60">
              <p className="text-slate-700">{schoolInfo.city}, {schoolInfo.signDate}</p>
              <p className="font-semibold text-slate-900">Guru yang Bersangkutan</p>
              <div className="h-16 print:h-14 flex items-center justify-center">
                {/* Area tanda tangan guru */}
              </div>
              <p className="font-bold underline text-slate-900">{selectedTeacher?.name}</p>
              <p className="text-[11px] print:text-[10px] text-slate-700 font-mono">NIP. {selectedTeacher?.nip || '-'}</p>
            </div>
          </div>

          {/* Catatan Kaki Validasi Dokumen */}
          <div className="mt-3 print:mt-2 pt-1 border-t border-slate-300 flex justify-between items-center text-[9px] text-slate-500 font-mono">
            <span>Dokumen Resmi Jadwal Pembelajaran • {schoolInfo.name}</span>
            <span>Format Kertas F4 (215 x 330 mm) • Halaman 1 dari 1</span>
          </div>
        </div>

      </div>
    </div>
  );
};
