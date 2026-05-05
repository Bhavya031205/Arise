class StudySession {
  final String id;
  final String subject;
  final int durationMinutes;
  final DateTime? completedAt;

  StudySession({
    required this.id,
    required this.subject,
    required this.durationMinutes,
    this.completedAt,
  });

  factory StudySession.fromJson(Map<String, dynamic> json) {
    return StudySession(
      id: json['id'] ?? '',
      subject: json['subject'] ?? '',
      durationMinutes: json['duration_minutes'] ?? 25,
      completedAt: json['completed_at'] != null
          ? DateTime.parse(json['completed_at'])
          : null,
    );
  }
}

class StudyStats {
  final int totalStudyTimeMinutes;
  final int sessionsCompleted;
  final int averageSessionMinutes;
  final List<SubjectStudyTime> bySubject;

  StudyStats({
    required this.totalStudyTimeMinutes,
    required this.sessionsCompleted,
    required this.averageSessionMinutes,
    required this.bySubject,
  });

  factory StudyStats.fromJson(Map<String, dynamic> json) {
    return StudyStats(
      totalStudyTimeMinutes: json['total_study_time_minutes'] ?? 0,
      sessionsCompleted: json['sessions_completed'] ?? 0,
      averageSessionMinutes: json['average_session_minutes'] ?? 0,
      bySubject: (json['by_subject'] as List?)
              ?.map((e) => SubjectStudyTime.fromJson(e))
              .toList() ??
          [],
    );
  }
}

class SubjectStudyTime {
  final String subject;
  final int totalMinutes;
  final int sessions;

  SubjectStudyTime({
    required this.subject,
    required this.totalMinutes,
    required this.sessions,
  });

  factory SubjectStudyTime.fromJson(Map<String, dynamic> json) {
    return SubjectStudyTime(
      subject: json['subject'] ?? '',
      totalMinutes: json['total_minutes'] ?? 0,
      sessions: json['sessions'] ?? 0,
    );
  }
}

class WeeklyStudyReport {
  final String weekStart;
  final String weekEnd;
  final List<DailyStudyData> dailyData;
  final int totalMinutes;
  final int totalSessions;
  final int averageDailyMinutes;

  WeeklyStudyReport({
    required this.weekStart,
    required this.weekEnd,
    required this.dailyData,
    required this.totalMinutes,
    required this.totalSessions,
    required this.averageDailyMinutes,
  });

  factory WeeklyStudyReport.fromJson(Map<String, dynamic> json) {
    return WeeklyStudyReport(
      weekStart: json['week_start'] ?? '',
      weekEnd: json['week_end'] ?? '',
      dailyData: (json['daily_data'] as List?)
              ?.map((e) => DailyStudyData.fromJson(e))
              .toList() ??
          [],
      totalMinutes: json['total_minutes'] ?? 0,
      totalSessions: json['total_sessions'] ?? 0,
      averageDailyMinutes: json['average_daily_minutes'] ?? 0,
    );
  }
}

class DailyStudyData {
  final String date;
  final int studyMinutes;
  final int sessions;

  DailyStudyData({
    required this.date,
    required this.studyMinutes,
    required this.sessions,
  });

  factory DailyStudyData.fromJson(Map<String, dynamic> json) {
    return DailyStudyData(
      date: json['date'] ?? '',
      studyMinutes: json['study_minutes'] ?? 0,
      sessions: json['sessions'] ?? 0,
    );
  }
}