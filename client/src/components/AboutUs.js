import React from 'react';
import Footer from './Footer';

const AboutUs = () => {
  return (
    <div className="min-h-screen flex flex-col bg-zinc-950 text-zinc-100">
      <main className="flex-1 max-w-4xl w-full mx-auto px-4 sm:px-6 py-12 text-left">
        <div className="bg-zinc-900/80 border border-zinc-800 rounded-2xl p-6 sm:p-10 space-y-6">
          <div>
            <span className="inline-block px-3 py-1 rounded-full text-xs font-semibold bg-amber-400/10 text-amber-400 border border-amber-400/20 mb-3">
              About Event Scheduler
            </span>
            <h1 className="text-3xl font-extrabold text-white tracking-tight">About Us</h1>
          </div>

          <p className="text-zinc-300 leading-relaxed">
            Welcome to our Event Scheduling Application! We are dedicated to providing a seamless experience for organizing and managing events. Our platform allows users to create, join, and keep track of various events with ease.
          </p>

          <div>
            <h2 className="text-xl font-bold text-white mb-2">Our Mission</h2>
            <p className="text-zinc-300 leading-relaxed">
              Our mission is to simplify the event planning process by offering a user-friendly interface and robust features. We aim to connect people through events, fostering community engagement and collaboration.
            </p>
          </div>

          <div>
            <h2 className="text-xl font-bold text-white mb-3">Key Features</h2>
            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm text-zinc-300">
              <li className="flex items-center gap-2.5 bg-zinc-950/60 border border-zinc-800 rounded-xl p-3.5">
                <i className="fa-solid fa-check text-amber-400" />
                Create and manage events effortlessly
              </li>
              <li className="flex items-center gap-2.5 bg-zinc-950/60 border border-zinc-800 rounded-xl p-3.5">
                <i className="fa-solid fa-check text-amber-400" />
                Join events that interest you
              </li>
              <li className="flex items-center gap-2.5 bg-zinc-950/60 border border-zinc-800 rounded-xl p-3.5">
                <i className="fa-solid fa-check text-amber-400" />
                Track attendees and export CSV lists
              </li>
              <li className="flex items-center gap-2.5 bg-zinc-950/60 border border-zinc-800 rounded-xl p-3.5">
                <i className="fa-solid fa-check text-amber-400" />
                Connect with users and share details
              </li>
            </ul>
          </div>

          <p className="text-zinc-400 text-sm pt-2 border-t border-zinc-800">
            Thank you for choosing our Event Scheduling Application. We look forward to helping you make your events a success!
          </p>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default AboutUs;
