const { body, validationResult } = require('express-validator');
const { User, UserGoal, RankHistory, XpEvent } = require('../models/db');
const groqService = require('../services/groqService');

const XP_THRESHOLDS = {
  E: 0,
  D: 501,
  C: 1501,
  B: 3501,
  A: 7001,
  S: 13001,
  SS: 22001
};

const RANKS = ['E', 'D', 'C', 'B', 'A', 'S', 'SS'];

const calculateRank = (totalXp) => {
  for (let i = RANKS.length - 1; i >= 0; i--) {
    if (totalXp >= XP_THRESHOLDS[RANKS[i]]) {
      return RANKS[i];
    }
  }
  return 'E';
};

const getProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user.userId);
    
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }
    
    const goals = await UserGoal.findByUser(req.user.userId);
    
    res.json({
      id: user.id,
      name: user.name,
      email: user.email,
      age: user.age,
      gender: user.gender,
      height_cm: user.height_cm,
      weight_kg: user.weight_kg,
      disability_notes: user.disability_notes,
      diet_type: user.diet_type,
      current_rank: user.current_rank,
      total_xp: user.total_xp,
      streak_days: user.streak_days,
      assistant_persona: user.assistant_persona,
      voice_style: user.voice_style,
      goals: goals,
      created_at: user.created_at
    });
  } catch (error) {
    console.error('Get profile error:', error);
    res.status(500).json({ error: 'Failed to get profile' });
  }
};

const updateProfileValidation = [
  body('name').optional().trim().isLength({ min: 1, max: 100 }),
  body('age').optional().isInt({ min: 10, max: 120 }),
  body('gender').optional().isIn(['Male', 'Female', 'Non-binary', 'Prefer not to say']),
  body('height_cm').optional().isInt({ min: 50, max: 300 }),
  body('weight_kg').optional().isFloat({ min: 20, max: 500 }),
  body('disability_notes').optional().trim(),
  body('diet_type').optional().isIn(['omnivore', 'vegetarian', 'vegan', 'keto', 'halal', 'other']),
  body('assistant_persona').optional().trim(),
  body('voice_style').optional().isIn(['male_deep', 'male_neutral', 'female_warm', 'female_strong', 'robotic'])
];

const updateProfile = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }
    
    const updates = {};
    const allowedFields = [
      'name', 'age', 'gender', 'height_cm', 'weight_kg',
      'disability_notes', 'diet_type', 'assistant_persona', 'voice_style'
    ];
    
    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    }
    
    const user = await User.update(req.user.userId, updates);
    
    res.json({
      message: 'Profile updated',
      user: {
        id: user.id,
        name: user.name,
        age: user.age,
        gender: user.gender,
        height_cm: user.height_cm,
        weight_kg: user.weight_kg,
        diet_type: user.diet_type,
        assistant_persona: user.assistant_persona,
        voice_style: user.voice_style
      }
    });
  } catch (error) {
    console.error('Update profile error:', error);
    res.status(500).json({ error: 'Failed to update profile' });
  }
};

const completeOnboarding = async (req, res) => {
  try {
    const { name, age, gender, height_cm, weight_kg, disability_notes, diet_type, body_goal, exercise_level, goal_type, subjects, app_limits, wake_time, sleep_time, workout_window, assistant_persona, voice_style } = req.body;
    
    const updates = {
      name, age, gender, height_cm, weight_kg,
      disability_notes: disability_notes || null,
      diet_type: diet_type || 'omnivore',
      assistant_persona: assistant_persona || 'Arise',
      voice_style: voice_style || 'male_neutral'
    };
    
    await User.update(req.user.userId, updates);
    
    if (goal_type) {
      await UserGoal.create(req.user.userId, 'study_hours', 7);
    }
    await UserGoal.create(req.user.userId, 'water_cups', 8);
    await UserGoal.create(req.user.userId, 'sleep_hours', 8);
    
    const user = await User.findById(req.user.userId);
    
    const analysis = await groqService.generateInitialAnalysis({
      name: user.name,
      age: user.age,
      gender: user.gender,
      height_cm: user.height_cm,
      weight_kg: user.weight_kg,
      body_goal: body_goal,
      disability_notes: user.disability_notes,
      diet_type: user.diet_type,
      exercise_level: exercise_level,
      goal_type: goal_type
    });
    
    let parsedAnalysis;
    try {
      parsedAnalysis = JSON.parse(analysis);
    } catch (e) {
      parsedAnalysis = { rank: 'E', summary: analysis };
    }
    
    res.json({
      message: 'Onboarding complete',
      analysis: parsedAnalysis,
      rank: parsedAnalysis.rank || 'E'
    });
  } catch (error) {
    console.error('Complete onboarding error:', error);
    res.status(500).json({ error: 'Failed to complete onboarding' });
  }
};

const getRank = async (req, res) => {
  try {
    const user = await User.findById(req.user.userId);
    
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }
    
    const currentRank = user.current_rank;
    const currentXp = user.total_xp;
    const nextRank = RANKS[RANKS.indexOf(currentRank) + 1];
    const nextThreshold = nextRank ? XP_THRESHOLDS[nextRank] : null;
    const progress = nextThreshold 
      ? ((currentXp - XP_THRESHOLDS[currentRank]) / (nextThreshold - XP_THRESHOLDS[currentRank])) * 100
      : 100;
    
    const history = await RankHistory.findByUser(req.user.userId);
    
    res.json({
      current_rank: currentRank,
      total_xp: currentXp,
      rank_title: `${currentRank}-Rank Hunter`,
      next_rank: nextRank,
      next_threshold: nextThreshold,
      progress: Math.min(100, Math.max(0, progress)),
      streak_days: user.streak_days,
      history: history
    });
  } catch (error) {
    console.error('Get rank error:', error);
    res.status(500).json({ error: 'Failed to get rank info' });
  }
};

const addXp = async (req, res) => {
  try {
    const { delta, reason } = req.body;
    
    if (!delta || typeof delta !== 'number') {
      return res.status(400).json({ error: 'Valid XP delta required' });
    }
    
    const user = await User.findById(req.user.userId);
    const oldRank = user.current_rank;
    const oldXp = user.total_xp;
    
    await XpEvent.create(req.user.userId, delta, reason || 'Quest completed');
    
    const newTotalXp = oldXp + delta;
    const newRank = calculateRank(newTotalXp);
    
    let updatedUser;
    if (delta > 0) {
      updatedUser = await User.incrementXp(req.user.userId, delta);
    } else {
      updatedUser = await User.update(req.user.userId, { total_xp: newTotalXp });
    }
    
    let rankUp = false;
    if (newRank !== oldRank) {
      await User.updateRank(req.user.userId, newRank, newTotalXp);
      await RankHistory.create(req.user.userId, oldRank, newRank);
      rankUp = true;
    }
    
    res.json({
      total_xp: newTotalXp,
      current_rank: newRank,
      rank_up: rankUp,
      new_rank: rankUp ? newRank : null,
      delta: delta
    });
  } catch (error) {
    console.error('Add XP error:', error);
    res.status(500).json({ error: 'Failed to add XP' });
  }
};

module.exports = {
  getProfile,
  updateProfileValidation,
  updateProfile,
  completeOnboarding,
  getRank,
  addXp
};