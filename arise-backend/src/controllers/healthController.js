const { HealthLog, User, XpEvent } = require('../models/db');

const logHealth = async (req, res) => {
  try {
    const { log_type, value, notes, date } = req.body;
    
    if (!log_type || value === undefined) {
      return res.status(400).json({ error: 'Log type and value required' });
    }
    
    const validTypes = ['weight', 'water', 'sleep', 'meal', 'steps'];
    if (!validTypes.includes(log_type)) {
      return res.status(400).json({ error: 'Invalid log type' });
    }
    
    const log = await HealthLog.create({
      user_id: req.user.userId,
      log_type,
      value: parseFloat(value),
      notes: notes || null
    });
    
    let xpReward = 0;
    if (log_type === 'water' && value >= 8) xpReward = 10;
    if (log_type === 'sleep' && value >= 7) xpReward = 15;
    if (log_type === 'steps' && value >= 10000) xpReward = 20;
    
    if (xpReward > 0) {
      const user = await User.incrementXp(req.user.userId, xpReward);
      await XpEvent.create(req.user.userId, xpReward, `Health log: ${log_type}`);
    }
    
    res.status(201).json({
      message: 'Health log created',
      log: {
        id: log.id,
        log_type: log.log_type,
        value: log.value,
        notes: log.notes,
        logged_at: log.logged_at
      },
      xp_earned: xpReward
    });
  } catch (error) {
    console.error('Log health error:', error);
    res.status(500).json({ error: 'Failed to log health data' });
  }
};

const getHealthStats = async (req, res) => {
  try {
    const { start_date, end_date, log_type } = req.query;
    
    const startDate = start_date || new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
    const endDate = end_date || new Date().toISOString().split('T')[0];
    
    let stats = {};
    
    const logTypes = log_type ? [log_type] : ['weight', 'water', 'sleep', 'steps'];
    
    for (const type of logTypes) {
      const data = await HealthLog.getStats(req.user.userId, startDate, endDate, type);
      stats[type] = data;
    }
    
    const recentLogs = await HealthLog.findByUser(req.user.userId, log_type || null);
    
    res.json({
      stats: stats,
      recent_logs: recentLogs.slice(0, 20).map(l => ({
        id: l.id,
        log_type: l.log_type,
        value: l.value,
        notes: l.notes,
        logged_at: l.logged_at
      })),
      period: { start: startDate, end: endDate }
    });
  } catch (error) {
    console.error('Get health stats error:', error);
    res.status(500).json({ error: 'Failed to get health stats' });
  }
};

const logWeight = async (req, res) => {
  try {
    const { weight } = req.body;
    
    if (!weight || weight < 20 || weight > 500) {
      return res.status(400).json({ error: 'Valid weight required (20-500 kg)' });
    }
    
    const log = await HealthLog.create({
      user_id: req.user.userId,
      log_type: 'weight',
      value: parseFloat(weight)
    });
    
    await User.update(req.user.userId, { weight_kg: parseFloat(weight) });
    
    res.status(201).json({
      message: 'Weight logged',
      weight: weight,
      logged_at: log.logged_at
    });
  } catch (error) {
    console.error('Log weight error:', error);
    res.status(500).json({ error: 'Failed to log weight' });
  }
};

const logWater = async (req, res) => {
  try {
    const { cups } = req.body;
    
    if (cups === undefined || cups < 0) {
      return res.status(400).json({ error: 'Valid cups count required' });
    }
    
    const log = await HealthLog.create({
      user_id: req.user.userId,
      log_type: 'water',
      value: parseInt(cups)
    });
    
    res.status(201).json({
      message: 'Water intake logged',
      cups: cups,
      logged_at: log.logged_at
    });
  } catch (error) {
    console.error('Log water error:', error);
    res.status(500).json({ error: 'Failed to log water intake' });
  }
};

const logSleep = async (req, res) => {
  try {
    const { hours, quality } = req.body;
    
    if (!hours || hours < 0 || hours > 24) {
      return res.status(400).json({ error: 'Valid hours required' });
    }
    
    const log = await HealthLog.create({
      user_id: req.user.userId,
      log_type: 'sleep',
      value: parseFloat(hours),
      notes: quality ? `quality:${quality}` : null
    });
    
    let xpReward = 0;
    if (hours >= 7) xpReward = 15;
    if (hours >= 8) xpReward = 20;
    
    if (xpReward > 0) {
      await User.incrementXp(req.user.userId, xpReward);
      await XpEvent.create(req.user.userId, xpReward, 'Good sleep');
    }
    
    res.status(201).json({
      message: 'Sleep logged',
      hours: hours,
      quality: quality,
      xp_earned: xpReward,
      logged_at: log.logged_at
    });
  } catch (error) {
    console.error('Log sleep error:', error);
    res.status(500).json({ error: 'Failed to log sleep' });
  }
};

module.exports = {
  logHealth,
  getHealthStats,
  logWeight,
  logWater,
  logSleep
};