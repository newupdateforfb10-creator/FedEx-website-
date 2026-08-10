import React, { useState } from 'react';
import {
  Settings,
  ShieldCheck,
  Database,
  RefreshCw,
  CheckCircle2,
  Lock,
  KeyRound,
  Info
} from 'lucide-react';
import { seedDatabaseIfEmpty } from '../../services/shipmentService';

interface AdminSettingsProps {
  onRefreshData: () => void;
}

export const AdminSettings: React.FC<AdminSettingsProps> = ({ onRefreshData }) => {
  const [seeding, setSeeding] = useState(false);
  const [seedMsg, setSeedMsg] = useState<string | null>(null);

  const handleSeedDatabase = async () => {
    setSeeding(true);
    setSeedMsg(null);
    try {
      const seeded = await seedDatabaseIfEmpty();
      if (seeded) {
        setSeedMsg('Database successfully seeded with realistic sample shipments!');
        onRefreshData();
      } else {
        setSeedMsg('Database already contains active shipments. No action needed.');
      }
    } catch (err) {
      console.error('Error seeding database:', err);
      setSeedMsg('Error seeding database. Check console logs.');
    } finally {
      setSeeding(false);
    }
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto pb-12">
      {/* Top Header */}
      <div className="bg-[#0a0a0a] p-6 rounded-2xl border border-white/10 shadow-sm flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-white">Administrator Configuration & Tools</h2>
          <p className="text-xs text-neutral-400 mt-0.5">
            Database seeding, authentication security rules, and system configuration
          </p>
        </div>
        <div className="w-10 h-10 rounded-xl bg-blue-600 text-white flex items-center justify-center">
          <Settings className="w-5 h-5" />
        </div>
      </div>

      {/* Card 1: Sample Data Seeder */}
      <div className="bg-[#0a0a0a] p-6 rounded-2xl border border-white/10 shadow-sm space-y-4">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <Database className="w-5 h-5 text-blue-400" />
              <span>Sample Database Populator</span>
            </h3>
            <p className="text-xs text-neutral-400 mt-1 leading-relaxed max-w-xl">
              Quickly seed Firestore with 4 realistic international shipments complete with chronological check-in events, photo attachments, and status tracking timelines for testing.
            </p>
          </div>

          <button
            onClick={handleSeedDatabase}
            disabled={seeding}
            className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs shadow-md transition-all flex items-center gap-2 cursor-pointer shrink-0 disabled:opacity-50"
          >
            {seeding ? (
              <>
                <RefreshCw className="w-4 h-4 animate-spin" />
                <span>Seeding Database...</span>
              </>
            ) : (
              <>
                <Database className="w-4 h-4" />
                <span>Seed Sample Data</span>
              </>
            )}
          </button>
        </div>

        {seedMsg && (
          <div className="bg-blue-600/10 border border-blue-600/20 text-blue-300 p-3.5 rounded-xl text-xs font-semibold flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-blue-400 shrink-0" />
            <span>{seedMsg}</span>
          </div>
        )}
      </div>

      {/* Card 2: Security Architecture Summary */}
      <div className="bg-[#050505] text-white p-6 sm:p-8 rounded-3xl border border-white/10 shadow-xl space-y-4">
        <div className="flex items-center gap-2 text-blue-400 font-bold text-xs uppercase tracking-wider">
          <ShieldCheck className="w-4 h-4" />
          <span>Security Architecture & Access</span>
        </div>

        <h3 className="text-lg font-black tracking-tight text-white">Protected Admin Authorization</h3>

        <div className="space-y-3 text-xs text-neutral-300 leading-relaxed">
          <p>
            • <strong className="text-white">Admin Passcode Validation:</strong> Validated securely on the Express server (`/api/admin/login`). The credential is never exposed in client JavaScript bundles.
          </p>
          <p>
            • <strong className="text-white">Firestore Security Rules:</strong> `shipments` collection and `trackingHistory` subcollection allow public reads for customer tracking, while write operations (`create`, `update`, `delete`) require authenticated Firebase user tokens.
          </p>
          <p>
            • <strong className="text-white">Real-Time Synchronization:</strong> Firestore real-time listeners (`onSnapshot`) auto-broadcast updates from the admin dashboard straight to customer tracking screens.
          </p>
        </div>
      </div>
    </div>
  );
};
