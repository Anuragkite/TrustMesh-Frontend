import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { useAuthStore } from '../store/useAuthStore';
import { contractService } from '../services/contractService';
import { milestoneInvoiceService } from '../services/milestoneInvoiceService';
import { evidenceService } from '../services/evidenceService';
import StatusBadge from '../components/common/StatusBadge';
import LifecycleControls from '../components/contract/LifecycleControls';
import MilestoneSection from '../components/contract/MilestoneSection';
import InvoiceSection from '../components/contract/InvoiceSection';
import EvidenceSection from '../components/contract/EvidenceSection';

export default function ContractDetailPage() {
  const { id } = useParams();
  const { role } = useAuthStore();
  const [contract, setContract] = useState(null);
  const [invoices, setInvoices] = useState([]);
  const [evidenceList, setEvidenceList] = useState([]);

  const loadContractWorkspace = async () => {
    try {
      const [cRes, invRes, evRes, msRes] = await Promise.all([
        contractService.getById(id),
        milestoneInvoiceService.getInvoicesByContract(id).catch(() => ({ data: [] })),
        evidenceService.getByContract(id).catch(() => ({ data: [] })),
        milestoneInvoiceService.getMilestonesByContract(id).catch(() => ({ data: [] })),
      ]);

      const contractData = cRes.data || {};
      // If backend detail did not return milestones, use msRes or local cache
      if (!contractData.milestones || contractData.milestones.length === 0) {
        if (msRes.data && msRes.data.length > 0) {
          contractData.milestones = msRes.data;
        } else {
          const cached = useAuthStore.getState().milestoneCache[id];
          if (cached) contractData.milestones = cached;
        }
      }

      setContract(contractData);
      setInvoices(invRes.data || []);
      setEvidenceList(evRes.data || []);
    } catch (err) {
      console.error('Failed to load contract workspace:', err);
    }
  };

  useEffect(() => {
    loadContractWorkspace();
  }, [id]);

  if (!contract) {
    return <div className="p-12 text-center text-slate-500">Loading contract workspace...</div>;
  }

  return (
    <div className="max-w-5xl mx-auto p-6 space-y-6">
      <Link
        to="/dashboard"
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-slate-900 transition"
      >
        <ArrowLeft className="w-4 h-4" /> Back to Contracts Ledger
      </Link>

      {/* Header & Lifecycle State Machine */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-4">
        <div className="flex flex-wrap justify-between items-start gap-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-mono text-slate-400">Contract #{contract.contractId || id}</span>
              <StatusBadge value={contract.status} />
            </div>
            <h1 className="text-2xl font-bold mt-1 text-slate-900">{contract.title}</h1>
            <p className="text-sm text-slate-600 mt-1">{contract.description}</p>
            <p className="text-xs text-slate-500 mt-2">
              Client: <strong className="text-slate-800">{contract.clientName || 'Assigned Client'}</strong> • Freelancer:{' '}
              <strong className="text-slate-800">{contract.freelancerName || 'Assigned Freelancer'}</strong>
            </p>
          </div>
          <div className="text-right">
            <span className="text-xs uppercase text-slate-400 font-bold block">Contract Value</span>
            <span className="text-2xl font-bold text-slate-900">${contract.totalAmount}</span>
          </div>
        </div>

        <LifecycleControls contract={contract} role={role} onUpdated={loadContractWorkspace} />
      </div>

      <MilestoneSection contract={contract} role={role} onUpdated={loadContractWorkspace} />
      <InvoiceSection
        invoices={invoices}
        role={role}
        evidenceList={evidenceList}
        onUpdated={loadContractWorkspace}
      />
      <EvidenceSection
        contractId={id}
        role={role}
        evidenceList={evidenceList}
        onUpdated={loadContractWorkspace}
      />
    </div>
  );
}