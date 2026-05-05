import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:shared_preferences/shared_preferences.dart';
import '../../../config/theme.dart';
import '../../../config/api_config.dart';
import '../../../services/auth_service.dart';

class OnboardingScreen extends ConsumerStatefulWidget {
  const OnboardingScreen({super.key});

  @override
  ConsumerState<OnboardingScreen> createState() => _OnboardingScreenState();
}

class _OnboardingScreenState extends ConsumerState<OnboardingScreen> {
  final PageController _pageController = PageController();
  int _currentPage = 0;
  
  String _name = '';
  int _age = 18;
  String _gender = 'Male';
  int _height = 170;
  double _weight = 70;
  String _bodyGoal = 'general_fitness';
  String _disability = 'none';
  String _dietType = 'omnivore';
  String _exerciseLevel = 'beginner';
  int _exerciseDays = 3;
  String _goalType = 'student';
  String _subjects = '';
  Map<String, int> _appLimits = {};
  TimeOfDay _wakeTime = const TimeOfDay(hour: 7, minute: 0);
  TimeOfDay _sleepTime = const TimeOfDay(hour: 22, minute: 0);
  String _workoutWindow = 'morning';
  String _assistantPersona = 'Arise';
  String _voiceStyle = 'male_neutral';
  
  String _email = '';
  String _password = '';
  bool _isLoading = false;

  @override
  void dispose() {
    _pageController.dispose();
    super.dispose();
  }

  void nextPage() {
    _pageController.nextPage(
      duration: const Duration(milliseconds: 300),
      curve: Curves.easeInOut,
    );
  }

  void previousPage() {
    _pageController.previousPage(
      duration: const Duration(milliseconds: 300),
      curve: Curves.easeInOut,
    );
  }

  Future<void> _completeOnboarding() async {
    setState(() => _isLoading = true);
    
    try {
      final authService = AuthService();
      await authService.register(name: _name.isNotEmpty ? _name : 'Hunter', email: _email, password: _password);
      
      final prefs = await SharedPreferences.getInstance();
      await prefs.setBool(StorageKeys.onboardingComplete, true);
      
      if (mounted) {
        Navigator.of(context).pushReplacementNamed('/home');
      }
    } catch (e) {
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(content: Text('Error: $e')),
        );
      }
    } finally {
      if (mounted) setState(() => _isLoading = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: AppTheme.primaryBlack,
      body: SafeArea(
        child: Column(
          children: [
            Padding(
              padding: const EdgeInsets.all(16),
              child: Row(
                mainAxisAlignment: MainAxisAlignment.spaceBetween,
                children: [
                  if (_currentPage > 0)
                    IconButton(
                      icon: const Icon(Icons.arrow_back, color: AppTheme.textPrimary),
                      onPressed: previousPage,
                    )
                  else
                    const SizedBox(width: 48),
                  Text(
                    'Step ${_currentPage + 1} of 10',
                    style: const TextStyle(color: AppTheme.textSecondary),
                  ),
                  const SizedBox(width: 48),
                ],
              ),
            ),
            Expanded(
              child: PageView(
                controller: _pageController,
                onPageChanged: (page) => setState(() => _currentPage = page),
                physics: const NeverScrollableScrollPhysics(),
                children: [
                  _buildWelcomePage(),
                  _buildBasicInfoPage(),
                  _buildBodyStatsPage(),
                  _buildDisabilityPage(),
                  _buildDietPage(),
                  _buildExercisePage(),
                  _buildGoalsPage(),
                  _buildAppLimitsPage(),
                  _buildSchedulePage(),
                  _buildAccountPage(),
                ],
              ),
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildWelcomePage() {
    return Padding(
      padding: const EdgeInsets.all(24),
      child: Column(
        mainAxisAlignment: MainAxisAlignment.center,
        children: [
          Container(
            width: 100,
            height: 100,
            decoration: BoxDecoration(
              shape: BoxShape.circle,
              gradient: const LinearGradient(
                colors: [AppTheme.electricPurple, AppTheme.iceBlue],
              ),
              boxShadow: [
                BoxShadow(
                  color: AppTheme.electricPurple.withOpacity(0.5),
                  blurRadius: 20,
                ),
              ],
            ),
            child: const Icon(Icons.arrow_upward_rounded, size: 50, color: Colors.white),
          ),
          const SizedBox(height: 32),
          const Text(
            'The System Has Chosen You',
            style: TextStyle(fontSize: 28, fontWeight: FontWeight.bold, color: AppTheme.textPrimary),
            textAlign: TextAlign.center,
          ),
          const SizedBox(height: 16),
          const Text(
            'Your journey as a Hunter begins now.\nAnswer truthfully, and power shall be granted.',
            style: TextStyle(fontSize: 16, color: AppTheme.textSecondary),
            textAlign: TextAlign.center,
          ),
          const SizedBox(height: 48),
          ElevatedButton(
            onPressed: nextPage,
            style: ElevatedButton.styleFrom(
              backgroundColor: AppTheme.electricPurple,
              padding: const EdgeInsets.symmetric(horizontal: 48, vertical: 16),
            ),
            child: const Text('BEGIN JOURNEY'),
          ),
        ],
      ),
    );
  }

  Widget _buildBasicInfoPage() {
    return Padding(
      padding: const EdgeInsets.all(24),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          const Text('Who are you, Hunter?', style: TextStyle(fontSize: 24, fontWeight: FontWeight.bold, color: AppTheme.textPrimary)),
          const SizedBox(height: 8),
          const Text('Tell us about yourself', style: TextStyle(color: AppTheme.textSecondary)),
          const SizedBox(height: 32),
          TextField(
            decoration: const InputDecoration(labelText: 'Your Name', hintText: 'Enter your name'),
            onChanged: (v) => _name = v,
          ),
          const SizedBox(height: 16),
          Text('Age: $_age', style: const TextStyle(color: AppTheme.textPrimary)),
          Slider(value: _age.toDouble(), min: 10, max: 100, divisions: 90, onChanged: (v) => setState(() => _age = v.toInt())),
          const SizedBox(height: 16),
          const Text('Gender', style: TextStyle(color: AppTheme.textPrimary)),
          const SizedBox(height: 8),
          Wrap(
            spacing: 8,
            children: ['Male', 'Female', 'Non-binary', 'Prefer not to say']
                .map((g) => ChoiceChip(label: Text(g), selected: _gender == g, onSelected: (s) => setState(() => _gender = g)))
                .toList(),
          ),
          const Spacer(),
          SizedBox(width: double.infinity, child: ElevatedButton(onPressed: nextPage, child: const Text('NEXT'))),
        ],
      ),
    );
  }

  Widget _buildBodyStatsPage() {
    return Padding(
      padding: const EdgeInsets.all(24),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          const Text('Your Body', style: TextStyle(fontSize: 24, fontWeight: FontWeight.bold, color: AppTheme.textPrimary)),
          const SizedBox(height: 8),
          const Text('For accurate fitness planning', style: TextStyle(color: AppTheme.textSecondary)),
          const SizedBox(height: 32),
          Text('Height: $_height cm', style: const TextStyle(color: AppTheme.textPrimary)),
          Slider(value: _height.toDouble(), min: 100, max: 220, divisions: 120, onChanged: (v) => setState(() => _height = v.toInt())),
          const SizedBox(height: 16),
          Text('Weight: ${_weight.toStringAsFixed(1)} kg', style: const TextStyle(color: AppTheme.textPrimary)),
          Slider(value: _weight, min: 30, max: 200, divisions: 170, onChanged: (v) => setState(() => _weight = v)),
          const SizedBox(height: 16),
          const Text('Body Goal', style: TextStyle(color: AppTheme.textPrimary)),
          const SizedBox(height: 8),
          Wrap(
            spacing: 8,
            children: [
              ChoiceChip(label: const Text('Lose Fat'), selected: _bodyGoal == 'lose_fat', onSelected: (s) => setState(() => _bodyGoal = 'lose_fat')),
              ChoiceChip(label: const Text('Gain Muscle'), selected: _bodyGoal == 'gain_muscle', onSelected: (s) => setState(() => _bodyGoal = 'gain_muscle')),
              ChoiceChip(label: const Text('Maintain'), selected: _bodyGoal == 'maintain', onSelected: (s) => setState(() => _bodyGoal = 'maintain')),
              ChoiceChip(label: const Text('General'), selected: _bodyGoal == 'general_fitness', onSelected: (s) => setState(() => _bodyGoal = 'general_fitness')),
            ],
          ),
          const Spacer(),
          SizedBox(width: double.infinity, child: ElevatedButton(onPressed: nextPage, child: const Text('NEXT'))),
        ],
      ),
    );
  }

  Widget _buildDisabilityPage() {
    return Padding(
      padding: const EdgeInsets.all(24),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          const Text('Physical Limitations', style: TextStyle(fontSize: 24, fontWeight: FontWeight.bold, color: AppTheme.textPrimary)),
          const SizedBox(height: 8),
          const Text('For adapted workout plans', style: TextStyle(color: AppTheme.textSecondary)),
          const SizedBox(height: 24),
          Wrap(
            spacing: 8,
            runSpacing: 8,
            children: ['none', 'upper_body_limited', 'lower_body_limited', 'wheelchair_user', 'chronic_pain', 'other']
                .map((d) => ChoiceChip(label: Text(d.replaceAll('_', ' ').toUpperCase()), selected: _disability == d, onSelected: (s) => setState(() => _disability = d)))
                .toList(),
          ),
          const Spacer(),
          SizedBox(width: double.infinity, child: ElevatedButton(onPressed: nextPage, child: const Text('NEXT'))),
        ],
      ),
    );
  }

  Widget _buildDietPage() {
    return Padding(
      padding: const EdgeInsets.all(24),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          const Text('Diet Type', style: TextStyle(fontSize: 24, fontWeight: FontWeight.bold, color: AppTheme.textPrimary)),
          const SizedBox(height: 8),
          const Text('Your nutritional preferences', style: TextStyle(color: AppTheme.textSecondary)),
          const SizedBox(height: 24),
          Wrap(
            spacing: 8,
            runSpacing: 8,
            children: ['omnivore', 'vegetarian', 'vegan', 'keto', 'halal', 'other']
                .map((d) => ChoiceChip(label: Text(d.toUpperCase()), selected: _dietType == d, onSelected: (s) => setState(() => _dietType = d)))
                .toList(),
          ),
          const Spacer(),
          SizedBox(width: double.infinity, child: ElevatedButton(onPressed: nextPage, child: const Text('NEXT'))),
        ],
      ),
    );
  }

  Widget _buildExercisePage() {
    return Padding(
      padding: const EdgeInsets.all(24),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          const Text('Exercise Level', style: TextStyle(fontSize: 24, fontWeight: FontWeight.bold, color: AppTheme.textPrimary)),
          const SizedBox(height: 8),
          const Text('Current fitness baseline', style: TextStyle(color: AppTheme.textSecondary)),
          const SizedBox(height: 16),
          Wrap(
            spacing: 8,
            children: ['none', 'beginner', 'intermediate', 'advanced']
                .map((e) => ChoiceChip(label: Text(e.toUpperCase()), selected: _exerciseLevel == e, onSelected: (s) => setState(() => _exerciseLevel = e)))
                .toList(),
          ),
          const SizedBox(height: 24),
          Text('Days per week: $_exerciseDays', style: const TextStyle(color: AppTheme.textPrimary)),
          Slider(value: _exerciseDays.toDouble(), min: 0, max: 7, divisions: 7, onChanged: (v) => setState(() => _exerciseDays = v.toInt())),
          const Spacer(),
          SizedBox(width: double.infinity, child: ElevatedButton(onPressed: nextPage, child: const Text('NEXT'))),
        ],
      ),
    );
  }

  Widget _buildGoalsPage() {
    return Padding(
      padding: const EdgeInsets.all(24),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          const Text('Your Goals', style: TextStyle(fontSize: 24, fontWeight: FontWeight.bold, color: AppTheme.textPrimary)),
          const SizedBox(height: 8),
          const Text('What drives you?', style: TextStyle(color: AppTheme.textSecondary)),
          const SizedBox(height: 16),
          Wrap(
            spacing: 8,
            children: ['student', 'working_professional', 'both', 'neither']
                .map((g) => ChoiceChip(label: Text(g.replaceAll('_', ' ').toUpperCase()), selected: _goalType == g, onSelected: (s) => setState(() => _goalType = g)))
                .toList(),
          ),
          const SizedBox(height: 16),
          TextField(
            decoration: const InputDecoration(labelText: 'Subjects/Role', hintText: 'e.g., Math, Coding, Engineer'),
            onChanged: (v) => _subjects = v,
          ),
          const Spacer(),
          SizedBox(width: double.infinity, child: ElevatedButton(onPressed: nextPage, child: const Text('NEXT'))),
        ],
      ),
    );
  }

  Widget _buildAppLimitsPage() {
    return Padding(
      padding: const EdgeInsets.all(24),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          const Text('Addictive Apps', style: TextStyle(fontSize: 24, fontWeight: FontWeight.bold, color: AppTheme.textPrimary)),
          const SizedBox(height: 8),
          const Text('Set your current daily limits', style: TextStyle(color: AppTheme.textSecondary)),
          const SizedBox(height: 16),
          ...['instagram', 'youtube', 'twitter', 'tiktok', 'reddit', 'gaming'].map((app) {
            return Padding(
              padding: const EdgeInsets.symmetric(vertical: 4),
              child: Row(
                children: [
                  Expanded(child: Text(app.toUpperCase(), style: const TextStyle(color: AppTheme.textPrimary))),
                  SizedBox(
                    width: 80,
                    child: Slider(
                      value: (_appLimits[app] ?? 60).toDouble(),
                      min: 0,
                      max: 240,
                      divisions: 24,
                      onChanged: (v) => setState(() => _appLimits[app] = v.toInt()),
                    ),
                  ),
                  Text('${_appLimits[app] ?? 60}m', style: const TextStyle(color: AppTheme.textSecondary)),
                ],
              ),
            );
          }),
          const Spacer(),
          SizedBox(width: double.infinity, child: ElevatedButton(onPressed: nextPage, child: const Text('NEXT'))),
        ],
      ),
    );
  }

  Widget _buildSchedulePage() {
    return Padding(
      padding: const EdgeInsets.all(24),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          const Text('Daily Schedule', style: TextStyle(fontSize: 24, fontWeight: FontWeight.bold, color: AppTheme.textPrimary)),
          const SizedBox(height: 8),
          const Text('When do you train?', style: TextStyle(color: AppTheme.textSecondary)),
          const SizedBox(height: 24),
          ListTile(
            title: const Text('Wake Time', style: TextStyle(color: AppTheme.textPrimary)),
            trailing: Text(_wakeTime.format(context), style: const TextStyle(color: AppTheme.electricPurple)),
            onTap: () async {
              final time = await showTimePicker(context: context, initialTime: _wakeTime);
              if (time != null) setState(() => _wakeTime = time);
            },
          ),
          ListTile(
            title: const Text('Sleep Time', style: TextStyle(color: AppTheme.textPrimary)),
            trailing: Text(_sleepTime.format(context), style: const TextStyle(color: AppTheme.electricPurple)),
            onTap: () async {
              final time = await showTimePicker(context: context, initialTime: _sleepTime);
              if (time != null) setState(() => _sleepTime = time);
            },
          ),
          const SizedBox(height: 16),
          const Text('Workout Window', style: TextStyle(color: AppTheme.textPrimary)),
          const SizedBox(height: 8),
          Wrap(
            spacing: 8,
            children: ['morning', 'afternoon', 'evening', 'night']
                .map((w) => ChoiceChip(label: Text(w.toUpperCase()), selected: _workoutWindow == w, onSelected: (s) => setState(() => _workoutWindow = w)))
                .toList(),
          ),
          const Spacer(),
          SizedBox(width: double.infinity, child: ElevatedButton(onPressed: nextPage, child: const Text('NEXT'))),
        ],
      ),
    );
  }

  Widget _buildAccountPage() {
    return Padding(
      padding: const EdgeInsets.all(24),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          const Text('Create Account', style: TextStyle(fontSize: 24, fontWeight: FontWeight.bold, color: AppTheme.textPrimary)),
          const SizedBox(height: 8),
          const Text('Final step - choose your AI persona', style: TextStyle(color: AppTheme.textSecondary)),
          const SizedBox(height: 24),
          TextField(
            decoration: const InputDecoration(labelText: 'Email'),
            keyboardType: TextInputType.emailAddress,
            onChanged: (v) => _email = v,
          ),
          const SizedBox(height: 16),
          TextField(
            decoration: const InputDecoration(labelText: 'Password'),
            obscureText: true,
            onChanged: (v) => _password = v,
          ),
          const SizedBox(height: 24),
          TextField(
            decoration: const InputDecoration(labelText: 'Assistant Name', hintText: 'e.g., Arise, System, Guide'),
            onChanged: (v) => _assistantPersona = v.isNotEmpty ? v : 'Arise',
          ),
          const SizedBox(height: 16),
          const Text('Voice Style', style: TextStyle(color: AppTheme.textPrimary)),
          const SizedBox(height: 8),
          Wrap(
            spacing: 8,
            children: ['male_deep', 'male_neutral', 'female_warm', 'female_strong', 'robotic']
                .map((v) => ChoiceChip(label: Text(v.replaceAll('_', ' ').split(' ').last.toUpperCase()), selected: _voiceStyle == v, onSelected: (s) => setState(() => _voiceStyle = v)))
                .toList(),
          ),
          const Spacer(),
          SizedBox(
            width: double.infinity,
            child: ElevatedButton(
              onPressed: _isLoading ? null : _completeOnboarding,
              child: _isLoading ? const SizedBox(height: 20, width: 20, child: CircularProgressIndicator(strokeWidth: 2)) : const Text('CONTRACT SIGNED'),
            ),
          ),
        ],
      ),
    );
  }
}