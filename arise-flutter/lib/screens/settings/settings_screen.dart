import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../../config/theme.dart';
import '../../providers/auth_provider.dart';
import '../../services/tts_service.dart';

class SettingsScreen extends ConsumerStatefulWidget {
  const SettingsScreen({super.key});

  @override
  ConsumerState<SettingsScreen> createState() => _SettingsScreenState();
}

class _SettingsScreenState extends ConsumerState<SettingsScreen> {
  double _speechRate = 1.0;
  double _speechPitch = 1.0;
  double _speechVolume = 1.0;
  String _voiceStyle = 'male_neutral';
  bool _notifications = true;
  bool _darkMode = true;
  bool _biometricAuth = false;

  @override
  Widget build(BuildContext context) {
    return SafeArea(
      child: SingleChildScrollView(
        padding: const EdgeInsets.all(16),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            const Text(
              'Settings',
              style: TextStyle(color: AppTheme.textPrimary, fontSize: 24, fontWeight: FontWeight.bold),
            ),
            const SizedBox(height: 24),
            _buildSection('Voice Settings', [
              _buildVoiceStyleTile(),
              _buildSliderTile('Speech Rate', _speechRate, 0.5, 2.0, (v) {
                setState(() => _speechRate = v);
                TtsService().setSpeechRate(v);
              }),
              _buildSliderTile('Pitch', _speechPitch, 0.5, 2.0, (v) {
                setState(() => _speechPitch = v);
                TtsService().setPitch(v);
              }),
              _buildSliderTile('Volume', _speechVolume, 0.0, 1.0, (v) {
                setState(() => _speechVolume = v);
                TtsService().setVolume(v);
              }),
              _buildActionTile('Test Voice', Icons.play_arrow, () {
                TtsService().setVoiceStyle(_voiceStyle);
                TtsService().speak('The System acknowledges you, Hunter.');
              }),
            ]),
            const SizedBox(height: 16),
            _buildSection('App Settings', [
              _buildSwitchTile('Push Notifications', Icons.notifications, _notifications, (v) {
                setState(() => _notifications = v);
              }),
              _buildSwitchTile('Dark Mode', Icons.dark_mode, _darkMode, (v) {
                setState(() => _darkMode = v);
              }),
              _buildSwitchTile('Biometric Authentication', Icons.fingerprint, _biometricAuth, (v) {
                setState(() => _biometricAuth = v);
              }),
            ]),
            const SizedBox(height: 16),
            _buildSection('Data & Privacy', [
              _buildActionTile('Export Data', Icons.download, () {}),
              _buildActionTile('Clear Cache', Icons.cleaning_services, () {}),
              _buildActionTile('Privacy Policy', Icons.privacy_tip, () {}),
              _buildActionTile('Terms of Service', Icons.description, () {}),
            ]),
            const SizedBox(height: 16),
            _buildSection('Account', [
              _buildActionTile('Edit Profile', Icons.person, () {}),
              _buildActionTile('Change Password', Icons.lock, () {}),
              _buildActionTile('Log Out', Icons.logout, () async {
                await ref.read(authProvider.notifier).logout();
                if (mounted) {
                  Navigator.of(context).pushReplacementNamed('/login');
                }
              }, color: AppTheme.errorRed),
            ]),
            const SizedBox(height: 24),
            Center(
              child: Column(
                children: [
                  Text('ARISE v1.0.0', style: TextStyle(color: AppTheme.textSecondary.withOpacity(0.5))),
                  const SizedBox(height: 4),
                  Text('Solo Leveling Themed AI Companion', style: TextStyle(color: AppTheme.textSecondary.withOpacity(0.5), fontSize: 12)),
                ],
              ),
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildSection(String title, List<Widget> children) {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Text(title, style: const TextStyle(color: AppTheme.textSecondary, fontSize: 14, fontWeight: FontWeight.w600)),
        const SizedBox(height: 8),
        Container(
          decoration: BoxDecoration(
            color: AppTheme.cardDark,
            borderRadius: BorderRadius.circular(12),
          ),
          child: Column(children: children),
        ),
      ],
    );
  }

  Widget _buildVoiceStyleTile() {
    return ListTile(
      leading: const Icon(Icons.record_voice_over, color: AppTheme.electricPurple),
      title: const Text('Voice Style', style: TextStyle(color: AppTheme.textPrimary)),
      subtitle: Text(_voiceStyle.replaceAll('_', ' '), style: const TextStyle(color: AppTheme.textSecondary)),
      trailing: const Icon(Icons.chevron_right, color: AppTheme.textSecondary),
      onTap: () {
        showModalBottomSheet(
          context: context,
          backgroundColor: AppTheme.cardDark,
          builder: (context) {
            return Column(
              mainAxisSize: MainAxisSize.min,
              children: [
                const Padding(
                  padding: EdgeInsets.all(16),
                  child: Text('Select Voice Style', style: TextStyle(color: AppTheme.textPrimary, fontSize: 18, fontWeight: FontWeight.bold)),
                ),
                ...['male_deep', 'male_neutral', 'female_warm', 'female_strong', 'robotic'].map((style) {
                  return ListTile(
                    title: Text(style.replaceAll('_', ' ').toUpperCase(), style: const TextStyle(color: AppTheme.textPrimary)),
                    trailing: _voiceStyle == style ? const Icon(Icons.check, color: AppTheme.electricPurple) : null,
                    onTap: () {
                      setState(() => _voiceStyle = style);
                      TtsService().setVoiceStyle(style);
                      Navigator.pop(context);
                    },
                  );
                }),
                const SizedBox(height: 16),
              ],
            );
          },
        );
      },
    );
  }

  Widget _buildSliderTile(String title, double value, double min, double max, Function(double) onChanged) {
    return Padding(
      padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 8),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(
            mainAxisAlignment: MainAxisAlignment.spaceBetween,
            children: [
              Text(title, style: const TextStyle(color: AppTheme.textPrimary)),
              Text(value.toStringAsFixed(1), style: const TextStyle(color: AppTheme.textSecondary)),
            ],
          ),
          Slider(
            value: value,
            min: min,
            max: max,
            onChanged: onChanged,
            activeColor: AppTheme.electricPurple,
            inactiveColor: AppTheme.surfaceDark,
          ),
        ],
      ),
    );
  }

  Widget _buildSwitchTile(String title, IconData icon, bool value, Function(bool) onChanged) {
    return ListTile(
      leading: Icon(icon, color: AppTheme.electricPurple),
      title: Text(title, style: const TextStyle(color: AppTheme.textPrimary)),
      trailing: Switch(
        value: value,
        onChanged: onChanged,
        activeColor: AppTheme.electricPurple,
      ),
    );
  }

  Widget _buildActionTile(String title, IconData icon, VoidCallback onTap, {Color? color}) {
    return ListTile(
      leading: Icon(icon, color: color ?? AppTheme.electricPurple),
      title: Text(title, style: TextStyle(color: color ?? AppTheme.textPrimary)),
      trailing: const Icon(Icons.chevron_right, color: AppTheme.textSecondary),
      onTap: onTap,
    );
  }
}