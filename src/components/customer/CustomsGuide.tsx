import React, { useState } from 'react';
import { ShieldCheck, FileText, Search, HelpCircle, CheckCircle, AlertTriangle, Globe } from 'lucide-react';

export const CustomsGuide: React.FC = () => {
  const [searchDoc, setSearchDoc] = useState('');
  const [activeFaq, setActiveFaq] = useState<number | null>(0);

  const FAQS = [
    {
      q: 'What commercial documents are required for international FedEx shipments?',
      a: 'All international commercial shipments require a Commercial Invoice (3 copies), a FedEx International Air Waybill/Airbill, and destination-specific licenses or Certificates of Origin if applicable. FedEx Trade Networks automatically assists in submitting electronic Trade Documents (ETD).'
    },
    {
      q: 'How does FedEx handle customs duty and VAT tax processing?',
      a: 'FedEx acts as your licensed customs broker in over 220 countries. Customs duties and taxes are determined by local border authorities based on HS tariff codes and declared cargo value. Duties can be billed directly to shipper account or receiver upon clearance.'
    },
    {
      q: 'What items are strictly prohibited on FedEx International flights?',
      a: 'Prohibited items include hazardous explosives, unauthorized lithium batteries exceeding IATA thresholds, counterfeit goods, illegal narcotics, live animals, and uninspected biological hazards. Hazardous goods require FedEx Dangerous Goods Specialist pre-approval.'
    },
    {
      q: 'What is FedEx Electronic Trade Documents (ETD)?',
      a: 'FedEx ETD allows you to upload customs invoices and documentation digitally during label creation. This speeds up pre-clearance while aircraft are still in flight, reducing airport border holding times.'
    }
  ];

  return (
    <div className="bg-[#0a0a0c] rounded-3xl p-4 sm:p-8 border border-purple-900/30 shadow-2xl space-y-6 relative overflow-hidden">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-white/10">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-purple-500/10 text-purple-400 border border-purple-500/20 text-xs font-bold uppercase tracking-wider mb-2">
            <Globe className="w-3.5 h-3.5 text-[#FF6600]" />
            <span>FedEx Trade Networks Brokerage</span>
          </div>
          <h3 className="text-xl sm:text-2xl font-black text-white tracking-tight">
            International Customs & Trade Compliance Guide
          </h3>
          <p className="text-xs sm:text-sm text-neutral-400 mt-1">
            Seamless customs brokerage, duty estimates, electronic trade documentation (ETD), and regulatory pre-clearance.
          </p>
        </div>

        <div className="bg-[#4D148C]/30 border border-purple-500/30 px-4 py-2 rounded-2xl inline-flex items-center gap-2 text-xs font-bold text-purple-200 self-start sm:self-auto shrink-0">
          <ShieldCheck className="w-4 h-4 text-[#FF6600] shrink-0" />
          <span>Electronic Trade Docs (ETD) Enabled</span>
        </div>
      </div>

      {/* Accordion FAQ Grid */}
      <div className="space-y-3">
        {FAQS.map((faq, idx) => {
          const isOpen = activeFaq === idx;
          return (
            <div
              key={idx}
              className="bg-neutral-900/60 rounded-2xl border border-white/10 overflow-hidden transition-colors"
            >
              <button
                onClick={() => setActiveFaq(isOpen ? null : idx)}
                className="w-full p-4 text-left flex items-center justify-between gap-4 font-bold text-xs sm:text-sm text-white hover:text-[#FF6600] cursor-pointer"
              >
                <span className="flex items-center gap-2">
                  <FileText className="w-4 h-4 text-[#FF6600] shrink-0" />
                  <span>{faq.q}</span>
                </span>
                <span className="text-purple-400 text-lg font-mono leading-none">{isOpen ? '−' : '+'}</span>
              </button>

              {isOpen && (
                <div className="px-4 pb-4 pt-1 text-xs text-neutral-300 leading-relaxed border-t border-white/5 bg-black/30">
                  {faq.a}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Commercial Invoice Template Download CTA */}
      <div className="bg-gradient-to-r from-[#4D148C]/30 to-[#FF6600]/15 p-5 rounded-2xl border border-purple-500/30 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-start sm:items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#FF6600] text-white flex items-center justify-center shrink-0">
            <FileText className="w-5 h-5" />
          </div>
          <div>
            <h4 className="text-sm font-bold text-white">Need a Commercial Invoice Template?</h4>
            <p className="text-xs text-neutral-300">Generate or download official FedEx Trade Networks international invoice documents.</p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => {
            const template = [
              'FEDEX LOGISTICS - COMMERCIAL INVOICE TEMPLATE',
              '==============================================',
              'Invoice Date: ____________________________',
              'Air Waybill / Tracking #: ________________',
              '',
              'SHIPPER / EXPORTER:',
              'Company / Name: __________________________',
              'Address: _________________________________',
              'Phone / Email: ___________________________',
              '',
              'CONSIGNEE / IMPORTER:',
              'Company / Name: __________________________',
              'Address: _________________________________',
              'Phone / Email: ___________________________',
              '',
              'ITEM DESCRIPTION | HS CODE | QTY | UNIT VALUE | TOTAL',
              '------------------------------------------------------',
              '1. ____________________________________________________',
              '2. ____________________________________________________',
              '',
              'Currency: USD    Total Declared Value: _______________',
              'Reason for Export: [ ] Sale  [ ] Gift  [ ] Sample',
              'Signature: _______________________  Date: ____________',
            ].join('\n');
            const blob = new Blob([template], { type: 'text/plain;charset=utf-8' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = 'FedEx-Commercial-Invoice-Template.txt';
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            URL.revokeObjectURL(url);
          }}
          className="w-full sm:w-auto px-5 py-3 min-h-[44px] rounded-xl bg-white hover:bg-neutral-100 text-[#0a0a0c] font-bold text-xs shrink-0 cursor-pointer shadow-md"
        >
          Download Invoice Template
        </button>
      </div>
    </div>
  );
};
