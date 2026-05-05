const db = require('../config/database');

const User = {
  async create(userData) {
    const { name, email, password, age, gender, height_cm, weight_kg, disability_notes, diet_type, assistant_persona, voice_style } = userData;
    const result = await db.query(
      `INSERT INTO users (name, email, password_hash, age, gender, height_cm, weight_kg, disability_notes, diet_type, current_rank, total_xp, streak_days, assistant_persona, voice_style)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, 'E', 0, 0, $10, $11)
       RETURNING id, name, email, age, gender, height_cm, weight_kg, disability_notes, diet_type, current_rank, total_xp, streak_days, assistant_persona, voice_style, created_at`,
      [name, email, password, age, gender, height_cm, weight_kg, disability_notes, diet_type, assistant_persona, voice_style]
    );
    return result.rows[0];
  },

  async findByEmail(email) {
    const result = await db.query('SELECT * FROM users WHERE email = $1', [email]);
    return result.rows[0];
  },

  async findById(id) {
    const result = await db.query('SELECT id, name, email, age, gender, height_cm, weight_kg, disability_notes, diet_type, current_rank, total_xp, streak_days, assistant_persona, voice_style, created_at FROM users WHERE id = $1', [id]);
    return result.rows[0];
  },

  async update(id, updates) {
    const fields = [];
    const values = [];
    let idx = 1;
    
    for (const [key, value] of Object.entries(updates)) {
      fields.push(`${key} = $${idx}`);
      values.push(value);
      idx++;
    }
    values.push(id);
    
    const result = await db.query(
      `UPDATE users SET ${fields.join(', ')} WHERE id = $${idx} RETURNING *`,
      values
    );
    return result.rows[0];
  },

  async updateRank(id, newRank, totalXp) {
    const result = await db.query(
      `UPDATE users SET current_rank = $1, total_xp = $2 WHERE id = $3 RETURNING *`,
      [newRank, totalXp, id]
    );
    return result.rows[0];
  },

  async incrementXp(id, delta) {
    const result = await db.query(
      `UPDATE users SET total_xp = total_xp + $1, streak_days = streak_days + 1 WHERE id = $2 RETURNING *`,
      [delta, id]
    );
    return result.rows[0];
  },

  async resetStreak(id) {
    const result = await db.query(
      `UPDATE users SET streak_days = 0 WHERE id = $1 RETURNING *`,
      [id]
    );
    return result.rows[0];
  }
};

const UserGoal = {
  async create(userId, goalType, targetValue) {
    const result = await db.query(
      `INSERT INTO user_goals (user_id, goal_type, target_value, current_value) VALUES ($1, $2, $3, 0) RETURNING *`,
      [userId, goalType, targetValue]
    );
    return result.rows[0];
  },

  async findByUser(userId) {
    const result = await db.query('SELECT * FROM user_goals WHERE user_id = $1', [userId]);
    return result.rows;
  },

  async updateProgress(userId, goalType, currentValue) {
    const result = await db.query(
      `UPDATE user_goals SET current_value = $1, updated_at = NOW() WHERE user_id = $2 AND goal_type = $3 RETURNING *`,
      [currentValue, userId, goalType]
    );
    return result.rows[0];
  }
};

const Quest = {
  async create(questData) {
    const { user_id, title, description, xp_reward, quest_type, due_date, is_recurring } = questData;
    const result = await db.query(
      `INSERT INTO quests (user_id, title, description, xp_reward, quest_type, due_date, is_recurring)
       VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING *`,
      [user_id, title, description, xp_reward, quest_type, due_date, is_recurring]
    );
    return result.rows[0];
  },

  async findDaily(userId) {
    const result = await db.query(
      `SELECT * FROM quests WHERE user_id = $1 AND DATE(due_date) = CURRENT_DATE ORDER BY created_at DESC`,
      [userId]
    );
    return result.rows;
  },

  async complete(questId, userId) {
    const result = await db.query(
      `UPDATE quests SET completed_at = NOW() WHERE id = $1 AND user_id = $2 RETURNING *`,
      [questId, userId]
    );
    return result.rows[0];
  },

  async findById(questId, userId) {
    const result = await db.query('SELECT * FROM quests WHERE id = $1 AND user_id = $2', [questId, userId]);
    return result.rows[0];
  },

  async deleteOld(userId, daysOld = 30) {
    await db.query(
      `DELETE FROM quests WHERE user_id = $1 AND completed_at IS NOT NULL AND created_at < NOW() - INTERVAL '${daysOld} days'`,
      [userId]
    );
  }
};

const HealthLog = {
  async create(logData) {
    const { user_id, log_type, value, notes } = logData;
    const result = await db.query(
      `INSERT INTO health_logs (user_id, log_type, value, notes) VALUES ($1, $2, $3, $4) RETURNING *`,
      [user_id, log_type, value, notes]
    );
    return result.rows[0];
  },

  async findByUser(userId, logType = null) {
    let query = 'SELECT * FROM health_logs WHERE user_id = $1';
    const params = [userId];
    
    if (logType) {
      query += ' AND log_type = $2';
      params.push(logType);
    }
    
    query += ' ORDER BY logged_at DESC LIMIT 100';
    const result = await db.query(query, params);
    return result.rows;
  },

  async findByDate(userId, logType, date) {
    const result = await db.query(
      `SELECT * FROM health_logs WHERE user_id = $1 AND log_type = $2 AND DATE(logged_at) = $3`,
      [userId, logType, date]
    );
    return result.rows;
  },

  async getStats(userId, startDate, endDate, logType) {
    const result = await db.query(
      `SELECT DATE(logged_at) as date, AVG(value) as avg_value, SUM(value) as total_value 
       FROM health_logs WHERE user_id = $1 AND log_type = $2 AND logged_at BETWEEN $3 AND $4 
       GROUP BY DATE(logged_at) ORDER BY date`,
      [userId, logType, startDate, endDate]
    );
    return result.rows;
  }
};

const XpEvent = {
  async create(userId, delta, reason) {
    const result = await db.query(
      `INSERT INTO xp_events (user_id, delta, reason) VALUES ($1, $2, $3) RETURNING *`,
      [userId, delta, reason]
    );
    return result.rows[0];
  },

  async findByUser(userId, limit = 50) {
    const result = await db.query(
      `SELECT * FROM xp_events WHERE user_id = $1 ORDER BY created_at DESC LIMIT $2`,
      [userId, limit]
    );
    return result.rows;
  },

  async getTotalXp(userId) {
    const result = await db.query(
      `SELECT COALESCE(SUM(delta), 0) as total FROM xp_events WHERE user_id = $1`,
      [userId]
    );
    return result.rows[0].total;
  }
};

const AppUsageLog = {
  async create(logData) {
    const { user_id, app_name, duration_minutes, date } = logData;
    const result = await db.query(
      `INSERT INTO app_usage_logs (user_id, app_name, duration_minutes, date) VALUES ($1, $2, $3, $4) RETURNING *`,
      [user_id, app_name, duration_minutes, date]
    );
    return result.rows[0];
  },

  async findByUser(userId, startDate, endDate) {
    const result = await db.query(
      `SELECT * FROM app_usage_logs WHERE user_id = $1 AND date BETWEEN $2 AND $3 ORDER BY date DESC`,
      [userId, startDate, endDate]
    );
    return result.rows;
  },

  async getTotalByApp(userId, date) {
    const result = await db.query(
      `SELECT app_name, SUM(duration_minutes) as total_minutes FROM app_usage_logs WHERE user_id = $1 AND date = $2 GROUP BY app_name`,
      [userId, date]
    );
    return result.rows;
  }
};

const Punishment = {
  async create(punishmentData) {
    const { user_id, type, trigger_reason } = punishmentData;
    const result = await db.query(
      `INSERT INTO punishments (user_id, type, trigger_reason) VALUES ($1, $2, $3) RETURNING *`,
      [user_id, type, trigger_reason]
    );
    return result.rows[0];
  },

  async findActive(userId) {
    const result = await db.query(
      `SELECT * FROM punishments WHERE user_id = $1 AND resolved_at IS NULL ORDER BY created_at DESC`,
      [userId]
    );
    return result.rows;
  },

  async resolve(punishmentId, userId) {
    const result = await db.query(
      `UPDATE punishments SET resolved_at = NOW() WHERE id = $1 AND user_id = $2 RETURNING *`,
      [punishmentId, userId]
    );
    return result.rows[0];
  }
};

const StudySession = {
  async create(sessionData) {
    const { user_id, subject, duration_minutes } = sessionData;
    const result = await db.query(
      `INSERT INTO study_sessions (user_id, subject, duration_minutes) VALUES ($1, $2, $3) RETURNING *`,
      [user_id, subject, duration_minutes]
    );
    return result.rows[0];
  },

  async complete(sessionId, userId) {
    const result = await db.query(
      `UPDATE study_sessions SET completed_at = NOW() WHERE id = $1 AND user_id = $2 RETURNING *`,
      [sessionId, userId]
    );
    return result.rows[0];
  },

  async findByUser(userId, limit = 50) {
    const result = await db.query(
      `SELECT * FROM study_sessions WHERE user_id = $1 ORDER BY completed_at DESC LIMIT $2`,
      [userId, limit]
    );
    return result.rows;
  },

  async getWeeklyStats(userId, startDate) {
    const result = await db.query(
      `SELECT subject, SUM(duration_minutes) as total_minutes FROM study_sessions 
       WHERE user_id = $1 AND completed_at >= $2 GROUP BY subject`,
      [userId, startDate]
    );
    return result.rows;
  }
};

const AssistantMessage = {
  async create(messageData) {
    const { user_id, role, content } = messageData;
    const result = await db.query(
      `INSERT INTO assistant_messages (user_id, role, content) VALUES ($1, $2, $3) RETURNING *`,
      [user_id, role, content]
    );
    return result.rows[0];
  },

  async findByUser(userId, limit = 20) {
    const result = await db.query(
      `SELECT * FROM assistant_messages WHERE user_id = $1 ORDER BY created_at DESC LIMIT $2`,
      [userId, limit]
    );
    return result.rows.reverse();
  },

  async clearHistory(userId) {
    await db.query('DELETE FROM assistant_messages WHERE user_id = $1', [userId]);
  }
};

const RankHistory = {
  async create(userId, fromRank, toRank) {
    const result = await db.query(
      `INSERT INTO rank_history (user_id, from_rank, to_rank) VALUES ($1, $2, $3) RETURNING *`,
      [userId, fromRank, toRank]
    );
    return result.rows[0];
  },

  async findByUser(userId) {
    const result = await db.query(
      `SELECT * FROM rank_history WHERE user_id = $1 ORDER BY changed_at DESC`,
      [userId]
    );
    return result.rows;
  }
};

module.exports = {
  User,
  UserGoal,
  Quest,
  HealthLog,
  XpEvent,
  AppUsageLog,
  Punishment,
  StudySession,
  AssistantMessage,
  RankHistory
};