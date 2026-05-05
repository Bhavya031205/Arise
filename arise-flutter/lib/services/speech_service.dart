import 'package:speech_to_text/speech_to_text.dart';
import 'package:speech_to_text/speech_recognition_result.dart';

class SpeechService {
  static final SpeechService _instance = SpeechService._internal();
  factory SpeechService() => _instance;

  final SpeechToText _speech = SpeechToText();
  bool _isInitialized = false;
  bool _isListening = false;
  String _lastWords = '';
  Function(String)? _onResultCallback;
  Function? _onListeningCallback;

  SpeechService._internal();

  Future<bool> initialize() async {
    if (_isInitialized) return true;
    
    _isInitialized = await _speech.initialize(
      onError: (error) => print('Speech error: $error'),
      onStatus: (status) {
        if (status == 'done' || status == 'notListening') {
          _isListening = false;
        }
      },
    );
    
    return _isInitialized;
  }

  Future<void> startListening({
    required Function(String) onResult,
    Function? onListening,
  }) async {
    if (!_isInitialized) {
      await initialize();
    }
    
    if (!_isInitialized) return;
    
    _onResultCallback = onResult;
    _onListeningCallback = onListening;
    _isListening = true;
    
    await _speech.listen(
      onResult: (SpeechRecognitionResult result) {
        _lastWords = result.recognizedWords;
        if (result.finalResult && _onResultCallback != null) {
          _onResultCallback!(_lastWords);
        }
      },
      listenFor: const Duration(seconds: 30),
      pauseFor: const Duration(seconds: 3),
      partialResults: true,
      cancelOnError: true,
    );
    
    _onListeningCallback?.call();
  }

  Future<void> stopListening() async {
    await _speech.stop();
    _isListening = false;
  }

  Future<void> cancelListening() async {
    await _speech.cancel();
    _isListening = false;
  }

  bool get isListening => _isListening;
  String get lastWords => _lastWords;
  bool get isAvailable => _isInitialized;

  Future<List<LocaleName>> getLocales() async {
    if (!_isInitialized) {
      await initialize();
    }
    return _speech.locales();
  }
}