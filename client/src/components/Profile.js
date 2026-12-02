import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import api from '../api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import Footer from './Footer';

const Profile = () => {
  const [createdEvents, setCreatedEvents] = useState([]);
  const [joinedEvents, setJoinedEvents] = useState([]);
  const [activeTab, setActiveTab] = useState('created');
  const [loading, setLoading] = useState(true);
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [error, setError] = useState('');
  const navigate = useNavigate();
  const { user } = useAuth();
  const { showToast } = useToast();

  const fetchProfileEvents = useCallback(async () => {
    try {
      const [createdRes, joinedRes] = await Promise.all([
        api.get('/api/events/created'),
        api.get('/api/events/joined'),
      ]);
      setCreatedEvents(createdRes.data);
      setJoinedEvents(joinedRes.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to fetch events');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchProfileEvents();
  }, [fetchProfileEvents]);

  const handleLeaveJoined = async (e, eventId) => {
    e.stopPropagation();
    try {
      await api.post(`/api/events/${eventId}/leave`);
      setJoinedEvents((prev) => prev.filter((ev) => ev.id !== eventId));
      showToast('Left event successfully', 'info');
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to leave event', 'error');
    }
  };

  const handleSeeAttendees = async (event) => {
    if (Array.isArray(event.attendees)) {
      setSelectedEvent({
        id: event.id,
        title: event.title,
        attendees: event.attendees,
      });
      return;
    }

    try {
      const response = await api.get(`/api/events/${event.id}/attendees`);
      setSelectedEvent({
        id: event.id,
        title: response.data.title,
        attendees: response.data.attendees,
      });
    } catch (err) {
      showToast('Failed to load attendee details', 'error');
    }
  };

  const handleExport = () => {
    if (!selectedEvent?.attendees?.length) {
      showToast('No attendees to export.', 'info');
      return;
    }
    const csvHeader = 'S.No.,Name,Email\n';
    const csvRows = selectedEvent.attendees
      .map((attendee, index) => `"${index + 1}","${attendee.name}","${attendee.email}"`)
      .join('\n');
    const csvContent = 'data:text/csv;charset=utf-8,' + csvHeader + csvRows;
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    const sanitizedTitle = selectedEvent.title.replace(/[^a-zA-Z0-9]/g, '_');
    link.setAttribute('download', `Attendees of ${sanitizedTitle}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    showToast('CSV exported!', 'success');
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-zinc-950 flex items-center justify-center text-zinc-400">
        <i className="fa-solid fa-circle-notch fa-spin text-amber-400 text-xl mr-3" />
        Loading profile...
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-zinc-950 flex items-center justify-center px-4">
        <div className="bg-red-500/10 border border-red-500/30 text-red-400 px-6 py-4 rounded-xl">
          {error}
        </div>
      </div>
    );
  }

  const displayedEvents = activeTab === 'created' ? createdEvents : joinedEvents;

  return (
    <div className="min-h-screen flex flex-col bg-zinc-950 text-zinc-100">
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Profile Header Card */}
        <div className="bg-zinc-900/80 border border-zinc-800 rounded-2xl p-6 sm:p-8 mb-8 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
          <div className="flex items-center gap-4 text-left">
            <div className="w-16 h-16 rounded-2xl bg-amber-400/15 border border-amber-400/30 text-amber-400 flex items-center justify-center text-2xl font-extrabold shrink-0">
              {user?.name?.charAt(0).toUpperCase() || 'U'}
            </div>
            <div>
              <h1 className="text-2xl font-extrabold text-white tracking-tight">{user?.name}</h1>
              <p className="text-sm text-zinc-400">{user?.email}</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="px-4 py-2 rounded-xl bg-zinc-950 border border-zinc-800 text-center">
              <div className="text-lg font-bold text-amber-400">{createdEvents.length}</div>
              <div className="text-xs text-zinc-400">Created</div>
            </div>
            <div className="px-4 py-2 rounded-xl bg-zinc-950 border border-zinc-800 text-center">
              <div className="text-lg font-bold text-emerald-400">{joinedEvents.length}</div>
              <div className="text-xs text-zinc-400">Joined</div>
            </div>
            <Link
              to="/create-event"
              className="px-4 py-2.5 rounded-xl bg-amber-400 text-zinc-950 font-semibold text-sm hover:bg-amber-300 transition-colors inline-flex items-center gap-2"
            >
              <i className="fa-solid fa-plus text-xs" />
              New Event
            </Link>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex items-center gap-2 mb-6 border-b border-zinc-800 pb-3">
          <button
            type="button"
            onClick={() => setActiveTab('created')}
            className={`px-4 py-2 rounded-xl text-sm font-semibold transition-colors cursor-pointer ${
              activeTab === 'created'
                ? 'bg-amber-400 text-zinc-950'
                : 'bg-zinc-900 text-zinc-400 hover:text-white'
            }`}
          >
            Created Events ({createdEvents.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('joined')}
            className={`px-4 py-2 rounded-xl text-sm font-semibold transition-colors cursor-pointer ${
              activeTab === 'joined'
                ? 'bg-amber-400 text-zinc-950'
                : 'bg-zinc-900 text-zinc-400 hover:text-white'
            }`}
          >
            Joined Events ({joinedEvents.length})
          </button>
        </div>

        {displayedEvents.length === 0 ? (
          <div className="text-center py-16 bg-zinc-900/40 border border-zinc-800/80 rounded-2xl">
            <i className="fa-regular fa-calendar-plus text-4xl text-zinc-600 mb-3" />
            <p className="text-zinc-300 font-medium">
              {activeTab === 'created'
                ? "You haven't created any events yet."
                : "You haven't joined any events yet."}
            </p>
            <Link
              to={activeTab === 'created' ? '/create-event' : '/'}
              className="inline-block mt-4 px-5 py-2 rounded-xl bg-amber-400 text-zinc-950 font-semibold text-sm hover:bg-amber-300 transition-colors"
            >
              {activeTab === 'created' ? 'Create Your First Event' : 'Browse Events'}
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {displayedEvents.map((event) => {
              const description = event.description || '';
              return (
                <div
                  key={event.id}
                  onClick={() => navigate(`/events/${event.id}`)}
                  className="bg-zinc-900/80 border border-zinc-800 hover:border-amber-400/50 rounded-2xl p-6 flex flex-col justify-between cursor-pointer transition-all hover:-translate-y-1"
                >
                  <div className="text-left">
                    <div className="flex items-center justify-between gap-2 mb-3">
                      <span className="px-2.5 py-1 rounded-lg bg-amber-400/10 text-amber-400 text-xs font-medium border border-amber-400/20">
                        {new Date(event.date).toLocaleDateString()}
                      </span>
                      <span className="px-2.5 py-1 rounded-lg bg-zinc-800 text-zinc-300 text-xs font-medium">
                        <i className="fa-solid fa-users mr-1.5 text-zinc-400" />
                        {event.attendee_count}
                      </span>
                    </div>

                    <h3 className="text-lg font-bold text-white mb-2">{event.title}</h3>
                    <p className="text-sm text-zinc-400 mb-4">
                      {description.length > 85 ? `${description.slice(0, 85)}...` : description}
                    </p>

                    <div className="space-y-1 text-xs text-zinc-400 mb-5">
                      <div>
                        <i className="fa-regular fa-clock text-zinc-500 mr-2" />
                        {event.time}
                      </div>
                      <div>
                        <i className="fa-solid fa-location-dot text-zinc-500 mr-2" />
                        {event.location || 'TBA'}
                      </div>
                    </div>
                  </div>

                  {activeTab === 'created' ? (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleSeeAttendees(event);
                      }}
                      className="w-full py-2 px-4 rounded-xl bg-zinc-800 hover:bg-amber-400 text-zinc-200 hover:text-zinc-950 font-semibold text-sm border border-zinc-700 hover:border-amber-400 transition-colors cursor-pointer"
                    >
                      View Attendees ({event.attendee_count})
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={(e) => handleLeaveJoined(e, event.id)}
                      className="w-full py-2 px-4 rounded-xl bg-zinc-800 hover:bg-red-500/20 text-zinc-200 hover:text-red-300 font-semibold text-sm border border-zinc-700 hover:border-red-500/40 transition-colors cursor-pointer"
                    >
                      Leave Event
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        )}

        {/* Responsive Attendee Modal */}
        {selectedEvent && (
          <div
            onClick={() => setSelectedEvent(null)}
            className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6 w-full max-w-lg shadow-2xl text-left"
            >
              <div className="flex items-start justify-between gap-4 mb-4">
                <div>
                  <h2 className="text-lg font-bold text-white">Attendee List</h2>
                  <p className="text-sm text-zinc-400">{selectedEvent.title}</p>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedEvent(null)}
                  aria-label="Close modal"
                  className="w-8 h-8 rounded-lg bg-zinc-800 text-zinc-400 hover:text-white flex items-center justify-center cursor-pointer"
                >
                  <i className="fa-solid fa-xmark" />
                </button>
              </div>

              {selectedEvent.attendees.length === 0 ? (
                <p className="text-sm text-zinc-400 py-6 text-center">No attendees yet.</p>
              ) : (
                <div className="max-h-64 overflow-y-auto border border-zinc-800 rounded-xl">
                  <table className="w-full text-sm text-left">
                    <thead className="bg-zinc-950 text-xs uppercase text-amber-400 sticky top-0">
                      <tr>
                        <th className="px-4 py-2.5">#</th>
                        <th className="px-4 py-2.5">Name</th>
                        <th className="px-4 py-2.5">Email</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-zinc-800">
                      {selectedEvent.attendees.map((attendee, index) => (
                        <tr key={attendee.id || index} className="hover:bg-zinc-800/40">
                          <td className="px-4 py-2.5 text-zinc-400">{index + 1}</td>
                          <td className="px-4 py-2.5 font-medium text-white">{attendee.name}</td>
                          <td className="px-4 py-2.5 text-zinc-300">{attendee.email}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              <div className="mt-5 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setSelectedEvent(null)}
                  className="px-4 py-2 rounded-xl text-sm font-medium bg-zinc-800 text-zinc-300 hover:bg-zinc-700 cursor-pointer"
                >
                  Close
                </button>
                <button
                  type="button"
                  onClick={handleExport}
                  className="px-4 py-2 rounded-xl text-sm font-semibold bg-amber-400 text-zinc-950 hover:bg-amber-300 cursor-pointer inline-flex items-center gap-2"
                >
                  <i className="fa-solid fa-download text-xs" />
                  Export CSV
                </button>
              </div>
            </div>
          </div>
        )}
      </main>
      <Footer />
    </div>
  );
};

export default Profile;
