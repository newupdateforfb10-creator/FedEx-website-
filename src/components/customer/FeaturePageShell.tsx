import React from 'react';
import { ArrowLeft, ChevronRight } from 'lucide-react';

export interface RelatedPageLink {
  label: string;
  description: string;
  path: string;
}

interface FeaturePageShellProps {
  title: string;
  eyebrow: string;
  subtitle: string;
  breadcrumb: string;
  onNavigate: (path: string) => void;
  relatedLinks?: RelatedPageLink[];
  children: React.ReactNode;
}

export const FeaturePageShell: React.FC<FeaturePageShellProps> = ({
  title,
  eyebrow,
  subtitle,
  breadcrumb,
  onNavigate,
  relatedLinks = [],
  children,
}) => {
  return (
    <div className="bg-white text-[#333333] font-sans min-h-[calc(100dvh-160px)]">
      {/* Crisp Breadcrumb Strip */}
      <div className="bg-white border-b border-[#E5E7EB]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 h-12 flex items-center justify-between gap-3 text-xs sm:text-sm">
          <div className="flex items-center gap-2 min-w-0">
            <button
              type="button"
              onClick={() => onNavigate('/')}
              className="font-bold text-[#007AB7] hover:underline cursor-pointer shrink-0 inline-flex items-center gap-1"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Home</span>
            </button>
            <ChevronRight className="w-3.5 h-3.5 text-[#9CA3AF] shrink-0" />
            <span className="font-semibold text-[#333333] truncate">{breadcrumb}</span>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('/')}
            className="hidden sm:inline font-bold text-[#4D148C] hover:underline cursor-pointer shrink-0"
          >
            Track a Package
          </button>
        </div>
      </div>

      {/* Authentic FedEx Purple Page Title Banner */}
      <section className="bg-[#4D148C] text-white py-10 sm:py-14 px-4 sm:px-6 lg:px-8">
        <div className="max-w-6xl mx-auto">
          <p className="text-[11px] sm:text-xs font-extrabold uppercase tracking-[0.16em] text-[#FF8C42] mb-2">
            {eyebrow}
          </p>
          <h1 className="text-3xl sm:text-4xl md:text-[42px] font-light tracking-tight leading-[1.15]">
            {title}
          </h1>
          <p className="text-sm sm:text-base text-white/90 mt-3 max-w-2xl leading-relaxed">
            {subtitle}
          </p>
        </div>
      </section>

      {/* Main Dedicated Page Content */}
      <main className="bg-[#F7F7F7] py-8 sm:py-12 px-4 sm:px-6 lg:px-8 border-b border-[#E5E7EB]">
        <div className="max-w-6xl mx-auto">{children}</div>
      </main>

      {/* Clean Related FedEx Pages Strip */}
      {relatedLinks.length > 0 && (
        <section className="bg-white py-10 sm:py-12 px-4 sm:px-6 lg:px-8">
          <div className="max-w-6xl mx-auto">
            <h2 className="text-xs font-extrabold uppercase tracking-[0.14em] text-[#4D148C] mb-5">
              More FedEx Services
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {relatedLinks.map((link) => (
                <button
                  key={link.path}
                  type="button"
                  onClick={() => onNavigate(link.path)}
                  className="group text-left p-5 bg-white border border-[#E5E7EB] hover:border-[#4D148C] rounded-none transition-colors cursor-pointer flex items-start justify-between gap-3"
                >
                  <div>
                    <div className="text-sm font-bold text-[#007AB7] group-hover:underline">
                      {link.label}
                    </div>
                    <p className="text-xs text-[#595959] mt-1 leading-relaxed">
                      {link.description}
                    </p>
                  </div>
                  <ChevronRight className="w-4 h-4 text-[#4D148C] shrink-0 mt-0.5" />
                </button>
              ))}
            </div>
          </div>
        </section>
      )}
    </div>
  );
};
