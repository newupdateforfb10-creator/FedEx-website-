import React from 'react';
import {
  PackageCheck,
  Truck,
  CheckCircle2,
  Clock,
  AlertTriangle,
  Plane,
  Building2,
  ShieldCheck,
  FileCheck2,
  MapPin,
  XCircle,
  HelpCircle,
} from 'lucide-react';
import { ShipmentStatus } from '../types';

interface StatusBadgeProps {
  status: ShipmentStatus;
  size?: 'sm' | 'md' | 'lg';
  showIcon?: boolean;
  variant?: 'dark' | 'light';
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({
  status,
  size = 'md',
  showIcon = true,
  variant = 'dark',
}) => {
  const isLight = variant === 'light';
  let badgeStyle = isLight
    ? 'bg-gray-100 text-gray-700 border-gray-300'
    : 'bg-neutral-800 text-neutral-300 border-neutral-700';
  let Icon = PackageCheck;

  switch (status) {
    case 'Shipment Created':
      badgeStyle = isLight
        ? 'bg-gray-100 text-gray-700 border-gray-300'
        : 'bg-neutral-800/80 text-neutral-300 border-neutral-700';
      Icon = FileCheck2;
      break;
    case 'Processing':
      badgeStyle = isLight
        ? 'bg-[#F3EEF9] text-[#4D148C] border-[#D8C7EE]'
        : 'bg-blue-500/10 text-blue-400 border-blue-500/20';
      Icon = Clock;
      break;
    case 'Picked Up':
      badgeStyle = isLight
        ? 'bg-[#F3EEF9] text-[#4D148C] border-[#D8C7EE]'
        : 'bg-indigo-500/10 text-indigo-400 border-indigo-500/20';
      Icon = PackageCheck;
      break;
    case 'In Transit':
      badgeStyle = isLight
        ? 'bg-[#F3EEF9] text-[#4D148C] border-[#C9AEEB] font-bold'
        : 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20 font-semibold';
      Icon = Truck;
      break;
    case 'Arrived at Facility':
      badgeStyle = isLight
        ? 'bg-purple-50 text-[#4D148C] border-purple-200'
        : 'bg-purple-500/10 text-purple-400 border-purple-500/20';
      Icon = Building2;
      break;
    case 'Departed Facility':
      badgeStyle = isLight
        ? 'bg-indigo-50 text-[#3B0F6E] border-indigo-200'
        : 'bg-cyan-500/10 text-cyan-400 border-cyan-500/20';
      Icon = Plane;
      break;
    case 'Customs Clearance':
      badgeStyle = isLight
        ? 'bg-amber-50 text-amber-800 border-amber-300'
        : 'bg-amber-500/10 text-amber-400 border-amber-500/20';
      Icon = ShieldCheck;
      break;
    case 'Out for Delivery':
      badgeStyle = isLight
        ? 'bg-[#FFF7ED] text-[#C2410C] border-[#FDBA74] font-bold'
        : 'bg-teal-500/10 text-teal-300 border-teal-500/20 font-semibold';
      Icon = MapPin;
      break;
    case 'Delivered':
      badgeStyle = isLight
        ? 'bg-emerald-50 text-emerald-800 border-emerald-300 font-bold'
        : 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20 font-bold';
      Icon = CheckCircle2;
      break;
    case 'On Hold':
      badgeStyle = isLight
        ? 'bg-amber-50 text-amber-800 border-amber-300'
        : 'bg-amber-500/15 text-amber-300 border-amber-500/30';
      Icon = Clock;
      break;
    case 'Delayed':
      badgeStyle = isLight
        ? 'bg-[#FFF7ED] text-[#C2410C] border-[#FDBA74]'
        : 'bg-orange-500/15 text-orange-400 border-orange-500/30';
      Icon = AlertTriangle;
      break;
    case 'Exception':
      badgeStyle = isLight
        ? 'bg-rose-50 text-rose-700 border-rose-300 font-bold'
        : 'bg-rose-500/15 text-rose-400 border-rose-500/30 font-semibold';
      Icon = XCircle;
      break;
    default:
      Icon = HelpCircle;
      break;
  }

  const sizeClasses = {
    sm: 'text-xs px-2 py-0.5 gap-1',
    md: 'text-xs sm:text-sm px-2.5 py-1 gap-1.5',
    lg: 'text-xs sm:text-sm px-3.5 py-1.5 gap-2 font-bold',
  };

  const iconSizes = {
    sm: 'w-3 h-3',
    md: 'w-4 h-4',
    lg: 'w-4 h-4',
  };

  return (
    <span
      className={`inline-flex items-center rounded border whitespace-nowrap transition-colors ${badgeStyle} ${sizeClasses[size]}`}
    >
      {showIcon && <Icon className={iconSizes[size]} />}
      <span>{status}</span>
    </span>
  );
};
