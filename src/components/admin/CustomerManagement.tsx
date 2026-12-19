import React, { useState, useEffect } from 'react';
import {
  Users,
  Search,
  Plus,
  ShieldCheck,
  Building,
  Mail,
  Phone,
  MapPin,
  Calendar,
  MessageSquare,
  Edit2,
  CheckCircle,
  AlertTriangle,
  Award,
  ChevronRight,
  X,
  Package,
  Save,
  UserPlus
} from 'lucide-react';
import { CustomerProfile, Shipment } from '../../types';
import {
  subscribeToCustomers,
  updateCustomerStatus,
  updateCustomerNotes,
  createCustomerByAdmin
} from '../../services/userService';

interface CustomerManagementProps {
  shipments: Shipment[];
  onOpenCustomerChat?: (chatId: string) => void;
}

export const CustomerManagement: React.FC<CustomerManagementProps> = ({
  shipments,
  onOpenCustomerChat
}) => {
  const [customers, setCustomers] = useState<CustomerProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<'All' | 'Active' | 'VIP' | 'Suspended'>('All');

  // Selected Customer detail modal
  const [selectedCustomer, setSelectedCustomer] = useState<CustomerProfile | null>(null);
  const [editingNotes, setEditingNotes] = useState('');
  const [savingNotes, setSavingNotes] = useState(false);

  // New Customer modal
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [newFullName, setNewFullName] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [newPhone, setNewPhone] = useState('');
  const [newCompany, setNewCompany] = useState('');
  const [newAddress, setNewAddress] = useState('');
  const [newStatus, setNewStatus] = useState<'Active' | 'VIP'>('Active');
  const [creatingCustomer, setCreatingCustomer] = useState(false);

  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    const unsub = subscribeToCustomers(
      (list) => {
        setCustomers(list);
        setLoading(false);
      },
      (err) => {
        setErrorMsg(err.message || 'Unable to load customers.');
        setLoading(false);
      }
    );

    return () => unsub();
  }, []);

  // Filter customers
  const filteredCustomers = customers.filter((cust) => {
    const matchesSearch =
      cust.fullName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      cust.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (cust.company && cust.company.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (cust.phone && cust.phone.includes(searchTerm));

    const matchesStatus = statusFilter === 'All' || cust.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  const handleStatusChange = async (uid: string, nextStatus: 'Active' | 'VIP' | 'Suspended') => {
    setErrorMsg(null);
    try {
      const updated = await updateCustomerStatus(uid, nextStatus);
      setCustomers((prev) => prev.map((c) => (c.uid === uid ? updated : c)));
      if (selectedCustomer && selectedCustomer.uid === uid) {
        setSelectedCustomer(updated);
      }
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to update customer status.');
    }
  };

  const handleSaveNotes = async () => {
    if (!selectedCustomer) return;
    setSavingNotes(true);
    setErrorMsg(null);
    try {
      const updated = await updateCustomerNotes(selectedCustomer.uid, editingNotes);
      setCustomers((prev) => prev.map((c) => (c.uid === updated.uid ? updated : c)));
      setSelectedCustomer(updated);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to update customer notes.');
    } finally {
      setSavingNotes(false);
    }
  };

  const handleCreateCustomer = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newFullName.trim() || !newEmail.trim()) return;

    setCreatingCustomer(true);
    setErrorMsg(null);
    try {
      const created = await createCustomerByAdmin({
        fullName: newFullName.trim(),
        email: newEmail.trim(),
        phone: newPhone.trim(),
        company: newCompany.trim(),
        address: newAddress.trim(),
        status: newStatus
      });
      setCustomers((prev) => [created, ...prev]);

      // Reset form
      setNewFullName('');
      setNewEmail('');
      setNewPhone('');
      setNewCompany('');
      setNewAddress('');
      setIsAddModalOpen(false);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to create customer account.');
    } finally {
      setCreatingCustomer(false);
    }
  };

  // Stats calculation
  const totalCount = customers.length;
  const activeCount = customers.filter((c) => c.status === 'Active').length;
  const vipCount = customers.filter((c) => c.status === 'VIP').length;
  const suspendedCount = customers.filter((c) => c.status === 'Suspended').length;

  return (
    <div className="space-y-6 font-sans">
      {/* Top Banner & Title */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <Users className="w-6 h-6 text-[#FF6600]" />
            <span>Customer Directory & Account Management</span>
          </h2>
          <p className="text-xs text-neutral-400 mt-1">
            Manage registered corporate accounts, individual shippers, verification statuses, and direct communications.
          </p>
        </div>

        <button
          onClick={() => setIsAddModalOpen(true)}
          className="px-4 py-2.5 min-h-[44px] bg-[#FF6600] hover:bg-[#E05500] text-white text-xs font-bold rounded-xl transition-all shadow-lg flex items-center justify-center gap-2 cursor-pointer w-full sm:w-auto shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>Add New Customer</span>
        </button>
      </div>

      {errorMsg && (
        <div className="bg-rose-500/10 border border-rose-500/30 text-rose-300 px-4 py-3 rounded-xl text-xs font-semibold flex items-center justify-between gap-2">
          <span>{errorMsg}</span>
          <button onClick={() => setErrorMsg(null)} className="opacity-70 hover:opacity-100">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Metrics Summary Bar */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4">
        <div className="bg-[#0A0A0A] border border-white/10 rounded-2xl p-3.5 sm:p-4 flex items-center gap-3 min-w-0">
          <div className="w-9 h-9 sm:w-10 sm:h-10 shrink-0 rounded-xl bg-purple-500/10 border border-purple-500/20 flex items-center justify-center text-purple-400">
            <Users className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <div className="text-xl sm:text-2xl font-bold text-white tabular-nums">{totalCount}</div>
            <div className="text-[11px] text-neutral-400 font-medium truncate">Total Registered</div>
          </div>
        </div>

        <div className="bg-[#0A0A0A] border border-white/10 rounded-2xl p-3.5 sm:p-4 flex items-center gap-3 min-w-0">
          <div className="w-9 h-9 sm:w-10 sm:h-10 shrink-0 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400">
            <CheckCircle className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <div className="text-xl sm:text-2xl font-bold text-white tabular-nums">{activeCount}</div>
            <div className="text-[11px] text-neutral-400 font-medium truncate">Active Accounts</div>
          </div>
        </div>

        <div className="bg-[#0A0A0A] border border-white/10 rounded-2xl p-3.5 sm:p-4 flex items-center gap-3 min-w-0">
          <div className="w-9 h-9 sm:w-10 sm:h-10 shrink-0 rounded-xl bg-[#FF6600]/10 border border-[#FF6600]/20 flex items-center justify-center text-[#FF6600]">
            <Award className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <div className="text-xl sm:text-2xl font-bold text-white tabular-nums">{vipCount}</div>
            <div className="text-[11px] text-neutral-400 font-medium truncate">VIP Corporate</div>
          </div>
        </div>

        <div className="bg-[#0A0A0A] border border-white/10 rounded-2xl p-3.5 sm:p-4 flex items-center gap-3 min-w-0">
          <div className="w-9 h-9 sm:w-10 sm:h-10 shrink-0 rounded-xl bg-red-500/10 border border-red-500/20 flex items-center justify-center text-red-400">
            <AlertTriangle className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <div className="text-xl sm:text-2xl font-bold text-white tabular-nums">{suspendedCount}</div>
            <div className="text-[11px] text-neutral-400 font-medium truncate">Suspended</div>
          </div>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-[#0A0A0A] border border-white/10 rounded-2xl p-3.5 sm:p-4 flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3 sm:gap-4">
        <div className="relative w-full md:w-96">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-neutral-500" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search by name, email, phone, or company..."
            className="w-full bg-[#121212] text-white placeholder-neutral-500 rounded-xl pl-9 pr-4 py-2.5 text-xs border border-white/10 focus:border-[#FF6600] focus:ring-1 focus:ring-[#FF6600] focus:outline-none"
          />
        </div>

        <div className="flex items-center gap-2 w-full md:w-auto overflow-x-auto scrollbar-none pb-0.5 md:pb-0">
          {(['All', 'Active', 'VIP', 'Suspended'] as const).map((st) => (
            <button
              key={st}
              onClick={() => setStatusFilter(st)}
              className={`px-3.5 py-2 min-h-[38px] rounded-xl text-xs font-semibold transition-all cursor-pointer whitespace-nowrap shrink-0 ${
                statusFilter === st
                  ? 'bg-[#FF6600] text-white shadow-md'
                  : 'bg-white/5 text-neutral-400 hover:text-white hover:bg-white/10'
              }`}
            >
              {st}
            </button>
          ))}
        </div>
      </div>

      {/* Customer Directory — Mobile Card List & Desktop Table */}
      <div className="bg-[#0A0A0A] border border-white/10 rounded-2xl overflow-hidden shadow-xl">
        {/* Mobile Card View */}
        <div className="md:hidden divide-y divide-white/10">
          {loading ? (
            <div className="p-8 text-center text-neutral-500 text-xs">
              <div className="inline-block w-6 h-6 border-2 border-[#FF6600] border-t-transparent rounded-full animate-spin mb-2" />
              <div>Loading customer directory...</div>
            </div>
          ) : filteredCustomers.length === 0 ? (
            <div className="p-8 text-center text-neutral-500 text-xs">
              No matching customer accounts found.
            </div>
          ) : (
            filteredCustomers.map((cust) => (
              <div key={cust.uid} className="p-4 space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-10 h-10 shrink-0 rounded-full bg-[#4D148C]/30 border border-[#4D148C]/50 flex items-center justify-center font-bold text-[#FF6600]">
                      {cust.fullName.charAt(0).toUpperCase()}
                    </div>
                    <div className="min-w-0">
                      <div className="font-semibold text-white text-sm truncate">{cust.fullName}</div>
                      <div className="text-[11px] text-neutral-400 break-all">{cust.email}</div>
                    </div>
                  </div>
                  <span
                    className={`shrink-0 inline-flex items-center gap-1 px-2 py-0.5 rounded-lg text-[10px] font-bold border ${
                      cust.status === 'VIP'
                        ? 'bg-[#FF6600]/20 text-[#FF6600] border-[#FF6600]/40'
                        : cust.status === 'Active'
                        ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30'
                        : 'bg-red-500/20 text-red-400 border-red-500/30'
                    }`}
                  >
                    {cust.status === 'VIP' && <Award className="w-3 h-3" />}
                    {cust.status === 'Active' && <CheckCircle className="w-3 h-3" />}
                    {cust.status === 'Suspended' && <AlertTriangle className="w-3 h-3" />}
                    {cust.status}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-2 text-[11px] text-neutral-300 bg-[#121212] rounded-xl p-3 border border-white/5">
                  <div className="min-w-0">
                    <div className="text-[10px] uppercase tracking-wider text-neutral-500 mb-0.5">Company</div>
                    <div className="truncate font-medium">{cust.company || 'Individual'}</div>
                  </div>
                  <div className="min-w-0">
                    <div className="text-[10px] uppercase tracking-wider text-neutral-500 mb-0.5">Phone</div>
                    <div className="truncate font-mono">{cust.phone || '—'}</div>
                  </div>
                  <div className="col-span-2 min-w-0 pt-1 border-t border-white/5 flex items-center justify-between gap-2 text-neutral-400">
                    <span className="truncate">{cust.address || 'No primary address'}</span>
                    <span className="shrink-0 tabular-nums">{new Date(cust.createdAt).toLocaleDateString()}</span>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  {onOpenCustomerChat && (
                    <button
                      onClick={() => onOpenCustomerChat(`chat-${cust.uid}`)}
                      className="flex-1 min-h-[42px] px-3 py-2 rounded-xl bg-purple-500/10 hover:bg-purple-500/20 border border-purple-500/30 text-purple-300 text-xs font-semibold transition-colors cursor-pointer flex items-center justify-center gap-1.5"
                    >
                      <MessageSquare className="w-3.5 h-3.5" />
                      Chat
                    </button>
                  )}
                  <button
                    onClick={() => {
                      setSelectedCustomer(cust);
                      setEditingNotes(cust.notes || '');
                    }}
                    className="flex-1 min-h-[42px] px-3 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-neutral-200 text-xs font-semibold transition-colors cursor-pointer flex items-center justify-center gap-1.5"
                  >
                    <Edit2 className="w-3.5 h-3.5" />
                    Manage
                  </button>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Desktop Table View */}
        <div className="hidden md:block overflow-x-auto">
          <table className="w-full text-left text-xs text-neutral-300">
            <thead className="bg-[#121212] text-neutral-400 border-b border-white/10 uppercase font-mono text-[10px] tracking-wider">
              <tr>
                <th className="p-4">Customer Name & Email</th>
                <th className="p-4">Company / Address</th>
                <th className="p-4">Phone Number</th>
                <th className="p-4">Account Status</th>
                <th className="p-4">Joined Date</th>
                <th className="p-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {loading ? (
                <tr>
                  <td colSpan={6} className="p-8 text-center text-neutral-500">
                    <div className="inline-block w-6 h-6 border-2 border-[#FF6600] border-t-transparent rounded-full animate-spin mb-2" />
                    <div>Loading customer directory...</div>
                  </td>
                </tr>
              ) : filteredCustomers.length === 0 ? (
                <tr>
                  <td colSpan={6} className="p-8 text-center text-neutral-500">
                    No matching customer accounts found.
                  </td>
                </tr>
              ) : (
                filteredCustomers.map((cust) => (
                  <tr key={cust.uid} className="hover:bg-white/[0.02] transition-colors">
                    <td className="p-4">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-full bg-[#4D148C]/30 border border-[#4D148C]/50 flex items-center justify-center font-bold text-[#FF6600]">
                          {cust.fullName.charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <div className="font-semibold text-white">{cust.fullName}</div>
                          <div className="text-[11px] text-neutral-400">{cust.email}</div>
                        </div>
                      </div>
                    </td>

                    <td className="p-4">
                      <div className="font-medium text-neutral-200">{cust.company || '—'}</div>
                      <div className="text-[11px] text-neutral-500 truncate max-w-[200px]">
                        {cust.address || 'No primary address'}
                      </div>
                    </td>

                    <td className="p-4 font-mono text-neutral-300">
                      {cust.phone || '—'}
                    </td>

                    <td className="p-4">
                      <span
                        className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[10px] font-bold border ${
                          cust.status === 'VIP'
                            ? 'bg-[#FF6600]/20 text-[#FF6600] border-[#FF6600]/40'
                            : cust.status === 'Active'
                            ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30'
                            : 'bg-red-500/20 text-red-400 border-red-500/30'
                        }`}
                      >
                        {cust.status === 'VIP' && <Award className="w-3 h-3" />}
                        {cust.status === 'Active' && <CheckCircle className="w-3 h-3" />}
                        {cust.status === 'Suspended' && <AlertTriangle className="w-3 h-3" />}
                        {cust.status}
                      </span>
                    </td>

                    <td className="p-4 text-neutral-400 text-[11px]">
                      {new Date(cust.createdAt).toLocaleDateString()}
                    </td>

                    <td className="p-4 text-right space-x-2">
                      {onOpenCustomerChat && (
                        <button
                          onClick={() => onOpenCustomerChat(`chat-${cust.uid}`)}
                          className="px-2.5 py-1.5 rounded-lg bg-purple-500/10 hover:bg-purple-500/20 border border-purple-500/30 text-purple-300 text-[11px] font-medium transition-colors cursor-pointer"
                          title="Open Live Chat Support"
                        >
                          <MessageSquare className="w-3.5 h-3.5 inline mr-1" />
                          Chat
                        </button>
                      )}

                      <button
                        onClick={() => {
                          setSelectedCustomer(cust);
                          setEditingNotes(cust.notes || '');
                        }}
                        className="px-2.5 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-neutral-300 text-[11px] font-medium transition-colors cursor-pointer"
                      >
                        Manage
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Selected Customer Manage Modal */}
      {selectedCustomer && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/80 backdrop-blur-md animate-fade-in">
          <div className="relative w-full max-w-lg max-h-[92dvh] overflow-y-auto bg-[#0A0A0A] border border-white/10 rounded-2xl shadow-2xl text-neutral-200">
            <div className="sticky top-0 z-10 h-1.5 bg-gradient-to-r from-purple-600 to-[#FF6600]" />

            <div className="p-4 sm:p-6">
              <button
                onClick={() => setSelectedCustomer(null)}
                aria-label="Close customer details"
                className="absolute top-3.5 right-3.5 w-9 h-9 flex items-center justify-center rounded-full text-neutral-400 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>

              <div className="flex items-center gap-3 mb-5 pr-10">
                <div className="w-11 h-11 sm:w-12 sm:h-12 shrink-0 rounded-2xl bg-[#4D148C] border border-[#FF6600]/40 flex items-center justify-center text-white text-xl font-bold">
                  {selectedCustomer.fullName.charAt(0).toUpperCase()}
                </div>
                <div className="min-w-0">
                  <h3 className="text-base sm:text-lg font-bold text-white truncate">{selectedCustomer.fullName}</h3>
                  <p className="text-xs text-neutral-400 break-all">{selectedCustomer.email}</p>
                </div>
              </div>

              {/* Status Selector */}
              <div className="mb-5 p-4 bg-[#121212] border border-white/10 rounded-xl">
                <label className="block text-xs font-bold text-neutral-300 mb-2">
                  Account Status & Level:
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {(['Active', 'VIP', 'Suspended'] as const).map((st) => (
                    <button
                      key={st}
                      onClick={() => handleStatusChange(selectedCustomer.uid, st)}
                      className={`py-2 px-3 rounded-lg text-xs font-bold border transition-all cursor-pointer ${
                        selectedCustomer.status === st
                          ? st === 'VIP'
                            ? 'bg-[#FF6600] text-white border-[#FF6600]'
                            : st === 'Active'
                            ? 'bg-emerald-600 text-white border-emerald-500'
                            : 'bg-red-600 text-white border-red-500'
                          : 'bg-white/5 text-neutral-400 border-white/10 hover:text-white'
                      }`}
                    >
                      {st}
                    </button>
                  ))}
                </div>
              </div>

              {/* Contact Info */}
              <div className="space-y-2 mb-5 text-xs text-neutral-300">
                <div className="flex items-center gap-2">
                  <Phone className="w-4 h-4 text-neutral-500" />
                  <span>{selectedCustomer.phone || 'No phone number'}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Building className="w-4 h-4 text-neutral-500" />
                  <span>{selectedCustomer.company || 'Individual Account'}</span>
                </div>
                <div className="flex items-center gap-2">
                  <MapPin className="w-4 h-4 text-neutral-500" />
                  <span>{selectedCustomer.address || 'No primary address'}</span>
                </div>
              </div>

              {/* Internal Notes */}
              <div className="mb-5">
                <label className="block text-xs font-bold text-neutral-300 mb-1.5">
                  Internal Dispatch & Admin Notes:
                </label>
                <textarea
                  rows={3}
                  value={editingNotes}
                  onChange={(e) => setEditingNotes(e.target.value)}
                  placeholder="Add administrative notes regarding custom customs clearance or billing..."
                  className="w-full bg-[#121212] text-white placeholder-neutral-600 rounded-xl p-3 text-xs border border-white/10 focus:border-[#FF6600] focus:ring-1 focus:ring-[#FF6600] focus:outline-none"
                />
                <button
                  onClick={handleSaveNotes}
                  disabled={savingNotes}
                  className="mt-2 px-3 py-1.5 bg-white/10 hover:bg-white/20 text-white text-xs font-semibold rounded-lg transition-colors flex items-center gap-1.5 cursor-pointer"
                >
                  <Save className="w-3.5 h-3.5" />
                  <span>{savingNotes ? 'Saving...' : 'Save Admin Notes'}</span>
                </button>
              </div>

              <div className="flex flex-col-reverse sm:flex-row sm:justify-between sm:items-center gap-2 pt-3 border-t border-white/10">
                <button
                  onClick={() => setSelectedCustomer(null)}
                  className="w-full sm:w-auto min-h-[42px] px-4 py-2 bg-white/5 hover:bg-white/10 text-neutral-300 hover:text-white text-xs font-medium rounded-xl transition-colors cursor-pointer sm:order-2"
                >
                  Close
                </button>

                {onOpenCustomerChat && (
                  <button
                    onClick={() => {
                      const cid = `chat-${selectedCustomer.uid}`;
                      setSelectedCustomer(null);
                      onOpenCustomerChat(cid);
                    }}
                    className="w-full sm:w-auto min-h-[42px] px-4 py-2 bg-[#4D148C] hover:bg-[#3B0F6E] text-white text-xs font-bold rounded-xl transition-all flex items-center justify-center gap-2 cursor-pointer sm:order-1"
                  >
                    <MessageSquare className="w-4 h-4 text-[#FF6600]" />
                    <span>Open Live Support Chat</span>
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Add New Customer Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/80 backdrop-blur-md animate-fade-in">
          <div className="relative w-full max-w-md max-h-[92dvh] overflow-y-auto bg-[#0A0A0A] border border-white/10 rounded-2xl shadow-2xl text-neutral-200">
            <div className="sticky top-0 z-10 h-1.5 bg-gradient-to-r from-[#FF6600] to-purple-600" />

            <div className="p-4 sm:p-6">
              <button
                onClick={() => setIsAddModalOpen(false)}
                aria-label="Close modal"
                className="absolute top-3.5 right-3.5 w-9 h-9 flex items-center justify-center rounded-full text-neutral-400 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>

              <h3 className="text-base font-bold text-white mb-4 pr-10 flex items-center gap-2">
                <UserPlus className="w-5 h-5 text-[#FF6600] shrink-0" />
                <span>Register New Customer Record</span>
              </h3>

              <form onSubmit={handleCreateCustomer} className="space-y-3">
                <div>
                  <label className="block text-[11px] font-semibold text-neutral-300 mb-1">
                    Full Name <span className="text-[#FF6600]">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={newFullName}
                    onChange={(e) => setNewFullName(e.target.value)}
                    placeholder="e.g. Katherine Miller"
                    className="w-full bg-[#121212] text-white placeholder-neutral-600 rounded-xl px-3 py-2 text-xs border border-white/10 focus:border-[#FF6600] focus:ring-1 focus:ring-[#FF6600] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-neutral-300 mb-1">
                    Email Address <span className="text-[#FF6600]">*</span>
                  </label>
                  <input
                    type="email"
                    required
                    value={newEmail}
                    onChange={(e) => setNewEmail(e.target.value)}
                    placeholder="customer@company.com"
                    className="w-full bg-[#121212] text-white placeholder-neutral-600 rounded-xl px-3 py-2 text-xs border border-white/10 focus:border-[#FF6600] focus:ring-1 focus:ring-[#FF6600] focus:outline-none"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-2">
                  <div>
                    <label className="block text-[11px] font-semibold text-neutral-300 mb-1">
                      Phone Number
                    </label>
                    <input
                      type="text"
                      value={newPhone}
                      onChange={(e) => setNewPhone(e.target.value)}
                      placeholder="+1 (555) 012-3456"
                      className="w-full bg-[#121212] text-white placeholder-neutral-600 rounded-xl px-3 py-2 text-xs border border-white/10 focus:border-[#FF6600] focus:ring-1 focus:ring-[#FF6600] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-neutral-300 mb-1">
                      Company
                    </label>
                    <input
                      type="text"
                      value={newCompany}
                      onChange={(e) => setNewCompany(e.target.value)}
                      placeholder="Organization Name"
                      className="w-full bg-[#121212] text-white placeholder-neutral-600 rounded-xl px-3 py-2 text-xs border border-white/10 focus:border-[#FF6600] focus:ring-1 focus:ring-[#FF6600] focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-neutral-300 mb-1">
                    Address
                  </label>
                  <input
                    type="text"
                    value={newAddress}
                    onChange={(e) => setNewAddress(e.target.value)}
                    placeholder="Primary Shipping Facility / Address"
                    className="w-full bg-[#121212] text-white placeholder-neutral-600 rounded-xl px-3 py-2 text-xs border border-white/10 focus:border-[#FF6600] focus:ring-1 focus:ring-[#FF6600] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-neutral-300 mb-1">
                    Account Status
                  </label>
                  <select
                    value={newStatus}
                    onChange={(e) => setNewStatus(e.target.value as any)}
                    className="w-full bg-[#121212] text-white rounded-xl px-3 py-2 text-xs border border-white/10 focus:border-[#FF6600] focus:ring-1 focus:ring-[#FF6600] focus:outline-none"
                  >
                    <option value="Active">Active Standard Account</option>
                    <option value="VIP">VIP Corporate Priority Account</option>
                  </select>
                </div>

                <button
                  type="submit"
                  disabled={creatingCustomer}
                  className="w-full min-h-[44px] mt-3 py-2.5 bg-[#FF6600] hover:bg-[#E05500] text-white text-xs font-bold rounded-xl transition-all shadow-lg flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                >
                  {creatingCustomer ? (
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  ) : (
                    <span>Register Customer Account</span>
                  )}
                </button>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
