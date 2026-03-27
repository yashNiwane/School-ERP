import { pool } from '../db/index.js';
import webpush from 'web-push';
import dotenv from 'dotenv';
dotenv.config();

webpush.setVapidDetails(
  process.env.VAPID_EMAIL,
  process.env.VAPID_PUBLIC_KEY,
  process.env.VAPID_PRIVATE_KEY
);

// ─── Resolve user IDs that match targeting criteria ───────────────────────────
const resolveRecipients = async (client, { target_roles, target_branch_id, target_class_id, sender_id }) => {
  let query;
  let params;

  if (target_class_id) {
    // Class-scoped: students enrolled in the class + teachers assigned to it
    query = `
      SELECT DISTINCT u.id FROM users u
      WHERE u.id != $1
        AND u.role = ANY($2::text[])
        AND (
          u.id IN (SELECT s.user_id FROM class_students cs JOIN students s ON cs.student_id = s.id WHERE cs.class_id = $3 AND s.user_id IS NOT NULL)
          OR u.id IN (SELECT ct.teacher_id FROM class_teachers ct WHERE ct.class_id = $3)
          OR u.id IN (SELECT s.parent_id FROM class_students cs JOIN students s ON cs.student_id = s.id WHERE cs.class_id = $3 AND s.parent_id IS NOT NULL)
        )
    `;
    params = [sender_id, target_roles, target_class_id];
  } else if (target_branch_id) {
    // Branch-scoped: all branch users with matching roles
    query = `
      SELECT DISTINCT u.id FROM users u
      JOIN branch_users bu ON u.id = bu.user_id
      WHERE u.id != $1
        AND u.role = ANY($2::text[])
        AND bu.branch_id = $3
    `;
    params = [sender_id, target_roles, target_branch_id];
  } else {
    // Global: company-wide (only company_admin can do this)
    query = `
      SELECT id FROM users
      WHERE id != $1 AND role = ANY($2::text[])
    `;
    params = [sender_id, target_roles];
  }

  const { rows } = await client.query(query, params);
  return rows.map(r => r.id);
};

// ─── Send push to all subscriptions of a user ────────────────────────────────
const pushToUser = async (userId, payload) => {
  try {
    const { rows } = await pool.query('SELECT subscription FROM push_subscriptions WHERE user_id = $1', [userId]);
    for (const row of rows) {
      try {
        await webpush.sendNotification(row.subscription, JSON.stringify(payload));
      } catch (err) {
        if (err.statusCode === 410) {
          // Subscription expired — clean it up
          await pool.query('DELETE FROM push_subscriptions WHERE user_id = $1 AND subscription = $2', [userId, row.subscription]);
        }
      }
    }
  } catch (err) {
    console.error(`Push error for user ${userId}:`, err.message);
  }
};

// ─── Create Notification ──────────────────────────────────────────────────────
export const createNotification = async (req, res) => {
  const { title, message, target_roles, target_branch_id, target_class_id } = req.body;

  if (!title || !message || !target_roles || target_roles.length === 0) {
    return res.status(400).json({ message: 'title, message, and target_roles are required' });
  }

  // Enforce permission matrix
  const role = req.user.role;
  const allowedTargetsByRole = {
    company_admin: ['company_admin', 'branch_admin', 'teacher', 'parent', 'student'],
    branch_admin:  ['branch_admin', 'teacher', 'parent', 'student'],
    teacher:       ['student', 'branch_admin']
  };

  if (!allowedTargetsByRole[role]) {
    return res.status(403).json({ message: 'You are not allowed to send notifications' });
  }

  const forbidden = target_roles.filter(r => !allowedTargetsByRole[role].includes(r));
  if (forbidden.length > 0) {
    return res.status(403).json({ message: `You cannot target these roles: ${forbidden.join(', ')}` });
  }

  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    const { rows } = await client.query(
      `INSERT INTO notifications (sender_id, title, message, target_roles, target_branch_id, target_class_id)
       VALUES ($1, $2, $3, $4, $5, $6) RETURNING *`,
      [req.user.id, title, message, target_roles, target_branch_id || null, target_class_id || null]
    );
    const notification = rows[0];

    // Resolve recipient user IDs
    const recipientIds = await resolveRecipients(client, {
      target_roles,
      target_branch_id,
      target_class_id,
      sender_id: req.user.id
    });

    // Insert recipient rows
    for (const userId of recipientIds) {
      await client.query(
        'INSERT INTO notification_recipients (notification_id, user_id) VALUES ($1, $2) ON CONFLICT DO NOTHING',
        [notification.id, userId]
      );
    }

    await client.query('COMMIT');

    // Send web push asynchronously (don't block the HTTP response)
    const pushPayload = {
      title,
      body: message,
      icon: '/icon-192.png',
      badge: '/icon-192.png',
      data: { notificationId: notification.id, url: '/notifications' }
    };
    setImmediate(() => recipientIds.forEach(id => pushToUser(id, pushPayload)));

    res.status(201).json({ ...notification, recipients_count: recipientIds.length });
  } catch (error) {
    await client.query('ROLLBACK');
    console.error('Error creating notification:', error);
    res.status(500).json({ message: 'Failed to send notification' });
  } finally {
    client.release();
  }
};

// ─── Get My Notifications ─────────────────────────────────────────────────────
export const getMyNotifications = async (req, res) => {
  try {
    const { rows } = await pool.query(`
      SELECT 
        n.id, n.title, n.message, n.created_at,
        u.name as sender_name, u.role as sender_role,
        nr.is_read, nr.read_at
      FROM notification_recipients nr
      JOIN notifications n ON nr.notification_id = n.id
      LEFT JOIN users u ON n.sender_id = u.id
      WHERE nr.user_id = $1
      ORDER BY n.created_at DESC
      LIMIT 100
    `, [req.user.id]);
    res.json(rows);
  } catch (error) {
    console.error('Error fetching notifications:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// ─── Mark as Read ─────────────────────────────────────────────────────────────
export const markAsRead = async (req, res) => {
  const { id } = req.params;
  try {
    await pool.query(
      `UPDATE notification_recipients SET is_read = TRUE, read_at = NOW() WHERE notification_id = $1 AND user_id = $2`,
      [id, req.user.id]
    );
    res.json({ message: 'Marked as read' });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
};

// ─── Mark All as Read ─────────────────────────────────────────────────────────
export const markAllRead = async (req, res) => {
  try {
    await pool.query(
      `UPDATE notification_recipients SET is_read = TRUE, read_at = NOW() WHERE user_id = $1 AND is_read = FALSE`,
      [req.user.id]
    );
    res.json({ message: 'All marked as read' });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
};

// ─── Push Subscription Management ────────────────────────────────────────────
export const savePushSubscription = async (req, res) => {
  const { subscription } = req.body;
  if (!subscription) return res.status(400).json({ message: 'subscription is required' });

  try {
    await pool.query(
      `INSERT INTO push_subscriptions (user_id, subscription) VALUES ($1, $2) ON CONFLICT (user_id, subscription) DO NOTHING`,
      [req.user.id, JSON.stringify(subscription)]
    );
    res.json({ message: 'Subscription saved' });
  } catch (error) {
    console.error('Error saving push subscription:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

export const getVapidPublicKey = (req, res) => {
  res.json({ publicKey: process.env.VAPID_PUBLIC_KEY });
};
