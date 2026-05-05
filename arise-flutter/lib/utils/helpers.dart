import '../config/theme.dart';

class Helpers {
  static double calculateBmi(double weightKg, int heightCm) {
    final heightM = heightCm / 100;
    return weightKg / (heightM * heightM);
  }

  static String getBmiCategory(double bmi) {
    if (bmi < 18.5) return 'Underweight';
    if (bmi < 25) return 'Normal';
    if (bmi < 30) return 'Overweight';
    return 'Obese';
  }

  static String getRankTitle(String rank) {
    return '$rank-Rank Hunter';
  }

  static int getXpForNextRank(String currentRank) {
    final thresholds = {
      'E': 501,
      'D': 1501,
      'C': 3501,
      'B': 7001,
      'A': 13001,
      'S': 22001,
    };
    return thresholds[currentRank] ?? 999999;
  }

  static double getProgressToNextRank(int totalXp, String currentRank) {
    final thresholds = {
      'E': 0,
      'D': 501,
      'C': 1501,
      'B': 3501,
      'A': 7001,
      'S': 13001,
      'SS': 22001,
    };

    final currentThreshold = thresholds[currentRank] ?? 0;
    final nextThreshold = thresholds[getNextRank(currentRank)] ?? 99999;

    return ((totalXp - currentThreshold) / (nextThreshold - currentThreshold)).clamp(0.0, 1.0);
  }

  static String getNextRank(String currentRank) {
    final ranks = ['E', 'D', 'C', 'B', 'A', 'S', 'SS'];
    final currentIndex = ranks.indexOf(currentRank);
    if (currentIndex < ranks.length - 1) {
      return ranks[currentIndex + 1];
    }
    return currentRank;
  }

  static Color getRankColor(String rank) {
    return AppTheme.rankColors[rank] ?? AppTheme.textSecondary;
  }

  static String formatDuration(int minutes) {
    if (minutes < 60) return '$minutes min';
    final hours = minutes ~/ 60;
    final mins = minutes % 60;
    return mins > 0 ? '${hours}h ${mins}m' : '${hours}h';
  }

  static String formatTimeAgo(DateTime dateTime) {
    final now = DateTime.now();
    final diff = now.difference(dateTime);
    
    if (diff.inDays > 0) return '${diff.inDays}d ago';
    if (diff.inHours > 0) return '${diff.inHours}h ago';
    if (diff.inMinutes > 0) return '${diff.inMinutes}m ago';
    return 'Just now';
  }

  static String formatDate(DateTime date) {
    return '${date.day}/${date.month}/${date.year}';
  }
}