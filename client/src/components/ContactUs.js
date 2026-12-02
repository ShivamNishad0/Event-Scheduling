import React, { useState } from 'react';
import Footer from './Footer';

const ContactUs = () => {
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    setSubmitted(true);
  };

  const inputClass =
    'w-full px-3.5 py-2.5 rounded-xl bg-zinc-950 border border-zinc-800 text-sm text-white placeholder-zinc-500 focus:outline-none focus:border-amber-400 transition-colors';

  return (
    <div className="min-h-screen flex flex-col bg-zinc-950 text-zinc-100">
      <main className="flex-1 flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-lg bg-zinc-900/80 border border-zinc-800 rounded-2xl p-6 sm:p-8 shadow-2xl">
          <h1 className="text-2xl font-extrabold text-white tracking-tight text-left mb-1">
            Contact Us
          </h1>
          <p className="text-sm text-zinc-400 text-left mb-6">
            Have questions or feedback? Send us a message below.
          </p>

          {submitted ? (
            <div className="px-4 py-6 rounded-xl bg-amber-400/10 border border-amber-400/30 text-amber-300 text-sm text-center">
              Thank you for reaching out! We&apos;ll get back to you soon.
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="text-left">
                <label htmlFor="name" className="block text-xs font-semibold uppercase tracking-wider text-zinc-400 mb-1.5">
                  Name
                </label>
                <input id="name" name="name" type="text" required placeholder="Your name" className={inputClass} />
              </div>

              <div className="text-left">
                <label htmlFor="email" className="block text-xs font-semibold uppercase tracking-wider text-zinc-400 mb-1.5">
                  Email
                </label>
                <input id="email" name="email" type="email" required placeholder="you@example.com" className={inputClass} />
              </div>

              <div className="text-left">
                <label htmlFor="message" className="block text-xs font-semibold uppercase tracking-wider text-zinc-400 mb-1.5">
                  Message
                </label>
                <textarea id="message" name="message" rows="4" required placeholder="How can we help?" className={inputClass} />
              </div>

              <div className="pt-2 flex justify-end">
                <button
                  type="submit"
                  className="px-6 py-2.5 rounded-xl bg-amber-400 text-zinc-950 font-semibold text-sm hover:bg-amber-300 transition-colors cursor-pointer"
                >
                  Send Message
                </button>
              </div>
            </form>
          )}
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default ContactUs;
