import '../models/quest_model.dart';
import 'api_service.dart';

class QuestService {
  final ApiService _api = ApiService();

  Future<List<Quest>> getDailyQuests() async {
    final response = await _api.get('/quests/daily');
    final List<dynamic> questsJson = response.data['quests'] ?? [];
    return questsJson.map((q) => Quest.fromJson(q)).toList();
  }

  Future<QuestCompletionResult> completeQuest(String questId) async {
    final response = await _api.post('/quests/complete/$questId');
    return QuestCompletionResult.fromJson(response.data);
  }

  Future<Quest> createCustomQuest({
    required String title,
    required String description,
    required int xpReward,
    required String questType,
  }) async {
    final response = await _api.post('/quests/custom', data: {
      'title': title,
      'description': description,
      'xp_reward': xpReward,
      'quest_type': questType,
    });
    return Quest.fromJson(response.data['quest']);
  }
}