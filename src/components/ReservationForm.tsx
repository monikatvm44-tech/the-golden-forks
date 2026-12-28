
import { useState, type FormEvent } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowRight,
  Calendar,
  CheckCircle2,
  Clock,
  Users,
  X,
} from 'lucide-react';

import Button from './Button';
import type { ReservationFormData } from '@/types';
import { supabase } from '@/lib/supabase';

const TIME_SLOTS = [
  '11:30 AM',
  '12:30 PM',
  '1:30 PM',
  '2:30 PM',
  '6:00 PM',
  '6:30 PM',
  '7:00 PM',
  '7:30 PM',
  '8:00 PM',
  '8:30 PM',
  '9:00 PM',
  '9:30 PM',
  '10:00 PM',
];

const GUEST_OPTIONS = [
  '1 guest',
  '2 guests',
  '3 guests',
  '4 guests',
  '5 guests',
  '6 guests',
  '7 guests',
  '8+ guests',
];

const INITIAL_FORM: ReservationFormData = {
  fullName: '',
  email: '',
  phone: '',
  date: '',
  time: '',
  guests: '2 guests',
  specialRequests: '',
};

type FormErrors = Partial<Record<keyof ReservationFormData, string>>;

type ConfirmationData = {
  data: ReservationFormData;
  refId: string;
};

function getLocalToday() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');

  return `${year}-${month}-${day}`;
}


function getGuestCount(value: string) {
  return Number.parseInt(value, 10);
}

export default function ReservationForm() {
  const [form, setForm] = useState<ReservationFormData>(INITIAL_FORM);
  const [errors, setErrors] = useState<FormErrors>({});
  const [confirmed, setConfirmed] = useState<ConfirmationData | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');

  const today = getLocalToday();

  const validate = (): FormErrors => {
    const next: FormErrors = {};

    if (!form.fullName.trim() || form.fullName.trim().length < 2) {
      next.fullName = 'Please enter your full name.';
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      next.email = 'Please enter a valid email address.';
    }

    const digits = form.phone.replace(/\D/g, '');

    if (digits.length < 10 || digits.length > 15) {
      next.phone = 'Please enter a valid phone number.';
    }

    if (!form.date) {
      next.date = 'Please select a reservation date.';
    } else if (form.date < today) {
      next.date = 'Please choose today or a future date.';
    }

    if (!form.time) {
      next.time = 'Please choose a preferred time.';
    }

    if (!form.guests) {
      next.guests = 'Please select number of guests.';
    }

    return next;
  };

  const handleChange = (
    field: keyof ReservationFormData,
    value: string,
  ) => {
    setForm((prev) => ({ ...prev, [field]: value }));

    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }

    if (submitError) {
      setSubmitError('');
    }
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (isSubmitting) return;

    const validation = validate();
    setErrors(validation);

    if (Object.keys(validation).length > 0) return;

    if (!supabase) {
      setSubmitError(
        'Reservation service is unavailable. Please try again later.',
      );
      return;
    }

    setIsSubmitting(true);
    setSubmitError('');

    try {
      const { data, error } = await supabase.rpc('create_reservation', {
        p_full_name: form.fullName.trim(),
        p_email: form.email.trim().toLowerCase(),
        p_phone: form.phone.trim(),
        p_reservation_date: form.date,
        p_reservation_time: form.time,
        p_guests: getGuestCount(form.guests),
        p_special_request: form.specialRequests.trim(),
      });

      if (error) {
        throw error;
      }

      if (!data) {
        throw new Error('Reservation could not be created. Please try again.');
      }

      setConfirmed({
        data: { ...form },
        refId: data.referenceCode || data.id,
      });
    } catch (error) {
      console.error(
        'Reservation submission error:', 
         JSON.stringify(error,null,2)
      );

      const message =
        error instanceof Error
          ? error.message
          : 'Something went wrong. Please try again.';

      setSubmitError(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCloseModal = () => {
    setConfirmed(null);
    setForm(INITIAL_FORM);
    setErrors({});
    setSubmitError('');
  };

  const inputBase =
    'w-full bg-[#242424]/90 border rounded-lg px-4 py-3 text-sm text-white placeholder-[#858585] focus:outline-none transition-colors duration-200';

  const inputNormal = 'border-[#38332B] focus:border-[#D4A853]';
  const inputError = 'border-[#E53935] focus:border-[#E53935]';

  return (
    <>
      <form
        onSubmit={handleSubmit}
        noValidate
        className="bg-[#141414]/95 border border-[#D4A853]/45 rounded-2xl p-6 sm:p-8"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          {/* Full Name */}
          <div>
            <label
              htmlFor="res-name"
              className="block text-xs font-medium text-white/90 mb-2"
            >
              Full Name <span className="text-[#E53935]">*</span>
            </label>

            <input
              id="res-name"
              type="text"
              autoComplete="name"
              placeholder="Enter your name"
              value={form.fullName}
              onChange={(e) => handleChange('fullName', e.target.value)}
              className={`${inputBase} ${errors.fullName ? inputError : inputNormal}`}
            />

            {errors.fullName && (
              <p className="mt-1.5 text-xs text-[#E53935]">
                {errors.fullName}
              </p>
            )}
          </div>

          {/* Email */}
          <div>
            <label
              htmlFor="res-email"
              className="block text-xs font-medium text-white/90 mb-2"
            >
              Email Address <span className="text-[#E53935]">*</span>
            </label>

            <input
              id="res-email"
              type="email"
              autoComplete="email"
              placeholder="Enter your email"
              value={form.email}
              onChange={(e) => handleChange('email', e.target.value)}
              className={`${inputBase} ${errors.email ? inputError : inputNormal}`}
            />

            {errors.email && (
              <p className="mt-1.5 text-xs text-[#E53935]">
                {errors.email}
              </p>
            )}
          </div>

          {/* Phone */}
          <div>
            <label
              htmlFor="res-phone"
              className="block text-xs font-medium text-white/90 mb-2"
            >
              Phone Number <span className="text-[#E53935]">*</span>
            </label>

            <input
              id="res-phone"
              type="tel"
              autoComplete="tel"
              placeholder="+91 98765 43210"
              value={form.phone}
              onChange={(e) => handleChange('phone', e.target.value)}
              className={`${inputBase} ${errors.phone ? inputError : inputNormal}`}
            />

            {errors.phone && (
              <p className="mt-1.5 text-xs text-[#E53935]">
                {errors.phone}
              </p>
            )}
          </div>

          {/* Date */}
          <div>
            <label
              htmlFor="res-date"
              className="block text-xs font-medium text-white/90 mb-2"
            >
              Reservation Date <span className="text-[#E53935]">*</span>
            </label>

            <input
              id="res-date"
              type="date"
              min={today}
              value={form.date}
              onChange={(e) => handleChange('date', e.target.value)}
              className={`${inputBase} ${errors.date ? inputError : inputNormal} ${
                !form.date ? 'text-[#858585]' : 'text-white'
              }`}
            />

            {errors.date && (
              <p className="mt-1.5 text-xs text-[#E53935]">
                {errors.date}
              </p>
            )}
          </div>

          {/* Time */}
          <div>
            <label
              htmlFor="res-time"
              className="block text-xs font-medium text-white/90 mb-2"
            >
              Reservation Time <span className="text-[#E53935]">*</span>
            </label>

            <div className="relative">
              <select
                id="res-time"
                value={form.time}
                onChange={(e) => handleChange('time', e.target.value)}
                className={`${inputBase} appearance-none pr-10 ${
                  errors.time ? inputError : inputNormal
                } ${!form.time ? 'text-[#858585]' : 'text-white'}`}
              >
                <option value="" className="bg-[#171717] text-[#858585]">
                  Select time
                </option>

                {TIME_SLOTS.map((slot) => (
                  <option
                    key={slot}
                    value={slot}
                    className="bg-[#171717] text-white"
                  >
                    {slot}
                  </option>
                ))}
              </select>

              <Clock className="w-4 h-4 text-[#D4A853] pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2" />
            </div>

            {errors.time && (
              <p className="mt-1.5 text-xs text-[#E53935]">
                {errors.time}
              </p>
            )}
          </div>

          {/* Guests */}
          <div>
            <label
              htmlFor="res-guests"
              className="block text-xs font-medium text-white/90 mb-2"
            >
              Guests <span className="text-[#E53935]">*</span>
            </label>

            <select
              id="res-guests"
              value={form.guests}
              onChange={(e) => handleChange('guests', e.target.value)}
              className={`${inputBase} ${
                errors.guests ? inputError : inputNormal
              }`}
            >
              {GUEST_OPTIONS.map((option) => (
                <option
                  key={option}
                  value={option}
                  className="bg-[#171717] text-white"
                >
                  {option}
                </option>
              ))}
            </select>

            {errors.guests && (
              <p className="mt-1.5 text-xs text-[#E53935]">
                {errors.guests}
              </p>
            )}
          </div>
        </div>

        {/* Special Requests */}
        <div className="mt-5">
          <label
            htmlFor="res-requests"
            className="block text-xs font-medium text-white/90 mb-2"
          >
            Special Requests
          </label>

          <textarea
            id="res-requests"
            rows={4}
            placeholder="Any dietary requirements, allergies, or celebration notes?"
            value={form.specialRequests}
            onChange={(e) =>
              handleChange('specialRequests', e.target.value)
            }
            className={`${inputBase} ${inputNormal} resize-none`}
          />
        </div>

        {/* Submission Error */}
        {submitError && (
          <div
            role="alert"
            className="mt-5 rounded-lg border border-[#E53935]/50 bg-[#E53935]/10 p-3 text-sm text-[#F28B82]"
          >
            {submitError}
          </div>
        )}

        {/* Submit */}
        <div className="mt-6">
          <Button
            type="submit"
            fullWidth
            size="lg"
            disabled={isSubmitting}
            className="rounded-lg"
          >
            {isSubmitting ? 'Submitting Reservation...' : 'Book a Table'}

            {isSubmitting ? (
              <span className="ml-2 inline-block w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
            ) : (
              <ArrowRight className="w-4 h-4" />
            )}
          </Button>

          <p className="mt-3 text-center text-[11px] text-[#8E8A82]">
            Your reservation request will be sent to The Golden Fork.
            Our team will confirm your booking.
          </p>
        </div>
      </form>

      {/* Confirmation Modal */}
      <AnimatePresence>
        {confirmed && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
            onClick={handleCloseModal}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.92, y: 18 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.94, y: 12 }}
              transition={{
                duration: 0.35,
                ease: [0.22, 1, 0.36, 1],
              }}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-md bg-[#141414] border border-[#D4A853]/65 rounded-2xl p-7 sm:p-8 text-center"
              role="dialog"
              aria-modal="true"
              aria-labelledby="booking-confirmed-title"
            >
              <button
                type="button"
                onClick={handleCloseModal}
                aria-label="Close confirmation"
                className="absolute top-4 right-4 w-8 h-8 rounded-full border border-[#38332B] flex items-center justify-center text-[#B8B8B8] hover:text-[#F5BD63] hover:border-[#D4A853] transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>

              <div className="w-14 h-14 mx-auto rounded-full bg-[#D4A853]/15 border border-[#D4A853]/70 flex items-center justify-center text-[#F5BD63]">
                <CheckCircle2 className="w-7 h-7" />
              </div>

              <h3
                id="booking-confirmed-title"
                className="mt-5 font-serif text-2xl sm:text-3xl text-white"
              >
                Reservation <span className="text-[#D4A853]">Received</span>
              </h3>

              <p className="mt-2 text-sm text-[#B8B8B8]">
                Thank you,{' '}
                <span className="text-white">
                  {confirmed.data.fullName}
                </span>
                . Your reservation request has been received. Our team
                will contact you to confirm your booking.
              </p>

              <div className="mt-5 bg-[#171717] border border-[#38332B] rounded-xl p-4 text-left space-y-2.5 text-sm">
                <div className="flex items-center justify-between border-b border-[#38332B]/70 pb-2">
                  <span className="text-[#B8B8B8] text-xs uppercase tracking-wider">
                    Reference
                  </span>

                  <span className="font-mono text-[#F5BD63] font-medium">
                    {confirmed.refId}
                  </span>
                </div>

                <div className="flex items-center gap-2.5 text-white/90">
                  <Calendar className="w-4 h-4 text-[#D4A853]" />
                  <span>{confirmed.data.date}</span>
                </div>

                <div className="flex items-center gap-2.5 text-white/90">
                  <Clock className="w-4 h-4 text-[#D4A853]" />
                  <span>{confirmed.data.time}</span>
                </div>

                <div className="flex items-center gap-2.5 text-white/90">
                  <Users className="w-4 h-4 text-[#D4A853]" />
                  <span>{confirmed.data.guests}</span>
                </div>

                {confirmed.data.specialRequests && (
                  <p className="pt-2 border-t border-[#38332B]/70 text-xs text-[#B8B8B8] italic">
                    &ldquo;{confirmed.data.specialRequests}&rdquo;
                  </p>
                )}
              </div>

              <p className="mt-3 text-xs text-[#D4A853]">
                Status: Pending confirmation
              </p>

              <div className="mt-6">
                <Button onClick={handleCloseModal} fullWidth>
                  Done
                </Button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
