import React, { useState, useEffect, useRef } from 'react';
import { Send, Headphones, ShieldCheck, ChevronDown } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { ChatMessage, SupportChatSession } from '../../types';
import {
  initCustomerChatSession,
  subscribeToCustomerChat,
  sendCustomerMessage,
  markCustomerChatRead,
} from '../../services/chatService';

export const LiveChatWidget: React.FC = () => {
  const { customerProfile } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const [session, setSession] = useState<SupportChatSession | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputText, setInputText] = useState('');
  const [sending, setSending] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const userName = customerProfile?.fullName || 'Guest Customer';
  const userEmail = customerProfile?.email || '';

  useEffect(() => {
    if (!isOpen) return;
    let active = true;
    let unsub: (() => void) | null = null;

    const start = async () => {
      try {
        const res = await initCustomerChatSession(userName, userEmail);
        if (!active) return;
        setSession(res.session);
        setMessages(res.messages || []);
        markCustomerChatRead(res.session.chatId).catch(() => {});

        unsub = subscribeToCustomerChat(res.session.chatId, (updatedMsgs, updatedSession) => {
          if (!active) return;
          setMessages(updatedMsgs);
          setSession(updatedSession);
          if (updatedSession.unreadCustomer) {
            markCustomerChatRead(res.session.chatId).catch(() => {});
          }
        });
      } catch {
        // leave chat ready to retry on reopen
      }
    };

    start();

    return () => {
      active = false;
      if (unsub) unsub();
    };
  }, [isOpen, customerProfile?.uid, userName, userEmail]);

  useEffect(() => {
    if (isOpen) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isOpen]);

  const handleSendMessage = async (textToSend?: string) => {
    const text = (textToSend ?? inputText).trim();
    if (!text) return;

    setInputText('');
    setSending(true);
    try {
      let activeChatId = session?.chatId;
      if (!activeChatId) {
        const created = await initCustomerChatSession(userName, userEmail);
        setSession(created.session);
        setMessages(created.messages || []);
        activeChatId = created.session.chatId;
      }
      const sent = await sendCustomerMessage(activeChatId, text);
      setMessages((prev) => (prev.some((m) => m.id === sent.id) ? prev : [...prev, sent]));
    } finally {
      setSending(false);
    }
  };

  return (
    <div
      className={
        isOpen
          ? 'fixed inset-x-3 bottom-[calc(0.75rem+env(safe-area-inset-bottom))] sm:inset-auto sm:bottom-5 sm:right-5 z-40 font-sans print:hidden'
          : 'fixed bottom-[calc(1rem+env(safe-area-inset-bottom))] right-4 sm:bottom-5 sm:right-5 z-40 font-sans print:hidden'
      }
    >
      {!isOpen && (
        <button
          onClick={() => setIsOpen(true)}
          className="group relative flex items-center gap-3 px-4 py-3 min-h-[48px] bg-[#4D148C] hover:bg-[#3A0F6B] text-white rounded-full shadow-xl border-2 border-white transition-all hover:scale-105 cursor-pointer"
          aria-label="Open Live Support Chat"
        >
          <div className="relative">
            <Headphones className="w-5 h-5 text-[#FF8C42]" />
            <span className="absolute -top-0.5 -right-0.5 w-2 h-2 rounded-full bg-emerald-400" />
          </div>
          <div className="text-left hidden sm:block">
            <div className="text-xs font-bold leading-none">Ask FedEx Support</div>
            <div className="text-[10px] text-purple-200 mt-0.5">Online • Chat Now</div>
          </div>
        </button>
      )}

      {isOpen && (
        <div className="w-full sm:w-[380px] h-[min(540px,calc(100dvh-5.5rem-env(safe-area-inset-top)-env(safe-area-inset-bottom)))] sm:h-[520px] sm:max-h-[82vh] bg-white border border-[#D1D5DB] rounded-md shadow-2xl flex flex-col overflow-hidden">
          <div className="bg-[#4D148C] px-4 py-3 flex items-center justify-between text-white shrink-0">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="relative w-9 h-9 rounded-full bg-white/15 flex items-center justify-center text-[#FF8C42] shrink-0">
                <ShieldCheck className="w-5 h-5" />
                <span className="absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full bg-emerald-400 border border-[#4D148C]" />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <span className="text-xs font-bold text-white truncate">
                    FedEx Logistics Support
                  </span>
                  <span className="text-[9px] font-semibold text-emerald-300 shrink-0">Online</span>
                </div>
                <p className="text-[10px] text-purple-200 truncate">
                  {customerProfile
                    ? `Signed in as ${customerProfile.fullName}`
                    : 'Priority Dispatch Support'}
                </p>
              </div>
            </div>

            <button
              onClick={() => setIsOpen(false)}
              className="w-9 h-9 flex items-center justify-center rounded text-white/80 hover:text-white hover:bg-white/10 transition-colors cursor-pointer shrink-0"
              title="Minimize chat"
              aria-label="Minimize chat"
            >
              <ChevronDown className="w-5 h-5" />
            </button>
          </div>

          <div className="flex-1 p-4 overflow-y-auto space-y-3 bg-[#F7F7F7]">
            {messages.map((msg) => {
              const isCustomer = msg.sender === 'customer';
              return (
                <div
                  key={msg.id}
                  className={`flex flex-col ${isCustomer ? 'items-end' : 'items-start'}`}
                >
                  <div className="flex items-center gap-1.5 mb-1 text-[10px] text-[#595959]">
                    <span>{msg.senderName}</span>
                    <span>•</span>
                    <span>
                      {msg.timestamp
                        ? new Date(msg.timestamp).toLocaleTimeString([], {
                            hour: '2-digit',
                            minute: '2-digit',
                          })
                        : ''}
                    </span>
                  </div>
                  <div
                    className={`max-w-[85%] p-3 rounded-lg text-xs leading-relaxed shadow-sm ${
                      isCustomer
                        ? 'bg-[#4D148C] text-white rounded-tr-none'
                        : 'bg-white text-[#1F2937] rounded-tl-none border border-[#E5E7EB]'
                    }`}
                  >
                    {msg.text}
                  </div>
                </div>
              );
            })}
            <div ref={messagesEndRef} />
          </div>

          <div className="px-3 py-2 bg-white border-t border-[#E5E7EB] flex gap-1.5 overflow-x-auto no-scrollbar">
            <button
              onClick={() => handleSendMessage('Where is my package right now?')}
              className="shrink-0 px-2.5 py-1 bg-[#F3EEF9] hover:bg-[#E5D9F2] border border-[#D8C7EE] rounded text-[10px] font-semibold text-[#4D148C] transition-colors cursor-pointer"
            >
              Package Location?
            </button>
            <button
              onClick={() => handleSendMessage('I would like to reschedule my delivery.')}
              className="shrink-0 px-2.5 py-1 bg-[#F3EEF9] hover:bg-[#E5D9F2] border border-[#D8C7EE] rounded text-[10px] font-semibold text-[#4D148C] transition-colors cursor-pointer"
            >
              Reschedule Delivery
            </button>
            <button
              onClick={() => handleSendMessage('Can you check my customs clearance status?')}
              className="shrink-0 px-2.5 py-1 bg-[#F3EEF9] hover:bg-[#E5D9F2] border border-[#D8C7EE] rounded text-[10px] font-semibold text-[#4D148C] transition-colors cursor-pointer"
            >
              Customs Status
            </button>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSendMessage();
            }}
            className="p-3 bg-white border-t border-[#E5E7EB] flex items-center gap-2"
          >
            <input
              type="text"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              placeholder="Type your message..."
              className="flex-1 h-10 bg-[#F9FAFB] text-[#1F2937] placeholder-[#6B7280] rounded-[2px] px-3 text-xs border border-[#9CA3AF] focus:border-[#4D148C] focus:outline-none"
            />
            <button
              type="submit"
              disabled={sending || !inputText.trim()}
              className="h-10 px-3 bg-[#FF6200] hover:bg-[#E05600] disabled:opacity-40 text-white rounded-[2px] transition-colors cursor-pointer"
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
