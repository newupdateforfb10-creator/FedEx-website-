import React, { useState } from 'react';
import { ShieldCheck, FileText, Globe } from 'lucide-react';

export const CustomsGuide: React.FC = () => {
  const [activeFaq, setActiveFaq] = useState<number | null>(0);

  const FAQS = [
    {
      q: 'What commercial documents are required for international FedEx shipments?',
      a: 'All international commercial shipments require a Commercial Invoice (3 copies), a FedEx International Air Waybill/Airbill, and destination-specific licenses or Certificates of Origin if applicable. FedEx Trade Networks automatically assists in submitting electronic Trade Documents (ETD).',
    },
    {
      q: 'How does FedEx handle customs duty and VAT tax processing?',
      a: 'FedEx acts as your licensed customs broker in over 220 countries. Customs duties and taxes are determined by local border authorities based on HS tariff codes and declared cargo value. Duties can be billed directly to shipper account or receiver upon clearance.',
    },
    {
      q: 'What items are strictly prohibited on FedEx International flights?',
      a: 'Prohibited items include hazardous explosives, unauthorized lithium batteries exceeding IATA thresholds, counterfeit goods, illegal narcotics, live animals, and uninspected biological hazards. Hazardous goods require FedEx Dangerous Goods Specialist pre-approval.',
    },
    {
      q: 'What is FedEx Electronic Trade Documents (ETD)?',
      a: 'FedEx ETD allows you to upload customs invoices and documentation digitally during label creation. This speeds up pre-clearance while aircraft are still in flight, reducing airport border holding times.',
    },
  ];

  return (
    <div className="bg-white rounded-md p-5 sm:p-8 border border-[#E5E7EB] shadow-sm space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-[#E5E7EB]">
        <div>
          <div className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-[0.14em] text-[#4D148C] mb-1.5">
            <Globe className="w-4 h-4 text-[#FF6200]" />
            <span>FedEx Trade Networks Brokerage</span>
          </div>
          <h3 className="text-xl sm:text-2xl font-bold text-[#1F2937] tracking-tight">
            International Customs & Trade Compliance Guide
          </h3>
          <p className="text-xs sm:text-sm text-[#595959] mt-1">
            Seamless customs brokerage, duty estimates, electronic trade documentation (ETD), and regulatory pre-clearance.
          </p>
        </div>

        <div className="bg-[#F3EEF9] border border-[#D8C7EE] px-4 py-2 rounded inline-flex items-center gap-2 text-xs font-bold text-[#4D148C] self-start sm:self-auto shrink-0">
          <ShieldCheck className="w-4 h-4 text-[#FF6200] shrink-0" />
          <span>Electronic Trade Docs Enabled</span>
        </div>
      </div>

      {/* Accordion FAQ */}
      <div className="space-y-3">
        {FAQS.map((faq, idx) => {
          const isOpen = activeFaq === idx;
          return (
            <div
              key={idx}
              className="bg-white rounded border border-[#E5E7EB] overflow-hidden"
            >
              <button
                onClick={() => setActiveFaq(isOpen ? null : idx)}
                className="w-full p-4 text-left flex items-center justify-between gap-4 font-bold text-xs sm:text-sm text-[#1F2937] hover:text-[#4D148C] cursor-pointer"
              >
                <span className="flex items-center gap-2.5">
                  <FileText className="w-4 h-4 text-[#FF6200] shrink-0" />
                  <span>{faq.q}</span>
                </span>
                <span className="text-[#4D148C] text-lg font-mono leading-none shrink-0">
                  {isOpen ? '−' : '+'}
                </span>
              </button>

              {isOpen && (
                <div className="px-4 pb-4 pt-2 text-xs sm:text-sm text-[#4B5563] leading-relaxed border-t border-[#E5E7EB] bg-[#F9FAFB]">
                  {faq.a}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Commercial Invoice CTA */}
      <div className="bg-[#4D148C] text-white p-5 sm:p-6 rounded flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-start sm:items-center gap-3.5">
          <div className="w-11 h-11 rounded bg-[#FF6200] text-white flex items-center justify-center shrink-0">
            <FileText className="w-5 h-5" />
          </div>
          <div>
            <h4 className="text-sm sm:text-base font-bold text-white">
              Need a Commercial Invoice Template?
            </h4>
            <p className="text-xs text-purple-100 mt-0.5">
              Download the official FedEx Trade Networks international invoice template.
            </p>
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
          className="w-full sm:w-auto px-5 py-3 min-h-[44px] rounded-[2px] bg-white hover:bg-[#F3EEF9] text-[#4D148C] font-extrabold text-xs uppercase tracking-wider shrink-0 cursor-pointer transition-colors"
        >
          Download Invoice Template
        </button>
      </div>
    </div>
  );
};
