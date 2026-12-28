
import { useCallback, useEffect, useMemo, useState, type FormEvent } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Plus,
  Search,
  Pencil,
  Trash2,
  X,
  Upload,
  Image as ImageIcon,
  UtensilsCrossed,
  Leaf,
  Flame,
  Star,
  Eye,
  EyeOff,
  RefreshCw,
  Loader2,
  CheckCircle2,
  AlertCircle,
  IndianRupee,
  ChefHat,
} from 'lucide-react';

import { supabase } from '@/lib/supabase';
import type { DbMenuCategory, MenuItemRow } from '@/types/database';

const BUCKET_NAME = 'menu-images';

const CATEGORIES: DbMenuCategory[] = [
  'Starters',
  'Main Course',
  'Desserts',
  'Beverages',
];

type MenuFormState = {
  name: string;
  description: string;
  price: string;
  category: DbMenuCategory;
  is_veg: boolean;
  is_available: boolean;
  is_featured: boolean;
  is_chef_special: boolean;
  sort_order: string;
};

const EMPTY_FORM: MenuFormState = {
  name: '',
  description: '',
  price: '',
  category: 'Starters',
  is_veg: true,
  is_available: true,
  is_featured: false,
  is_chef_special: false,
  sort_order: '0',
};

function createSlug(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

function formatPrice(price: number) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(price);
}

export default function AdminMenu() {
  const [items, setItems] = useState<MenuItemRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const [search, setSearch] = useState('');
  const [activeCategory, setActiveCategory] = useState('All');

  const [modalOpen, setModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<MenuItemRow | null>(null);

  const [form, setForm] = useState<MenuFormState>(EMPTY_FORM);
  const [selectedImage, setSelectedImage] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);

  const [notice, setNotice] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);

  const fetchItems = useCallback(async () => {
    if (!supabase) {
      setNotice({
        type: 'error',
        message: 'Supabase is not configured. Check your environment variables.',
      });
      setLoading(false);
      return;
    }

    setLoading(true);

    const { data, error } = await supabase
      .from('menu_items')
      .select('*')
      .order('sort_order', { ascending: true })
      .order('created_at', { ascending: false });

    if (error) {
      setNotice({
        type: 'error',
        message: error.message,
      });
    } else {
      setItems(data ?? []);
    }

    setLoading(false);
  }, []);

  useEffect(() => {
    void fetchItems();
  }, [fetchItems]);

  useEffect(() => {
    if (!notice) return;

    const timer = window.setTimeout(() => {
      setNotice(null);
    }, 4000);

    return () => window.clearTimeout(timer);
  }, [notice]);

  const filteredItems = useMemo(() => {
    return items.filter((item) => {
      const matchesCategory =
        activeCategory === 'All' || item.category === activeCategory;

      const searchValue = search.toLowerCase().trim();

      const matchesSearch =
        !searchValue ||
        item.name.toLowerCase().includes(searchValue) ||
        item.description.toLowerCase().includes(searchValue);

      return matchesCategory && matchesSearch;
    });
  }, [items, activeCategory, search]);

  const stats = useMemo(() => ({
    total: items.length,
    available: items.filter((item) => item.is_available).length,
    featured: items.filter((item) => item.is_featured).length,
    chefSpecials: items.filter((item) => item.is_chef_special).length,
  }), [items]);

  function openAddModal() {
    setEditingItem(null);
    setForm(EMPTY_FORM);
    setSelectedImage(null);
    setImagePreview(null);
    setModalOpen(true);
  }

  function openEditModal(item: MenuItemRow) {
    setEditingItem(item);

    setForm({
      name: item.name,
      description: item.description,
      price: String(item.price),
      category: CATEGORIES.includes(item.category as DbMenuCategory)
        ? (item.category as DbMenuCategory)
        : 'Starters',
      is_veg: item.is_veg,
      is_available: item.is_available,
      is_featured: item.is_featured,
      is_chef_special: item.is_chef_special,
      sort_order: String(item.sort_order ?? 0),
    });

    setSelectedImage(null);
    setImagePreview(item.image_url);
    setModalOpen(true);
  }

  function closeModal() {
    if (saving) return;

    setModalOpen(false);
    setEditingItem(null);
    setForm(EMPTY_FORM);
    setSelectedImage(null);
    setImagePreview(null);
  }

  function updateForm<K extends keyof MenuFormState>(
    key: K,
    value: MenuFormState[K],
  ) {
    setForm((previous) => ({
      ...previous,
      [key]: value,
    }));
  }

  function handleImageChange(file: File | undefined) {
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setNotice({
        type: 'error',
        message: 'Please select a valid image file.',
      });
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setNotice({
        type: 'error',
        message: 'Image size must be less than 5 MB.',
      });
      return;
    }

    setSelectedImage(file);
    setImagePreview(URL.createObjectURL(file));
  }

  async function uploadImage(file: File) {
    if (!supabase) {
      throw new Error('Supabase is not configured.');
    }

    const extension = file.name.split('.').pop()?.toLowerCase() || 'jpg';
    const filePath = `${Date.now()}-${Math.random()
      .toString(36)
      .slice(2, 9)}.${extension}`;

    const { error } = await supabase.storage
      .from(BUCKET_NAME)
      .upload(filePath, file, {
        cacheControl: '3600',
        upsert: false,
      });

    if (error) throw error;

    const { data } = supabase.storage
      .from(BUCKET_NAME)
      .getPublicUrl(filePath);

    return {
      path: filePath,
      url: data.publicUrl,
    };
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!supabase) {
      setNotice({
        type: 'error',
        message: 'Supabase is not configured.',
      });
      return;
    }

    const price = Number(form.price);

    if (!form.name.trim() || !form.description.trim()) {
      setNotice({
        type: 'error',
        message: 'Please enter the dish name and description.',
      });
      return;
    }

    if (!Number.isFinite(price) || price <= 0) {
      setNotice({
        type: 'error',
        message: 'Please enter a valid price greater than zero.',
      });
      return;
    }

    setSaving(true);

    let uploadedImage: { path: string; url: string } | null = null;

    try {
      if (selectedImage) {
        uploadedImage = await uploadImage(selectedImage);
      }

      const imageUrl =
        uploadedImage?.url ??
        editingItem?.image_url ??
        null;

      const imagePath =
        uploadedImage?.path ??
        editingItem?.image_path ??
        null;

      const payload = {
        name: form.name.trim(),
        description: form.description.trim(),
        price,
        category: form.category,
        slug: createSlug(form.name),
        image_url: imageUrl,
        image_path: imagePath,
        is_veg: form.is_veg,
        is_available: form.is_available,
        is_featured: form.is_featured,
        is_chef_special: form.is_chef_special,
        sort_order: Math.max(0, Number(form.sort_order) || 0),
        updated_at: new Date().toISOString(),
      };

      if (editingItem) {
        const { error } = await supabase
          .from('menu_items')
          .update(payload)
          .eq('id', editingItem.id);

        if (error) throw error;

        if (uploadedImage && editingItem.image_path) {
          await supabase.storage
            .from(BUCKET_NAME)
            .remove([editingItem.image_path]);
        }

        setNotice({
          type: 'success',
          message: 'Menu item updated successfully!',
        });
      } else {
        const { error } = await supabase
          .from('menu_items')
          .insert(payload);

        if (error) throw error;

        setNotice({
          type: 'success',
          message: 'New menu item added successfully!',
        });
      }

      setModalOpen(false);
      setEditingItem(null);
      setForm(EMPTY_FORM);
      setSelectedImage(null);
      setImagePreview(null);

      await fetchItems();
    } catch (error) {
      if (uploadedImage && supabase) {
        await supabase.storage
          .from(BUCKET_NAME)
          .remove([uploadedImage.path]);
      }

      setNotice({
        type: 'error',
        message:
          error instanceof Error
            ? error.message
            : 'Something went wrong while saving the menu item.',
      });
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(item: MenuItemRow) {
    if (!supabase) return;

    const confirmed = window.confirm(
      `Are you sure you want to delete "${item.name}"? This action cannot be undone.`,
    );

    if (!confirmed) return;

    setDeletingId(item.id);

    const { error } = await supabase
      .from('menu_items')
      .delete()
      .eq('id', item.id);

    if (error) {
      setNotice({
        type: 'error',
        message: error.message,
      });
      setDeletingId(null);
      return;
    }

    if (item.image_path) {
      await supabase.storage
        .from(BUCKET_NAME)
        .remove([item.image_path]);
    }

    setItems((previous) => previous.filter((entry) => entry.id !== item.id));

    setNotice({
      type: 'success',
      message: 'Menu item deleted successfully.',
    });

    setDeletingId(null);
  }

  async function toggleAvailability(item: MenuItemRow) {
    if (!supabase) return;

    const nextValue = !item.is_available;

    setItems((previous) =>
      previous.map((entry) =>
        entry.id === item.id
          ? { ...entry, is_available: nextValue }
          : entry,
      ),
    );

    const { error } = await supabase
      .from('menu_items')
      .update({
        is_available: nextValue,
        updated_at: new Date().toISOString(),
      })
      .eq('id', item.id);

    if (error) {
      setItems((previous) =>
        previous.map((entry) =>
          entry.id === item.id
            ? { ...entry, is_available: item.is_available }
            : entry,
        ),
      );

      setNotice({
        type: 'error',
        message: error.message,
      });
    } else {
      setNotice({
        type: 'success',
        message: `${item.name} is now ${
          nextValue ? 'available' : 'unavailable'
        }.`,
      });
    }
  }

  return (
    <div className="min-h-screen space-y-7 pb-10">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="mb-2 text-xs font-semibold uppercase tracking-[0.25em] text-[#A68145]">
            Restaurant Management
          </p>
          <h1 className="font-serif text-3xl font-semibold text-[#30291F] sm:text-4xl">
            Menu Management
          </h1>
          <p className="mt-2 text-sm text-[#8D8170]">
            Manage dishes, prices, food images and availability.
          </p>
        </div>

        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => void fetchItems()}
            disabled={loading}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#E9DFCE] bg-white px-4 py-3 text-sm font-medium text-[#665744] transition hover:bg-[#F8F5EF] disabled:opacity-50"
          >
            <RefreshCw size={16} className={loading ? 'animate-spin' : ''} />
            Refresh
          </button>

          <button
            type="button"
            onClick={openAddModal}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#A68145] px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#8F6D38]"
          >
            <Plus size={18} />
            Add New Dish
          </button>
        </div>
      </div>

      {/* Notifications */}
      <AnimatePresence>
        {notice && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className={`flex items-center gap-3 rounded-xl border px-4 py-3 text-sm ${
              notice.type === 'success'
                ? 'border-green-200 bg-green-50 text-green-800'
                : 'border-red-200 bg-red-50 text-red-700'
            }`}
          >
            {notice.type === 'success' ? (
              <CheckCircle2 size={18} />
            ) : (
              <AlertCircle size={18} />
            )}
            <span>{notice.message}</span>
            <button
              type="button"
              onClick={() => setNotice(null)}
              className="ml-auto"
              aria-label="Dismiss notification"
            >
              <X size={17} />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Stats */}
      <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
        {[
          {
            label: 'Total Dishes',
            value: stats.total,
            icon: UtensilsCrossed,
          },
          {
            label: 'Available',
            value: stats.available,
            icon: Eye,
          },
          {
            label: 'Featured Items',
            value: stats.featured,
            icon: Star,
          },
          {
            label: 'Chef Specials',
            value: stats.chefSpecials,
            icon: ChefHat,
          },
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
      <div className="rounded-2xl border border-[#E9DFCE] bg-white p-4 shadow-sm sm:p-5">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="relative w-full lg:max-w-sm">
            <Search
              size={18}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-[#A99A85]"
            />
            <input
              type="text"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search dishes..."
              className="w-full rounded-xl border border-[#E9DFCE] bg-[#FDFCF9] py-3 pl-11 pr-4 text-sm text-[#30291F] outline-none transition placeholder:text-[#B1A694] focus:border-[#A68145]"
            />
          </div>

          <div className="flex flex-wrap gap-2">
            {['All', ...CATEGORIES].map((category) => (
              <button
                key={category}
                type="button"
                onClick={() => setActiveCategory(category)}
                className={`rounded-full px-4 py-2 text-xs font-semibold transition ${
                  activeCategory === category
                    ? 'bg-[#A68145] text-white'
                    : 'border border-[#E9DFCE] bg-white text-[#766A5B] hover:bg-[#F8F5EF]'
                }`}
              >
                {category}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Menu list */}
      {loading ? (
        <div className="flex min-h-64 items-center justify-center rounded-2xl border border-[#E9DFCE] bg-white">
          <div className="text-center">
            <Loader2 size={30} className="mx-auto animate-spin text-[#A68145]" />
            <p className="mt-3 text-sm text-[#8D8170]">Loading menu items...</p>
          </div>
        </div>
      ) : filteredItems.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#DCCDB5] bg-white px-5 py-16 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#F8F2E7] text-[#A68145]">
            <UtensilsCrossed size={26} />
          </div>
          <h3 className="mt-4 font-serif text-xl font-semibold text-[#30291F]">
            No dishes found
          </h3>
          <p className="mt-2 text-sm text-[#8D8170]">
            {items.length === 0
              ? 'Start building your restaurant menu by adding your first dish.'
              : 'Try another search term or category.'}
          </p>
          {items.length === 0 && (
            <button
              type="button"
              onClick={openAddModal}
              className="mt-5 rounded-xl bg-[#A68145] px-5 py-3 text-sm font-semibold text-white hover:bg-[#8F6D38]"
            >
              Add Your First Dish
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 2xl:grid-cols-3">
          {filteredItems.map((item, index) => (
            <motion.article
              key={item.id}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: Math.min(index * 0.035, 0.25) }}
              className="group overflow-hidden rounded-2xl border border-[#E9DFCE] bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-md"
            >
              <div className="relative h-48 overflow-hidden bg-[#F4EFE6]">
                {item.image_url ? (
                  <img
                    src={item.image_url}
                    alt={item.name}
                    className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                  />
                ) : (
                  <div className="flex h-full items-center justify-center text-[#B6A78F]">
                    <ImageIcon size={42} strokeWidth={1.3} />
                  </div>
                )}

                <div className="absolute left-3 top-3 flex flex-wrap gap-2">
                  <span
                    className={`rounded-full px-3 py-1 text-[10px] font-bold uppercase tracking-wide ${
                      item.is_veg
                        ? 'bg-green-100 text-green-800'
                        : 'bg-red-100 text-red-800'
                    }`}
                  >
                    {item.is_veg ? 'Veg' : 'Non-Veg'}
                  </span>

                  {item.is_featured && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-[#FFF1D5] px-3 py-1 text-[10px] font-bold uppercase tracking-wide text-[#946A20]">
                      <Star size={11} />
                      Featured
                    </span>
                  )}
                </div>

                {item.is_chef_special && (
                  <span className="absolute right-3 top-3 inline-flex items-center gap-1 rounded-full bg-[#30291F] px-3 py-1.5 text-[10px] font-bold uppercase tracking-wide text-white">
                    <Flame size={12} />
                    Chef Special
                  </span>
                )}

                <span
                  className={`absolute bottom-3 right-3 rounded-full px-3 py-1 text-[10px] font-bold ${
                    item.is_available
                      ? 'bg-green-100 text-green-800'
                      : 'bg-gray-100 text-gray-600'
                  }`}
                >
                  {item.is_available ? 'Available' : 'Unavailable'}
                </span>
              </div>

              <div className="p-5">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#A68145]">
                      {item.category}
                    </p>
                    <h3 className="mt-1 truncate font-serif text-xl font-semibold text-[#30291F]">
                      {item.name}
                    </h3>
                  </div>

                  <p className="shrink-0 text-lg font-bold text-[#A68145]">
                    {formatPrice(item.price)}
                  </p>
                </div>

                <p className="mt-3 min-h-10 text-sm leading-5 text-[#8D8170]">
                  {item.description}
                </p>

                <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[#F0EADF] pt-4">
                  <button
                    type="button"
                    onClick={() => void toggleAvailability(item)}
                    className={`inline-flex items-center gap-2 text-xs font-semibold transition ${
                      item.is_available
                        ? 'text-green-700 hover:text-green-900'
                        : 'text-[#8D8170] hover:text-[#30291F]'
                    }`}
                  >
                    {item.is_available ? (
                      <Eye size={16} />
                    ) : (
                      <EyeOff size={16} />
                    )}
                    {item.is_available ? 'Mark unavailable' : 'Mark available'}
                  </button>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => openEditModal(item)}
                      aria-label={`Edit ${item.name}`}
                      className="rounded-lg border border-[#E9DFCE] p-2.5 text-[#806B4D] transition hover:border-[#A68145] hover:bg-[#F8F2E7]"
                    >
                      <Pencil size={15} />
                    </button>

                    <button
                      type="button"
                      onClick={() => void handleDelete(item)}
                      disabled={deletingId === item.id}
                      aria-label={`Delete ${item.name}`}
                      className="rounded-lg border border-red-100 p-2.5 text-red-500 transition hover:bg-red-50 disabled:opacity-50"
                    >
                      {deletingId === item.id ? (
                        <Loader2 size={15} className="animate-spin" />
                      ) : (
                        <Trash2 size={15} />
                      )}
                    </button>
                  </div>
                </div>
              </div>
            </motion.article>
          ))}
        </div>
      )}

      {/* Add / Edit modal */}
      <AnimatePresence>
        {modalOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-[#211B14]/60 p-3 backdrop-blur-sm sm:p-6"
            onMouseDown={(event) => {
              if (event.target === event.currentTarget) closeModal();
            }}
          >
            <motion.div
              initial={{ opacity: 0, y: 20, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 15, scale: 0.98 }}
              className="my-auto max-h-[94vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-[#FDFCF9] shadow-2xl"
            >
              <div className="sticky top-0 z-10 flex items-center justify-between border-b border-[#E9DFCE] bg-[#FDFCF9] px-6 py-5">
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-[#A68145]">
                    The Golden Fork
                  </p>
                  <h2 className="mt-1 font-serif text-2xl font-semibold text-[#30291F]">
                    {editingItem ? 'Edit Dish' : 'Add New Dish'}
                  </h2>
                </div>

                <button
                  type="button"
                  onClick={closeModal}
                  disabled={saving}
                  className="rounded-full border border-[#E9DFCE] p-2 text-[#766A5B] transition hover:bg-[#F1EBDD]"
                  aria-label="Close modal"
                >
                  <X size={19} />
                </button>
              </div>

              <form onSubmit={handleSubmit} className="space-y-5 p-6">
                {/* Image upload */}
                <div>
                  <label className="mb-2 block text-sm font-semibold text-[#514536]">
                    Dish Image
                  </label>

                  <label className="group flex cursor-pointer flex-col items-center justify-center overflow-hidden rounded-xl border-2 border-dashed border-[#DCCDB5] bg-white transition hover:border-[#A68145]">
                    {imagePreview ? (
                      <div className="relative h-48 w-full">
                        <img
                          src={imagePreview}
                          alt="Dish preview"
                          className="h-full w-full object-cover"
                        />
                        <span className="absolute bottom-3 right-3 rounded-lg bg-white/90 px-3 py-2 text-xs font-semibold text-[#514536] shadow">
                          Change image
                        </span>
                      </div>
                    ) : (
                      <div className="px-5 py-10 text-center">
                        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#F8F2E7] text-[#A68145]">
                          <Upload size={22} />
                        </div>
                        <p className="mt-3 text-sm font-semibold text-[#514536]">
                          Click to upload food image
                        </p>
                        <p className="mt-1 text-xs text-[#A99A85]">
                          JPG, PNG or WEBP · Maximum 5 MB
                        </p>
                      </div>
                    )}

                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      className="hidden"
                      onChange={(event) =>
                        handleImageChange(event.target.files?.[0])
                      }
                    />
                  </label>
                </div>

                {/* Name */}
                <div>
                  <label className="mb-2 block text-sm font-semibold text-[#514536]">
                    Dish Name *
                  </label>
                  <input
                    required
                    value={form.name}
                    onChange={(event) => updateForm('name', event.target.value)}
                    placeholder="e.g. Truffle Mushroom Soup"
                    className="w-full rounded-xl border border-[#E9DFCE] bg-white px-4 py-3 text-sm text-[#30291F] outline-none focus:border-[#A68145]"
                  />
                </div>

                {/* Description */}
                <div>
                  <label className="mb-2 block text-sm font-semibold text-[#514536]">
                    Description *
                  </label>
                  <textarea
                    required
                    rows={3}
                    value={form.description}
                    onChange={(event) =>
                      updateForm('description', event.target.value)
                    }
                    placeholder="Describe the dish and its ingredients..."
                    className="w-full resize-y rounded-xl border border-[#E9DFCE] bg-white px-4 py-3 text-sm text-[#30291F] outline-none focus:border-[#A68145]"
                  />
                </div>

                {/* Price and category */}
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-2 block text-sm font-semibold text-[#514536]">
                      Price (₹) *
                    </label>
                    <div className="relative">
                      <IndianRupee
                        size={16}
                        className="absolute left-4 top-1/2 -translate-y-1/2 text-[#A99A85]"
                      />
                      <input
                        required
                        type="number"
                        min="1"
                        step="0.01"
                        value={form.price}
                        onChange={(event) =>
                          updateForm('price', event.target.value)
                        }
                        placeholder="350"
                        className="w-full rounded-xl border border-[#E9DFCE] bg-white py-3 pl-10 pr-4 text-sm text-[#30291F] outline-none focus:border-[#A68145]"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-semibold text-[#514536]">
                      Category *
                    </label>
                    <select
                      value={form.category}
                      onChange={(event) =>
                        updateForm(
                          'category',
                          event.target.value as DbMenuCategory,
                        )
                      }
                      className="w-full rounded-xl border border-[#E9DFCE] bg-white px-4 py-3 text-sm text-[#30291F] outline-none focus:border-[#A68145]"
                    >
                      {CATEGORIES.map((category) => (
                        <option key={category} value={category}>
                          {category}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Sort order */}
                <div>
                  <label className="mb-2 block text-sm font-semibold text-[#514536]">
                    Display Order
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={form.sort_order}
                    onChange={(event) =>
                      updateForm('sort_order', event.target.value)
                    }
                    className="w-full rounded-xl border border-[#E9DFCE] bg-white px-4 py-3 text-sm text-[#30291F] outline-none focus:border-[#A68145]"
                  />
                  <p className="mt-1 text-xs text-[#A99A85]">
                    Lower numbers appear first in the menu ordering.
                  </p>
                </div>

                {/* Options */}
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {[
                    {
                      key: 'is_veg' as const,
                      label: 'Vegetarian',
                      description: 'This is a vegetarian dish.',
                      icon: Leaf,
                    },
                    {
                      key: 'is_available' as const,
                      label: 'Available',
                      description: 'Show this dish as available.',
                      icon: Eye,
                    },
                    {
                      key: 'is_featured' as const,
                      label: 'Featured',
                      description: 'Highlight this dish.',
                      icon: Star,
                    },
                    {
                      key: 'is_chef_special' as const,
                      label: 'Chef Special',
                      description: 'Mark as chef recommendation.',
                      icon: Flame,
                    },
                  ].map((option) => {
                    const Icon = option.icon;

                    return (
                      <label
                        key={option.key}
                        className={`flex cursor-pointer items-center gap-3 rounded-xl border p-4 transition ${
                          form[option.key]
                            ? 'border-[#C6A36A] bg-[#F8F2E7]'
                            : 'border-[#E9DFCE] bg-white'
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={form[option.key]}
                          onChange={(event) =>
                            updateForm(option.key, event.target.checked)
                          }
                          className="h-4 w-4 accent-[#A68145]"
                        />
                        <Icon size={18} className="shrink-0 text-[#A68145]" />
                        <span className="min-w-0">
                          <span className="block text-sm font-semibold text-[#514536]">
                            {option.label}
                          </span>
                          <span className="mt-0.5 block text-[11px] text-[#9A8C78]">
                            {option.description}
                          </span>
                        </span>
                      </label>
                    );
                  })}
                </div>

                {/* Actions */}
                <div className="flex flex-col-reverse gap-3 border-t border-[#E9DFCE] pt-5 sm:flex-row sm:justify-end">
                  <button
                    type="button"
                    onClick={closeModal}
                    disabled={saving}
                    className="rounded-xl border border-[#E9DFCE] bg-white px-6 py-3 text-sm font-semibold text-[#766A5B] transition hover:bg-[#F8F5EF] disabled:opacity-50"
                  >
                    Cancel
                  </button>

                  <button
                    type="submit"
                    disabled={saving}
                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#A68145] px-7 py-3 text-sm font-semibold text-white transition hover:bg-[#8F6D38] disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {saving ? (
                      <>
                        <Loader2 size={17} className="animate-spin" />
                        Saving...
                      </>
                    ) : (
                      <>
                        <CheckCircle2 size={17} />
                        {editingItem ? 'Save Changes' : 'Add Dish'}
                      </>
                    )}
                  </button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
