import React, { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import api from '../api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import Footer from './Footer';

const EventDetails = () => {
  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuth();
  const { showToast } = useToast();

  const fetchEvent = useCallback(async () => {
    try {
      const response = await api.get(`/api/events/${id}`);
      setEvent(response.data);
    } catch (err) {
      setError('Failed to fetch event details');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchEvent();
  }, [fetchEvent]);

  const handleDelete = async () => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }

    if (window.confirm('Are you sure you want to delete this event?')) {
      try {
        await api.delete(`/api/events/${id}`);
        showToast('Event deleted', 'info');
        navigate('/');
      } catch (err) {
        showToast(err.response?.data?.message || 'Failed to delete event', 'error');
      }
    }
  };

  const handleRsvp = async (action) => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }

    try {
      await api.post(`/api/events/${id}/${action}`);
      showToast(
        action === 'join' ? 'Joined event successfully!' : 'Left event successfully',
        action === 'join' ? 'success' : 'info'
      );
      fetchEvent();
    } catch (err) {
      showToast(err.response?.data?.message || `Failed to ${action} event`, 'error');
    }
  };

  const getGoogleCalendarUrl = () => {
    if (!event) return '#';
    const dateStr = new Date(event.date).toISOString().slice(0, 10).replace(/-/g, '');
    const timeStr = (event.time || '09:00:00').slice(0, 8).replace(/:/g, '').padEnd(6, '0');
    const start = `${dateStr}T${timeStr}`;
    const endHour = String((parseInt(timeStr.slice(0, 2), 10) + 1) % 24).padStart(2, '0');
    const end = `${dateStr}T${endHour}${timeStr.slice(2)}`;
    const params = new URLSearchParams({
      action: 'TEMPLATE',
      text: event.title,
      dates: `${start}/${end}`,
      details: event.description || '',
      location: event.location || '',
    });
    return `https://calendar.google.com/calendar/render?${params.toString()}`;
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-zinc-950 flex items-center justify-center text-zinc-400">
        <i className="fa-solid fa-circle-notch fa-spin text-amber-400 text-xl mr-3" />
        Loading event...
      </div>
    );
  }

  if (error || !event) {
    return (
      <div className="min-h-screen bg-zinc-950 flex items-center justify-center px-4">
        <div className="bg-red-500/10 border border-red-500/30 text-red-400 px-6 py-4 rounded-xl">
          {error || 'Event not found'}
        </div>
      </div>
    );
  }

  const isCreator = user?.id === event.created_by;
  const isAttendee = event.attendees.some((attendee) => attendee.id === user?.id);
  const isFull =
    event.max_attendees !== null &&
    event.max_attendees !== undefined &&
    event.attendees.length >= event.max_attendees;

  return (
    <div className="min-h-screen flex flex-col bg-zinc-950 text-zinc-100">
      <main className="flex-1 max-w-4xl w-full mx-auto px-4 sm:px-6 py-8">
        <Link
          to="/"
          className="inline-flex items-center gap-2 text-sm text-zinc-400 hover:text-amber-400 transition-colors mb-6"
        >
          <i className="fa-solid fa-arrow-left text-xs" />
          Back to Events
        </Link>

        <div className="bg-zinc-900/80 border border-zinc-800 rounded-2xl overflow-hidden shadow-xl">
          {event.cover_image && (
            <div className="h-56 sm:h-72 w-full bg-zinc-950">
              <img src={event.cover_image} alt={event.title} className="w-full h-full object-cover" />
            </div>
          )}

          <div className="p-6 sm:p-8">
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 mb-6">
              <div className="text-left">
                <div className="flex flex-wrap items-center gap-2 mb-3">
                  <span className="inline-block px-3 py-1 rounded-full text-xs font-semibold bg-amber-400/10 text-amber-400 border border-amber-400/20">
                    Hosted by {event.creator_name}
                  </span>
                  {event.category && (
                    <span className="inline-block px-3 py-1 rounded-full text-xs font-semibold bg-zinc-800 text-zinc-300">
                      {event.category}
                    </span>
                  )}
                  {event.max_attendees && (
                    <span className="inline-block px-3 py-1 rounded-full text-xs font-semibold bg-zinc-800 text-zinc-300">
                      {event.attendees.length}/{event.max_attendees} seats
                    </span>
                  )}
                </div>
                <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
                  {event.title}
                </h1>
              </div>

              <div className="flex items-center gap-3 shrink-0">
                {isCreator ? (
                  <>
                    <Link
                      to={`/edit-event/${event.id}`}
                      className="px-4 py-2 rounded-xl text-sm font-semibold bg-amber-400 text-zinc-950 hover:bg-amber-300 transition-colors inline-flex items-center gap-2"
                    >
                      <i className="fa-regular fa-pen-to-square" />
                      Edit
                    </Link>
                    <button
                      type="button"
                      onClick={handleDelete}
                      className="px-4 py-2 rounded-xl text-sm font-semibold bg-red-500/15 text-red-400 border border-red-500/30 hover:bg-red-500 hover:text-white transition-colors cursor-pointer inline-flex items-center gap-2"
                    >
                      <i className="fa-regular fa-trash-can" />
                      Delete
                    </button>
                  </>
                ) : isAttendee ? (
                  <button
                    type="button"
                    onClick={() => handleRsvp('leave')}
                    className="px-5 py-2.5 rounded-xl text-sm font-semibold bg-zinc-800 text-zinc-200 border border-zinc-700 hover:bg-red-500/20 hover:text-red-400 hover:border-red-500/40 transition-colors cursor-pointer"
                  >
                    Leave Event
                  </button>
                ) : (
                  <button
                    type="button"
                    disabled={isFull}
                    onClick={() => handleRsvp('join')}
                    className="px-5 py-2.5 rounded-xl text-sm font-semibold bg-amber-400 text-zinc-950 hover:bg-amber-300 transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {isFull ? 'Event Full' : 'Join Event'}
                  </button>
                )}
              </div>
            </div>

            <p className="text-zinc-300 leading-relaxed text-left mb-6">{event.description}</p>

            {/* Calendar Actions */}
            <div className="flex flex-wrap items-center gap-3 mb-8">
              <a
                href={getGoogleCalendarUrl()}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold bg-zinc-800 hover:bg-zinc-700 text-zinc-200 border border-zinc-700 transition-colors"
              >
                <i className="fa-brands fa-google text-amber-400" />
                Add to Google Calendar
              </a>
              <a
                href={`${process.env.REACT_APP_API_URL}/api/events/${event.id}/ics`}
                download={`event-${event.id}.ics`}
                className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold bg-zinc-800 hover:bg-zinc-700 text-zinc-200 border border-zinc-700 transition-colors"
              >
                <i className="fa-regular fa-calendar-plus text-amber-400" />
                Download .ics
              </a>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
              <div className="bg-zinc-950/70 border border-zinc-800 rounded-xl p-4 text-left">
                <div className="text-xs text-zinc-500 uppercase font-semibold mb-1">Date</div>
                <div className="text-sm font-medium text-white flex items-center gap-2">
                  <i className="fa-regular fa-calendar text-amber-400" />
                  {new Date(event.date).toLocaleDateString()}
                </div>
              </div>
              <div className="bg-zinc-950/70 border border-zinc-800 rounded-xl p-4 text-left">
                <div className="text-xs text-zinc-500 uppercase font-semibold mb-1">Time</div>
                <div className="text-sm font-medium text-white flex items-center gap-2">
                  <i className="fa-regular fa-clock text-amber-400" />
                  {event.time}
                </div>
              </div>
              <div className="bg-zinc-950/70 border border-zinc-800 rounded-xl p-4 text-left">
                <div className="text-xs text-zinc-500 uppercase font-semibold mb-1">Location</div>
                <div className="text-sm font-medium text-white flex items-center gap-2">
                  <i className="fa-solid fa-location-dot text-amber-400" />
                  {event.location || 'TBA'}
                </div>
              </div>
            </div>

            {/* Attendees */}
            <div className="pt-6 border-t border-zinc-800">
              <h2 className="text-lg font-bold text-white text-left mb-4">
                Attendees ({event.attendees.length})
              </h2>

              {event.attendees.length === 0 ? (
                <p className="text-sm text-zinc-500 text-left">
                  No attendees have joined yet. Be the first!
                </p>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {event.attendees.map((attendee) => (
                    <div
                      key={attendee.id}
                      className="flex items-center gap-3 p-3 rounded-xl bg-zinc-950/60 border border-zinc-800/80 text-left"
                    >
                      <div className="w-9 h-9 rounded-full bg-amber-400/15 border border-amber-400/30 text-amber-400 flex items-center justify-center font-bold text-sm shrink-0">
                        {attendee.name?.charAt(0).toUpperCase() || '?'}
                      </div>
                      <div className="min-w-0">
                        <div className="text-sm font-medium text-white truncate">{attendee.name}</div>
                        <div className="text-xs text-zinc-400 truncate">{attendee.email}</div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default EventDetails;
