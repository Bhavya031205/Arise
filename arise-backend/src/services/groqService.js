const config = require('../config');
const redis = require('../config/redis');

const FALLBACK_RESPONSES = {
  workout: "Here's a basic workout for you:\n\n**Beginner Routine:**\n- 10 pushups\n- 20 squats\n- 15-minute walk\n\nComplete this 3 times this week to earn XP!",
  diet: "Based on your profile, here's a basic meal plan:\n\n**Breakfast:** Oatmeal with fruits (400 cal)\n**Lunch:** Grilled chicken salad (500 cal)\n**Dinner:** Fish with vegetables (450 cal)\n\nStay hydrated and avoid processed foods!",
  quest: "Your daily quests:\n1. Complete your workout (50 XP)\n2. Log your meals (30 XP)\n3. Study for 1 hour (40 XP)\n4. Sleep by 10 PM (20 XP)\n\nGood luck, Hunter!",
  motivational: "The System watches your every move. Stay focused on your goals, and power will be granted to you. Keep grinding!",
  assistant: "I'm here to help you on your journey. Ask me about workouts, diet, study tips, or anything else you need guidance on."
};

const groqService = {
  async chat(messages, userId) {
    const cacheKey = `chat:${userId}:${Date.now()}`;
    
    try {
      const response = await fetch(config.groq.baseUrl, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${config.groq.apiKey}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          model: config.groq.model,
          messages: messages,
          max_tokens: config.groq.maxTokens,
          temperature: config.groq.temperature.creative
        })
      });
      
      if (!response.ok) {
        throw new Error(`Groq API error: ${response.status}`);
      }
      
      const data = await response.json();
      return data.choices[0].message.content;
    } catch (error) {
      console.error('Groq API error:', error.message);
      const rank = messages[0]?.rank || 'E';
      return this.getFallbackResponse('assistant', rank);
    }
  },
  
  async generateWorkoutPlan(userProfile) {
    const cacheKey = `workout:${userProfile.rank}:${userProfile.gender}:${userProfile.disability}`;
    
    try {
      const cached = await redis.get(cacheKey);
      if (cached) return JSON.parse(cached);
    } catch (e) {
      console.log('Redis cache get error:', e.message);
    }
    
    const prompt = `Generate a workout plan for a ${userProfile.rank} rank user with profile: gender=${userProfile.gender}, age=${userProfile.age}, height=${userProfile.height}cm, weight=${userProfile.weight}kg, disability=${userProfile.disability}. Format as JSON with exercises, sets, reps, duration.`;
    
    try {
      const response = await fetch(config.groq.baseUrl, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${config.groq.apiKey}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          model: config.groq.model,
          messages: [{ role: 'user', content: prompt }],
          max_tokens: config.groq.maxTokens,
          temperature: config.groq.temperature.structured
        })
      });
      
      if (!response.ok) throw new Error('Groq API error');
      
      const data = await response.json();
      const plan = data.choices[0].message.content;
      
      try {
        await redis.setex(cacheKey, 86400, plan);
      } catch (e) {
        console.log('Redis cache set error:', e.message);
      }
      
      return plan;
    } catch (error) {
      console.error('Workout plan generation error:', error.message);
      return this.getFallbackResponse('workout', userProfile.rank);
    }
  },
  
  async generateDietPlan(userProfile) {
    const cacheKey = `diet:${userProfile.rank}:${userProfile.diet}:${userProfile.gender}`;
    
    try {
      const cached = await redis.get(cacheKey);
      if (cached) return JSON.parse(cached);
    } catch (e) {
      console.log('Redis cache get error:', e.message);
    }
    
    const prompt = `Generate a daily diet plan for a ${userProfile.rank} rank user with: gender=${userProfile.gender}, age=${userProfile.age}, weight=${userProfile.weight}kg, diet type=${userProfile.diet}. Include breakfast, lunch, dinner, snacks with calories and macros. Format as JSON.`;
    
    try {
      const response = await fetch(config.groq.baseUrl, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${config.groq.apiKey}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          model: config.groq.model,
          messages: [{ role: 'user', content: prompt }],
          max_tokens: config.groq.maxTokens,
          temperature: config.groq.temperature.structured
        })
      });
      
      if (!response.ok) throw new Error('Groq API error');
      
      const data = await response.json();
      const plan = data.choices[0].message.content;
      
      try {
        await redis.setex(cacheKey, 86400, plan);
      } catch (e) {
        console.log('Redis cache set error:', e.message);
      }
      
      return plan;
    } catch (error) {
      console.error('Diet plan generation error:', error.message);
      return this.getFallbackResponse('diet', userProfile.rank);
    }
  },
  
  async generateDailyQuests(userProfile) {
    const cacheKey = `quests:${userProfile.rank}:${userProfile.id}:${new Date().toISOString().split('T')[0]}`;
    
    try {
      const cached = await redis.get(cacheKey);
      if (cached) return JSON.parse(cached);
    } catch (e) {
      console.log('Redis cache get error:', e.message);
    }
    
    const prompt = `Generate 5 daily quests for a ${userProfile.rank} rank user. Include: title, description, xp_reward (10-100 based on difficulty), quest_type (fitness/diet/study/sleep/screen_time/mindfulness). Return as JSON array.`;
    
    try {
      const response = await fetch(config.groq.baseUrl, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${config.groq.apiKey}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          model: config.groq.model,
          messages: [{ role: 'user', content: prompt }],
          max_tokens: config.groq.maxTokens,
          temperature: config.groq.temperature.structured
        })
      });
      
      if (!response.ok) throw new Error('Groq API error');
      
      const data = await response.json();
      const quests = data.choices[0].message.content;
      
      try {
        await redis.setex(cacheKey, 86400, quests);
      } catch (e) {
        console.log('Redis cache set error:', e.message);
      }
      
      return quests;
    } catch (error) {
      console.error('Quest generation error:', error.message);
      return this.getFallbackResponse('quest', userProfile.rank);
    }
  },
  
  async generateInitialAnalysis(userProfile) {
    const prompt = `Analyze this user and provide a Solo Leveling themed ranking and personalized route summary:
    
    Name: ${userProfile.name}
    Age: ${userProfile.age}
    Gender: ${userProfile.gender}
    Height: ${userProfile.height_cm}cm
    Weight: ${userProfile.weight_kg}kg
    Body Goal: ${userProfile.body_goal}
    Disability: ${userProfile.disability_notes || 'None'}
    Diet: ${userProfile.diet_type}
    Exercise Level: ${userProfile.exercise_level}
    Study/Work: ${userProfile.goal_type}
    
    Calculate BMI and provide: fitness rank (E/D/C/B/A/S/SS), XP threshold, first 3 starter quests, and a motivational summary. Format as detailed JSON.`;
    
    try {
      const response = await fetch(config.groq.baseUrl, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${config.groq.apiKey}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          model: config.groq.model,
          messages: [{ role: 'user', content: prompt }],
          max_tokens: 2048,
          temperature: config.groq.temperature.creative
        })
      });
      
      if (!response.ok) throw new Error('Groq API error');
      
      const data = await response.json();
      return data.choices[0].message.content;
    } catch (error) {
      console.error('Initial analysis error:', error.message);
      return this.generateFallbackAnalysis(userProfile);
    }
  },
  
  getFallbackResponse(type, rank) {
    const fallbackResponses = {
      workout: {
        E: { exercises: [{ name: 'Pushups', sets: 3, reps: 10 }, { name: 'Squats', sets: 3, reps: 20 }, { name: 'Walk', duration: '15 min' }] },
        D: { exercises: [{ name: 'Pushups', sets: 4, reps: 20 }, { name: 'Squats', sets: 4, reps: 30 }, { name: 'Run', duration: '5 km' }] },
        C: { exercises: [{ name: 'Pushups', sets: 5, reps: 100 }, { name: 'Situps', sets: 5, reps: 100 }, { name: 'Run', duration: '10 km' }] },
        B: { exercises: [{ name: 'Weight Training', sets: 4, reps: 12 }, { name: 'HIIT', duration: '30 min' }, { name: 'Yoga', duration: '30 min' }] },
        A: { exercises: [{ name: 'Full Split Routine', duration: '60 min' }, { name: 'Cardio', duration: '45 min' }] },
        S: { exercises: [{ name: 'Elite Training', duration: '90 min' }] },
        SS: { exercises: [{ name: 'Custom Elite Plan', duration: '120 min' }] }
      },
      diet: {
        breakfast: 'Oatmeal with banana',
        lunch: 'Grilled chicken with rice',
        dinner: 'Salmon with vegetables',
        snacks: ['Protein shake', 'Nuts'],
        calories: 2000
      },
      quest: [
        { title: 'Complete Workout', description: 'Finish your daily exercise routine', xp_reward: 50, quest_type: 'fitness' },
        { title: 'Log Meals', description: 'Track your food intake', xp_reward: 30, quest_type: 'diet' },
        { title: 'Study Session', description: 'Study for at least 1 hour', xp_reward: 40, quest_type: 'study' }
      ],
      assistant: "The System is always watching. I'm here to guide you on your journey to become stronger. What do you need help with?"
    };
    
    return JSON.stringify(fallbackResponses[type]?.[rank] || fallbackResponses[type] || FALLBACK_RESPONSES[type]);
  },
  
  generateFallbackAnalysis(userProfile) {
    const bmi = (userProfile.weight_kg / ((userProfile.height_cm / 100) ** 2)).toFixed(1);
    let rank = 'E';
    if (bmi >= 18.5 && bmi < 25) rank = 'D';
    if (bmi >= 25 && bmi < 30) rank = 'C';
    
    return JSON.stringify({
      bmi: bmi,
      rank: rank,
      rankTitle: `${rank}-Rank Hunter`,
      xpThreshold: rank === 'E' ? 500 : rank === 'D' ? 1500 : rank === 'C' ? 3500 : 0,
      summary: `Welcome, ${userProfile.name}. The System has chosen you. Your journey as a ${rank}-Rank Hunter begins now.`,
      starterQuests: [
        { title: 'First Steps', description: 'Complete your onboarding workout', xp_reward: 100 },
        { title: 'Diet Tracker', description: 'Log your first meal', xp_reward: 50 },
        { title: 'Study Session', description: 'Complete 30 minutes of study', xp_reward: 50 }
      ]
    });
  }
};

module.exports = groqService;