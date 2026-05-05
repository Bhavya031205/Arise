import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:fl_chart/fl_chart.dart';
import '../../config/theme.dart';
import '../../providers/user_provider.dart';
import '../../utils/helpers.dart';

class StatsScreen extends ConsumerWidget {
  const StatsScreen({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final userAsync = ref.watch(userNotifierProvider);
    final rankAsync = ref.watch(userRankProvider);

    return SafeArea(
      child: SingleChildScrollView(
        padding: const EdgeInsets.all(16),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            const Text(
              'Your Stats',
              style: TextStyle(color: AppTheme.textPrimary, fontSize: 24, fontWeight: FontWeight.bold),
            ),
            const SizedBox(height: 24),
            userAsync.when(
              loading: () => const Center(child: CircularProgressIndicator(color: AppTheme.electricPurple)),
              error: (e, st) => Center(child: Text('Error: $e', style: const TextStyle(color: AppTheme.errorRed))),
              data: (user) => rankAsync.when(
                loading: () => const SizedBox.shrink(),
                error: (e, st) => const SizedBox.shrink(),
                data: (rank) => _buildStatsContent(user, rank),
              ),
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildStatsContent(user, rank) {
    return Column(
      children: [
        _buildXpOverview(rank),
        const SizedBox(height: 24),
        _buildWeeklyProgressChart(),
        const SizedBox(height: 24),
        _buildCategoryStats(),
        const SizedBox(height: 24),
        _buildHealthMetrics(user),
      ],
    );
  }

  Widget _buildXpOverview(rank) {
    final rankColor = Helpers.getRankColor(rank.currentRank);
    return Container(
      padding: const EdgeInsets.all(20),
      decoration: BoxDecoration(
        color: AppTheme.cardDark,
        borderRadius: BorderRadius.circular(16),
        border: Border.all(color: rankColor.withOpacity(0.3)),
      ),
      child: Column(
        children: [
          Row(
            mainAxisAlignment: MainAxisAlignment.spaceAround,
            children: [
              _buildStatItem('Total XP', '${rank.totalXp}', rankColor),
              _buildStatItem('Current Rank', rank.currentRank, rankColor),
              _buildStatItem('Streak', '${rank.streakDays} days', AppTheme.goldAccent),
            ],
          ),
        ],
      ),
    );
  }

  Widget _buildStatItem(String label, String value, Color color) {
    return Column(
      children: [
        Text(value, style: TextStyle(color: color, fontSize: 24, fontWeight: FontWeight.bold)),
        const SizedBox(height: 4),
        Text(label, style: const TextStyle(color: AppTheme.textSecondary, fontSize: 12)),
      ],
    );
  }

  Widget _buildWeeklyProgressChart() {
    final weekDays = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
    final sampleData = [45, 60, 30, 80, 55, 90, 70];

    return Container(
      padding: const EdgeInsets.all(20),
      decoration: BoxDecoration(
        color: AppTheme.cardDark,
        borderRadius: BorderRadius.circular(16),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          const Text('Weekly Activity', style: TextStyle(color: AppTheme.textPrimary, fontSize: 16, fontWeight: FontWeight.bold)),
          const SizedBox(height: 24),
          SizedBox(
            height: 200,
            child: BarChart(
              BarChartData(
                alignment: BarChartAlignment.spaceAround,
                maxY: 100,
                barTouchData: BarTouchData(enabled: false),
                titlesData: FlTitlesData(
                  show: true,
                  bottomTitles: AxisTitles(
                    sideTitles: SideTitles(
                      showTitles: true,
                      getTitlesWidget: (value, meta) {
                        return Text(weekDays[value.toInt()], style: const TextStyle(color: AppTheme.textSecondary, fontSize: 10));
                      },
                    ),
                  ),
                  leftTitles: const AxisTitles(sideTitles: SideTitles(showTitles: false)),
                  topTitles: const AxisTitles(sideTitles: SideTitles(showTitles: false)),
                  rightTitles: const AxisTitles(sideTitles: SideTitles(showTitles: false)),
                ),
                gridData: const FlGridData(show: false),
                borderData: FlBorderData(show: false),
                barGroups: List.generate(7, (index) {
                  return BarChartGroupData(
                    x: index,
                    barRods: [
                      BarChartRodData(
                        toY: sampleData[index].toDouble(),
                        color: index == 5 ? AppTheme.goldAccent : AppTheme.electricPurple,
                        width: 20,
                        borderRadius: const BorderRadius.vertical(top: Radius.circular(4)),
                      ),
                    ],
                  );
                }),
              ),
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildCategoryStats() {
    return Row(
      children: [
        Expanded(child: _buildCategoryCard('Workouts', '12', Icons.fitness_center, AppTheme.electricPurple)),
        const SizedBox(width: 12),
        Expanded(child: _buildCategoryCard('Study', '8h 30m', Icons.school, AppTheme.goldAccent)),
        const SizedBox(width: 12),
        Expanded(child: _buildCategoryCard('Sleep', '7.5h', Icons.bedtime, AppTheme.iceBlue)),
      ],
    );
  }

  Widget _buildCategoryCard(String title, String value, IconData icon, Color color) {
    return Container(
      padding: const EdgeInsets.all(16),
      decoration: BoxDecoration(
        color: AppTheme.cardDark,
        borderRadius: BorderRadius.circular(12),
      ),
      child: Column(
        children: [
          Icon(icon, color: color),
          const SizedBox(height: 8),
          Text(value, style: const TextStyle(color: AppTheme.textPrimary, fontWeight: FontWeight.bold)),
          Text(title, style: const TextStyle(color: AppTheme.textSecondary, fontSize: 12)),
        ],
      ),
    );
  }

  Widget _buildHealthMetrics(user) {
    final bmi = user?.weightKg != null && user?.heightCm != null
        ? Helpers.calculateBmi(user.weightKg!, user.heightCm!)
        : 0.0;

    return Container(
      padding: const EdgeInsets.all(20),
      decoration: BoxDecoration(
        color: AppTheme.cardDark,
        borderRadius: BorderRadius.circular(16),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          const Text('Body Metrics', style: TextStyle(color: AppTheme.textPrimary, fontSize: 16, fontWeight: FontWeight.bold)),
          const SizedBox(height: 16),
          _buildMetricRow('Weight', '${user?.weightKg?.toStringAsFixed(1) ?? '--'} kg'),
          _buildMetricRow('Height', '${user?.heightCm ?? '--'} cm'),
          _buildMetricRow('BMI', bmi > 0 ? '${bmi.toStringAsFixed(1)} (${Helpers.getBmiCategory(bmi)})' : '--'),
        ],
      ),
    );
  }

  Widget _buildMetricRow(String label, String value) {
    return Padding(
      padding: const EdgeInsets.symmetric(vertical: 8),
      child: Row(
        mainAxisAlignment: MainAxisAlignment.spaceBetween,
        children: [
          Text(label, style: const TextStyle(color: AppTheme.textSecondary)),
          Text(value, style: const TextStyle(color: AppTheme.textPrimary, fontWeight: FontWeight.w600)),
        ],
      ),
    );
  }
}