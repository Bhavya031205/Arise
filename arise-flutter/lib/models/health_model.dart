class HealthLog {
  final String id;
  final String logType;
  final double value;
  final String? notes;
  final DateTime loggedAt;

  HealthLog({
    required this.id,
    required this.logType,
    required this.value,
    this.notes,
    required this.loggedAt,
  });

  factory HealthLog.fromJson(Map<String, dynamic> json) {
    return HealthLog(
      id: json['id'] ?? '',
      logType: json['log_type'] ?? '',
      value: (json['value'] ?? 0).toDouble(),
      notes: json['notes'],
      loggedAt: DateTime.parse(json['logged_at'] ?? DateTime.now().toIso8601String()),
    );
  }
}

class HealthStats {
  final Map<String, List<DailyStat>> stats;
  final List<HealthLog> recentLogs;
  final String startDate;
  final String endDate;

  HealthStats({
    required this.stats,
    required this.recentLogs,
    required this.startDate,
    required this.endDate,
  });

  factory HealthStats.fromJson(Map<String, dynamic> json) {
    final Map<String, List<DailyStat>> statsMap = {};
    if (json['stats'] != null) {
      (json['stats'] as Map<String, dynamic>).forEach((key, value) {
        statsMap[key] = (value as List).map((e) => DailyStat.fromJson(e)).toList();
      });
    }

    return HealthStats(
      stats: statsMap,
      recentLogs: (json['recent_logs'] as List?)
              ?.map((e) => HealthLog.fromJson(e))
              .toList() ??
          [],
      startDate: json['period']?['start'] ?? '',
      endDate: json['period']?['end'] ?? '',
    );
  }
}

class DailyStat {
  final String date;
  final double avgValue;
  final double totalValue;

  DailyStat({
    required this.date,
    required this.avgValue,
    required this.totalValue,
  });

  factory DailyStat.fromJson(Map<String, dynamic> json) {
    return DailyStat(
      date: json['date'] ?? '',
      avgValue: (json['avg_value'] ?? 0).toDouble(),
      totalValue: (json['total_value'] ?? 0).toDouble(),
    );
  }
}