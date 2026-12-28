
import { useState, type FormEvent } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  CheckCircle2,
  Clock,
  Mail,
  MapPin,
  Phone,
  Loader2,
} from 'lucide-react';

import Button from '@/components/Button';
import SectionHeading from '@/components/SectionHeading';
import { SOCIAL_LINKS, XIcon } from '@/components/Footer';
import { supabase } from '@/lib/supabase';
import contactDishImg from '@/assets/contact-dish.jpg';

const CONTACT_DETAILS = [
  {
    icon: MapPin,
    lines: ['123 Gourmet Street,', 'Chennai, TN 600001'],
  },
  {
    icon: Phone,
    lines: ['+91 98765 43210'],
    href: 'tel:+919876543210',
  },
  {
    icon: Mail,
    lines: ['hello@thegoldenfork.com'],
    href: 'mailto:hello@thegoldenfork.com',
  },
  {
    icon: Clock,
    lines: ['Open Daily', '11:00 AM – 11:00 PM'],
  },
];

function DarkRestaurantMap() {
  return (
    <div className="relative rounded-2xl overflow-hidden border border-[#38332B] bg-[#1C1D1F] aspect-[16/9]">
      <svg
        viewBox="0 0 640 360"
        className="w-full h-full object-cover"
        role="img"
        aria-label="Map location of The Golden Fork at 123 Gourmet Street, Chennai"
      >
        <rect width="640" height="360" fill="#1E1F22" />

        <path d="M0 0h150v90H0zM170 0h180v70H170zM370 0h140v95H370zM530 0h110v110H530z" fill="#25272B" />
        <path d="M0 110h120v120H0zM145 90h190v110H145zM360 115h145v95H360zM525 130h115v95H525z" fill="#24262A" />
        <path d="M0 250h165v110H0zM190 225h175v135H190zM385 235h130v125H385zM535 245h105v115H535z" fill="#25272B" />

        <rect x="405" y="132" width="70" height="54" rx="6" fill="#222B24" />

        <path d="M-10 98 L650 116" stroke="#35383E" strokeWidth="14" />
        <path d="M-10 218 L650 232" stroke="#35383E" strokeWidth="11" />
        <path d="M134 -10 L172 370" stroke="#35383E" strokeWidth="13" />
        <path d="M350 -10 L372 370" stroke="#35383E" strokeWidth="15" />
        <path d="M518 -10 L504 370" stroke="#35383E" strokeWidth="10" />

        <path
          d="M55 0 L68 360 M245 0 L262 360 M435 0 L446 360 M0 55 L640 48 M0 165 L640 175 M0 300 L640 288"
          stroke="#2E3136"
          strokeWidth="3.5"
        />

        <path
          d="M148 222 L288 185 L312 162"
          stroke="#D4A853"
          strokeWidth="2.5"
          strokeDasharray="6 5"
          opacity="0.7"
          fill="none"
        />

        <text x="200" y="101" fill="#7D8087" fontSize="10" fontFamily="Inter, sans-serif">
          Nungambakkam High Rd
        </text>

        <text
          x="382"
          y="295"
          fill="#7D8087"
          fontSize="10"
          fontFamily="Inter, sans-serif"
          transform="rotate(-2 382 295)"
        >
          Gourmet Street
        </text>
      </svg>

      <div className="absolute inset-0 bg-gradient-to-t from-[#0B0B0B]/55 via-transparent to-[#0B0B0B]/20 pointer-events-none" />

      <div className="absolute top-[46%] left-[48%] -translate-x-1/2 -translate-y-1/2 flex items-center gap-2.5">
        <motion.div
          animate={{ y: [0, -5, 0] }}
          transition={{ duration: 2.6, repeat: Infinity, ease: 'easeInOut' }}
          className="relative flex flex-col items-center"
        >
          <span className="absolute -bottom-1 w-5 h-2 rounded-full bg-[#D4A853]/35 blur-[2px]" />
          <span className="w-10 h-10 rounded-full bg-[#E53935] border-2 border-[#F5BD63] flex items-center justify-center text-white shadow-lg">
            <MapPin className="w-5 h-5 fill-white/25" />
          </span>
        </motion.div>

        <div className="bg-[#0B0B0B]/92 backdrop-blur-sm border border-[#D4A853]/65 rounded-lg px-3.5 py-1.5 shadow-xl whitespace-nowrap">
          <p className="font-serif text-sm text-white leading-tight">
            The Golden Fork
          </p>
          <p className="text-[10px] text-[#D4A853]">
            Chennai, TN 600001
          </p>
        </div>
      </div>

      <a
        href="https://maps.google.com/?q=Chennai,Tamil+Nadu+600001"
        target="_blank"
        rel="noopener noreferrer"
        className="absolute bottom-3 right-3 px-3 py-1 rounded-full bg-[#0B0B0B]/85 border border-[#38332B] hover:border-[#D4A853] text-[11px] text-[#F5BD63] transition-colors"
      >
        Open in Maps ↗
      </a>
    </div>
  );
}

export default function Contact() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');

  const [errors, setErrors] = useState<{
    name?: string;
    email?: string;
    message?: string;
  }>({});

  const [sent, setSent] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const next: {
      name?: string;
      email?: string;
      message?: string;
    } = {};

    if (name.trim() && name.trim().length < 2) {
      next.name = 'Please enter at least 2 characters.';
    }

    if (
      email.trim() &&
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())
    ) {
      next.email = 'Please enter a valid email address.';
    }

    if (!message.trim() || message.trim().length < 10) {
      next.message = 'Please enter a message (at least 10 characters).';
    }

    setErrors(next);
    setSubmitError('');

    if (Object.keys(next).length > 0) return;

    if (!supabase) {
      setSubmitError('Database connection is unavailable. Please try again.');
      return;
    }

    setIsSubmitting(true);

    try {
      const { error } = await supabase
        .from('contact_messages')
        .insert({
          full_name: name.trim() || 'Website Visitor',
          email: email.trim() || null,
          phone: null,
          subject: 'Website Enquiry',
          message: message.trim(),
        });

      if (error) {
        console.error('Supabase insert error:', error);
        throw error;
      }

      setSent(true);
      setName('');
      setEmail('');
      setMessage('');
      setErrors({});
    } catch (error) {
      console.error('Contact message submission error:', error);

      setSubmitError(
        error instanceof Error
          ? error.message
          : 'Unable to send your message. Please try again.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section className="relative min-h-screen bg-[#0B0B0B] pt-28 pb-20 overflow-hidden">
      <div className="ambient-gold-glow w-[480px] h-[480px] absolute -top-28 -left-24 pointer-events-none" />

      <div className="relative z-10 max-w-7xl mx-auto px-5 sm:px-8 lg:px-10">
        <SectionHeading
          title="Contact Us"
          subtitle="We'd love to hear from you"
          align="left"
        />

        <div className="mt-12 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-5 flex flex-col gap-8"
          >
            <div className="space-y-5">
              {CONTACT_DETAILS.map((item, idx) => {
                const Icon = item.icon;

                const content = (
                  <div className="flex items-start gap-4 group">
                    <span className="w-11 h-11 rounded-full bg-gradient-to-br from-[#E6B85C] to-[#C8943A] text-[#14110B] flex items-center justify-center shrink-0 border border-[#F5BD63]/70">
                      <Icon className="w-5 h-5" strokeWidth={1.9} />
                    </span>

                    <div className="pt-1 text-sm sm:text-[15px] text-white/90 group-hover:text-[#F5BD63] transition-colors leading-relaxed">
                      {item.lines.map((line) => (
                        <p key={line}>{line}</p>
                      ))}
                    </div>
                  </div>
                );

                return item.href ? (
                  <a key={idx} href={item.href} className="block">
                    {content}
                  </a>
                ) : (
                  <div key={idx}>{content}</div>
                );
              })}
            </div>

            <p className="text-[11px] text-[#8E8A82] -mt-4">
              * Sample business details shown for demonstration purposes.
            </p>

            <div>
              <h3 className="font-serif text-xl text-white mb-4">
                Follow Us
              </h3>

              <div className="flex items-center gap-3.5">
                {SOCIAL_LINKS.map((social) => {
                  const Icon = social.icon;

                  return (
                    <a
                      key={social.name}
                      href={social.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`Follow us on ${social.name}`}
                      className="w-10 h-10 rounded-full border border-[#D4A853]/65 flex items-center justify-center text-[#E8BC66] hover:bg-[#D4A853] hover:text-[#14110B] transition-all duration-300"
                    >
                      {Icon ? (
                        <Icon className="w-4 h-4" />
                      ) : (
                        <XIcon className="w-4 h-4" />
                      )}
                    </a>
                  );
                })}
              </div>
            </div>

            <div className="rounded-2xl overflow-hidden border border-[#38332B] aspect-[16/9] bg-[#141414]">
              <img
                src={contactDishImg}
                alt="Signature plated fine-dining dish at The Golden Fork"
                className="w-full h-full object-cover hover:scale-105 transition-transform duration-700"
              />
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.7, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-7 flex flex-col gap-9"
          >
            <DarkRestaurantMap />

            <div className="bg-[#141414]/90 border border-[#38332B] rounded-2xl p-6 sm:p-8">
              <h3 className="font-serif text-2xl sm:text-3xl text-white">
                Get in Touch
              </h3>

              <p className="mt-1 text-xs sm:text-sm text-[#B8B8B8]">
                Questions, private dining requests, or feedback — send us a note.
              </p>

              {sent ? (
                <motion.div
                  initial={{ opacity: 0, scale: 0.96 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="mt-6 bg-[#171717] border border-[#D4A853]/60 rounded-xl p-6 text-center"
                >
                  <CheckCircle2 className="w-10 h-10 text-[#F5BD63] mx-auto mb-3" />

                  <h4 className="font-serif text-xl text-white">
                    Message Sent
                  </h4>

                  <p className="mt-1.5 text-sm text-[#B8B8B8]">
                    Thank you for reaching out. Our hospitality team will respond shortly.
                  </p>

                  <div className="mt-5">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        setSent(false);
                        setSubmitError('');
                      }}
                    >
                      Send Another Message
                    </Button>
                  </div>
                </motion.div>
              ) : (
                <form
                  onSubmit={handleSubmit}
                  noValidate
                  className="mt-6 space-y-4"
                >
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label
                        htmlFor="contact-name"
                        className="block text-xs text-white/85 mb-1.5"
                      >
                        Your Name
                      </label>

                      <input
                        id="contact-name"
                        type="text"
                        placeholder="Full name (optional)"
                        value={name}
                        onChange={(e) => {
                          setName(e.target.value);
                          if (errors.name) {
                            setErrors((p) => ({ ...p, name: undefined }));
                          }
                        }}
                        className={`w-full bg-[#242424]/90 border rounded-lg px-4 py-2.5 text-sm text-white placeholder-[#858585] focus:outline-none transition-colors ${
                          errors.name
                            ? 'border-[#E53935]'
                            : 'border-[#38332B] focus:border-[#D4A853]'
                        }`}
                      />

                      {errors.name && (
                        <p className="mt-1 text-xs text-[#E53935]">
                          {errors.name}
                        </p>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="contact-email"
                        className="block text-xs text-white/85 mb-1.5"
                      >
                        Email Address
                      </label>

                      <input
                        id="contact-email"
                        type="email"
                        placeholder="you@example.com (optional)"
                        value={email}
                        onChange={(e) => {
                          setEmail(e.target.value);
                          if (errors.email) {
                            setErrors((p) => ({ ...p, email: undefined }));
                          }
                        }}
                        className={`w-full bg-[#242424]/90 border rounded-lg px-4 py-2.5 text-sm text-white placeholder-[#858585] focus:outline-none transition-colors ${
                          errors.email
                            ? 'border-[#E53935]'
                            : 'border-[#38332B] focus:border-[#D4A853]'
                        }`}
                      />

                      {errors.email && (
                        <p className="mt-1 text-xs text-[#E53935]">
                          {errors.email}
                        </p>
                      )}
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="contact-message"
                      className="block text-xs text-white/85 mb-1.5"
                    >
                      Your Message <span className="text-[#E53935]">*</span>
                    </label>

                    <textarea
                      id="contact-message"
                      rows={4}
                      placeholder="How can we help you?"
                      value={message}
                      onChange={(e) => {
                        setMessage(e.target.value);
                        if (errors.message) {
                          setErrors((p) => ({ ...p, message: undefined }));
                        }
                      }}
                      className={`w-full bg-[#242424]/90 border rounded-lg px-4 py-3 text-sm text-white placeholder-[#858585] focus:outline-none resize-none transition-colors ${
                        errors.message
                          ? 'border-[#E53935]'
                          : 'border-[#38332B] focus:border-[#D4A853]'
                      }`}
                    />

                    {errors.message && (
                      <p className="mt-1 text-xs text-[#E53935]">
                        {errors.message}
                      </p>
                    )}
                  </div>

                  {submitError && (
                    <div className="rounded-lg border border-red-500/30 bg-red-500/10 p-3">
                      <p className="text-sm text-red-400" role="alert">
                        {submitError}
                      </p>
                    </div>
                  )}

                  <Button
                    type="submit"
                    fullWidth
                    size="lg"
                    className="rounded-lg"
                    disabled={isSubmitting}
                  >
                    {isSubmitting ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        Sending...
                      </>
                    ) : (
                      <>
                        Send Message
                        <ArrowRight className="w-4 h-4" />
                      </>
                    )}
                  </Button>
                </form>
              )}
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
