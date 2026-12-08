import React, { useState } from 'react';
import { IMAGES } from '../data/defaults';
import { useApp } from '../context/AppContext';
import { SafeImage } from './SafeImage';

export const Footer: React.FC<{ variant?: 'full' | 'compact' }> = ({ variant = 'full' }) => {
  const { cms, navigate } = useApp();
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const cleanPhone = (cms.phone || '+91 9992502807').replace(/[^0-9]/g, '');
  const waHref = `https://wa.me/${cleanPhone.startsWith('91') ? cleanPhone : '91' + cleanPhone}`;

  if (variant === 'compact') {
    return (
      <footer id="contact" className="bg-footer-parchment text-on-footer-parchment border-t-4 border-accent-gold">
        <div className="max-w-7xl mx-auto px-page-margin py-gutter-xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-gutter-md">
          <div className="flex items-center gap-gutter-sm">
            <SafeImage
              src={IMAGES.logo}
              alt="RM-Vidya Emblem"
              fallbackIcon="school"
              className="w-12 h-12 rounded-full object-cover border border-accent-gold shrink-0"
            />
            <div>
              <p className="font-headline text-title-md text-accent-gold">{cms.siteName}</p>
              <p className="font-body text-body-sm text-on-footer-parchment">
                {cms.address} • {cms.phone}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-gutter-md font-label text-label-sm">
            <button
              type="button"
              onClick={() => navigate('/register')}
              className="underline hover:text-accent-gold"
            >
              Candidate Registration
            </button>
            <button
              type="button"
              onClick={() => navigate('/login')}
              className="underline hover:text-accent-gold"
            >
              Candidate Login
            </button>
            <button
              type="button"
              onClick={() => navigate('/admin-login')}
              className="underline hover:text-accent-gold"
            >
              Admin Login
            </button>
          </div>
        </div>
      </footer>
    );
  }

  return (
    <footer id="contact" className="bg-footer-parchment text-on-footer-parchment border-t-4 border-accent-gold">
      <div className="max-w-7xl mx-auto px-page-margin py-gutter-xl">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-start">
          {/* Left Column: Brand, Address, Portals */}
          <div className="lg:col-span-4 flex flex-col gap-gutter-md">
            <div className="flex items-center gap-gutter-sm">
              <SafeImage
                src={IMAGES.logo}
                alt="RM-Vidya Emblem"
                fallbackIcon="school"
                className="w-16 h-16 rounded-full object-cover border-2 border-accent-gold shadow-md shrink-0"
              />
              <div>
                <h3 className="font-headline text-headline-lg text-accent-gold leading-none">
                  {cms.siteName}
                </h3>
                <p className="font-devanagari text-label-sm font-semibold text-on-footer-parchment mt-1">
                  ज्ञान से नई उड़ान
                </p>
                <p className="font-label text-label-sm text-accent-gold mb-1">
                  Computer, Steno &amp; Typing Portal
                </p>
                <p className="font-body text-body-sm text-on-footer-parchment">
                  A leading comprehensive online platform for Computer &amp; shorthand learning,
                  dictation, and typing, integrated with traditional wisdom for professional growth.
                </p>
              </div>
            </div>

            <div className="flex flex-col gap-gutter-xs text-body-sm">
              <p>
                <span className="font-bold">Address:</span> {cms.address}
              </p>
              <p className="tabular-nums">
                <span className="font-bold">Phone:</span> {cms.phone}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-gutter-md text-label-sm font-label">
              <button
                type="button"
                onClick={() => navigate('/login')}
                className="underline hover:text-accent-gold"
              >
                Login / Register
              </button>
              <button
                type="button"
                onClick={() => navigate('/admin-login')}
                className="underline hover:text-accent-gold"
              >
                Admin / Login
              </button>
            </div>
          </div>

          {/* Center Column: Feedback Form */}
          <div className="lg:col-span-5">
            <h3 className="font-headline text-title-lg text-on-footer-parchment mb-gutter-sm">
              Feedback Form
            </h3>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                setSubmitted(true);
                setName('');
                setPhone('');
                setEmail('');
                setMessage('');
              }}
              className="flex flex-col gap-gutter-sm"
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-sm">
                <label className="flex flex-col gap-gutter-xs">
                  <span className="font-label text-label-sm text-on-footer-parchment">Name</span>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Your full name"
                    className="input-3d-recessed w-full rounded-sm border border-light-outline-variant bg-light-surface-container-lowest px-3 py-1.5 font-body text-body-sm text-light-on-surface placeholder:text-light-outline focus:border-light-primary focus:outline-none focus:ring-1 focus:ring-light-primary"
                  />
                </label>

                <label className="flex flex-col gap-gutter-xs">
                  <span className="font-label text-label-sm text-on-footer-parchment">
                    WhatsApp Number
                  </span>
                  <input
                    type="tel"
                    inputMode="numeric"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="WhatsApp number"
                    className="input-3d-recessed w-full rounded-sm border border-light-outline-variant bg-light-surface-container-lowest px-3 py-1.5 font-body text-body-sm text-light-on-surface placeholder:text-light-outline focus:border-light-primary focus:outline-none focus:ring-1 focus:ring-light-primary"
                  />
                </label>
              </div>

              <label className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-sm text-on-footer-parchment">Gmail</span>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="yourname@gmail.com"
                  className="input-3d-recessed w-full rounded-sm border border-light-outline-variant bg-light-surface-container-lowest px-3 py-1.5 font-body text-body-sm text-light-on-surface placeholder:text-light-outline focus:border-light-primary focus:outline-none focus:ring-1 focus:ring-light-primary"
                />
              </label>

              <label className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-sm text-on-footer-parchment">Message</span>
                <textarea
                  rows={2}
                  required
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Share your feedback or question..."
                  className="input-3d-recessed w-full rounded-sm border border-light-outline-variant bg-light-surface-container-lowest px-3 py-1.5 font-body text-body-sm text-light-on-surface placeholder:text-light-outline focus:border-light-primary focus:outline-none focus:ring-1 focus:ring-light-primary"
                />
              </label>

              <div className="flex flex-wrap items-center gap-gutter-md">
                <button
                  type="submit"
                  className="btn-3d-gold px-5 py-2 rounded-sm text-white font-label text-label-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-gold transition-colors duration-state-change ease-state-change"
                >
                  Submit Feedback
                </button>
                {submitted && (
                  <span className="font-body text-body-sm text-accent-gold font-bold" role="status">
                    Thank you! Your feedback has been received.
                  </span>
                )}
              </div>
            </form>
          </div>

          {/* Right Column: Social Media */}
          <div className="lg:col-span-3 flex flex-col gap-gutter-sm">
            <h3 className="font-headline text-title-lg text-on-footer-parchment">Social Media</h3>
            <ul className="flex flex-col gap-gutter-sm text-body-sm">
              <li className="flex items-center gap-gutter-sm">
                <span className="material-symbols-outlined text-title-md text-accent-gold" aria-hidden="true">
                  public
                </span>
                <button
                  type="button"
                  onClick={() => navigate('/')}
                  className="hover:underline font-label text-label-sm"
                >
                  @rm-vidya
                </button>
              </li>
              <li className="flex items-center gap-gutter-sm">
                <span className="material-symbols-outlined text-title-md text-accent-gold" aria-hidden="true">
                  play_circle
                </span>
                <button
                  type="button"
                  onClick={() => navigate('/', { sectionId: 'guidance' })}
                  className="hover:underline font-label text-label-sm"
                >
                  /RM-Vidya
                </button>
              </li>
              <li className="flex items-center gap-gutter-sm">
                <svg className="w-5 h-5 fill-whatsapp shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M12.031 2c-5.516 0-9.969 4.453-9.969 9.969 0 1.766.469 3.484 1.344 5l-1.406 5.156 5.281-1.375c1.469.797 3.109 1.219 4.75 1.219 5.516 0 9.969-4.453 9.969-9.969S17.547 2 12.031 2zm5.813 14.125c-.25.703-1.438 1.344-2 1.422-.516.078-1.172.109-1.891-.125-.438-.141-1-.328-1.719-.641-3.016-1.297-4.984-4.328-5.141-4.531-.141-.203-1.219-1.625-1.219-3.109s.766-2.203 1.047-2.5c.266-.297.594-.375.797-.375.188 0 .391 0 .563.016.172.016.406-.078.641.484.25.578.828 2.016.906 2.156.078.156.125.328.016.531-.094.203-.156.328-.297.5-.156.172-.313.391-.453.516-.156.156-.313.313-.125.625.188.313.813 1.344 1.75 2.172 1.203 1.078 2.219 1.406 2.531 1.563.313.156.5.125.688-.078.188-.219.797-.938 1.016-1.25.203-.313.422-.266.703-.156.297.109 1.844.875 2.156 1.031.313.156.516.234.594.359.078.141.078.797-.172 1.5z" />
                </svg>
                <a
                  href={waHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:underline font-label text-label-sm"
                >
                  {cms.phone}
                </a>
              </li>
            </ul>
            <div className="pt-gutter-xs">
              <button
                type="button"
                onClick={() => navigate('/', { sectionId: 'guidance' })}
                className="btn-3d-gold inline-flex items-center gap-gutter-xs px-4 py-2 rounded-sm text-white font-label text-label-sm transition-colors duration-state-change ease-state-change"
              >
                <span className="material-symbols-outlined text-body-md" aria-hidden="true">
                  smart_display
                </span>
                <span>RM-Vidya YouTube Channel</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
};
