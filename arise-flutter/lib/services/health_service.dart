import '../models/health_model.dart';
import 'api_service.dart';

class HealthService {
  final ApiService _api = ApiService();

  Future<HealthLog> logHealth({
    required String logType,
    required double value,
    String? notes,
  }) async {
    final response = await _api.post('/health/log', data: {
      'log_type': logType,
      'value': value,
      'notes': notes,
    });
    return HealthLog.fromJson(response.data['log']);
  }

  Future<HealthStats> getStats({
    String? startDate,
    String? endDate,
    String? logType,
  }) async {
    final response = await _api.get('/health/stats', queryParameters: {
      if (startDate != null) 'start_date': startDate,
      if (endDate != null) 'end_date': endDate,
      if (logType != null) 'log_type': logType,
    });
    return HealthStats.fromJson(response.data);
  }

  Future<HealthLog> logWeight(double weight) async {
    final response = await _api.post('/health/weight', data: {'weight': weight});
    return HealthLog.fromJson(response.data);
  }

  Future<HealthLog> logWater(int cups) async {
    final response = await _api.post('/health/water', data: {'cups': cups});
    return HealthLog.fromJson(response.data);
  }

  Future<HealthLog> logSleep(double hours, {int? quality}) async {
    final response = await _api.post('/health/sleep', data: {
      'hours': hours,
      if (quality != null) 'quality': quality,
    });
    return HealthLog.fromJson(response.data);
  }
}