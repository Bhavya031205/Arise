const { StudySession, User, XpEvent } = require('../models/db');

const startStudySession = async (req, res) => {
  try {
    const { subject, duration_minutes } = req.body;
    
    if (!subject) {
      return res.status(400).json({ error: 'Subject required' });
    }
    
    const duration = duration_minutes || 25;
    
    const session = await StudySession.create({
      user_id: req.user.userId,
      subject: subject,
      duration_minutes: duration
    });
    
    res.status(201).json({
      message: 'Study session started',
      session: {
        id: session.id,
        subject: session.subject,
        duration_minutes: session.duration_minutes
      }
    });
  } catch (error) {
    console.error('Start study session error:', error);
    res.status(500).json({ error: 'Failed to start study session' });
  }
};

const completeStudySession = async (req, res) => {
  try {
    const { id } = req.params;
    const { actual_duration } = req.body;
    
    const session = await StudySession.complete(id, req.user.userId);
    
    if (!session) {
      return res.status(404).json({ error: 'Session not found' });
    }
    
    const user = await User.findById(req.user.userId);
    const xpReward = Math.floor((actual_duration || session.duration_minutes) / 5);
    
    await User.incrementXp(req.user.userId, xpReward);
    await XpEvent.create(req.user.userId, xpReward, `Study session: ${session.subject}`);
    
    res.json({
      message: 'Study session completed',
      xp_earned: xpReward,
      subject: session.subject,
      duration: actual_duration || session.duration_minutes
    });
  } catch (error) {
    console.error('Complete study session error:', error);
    res.status(500).json({ error: 'Failed to complete study session' });
  }
};

const getStudyStats = async (req, res) => {
  try {
    const { weeks } = req.query;
    const weeksBack = parseInt(weeks) || 1;
    const startDate = new Date(Date.now() - weeksBack * 7 * 24 * 60 * 60 * 1000);
    
    const sessions = await StudySession.findByUser(req.user.userId, 100);
    const weeklyStats = await StudySession.getWeeklyStats(req.user.userId, startDate);
    
    const totalMinutes = sessions.reduce((sum, s) => sum + (s.completed_at ? s.duration_minutes : 0), 0);
    const sessionsCompleted = sessions.filter(s => s.completed_at).length;
    
    const bySubject = {};
    for (const s of sessions) {
      if (s.completed_at) {
        if (!bySubject[s.subject]) {
          bySubject[s.subject] = { total_minutes: 0, sessions: 0 };
        }
        bySubject[s.subject].total_minutes += s.duration_minutes;
        bySubject[s.subject].sessions++;
      }
    }
    
    res.json({
      total_study_time_minutes: totalMinutes,
      sessions_completed: sessionsCompleted,
      average_session_minutes: sessionsCompleted > 0 ? Math.round(totalMinutes / sessionsCompleted) : 0,
      by_subject: Object.entries(bySubject).map(([subject, data]) => ({
        subject,
        total_minutes: data.total_minutes,
        sessions: data.sessions
      })),
      weekly_stats: weeklyStats
    });
  } catch (error) {
    console.error('Get study stats error:', error);
    res.status(500).json({ error: 'Failed to get study stats' });
  }
};

const getWeeklyStudyReport = async (req, res) => {
  try {
    const startDate = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
    const endDate = new Date();
    
    const sessions = await StudySession.findByUser(req.user.userId, 100);
    const completedSessions = sessions.filter(s => s.completed_at && new Date(s.completed_at) >= startDate);
    
    const dailyData = {};
    for (let i = 0; i < 7; i++) {
      const date = new Date(Date.now() - i * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
      dailyData[date] = { minutes: 0, sessions: 0 };
    }
    
    for (const session of completedSessions) {
      const date = new Date(session.completed_at).toISOString().split('T')[0];
      if (dailyData[date]) {
        dailyData[date].minutes += session.duration_minutes;
        dailyData[date].sessions++;
      }
    }
    
    const report = Object.entries(dailyData)
      .sort((a, b) => a[0].localeCompare(b[0]))
      .map(([date, data]) => ({
        date,
        study_minutes: data.minutes,
        sessions: data.sessions
      }));
    
    const totalMinutes = report.reduce((sum, d) => sum + d.study_minutes, 0);
    const totalSessions = report.reduce((sum, d) => sum + d.sessions, 0);
    
    res.json({
      week_start: startDate.toISOString().split('T')[0],
      week_end: endDate.toISOString().split('T')[0],
      daily_data: report,
      total_minutes: totalMinutes,
      total_sessions: totalSessions,
      average_daily_minutes: Math.round(totalMinutes / 7)
    });
  } catch (error) {
    console.error('Get weekly study report error:', error);
    res.status(500).json({ error: 'Failed to get weekly report' });
  }
};

module.exports = {
  startStudySession,
  completeStudySession,
  getStudyStats,
  getWeeklyStudyReport
};