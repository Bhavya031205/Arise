const config = require('../config');

const fcmService = {
  async sendNotification(deviceToken, title, body, data = {}) {
    if (!config.fcm.serverKey || config.fcm.serverKey === 'your_fcm_key_here') {
      console.log('FCM not configured, skipping notification');
      return null;
    }
    
    try {
      const response = await fetch('https://fcm.googleapis.com/fcm/send', {
        method: 'POST',
        headers: {
          'Authorization': `key=${config.fcm.serverKey}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          to: deviceToken,
          notification: {
            title: title,
            body: body
          },
          data: data,
          android: {
            priority: 'high',
            notification: {
              channel_id: 'arise_channel',
              priority: 'high'
            }
          }
        })
      });
      
      const result = await response.json();
      console.log('FCM notification sent:', result);
      return result;
    } catch (error) {
      console.error('FCM send error:', error.message);
      return null;
    }
  },
  
  async sendRankUpNotification(deviceToken, newRank, userName) {
    const titles = {
      D: 'Rank Up! You are now D-Rank!',
      C: 'Rank Up! You are now C-Rank!',
      B: 'Rank Up! You are now B-Rank!',
      A: 'Rank Up! You are now A-Rank!',
      S: 'Rank Up! You are now S-Rank Hunter!',
      SS: 'RANK UP! You are now SS-Rank!'
    };
    
    const bodies = {
      D: 'Your power grows. The System acknowledges your progress.',
      C: 'You grow stronger. New challenges await you.',
      B: 'You have risen above the ordinary. Elite training unlocked.',
      A: 'You approach the pinnacle. Full assistant access granted.',
      S: 'You are among the elite. JARVIS mode activated!',
      SS: 'You have transcended. God mode awaits you.'
    };
    
    return this.sendNotification(
      deviceToken,
      titles[newRank] || 'Rank Up!',
      bodies[newRank] || 'Your power grows!',
      { type: 'rank_up', new_rank: newRank }
    );
  },
  
  async sendQuestReminder(deviceToken, questTitle, xpReward) {
    return this.sendNotification(
      deviceToken,
      'Quest Alert!',
      `Complete: ${questTitle} (+${xpReward} XP)`,
      { type: 'quest_reminder' }
    );
  },
  
  async sendPunishmentNotification(deviceToken, reason) {
    return this.sendNotification(
      deviceToken,
      'The System is Disappointed',
      reason,
      { type: 'punishment' }
    );
  },
  
  async sendDailyBriefing(deviceToken, userName, questsCount, totalXp) {
    return this.sendNotification(
      deviceToken,
      `Good Morning, ${userName}`,
      `You have ${questsCount} quests pending. Total XP: ${totalXp}`,
      { type: 'daily_briefing' }
    );
  }
};

module.exports = fcmService;