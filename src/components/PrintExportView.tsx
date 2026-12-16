import React from 'react';
import { useApp } from '../context/AppContext';
import { Printer, FileSpreadsheet, ArrowLeft, Download } from 'lucide-react';
import { exportMasterScheduleToExcel } from '../utils/excelExport';
import { initialTimeSlots } from '../data/initialData';

export const PrintExportView: React.FC = () => {
  const { schoolInfo, classes, subjects, teachers, schedule, setActiveTab, activeDays, workingDaysFormat, fullDayVariant, getPeriodsForDay, getTimeSlotsForDay } = useApp();

  const subjectMap = new Map(subjects.map(s => [s.id, s]));
  const teacherMap = new Map(teachers.map(t => [t.id, t]));

  const days = activeDays;

  const handlePrint = () => {
    window.print();
  };

  const handleExportExcel = () => {
    exportMasterScheduleToExcel(schoolInfo, classes, teachers, subjects, schedule, activeDays, getPeriodsForDay);
  };

  return (
    <div className="space-y-6">
      {/* Scoped Print Style: Format Kertas F4 Landscape (330 x 215 mm) untuk Jadwal Master */}
      <style>{`
        @media print {
          @page {
            size: 330mm 215mm; /* Format Kertas F4 / Folio Landscape (215 x 330 mm) */
            margin: 4mm 5mm 4mm 5mm;
          }
          html, body {
            width: 330mm !important;
            height: 215mm !important;
            margin: 0 !important;
            padding: 0 !important;
            overflow: hidden !important;
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
          }
          .print-master-container {
            width: 320mm !important;
            max-width: 320mm !important;
            height: 207mm !important;
            max-height: 207mm !important;
            margin: 0 auto !important;
            padding: 0 !important;
            overflow: hidden !important;
            page-break-inside: avoid !important;
            break-inside: avoid !important;
            page-break-after: avoid !important;
            break-after: avoid !important;
            box-sizing: border-box !important;
          }
          .print-table {
            table-layout: fixed !important;
            width: 100% !important;
            border-collapse: collapse !important;
          }
          .print-table th, .print-table td {
            overflow: hidden !important;
            text-overflow: clip !important;
            white-space: nowrap !important;
            padding-left: 2px !important;
            padding-right: 2px !important;
            box-sizing: border-box !important;
          }
          .print-table td.day-divider, .print-table th.day-divider {
            border-right: 2.5px solid #000 !important;
          }
        }
      `}</style>

      {/* Top Action Bar (Hidden during print) */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4 print:hidden">
        <div className="flex items-center space-x-3">
          <button
            onClick={() => setActiveTab('jadwal-master')}
            className="p-2 text-slate-500 hover:text-slate-800 hover:bg-slate-100 rounded-xl transition"
            title="Kembali ke Jadwal Master"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div>
            <div className="flex items-center space-x-2">
              <h2 className="text-base font-bold text-slate-800">
                Format Cetak Jadwal Master Resmi (Standar SMAN 1 Lasolo)
              </h2>
              <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-bold">
                ✓ Kertas F4 (215 x 330 mm) Pas 1 Lembar
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              Telah disesuaikan otomatis agar seluruh hari & jam muat dalam 1 lembar F4 Landscape tanpa terpotong ke halaman 2.
            </p>
          </div>
        </div>

        <div className="flex items-center space-x-2">
          <button
            onClick={handleExportExcel}
            className="flex items-center space-x-1.5 px-4 py-2 bg-emerald-50 text-emerald-800 hover:bg-emerald-100 border border-emerald-200 rounded-xl text-xs font-bold transition"
          >
            <FileSpreadsheet className="w-4 h-4 text-emerald-600" />
            <span>Ekspor ke Excel</span>
          </button>

          <button
            onClick={handlePrint}
            className="flex items-center space-x-1.5 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold transition shadow-sm"
          >
            <Printer className="w-4 h-4" />
            <span>Cetak / Simpan PDF (Ctrl + P)</span>
          </button>
        </div>
      </div>

      {/* Official Timetable Document (Persis Gambar 1 SMAN 1 Lasolo) */}
      <div className="bg-white border border-slate-300 shadow-lg p-6 sm:p-8 mx-auto print:border-none print:shadow-none print:p-0 print:m-0 print:w-full print-master-container text-slate-900 font-sans">
        {/* Document Title */}
        <div className="text-center mb-2 print:mb-1">
          <h1 className="text-xs sm:text-sm print:text-[11px] font-black tracking-wide uppercase text-slate-900 leading-tight">
            JADWAL PELAJARAN {schoolInfo.name} SEMESTER {schoolInfo.semester.toUpperCase()} TAHUN PELAJARAN {schoolInfo.academicYear}
          </h1>
        </div>

        {/* Master Table Grid */}
        <div className="border border-black overflow-x-auto print:overflow-visible">
          <table className="w-full text-center border-collapse text-[10px] print:text-[7.5px] leading-tight print:leading-none print-table">
            <thead>
              {/* Day Header */}
              <tr className="border-b-2 border-black font-extrabold uppercase bg-slate-100 print:bg-slate-200/90">
                <th
                  rowSpan={2}
                  className="border-r-2 border-black print:border-r-[2.5px] print:border-r-black py-1 px-1.5 print:py-0.5 print:px-1 w-12 print:w-[32px] text-[10px] print:text-[8px] font-black"
                >
                  <div className="rotate-[-45deg] scale-90 print:rotate-0 print:scale-100">KELAS</div>
                </th>
                {days.map(d => {
                  const count = getPeriodsForDay(d);
                  return (
                    <th
                      key={d}
                      colSpan={count}
                      className="day-divider border-r-2 border-black print:border-r-[2.5px] print:border-r-black py-1 px-1 print:py-0.5 print:px-0 text-center font-black tracking-wider print:tracking-tight text-[11px] print:text-[8.5px]"
                    >
                      {d}
                    </th>
                  );
                })}
              </tr>

              {/* Period Number Header */}
              <tr className="border-b-2 border-black font-bold text-[10px] print:text-[7.5px]">
                {days.map(day => {
                  const maxPeriods = getPeriodsForDay(day);
                  const periods = Array.from({ length: maxPeriods }, (_, i) => i + 1);
                  return periods.map(p => {
                    const isLastPeriodOfDay = p === maxPeriods;
                    return (
                      <th
                        key={`${day}-${p}`}
                        className={`border-r border-black py-0.5 px-0.5 print:py-[1px] print:px-[1px] min-w-[24px] print:min-w-0 text-center print:text-[7.5px] ${
                          isLastPeriodOfDay ? 'day-divider border-r-2 border-r-black print:border-r-[2.5px] print:border-r-black' : ''
                        } ${
                          p % 2 === 0 ? 'bg-slate-100 print:bg-slate-200/60' : 'bg-slate-50 print:bg-slate-100/90'
                        }`}
                      >
                        {p}
                      </th>
                    );
                  });
                })}
              </tr>
            </thead>

            <tbody>
              {classes.map(c => (
                <tr key={c.id} className="border-b border-black hover:bg-slate-50 print:hover:bg-transparent">
                  <td className="border-r-2 border-black print:border-r-[2.5px] print:border-r-black py-0.5 px-1 print:py-[2px] print:px-1 font-black bg-slate-100 text-[11px] print:text-[8px] print:leading-none text-center">
                    {c.name}
                  </td>

                  {days.map(day => {
                    const maxPeriods = getPeriodsForDay(day);
                    const periods = Array.from({ length: maxPeriods }, (_, i) => i + 1);

                    return periods.map(p => {
                      const isLastPeriodOfDay = p === maxPeriods;
                      const item = schedule.find(
                        s => s.classId === c.id && s.day === day && s.period === p
                      );

                      if (item?.isSpecial) {
                        return (
                          <td
                            key={`${c.id}-${day}-${p}`}
                            className={`border-r border-black py-0.5 px-0.5 print:py-[2px] print:px-[1px] font-bold text-[8px] sm:text-[9px] print:text-[6px] bg-amber-100/80 text-amber-950 text-center print:leading-none ${
                              isLastPeriodOfDay ? 'day-divider border-r-2 border-r-black print:border-r-[2.5px] print:border-r-black' : ''
                            }`}
                            title={item.specialLabel || 'Khusus'}
                          >
                            <span className="block truncate print:scale-95 print:tracking-tighter font-extrabold">
                              {item.specialLabel?.includes('UPACARA') ? 'UPACARA' : item.specialLabel || 'KHUSUS'}
                            </span>
                          </td>
                        );
                      }

                      if (item?.subjectId && item?.teacherId) {
                        const s = subjectMap.get(item.subjectId);
                        const t = teacherMap.get(item.teacherId);
                        return (
                          <td
                            key={`${c.id}-${day}-${p}`}
                            className={`border-r border-black py-0.5 px-0.5 print:py-[2px] print:px-[1.5px] font-mono text-[10px] sm:text-[11px] print:text-[7.5px] print:leading-none text-center ${
                              isLastPeriodOfDay ? 'day-divider border-r-2 border-r-black print:border-r-[2.5px] print:border-r-black' : ''
                            } ${
                              p % 2 === 0 ? 'bg-slate-50/70 print:bg-slate-100/50' : 'bg-white'
                            }`}
                          >
                            <span className="inline-block tracking-tight print:tracking-tighter font-bold">
                              {s?.code || '?'}/{t?.code || '?'}
                            </span>
                          </td>
                        );
                      }

                      return (
                        <td
                          key={`${c.id}-${day}-${p}`}
                          className={`border-r border-black py-0.5 px-0.5 print:py-[2px] print:px-[1px] text-slate-300 font-mono text-center print:text-[7.5px] print:leading-none ${
                            isLastPeriodOfDay ? 'day-divider border-r-2 border-r-black print:border-r-[2.5px] print:border-r-black' : ''
                          } ${
                            p % 2 === 0 ? 'bg-slate-50/70 print:bg-slate-100/50' : 'bg-white'
                          }`}
                        >
                          -
                        </td>
                      );
                    });
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Legend & Signature Section - 4 Kolom Proporsional Memenuhi 100% Lebar Kertas F4 */}
        <div className="mt-2.5 print:mt-1.5 grid grid-cols-1 md:grid-cols-12 gap-3 print:gap-2 text-[10px] print:text-[7.5px] leading-tight print:leading-[1.15] border-t-2 border-black pt-2 print:pt-1.5">
          {/* Kolom 1: KODE MATA PELAJARAN (Col-span 3 = 25% lebar) */}
          <div className="md:col-span-3 border-r border-slate-300 print:border-black/30 pr-2 print:pr-1.5">
            <h3 className="font-black text-slate-900 mb-0.5 border-b border-black pb-0.5 text-[10px] print:text-[8px] uppercase">
              KODE MATA PELAJARAN:
            </h3>
            <div className="grid grid-cols-1 gap-y-0.5 print:gap-y-0">
              {subjects.map(s => (
                <div key={s.id} className="flex">
                  <span className="font-black w-6 print:w-5">{s.code}.</span>
                  <span className="truncate">{s.name}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Kolom 2: KODE GURU (Col-span 4 = 33% lebar, 2 Sub-kolom) */}
          <div className="md:col-span-4 border-r border-slate-300 print:border-black/30 pr-2 print:pr-1.5">
            <h3 className="font-black text-slate-900 mb-0.5 border-b border-black pb-0.5 text-[10px] print:text-[8px] uppercase">
              KODE GURU:
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-2 gap-y-0.5 print:gap-y-0 print:gap-x-1.5">
              {teachers.map(t => (
                <div key={t.id} className="flex">
                  <span className="font-black w-5 print:w-4 text-right mr-1">{t.code}.</span>
                  <span className="truncate">{t.name}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Kolom 3: KODE JAM PELAJARAN (Col-span 3 = 25% lebar) */}
          <div className="md:col-span-3 border-r border-slate-300 print:border-black/30 pr-2 print:pr-1.5">
            <h3 className="font-black text-slate-900 mb-0.5 border-b border-black pb-0.5 text-[10px] print:text-[8px] tracking-wide uppercase">
              KODE JAM PELAJARAN
            </h3>
            <p className="font-bold text-blue-600 mb-1 print:mb-0.5 text-[9px] print:text-[7px]">
              *Apel <span className="underline">Pagi</span> : 07.00 – 07.15
            </p>

            <div className="grid grid-cols-2 gap-2 print:gap-1 text-[9px] print:text-[6.5px]">
              <div>
                <p className="font-bold text-red-600 mb-0.5 text-[8.5px] print:text-[6.5px] uppercase">
                  SENIN – KAMIS & SABTU:
                </p>
                <div className="space-y-0.5 print:space-y-0 font-mono text-[8px] print:text-[6.5px] leading-tight print:leading-none">
                  <div>1.  07.15 – 08.00</div>
                  <div>2.  08.00 – 08.45</div>
                  <div>3.  08.45 – 09.30</div>
                  <div>4.  09.30 – 10.15</div>
                  <div className="font-sans font-medium text-[7.5px] print:text-[6px] text-slate-700 py-0.5 print:py-0">
                    *Istirahat: 10.15 – 10.45
                  </div>
                  <div>5.  10.45 – 11.30</div>
                  <div>6.  11.30 – 12.15</div>
                  <div>7.  12.15 – 13.00</div>
                  <div>8.  13.00 – 13.45</div>
                  <div>9.  13.45 – 14.30</div>
                  <div>10. 14.30 – 15.15</div>
                </div>
              </div>

              <div>
                <p className="font-bold text-red-600 mb-0.5 text-[8.5px] print:text-[6.5px] uppercase">
                  JUMAT, JAM KE:
                </p>
                <div className="space-y-0.5 print:space-y-0 font-mono text-[8px] print:text-[6.5px] leading-tight print:leading-none">
                  <div>1.  07.30 – 08.15</div>
                  <div>2.  08.15 – 09.00</div>
                  <div className="font-sans font-medium text-[7.5px] print:text-[6.5px] text-slate-700 py-0.5 print:py-0">
                    *Istirahat: 09.00 – 09.15
                  </div>
                  <div>3.  09.15 – 10.00</div>
                  <div>4.  10.00 – 10.45</div>
                  <div>5.  10.45 – 11.30</div>
                </div>
              </div>
            </div>
          </div>

          {/* Kolom 4: TANDA TANGAN RESMI KEPALA SEKOLAH (Col-span 2 = 17% lebar di pojok kanan) */}
          <div className="md:col-span-2 flex flex-col justify-between text-center pl-1 print:pl-0.5">
            <div>
              <p className="text-[10px] print:text-[7.5px] text-slate-700">
                {schoolInfo.city}, {schoolInfo.signDate}
              </p>
              <p className="font-black text-[10px] print:text-[7.5px] mt-0.5">
                Kepala Sekolah,
              </p>
            </div>

            <div className="pt-8 print:pt-6">
              <p className="font-black underline text-[10px] print:text-[8px] uppercase tracking-wide">
                {schoolInfo.principalName}
              </p>
              <p className="font-mono text-[9px] print:text-[6.5px] text-slate-700">
                NIP. {schoolInfo.principalNip}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
