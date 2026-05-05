class User {
  final String id;
  final String name;
  final String email;
  final int? age;
  final String? gender;
  final int? heightCm;
  final double? weightKg;
  final String? disabilityNotes;
  final String? dietType;
  final String currentRank;
  final int totalXp;
  final int streakDays;
  final String? assistantPersona;
  final String? voiceStyle;
  final DateTime createdAt;

  User({
    required this.id,
    required this.name,
    required this.email,
    this.age,
    this.gender,
    this.heightCm,
    this.weightKg,
    this.disabilityNotes,
    this.dietType,
    required this.currentRank,
    required this.totalXp,
    required this.streakDays,
    this.assistantPersona,
    this.voiceStyle,
    required this.createdAt,
  });

  factory User.fromJson(Map<String, dynamic> json) {
    return User(
      id: json['id'] ?? '',
      name: json['name'] ?? '',
      email: json['email'] ?? '',
      age: json['age'],
      gender: json['gender'],
      heightCm: json['height_cm'],
      weightKg: json['weight_kg']?.toDouble(),
      disabilityNotes: json['disability_notes'],
      dietType: json['diet_type'],
      currentRank: json['current_rank'] ?? 'E',
      totalXp: json['total_xp'] ?? 0,
      streakDays: json['streak_days'] ?? 0,
      assistantPersona: json['assistant_persona'],
      voiceStyle: json['voice_style'],
      createdAt: DateTime.parse(json['created_at'] ?? DateTime.now().toIso8601String()),
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'id': id,
      'name': name,
      'email': email,
      'age': age,
      'gender': gender,
      'height_cm': heightCm,
      'weight_kg': weightKg,
      'disability_notes': disabilityNotes,
      'diet_type': dietType,
      'current_rank': currentRank,
      'total_xp': totalXp,
      'streak_days': streakDays,
      'assistant_persona': assistantPersona,
      'voice_style': voiceStyle,
    };
  }
}

class UserRank {
  final String currentRank;
  final int totalXp;
  final String rankTitle;
  final String? nextRank;
  final int? nextThreshold;
  final double progress;
  final int streakDays;

  UserRank({
    required this.currentRank,
    required this.totalXp,
    required this.rankTitle,
    this.nextRank,
    this.nextThreshold,
    required this.progress,
    required this.streakDays,
  });

  factory UserRank.fromJson(Map<String, dynamic> json) {
    return UserRank(
      currentRank: json['current_rank'] ?? 'E',
      totalXp: json['total_xp'] ?? 0,
      rankTitle: json['rank_title'] ?? '',
      nextRank: json['next_rank'],
      nextThreshold: json['next_threshold'],
      progress: (json['progress'] ?? 0).toDouble(),
      streakDays: json['streak_days'] ?? 0,
    );
  }
}