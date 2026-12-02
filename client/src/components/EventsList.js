import React, { useState, useEffect, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Slider from 'react-slick';
import api from '../api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

import pic1 from '../assets/images/pic1.jpg';
import pic2 from '../assets/images/pic2.jpg';
import pic3 from '../assets/images/pic3.jpg';
import pic4 from '../assets/images/pic4.jpg';
import Footer from './Footer';

const SLIDER_IMAGES = [pic1, pic2, pic3, pic4];
const CATEGORIES = ['All', 'General', 'Tech', 'Workshop', 'Meetup', 'Social', 'Sports'];
const FILTER_OPTIONS = [
  { value: 'all', label: 'All' },
  { value: 'upcoming', label: 'Upcoming' },
  { value: 'past', label: 'Past' },
];

const SLIDER_SETTINGS = {
  dots: true,
  infinite: true,
  speed: 500,
  slidesToShow: 1,
  slidesToScroll: 1,
  autoplay: true,
  autoplaySpeed: 3500,
  arrows: false,
};

const EventsList = () => {
  const [events, setEvents] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [filterType, setFilterType] = useState('all');

  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const { showToast } = useToast();

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchTerm);
      setPage(1);
    }, 250);
    return () => clearTimeout(timer);
  }, [searchTerm]);

  const fetchEvents = useCallback(async () => {
    setLoading(true);
    try {
      const response = await api.get('/api/events', {
        params: {
          search: debouncedSearch,
          category,
          filter: filterType,
          page,
          limit: 9,
        },
      });
      setEvents(response.data.events || []);
      setTotal(response.data.total || 0);
      setTotalPages(response.data.totalPages || 1);
      setError('');
    } catch (err) {
      setError('Failed to fetch events');
    } finally {
      setLoading(false);
    }
  }, [debouncedSearch, category, filterType, page]);

  useEffect(() => {
    fetchEvents();
  }, [fetchEvents]);

  const handleRsvp = async (eventId, isJoined) => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }

    const action = isJoined ? 'leave' : 'join';
    const delta = isJoined ? -1 : 1;

    try {
      await api.post(`/api/events/${eventId}/${action}`);
      setEvents((prev) =>
        prev.map((ev) =>
          ev.id === eventId
            ? {
                ...ev,
                is_joined: !isJoined,
                attendee_count: Math.max(0, Number(ev.attendee_count || 0) + delta),
              }
            : ev
        )
      );
      showToast(
        isJoined ? 'You left the event' : 'Joined event successfully!',
        isJoined ? 'info' : 'success'
      );
    } catch (err) {
      showToast(err.response?.data?.message || `Failed to ${action} event`, 'error');
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-zinc-950 text-zinc-100">
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {/* Hero Carousel */}
        <div className="relative rounded-2xl overflow-hidden border border-zinc-800/80 shadow-2xl mb-10">
          <Slider {...SLIDER_SETTINGS}>
            {SLIDER_IMAGES.map((img, index) => (
              <div key={index} className="relative h-64 sm:h-80 md:h-[380px]">
                <img
                  src={img}
                  alt={`Slide ${index + 1}`}
                  loading={index === 0 ? 'eager' : 'lazy'}
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-zinc-950 via-zinc-950/40 to-transparent" />
              </div>
            ))}
          </Slider>
          <div className="absolute bottom-8 left-6 sm:left-10 right-6 pointer-events-none text-left">
            <span className="inline-block px-3 py-1 rounded-full text-xs font-semibold uppercase tracking-wider bg-amber-400/20 text-amber-300 border border-amber-400/30 mb-2">
              Discover &amp; Connect
            </span>
            <h1 className="text-2xl sm:text-4xl font-extrabold text-white tracking-tight">
              Find Your Next Experience
            </h1>
            <p className="text-sm sm:text-base text-zinc-300 mt-1 max-w-xl">
              Browse upcoming meetups, workshops, and community gatherings or host your own.
            </p>
          </div>
        </div>

        {/* Header + Search & Time Filter */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-5">
          <div className="flex items-center gap-3">
            <h2 className="text-2xl font-bold text-white tracking-tight">Events</h2>
            <span className="px-2.5 py-0.5 text-xs font-semibold rounded-full bg-zinc-800 text-amber-400 border border-zinc-700">
              {total}
            </span>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            <div className="relative">
              <i className="fa-solid fa-magnifying-glass absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-500 text-sm" />
              <input
                type="text"
                placeholder="Search title or location..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full sm:w-64 pl-10 pr-4 py-2 rounded-xl bg-zinc-900 border border-zinc-800 text-sm text-white placeholder-zinc-500 focus:outline-none focus:border-amber-400 transition-colors"
              />
            </div>

            <div className="inline-flex rounded-xl bg-zinc-900 p-1 border border-zinc-800">
              {FILTER_OPTIONS.map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => {
                    setFilterType(opt.value);
                    setPage(1);
                  }}
                  className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                    filterType === opt.value
                      ? 'bg-amber-400 text-zinc-950 shadow-sm'
                      : 'text-zinc-400 hover:text-white'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Category Filter Chips */}
        <div className="flex items-center gap-2 overflow-x-auto pb-2 mb-6">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => {
                setCategory(cat);
                setPage(1);
              }}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap border transition-colors cursor-pointer ${
                category === cat
                  ? 'bg-amber-400/15 text-amber-300 border-amber-400/40'
                  : 'bg-zinc-900 text-zinc-400 border-zinc-800 hover:text-white hover:border-zinc-700'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="py-16 flex items-center justify-center text-zinc-400">
            <i className="fa-solid fa-circle-notch fa-spin text-amber-400 text-xl mr-3" />
            Loading events...
          </div>
        ) : error ? (
          <div className="bg-red-500/10 border border-red-500/30 text-red-400 px-6 py-4 rounded-xl text-center">
            {error}
          </div>
        ) : events.length > 0 ? (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {events.map((event) => {
                const description = event.description || '';
                const formattedDate = new Date(event.date).toLocaleDateString(undefined, {
                  month: 'short',
                  day: 'numeric',
                  year: 'numeric',
                });
                const isFull =
                  event.max_attendees !== null &&
                  event.max_attendees !== undefined &&
                  event.attendee_count >= event.max_attendees;

                return (
                  <div
                    key={event.id}
                    className="group bg-zinc-900/80 border border-zinc-800/90 hover:border-amber-400/50 rounded-2xl overflow-hidden flex flex-col justify-between transition-all duration-200 hover:-translate-y-1 hover:shadow-xl hover:shadow-amber-400/5"
                  >
                    <div>
                      {event.cover_image && (
                        <div className="h-40 w-full overflow-hidden bg-zinc-950">
                          <img
                            src={event.cover_image}
                            alt={event.title}
                            loading="lazy"
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                          />
                        </div>
                      )}

                      <div className="p-6">
                        <div className="flex items-center justify-between gap-2 mb-3 flex-wrap">
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-amber-400/10 text-amber-400 text-xs font-medium border border-amber-400/20">
                            <i className="fa-regular fa-calendar" />
                            {formattedDate}
                          </span>
                          <div className="flex items-center gap-1.5">
                            {event.category && (
                              <span className="px-2.5 py-1 rounded-lg bg-zinc-800 text-zinc-300 text-xs font-medium">
                                {event.category}
                              </span>
                            )}
                            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-zinc-800 text-zinc-300 text-xs font-medium">
                              <i className="fa-solid fa-users text-zinc-400" />
                              {event.attendee_count}
                              {event.max_attendees ? `/${event.max_attendees}` : ''}
                            </span>
                          </div>
                        </div>

                        <h3 className="text-lg font-bold text-white group-hover:text-amber-400 transition-colors mb-2 text-left">
                          {event.title}
                        </h3>

                        <p className="text-sm text-zinc-400 leading-relaxed mb-4 text-left">
                          {description.length > 90 ? `${description.slice(0, 90)}...` : description}
                        </p>

                        <div className="space-y-1.5 text-xs text-zinc-400 text-left">
                          <div className="flex items-center gap-2">
                            <i className="fa-regular fa-clock text-zinc-500 w-4" />
                            <span>{event.time}</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <i className="fa-solid fa-location-dot text-zinc-500 w-4" />
                            <span className="truncate">{event.location || 'TBA'}</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <i className="fa-regular fa-user text-zinc-500 w-4" />
                            <span>Hosted by {event.creator_name}</span>
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="px-6 py-4 border-t border-zinc-800/80 flex items-center justify-between gap-3">
                      <Link
                        to={`/events/${event.id}`}
                        className="text-sm font-medium text-amber-400 hover:text-amber-300 transition-colors inline-flex items-center gap-1"
                      >
                        View Details
                        <i className="fa-solid fa-arrow-right text-xs" />
                      </Link>

                      {event.is_joined ? (
                        <button
                          type="button"
                          onClick={() => handleRsvp(event.id, true)}
                          className="px-3.5 py-1.5 rounded-lg text-xs font-semibold bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 hover:bg-red-500/20 hover:text-red-300 hover:border-red-500/40 transition-colors cursor-pointer"
                        >
                          <i className="fa-solid fa-check mr-1.5" />
                          Joined
                        </button>
                      ) : (
                        <button
                          type="button"
                          disabled={isFull}
                          onClick={() => handleRsvp(event.id, false)}
                          className="px-4 py-1.5 rounded-lg text-xs font-semibold bg-amber-400 text-zinc-950 hover:bg-amber-300 transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          {isFull ? 'Full' : 'Join'}
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="mt-10 flex items-center justify-center gap-3">
                <button
                  type="button"
                  disabled={page <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  className="px-4 py-2 rounded-xl text-sm font-medium bg-zinc-900 border border-zinc-800 text-zinc-300 hover:text-white disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
                >
                  Previous
                </button>
                <span className="text-sm text-zinc-400">
                  Page <strong className="text-white">{page}</strong> of{' '}
                  <strong className="text-white">{totalPages}</strong>
                </span>
                <button
                  type="button"
                  disabled={page >= totalPages}
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  className="px-4 py-2 rounded-xl text-sm font-medium bg-zinc-900 border border-zinc-800 text-zinc-300 hover:text-white disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
                >
                  Next
                </button>
              </div>
            )}
          </>
        ) : (
          <div className="text-center py-16 bg-zinc-900/40 border border-zinc-800/80 rounded-2xl">
            <i className="fa-regular fa-calendar-xmark text-4xl text-zinc-600 mb-3" />
            <p className="text-zinc-400 font-medium">No events found</p>
            <p className="text-zinc-500 text-sm mt-1">Try adjusting your search or filter criteria.</p>
          </div>
        )}
      </main>
      <Footer />
    </div>
  );
};

export default EventsList;
