import React from 'react';
import { Link } from 'react-router-dom';

const Footer = () => {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="mt-auto border-t border-zinc-800/80 bg-zinc-950 text-zinc-400">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-6 text-sm">
            <Link to="/About Us" className="hover:text-amber-400 transition-colors">
              About Us
            </Link>
            <Link to="/Contact Us" className="hover:text-amber-400 transition-colors">
              Contact Us
            </Link>
          </div>

          <div className="flex items-center gap-4 text-lg">
            <a
              href="https://github.com/ShivamNishad0"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="GitHub"
              className="w-9 h-9 rounded-lg bg-zinc-900 border border-zinc-800 flex items-center justify-center text-zinc-300 hover:text-white hover:border-zinc-600 transition-all"
            >
              <i className="fab fa-github" />
            </a>
            <a
              href="https://www.linkedin.com/in/sn-shivam/"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="LinkedIn"
              className="w-9 h-9 rounded-lg bg-zinc-900 border border-zinc-800 flex items-center justify-center text-zinc-300 hover:text-sky-400 hover:border-sky-400/50 transition-all"
            >
              <i className="fab fa-linkedin" />
            </a>
          </div>
        </div>

        <div className="mt-6 pt-6 border-t border-zinc-900 text-center text-xs text-zinc-500">
          &copy; {currentYear} <span className="text-zinc-300 font-semibold">Event Scheduler</span>. All rights reserved.
        </div>
      </div>
    </footer>
  );
};

export default Footer;
