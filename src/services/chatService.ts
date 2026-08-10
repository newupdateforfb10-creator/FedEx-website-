import {
  doc,
  getDoc,
  setDoc,
  updateDoc,
  collection,
  addDoc,
  onSnapshot,
  query,
  orderBy,
  serverTimestamp
} from 'firebase/firestore';
import { db } from '../firebase';
import { ChatMessage, SupportChatSession } from '../types';

const CHATS_COLLECTION = 'support_chats';

// Ensure or create support chat session for customer
export const getOrCreateSupportChat = async (
  userId: string,
  userName: string,
  userEmail: string
): Promise<SupportChatSession> => {
  const chatId = `chat_${userId}`;
  const chatRef = doc(db, CHATS_COLLECTION, chatId);
  const snap = await getDoc(chatRef);

  if (snap.exists()) {
    return { chatId, ...snap.data() } as SupportChatSession;
  }

  const newChat: SupportChatSession = {
    chatId,
    userId,
    userName: userName || 'Customer',
    userEmail: userEmail || 'customer@logix.com',
    lastMessage: 'Welcome to FedEx Global Support! How can we assist you with your shipment today?',
    lastMessageTime: new Date().toISOString(),
    unreadAdmin: true,
    unreadCustomer: false,
    status: 'open'
  };

  await setDoc(chatRef, newChat);

  // Add initial greeting message
  const messagesRef = collection(db, CHATS_COLLECTION, chatId, 'messages');
  await addDoc(messagesRef, {
    sender: 'admin',
    senderName: 'FedEx Live Support Specialist',
    text: 'Hello! Welcome to FedEx Global Logistics Support. Our dispatch agents are online. Please send your tracking number or inquiry below.',
    timestamp: new Date().toISOString()
  });

  return newChat;
};

// Subscribe to real-time messages for a specific chat
export const subscribeToChatMessages = (
  chatId: string,
  onUpdate: (messages: ChatMessage[]) => void,
  onError?: (err: any) => void
) => {
  const messagesRef = collection(db, CHATS_COLLECTION, chatId, 'messages');
  const q = query(messagesRef, orderBy('timestamp', 'asc'));

  return onSnapshot(
    q,
    (snapshot) => {
      const msgs: ChatMessage[] = [];
      snapshot.forEach((docSnap) => {
        msgs.push({
          id: docSnap.id,
          ...docSnap.data()
        } as ChatMessage);
      });
      onUpdate(msgs);
    },
    (error) => {
      console.error(`Error subscribing to messages for ${chatId}:`, error);
      if (onError) onError(error);
    }
  );
};

// Send a chat message
export const sendChatMessage = async (
  chatId: string,
  sender: 'customer' | 'admin',
  senderName: string,
  text: string
) => {
  if (!text.trim()) return;

  const timestamp = new Date().toISOString();
  const messagesRef = collection(db, CHATS_COLLECTION, chatId, 'messages');

  // Add message document
  await addDoc(messagesRef, {
    sender,
    senderName,
    text: text.trim(),
    timestamp
  });

  // Update chat session header metadata
  const chatRef = doc(db, CHATS_COLLECTION, chatId);
  await updateDoc(chatRef, {
    lastMessage: text.trim(),
    lastMessageTime: timestamp,
    unreadAdmin: sender === 'customer' ? true : false,
    unreadCustomer: sender === 'admin' ? true : false
  });
};

// Subscribe to all chat sessions for Admin Support panel
export const subscribeToAllSupportChats = (
  onUpdate: (chats: SupportChatSession[]) => void,
  onError?: (err: any) => void
) => {
  const q = query(collection(db, CHATS_COLLECTION));

  return onSnapshot(
    q,
    (snapshot) => {
      const chats: SupportChatSession[] = [];
      snapshot.forEach((docSnap) => {
        chats.push({
          chatId: docSnap.id,
          ...docSnap.data()
        } as SupportChatSession);
      });

      // Sort by latest message time descending
      chats.sort(
        (a, b) =>
          new Date(b.lastMessageTime || 0).getTime() -
          new Date(a.lastMessageTime || 0).getTime()
      );

      onUpdate(chats);
    },
    (error) => {
      console.error('Error subscribing to support chats:', error);
      if (onError) onError(error);
    }
  );
};

// Mark chat read by Admin
export const markChatReadByAdmin = async (chatId: string) => {
  const chatRef = doc(db, CHATS_COLLECTION, chatId);
  await updateDoc(chatRef, { unreadAdmin: false });
};

// Mark chat read by Customer
export const markChatReadByCustomer = async (chatId: string) => {
  const chatRef = doc(db, CHATS_COLLECTION, chatId);
  await updateDoc(chatRef, { unreadCustomer: false });
};
