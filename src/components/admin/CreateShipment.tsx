import React, { useState } from 'react';
import {
  PackagePlus,
  ArrowLeft,
  Sparkles,
  RefreshCw,
  Building2,
  User,
  MapPin,
  Calendar,
  Layers,
  Image as ImageIcon,
  CheckCircle2,
  AlertCircle,
  CloudUpload
} from 'lucide-react';
import { ShipmentStatus } from '../../types';
import {
  createShipment,
  requestUniqueTrackingNumber,
  uploadShipmentImage,
} from '../../services/shipmentService';

interface CreateShipmentProps {
  onShipmentCreated: (shipmentId: string) => void;
  onCancel: () => void;
}

const SAMPLE_PRESET_IMAGES = [
  { label: 'Warehouse Pallets', url: 'https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?auto=format&fit=crop&w=800&q=80' },
  { label: 'Air Freight Cargo', url: 'https://images.unsplash.com/photo-1578575437130-527eed3abbec?auto=format&fit=crop&w=800&q=80' },
  { label: 'Customs Crate Inspection', url: 'https://images.unsplash.com/photo-1566576721346-d4a3b4eaeb55?auto=format&fit=crop&w=800&q=80' },
  { label: 'Shipping Container Yard', url: 'https://images.unsplash.com/photo-1616401784845-180882ba9ba8?auto=format&fit=crop&w=800&q=80' }
];

export const CreateShipment: React.FC<CreateShipmentProps> = ({
  onShipmentCreated,
  onCancel
}) => {
  const [trackingNumber, setTrackingNumber] = useState('');
  const [senderName, setSenderName] = useState('');
  const [senderPhone, setSenderPhone] = useState('');
  const [senderAddress, setSenderAddress] = useState('');
  const [recipientName, setRecipientName] = useState('');
  const [recipientPhone, setRecipientPhone] = useState('');
  const [recipientAddress, setRecipientAddress] = useState('');

  const [originCountry, setOriginCountry] = useState('United States');
  const [originCity, setOriginCity] = useState('New York');
  const [originFacility, setOriginFacility] = useState('FedEx JFK Air Cargo Terminal');

  const [destinationCountry, setDestinationCountry] = useState('United Kingdom');
  const [destinationCity, setDestinationCity] = useState('London');
  const [destinationFacility, setDestinationFacility] = useState('FedEx Heathrow Logistics Center');

  const [shipmentType, setShipmentType] = useState('FedEx International Priority');
  const [packageDescription, setPackageDescription] = useState('1 Box — Electronic Components & Sensors');
  const [weight, setWeight] = useState('12.5 kg');
  const [dimensions, setDimensions] = useState('40 x 30 x 20 cm');

  const [estimatedDelivery, setEstimatedDelivery] = useState(() => {
    const d = new Date(Date.now() + 5 * 24 * 60 * 60 * 1000);
    return d.toISOString().slice(0, 10);
  });
  const [currentLocation, setCurrentLocation] = useState('FedEx JFK Air Cargo Terminal, New York');
  const [currentStatus, setCurrentStatus] = useState<ShipmentStatus>('Shipment Created');
  const [shipmentImage, setShipmentImage] = useState(SAMPLE_PRESET_IMAGES[0].url);
  const [uploadNotice, setUploadNotice] = useState<string | null>(null);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [notes, setNotes] = useState('Priority air cargo consignment.');

  const [submitting, setSubmitting] = useState(false);
  const [generatingTracking, setGeneratingTracking] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const generateAutoTrackingNumber = async () => {
    setGeneratingTracking(true);
    setErrorMsg(null);
    try {
      const uniqueCode = await requestUniqueTrackingNumber();
      setTrackingNumber(uniqueCode);
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : 'Unable to generate a unique tracking ID right now.'
      );
    } finally {
      setGeneratingTracking(false);
    }
  };

  const handleImageFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      setErrorMsg('File size exceeds 5MB limit. Please choose a smaller image.');
      return;
    }
    setErrorMsg(null);
    setUploadNotice(null);
    setUploadingImage(true);

    const reader = new FileReader();
    reader.onloadend = async () => {
      try {
        const dataUrl = reader.result as string;
        const uploaded = await uploadShipmentImage(dataUrl, 'shipments');
        setShipmentImage(uploaded.url);
        setUploadNotice(
          uploaded.provider === 'cloudinary'
            ? 'Photo uploaded to Cloudinary successfully.'
            : 'Photo attached (configure Cloudinary in Render env vars for cloud hosting).'
        );
      } catch (err) {
        setErrorMsg(err instanceof Error ? err.message : 'Photo upload failed.');
      } finally {
        setUploadingImage(false);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!trackingNumber.trim()) {
      setErrorMsg('Tracking number is required.');
      return;
    }

    setSubmitting(true);
    setErrorMsg(null);

    try {
      const created = await createShipment({
        trackingNumber: trackingNumber.trim().toUpperCase(),
        senderName: senderName.trim() || 'General Shipper',
        senderPhone: senderPhone.trim(),
        senderAddress: senderAddress.trim(),
        recipientName: recipientName.trim() || 'Consignee',
        recipientPhone: recipientPhone.trim(),
        recipientAddress: recipientAddress.trim(),
        originCountry: originCountry.trim(),
        originCity: originCity.trim(),
        originFacility: originFacility.trim(),
        destinationCountry: destinationCountry.trim(),
        destinationCity: destinationCity.trim(),
        destinationFacility: destinationFacility.trim(),
        shipmentType,
        packageDescription: packageDescription.trim(),
        weight: weight.trim(),
        dimensions: dimensions.trim(),
        estimatedDelivery,
        currentLocation: currentLocation.trim(),
        currentStatus,
        shipmentImage,
        notes: notes.trim()
      });

      onShipmentCreated(created.id);
    } catch (err: any) {
      setErrorMsg(err?.message || 'Failed to create shipment. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 bg-[#0a0a0a] p-4 sm:p-6 rounded-2xl border border-white/10 shadow-sm">
        <button
          onClick={onCancel}
          className="inline-flex items-center gap-2 text-xs font-bold text-neutral-400 hover:text-white transition-colors cursor-pointer self-start min-h-[36px]"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Shipments</span>
        </button>

        <h2 className="text-lg sm:text-xl font-black text-white">Create New Shipment Manifest</h2>
      </div>

      {errorMsg && (
        <div className="bg-rose-500/10 border border-rose-500/20 text-rose-300 p-4 rounded-xl text-xs flex items-center gap-3">
          <AlertCircle className="w-5 h-5 text-rose-400 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-8">
        {/* Section 1: Tracking & Status */}
        <div className="bg-[#0a0a0a] p-6 rounded-2xl border border-white/10 shadow-sm space-y-4">
          <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-blue-400" />
            <span>1. Tracking Number & Initial Status</span>
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-neutral-300 mb-1">
                Tracking Number *
              </label>
              <div className="flex flex-col sm:flex-row gap-2">
                <input
                  type="text"
                  value={trackingNumber}
                  onChange={(e) => setTrackingNumber(e.target.value.toUpperCase())}
                  placeholder="e.g. FDX748291036452"
                  className="flex-1 min-w-0 bg-[#050505] border border-white/10 text-white placeholder-neutral-500 rounded-xl px-3.5 py-2.5 text-sm font-mono font-bold tracking-wider focus:outline-none focus:border-[#FF6600] uppercase"
                  required
                />
                <button
                  type="button"
                  onClick={generateAutoTrackingNumber}
                  disabled={generatingTracking}
                  className="px-4 py-2.5 min-h-[42px] bg-[#4D148C] hover:bg-[#5f1ca8] disabled:opacity-60 text-white font-bold text-xs rounded-xl shrink-0 transition-colors cursor-pointer inline-flex items-center justify-center gap-1.5"
                >
                  {generatingTracking && <RefreshCw className="w-3.5 h-3.5 animate-spin" />}
                  <span>{generatingTracking ? 'Generating...' : 'Auto Generate'}</span>
                </button>
              </div>
              <p className="text-[11px] text-neutral-400 mt-1.5">
                Format: <span className="font-mono text-neutral-300">FDX</span> prefix + 12 unique random digits (never repeated).
              </p>
            </div>

            <div>
              <label className="block text-xs font-bold text-neutral-300 mb-1">
                Initial Status *
              </label>
              <select
                value={currentStatus}
                onChange={(e) => setCurrentStatus(e.target.value as ShipmentStatus)}
                className="w-full bg-[#050505] border border-white/10 text-white rounded-xl px-3.5 py-2.5 text-sm font-semibold focus:outline-none focus:border-blue-500 cursor-pointer"
              >
                <option value="Shipment Created">Shipment Created</option>
                <option value="Processing">Processing</option>
                <option value="Picked Up">Picked Up</option>
                <option value="In Transit">In Transit</option>
                <option value="Arrived at Facility">Arrived at Facility</option>
                <option value="Departed Facility">Departed Facility</option>
                <option value="Customs Clearance">Customs Clearance</option>
                <option value="Out for Delivery">Out for Delivery</option>
                <option value="Delivered">Delivered</option>
                <option value="On Hold">On Hold</option>
                <option value="Delayed">Delayed</option>
              </select>
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-bold text-neutral-300 mb-1">
                Current Location *
              </label>
              <input
                type="text"
                value={currentLocation}
                onChange={(e) => setCurrentLocation(e.target.value)}
                placeholder="e.g. JFK Airport Freight Center, New York"
                className="w-full bg-[#050505] border border-white/10 text-white placeholder-neutral-500 rounded-xl px-3.5 py-2.5 text-sm font-medium focus:outline-none focus:border-blue-500"
                required
              />
            </div>
          </div>
        </div>

        {/* Section 2: Parties (Sender & Recipient) */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Sender */}
          <div className="bg-[#0a0a0a] p-6 rounded-2xl border border-white/10 shadow-sm space-y-3">
            <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
              <Building2 className="w-4 h-4 text-blue-400" />
              <span>Sender (Shipper) Information</span>
            </h3>

            <div>
              <label className="block text-xs font-medium text-neutral-400 mb-1">Sender Name *</label>
              <input
                type="text"
                value={senderName}
                onChange={(e) => setSenderName(e.target.value)}
                placeholder="Apex Global Electronics"
                className="w-full bg-[#050505] border border-white/10 text-white placeholder-neutral-500 rounded-xl px-3.5 py-2 text-sm focus:outline-none focus:border-blue-500"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-neutral-400 mb-1">Sender Phone</label>
              <input
                type="text"
                value={senderPhone}
                onChange={(e) => setSenderPhone(e.target.value)}
                placeholder="+1 (555) 019-2831"
                className="w-full bg-[#050505] border border-white/10 text-white placeholder-neutral-500 rounded-xl px-3.5 py-2 text-sm focus:outline-none focus:border-blue-500"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-neutral-400 mb-1">Address</label>
              <input
                type="text"
                value={senderAddress}
                onChange={(e) => setSenderAddress(e.target.value)}
                placeholder="100 Tech Industrial Blvd, CA"
                className="w-full bg-[#050505] border border-white/10 text-white placeholder-neutral-500 rounded-xl px-3.5 py-2 text-sm focus:outline-none focus:border-blue-500"
              />
            </div>
          </div>

          {/* Recipient */}
          <div className="bg-[#0a0a0a] p-6 rounded-2xl border border-white/10 shadow-sm space-y-3">
            <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
              <User className="w-4 h-4 text-indigo-400" />
              <span>Recipient (Consignee) Information</span>
            </h3>

            <div>
              <label className="block text-xs font-medium text-neutral-400 mb-1">Recipient Name *</label>
              <input
                type="text"
                value={recipientName}
                onChange={(e) => setRecipientName(e.target.value)}
                placeholder="Johnathan Davis Services"
                className="w-full bg-[#050505] border border-white/10 text-white placeholder-neutral-500 rounded-xl px-3.5 py-2 text-sm focus:outline-none focus:border-blue-500"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-neutral-400 mb-1">Recipient Phone</label>
              <input
                type="text"
                value={recipientPhone}
                onChange={(e) => setRecipientPhone(e.target.value)}
                placeholder="+44 20 7946 0912"
                className="w-full bg-[#050505] border border-white/10 text-white placeholder-neutral-500 rounded-xl px-3.5 py-2 text-sm focus:outline-none focus:border-blue-500"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-neutral-400 mb-1">Address</label>
              <input
                type="text"
                value={recipientAddress}
                onChange={(e) => setRecipientAddress(e.target.value)}
                placeholder="45 Kingsway Avenue, London"
                className="w-full bg-[#050505] border border-white/10 text-white placeholder-neutral-500 rounded-xl px-3.5 py-2 text-sm focus:outline-none focus:border-blue-500"
              />
            </div>
          </div>
        </div>

        {/* Section 3: Origin & Destination */}
        <div className="bg-[#0a0a0a] p-6 rounded-2xl border border-white/10 shadow-sm space-y-4">
          <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
            <MapPin className="w-4 h-4 text-teal-400" />
            <span>3. Origin & Destination Route</span>
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div className="space-y-3 bg-neutral-900/50 p-4 rounded-xl border border-white/5">
              <h4 className="text-xs font-bold text-neutral-300 uppercase">Origin Facility</h4>
              <input
                type="text"
                value={originCountry}
                onChange={(e) => setOriginCountry(e.target.value)}
                placeholder="Origin Country"
                className="w-full bg-[#050505] border border-white/10 text-white rounded-lg px-3 py-1.5 text-xs font-medium"
              />
              <input
                type="text"
                value={originCity}
                onChange={(e) => setOriginCity(e.target.value)}
                placeholder="Origin City"
                className="w-full bg-[#050505] border border-white/10 text-white rounded-lg px-3 py-1.5 text-xs font-medium"
              />
              <input
                type="text"
                value={originFacility}
                onChange={(e) => setOriginFacility(e.target.value)}
                placeholder="Origin Facility/Airport"
                className="w-full bg-[#050505] border border-white/10 text-white rounded-lg px-3 py-1.5 text-xs font-medium"
              />
            </div>

            <div className="space-y-3 bg-neutral-900/50 p-4 rounded-xl border border-white/5">
              <h4 className="text-xs font-bold text-neutral-300 uppercase">Destination Facility</h4>
              <input
                type="text"
                value={destinationCountry}
                onChange={(e) => setDestinationCountry(e.target.value)}
                placeholder="Destination Country"
                className="w-full bg-[#050505] border border-white/10 text-white rounded-lg px-3 py-1.5 text-xs font-medium"
              />
              <input
                type="text"
                value={destinationCity}
                onChange={(e) => setDestinationCity(e.target.value)}
                placeholder="Destination City"
                className="w-full bg-[#050505] border border-white/10 text-white rounded-lg px-3 py-1.5 text-xs font-medium"
              />
              <input
                type="text"
                value={destinationFacility}
                onChange={(e) => setDestinationFacility(e.target.value)}
                placeholder="Destination Facility/Airport"
                className="w-full bg-[#050505] border border-white/10 text-white rounded-lg px-3 py-1.5 text-xs font-medium"
              />
            </div>
          </div>
        </div>

        {/* Section 4: Cargo Specifications & Delivery Date */}
        <div className="bg-[#0a0a0a] p-6 rounded-2xl border border-white/10 shadow-sm space-y-4">
          <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
            <Layers className="w-4 h-4 text-emerald-400" />
            <span>4. Cargo Description & Schedule</span>
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-medium text-neutral-400 mb-1">Shipment Service Type</label>
              <select
                value={shipmentType}
                onChange={(e) => setShipmentType(e.target.value)}
                className="w-full bg-[#050505] border border-white/10 text-white rounded-xl px-3.5 py-2 text-xs font-semibold focus:outline-none focus:border-[#FF6600] cursor-pointer"
              >
                <option value="FedEx International Priority">FedEx International Priority</option>
                <option value="FedEx Priority Overnight">FedEx Priority Overnight</option>
                <option value="FedEx International Economy">FedEx International Economy</option>
                <option value="FedEx Ground">FedEx Ground</option>
                <option value="FedEx Freight">FedEx Freight</option>
                <option value="Express Air Freight">Express Air Freight</option>
                <option value="Standard Ocean Freight">Standard Ocean Freight</option>
                <option value="Overland Road Cargo">Overland Road Cargo</option>
                <option value="Temperature Controlled">Temperature Controlled</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-neutral-400 mb-1">Estimated Delivery Date</label>
              <input
                type="date"
                value={estimatedDelivery}
                onChange={(e) => setEstimatedDelivery(e.target.value)}
                className="w-full bg-[#050505] border border-white/10 text-white rounded-xl px-3.5 py-2 text-xs font-semibold focus:outline-none focus:border-blue-500"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-neutral-400 mb-1">Weight / Dimensions</label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <input
                  type="text"
                  value={weight}
                  onChange={(e) => setWeight(e.target.value)}
                  placeholder="Weight (14 kg)"
                  className="w-full bg-[#050505] border border-white/10 text-white rounded-lg px-2.5 py-2 text-xs"
                />
                <input
                  type="text"
                  value={dimensions}
                  onChange={(e) => setDimensions(e.target.value)}
                  placeholder="Dimensions"
                  className="w-full bg-[#050505] border border-white/10 text-white rounded-lg px-2.5 py-2 text-xs"
                />
              </div>
            </div>

            <div className="sm:col-span-3">
              <label className="block text-xs font-medium text-neutral-400 mb-1">Package Content Description</label>
              <input
                type="text"
                value={packageDescription}
                onChange={(e) => setPackageDescription(e.target.value)}
                placeholder="2 Crates — Precision Optical Lenses"
                className="w-full bg-[#050505] border border-white/10 text-white rounded-xl px-3.5 py-2 text-xs font-medium"
              />
            </div>
          </div>
        </div>

        {/* Section 5: Image & Administrator Notes */}
        <div className="bg-[#0a0a0a] p-6 rounded-2xl border border-white/10 shadow-sm space-y-4">
          <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
            <ImageIcon className="w-4 h-4 text-purple-400" />
            <span>5. Shipment Photo & Administrator Notice</span>
          </h3>

          <div>
            <label className="block text-xs font-medium text-neutral-400 mb-2">Select Preset Image or Upload Photo</label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-3">
              {SAMPLE_PRESET_IMAGES.map((preset, idx) => (
                <div
                  key={idx}
                  onClick={() => setShipmentImage(preset.url)}
                  className={`border rounded-xl p-2 cursor-pointer transition-all text-center ${
                    shipmentImage === preset.url
                      ? 'border-blue-500 ring-2 ring-blue-500/20 bg-blue-600/10'
                      : 'border-white/10 hover:border-white/20'
                  }`}
                >
                  <img src={preset.url} alt={preset.label} className="w-full h-16 object-cover rounded-lg mb-1" />
                  <span className="text-[10px] font-bold text-white block truncate">{preset.label}</span>
                </div>
              ))}
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center gap-3">
              <label className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#4D148C] hover:bg-[#5f1ca8] text-white text-xs font-bold cursor-pointer transition-colors shrink-0">
                {uploadingImage ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" />
                    <span>Uploading Photo...</span>
                  </>
                ) : (
                  <>
                    <CloudUpload className="w-4 h-4 text-[#FF6600]" />
                    <span>Upload Photo (JPG/PNG/WebP)</span>
                  </>
                )}
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/gif"
                  onChange={handleImageFileChange}
                  disabled={uploadingImage}
                  className="hidden"
                />
              </label>
              {uploadNotice && (
                <span className="text-xs text-emerald-300 font-medium">{uploadNotice}</span>
              )}
            </div>
            {shipmentImage && (
              <div className="mt-3 flex items-center gap-3 bg-[#050505] border border-white/10 rounded-xl p-2.5">
                <img src={shipmentImage} alt="Selected preview" className="w-16 h-12 object-cover rounded-lg border border-white/10" />
                <div className="text-[11px] text-neutral-400 truncate">
                  Active shipment image selected
                </div>
              </div>
            )}
          </div>

          <div>
            <label className="block text-xs font-medium text-neutral-400 mb-1">Administrator Notice / Notes</label>
            <textarea
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Important instructions, handling requirements, or delivery notes..."
              className="w-full bg-[#050505] border border-white/10 text-white placeholder-neutral-500 rounded-xl p-3 text-xs font-medium focus:outline-none focus:border-[#FF6600]"
            />
          </div>
        </div>

        {/* Form Actions */}
        <div className="flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-end gap-3 pt-4">
          <button
            type="button"
            onClick={onCancel}
            disabled={submitting}
            className="px-6 py-3 min-h-[44px] rounded-xl bg-neutral-900 hover:bg-neutral-800 text-neutral-300 border border-white/10 font-bold text-xs transition-colors cursor-pointer"
          >
            Cancel
          </button>

          <button
            type="submit"
            disabled={submitting || uploadingImage}
            className="px-8 py-3 min-h-[44px] rounded-xl bg-[#FF6600] hover:bg-[#e55c00] text-white font-bold text-sm shadow-lg shadow-[#FF6600]/25 flex items-center justify-center gap-2 transition-all cursor-pointer disabled:opacity-50"
          >
            {submitting ? (
              <>
                <RefreshCw className="w-4 h-4 animate-spin" />
                <span>Creating Manifest...</span>
              </>
            ) : (
              <>
                <CheckCircle2 className="w-4 h-4" />
                <span>Save & Publish Shipment</span>
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
};
