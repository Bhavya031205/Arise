class ApiConfig {
  static const String baseUrl = 'http://10.0.2.2:3000/api';
  static const int connectTimeout = 30000;
  static const int receiveTimeout = 30000;
}

class StorageKeys {
  static const String accessToken = 'access_token';
  static const String refreshToken = 'refresh_token';
  static const String onboardingComplete = 'onboarding_complete';
  static const String userId = 'user_id';
  static const String userRank = 'user_rank';
  static const String assistantPersona = 'assistant_persona';
  static const String voiceStyle = 'voice_style';
}