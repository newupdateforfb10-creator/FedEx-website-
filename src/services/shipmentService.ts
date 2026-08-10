import {
  collection,
  doc,
  getDocs,
  getDoc,
  setDoc,
  updateDoc,
  deleteDoc,
  query,
  where,
  orderBy,
  onSnapshot,
  Unsubscribe,
  addDoc
} from 'firebase/firestore';
import { db } from '../firebase';
import { Shipment, TrackingEvent, DashboardStats, ShipmentStatus } from '../types';
import { INITIAL_SAMPLE_SHIPMENTS } from '../data/seedData';

const SHIPMENTS_COLLECTION = 'shipments';
const HISTORY_SUBCOLLECTION = 'trackingHistory';

/**
 * Format ISO timestamp or current time into date ("08 Aug 2026") and time ("10:30 AM")
 */
export function formatDateTime(isoString?: string) {
  const dateObj = isoString ? new Date(isoString) : new Date();
  const date = dateObj.toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric'
  });
  const time = dateObj.toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: true
  });
  return { date, time, timestamp: dateObj.toISOString() };
}

/**
 * Subscribe to a single shipment by tracking number in real time.
 * Automatically fetches and updates trackingHistory subcollection in real time.
 */
export function subscribeToShipmentByTrackingNumber(
  trackingNumber: string,
  onUpdate: (shipment: Shipment | null) => void,
  onError?: (error: Error) => void
): Unsubscribe {
  const formattedTracking = trackingNumber.trim().toUpperCase();
  const q = query(
    collection(db, SHIPMENTS_COLLECTION),
    where('trackingNumber', '==', formattedTracking)
  );

  let historyUnsub: Unsubscribe | null = null;

  const mainUnsub = onSnapshot(
    q,
    (snapshot) => {
      if (snapshot.empty) {
        if (historyUnsub) {
          historyUnsub();
          historyUnsub = null;
        }
        onUpdate(null);
        return;
      }

      const docSnap = snapshot.docs[0];
      const shipmentData = { id: docSnap.id, ...docSnap.data() } as Shipment;

      // Subscribe to tracking history subcollection for real-time history changes
      if (historyUnsub) historyUnsub();

      const historyRef = collection(db, SHIPMENTS_COLLECTION, docSnap.id, HISTORY_SUBCOLLECTION);
      const historyQuery = query(historyRef, orderBy('timestamp', 'asc'));

      historyUnsub = onSnapshot(
        historyQuery,
        (histSnap) => {
          const events: TrackingEvent[] = histSnap.docs.map((hDoc) => ({
            id: hDoc.id,
            ...hDoc.data()
          })) as TrackingEvent[];

          onUpdate({
            ...shipmentData,
            history: events
          });
        },
        (err) => {
          console.error('Error fetching tracking history:', err);
          // Fallback to shipment without history if history query index fails
          onUpdate(shipmentData);
        }
      );
    },
    (err) => {
      console.error('Error subscribing to shipment:', err);
      if (onError) onError(err);
    }
  );

  return () => {
    mainUnsub();
    if (historyUnsub) historyUnsub();
  };
}

/**
 * Subscribe to all shipments for Admin Dashboard live updates.
 */
export function subscribeToAllShipments(
  onUpdate: (shipments: Shipment[]) => void,
  onError?: (error: Error) => void
): Unsubscribe {
  const shipmentsRef = collection(db, SHIPMENTS_COLLECTION);
  const q = query(shipmentsRef, orderBy('updatedAt', 'desc'));

  return onSnapshot(
    q,
    async (snapshot) => {
      const shipmentsList: Shipment[] = [];
      for (const docSnap of snapshot.docs) {
        shipmentsList.push({
          id: docSnap.id,
          ...docSnap.data()
        } as Shipment);
      }
      onUpdate(shipmentsList);
    },
    (err) => {
      console.error('Error subscribing to all shipments:', err);
      if (onError) onError(err);
    }
  );
}

/**
 * Get a single shipment with history by ID
 */
export async function getShipmentById(shipmentId: string): Promise<Shipment | null> {
  try {
    const docRef = doc(db, SHIPMENTS_COLLECTION, shipmentId);
    const docSnap = await getDoc(docRef);

    if (!docSnap.exists()) return null;

    const data = { id: docSnap.id, ...docSnap.data() } as Shipment;

    // Fetch history
    const historyRef = collection(db, SHIPMENTS_COLLECTION, shipmentId, HISTORY_SUBCOLLECTION);
    const historyQuery = query(historyRef, orderBy('timestamp', 'asc'));
    const histSnap = await getDocs(historyQuery);

    const history: TrackingEvent[] = histSnap.docs.map((hDoc) => ({
      id: hDoc.id,
      ...hDoc.data()
    })) as TrackingEvent[];

    return { ...data, history };
  } catch (error) {
    console.error('Error getting shipment by ID:', error);
    return null;
  }
}

/**
 * Check if tracking number is available
 */
export async function isTrackingNumberUnique(trackingNumber: string, excludeShipmentId?: string): Promise<boolean> {
  const formatted = trackingNumber.trim().toUpperCase();
  const q = query(collection(db, SHIPMENTS_COLLECTION), where('trackingNumber', '==', formatted));
  const snap = await getDocs(q);
  if (snap.empty) return true;
  if (excludeShipmentId && snap.docs.length === 1 && snap.docs[0].id === excludeShipmentId) {
    return true;
  }
  return false;
}

/**
 * Create a new shipment and record initial history event
 */
export async function createShipment(
  data: Omit<Shipment, 'id' | 'createdAt' | 'updatedAt' | 'history'>,
  initialEventNote?: string
): Promise<string> {
  const formattedTracking = data.trackingNumber.trim().toUpperCase();
  const unique = await isTrackingNumberUnique(formattedTracking);
  if (!unique) {
    throw new Error(`Tracking number '${formattedTracking}' already exists. Please use a unique tracking number.`);
  }

  const now = new Date().toISOString();
  const { date, time } = formatDateTime(now);

  const newDocRef = doc(collection(db, SHIPMENTS_COLLECTION));
  const shipmentId = newDocRef.id;

  const shipmentData: Omit<Shipment, 'id' | 'history'> = {
    ...data,
    trackingNumber: formattedTracking,
    createdAt: now,
    updatedAt: now
  };

  await setDoc(newDocRef, shipmentData);

  // Create initial history event
  const initialEvent: Omit<TrackingEvent, 'id'> = {
    status: data.currentStatus,
    location: data.currentLocation,
    description: `Shipment order created. Status: ${data.currentStatus}`,
    timestamp: now,
    date,
    time,
    image: data.shipmentImage,
    note: initialEventNote || 'Initial shipment record created'
  };

  await addDoc(collection(db, SHIPMENTS_COLLECTION, shipmentId, HISTORY_SUBCOLLECTION), initialEvent);

  return shipmentId;
}

/**
 * Live Shipment Update — Core Requirement
 * Updates current status/location/details AND appends to chronological tracking history.
 */
export async function updateShipmentAndAddEvent(
  shipmentId: string,
  shipmentUpdates: Partial<Shipment>,
  newEvent?: {
    status: ShipmentStatus;
    location: string;
    description: string;
    dateTime?: string;
    image?: string;
    note?: string;
  }
): Promise<void> {
  const docRef = doc(db, SHIPMENTS_COLLECTION, shipmentId);
  const nowISO = new Date().toISOString();

  const finalUpdates: Record<string, any> = {
    ...shipmentUpdates,
    updatedAt: nowISO
  };

  if (shipmentUpdates.trackingNumber) {
    finalUpdates.trackingNumber = shipmentUpdates.trackingNumber.trim().toUpperCase();
  }

  await updateDoc(docRef, finalUpdates);

  // If a new tracking event is provided, add it to subcollection
  if (newEvent) {
    const timestamp = newEvent.dateTime ? new Date(newEvent.dateTime).toISOString() : nowISO;
    const { date, time } = formatDateTime(timestamp);

    const eventData: Omit<TrackingEvent, 'id'> = {
      status: newEvent.status,
      location: newEvent.location,
      description: newEvent.description,
      timestamp,
      date,
      time,
      image: newEvent.image,
      note: newEvent.note
    };

    await addDoc(collection(db, SHIPMENTS_COLLECTION, shipmentId, HISTORY_SUBCOLLECTION), eventData);
  }
}

/**
 * Delete a shipment and its tracking events
 */
export async function deleteShipment(shipmentId: string): Promise<void> {
  // First delete history subcollection docs
  const historyRef = collection(db, SHIPMENTS_COLLECTION, shipmentId, HISTORY_SUBCOLLECTION);
  const histSnap = await getDocs(historyRef);
  for (const hDoc of histSnap.docs) {
    await deleteDoc(doc(db, SHIPMENTS_COLLECTION, shipmentId, HISTORY_SUBCOLLECTION, hDoc.id));
  }
  // Delete main document
  await deleteDoc(doc(db, SHIPMENTS_COLLECTION, shipmentId));
}

/**
 * Calculate Dashboard Statistics
 */
export function calculateDashboardStats(shipments: Shipment[]): DashboardStats {
  let inTransit = 0;
  let delivered = 0;
  let pending = 0;
  let delayed = 0;

  shipments.forEach((s) => {
    switch (s.currentStatus) {
      case 'Delivered':
        delivered++;
        break;
      case 'In Transit':
      case 'Picked Up':
      case 'Arrived at Facility':
      case 'Departed Facility':
      case 'Customs Clearance':
      case 'Out for Delivery':
        inTransit++;
        break;
      case 'Delayed':
      case 'Exception':
      case 'On Hold':
        delayed++;
        break;
      case 'Shipment Created':
      case 'Processing':
      default:
        pending++;
        break;
    }
  });

  return {
    totalShipments: shipments.length,
    inTransit,
    delivered,
    pending,
    delayed
  };
}

/**
 * Seeds initial demo data if database is completely empty.
 */
export async function seedDatabaseIfEmpty(): Promise<boolean> {
  try {
    const snap = await getDocs(collection(db, SHIPMENTS_COLLECTION));
    if (!snap.empty) {
      return false; // Already populated
    }

    console.log('Seeding database with sample shipments...');
    for (const sample of INITIAL_SAMPLE_SHIPMENTS) {
      const { history, ...shipmentMain } = sample;
      const newDocRef = doc(collection(db, SHIPMENTS_COLLECTION));
      const shipmentId = newDocRef.id;

      await setDoc(newDocRef, shipmentMain);

      if (history && history.length > 0) {
        for (const evt of history) {
          const { id: _, ...evtData } = evt;
          await addDoc(collection(db, SHIPMENTS_COLLECTION, shipmentId, HISTORY_SUBCOLLECTION), evtData);
        }
      }
    }
    return true;
  } catch (error) {
    console.error('Error seeding database:', error);
    return false;
  }
}
