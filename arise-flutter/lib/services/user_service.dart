import '../models/user_model.dart';
import 'api_service.dart';

class UserService {
  final ApiService _api = ApiService();

  Future<User> getProfile() async {
    final response = await _api.get('/user/profile');
    return User.fromJson(response.data);
  }

  Future<User> updateProfile(Map<String, dynamic> updates) async {
    final response = await _api.put('/user/profile', data: updates);
    return User.fromJson(response.data['user']);
  }

  Future<Map<String, dynamic>> completeOnboarding(Map<String, dynamic> data) async {
    final response = await _api.post('/user/onboarding', data: data);
    return response.data;
  }

  Future<UserRank> getRank() async {
    final response = await _api.get('/user/rank');
    return UserRank.fromJson(response.data);
  }

  Future<Map<String, dynamic>> addXp(int delta, String reason) async {
    final response = await _api.post('/user/xp', data: {'delta': delta, 'reason': reason});
    return response.data;
  }
}