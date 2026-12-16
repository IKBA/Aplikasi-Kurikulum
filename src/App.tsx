import React from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { Navbar } from './components/Navbar';
import { Sidebar } from './components/Sidebar';
import { DashboardView } from './components/DashboardView';
import { TeachersView } from './components/TeachersView';
import { SubjectsView } from './components/SubjectsView';
import { ClassesView } from './components/ClassesView';
import { AssignmentsView } from './components/AssignmentsView';
import { AdditionalDutiesView } from './components/AdditionalDutiesView';
import { MasterScheduleView } from './components/MasterScheduleView';
import { ClassScheduleView } from './components/ClassScheduleView';
import { TeacherScheduleView } from './components/TeacherScheduleView';
import { TeacherDutyView } from './components/TeacherDutyView';
import { SubstitutionView } from './components/SubstitutionView';
import { PrintExportView } from './components/PrintExportView';
import { SettingsView } from './components/SettingsView';
import { BackupRecoveryModal } from './components/BackupRecoveryModal';

const MainContent: React.FC = () => {
  const { activeTab } = useApp();

  return (
    <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8 bg-slate-50 min-h-[calc(100vh-57px)] print:p-0 print:m-0 print:bg-white print:overflow-visible print:min-h-0 print:h-auto">
      {activeTab === 'dashboard' && <DashboardView />}
      {activeTab === 'teachers' && <TeachersView />}
      {activeTab === 'subjects' && <SubjectsView />}
      {activeTab === 'classes' && <ClassesView />}
      {activeTab === 'assignments' && <AssignmentsView />}
      {activeTab === 'tugas-tambahan' && <AdditionalDutiesView />}
      {activeTab === 'jadwal-master' && <MasterScheduleView />}
      {activeTab === 'jadwal-kelas' && <ClassScheduleView />}
      {activeTab === 'jadwal-guru' && <TeacherScheduleView />}
      {activeTab === 'jadwal-piket' && <TeacherDutyView />}
      {activeTab === 'substitusi' && <SubstitutionView />}
      {activeTab === 'cetak-ekspor' && <PrintExportView />}
      {activeTab === 'settings' && <SettingsView />}
    </main>
  );
};

const AppLayout: React.FC = () => {
  const { isBackupModalOpen, setIsBackupModalOpen } = useApp();

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans print:min-h-0 print:bg-white">
      <div className="print:hidden">
        <Navbar />
      </div>
      <div className="flex flex-1 print:block">
        <div className="print:hidden">
          <Sidebar />
        </div>
        <MainContent />
      </div>
      <BackupRecoveryModal
        isOpen={isBackupModalOpen}
        onClose={() => setIsBackupModalOpen(false)}
      />
    </div>
  );
};

export function App() {
  return (
    <AppProvider>
      <AppLayout />
    </AppProvider>
  );
}

export default App;
