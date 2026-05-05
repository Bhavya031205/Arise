const { User } = require('../models/db');
const groqService = require('../services/groqService');

const getWorkoutPlan = async (req, res) => {
  try {
    const user = await User.findById(req.user.userId);
    
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }
    
    let plan;
    try {
      const result = await groqService.generateWorkoutPlan({
        rank: user.current_rank,
        gender: user.gender,
        age: user.age,
        height: user.height_cm,
        weight: user.weight_kg,
        disability: user.disability_notes
      });
      plan = JSON.parse(result);
    } catch (e) {
      plan = groqService.getFallbackResponse('workout', user.current_rank);
      plan = typeof plan === 'string' ? JSON.parse(plan) : plan;
    }
    
    res.json({
      rank: user.current_rank,
      workout_plan: plan,
      generated_at: new Date().toISOString()
    });
  } catch (error) {
    console.error('Get workout plan error:', error);
    res.status(500).json({ error: 'Failed to get workout plan' });
  }
};

const getDietPlan = async (req, res) => {
  try {
    const user = await User.findById(req.user.userId);
    
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }
    
    let plan;
    try {
      const result = await groqService.generateDietPlan({
        rank: user.current_rank,
        diet: user.diet_type,
        gender: user.gender,
        age: user.age,
        weight: user.weight_kg
      });
      plan = JSON.parse(result);
    } catch (e) {
      plan = groqService.getFallbackResponse('diet', user.current_rank);
      plan = typeof plan === 'string' ? JSON.parse(plan) : plan;
    }
    
    res.json({
      rank: user.current_rank,
      diet_type: user.diet_type,
      diet_plan: plan,
      generated_at: new Date().toISOString()
    });
  } catch (error) {
    console.error('Get diet plan error:', error);
    res.status(500).json({ error: 'Failed to get diet plan' });
  }
};

module.exports = {
  getWorkoutPlan,
  getDietPlan
};