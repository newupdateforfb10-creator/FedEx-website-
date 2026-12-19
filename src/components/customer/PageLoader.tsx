import React from 'react';

interface PageLoaderProps {
  visible: boolean;
}

export const PageLoader: React.FC<PageLoaderProps> = ({ visible }) => {
  if (!visible) return null;

  return (
    <>
      {/* Top animated FedEx progress bar */}
      <div
        className="fixed top-0 left-0 right-0 h-[3px] z-[100] bg-purple-900/20 overflow-hidden pointer-events-none"
        aria-hidden="true"
      >
        <div className="h-full bg-[#FF6200] animate-[fedexProgress_0.45s_ease-out_forwards]" />
      </div>

      {/* Crisp centered white loading veil matching official fedex.com */}
      <div
        className="fixed inset-x-0 bottom-0 top-[calc(4rem+env(safe-area-inset-top))] sm:top-[calc(72px+env(safe-area-inset-top))] z-[60] bg-white/90 backdrop-blur-[2px] flex flex-col items-center justify-center gap-4 animate-[fedexFadeIn_0.15s_ease-out]"
        role="status"
        aria-live="polite"
      >
        <div className="relative w-12 h-12">
          <div className="absolute inset-0 rounded-full border-[3px] border-[#E5E7EB]" />
          <div className="absolute inset-0 rounded-full border-[3px] border-t-[#4D148C] border-r-[#FF6200] border-b-transparent border-l-transparent animate-spin" />
        </div>
        <div className="text-center">
          <p className="text-sm font-bold tracking-tight text-[#4D148C]">
            Fed<span className="text-[#FF6200]">Ex</span>
            <span className="text-[#595959] font-normal ml-1.5">Loading page...</span>
          </p>
        </div>
      </div>
    </>
  );
};
