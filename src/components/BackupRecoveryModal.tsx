import React, { useState, useRef } from 'react';
import { useApp } from '../context/AppContext';
import {
  ShieldCheck,
  ShieldAlert,
  Database,
  Download,
  Upload,
  History,
  RotateCcw,
  CheckCircle2,
  AlertTriangle,
  Clock,
  Sparkles,
  X,
  FileCheck,
  HelpCircle,
  PlusCircle,
  Trash2
} from 'lucide-react';

interface BackupRecoveryModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const BackupRecoveryModal: React.FC<BackupRecoveryModalProps> = ({ isOpen, onClose }) => {
  const {
    isPersistentStorage,
    requestPersistence,
    snapshots,
    createManualSnapshot,
    restoreSnapshotById,
    deleteSnapshotById,
    exportBackupJson,
    importBackupJson,
    lastSavedTimestamp,
    schoolInfo
  } = useApp();

  const [snapshotNote, setSnapshotNote] = useState('');
  const [isCreatingSnapshot, setIsCreatingSnapshot] = useState(false);
  const [notification, setNotification] = useState<{ message: string; type: 'success' | 'warning' | 'error' } | null>(null);
  const [showGuide, setShowGuide] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  if (!isOpen) return null;

  const showNotice = (message: string, type: 'success' | 'warning' | 'error' = 'success') => {
    setNotification({ message, type });
    setTimeout(() => setNotification(null), 3800);
  };

  const handleCreateSnapshot = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!snapshotNote.trim()) return;

    setIsCreatingSnapshot(true);
    try {
      const ok = await createManualSnapshot(snapshotNote.trim());
      if (ok) {
        showNotice(`Titik pemulihan "${snapshotNote}" berhasil disimpan ke brankas!`, 'success');
        setSnapshotNote('');
      } else {
        showNotice('Gagal menyimpan titik pemulihan.', 'error');
      }
    } finally {
      setIsCreatingSnapshot(false);
    }
  };

  const handleRestoreSnapshot = async (id: string, note: string) => {
    if (window.confirm(`Pulihkan seluruh data jadwal ke titik pemulihan "${note}"? Perubahan saat ini akan digantikan.`)) {
      const ok = await restoreSnapshotById(id);
      if (ok) {
        showNotice(`Berhasil memulihkan data dari titik "${note}"!`, 'success');
      } else {
        showNotice('Gagal memulihkan titik snapshot.', 'error');
      }
    }
  };

  const handleDeleteSnapshot = async (id: string) => {
    if (window.confirm('Hapus titik pemulihan ini dari brankas database?')) {
      await deleteSnapshotById(id);
      showNotice('Titik pemulihan berhasil dihapus.', 'success');
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = event => {
      const content = event.target?.result as string;
      if (content) {
        const success = importBackupJson(content);
        if (success) {
          showNotice('Seluruh data berhasil dipulihkan dari berkas cadangan offline!', 'success');
        } else {
          showNotice('Format berkas tidak valid atau rusak.', 'error');
        }
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const handleRequestPersistence = async () => {
    const granted = await requestPersistence();
    if (granted) {
      showNotice('Izin penyimpanan persisten berhasil diberikan oleh browser!', 'success');
    } else {
      showNotice('Browser membatasi penyimpanan otomatis persisten. Data tetap aman di IndexedDB & LocalStorage.', 'warning');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs animate-in fade-in duration-150">
      <div className="bg-white rounded-3xl border border-slate-200 shadow-2xl w-full max-w-4xl max-h-[92vh] flex flex-col overflow-hidden animate-in zoom-in-95 duration-200">
        
        {/* Header */}
        <div className="bg-gradient-to-r from-emerald-900 via-teal-900 to-slate-900 px-6 py-4.5 text-white flex items-center justify-between border-b border-emerald-800/40">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-2xl bg-emerald-500/20 border border-emerald-400/30 flex items-center justify-center text-emerald-300">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <h3 className="font-extrabold text-sm sm:text-base tracking-wide">
                  Pusat Keamanan & Pemulihan Data Anti-Hilang
                </h3>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-400/30">
                  Brankas Ganda
                </span>
              </div>
              <p className="text-xs text-emerald-100/80 mt-0.5">
                Perlindungan menyeluruh agar jadwal Anda tidak terhapus saat pembaruan aplikasi atau pembersihan cache browser.
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-xl hover:bg-white/10 text-slate-300 hover:text-white transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Floating Notification */}
        {notification && (
          <div
            className={`px-4 py-2.5 text-xs font-bold text-center border-b flex items-center justify-center space-x-2 animate-in slide-in-from-top-2 ${
              notification.type === 'success'
                ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                : notification.type === 'warning'
                ? 'bg-amber-50 text-amber-800 border-amber-200'
                : 'bg-rose-50 text-rose-800 border-rose-200'
            }`}
          >
            {notification.type === 'success' && <CheckCircle2 className="w-4 h-4 text-emerald-600" />}
            {notification.type === 'warning' && <AlertTriangle className="w-4 h-4 text-amber-600" />}
            {notification.type === 'error' && <ShieldAlert className="w-4 h-4 text-rose-600" />}
            <span>{notification.message}</span>
          </div>
        )}

        {/* Content Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6 text-xs text-slate-700">

          {/* SECTION 1: Status Perlindungan Data Tiga Lapis */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {/* Layer 1: Persistent Storage */}
            <div className="p-3.5 rounded-2xl border border-slate-200 bg-slate-50/70 space-y-1.5 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-1">
                  <span className="text-[10px] font-black uppercase text-slate-400">Lapis 1: Browser Storage</span>
                  {isPersistentStorage ? (
                    <span className="text-[9px] font-extrabold px-1.5 py-0.5 rounded-md bg-emerald-100 text-emerald-800">
                      Persisten ✓
                    </span>
                  ) : (
                    <span className="text-[9px] font-extrabold px-1.5 py-0.5 rounded-md bg-amber-100 text-amber-800">
                      Standar
                    </span>
                  )}
                </div>
                <h4 className="font-bold text-slate-800 text-xs">Penyimpanan Persisten</h4>
                <p className="text-[10px] text-slate-500 leading-relaxed mt-0.5">
                  {isPersistentStorage
                    ? 'Browser berkomitmen tidak akan menghapus data ini meskipun ruang disk menipis.'
                    : 'Penyimpanan browser dapat diatur ke mode persisten agar terlindung dari pembersihan otomatis.'}
                </p>
              </div>

              {!isPersistentStorage && (
                <button
                  type="button"
                  onClick={handleRequestPersistence}
                  className="mt-2 w-full py-1 px-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-[10px] font-bold transition shadow-2xs"
                >
                  Kunci Izin Persisten
                </button>
              )}
            </div>

            {/* Layer 2: Dual Storage Mirror */}
            <div className="p-3.5 rounded-2xl border border-slate-200 bg-slate-50/70 space-y-1.5 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-1">
                  <span className="text-[10px] font-black uppercase text-slate-400">Lapis 2: Dual Mirror</span>
                  <span className="text-[9px] font-extrabold px-1.5 py-0.5 rounded-md bg-emerald-100 text-emerald-800">
                    Aktif ✓
                  </span>
                </div>
                <h4 className="font-bold text-slate-800 text-xs">LocalStorage + IndexedDB</h4>
                <p className="text-[10px] text-slate-500 leading-relaxed mt-0.5">
                  Tersimpan di 2 database terpisah secara bersamaan. Jika salah satu terhapus, data otomatis dipulihkan dari cadangannya.
                </p>
              </div>
              <span className="text-[9px] font-mono text-emerald-700 font-semibold">
                Status: Sinkronisasi Real-Time
              </span>
            </div>

            {/* Layer 3: Auto-Snapshots Vault */}
            <div className="p-3.5 rounded-2xl border border-slate-200 bg-slate-50/70 space-y-1.5 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-1">
                  <span className="text-[10px] font-black uppercase text-slate-400">Lapis 3: Titik Pemulihan</span>
                  <span className="text-[9px] font-extrabold px-1.5 py-0.5 rounded-md bg-teal-100 text-teal-800 font-mono">
                    {snapshots.length} Snapshot
                  </span>
                </div>
                <h4 className="font-bold text-slate-800 text-xs">Riwayat Snapshot</h4>
                <p className="text-[10px] text-slate-500 leading-relaxed mt-0.5">
                  Setiap perubahan disimpan bertahap sebagai riwayat versi. Anda dapat kembali ke titik waktu mana pun kapan saja.
                </p>
              </div>
              <span className="text-[9px] text-slate-400">
                Penyimpanan otomatis aktif
              </span>
            </div>
          </div>

          {/* SECTION 2: Action Buttons (Offline Backup & Restore) */}
          <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <h4 className="font-bold text-slate-800 text-xs flex items-center space-x-1.5">
                  <Database className="w-4 h-4 text-emerald-600" />
                  <span>Cadangan Berkas Mandiri (Offline File Backup)</span>
                </h4>
                <p className="text-[11px] text-slate-500 mt-0.5">
                  Jaminan 100% data abadi: Simpan salinan berkas di laptop, flashdisk, atau Google Drive Anda.
                </p>
              </div>

              <button
                type="button"
                onClick={() => setShowGuide(!showGuide)}
                className="text-[11px] font-bold text-emerald-700 hover:text-emerald-800 flex items-center space-x-1 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 px-2.5 py-1 rounded-lg transition"
              >
                <HelpCircle className="w-3.5 h-3.5" />
                <span>{showGuide ? 'Tutup Panduan' : 'Panduan Pembaruan'}</span>
              </button>
            </div>

            {/* Collapsible update guidance */}
            {showGuide && (
              <div className="p-3.5 bg-emerald-50/70 border border-emerald-200 rounded-xl space-y-2 text-emerald-950 animate-in fade-in">
                <div className="flex items-center space-x-1.5 font-bold text-xs text-emerald-900">
                  <Sparkles className="w-4 h-4 text-emerald-600" />
                  <span>Bagaimana Data Saya Tetap Aman Saat Aplikasi Diperbarui?</span>
                </div>
                <ol className="list-decimal list-inside space-y-1 text-[11px] text-emerald-900/90 leading-relaxed pl-1">
                  <li>
                    <strong>Tersimpan di Brankas Browser Anda</strong>: Data Anda disimpan di brankas IndexedDB peramban komputer, bukan di berkas kode aplikasi yang ditimpa saat update.
                  </li>
                  <li>
                    <strong>Tahan Pembaruan Kode</strong>: Saat Anda mengunduh versi aplikasi yang lebih baru atau me-refresh halaman, aplikasi membaca kembali brankas yang sudah ada.
                  </li>
                  <li>
                    <strong>Pindah Perangkat / Laptop Lain</strong>: Sebelum berpindah laptop, klik tombol <strong>"Unduh Cadangan Berkas Offline (.json)"</strong> di bawah, lalu buka di laptop baru dan klik <strong>"Pulihkan dari Berkas"</strong>.
                  </li>
                </ol>
              </div>
            )}

            <div className="flex flex-wrap items-center gap-3 pt-1">
              {/* Download JSON Backup */}
              <button
                type="button"
                onClick={exportBackupJson}
                className="flex items-center space-x-2 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-bold transition shadow-sm text-xs"
              >
                <Download className="w-4 h-4" />
                <span>Unduh Berkas Cadangan (.json)</span>
              </button>

              {/* Upload JSON Restore */}
              <input
                ref={fileInputRef}
                type="file"
                accept=".json"
                onChange={handleFileUpload}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="flex items-center space-x-2 px-4 py-2 bg-white hover:bg-slate-100 text-slate-700 border border-slate-300 rounded-xl font-bold transition shadow-2xs text-xs"
              >
                <Upload className="w-4 h-4 text-slate-500" />
                <span>Pulihkan dari Berkas (.json)</span>
              </button>
            </div>
          </div>

          {/* SECTION 3: Create Manual Snapshot */}
          <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-2xs space-y-3">
            <h4 className="font-bold text-slate-800 text-xs flex items-center space-x-1.5">
              <PlusCircle className="w-4 h-4 text-teal-600" />
              <span>Buat Titik Pemulihan Baru (Manual Snapshot)</span>
            </h4>
            <p className="text-[11px] text-slate-500">
              Buat penanda versi dengan nama khusus sebelum melakukan perubahan besar (misal: "Sebelum rombak alokasi jam").
            </p>

            <form onSubmit={handleCreateSnapshot} className="flex gap-2">
              <input
                type="text"
                placeholder="Beri nama titik pemulihan, contoh: 'Jadwal Final SMT Ganjil 45 JP'..."
                value={snapshotNote}
                onChange={e => setSnapshotNote(e.target.value)}
                className="flex-1 px-3 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 font-medium text-xs"
              />
              <button
                type="submit"
                disabled={!snapshotNote.trim() || isCreatingSnapshot}
                className={`px-4 py-2 rounded-xl font-bold text-xs transition flex items-center space-x-1.5 ${
                  snapshotNote.trim() && !isCreatingSnapshot
                    ? 'bg-teal-700 hover:bg-teal-800 text-white shadow-xs'
                    : 'bg-slate-100 text-slate-400 cursor-not-allowed'
                }`}
              >
                <PlusCircle className="w-3.5 h-3.5" />
                <span>Simpan Titik</span>
              </button>
            </form>
          </div>

          {/* SECTION 4: Snapshots History Table */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <History className="w-4 h-4 text-slate-600" />
                <h4 className="font-bold text-slate-800 text-xs">
                  Riwayat Titik Pemulihan di Brankas Database ({snapshots.length})
                </h4>
              </div>
              <span className="text-[10px] text-slate-400">
                Maksimal 25 snapshot tersimpan otomatis
              </span>
            </div>

            {snapshots.length === 0 ? (
              <div className="p-8 bg-slate-50 rounded-2xl border border-dashed border-slate-200 text-center space-y-1.5">
                <Clock className="w-6 h-6 text-slate-300 mx-auto" />
                <p className="font-bold text-slate-600 text-xs">Belum Ada Riwayat Snapshot</p>
                <p className="text-[11px] text-slate-400">
                  Snapshot akan otomatis dibuat saat Anda menyusun atau mengubah data jadwal.
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto border border-slate-200 rounded-2xl">
                <table className="w-full text-left border-collapse text-[11px]">
                  <thead>
                    <tr className="bg-slate-100 text-slate-700 font-bold border-b border-slate-200 text-[10px] uppercase">
                      <th className="py-2.5 px-3">Waktu Cadangan</th>
                      <th className="py-2.5 px-3">Keterangan / Label</th>
                      <th className="py-2.5 px-3">Isi Data</th>
                      <th className="py-2.5 px-3 text-right">Aksi</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {snapshots.map((snap, idx) => {
                      const dateObj = new Date(snap.timestamp);
                      const formattedTime = dateObj.toLocaleString('id-ID', {
                        day: '2-digit',
                        month: 'short',
                        year: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit'
                      });

                      return (
                        <tr key={snap.id} className="hover:bg-slate-50 transition">
                          <td className="py-2 px-3 font-mono text-slate-600 whitespace-nowrap">
                            <span className="font-semibold text-slate-800">{formattedTime}</span>
                            {idx === 0 && (
                              <span className="ml-2 text-[9px] font-extrabold px-1.5 py-0.2 rounded bg-emerald-100 text-emerald-800">
                                Terbaru
                              </span>
                            )}
                          </td>
                          <td className="py-2 px-3 font-medium text-slate-800 max-w-[200px] truncate">
                            {snap.note}
                          </td>
                          <td className="py-2 px-3 text-slate-500 whitespace-nowrap text-[10px]">
                            {snap.stats?.teacherCount || 0} Guru • {snap.stats?.classCount || 0} Kelas • {snap.stats?.scheduleCount || 0} Slot{snap.stats?.additionalDutyCount ? ` • ${snap.stats.additionalDutyCount} Tugas` : ''}
                          </td>
                          <td className="py-2 px-3 text-right whitespace-nowrap">
                            <div className="inline-flex items-center space-x-1.5">
                              <button
                                type="button"
                                onClick={() => handleRestoreSnapshot(snap.id, snap.note)}
                                className="px-2.5 py-1 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 font-bold rounded-lg border border-emerald-200 transition text-[10px] flex items-center space-x-1"
                                title="Kembalikan data ke titik ini"
                              >
                                <RotateCcw className="w-3 h-3" />
                                <span>Pulihkan</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDeleteSnapshot(snap.id)}
                                className="p-1 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition"
                                title="Hapus snapshot ini"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-3 bg-slate-50 border-t border-slate-200 flex items-center justify-between text-xs text-slate-500">
          <div className="flex items-center space-x-1.5">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
            <span>
              Terakhir disimpan: {lastSavedTimestamp ? new Date(lastSavedTimestamp).toLocaleTimeString('id-ID') : 'Baru saja'}
            </span>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="px-4 py-1.5 bg-slate-800 hover:bg-slate-900 text-white rounded-xl font-bold transition text-xs"
          >
            Selesai / Tutup
          </button>
        </div>

      </div>
    </div>
  );
};
