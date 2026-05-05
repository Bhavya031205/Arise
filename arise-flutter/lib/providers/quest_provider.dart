import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../models/quest_model.dart';
import '../services/quest_service.dart';

final questServiceProvider = Provider((ref) => QuestService());

final dailyQuestsProvider = FutureProvider<List<Quest>>((ref) async {
  final service = ref.read(questServiceProvider);
  return await service.getDailyQuests();
});

class QuestNotifier extends StateNotifier<AsyncValue<List<Quest>>> {
  final QuestService _questService;

  QuestNotifier(this._questService) : super(const AsyncValue.loading());

  Future<void> refresh() async {
    state = const AsyncValue.loading();
    try {
      final quests = await _questService.getDailyQuests();
      state = AsyncValue.data(quests);
    } catch (e, st) {
      state = AsyncValue.error(e, st);
    }
  }

  Future<QuestCompletionResult> completeQuest(String questId) async {
    final result = await _questService.completeQuest(questId);
    await refresh();
    return result;
  }
}

final questNotifierProvider = StateNotifierProvider<QuestNotifier, AsyncValue<List<Quest>>>((ref) {
  return QuestNotifier(ref.read(questServiceProvider));
});