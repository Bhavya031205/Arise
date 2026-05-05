import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../services/assistant_service.dart';
import '../services/tts_service.dart';

final assistantServiceProvider = Provider((ref) => AssistantService());
final ttsServiceProvider = Provider((ref) => TtsService());

class ChatMessage {
  final String role;
  final String content;
  final DateTime timestamp;

  ChatMessage({
    required this.role,
    required this.content,
    required this.timestamp,
  });
}

class AssistantState {
  final List<ChatMessage> messages;
  final bool isLoading;
  final bool isSpeaking;
  final String? error;

  AssistantState({
    this.messages = const [],
    this.isLoading = false,
    this.isSpeaking = false,
    this.error,
  });

  AssistantState copyWith({
    List<ChatMessage>? messages,
    bool? isLoading,
    bool? isSpeaking,
    String? error,
  }) {
    return AssistantState(
      messages: messages ?? this.messages,
      isLoading: isLoading ?? this.isLoading,
      isSpeaking: isSpeaking ?? this.isSpeaking,
      error: error,
    );
  }
}

class AssistantNotifier extends StateNotifier<AssistantState> {
  final AssistantService _assistantService;
  final TtsService _ttsService;

  AssistantNotifier(this._assistantService, this._ttsService) : super(AssistantState());

  Future<void> sendMessage(String message) async {
    state = state.copyWith(isLoading: true, error: null);

    state = state.copyWith(
      messages: [
        ...state.messages,
        ChatMessage(role: 'user', content: message, timestamp: DateTime.now()),
      ],
    );

    try {
      final response = await _assistantService.chat(message);
      final reply = response['response'] as String;

      state = state.copyWith(
        isLoading: false,
        messages: [
          ...state.messages,
          ChatMessage(role: 'assistant', content: reply, timestamp: DateTime.now()),
        ],
      );

      await _ttsService.speak(reply);
      state = state.copyWith(isSpeaking: true);

      _ttsService.setCompletionHandler(() {
        state = state.copyWith(isSpeaking: false);
      });
    } catch (e) {
      state = state.copyWith(isLoading: false, error: e.toString());
    }
  }

  Future<void> speakText(String text) async {
    await _ttsService.speak(text);
    state = state.copyWith(isSpeaking: true);
  }

  Future<void> stopSpeaking() async {
    await _ttsService.stop();
    state = state.copyWith(isSpeaking: false);
  }

  void setVoiceStyle(String style) {
    _ttsService.setVoiceStyle(style);
  }

  Future<void> clearHistory() async {
    await _assistantService.clearConversationHistory();
    state = AssistantState();
  }

  Future<String> getDailyBriefing() async {
    return await _assistantService.getDailyBriefing();
  }
}

final assistantProvider = StateNotifierProvider<AssistantNotifier, AssistantState>((ref) {
  return AssistantNotifier(
    ref.read(assistantServiceProvider),
    ref.read(ttsServiceProvider),
  );
});