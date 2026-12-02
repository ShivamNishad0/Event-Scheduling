import React, { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import api from '../api';
import { useToast } from '../context/ToastContext';
import Footer from './Footer';

const CATEGORIES = ['General', 'Tech', 'Workshop', 'Meetup', 'Social', 'Sports'];

const EditEvent = () => {
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    date: '',
    time: '',
    location: '',
    category: 'General',
    max_attendees: '',
    cover_image: '',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const { id } = useParams();
  const navigate = useNavigate();
  const { showToast } = useToast();

  const fetchEvent = useCallback(async () => {
    try {
      const response = await api.get(`/api/events/${id}`);
      const event = response.data;
      setFormData({
        title: event.title || '',
        description: event.description || '',
        date: event.date ? event.date.split('T')[0] : '',
        time: event.time || '',
        location: event.location || '',
        category: event.category || 'General',
        max_attendees: event.max_attendees ?? '',
        cover_image: event.cover_image || '',
      });
    } catch (err) {
      setError('Failed to fetch event');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchEvent();
  }, [fetchEvent]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await api.put(`/api/events/${id}`, formData);
      showToast('Event updated successfully!', 'success');
      navigate(`/events/${id}`);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update event');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-zinc-950 flex items-center justify-center text-zinc-400">
        <i className="fa-solid fa-circle-notch fa-spin text-amber-400 text-xl mr-3" />
        Loading event...
      </div>
    );
  }

  const inputClass =
    'w-full px-3.5 py-2.5 rounded-xl bg-zinc-950 border border-zinc-800 text-sm text-white placeholder-zinc-500 focus:outline-none focus:border-amber-400 transition-colors';

  return (
    <div className="min-h-screen flex flex-col bg-zinc-950 text-zinc-100">
      <main className="flex-1 max-w-xl w-full mx-auto px-4 sm:px-6 py-10">
        <Link
          to={`/events/${id}`}
          className="inline-flex items-center gap-2 text-sm text-zinc-400 hover:text-amber-400 transition-colors mb-6"
        >
          <i className="fa-solid fa-arrow-left text-xs" />
          Back to Event
        </Link>

        <div className="bg-zinc-900/80 border border-zinc-800 rounded-2xl p-6 sm:p-8 shadow-xl">
          <h1 className="text-2xl font-extrabold text-white tracking-tight text-left mb-1">
            Edit Event
          </h1>
          <p className="text-sm text-zinc-400 text-left mb-6">
            Update the details for your event below.
          </p>

          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <div className="px-4 py-3 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 text-sm">
                {error}
              </div>
            )}

            <div className="text-left">
              <label htmlFor="title" className="block text-xs font-semibold uppercase tracking-wider text-zinc-400 mb-1.5">
                Event Title
              </label>
              <input id="title" name="title" type="text" required value={formData.title} onChange={handleChange} className={inputClass} />
            </div>

            <div className="text-left">
              <label htmlFor="description" className="block text-xs font-semibold uppercase tracking-wider text-zinc-400 mb-1.5">
                Description
              </label>
              <textarea id="description" name="description" rows="3" value={formData.description} onChange={handleChange} className={inputClass} />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="text-left">
                <label htmlFor="date" className="block text-xs font-semibold uppercase tracking-wider text-zinc-400 mb-1.5">
                  Date
                </label>
                <input id="date" name="date" type="date" required value={formData.date} onChange={handleChange} className={inputClass} />
              </div>

              <div className="text-left">
                <label htmlFor="time" className="block text-xs font-semibold uppercase tracking-wider text-zinc-400 mb-1.5">
                  Time
                </label>
                <input id="time" name="time" type="time" required value={formData.time} onChange={handleChange} className={inputClass} />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="text-left">
                <label htmlFor="category" className="block text-xs font-semibold uppercase tracking-wider text-zinc-400 mb-1.5">
                  Category
                </label>
                <select id="category" name="category" value={formData.category} onChange={handleChange} className={inputClass}>
                  {CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>

              <div className="text-left">
                <label htmlFor="max_attendees" className="block text-xs font-semibold uppercase tracking-wider text-zinc-400 mb-1.5">
                  Max Capacity (Optional)
                </label>
                <input
                  id="max_attendees"
                  name="max_attendees"
                  type="number"
                  min="1"
                  placeholder="Unlimited"
                  value={formData.max_attendees}
                  onChange={handleChange}
                  className={inputClass}
                />
              </div>
            </div>

            <div className="text-left">
              <label htmlFor="location" className="block text-xs font-semibold uppercase tracking-wider text-zinc-400 mb-1.5">
                Location
              </label>
              <input id="location" name="location" type="text" value={formData.location} onChange={handleChange} className={inputClass} />
            </div>

            <div className="text-left">
              <label htmlFor="cover_image" className="block text-xs font-semibold uppercase tracking-wider text-zinc-400 mb-1.5">
                Cover Image URL (Optional)
              </label>
              <input
                id="cover_image"
                name="cover_image"
                type="url"
                placeholder="https://example.com/banner.jpg"
                value={formData.cover_image}
                onChange={handleChange}
                className={inputClass}
              />
            </div>

            <div className="pt-2 flex items-center justify-end gap-3">
              <Link
                to={`/events/${id}`}
                className="px-4 py-2.5 rounded-xl text-sm font-medium text-zinc-300 bg-zinc-800 hover:bg-zinc-700 transition-colors"
              >
                Cancel
              </Link>
              <button
                type="submit"
                disabled={submitting}
                className="px-6 py-2.5 rounded-xl bg-amber-400 text-zinc-950 font-semibold text-sm hover:bg-amber-300 transition-colors cursor-pointer disabled:opacity-60 shadow-sm shadow-amber-400/20"
              >
                {submitting ? 'Saving...' : 'Save Changes'}
              </button>
            </div>
          </form>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default EditEvent;
