class Quest {
  final String id;
  final String title;
  final String description;
  final int xpReward;
  final String questType;
  final bool completed;
  final DateTime? dueDate;

  Quest({
    required this.id,
    required this.title,
    required this.description,
    required this.xpReward,
    required this.questType,
    required this.completed,
    this.dueDate,
  });

  factory Quest.fromJson(Map<String, dynamic> json) {
    return Quest(
      id: json['id'] ?? '',
      title: json['title'] ?? '',
      description: json['description'] ?? '',
      xpReward: json['xp_reward'] ?? 0,
      questType: json['quest_type'] ?? '',
      completed: json['completed'] ?? false,
      dueDate: json['due_date'] != null ? DateTime.parse(json['due_date']) : null,
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'id': id,
      'title': title,
      'description': description,
      'xp_reward': xpReward,
      'quest_type': questType,
      'completed': completed,
      'due_date': dueDate?.toIso8601String(),
    };
  }
}

class QuestCompletionResult {
  final String message;
  final int xpEarned;
  final int newTotalXp;
  final String currentRank;
  final bool rankUp;
  final String? newRank;

  QuestCompletionResult({
    required this.message,
    required this.xpEarned,
    required this.newTotalXp,
    required this.currentRank,
    required this.rankUp,
    this.newRank,
  });

  factory QuestCompletionResult.fromJson(Map<String, dynamic> json) {
    return QuestCompletionResult(
      message: json['message'] ?? '',
      xpEarned: json['xp_earned'] ?? 0,
      newTotalXp: json['new_total_xp'] ?? 0,
      currentRank: json['current_rank'] ?? 'E',
      rankUp: json['rank_up'] ?? false,
      newRank: json['new_rank'],
    );
  }
}