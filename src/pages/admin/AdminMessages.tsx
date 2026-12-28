
import { useCallback, useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Search,
  Mail,
  MailOpen,
  MessageSquare,
  Archive,
  RefreshCw,
  X,
  Phone,
  User,
  Clock,
  CheckCircle2,
  Loader2,
  StickyNote,
  Inbox,
  ShieldAlert,
} from 'lucide-react';

import { supabase } from '@/lib/supabase';
import type { ContactMessageRow, ContactStatus } from '@/types/database';

const STATUSES: ContactStatus[] = [
  'unread',
  'read',
  'replied',
  'archived',
];

const STATUS_STYLES: Record<ContactStatus, string> = {
  unread: 'bg-amber-100 text-amber-800',
  read: 'bg-blue-100 text-blue-800',
  replied: 'bg-green-100 text-green-800',
  archived: 'bg-gray-100 text-gray-600',
};

function formatDate(value: string) {
  return new Date(value).toLocaleString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export default function AdminMessages() {
  const [messages, setMessages] = useState<ContactMessageRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [activeFilter, setActiveFilter] = useState('all');
  const [selectedMessage, setSelectedMessage] =
    useState<ContactMessageRow | null>(null);
  const [adminNotes, setAdminNotes] = useState('');
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState('');
  const [noticeError, setNoticeError] = useState(false);

  const showNotice = (message: string, isError = false) => {
    setNotice(message);
    setNoticeError(isError);
  };

  const fetchMessages = useCallback(async () => {
    if (!supabase) {
      showNotice('Supabase is not configured.', true);
      setLoading(false);
      return;
    }

    setLoading(true);

    const { data: userData, error: userError } =
      await supabase.auth.getUser();

    if (userError || !userData.user) {
      showNotice('Admin session not found. Please login again.', true);
      setLoading(false);
      return;
    }

    const { data, error } = await supabase
      .from('contact_messages')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {
      console.error('FETCH MESSAGES ERROR:', error);
      showNotice(error.message, true);
    } else {
      setMessages(data ?? []);
    }

    setLoading(false);
  }, []);

  useEffect(() => {
    void fetchMessages();
  }, [fetchMessages]);

  useEffect(() => {
    if (!notice) return;

    const timer = window.setTimeout(() => setNotice(''), 5000);
    return () => window.clearTimeout(timer);
  }, [notice]);

  const stats = useMemo(() => ({
    total: messages.length,
    unread: messages.filter((m) => m.status === 'unread').length,
    replied: messages.filter((m) => m.status === 'replied').length,
    archived: messages.filter((m) => m.status === 'archived').length,
  }), [messages]);

  const filteredMessages = useMemo(() => {
    return messages.filter((message) => {
      const matchesStatus =
        activeFilter === 'all' || message.status === activeFilter;

      const query = search.toLowerCase().trim();

      const matchesSearch =
        !query ||
        (message.full_name ?? '').toLowerCase().includes(query) ||
        (message.email ?? '').toLowerCase().includes(query) ||
        (message.phone ?? '').toLowerCase().includes(query) ||
        (message.subject ?? '').toLowerCase().includes(query) ||
        message.message.toLowerCase().includes(query);

      return matchesStatus && matchesSearch;
    });
  }, [messages, activeFilter, search]);

  function openMessage(message: ContactMessageRow) {
    setSelectedMessage(message);
    setAdminNotes(message.admin_notes ?? '');
  }

  async function updateMessage(
    message: ContactMessageRow,
    changes: {
      status?: ContactStatus;
      admin_notes?: string;
    },
  ) {
    if (!supabase || saving) return;

    setSaving(true);

    try {
      // Verify current authentication
      const { data: userData, error: userError } =
        await supabase.auth.getUser();

      if (userError || !userData.user) {
        throw new Error('Your admin session has expired. Please login again.');
      }

      // Verify admin permission
      const { data: isAdmin, error: adminError } =
        await supabase.rpc('is_admin');

      console.log('CURRENT USER ID:', userData.user.id);
      console.log('IS ADMIN:', isAdmin);
      console.log('ADMIN CHECK ERROR:', adminError);

      if (adminError) {
        throw new Error(`Admin permission check failed: ${adminError.message}`);
      }

      if (!isAdmin) {
        throw new Error(
          'Admin permission denied. Your logged-in account is not recognized as an admin.',
        );
      }

      const payload = {
        ...changes,
        updated_at: new Date().toISOString(),
      };

      const { data, error } = await supabase
        .from('contact_messages')
        .update(payload)
        .eq('id', message.id)
        .select()
        .single();

      if (error) {
        console.error('MESSAGE UPDATE ERROR:', error);

        if (error.code === '42501' || error.message.includes('permission')) {
          throw new Error(
            '403 Permission denied. Check contact_messages UPDATE RLS policy.',
          );
        }

        throw new Error(error.message);
      }

      setMessages((previous) =>
        previous.map((item) =>
          item.id === message.id ? data : item
        ),
      );

      setSelectedMessage(data);
      setAdminNotes(data.admin_notes ?? '');

      showNotice('Message updated successfully!');
    } catch (error) {
      console.error('UPDATE MESSAGE FAILED:', error);

      showNotice(
        error instanceof Error
          ? error.message
          : 'Something went wrong while updating the message.',
        true,
      );
    } finally {
      setSaving(false);
    }
  }

  async function changeStatus(
    message: ContactMessageRow,
    status: ContactStatus,
  ) {
    if (message.status === status) return;
    await updateMessage(message, { status });
  }

  async function saveNotes() {
    if (!selectedMessage) return;

    await updateMessage(selectedMessage, {
      admin_notes: adminNotes,
    });
  }

  return (
    <div className="min-h-screen space-y-7 pb-10">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="mb-2 text-xs font-semibold uppercase tracking-[0.25em] text-[#A68145]">
            Customer Communication
          </p>
          <h1 className="font-serif text-3xl font-semibold text-[#30291F] sm:text-4xl">
            Customer Messages
          </h1>
          <p className="mt-2 text-sm text-[#8D8170]">
            Read and manage messages received from your customers.
          </p>
        </div>

        <button
          type="button"
          onClick={() => void fetchMessages()}
          disabled={loading}
          className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#E9DFCE] bg-white px-4 py-3 text-sm font-medium text-[#665744] hover:bg-[#F8F5EF] disabled:opacity-50"
        >
          <RefreshCw size={16} className={loading ? 'animate-spin' : ''} />
          Refresh
        </button>
      </div>

      {/* Notification */}
      <AnimatePresence>
        {notice && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className={`flex items-center justify-between rounded-xl border px-4 py-3 text-sm ${
              noticeError
                ? 'border-red-200 bg-red-50 text-red-700'
                : 'border-[#E9DFCE] bg-white text-[#665744]'
            }`}
          >
            <span className="flex items-center gap-2">
              {noticeError && <ShieldAlert size={17} />}
              {notice}
            </span>
            <button type="button" onClick={() => setNotice('')}>
              <X size={17} />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Statistics */}
      <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
        {[
          { label: 'Total Messages', value: stats.total, icon: Inbox },
          { label: 'Unread', value: stats.unread, icon: Mail },
          { label: 'Replied', value: stats.replied, icon: CheckCircle2 },
          { label: 'Archived', value: stats.archived, icon: Archive },
        ].map((stat, index) => {
          const Icon = stat.icon;

          return (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.06 }}
              className="rounded-2xl border border-[#E9DFCE] bg-white p-5 shadow-sm"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-medium text-[#8D8170]">
                    {stat.label}
                  </p>
                  <p className="mt-2 text-3xl font-semibold text-[#30291F]">
                    {stat.value}
                  </p>
                </div>
                <div className="rounded-xl bg-[#F8F2E7] p-3 text-[#A68145]">
                  <Icon size={21} />
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Search and filters */}
      <div className="rounded-2xl border border-[#E9DFCE] bg-white p-4 shadow-sm">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="relative w-full lg:max-w-sm">
            <Search
              size={18}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-[#A99A85]"
            />
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search messages..."
              className="w-full rounded-xl border border-[#E9DFCE] bg-[#FDFCF9] py-3 pl-11 pr-4 text-sm outline-none focus:border-[#A68145]"
            />
          </div>

          <div className="flex flex-wrap gap-2">
            {['all', ...STATUSES].map((status) => (
              <button
                key={status}
                type="button"
                onClick={() => setActiveFilter(status)}
                className={`rounded-full px-4 py-2 text-xs font-semibold capitalize transition ${
                  activeFilter === status
                    ? 'bg-[#A68145] text-white'
                    : 'border border-[#E9DFCE] text-[#766A5B] hover:bg-[#F8F5EF]'
                }`}
              >
                {status === 'all' ? 'All Messages' : status}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Message list */}
      {loading ? (
        <div className="flex min-h-64 items-center justify-center rounded-2xl border border-[#E9DFCE] bg-white">
          <div className="text-center">
            <Loader2 size={30} className="mx-auto animate-spin text-[#A68145]" />
            <p className="mt-3 text-sm text-[#8D8170]">Loading messages...</p>
          </div>
        </div>
      ) : filteredMessages.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#DCCDB5] bg-white px-5 py-16 text-center">
          <MessageSquare size={38} className="mx-auto text-[#B6A78F]" />
          <h3 className="mt-4 font-serif text-xl font-semibold text-[#30291F]">
            No messages found
          </h3>
          <p className="mt-2 text-sm text-[#8D8170]">
            Messages from your contact form will appear here.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {filteredMessages.map((message, index) => (
            <motion.button
              key={message.id}
              type="button"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: Math.min(index * 0.035, 0.2) }}
              onClick={() => openMessage(message)}
              className={`w-full rounded-2xl border bg-white p-5 text-left shadow-sm transition hover:border-[#C6A36A] hover:shadow-md ${
                message.status === 'unread'
                  ? 'border-[#DCC69F]'
                  : 'border-[#E9DFCE]'
              }`}
            >
              <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                <div className="flex min-w-0 gap-4">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#F8F2E7] text-[#A68145]">
                    {message.status === 'unread' ? (
                      <Mail size={19} />
                    ) : (
                      <MailOpen size={19} />
                    )}
                  </div>

                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-semibold text-[#30291F]">
                        {message.full_name || 'Anonymous Customer'}
                      </h3>
                      {message.status === 'unread' && (
                        <span className="h-2 w-2 rounded-full bg-[#C18A36]" />
                      )}
                    </div>

                    <p className="mt-1 text-xs text-[#8D8170]">
                      {message.email || 'No email provided'}
                      {message.phone ? ` · ${message.phone}` : ''}
                    </p>

                    <p className="mt-3 text-sm font-semibold text-[#514536]">
                      {message.subject || 'No subject'}
                    </p>

                    <p className="mt-1 line-clamp-2 text-sm leading-6 text-[#8D8170]">
                      {message.message}
                    </p>
                  </div>
                </div>

                <div className="flex shrink-0 items-center gap-3 sm:flex-col sm:items-end">
                  <span
                    className={`rounded-full px-3 py-1 text-[10px] font-bold uppercase ${STATUS_STYLES[message.status]}`}
                  >
                    {message.status}
                  </span>
                  <span className="flex items-center gap-1 text-[11px] text-[#A99A85]">
                    <Clock size={12} />
                    {formatDate(message.created_at)}
                  </span>
                </div>
              </div>
            </motion.button>
          ))}
        </div>
      )}

      {/* Message details modal */}
      <AnimatePresence>
        {selectedMessage && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-[#211B14]/60 p-3 backdrop-blur-sm sm:p-6"
            onMouseDown={(event) => {
              if (event.target === event.currentTarget && !saving) {
                setSelectedMessage(null);
              }
            }}
          >
            <motion.div
              initial={{ opacity: 0, y: 20, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 15, scale: 0.98 }}
              className="my-auto max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-[#FDFCF9] shadow-2xl"
            >
              <div className="sticky top-0 z-10 flex items-center justify-between border-b border-[#E9DFCE] bg-[#FDFCF9] px-6 py-5">
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-[#A68145]">
                    Customer Enquiry
                  </p>
                  <h2 className="mt-1 font-serif text-2xl font-semibold text-[#30291F]">
                    Message Details
                  </h2>
                </div>

                <button
                  type="button"
                  onClick={() => setSelectedMessage(null)}
                  disabled={saving}
                  className="rounded-full border border-[#E9DFCE] p-2 text-[#766A5B] hover:bg-[#F1EBDD]"
                  aria-label="Close message"
                >
                  <X size={19} />
                </button>
              </div>

              <div className="space-y-6 p-6">
                {/* Customer details */}
                <div className="rounded-xl border border-[#E9DFCE] bg-white p-5">
                  <div className="flex items-center gap-3">
                    <div className="flex h-11 w-11 items-center justify-center rounded-full bg-[#F8F2E7] text-[#A68145]">
                      <User size={20} />
                    </div>
                    <div>
                      <h3 className="font-semibold text-[#30291F]">
                        {selectedMessage.full_name || 'Anonymous Customer'}
                      </h3>
                      <p className="text-xs text-[#8D8170]">
                        {formatDate(selectedMessage.created_at)}
                      </p>
                    </div>
                  </div>

                  <div className="mt-5 space-y-3 border-t border-[#F0EADF] pt-4 text-sm">
                    {selectedMessage.email && (
                      <p className="flex items-center gap-3 text-[#766A5B]">
                        <Mail size={16} className="text-[#A68145]" />
                        {selectedMessage.email}
                      </p>
                    )}

                    {selectedMessage.phone && (
                      <p className="flex items-center gap-3 text-[#766A5B]">
                        <Phone size={16} className="text-[#A68145]" />
                        {selectedMessage.phone}
                      </p>
                    )}
                  </div>
                </div>

                {/* Message content */}
                <div>
                  <p className="text-xs font-bold uppercase tracking-[0.15em] text-[#A68145]">
                    Subject
                  </p>
                  <h3 className="mt-2 font-serif text-xl font-semibold text-[#30291F]">
                    {selectedMessage.subject || 'No subject'}
                  </h3>

                  <div className="mt-4 rounded-xl border border-[#E9DFCE] bg-white p-5">
                    <p className="whitespace-pre-wrap text-sm leading-7 text-[#665744]">
                      {selectedMessage.message}
                    </p>
                  </div>
                </div>

                {/* Status */}
                <div>
                  <label className="mb-2 block text-sm font-semibold text-[#514536]">
                    Message Status
                  </label>
                  <select
                    value={selectedMessage.status}
                    disabled={saving}
                    onChange={(event) =>
                      void changeStatus(
                        selectedMessage,
                        event.target.value as ContactStatus,
                      )
                    }
                    className="w-full rounded-xl border border-[#E9DFCE] bg-white px-4 py-3 text-sm text-[#30291F] outline-none focus:border-[#A68145] disabled:opacity-50"
                  >
                    {STATUSES.map((status) => (
                      <option key={status} value={status}>
                        {status.charAt(0).toUpperCase() + status.slice(1)}
                      </option>
                    ))}
                  </select>
                  {saving && (
                    <p className="mt-2 flex items-center gap-2 text-xs text-[#A68145]">
                      <Loader2 size={14} className="animate-spin" />
                      Saving changes...
                    </p>
                  )}
                </div>

                {/* Admin notes */}
                <div>
                  <label className="mb-2 flex items-center gap-2 text-sm font-semibold text-[#514536]">
                    <StickyNote size={16} className="text-[#A68145]" />
                    Internal Admin Notes
                  </label>

                  <textarea
                    rows={4}
                    value={adminNotes}
                    onChange={(event) => setAdminNotes(event.target.value)}
                    placeholder="Add internal notes about this enquiry..."
                    className="w-full resize-y rounded-xl border border-[#E9DFCE] bg-white px-4 py-3 text-sm text-[#30291F] outline-none focus:border-[#A68145]"
                  />

                  <p className="mt-1 text-xs text-[#A99A85]">
                    These notes are for admins and are not shown to customers.
                  </p>
                </div>

                <div className="flex flex-col-reverse gap-3 border-t border-[#E9DFCE] pt-5 sm:flex-row sm:justify-between">
                  <button
                    type="button"
                    onClick={() =>
                      void changeStatus(selectedMessage, 'archived')
                    }
                    disabled={saving || selectedMessage.status === 'archived'}
                    className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#E9DFCE] bg-white px-5 py-3 text-sm font-semibold text-[#766A5B] hover:bg-[#F8F5EF] disabled:opacity-50"
                  >
                    <Archive size={16} />
                    Archive
                  </button>

                  <button
                    type="button"
                    onClick={() => void saveNotes()}
                    disabled={saving}
                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#A68145] px-6 py-3 text-sm font-semibold text-white hover:bg-[#8F6D38] disabled:opacity-60"
                  >
                    {saving ? (
                      <Loader2 size={17} className="animate-spin" />
                    ) : (
                      <CheckCircle2 size={17} />
                    )}
                    Save Admin Notes
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
