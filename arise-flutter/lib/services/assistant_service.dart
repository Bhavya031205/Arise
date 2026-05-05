import 'api_service.dart';

class AssistantService {
  final ApiService _api = ApiService();

  Future<Map<String, dynamic>> chat(String message) async {
    final response = await _api.post('/assistant/chat', data: {
      'message': message,
    });
    return response.data;
  }

  Future<List<Map<String, dynamic>>> getConversationHistory() async {
    final response = await _api.get('/assistant/history');
    return List<Map<String, dynamic>>.from(response.data['history'] ?? []);
  }

  Future<void> clearConversationHistory() async {
    await _api.delete('/assistant/history');
  }

  Future<String> getDailyBriefing() async {
    final response = await _api.get('/assistant/briefing');
    return response.data['briefing'] ?? '';
  }
}