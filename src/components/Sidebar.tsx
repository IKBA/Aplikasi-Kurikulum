import React from 'react';
import { useApp } from '../context/AppContext';
import {
  LayoutDashboard,
  Users,
  BookOpen,
  GraduationCap,
  ClipboardList,
  Calendar,
  Layers,
  UserCheck,
  Clock,
  Printer,
  Settings,
  AlertCircle,
  ShieldCheck,
  Briefcase
} from 'lucide-react';

interface MenuItem {
  id: string;
  label: string;
  icon: React.ElementType;
  badge?: string | number;
  badgeColor?: string;
}

interface MenuSection {
  group: string;
  items: MenuItem[];
}

export const Sidebar: React.FC = () => {
  const {
    activeTab,
    setActiveTab,
    teachers,
    subjects,
    classes,
    conflictCount,
    dutyAssignments,
    additionalDuties,
    snapshots,
    setIsBackupModalOpen
  } = useApp();

  const menuItems: MenuSection[] = [
    {
      group: 'DASAR-DASAR',
      items: [
        { id: 'dashboard', label: 'Dasbor', icon: LayoutDashboard },
        { id: 'teachers', label: 'Guru', icon: Users, badge: teachers.length },
        { id: 'subjects', label: 'Kurikulum & Mapel', icon: BookOpen, badge: subjects.length },
        { id: 'classes', label: 'Ruang / Rombel', icon: GraduationCap, badge: classes.length },
      ]
    },
    {
      group: 'PENGATURAN JADWAL',
      items: [
        { id: 'assignments', label: '1. Beban Ajar Guru (SK)', icon: ClipboardList },
        { id: 'tugas-tambahan', label: 'Tugas Tambahan Guru', icon: Briefcase, badge: additionalDuties.length },
        {
          id: 'jadwal-master',
          label: '2. Susun Jadwal Master',
          icon: Calendar,
          badge: conflictCount > 0 ? `${conflictCount} Masalah` : undefined,
          badgeColor: 'bg-red-500 text-white'
        },
        { id: 'jadwal-kelas', label: 'Jadwal per Kelas', icon: Layers },
        { id: 'jadwal-guru', label: 'Jadwal per Guru', icon: UserCheck },
        { id: 'jadwal-piket', label: 'Jadwal Piket Guru', icon: ShieldCheck, badge: dutyAssignments.length },
        { id: 'substitusi', label: 'Substitusi Guru / Inval', icon: Clock },
        { id: 'cetak-ekspor', label: 'Cetak & Ekspor', icon: Printer },
      ]
    },
    {
      group: 'PENGATURAN & KEAMANAN',
      items: [
        { id: 'settings', label: 'Profil Sekolah & Format', icon: Settings },
        {
          id: 'backup-vault',
          label: 'Keamanan Data Anti-Hilang',
          icon: ShieldCheck,
          badge: snapshots.length > 0 ? `${snapshots.length} Titik` : undefined,
          badgeColor: 'bg-emerald-700 text-white'
        }
      ]
    }
  ];

  return (
    <aside className="w-64 bg-slate-900 text-slate-300 flex flex-col flex-shrink-0 h-[calc(100vh-57px)] sticky top-[57px] select-none border-r border-slate-800">
      <div className="flex-1 overflow-y-auto py-4 px-3 space-y-6 text-sm">
        {menuItems.map(section => (
          <div key={section.group}>
            <p className="px-3 text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-2">
              {section.group}
            </p>
            <nav className="space-y-1">
              {section.items.map(item => {
                const Icon = item.icon;
                const isActive = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => {
                      if (item.id === 'backup-vault') {
                        setIsBackupModalOpen(true);
                      } else {
                        setActiveTab(item.id);
                      }
                    }}
                    className={`w-full flex items-center justify-between px-3 py-2 rounded-lg font-medium transition text-xs ${
                      isActive
                        ? 'bg-emerald-600 text-white shadow-sm'
                        : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                    }`}
                  >
                    <div className="flex items-center space-x-2.5">
                      <Icon className={`w-4 h-4 ${isActive ? 'text-white' : 'text-slate-400'}`} />
                      <span>{item.label}</span>
                    </div>

                    {item.badge !== undefined && (
                      <span
                        className={`text-[10px] px-2 py-0.5 rounded-full font-bold ${
                          item.badgeColor || (isActive ? 'bg-emerald-700 text-white' : 'bg-slate-800 text-slate-300')
                        }`}
                      >
                        {item.badge}
                      </span>
                    )}
                  </button>
                );
              })}
            </nav>
          </div>
        ))}
      </div>

      {/* Footer Info Box: Interactive Anti-Hilang status card */}
      <div
        onClick={() => setIsBackupModalOpen(true)}
        className="p-3 bg-slate-950/80 hover:bg-slate-950 border border-slate-800 hover:border-emerald-500/50 m-2 rounded-xl text-[11px] text-slate-400 cursor-pointer transition group shadow-sm"
        title="Klik untuk membuka Pusat Keamanan & Pemulihan Data"
      >
        <div className="flex items-center justify-between mb-1">
          <div className="flex items-center space-x-1.5 text-emerald-400 font-bold text-xs">
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
            <span>Brankas Anti-Hilang</span>
          </div>
          <span className="text-[9px] font-extrabold px-1.5 py-0.2 rounded bg-emerald-950 text-emerald-300 border border-emerald-800">
            {snapshots.length} Titik
          </span>
        </div>
        <p className="text-[10px] text-slate-400 leading-snug group-hover:text-slate-300 transition">
          Data tersimpan persisten di database. Klik untuk lihat riwayat snapshot atau unduh cadangan.
        </p>
      </div>
    </aside>
  );
};
