import heroCargoAirplane from '../assets/images/hero_cargo_airplane_1797696900850.jpg';
import hubAirportSorting from '../assets/images/hub_airport_sorting_1797696900304.jpg';
import shippingContainersPort from '../assets/images/shipping_containers_port_1797696900638.jpg';
import expressDeliveryVan from '../assets/images/express_delivery_van_1797696902083.jpg';
import warehouseParcelProducts from '../assets/images/warehouse_parcel_products_1797696903214.jpg';
import coldChainCargo from '../assets/images/cold_chain_cargo_1797696903280.jpg';

export const LOGISTICS_IMAGES = {
  heroCargoAirplane,
  hubAirportSorting,
  shippingContainersPort,
  expressDeliveryVan,
  warehouseParcelProducts,
  coldChainCargo,
};

export type GalleryCategory = 'All' | 'Air & Hubs' | 'Ocean & Ground' | 'Cargo & Cold Chain';

export interface OperationsGalleryItem {
  id: string;
  indexLabel: string;
  kind: 'photo' | 'capability';
  capabilityVariant?: 'customs' | 'corridors';
  title: string;
  category: Exclude<GalleryCategory, 'All'>;
  location: string;
  caption: string;
  detailText: string;
  specLabel: string;
  specValue: string;
  secondarySpecLabel: string;
  secondarySpecValue: string;
  image?: string;
  imageAlt?: string;
  objectPosition?: string;
  featured?: boolean;
}

export const GALLERY_CATEGORIES: GalleryCategory[] = [
  'All',
  'Air & Hubs',
  'Ocean & Ground',
  'Cargo & Cold Chain',
];

export const OPERATIONS_GALLERY: OperationsGalleryItem[] = [
  {
    id: 'air-freighter-fleet',
    indexLabel: '01',
    kind: 'photo',
    title: 'Wide-Body Air Cargo Freighter Fleet',
    category: 'Air & Hubs',
    location: 'Memphis World Hub (MEM)',
    caption: 'Overnight long-haul lift connecting major continents on synchronized sort schedules.',
    detailText:
      'Dedicated wide-body freighters handle priority express parcels, industrial machinery pallets, and time-critical medical shipments on overnight intercontinental corridors.',
    specLabel: 'Payload Capacity',
    specValue: 'Up to 102 metric tons',
    secondarySpecLabel: 'Fleet Coverage',
    secondarySpecValue: '680+ cargo aircraft',
    image: heroCargoAirplane,
    imageAlt: 'Wide-body air cargo freighter loading containers on an airport tarmac at sunset',
    objectPosition: 'object-bottom',
    featured: true,
  },
  {
    id: 'airport-sorting-hub',
    indexLabel: '02',
    kind: 'photo',
    title: 'Automated Airport Sorting Superhub',
    category: 'Air & Hubs',
    location: 'Global Air Sort Terminals',
    caption: 'Multi-level optical scan belts sorting hundreds of thousands of parcels every hour.',
    detailText:
      'High-speed diverters, overhead vision scanners, and automated weight capture verify every barcode checkpoint before air container consolidation and ramp dispatch.',
    specLabel: 'Peak Throughput',
    specValue: '480,000 packages / hr',
    secondarySpecLabel: 'Scan Accuracy',
    secondarySpecValue: '99.98% barcode capture',
    image: hubAirportSorting,
    imageAlt: 'Interior of a large automated airport parcel sorting hub with multi-level conveyors',
    objectPosition: 'object-center',
    featured: true,
  },
  {
    id: 'maritime-container-terminal',
    indexLabel: '03',
    kind: 'photo',
    title: 'Ocean Freight & Container Terminals',
    category: 'Ocean & Ground',
    location: 'Deep-Water Port Gateways',
    caption: 'Stacked ISO container yards linking sea vessels directly to inland rail and highway.',
    detailText:
      'Coordinated gantry crane transfers and bonded port drayage connect full-container (FCL) and consolidated (LCL) ocean cargo with express domestic distribution.',
    specLabel: 'Container Sizes',
    specValue: '20 ft, 40 ft & 40 ft HC',
    secondarySpecLabel: 'Port Gateways',
    secondarySpecValue: '140+ global seaports',
    image: shippingContainersPort,
    imageAlt: 'Aerial view of stacked colorful shipping containers and gantry cranes at a maritime port',
    objectPosition: 'object-center',
  },
  {
    id: 'express-delivery-van',
    indexLabel: '04',
    kind: 'photo',
    title: 'Last-Mile Express Courier Fleet',
    category: 'Ocean & Ground',
    location: 'Urban & Residential Routes',
    caption: 'GPS-dispatched vans completing commercial dock and doorstep deliveries 7 days a week.',
    detailText:
      'Every courier vehicle captures handheld signature or photo proof at handover, pushing real-time delivery confirmations straight to customer tracking pages.',
    specLabel: 'Delivery Window',
    specValue: 'As early as 8:00 AM',
    secondarySpecLabel: 'Service Schedule',
    secondarySpecValue: '7-day residential coverage',
    image: expressDeliveryVan,
    imageAlt: 'Express delivery courier carrying a parcel beside a white delivery van on a city street',
    objectPosition: 'object-[35%_center]',
  },
  {
    id: 'warehouse-fulfillment-products',
    indexLabel: '05',
    kind: 'photo',
    title: 'Product Fulfillment & Cargo Inspection',
    category: 'Cargo & Cold Chain',
    location: 'Regional Distribution Centers',
    caption: 'Palletized electronics, retail stock, and commercial goods verified prior to dispatch.',
    detailText:
      'Trained handling specialists inspect packaging integrity, photograph high-value shipments at origin check-in, and load climate-shielded ULDs for transit.',
    specLabel: 'Handling Protocol',
    specValue: 'Photo-verified check-in',
    secondarySpecLabel: 'Max Pallet Height',
    secondarySpecValue: 'Up to 108 in / 274 cm',
    image: warehouseParcelProducts,
    imageAlt: 'Warehouse specialist scanning palletized shipping boxes and commercial products on storage racks',
    objectPosition: 'object-[85%_center]',
  },
  {
    id: 'cold-chain-medical-cargo',
    indexLabel: '06',
    kind: 'photo',
    title: 'Cold-Chain Medical & Pharma Cargo',
    category: 'Cargo & Cold Chain',
    location: 'Thermal Air Freight Centers',
    caption: 'Active temperature-controlled containers protecting pharmaceuticals and laboratory stock.',
    detailText:
      'Insulated thermal containers and continuous sensor telemetry safeguard vaccines, biologics, and sensitive reagents from tarmac exposure throughout air and ground legs.',
    specLabel: 'Thermal Range',
    specValue: '-80°C to +25°C',
    secondarySpecLabel: 'Monitoring',
    secondarySpecValue: '24/7 active telemetry',
    image: coldChainCargo,
    imageAlt: 'Temperature-controlled pharmaceutical cargo crates and silver thermal air freight containers',
    objectPosition: 'object-center',
  },
  {
    id: 'customs-brokerage-clearance',
    indexLabel: '07',
    kind: 'capability',
    capabilityVariant: 'customs',
    title: 'Customs Brokerage & Trade Clearance',
    category: 'Air & Hubs',
    location: '220+ Countries & Territories',
    caption: 'Electronic pre-arrival filing accelerates cross-border duty assessment and release.',
    detailText:
      'Automated HS tariff classification, commercial invoice validation, and bonded warehouse staging minimize border holds across North America, Europe, and Asia-Pacific.',
    specLabel: 'Avg Clear Time',
    specValue: 'Under 22 minutes',
    secondarySpecLabel: 'Filing Format',
    secondarySpecValue: 'Digital EDI pre-clearance',
  },
  {
    id: 'intermodal-corridor-network',
    indexLabel: '08',
    kind: 'capability',
    capabilityVariant: 'corridors',
    title: 'Global Air-to-Road Corridor Network',
    category: 'Ocean & Ground',
    location: 'Transcontinental Freight Grid',
    caption: 'Unified handoffs linking air freighters, deep-water ports, rail hubs, and regional vans.',
    detailText:
      'Synchronized transit windows across Memphis, Indianapolis, Paris CDG, Guangzhou, and London Stansted keep international shipments moving end to end on a single waybill.',
    specLabel: 'Global Reach',
    specValue: '99% of world GDP',
    secondarySpecLabel: 'Primary Superhubs',
    secondarySpecValue: 'MEM · IND · CDG · CAN · STN',
  },
];
