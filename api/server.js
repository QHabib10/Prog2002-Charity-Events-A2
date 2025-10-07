
import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
dotenv.config();
import {pool} from './event_db.js';

const app =express();
app.use(cors());
app.use(express.json());

function mapEventRow(row) {
  return {
    id: row.id,
    name: row.name,
    shortDescription: row.short_description,
    fullDescription: row.full_description,
    eventDateTime: row.event_datetime, 
    location: row.location,
    category: row.category_name,
    categoryId: row.category_id,
    charity: row.charity_name,
    charityId: row.charity_id,
    ticketPrice: Number(row.ticket_price),
    goalAmount: Number(row.goal_amount),
    progressAmount: Number(row.progress_amount),
    imageUrl: row.image_url,
    isSuspended: Boolean(row.is_suspended)
  };
}

app.get('/api/events', async (req, res) => {
  try {
    const [rows] = await pool.query(
      `SELECT e.*, c.name AS category_name, ch.name AS charity_name
       FROM events e
       LEFT JOIN categories c ON e.category_id = c.id
       LEFT JOIN charities ch ON e.charity_id = ch.id
       WHERE e.is_suspended = 0
       ORDER BY e.event_datetime ASC`
    );

    res.json({ success: true, data: rows.map(mapEventRow) });

  } catch (err) {
    console.error('GET /api/events error', err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});


app.get('/api/categories', async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT id, name FROM categories ORDER BY name');
    res.json({ success: true, data:rows });
  } catch (err) {
    console.error('GET /api/categories error', err);
    res.status(500).json({ success: false, message:'server error' });
  }
});

app.get('/api/events/search', async (req, res) => {
  try {
    const { date, location, category } =req.query;
    const whereClauses=['e.is_suspended = 0'];
    const params=[];

    if (date) {
      whereClauses.push('DATE(e.event_datetime) = ?');
      params.push(date);
    }

    if (location) {
      whereClauses.push('e.location LIKE ?');
      params.push(`%${location}%`);
    }

    if (category) {
      if (/^\d+$/.test(category)) {
        whereClauses.push('e.category_id = ?');
        params.push(Number(category));
      } else {
        whereClauses.push('c.name LIKE ?');
        params.push(`%${category}%`);
      }
    }

    whereClauses.push('e.event_datetime >= NOW()');

    const sql = `
      SELECT e.*, c.name as category_name, ch.name as charity_name
      FROM events e
      LEFT JOIN categories c ON e.category_id = c.id
      LEFT JOIN charities ch ON e.charity_id = ch.id
      WHERE ${whereClauses.join(' AND ')}
      ORDER BY e.event_datetime ASC
    `;

    const [rows]=await pool.query(sql, params);
    res.json({ success: true, data: rows.map(mapEventRow) });
  } catch (err) {
    console.error('GET /api/events/search error', err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// app.get('/api/events/:id', async (req, res) => {
//   try {
//     const id=Number(req.params.id);
//     if (!id) return res.status(400).json({ success: false, message: 'Invalid id' });

//     const [rows]=await pool.query(
//       `SELECT e.*, c.name AS category_name, ch.name AS charity_name, 
//               ch.contact_email AS charity_email, ch.website AS charity_website
//        FROM events e
//        LEFT JOIN categories c ON e.category_id = c.id
//        LEFT JOIN charities ch ON e.charity_id = ch.id
//        WHERE e.id = ? AND e.is_suspended = 0
//        LIMIT 1`, [id]
//     );

//     if (rows.length ===0) {
//       return res.status(404).json({ success: false, message: 'Event not found or suspended' });
//     }

//     res.json({ success: true, data:mapEventRow(rows[0]) });
//   } catch (err) {
//     console.error('GET /api/events/:id error', err);
//     res.status(500).json({ success: false, message: 'server error' });
//   }
// });

























// const port = process.env.PORT || 3000;
// app.listen(port, () => {
//   console.log(`API server is running on port ${port}`);
// });


// import express from 'express';
// import cors from 'cors';
// import dotenv from 'dotenv';
// dotenv.config();
// import { pool } from './event_db.js';

// const app = express();
// app.use(cors());
// app.use(express.json());

// // Map event row to JS object
// // function mapEventRow(row) {
// //   return {
// //     id: row.id,
// //     name: row.name,
// //     shortDescription: row.short_description,
// //     fullDescription: row.full_description,
// //     eventDateTime: row.event_datetime,
// //     location: row.location,
// //     category: row.category_name,
// //     categoryId: row.category_id,
// //     charity: row.charity_name,
// //     charityId: row.charity_id,
// //     ticketPrice: Number(row.ticket_price),
// //     goalAmount: Number(row.goal_amount),
// //     progressAmount: Number(row.progress_amount),
// //     imageUrl: row.image_url,
// //     isSuspended: Boolean(row.is_suspended)
// //   };
// // }


// // Map registration row
function mapRegistrationRow(row) {
  return {
    id: row.registration_id,      // Correct column
    fullName: row.full_name,      // consistent naming
    email: row.email,
    phone: row.phone,
    tickets: row.tickets,
    contactDetails: row.contact_details,
    registrationDate: row.registration_date
  };
}

// // ==================== READ ====================

// // Get all events
// app.get('/api/events', async (req, res) => {
//   try {
//     const [rows] = await pool.query(
//       `SELECT e.*, c.name AS category_name, ch.name AS charity_name
//        FROM events e
//        LEFT JOIN categories c ON e.category_id = c.id
//        LEFT JOIN charities ch ON e.charity_id = ch.id
//        WHERE e.is_suspended = 0
//        ORDER BY e.event_datetime ASC`
//     );
//     res.json({ success: true, data: rows.map(mapEventRow) });
//   } catch (err) {
//     console.error('GET /api/events error', err);
//     res.status(500).json({ success: false, message: 'Server error' });
//   }
// });

// // Get event by ID including registrations
app.get('/api/events/:id', async (req, res) => {
  try {
    const id = Number(req.params.id);
    if (!id) return res.status(400).json({ success: false, message: 'Invalid id' });

    const [eventRows] = await pool.query(
      `SELECT e.*, c.name AS category_name, ch.name AS charity_name, 
              ch.contact_email AS charity_email, ch.website AS charity_website
       FROM events e
       LEFT JOIN categories c ON e.category_id = c.id
       LEFT JOIN charities ch ON e.charity_id = ch.id
       WHERE e.id = ? 
       LIMIT 1`, [id]
    );

    //  WHERE e.id = ? AND e.is_suspended = 0

    if (eventRows.length === 0) {
      return res.status(404).json({ success: false, message: 'Event not found or suspended' });
    }

    // Fetch registrations for this event
    const [regRows] = await pool.query(
      `SELECT * FROM registrations WHERE event_id = ? ORDER BY registration_date ASC`, [id]
    );

    const event = mapEventRow(eventRows[0]);
    event.registrations = regRows.map(mapRegistrationRow);

    res.json({ success: true, data: event });
  } catch (err) {
    console.error('GET /api/events/:id error', err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// // ==================== CREATE ====================

// Add a new charity event
app.post('/api/events', async (req, res) => {
  try {
    const {
      name, shortDescription, fullDescription,
      eventDateTime, location, categoryId,
      charityId, ticketPrice, goalAmount,
      imageUrl
    } = req.body;

    const [result] = await pool.query(
      `INSERT INTO events 
       (name, short_description, full_description, event_datetime, location, category_id, charity_id, ticket_price, goal_amount, image_url, progress_amount, is_suspended)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0, 0)`,
      [name, shortDescription, fullDescription, eventDateTime, location, categoryId, charityId, ticketPrice, goalAmount, imageUrl]
    );

    res.status(201).json({ success: true, message: 'Event created', eventId: result.insertId });
  } catch (err) {
    console.error('POST /api/events error', err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// // ==================== UPDATE ====================

// Update an existing event by ID
app.put('/api/events/:id', async (req, res) => {
  try {
    const id = Number(req.params.id);
    if (!id) return res.status(400).json({ success: false, message: 'Invalid id' });

    // const {
    //   name, shortDescription, fullDescription,
    //   eventDateTime, location, categoryId,
    //   charityId, ticketPrice, goalAmount,
    //   raisedAmount ,imageUrl, isSuspended
    // } = req.body;


    const {
      name, short_description, full_description,
      event_datetime, location, category_id,
      charity_id, ticket_price, goal_amount,
      progress_amount, image_url, is_suspended
    } = req.body;


    const [result] = await pool.query(
      `UPDATE events SET 
        name = ?, short_description = ?, full_description = ?, event_datetime = ?, 
        location = ?, category_id = ?, charity_id = ?, ticket_price = ?, 
        goal_amount = ?,progress_amount = ?, image_url = ?, is_suspended = ?
       WHERE id = ?`,
      [name, short_description, full_description, event_datetime, location, category_id, charity_id, ticket_price, goal_amount,progress_amount, image_url, is_suspended ? 1 : 0, id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ success: false, message: 'Event not found' });
    }

    res.json({ success: true, message: 'Event updated' });
  } catch (err) {
    console.error('PUT /api/events/:id error', err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// // ==================== DELETE ====================

// // Delete an event if it has no registrations
app.delete('/api/events/:id', async (req, res) => {
  try {
    const id = Number(req.params.id);
    if (!id) return res.status(400).json({ success: false, message: 'Invalid id' });

    // Check registrations
    const [regRows] = await pool.query(
      `SELECT COUNT(*) AS regCount FROM registrations WHERE event_id = ?`, [id]
    );

    if (regRows[0].regCount > 0) {
      return res.status(400).json({ success: false, message: 'Cannot delete event with registrations' });
    }

    const [result] = await pool.query(`DELETE FROM events WHERE id = ?`, [id]);

    if (result.affectedRows === 0) {
      return res.status(404).json({ success: false, message: 'Event not found' });
    }

    res.json({ success: true, message: 'Event deleted' });
  } catch (err) {
    console.error('DELETE /api/events/:id error', err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// // ==================== OTHER ====================

// // Categories list
// // app.get('/api/categories', async (req, res) => {
// //   try {
// //     const [rows] = await pool.query('SELECT id, name FROM categories ORDER BY name');
// //     res.json({ success: true, data: rows });
// //   } catch (err) {
// //     console.error('GET /api/categories error', err);
// //     res.status(500).json({ success: false, message:'Server error' });
// //   }
// // });

// // Event search
// // app.get('/api/events/search', async (req, res) => {
// //   try {
// //     const { date, location, category } = req.query;
// //     const whereClauses = ['e.is_suspended = 0'];
// //     const params = [];

// //     if (date) {
// //       whereClauses.push('DATE(e.event_datetime) = ?');
// //       params.push(date);
// //     }
// //     if (location) {
// //       whereClauses.push('e.location LIKE ?');
// //       params.push(`%${location}%`);
// //     }
// //     if (category) {
// //       if (/^\d+$/.test(category)) {
// //         whereClauses.push('e.category_id = ?');
// //         params.push(Number(category));
// //       } else {
// //         whereClauses.push('c.name LIKE ?');
// //         params.push(`%${category}%`);
// //       }
// //     }
// //     whereClauses.push('e.event_datetime >= NOW()');

// //     const sql = `
// //       SELECT e.*, c.name as category_name, ch.name as charity_name
// //       FROM events e
// //       LEFT JOIN categories c ON e.category_id = c.id
// //       LEFT JOIN charities ch ON e.charity_id = ch.id
// //       WHERE ${whereClauses.join(' AND ')}
// //       ORDER BY e.event_datetime ASC
// //     `;

// //     const [rows] = await pool.query(sql, params);
// //     res.json({ success: true, data: rows.map(mapEventRow) });
// //   } catch (err) {
// //     console.error('GET /api/events/search error', err);
// //     res.status(500).json({ success: false, message: 'Server error' });
// //   }
// // });

// app.get('/api/categories', async (req, res) => {
//   try {
//     const [rows] = await pool.query('SELECT id, name FROM categories ORDER BY name');
//     res.json({ success: true, data:rows });
//   } catch (err) {
//     console.error('GET /api/categories error', err);
//     res.status(500).json({ success: false, message:'server error' });
//   }
// });

// app.get('/api/events/search', async (req, res) => {
//   try {
//     const { date, location, category } =req.query;
//     const whereClauses=['e.is_suspended = 0'];
//     const params=[];

//     if (date) {
//       whereClauses.push('DATE(e.event_datetime) = ?');
//       params.push(date);
//     }

//     if (location) {
//       whereClauses.push('e.location LIKE ?');
//       params.push(`%${location}%`);
//     }

//     if (category) {
//       if (/^\d+$/.test(category)) {
//         whereClauses.push('e.category_id = ?');
//         params.push(Number(category));
//       } else {
//         whereClauses.push('c.name LIKE ?');
//         params.push(`%${category}%`);
//       }
//     }

//     whereClauses.push('e.event_datetime >= NOW()');

//     const sql = `
//       SELECT e.*, c.name as category_name, ch.name as charity_name
//       FROM events e
//       LEFT JOIN categories c ON e.category_id = c.id
//       LEFT JOIN charities ch ON e.charity_id = ch.id
//       WHERE ${whereClauses.join(' AND ')}
//       ORDER BY e.event_datetime ASC
//     `;

//     const [rows]=await pool.query(sql, params);
//     res.json({ success: true, data: rows.map(mapEventRow) });
//   } catch (err) {
//     console.error('GET /api/events/search error', err);
//     res.status(500).json({ success: false, message: 'Server error' });
//   }
// });

// app.get('/', (req, res) => res.send('Charity Events API is running.'));

// const port = process.env.PORT || 3000;
// app.listen(port, () => {
//   console.log(`API server is running on port ${port}`);
// });


// ----------------- Registration creation endpoint (client uses this) -----------------
app.post('/api/registrations', async (req, res) => {
  try {
    const { event_id, full_name, email, phone, tickets, contact_details } = req.body;

    // ✅ Basic validation
    if (!event_id || !full_name || !email || !tickets) {
      return res.status(400).json({ success: false, message: 'Missing required fields' });
    }

    // ✅ Check if event exists and is not suspended
    const [ev] = await pool.query(
      'SELECT id FROM events WHERE id = ? AND is_suspended = 0',
      [event_id]
    );
    if (ev.length === 0) {
      return res.status(404).json({ success: false, message: 'Event not found or suspended' });
    }

    try {
      const sql = `
        INSERT INTO registrations (event_id, full_name, email, phone, tickets, contact_details)
        VALUES (?, ?, ?, ?, ?, ?)
      `;
      await pool.query(sql, [
        event_id,
        full_name,
        email,
        phone || null,
        tickets,
        contact_details || null
      ]);

      return res.status(201).json({ success: true, message: 'Registration successful' });

    } catch (err) {
      if (err && err.code === 'ER_DUP_ENTRY') {
        return res.status(409).json({
          success: false,
          message: 'You have already registered for this event'
        });
      }
      throw err; 
    }

  } catch (err) {
    console.error('POST /api/registrations error', err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

app.get('/api/admin/events', async (req, res) => {
  try {
    const [rows] = await pool.query(
      `SELECT e.id AS event_id, 
              e.name AS title,
              CASE 
                WHEN e.is_suspended = 1 THEN 'Suspended'
                WHEN e.event_datetime < NOW() THEN 'Past'
                ELSE 'Active'
              END AS status,
              e.event_datetime,
              e.location,
              c.name AS category_name,
              ch.name AS charity_name
       FROM events e
       LEFT JOIN categories c ON e.category_id = c.id
       LEFT JOIN charities ch ON e.charity_id = ch.id
       ORDER BY e.event_datetime DESC`
    );

    res.json(rows); 
  } catch (err) {
    console.error('GET /api/admin/events error', err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});



app.get('/', (req, res) => res.send('Charity Events API is running.'));
const port = process.env.PORT || 3000;
app.listen(port, () => {
  console.log(`API server is running on port ${port}`);
});
