import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../models/user_model.dart';
import '../services/user_service.dart';

final userServiceProvider = Provider((ref) => UserService());

final userProfileProvider = FutureProvider<User>((ref) async {
  final service = ref.read(userServiceProvider);
  return await service.getProfile();
});

final userRankProvider = FutureProvider<UserRank>((ref) async {
  final service = ref.read(userServiceProvider);
  return await service.getRank();
});

class UserNotifier extends StateNotifier<AsyncValue<User?>> {
  final UserService _userService;

  UserNotifier(this._userService) : super(const AsyncValue.loading());

  Future<void> refresh() async {
    state = const AsyncValue.loading();
    try {
      final user = await _userService.getProfile();
      state = AsyncValue.data(user);
    } catch (e, st) {
      state = AsyncValue.error(e, st);
    }
  }

  Future<void> updateProfile(Map<String, dynamic> updates) async {
    try {
      final user = await _userService.updateProfile(updates);
      state = AsyncValue.data(user);
    } catch (e) {
      rethrow;
    }
  }

  Future<Map<String, dynamic>> completeOnboarding(Map<String, dynamic> data) async {
    return await _userService.completeOnboarding(data);
  }

  Future<void> addXp(int delta, String reason) async {
    try {
      await _userService.addXp(delta, reason);
      await refresh();
    } catch (e) {
      rethrow;
    }
  }
}

final userNotifierProvider = StateNotifierProvider<UserNotifier, AsyncValue<User?>>((ref) {
  return UserNotifier(ref.read(userServiceProvider));
});