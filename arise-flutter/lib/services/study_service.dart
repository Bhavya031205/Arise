import '../models/study_model.dart';
import 'api_service.dart';

class StudyService {
  final ApiService _api = ApiService();

  Future<StudySession> startSession({
    required String subject,
    int durationMinutes = 25,
  }) async {
    final response = await _api.post('/study/session', data: {
      'subject': subject,
      'duration_minutes': durationMinutes,
    });
    return StudySession.fromJson(response.data['session']);
  }

  Future<Map<String, dynamic>> completeSession(String sessionId, {int? actualDuration}) async {
    final response = await _api.post('/study/session/$sessionId/complete', data: {
      if (actualDuration != null) 'actual_duration': actualDuration,
    });
    return response.data;
  }

  Future<StudyStats> getStats({int weeks = 1}) async {
    final response = await _api.get('/study/stats', queryParameters: {'weeks': weeks});
    return StudyStats.fromJson(response.data);
  }

  Future<WeeklyStudyReport> getWeeklyReport() async {
    final response = await _api.get('/study/weekly');
    return WeeklyStudyReport.fromJson(response.data);
  }
}