const { AppUsageLog, User, XpEvent, Punishment } = require('../models/db');
const fcmService = require('../services/fcmService');

const reportAppUsage = async (req, res) => {
  try {
    const { app_name, duration_minutes, date } = req.body;
    
    if (!app_name || duration_minutes === undefined) {
      return res.status(400).json({ error: 'App name and duration required' });
    }
    
    const logDate = date || new Date().toISOString().split('T')[0];
    
    await AppUsageLog.create({
      user_id: req.user.userId,
      app_name: app_name.toLowerCase(),
      duration_minutes: parseInt(duration_minutes),
      date: logDate
    });
    
    const user = await User.findById(req.user.userId);
    const userGoals = user.app_limits || {};
    const limitMinutes = userGoals[app_name.toLowerCase()] || 120;
    
    const totalToday = await getTotalAppUsage(req.user.userId, app_name.toLowerCase(), logDate);
    
    if (totalToday > limitMinutes) {
      const overage = totalToday - limitMinutes;
      const xpDeduction = Math.floor(overage / 10) * 5;
      
      await User.update(req.user.userId, { total_xp: Math.max(0, user.total_xp - xpDeduction) });
      await XpEvent.create(req.user.userId, -xpDeduction, `Exceeded ${app_name} limit`);
      
      await Punishment.create({
        user_id: req.user.userId,
        type: 'screen_time_overflow',
        trigger_reason: `Exceeded ${app_name} limit by ${overage} minutes`
      });
      
      res.json({
        warning: 'App limit exceeded',
        overage_minutes: overage,
        xp_deducted: xpDeduction,
        punishment_triggered: true
      });
    }
    
    res.json({
      message: 'App usage logged',
      app: app_name,
      total_today: totalToday,
      limit: limitMinutes
    });
  } catch (error) {
    console.error('Report app usage error:', error);
    res.status(500).json({ error: 'Failed to log app usage' });
  }
};

const getAppUsageStats = async (req, res) => {
  try {
    const { start_date, end_date } = req.query;
    
    const startDate = start_date || new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
    const endDate = end_date || new Date().toISOString().split('T')[0];
    
    const usage = await AppUsageLog.findByUser(req.user.userId, startDate, endDate);
    
    const summary = {};
    for (const log of usage) {
      if (!summary[log.app_name]) {
        summary[log.app_name] = { total_minutes: 0, days: 0 };
      }
      summary[log.app_name].total_minutes += log.duration_minutes;
      summary[log.app_name].days++;
    }
    
    res.json({
      period: { start: startDate, end: endDate },
      usage: usage.map(u => ({
        app_name: u.app_name,
        duration_minutes: u.duration_minutes,
        date: u.date
      })),
      summary: Object.entries(summary).map(([app, data]) => ({
        app_name: app,
        total_minutes: data.total_minutes,
        avg_daily: Math.round(data.total_minutes / data.days)
      }))
    });
  } catch (error) {
    console.error('Get app usage stats error:', error);
    res.status(500).json({ error: 'Failed to get app usage stats' });
  }
};

const getTotalAppUsage = async (userId, appName, date) => {
  const usage = await AppUsageLog.getTotalByApp(userId, date);
  const app = usage.find(u => u.app_name === appName);
  return app ? parseInt(app.total_minutes) : 0;
};

const triggerPunishment = async (req, res) => {
  try {
    const { type, trigger_reason } = req.body;
    
    if (!type || !trigger_reason) {
      return res.status(400).json({ error: 'Type and reason required' });
    }
    
    const validTypes = ['screen_time_overflow', 'quest_missed', 'streak_broken', 'sleep_late'];
    if (!validTypes.includes(type)) {
      return res.status(400).json({ error: 'Invalid punishment type' });
    }
    
    const user = await User.findById(req.user.userId);
    const xpDeduction = type === 'screen_time_overflow' ? 50 : 20;
    
    await User.update(req.user.userId, { total_xp: Math.max(0, user.total_xp - xpDeduction) });
    await XpEvent.create(req.user.userId, -xpDeduction, `Punishment: ${trigger_reason}`);
    
    const punishment = await Punishment.create({
      user_id: req.user.userId,
      type,
      trigger_reason
    });
    
    res.status(201).json({
      message: 'Punishment triggered',
      punishment: {
        id: punishment.id,
        type: punishment.type,
        trigger_reason: punishment.trigger_reason,
        xp_deducted: xpDeduction
      }
    });
  } catch (error) {
    console.error('Trigger punishment error:', error);
    res.status(500).json({ error: 'Failed to trigger punishment' });
  }
};

const getActivePunishments = async (req, res) => {
  try {
    const punishments = await Punishment.findActive(req.user.userId);
    
    res.json({
      punishments: punishments.map(p => ({
        id: p.id,
        type: p.type,
        trigger_reason: p.trigger_reason,
        created_at: p.created_at
      }))
    });
  } catch (error) {
    console.error('Get active punishments error:', error);
    res.status(500).json({ error: 'Failed to get punishments' });
  }
};

const resolvePunishment = async (req, res) => {
  try {
    const { id } = req.params;
    
    const punishment = await Punishment.resolve(id, req.user.userId);
    
    if (!punishment) {
      return res.status(404).json({ error: 'Punishment not found' });
    }
    
    res.json({
      message: 'Punishment resolved',
      resolved_at: punishment.resolved_at
    });
  } catch (error) {
    console.error('Resolve punishment error:', error);
    res.status(500).json({ error: 'Failed to resolve punishment' });
  }
};

module.exports = {
  reportAppUsage,
  getAppUsageStats,
  triggerPunishment,
  getActivePunishments,
  resolvePunishment
};