import {
  doc,
  getDoc,
  setDoc,
  updateDoc,
  collection,
  getDocs,
  onSnapshot,
  query,
  orderBy
} from 'firebase/firestore';
import { db } from '../firebase';
import { CustomerProfile } from '../types';

const USERS_COLLECTION = 'users';

// Register or update customer profile
export const saveCustomerProfile = async (
  uid: string,
  profileData: Partial<CustomerProfile>
): Promise<CustomerProfile> => {
  const userRef = doc(db, USERS_COLLECTION, uid);
  const existingDoc = await getDoc(userRef);

  const fullData: CustomerProfile = {
    uid,
    fullName: profileData.fullName || 'Registered Customer',
    email: profileData.email || '',
    phone: profileData.phone || '',
    company: profileData.company || '',
    address: profileData.address || '',
    role: 'customer',
    status: profileData.status || 'Active',
    createdAt: existingDoc.exists()
      ? existingDoc.data().createdAt || new Date().toISOString()
      : new Date().toISOString(),
    notes: profileData.notes || '',
    trackingNumbers: profileData.trackingNumbers || []
  };

  await setDoc(userRef, fullData, { merge: true });
  return fullData;
};

// Get single user profile
export const getUserProfile = async (uid: string): Promise<CustomerProfile | null> => {
  try {
    const userRef = doc(db, USERS_COLLECTION, uid);
    const snap = await getDoc(userRef);
    if (snap.exists()) {
      return snap.data() as CustomerProfile;
    }
    return null;
  } catch (error) {
    console.error('Error getting user profile:', error);
    return null;
  }
};

// Subscribe to all customer profiles (Real-time for Admin)
export const subscribeToCustomers = (
  onUpdate: (customers: CustomerProfile[]) => void,
  onError?: (err: any) => void
) => {
  const q = query(collection(db, USERS_COLLECTION));

  return onSnapshot(
    q,
    (snapshot) => {
      const customers: CustomerProfile[] = [];
      snapshot.forEach((docSnap) => {
        const data = docSnap.data() as CustomerProfile;
        if (data.role !== 'admin') {
          customers.push(data);
        }
      });
      // Sort by newest created first
      customers.sort(
        (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      );
      onUpdate(customers);
    },
    (error) => {
      console.error('Error subscribing to customers:', error);
      if (onError) onError(error);
    }
  );
};

// Update customer account status (Active, VIP, Suspended)
export const updateCustomerStatus = async (
  uid: string,
  status: 'Active' | 'VIP' | 'Suspended'
) => {
  const userRef = doc(db, USERS_COLLECTION, uid);
  await updateDoc(userRef, { status });
};

// Update customer internal admin notes
export const updateCustomerNotes = async (uid: string, notes: string) => {
  const userRef = doc(db, USERS_COLLECTION, uid);
  await updateDoc(userRef, { notes });
};

// Seed sample customer profiles if none exist
export const seedCustomersIfEmpty = async () => {
  try {
    const snap = await getDocs(collection(db, USERS_COLLECTION));
    if (snap.empty) {
      const sampleCustomers: CustomerProfile[] = [
        {
          uid: 'cust_sample_1',
          fullName: 'Alexander Wright',
          email: 'alex.wright@logixglobal.com',
          phone: '+1 (555) 234-8901',
          company: 'Logix Corp International',
          address: '450 Tech Plaza, Austin, TX 78701',
          role: 'customer',
          status: 'VIP',
          createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 12).toISOString(),
          notes: 'High-volume corporate customer. Priority customs processing.',
          trackingNumbers: ['FDX-8821-492']
        },
        {
          uid: 'cust_sample_2',
          fullName: 'Sophia Martinez',
          email: 'sophia.m@nexusfreight.org',
          phone: '+1 (555) 789-3412',
          company: 'Nexus Goods Ltd',
          address: '88 Commerce Way, Miami, FL 33101',
          role: 'customer',
          status: 'Active',
          createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 5).toISOString(),
          notes: 'Frequent air cargo shipper to Europe.',
          trackingNumbers: ['FDX-1049-882']
        },
        {
          uid: 'cust_sample_3',
          fullName: 'Marcus Vance',
          email: 'm.vance@vancetech.io',
          phone: '+1 (555) 412-9087',
          company: 'Vance Tech Solutions',
          address: '12 Harbor View Blvd, Seattle, WA 98101',
          role: 'customer',
          status: 'Active',
          createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 2).toISOString(),
          notes: 'Medical & electronics express handling required.',
          trackingNumbers: ['FDX-3920-112']
        }
      ];

      for (const cust of sampleCustomers) {
        await setDoc(doc(db, USERS_COLLECTION, cust.uid), cust);
      }
      return true;
    }
  } catch (err) {
    console.error('Error seeding customers:', err);
  }
  return false;
};
