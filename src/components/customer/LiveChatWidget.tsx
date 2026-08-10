import React, { useState, useEffect, useRef } from 'react';
import {
  MessageSquare,
  X,
  Send,
  Headphones,
  User,
  ShieldCheck,
  Minimize2,
  Clock,
  Sparkles,
  ChevronDown
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { ChatMessage, SupportChatSession } from '../../types';
import {
  getOrCreateSupportChat,
  subscribeToChatMessages,
  sendChatMessage,
  markChatReadByCustomer
} from '../../services/chatService';

export const LiveChatWidget: React.FC = () => {
  const { currentUser, customerProfile } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const [session, setSession] = useState<SupportChatSession | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputText, setInputText] = useState('');
  const [sending, setSending] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const userId = currentUser?.uid || customerProfile?.uid || 'guest_user_session';
  const userName = customerProfile?.fullName || currentUser?.displayName || 'Guest Customer';
  const userEmail = customerProfile?.email || currentUser?.email || 'guest@logistics.com';

  // Initialize or fetch support chat session when opened or user changes
  useEffect(() => {
    let unsub: (() => void) | null = null;

    const initChat = async () => {
      try {
        const chatSession = await getOrCreateSupportChat(userId, userName, userEmail);
        setSession(chatSession);

        // Subscribe to real-time chat messages
        unsub = subscribeToChatMessages(
          chatSession.chatId,
          (updatedMsgs) => {
            setMessages(updatedMsgs);
            if (isOpen) {
              markChatReadByCustomer(chatSession.chatId);
            }
          },
          (err) => console.error('Error listening to chat messages:', err)
        );
      } catch (err) {
        console.error('Error initializing support chat:', err);
      }
    };

    initChat();

    return () => {
      if (unsub) unsub();
    };
  }, [userId, userName, userEmail, isOpen]);

  // Auto scroll to bottom of chat
  useEffect(() => {
    if (isOpen) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isOpen]);

  const handleSendMessage = async (textToSend?: string) => {
    const text = textToSend || inputText;
    if (!text.trim() || !session) return;

    setInputText('');
    setSending(true);

    try {
      await sendChatMessage(session.chatId, 'customer', userName, text);
    } catch (err) {
      console.error('Failed to send chat message:', err);
    } finally {
      setSending(false);
    }
  };

  const handleQuickQuestion = (q: string) => {
    handleSendMessage(q);
  };

  return (
    <div className="fixed bottom-5 right-5 z-40 font-sans">
      {/* Floating Chat Trigger Button */}
      {!isOpen && (
        <button
          onClick={() => {
            setIsOpen(true);
            if (session) markChatReadByCustomer(session.chatId);
          }}
          className="group relative flex items-center gap-3 px-4 py-3 bg-[#4D148C] hover:bg-[#3B0F6E] text-white rounded-full shadow-2xl border border-purple-400/30 transition-all hover:scale-105 cursor-pointer"
          aria-label="Open Live Support Chat"
        >
          <div className="relative">
            <Headphones className="w-5 h-5 text-[#FF6600]" />
            <span className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-emerald-400 animate-ping" />
            <span className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-emerald-400" />
          </div>
          <div className="text-left hidden sm:block">
            <div className="text-xs font-bold leading-none">Live Dispatch Support</div>
            <div className="text-[10px] text-purple-200 mt-0.5">Online • Real-Time Chat</div>
          </div>
          {session?.unreadCustomer && (
            <span className="ml-1 w-2.5 h-2.5 rounded-full bg-[#FF6600] animate-bounce" />
          )}
        </button>
      )}

      {/* Expanded Live Chat Box */}
      {isOpen && (
        <div className="w-[92vw] sm:w-[380px] h-[520px] max-h-[82vh] bg-[#0A0A0A] border border-white/10 rounded-2xl shadow-2xl flex flex-col overflow-hidden animate-slide-up">
          {/* Chat Header Bar */}
          <div className="bg-[#120822] border-b border-white/10 px-4 py-3 flex items-center justify-between text-white">
            <div className="flex items-center gap-2.5">
              <div className="relative w-9 h-9 rounded-full bg-[#4D148C] border border-[#FF6600]/40 flex items-center justify-center text-[#FF6600]">
                <ShieldCheck className="w-5 h-5" />
                <span className="absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full bg-emerald-400 border border-[#120822]" />
              </div>
              <div>
                <div className="flex items-center gap-1.5">
                  <span className="text-xs font-bold text-white">FedEx Logistics Support</span>
                  <span className="text-[9px] px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 font-semibold">
                    ONLINE
                  </span>
                </div>
                <p className="text-[10px] text-purple-300">
                  {customerProfile ? `Connected as ${customerProfile.fullName}` : 'Instant 24/7 Priority Support'}
                </p>
              </div>
            </div>

            <button
              onClick={() => setIsOpen(false)}
              className="p-1 rounded-lg text-neutral-400 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
              title="Minimize chat"
            >
              <ChevronDown className="w-5 h-5" />
            </button>
          </div>

          {/* Messages Stream Area */}
          <div className="flex-1 p-4 overflow-y-auto space-y-3 bg-[#050505]">
            <div className="text-center my-2">
              <span className="px-3 py-1 rounded-full bg-white/5 border border-white/10 text-[10px] text-neutral-400 font-medium">
                🔒 End-to-End Encrypted Customer Support Stream
              </span>
            </div>

            {messages.map((msg) => {
              const isCustomer = msg.sender === 'customer';
              return (
                <div
                  key={msg.id}
                  className={`flex flex-col ${isCustomer ? 'items-end' : 'items-start'}`}
                >
                  <div className="flex items-center gap-1.5 mb-1 text-[10px] text-neutral-500">
                    <span>{msg.senderName}</span>
                    <span>•</span>
                    <span>
                      {msg.timestamp
                        ? new Date(msg.timestamp).toLocaleTimeString([], {
                            hour: '2-digit',
                            minute: '2-digit'
                          })
                        : ''}
                    </span>
                  </div>
                  <div
                    className={`max-w-[85%] p-3 rounded-2xl text-xs leading-relaxed ${
                      isCustomer
                        ? 'bg-[#4D148C] text-white rounded-tr-none border border-purple-400/30 shadow-md'
                        : 'bg-[#18181b] text-neutral-200 rounded-tl-none border border-white/10 shadow-md'
                    }`}
                  >
                    {msg.text}
                  </div>
                </div>
              );
            })}
            <div ref={messagesEndRef} />
          </div>

          {/* Canned Quick Prompt Chips */}
          <div className="px-3 py-2 bg-[#0d0d0d] border-t border-white/5 flex gap-1.5 overflow-x-auto no-scrollbar">
            <button
              onClick={() => handleQuickQuestion('Where is my package right now?')}
              className="shrink-0 px-2.5 py-1 bg-white/5 hover:bg-white/10 border border-white/10 rounded-full text-[10px] text-neutral-300 transition-colors cursor-pointer"
            >
              📦 Package Location?
            </button>
            <button
              onClick={() => handleQuickQuestion('I want to request delivery reschedule.')}
              className="shrink-0 px-2.5 py-1 bg-white/5 hover:bg-white/10 border border-white/10 rounded-full text-[10px] text-neutral-300 transition-colors cursor-pointer"
            >
              📅 Reschedule Delivery
            </button>
            <button
              onClick={() => handleQuickQuestion('Customs clearance requirement status?')}
              className="shrink-0 px-2.5 py-1 bg-white/5 hover:bg-white/10 border border-white/10 rounded-full text-[10px] text-neutral-300 transition-colors cursor-pointer"
            >
              🛃 Customs Status
            </button>
          </div>

          {/* Message Input Controls */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSendMessage();
            }}
            className="p-3 bg-[#0d0d0d] border-t border-white/10 flex items-center gap-2"
          >
            <input
              type="text"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              placeholder="Type your message or tracking query..."
              className="flex-1 bg-[#18181b] text-white placeholder-neutral-500 rounded-xl px-3.5 py-2.5 text-xs border border-white/10 focus:border-[#FF6600] focus:ring-1 focus:ring-[#FF6600] focus:outline-none"
            />
            <button
              type="submit"
              disabled={sending || !inputText.trim()}
              className="p-2.5 bg-[#FF6600] hover:bg-[#E05500] disabled:opacity-40 text-white rounded-xl transition-all shadow-md cursor-pointer"
              aria-label="Send message"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      )}
    </div>
  );
};
