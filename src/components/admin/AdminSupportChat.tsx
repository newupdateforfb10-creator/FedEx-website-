import React, { useState, useEffect, useRef } from 'react';
import {
  MessageSquare,
  Search,
  Send,
  Headphones,
  ArrowLeft,
  CheckCircle2,
  RotateCcw,
} from 'lucide-react';
import { ChatMessage, SupportChatSession } from '../../types';
import {
  subscribeToAllChats,
  subscribeToAdminChatMessages,
  sendAdminReply,
  markAdminChatRead,
  updateAdminChatStatus,
} from '../../services/chatService';

interface AdminSupportChatProps {
  initialChatId?: string | null;
}

export const AdminSupportChat: React.FC<AdminSupportChatProps> = ({ initialChatId }) => {
  const [chats, setChats] = useState<SupportChatSession[]>([]);
  const [selectedChatId, setSelectedChatId] = useState<string | null>(initialChatId || null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputText, setInputText] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [sending, setSending] = useState(false);
  const [sendError, setSendError] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const unsub = subscribeToAllChats((chatList) => {
      setChats(chatList);
      setSelectedChatId((prev) => {
        if (prev) return prev;
        return chatList.length > 0 ? chatList[0].chatId : null;
      });
    });
    return () => unsub();
  }, []);

  useEffect(() => {
    if (initialChatId) {
      setSelectedChatId(initialChatId);
    }
  }, [initialChatId]);

  useEffect(() => {
    if (!selectedChatId) return;
    markAdminChatRead(selectedChatId).catch(() => {});

    const unsub = subscribeToAdminChatMessages(selectedChatId, (updatedMsgs) => {
      setMessages(updatedMsgs);
    });
    return () => unsub();
  }, [selectedChatId]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const activeSession = chats.find((c) => c.chatId === selectedChatId);

  const handleSendMessage = async (textToSend?: string) => {
    const text = (textToSend ?? inputText).trim();
    if (!text || !selectedChatId) return;

    setInputText('');
    setSendError(null);
    setSending(true);
    try {
      const msg = await sendAdminReply(selectedChatId, text);
      setMessages((prev) => (prev.some((m) => m.id === msg.id) ? prev : [...prev, msg]));
    } catch (err) {
      setSendError(err instanceof Error ? err.message : 'Failed to send reply. Please try again.');
      if (textToSend === undefined) {
        setInputText(text);
      }
    } finally {
      setSending(false);
    }
  };

  const handleToggleResolved = async () => {
    if (!activeSession) return;
    const nextStatus = activeSession.status === 'resolved' ? 'open' : 'resolved';
    try {
      const updated = await updateAdminChatStatus(activeSession.chatId, nextStatus);
      setChats((prev) => prev.map((c) => (c.chatId === updated.chatId ? updated : c)));
    } catch {
      // ignore
    }
  };

  const filteredChats = chats.filter(
    (c) =>
      c.userName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.userEmail.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.lastMessage.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="h-[calc(100dvh-10.5rem)] sm:h-[75vh] min-h-[420px] bg-[#0A0A0C] border border-white/10 rounded-2xl overflow-hidden flex flex-col md:flex-row shadow-2xl font-sans">
      {/* Left Conversations Sidebar */}
      <div
        className={`w-full md:w-80 border-r border-white/10 flex flex-col bg-[#0D0D10] ${
          selectedChatId ? 'hidden md:flex' : 'flex'
        }`}
      >
        <div className="p-4 border-b border-white/10 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <Headphones className="w-4 h-4 text-[#FF6600]" />
              <span>Customer Live Support</span>
            </h3>
            <span className="text-[10px] px-2 py-0.5 rounded-md bg-emerald-500/20 text-emerald-400 font-bold border border-emerald-500/30">
              {chats.length} Chats
            </span>
          </div>

          <div className="relative">
            <Search className="w-3.5 h-3.5 absolute left-3 top-2.5 text-neutral-500" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search conversations..."
              className="w-full bg-[#18181b] text-white placeholder-neutral-500 rounded-xl pl-8 pr-3 py-1.5 text-xs border border-white/10 focus:border-[#FF6600] focus:outline-none"
            />
          </div>
        </div>

        <div className="flex-1 overflow-y-auto divide-y divide-white/5">
          {filteredChats.length === 0 ? (
            <div className="p-6 text-center text-xs text-neutral-500">
              No active support chats yet.
            </div>
          ) : (
            filteredChats.map((c) => {
              const isSelected = c.chatId === selectedChatId;
              return (
                <button
                  key={c.chatId}
                  onClick={() => setSelectedChatId(c.chatId)}
                  className={`w-full p-3.5 text-left transition-colors flex items-start gap-3 cursor-pointer ${
                    isSelected
                      ? 'bg-[#4D148C]/30 border-l-4 border-l-[#FF6600]'
                      : 'hover:bg-white/[0.03]'
                  }`}
                >
                  <div className="relative shrink-0 w-9 h-9 rounded-full bg-[#4D148C] border border-purple-400/40 flex items-center justify-center font-bold text-white text-xs">
                    {c.userName.charAt(0).toUpperCase()}
                    {c.unreadAdmin && (
                      <span className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-[#FF6600] ring-2 ring-[#0D0D10]" />
                    )}
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between mb-0.5">
                      <span className="text-xs font-semibold text-white truncate">
                        {c.userName}
                      </span>
                      <span className="text-[10px] text-neutral-500 font-mono shrink-0">
                        {c.lastMessageTime
                          ? new Date(c.lastMessageTime).toLocaleTimeString([], {
                              hour: '2-digit',
                              minute: '2-digit',
                            })
                          : ''}
                      </span>
                    </div>

                    <p className="text-[11px] text-neutral-400 truncate leading-snug">
                      {c.lastMessage}
                    </p>
                  </div>
                </button>
              );
            })
          )}
        </div>
      </div>

      {/* Right Active Message Thread */}
      <div
        className={`flex-1 flex flex-col bg-[#050505] ${
          !selectedChatId ? 'hidden md:flex' : 'flex'
        }`}
      >
        {activeSession ? (
          <>
            <div className="p-3 sm:p-4 bg-[#0d0d10] border-b border-white/10 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 sm:gap-3 min-w-0">
                <button
                  onClick={() => setSelectedChatId(null)}
                  className="md:hidden w-9 h-9 flex items-center justify-center shrink-0 rounded-lg bg-white/5 hover:bg-white/10 text-neutral-300 cursor-pointer"
                  title="Back to Chat List"
                  aria-label="Back to Chat List"
                >
                  <ArrowLeft className="w-4 h-4 text-[#FF6600]" />
                </button>

                <div className="w-9 h-9 rounded-full bg-[#4D148C] border border-[#FF6600]/40 flex items-center justify-center font-bold text-white text-xs shrink-0">
                  {activeSession.userName.charAt(0).toUpperCase()}
                </div>
                <div className="min-w-0">
                  <h4 className="text-xs font-bold text-white flex items-center gap-2 truncate">
                    <span className="truncate">{activeSession.userName}</span>
                    <span
                      className={`text-[10px] px-2 py-0.5 rounded font-semibold border shrink-0 ${
                        activeSession.status === 'resolved'
                          ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30'
                          : 'bg-purple-500/20 text-purple-300 border-purple-500/30'
                      }`}
                    >
                      {activeSession.status === 'resolved' ? 'Resolved' : 'Open'}
                    </span>
                  </h4>
                  <p className="text-[10px] text-neutral-400 truncate">{activeSession.userEmail}</p>
                </div>
              </div>

              <button
                onClick={handleToggleResolved}
                className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 min-h-[38px] rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-[11px] font-semibold text-neutral-200 cursor-pointer shrink-0"
              >
                {activeSession.status === 'resolved' ? (
                  <>
                    <RotateCcw className="w-3.5 h-3.5 text-[#FF6600]" />
                    <span>Reopen</span>
                  </>
                ) : (
                  <>
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                    <span><span className="hidden sm:inline">Mark </span>Resolved</span>
                  </>
                )}
              </button>
            </div>

            <div className="flex-1 p-4 overflow-y-auto space-y-3 bg-[#050505]">
              {messages.map((msg) => {
                const isAdmin = msg.sender === 'admin';
                return (
                  <div
                    key={msg.id}
                    className={`flex flex-col ${isAdmin ? 'items-end' : 'items-start'}`}
                  >
                    <div className="flex items-center gap-1.5 mb-1 text-[10px] text-neutral-500">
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
                      className={`max-w-[86%] sm:max-w-[80%] p-3 sm:p-3.5 rounded-2xl text-xs leading-relaxed break-words ${
                        isAdmin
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

            {/* Quick Reply Chips */}
            <div className="px-3 sm:px-4 py-2 bg-[#0d0d10] border-t border-white/5 flex gap-2 overflow-x-auto scrollbar-none text-xs">
              <span className="text-[10px] text-neutral-500 self-center font-bold shrink-0">Quick Reply:</span>
              <button
                onClick={() => handleSendMessage('Your package is on schedule for standard delivery.')}
                className="shrink-0 px-2.5 py-1 bg-white/5 hover:bg-white/10 border border-white/10 rounded-lg text-[10px] text-neutral-300 transition-colors cursor-pointer"
              >
                On Schedule
              </button>
              <button
                onClick={() => handleSendMessage('Customs documentation has been verified by dispatch.')}
                className="shrink-0 px-2.5 py-1 bg-white/5 hover:bg-white/10 border border-white/10 rounded-lg text-[10px] text-neutral-300 transition-colors cursor-pointer"
              >
                Customs Verified
              </button>
              <button
                onClick={() => handleSendMessage('Our local courier team will contact you prior to arrival.')}
                className="shrink-0 px-2.5 py-1 bg-white/5 hover:bg-white/10 border border-white/10 rounded-lg text-[10px] text-neutral-300 transition-colors cursor-pointer"
              >
                Driver Dispatch
              </button>
            </div>

            {sendError && (
              <div className="px-4 py-2 bg-rose-500/10 border-t border-rose-500/30 text-rose-300 text-xs">
                {sendError}
              </div>
            )}

            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSendMessage();
              }}
              className="p-3 bg-[#0d0d10] border-t border-white/10 flex items-center gap-2"
            >
              <input
                type="text"
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                placeholder="Type response to customer..."
                className="flex-1 min-w-0 bg-[#18181b] text-white placeholder-neutral-500 rounded-xl px-3.5 sm:px-4 py-2.5 text-xs border border-white/10 focus:border-[#FF6600] focus:outline-none"
              />
              <button
                type="submit"
                disabled={sending || !inputText.trim()}
                className="px-3.5 sm:px-4 py-2.5 min-h-[42px] shrink-0 bg-[#FF6600] hover:bg-[#E05500] disabled:opacity-40 text-white text-xs font-bold rounded-xl transition-all shadow-md flex items-center gap-1.5 cursor-pointer"
              >
                <Send className="w-4 h-4" />
                <span>Reply</span>
              </button>
            </form>
          </>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center text-center p-8 text-neutral-500">
            <MessageSquare className="w-12 h-12 mb-3 text-neutral-600" />
            <h4 className="text-sm font-bold text-neutral-400">Select a Customer Chat</h4>
            <p className="text-xs text-neutral-500 mt-1 max-w-xs">
              Choose an active support session from the left to reply to customers.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};
