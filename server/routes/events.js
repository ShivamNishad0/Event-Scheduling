const express = require('express');
const pool = require('../db');
const auth = require('../middleware/auth');

const { optionalAuth } = auth;
const router = express.Router();

const parseEventInput = (body) => {
  const maxVal =
    body.max_attendees === '' || body.max_attendees === null || body.max_attendees === undefined
      ? null
      : Number(body.max_attendees);

  return {
    title: body.title,
    description: body.description || '',
    date: body.date,
    time: body.time,
    location: body.location || '',
    category: body.category || 'General',
    max_attendees: Number.isFinite(maxVal) && maxVal > 0 ? maxVal : null,
    cover_image: body.cover_image ? body.cover_image.trim() : null,
  };
};

// Get all events (supports search, category, filter, pagination, and is_joined)
router.get('/', optionalAuth, async (req, res) => {
  try {
    const userId = req.user?.id || null;
    const search = (req.query.search || '').trim();
    const category = (req.query.category || '').trim();
    const filter = (req.query.filter || 'all').trim();
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.min(50, Math.max(1, parseInt(req.query.limit, 10) || 9));
    const offset = (page - 1) * limit;

    const conditions = [];
    const params = [userId];

    if (search) {
      params.push(`%${search}%`);
      conditions.push(`(e.title ILIKE $${params.length} OR e.location ILIKE $${params.length})`);
    }

    if (category && category !== 'All') {
      params.push(category);
      conditions.push(`e.category = $${params.length}`);
    }

    if (filter === 'upcoming') {
      conditions.push(`e.date >= CURRENT_DATE`);
    } else if (filter === 'past') {
      conditions.push(`e.date < CURRENT_DATE`);
    }

    const whereClause = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';

    const countQuery = `SELECT COUNT(*)::int AS total FROM events e ${whereClause}`;
    const countParams = params.slice(1); // countQuery doesn't use $1 (userId)
    const countWhere = conditions.length
      ? `WHERE ${conditions.join(' AND ').replace(/\$(\d+)/g, (_, n) => `$${Number(n) - 1}`)}`
      : '';

    params.push(limit, offset);
    const limitIdx = params.length - 1;
    const offsetIdx = params.length;

    const [eventsResult, countResult] = await Promise.all([
      pool.query(
        `
        SELECT e.*, u.name AS creator_name,
               COUNT(ea.id)::int AS attendee_count,
               BOOL_OR(ea.user_id = $1) AS is_joined
        FROM events e
        JOIN users u ON e.created_by = u.id
        LEFT JOIN event_attendees ea ON ea.event_id = e.id
        ${whereClause}
        GROUP BY e.id, u.name
        ORDER BY e.date, e.time
        LIMIT $${limitIdx} OFFSET $${offsetIdx}
        `,
        params
      ),
      pool.query(`SELECT COUNT(*)::int AS total FROM events e ${countWhere}`, countParams),
    ]);

    const total = countResult.rows[0].total;
    res.json({
      events: eventsResult.rows.map((row) => ({ ...row, is_joined: Boolean(row.is_joined) })),
      total,
      page,
      totalPages: Math.max(1, Math.ceil(total / limit)),
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get events joined by the logged-in user (protected)
router.get('/joined', auth, async (req, res) => {
  try {
    const result = await pool.query(
      `
      SELECT e.*, u.name AS creator_name,
             (SELECT COUNT(*)::int FROM event_attendees ea2 WHERE ea2.event_id = e.id) AS attendee_count,
             true AS is_joined
      FROM event_attendees ea
      JOIN events e ON ea.event_id = e.id
      JOIN users u ON e.created_by = u.id
      WHERE ea.user_id = $1
      ORDER BY e.date, e.time
      `,
      [req.user.id]
    );
    res.json(result.rows);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get events created by the logged-in user with attendees (protected)
router.get('/created', auth, async (req, res) => {
  try {
    const events = await pool.query(
      `
      SELECT e.*, u.name AS creator_name,
             COUNT(ea.id)::int AS attendee_count,
             COALESCE(
               json_agg(
                 json_build_object('id', a.id, 'name', a.name, 'email', a.email)
               ) FILTER (WHERE a.id IS NOT NULL),
               '[]'
             ) AS attendees
      FROM events e
      JOIN users u ON e.created_by = u.id
      LEFT JOIN event_attendees ea ON ea.event_id = e.id
      LEFT JOIN users a ON ea.user_id = a.id
      WHERE e.created_by = $1
      GROUP BY e.id, u.name
      ORDER BY e.date, e.time
      `,
      [req.user.id]
    );

    res.json(events.rows);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

const updateEvent = async (req, res) => {
  const { title, description, date, time, location, category, max_attendees, cover_image } =
    parseEventInput(req.body);

  try {
    const event = await pool.query('SELECT created_by FROM events WHERE id = $1', [req.params.id]);
    if (event.rows.length === 0) {
      return res.status(404).json({ message: 'Event not found' });
    }

    if (event.rows[0].created_by !== req.user.id) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    const updatedEvent = await pool.query(
      `UPDATE events
       SET title = $1, description = $2, date = $3, time = $4, location = $5,
           category = $6, max_attendees = $7, cover_image = $8
       WHERE id = $9 RETURNING *`,
      [title, description, date, time, location, category, max_attendees, cover_image, req.params.id]
    );
    res.json(updatedEvent.rows[0]);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};

const deleteEvent = async (req, res) => {
  try {
    const event = await pool.query('SELECT created_by FROM events WHERE id = $1', [req.params.id]);
    if (event.rows.length === 0) {
      return res.status(404).json({ message: 'Event not found' });
    }

    if (event.rows[0].created_by !== req.user.id) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    await pool.query('DELETE FROM events WHERE id = $1', [req.params.id]);
    res.json({ message: 'Event deleted' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};

router.put('/created/:id', auth, updateEvent);
router.delete('/created/:id', auth, deleteEvent);

// Download .ics calendar file for an event
router.get('/:id/ics', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM events WHERE id = $1', [req.params.id]);
    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Event not found' });
    }

    const ev = result.rows[0];
    const dateStr = new Date(ev.date).toISOString().slice(0, 10).replace(/-/g, '');
    const timeStr = (ev.time || '09:00:00').slice(0, 8).replace(/:/g, '').padEnd(6, '0');
    const startUtc = `${dateStr}T${timeStr}`;
    const endHour = String((parseInt(timeStr.slice(0, 2), 10) + 1) % 24).padStart(2, '0');
    const endUtc = `${dateStr}T${endHour}${timeStr.slice(2)}`;

    const escapeIcs = (str) =>
      String(str || '').replace(/\\/g, '\\\\').replace(/\n/g, '\\n').replace(/,/g, '\\,').replace(/;/g, '\\;');

    const ics = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//EventScheduler//EN',
      'BEGIN:VEVENT',
      `UID:event-${ev.id}@eventscheduler`,
      `DTSTART:${startUtc}`,
      `DTEND:${endUtc}`,
      `SUMMARY:${escapeIcs(ev.title)}`,
      `DESCRIPTION:${escapeIcs(ev.description)}`,
      `LOCATION:${escapeIcs(ev.location)}`,
      'END:VEVENT',
      'END:VCALENDAR',
    ].join('\r\n');

    res.setHeader('Content-Type', 'text/calendar; charset=utf-8');
    res.setHeader('Content-Disposition', `attachment; filename="event-${ev.id}.ics"`);
    res.send(ics);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get single event with attendees
router.get('/:id', async (req, res) => {
  try {
    const [eventResult, attendeesResult] = await Promise.all([
      pool.query(
        `
        SELECT e.*, u.name AS creator_name
        FROM events e
        JOIN users u ON e.created_by = u.id
        WHERE e.id = $1
        `,
        [req.params.id]
      ),
      pool.query(
        `
        SELECT u.id, u.name, u.email, ea.joined_at
        FROM event_attendees ea
        JOIN users u ON ea.user_id = u.id
        WHERE ea.event_id = $1
        `,
        [req.params.id]
      ),
    ]);

    if (eventResult.rows.length === 0) {
      return res.status(404).json({ message: 'Event not found' });
    }

    res.json({ ...eventResult.rows[0], attendees: attendeesResult.rows });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Create event (protected)
router.post('/', auth, async (req, res) => {
  const { title, description, date, time, location, category, max_attendees, cover_image } =
    parseEventInput(req.body);

  if (!title || !date || !time) {
    return res.status(400).json({ message: 'Title, date, and time are required' });
  }

  try {
    const newEvent = await pool.query(
      `INSERT INTO events (title, description, date, time, location, category, max_attendees, cover_image, created_by)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9) RETURNING *`,
      [title, description, date, time, location, category, max_attendees, cover_image, req.user.id]
    );
    res.status(201).json(newEvent.rows[0]);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

router.put('/:id', auth, updateEvent);
router.delete('/:id', auth, deleteEvent);

// Join event (protected, enforces capacity limit)
router.post('/:id/join', auth, async (req, res) => {
  try {
    const capacityCheck = await pool.query(
      `SELECT e.max_attendees, COUNT(ea.id)::int AS attendee_count
       FROM events e
       LEFT JOIN event_attendees ea ON ea.event_id = e.id
       WHERE e.id = $1
       GROUP BY e.id`,
      [req.params.id]
    );

    if (capacityCheck.rows.length === 0) {
      return res.status(404).json({ message: 'Event not found' });
    }

    const { max_attendees, attendee_count } = capacityCheck.rows[0];
    if (max_attendees !== null && attendee_count >= max_attendees) {
      return res.status(400).json({ message: 'Event is full' });
    }

    const result = await pool.query(
      'INSERT INTO event_attendees (event_id, user_id) VALUES ($1, $2) ON CONFLICT (event_id, user_id) DO NOTHING RETURNING id',
      [req.params.id, req.user.id]
    );

    if (result.rows.length === 0) {
      return res.status(400).json({ message: 'Already joined this event' });
    }

    res.json({ message: 'Joined event successfully' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Leave event (protected)
router.post('/:id/leave', auth, async (req, res) => {
  try {
    const [eventResult] = await Promise.all([
      pool.query('SELECT id FROM events WHERE id = $1', [req.params.id]),
      pool.query('DELETE FROM event_attendees WHERE event_id = $1 AND user_id = $2', [
        req.params.id,
        req.user.id,
      ]),
    ]);

    if (eventResult.rows.length === 0) {
      return res.status(404).json({ message: 'Event not found' });
    }

    res.json({ message: 'Left event successfully' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get attendees for an event
router.get('/:id/attendees', async (req, res) => {
  try {
    const [eventResult, attendeesResult] = await Promise.all([
      pool.query('SELECT title FROM events WHERE id = $1', [req.params.id]),
      pool.query(
        `
        SELECT u.id, u.name, u.email
        FROM event_attendees ea
        JOIN users u ON ea.user_id = u.id
        WHERE ea.event_id = $1
        `,
        [req.params.id]
      ),
    ]);

    if (eventResult.rows.length === 0) {
      return res.status(404).json({ message: 'Event not found' });
    }

    res.json({ title: eventResult.rows[0].title, attendees: attendeesResult.rows });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
