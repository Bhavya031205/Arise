const { Quest, User, XpEvent, HealthLog } = require('../models/db');
const groqService = require('../services/groqService');

const getDailyQuests = async (req, res) => {
  try {
    let quests = await Quest.findDaily(req.user.userId);
    
    if (quests.length === 0) {
      const user = await User.findById(req.user.userId);
      
      let generatedQuests;
      try {
        const result = await groqService.generateDailyQuests({
          id: user.id,
          rank: user.current_rank
        });
        generatedQuests = JSON.parse(result);
      } catch (e) {
        generatedQuests = [
          { title: 'Morning Workout', description: 'Complete your daily exercise routine', xp_reward: 50, quest_type: 'fitness' },
          { title: 'Healthy Eating', description: 'Log all your meals today', xp_reward: 30, quest_type: 'diet' },
          { title: 'Study Session', description: 'Study for at least 1 hour', xp_reward: 40, quest_type: 'study' },
          { title: 'Early Sleep', description: 'Go to bed before your set time', xp_reward: 20, quest_type: 'sleep' },
          { title: 'Hydration', description: 'Drink 8 cups of water', xp_reward: 25, quest_type: 'health' }
        ];
      }
      
      const today = new Date();
      for (const q of generatedQuests) {
        await Quest.create({
          user_id: req.user.userId,
          title: q.title,
          description: q.description,
          xp_reward: q.xp_reward,
          quest_type: q.quest_type,
          due_date: today,
          is_recurring: true
        });
      }
      
      quests = await Quest.findDaily(req.user.userId);
    }
    
    res.json({
      quests: quests.map(q => ({
        id: q.id,
        title: q.title,
        description: q.description,
        xp_reward: q.xp_reward,
        quest_type: q.quest_type,
        completed: !!q.completed_at,
        due_date: q.due_date
      }))
    });
  } catch (error) {
    console.error('Get daily quests error:', error);
    res.status(500).json({ error: 'Failed to get quests' });
  }
};

const completeQuest = async (req, res) => {
  try {
    const { id } = req.params;
    
    const quest = await Quest.findById(id, req.user.userId);
    
    if (!quest) {
      return res.status(404).json({ error: 'Quest not found' });
    }
    
    if (quest.completed_at) {
      return res.status(400).json({ error: 'Quest already completed' });
    }
    
    await Quest.complete(id, req.user.userId);
    
    const user = await User.findById(req.user.userId);
    const oldRank = user.current_rank;
    const oldXp = user.total_xp;
    
    await XpEvent.create(req.user.userId, quest.xp_reward, `Completed quest: ${quest.title}`);
    
    const newTotalXp = oldXp + quest.xp_reward;
    const newRank = calculateRank(newTotalXp);
    
    let updatedUser;
    if (newRank !== oldRank) {
      await User.updateRank(req.user.userId, newRank, newTotalXp);
      await RankHistory.create(req.user.userId, oldRank, newRank);
      updatedUser = await User.findById(req.user.userId);
    } else {
      updatedUser = await User.incrementXp(req.user.userId, quest.xp_reward);
    }
    
    res.json({
      message: 'Quest completed!',
      xp_earned: quest.xp_reward,
      new_total_xp: updatedUser.total_xp,
      current_rank: updatedUser.current_rank,
      rank_up: newRank !== oldRank,
      new_rank: newRank !== oldRank ? newRank : null
    });
  } catch (error) {
    console.error('Complete quest error:', error);
    res.status(500).json({ error: 'Failed to complete quest' });
  }
};

const createCustomQuest = async (req, res) => {
  try {
    const { title, description, xp_reward, quest_type } = req.body;
    
    if (!title || !xp_reward || !quest_type) {
      return res.status(400).json({ error: 'Title, XP reward, and quest type required' });
    }
    
    const quest = await Quest.create({
      user_id: req.user.userId,
      title,
      description: description || '',
      xp_reward,
      quest_type,
      due_date: new Date(),
      is_recurring: false
    });
    
    res.status(201).json({
      message: 'Custom quest created',
      quest: {
        id: quest.id,
        title: quest.title,
        description: quest.description,
        xp_reward: quest.xp_reward,
        quest_type: quest.quest_type
      }
    });
  } catch (error) {
    console.error('Create custom quest error:', error);
    res.status(500).json({ error: 'Failed to create quest' });
  }
};

const calculateRank = (totalXp) => {
  const thresholds = { E: 0, D: 501, C: 1501, B: 3501, A: 7001, S: 13001, SS: 22001 };
  const ranks = ['E', 'D', 'C', 'B', 'A', 'S', 'SS'];
  for (let i = ranks.length - 1; i >= 0; i--) {
    if (totalXp >= thresholds[ranks[i]]) return ranks[i];
  }
  return 'E';
};

module.exports = {
  getDailyQuests,
  completeQuest,
  createCustomQuest
};