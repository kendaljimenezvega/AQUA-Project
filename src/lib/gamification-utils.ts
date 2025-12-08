/**
 * Gamification Utilities
 * US30: Calculate badges and streaks from existing statistics aggregates
 */

import type { StatisticsData } from '@/types/statistics';
import type { GamificationBadge, GamificationStreak, GamificationData } from '@/types/gamification';

/**
 * Calculate week-over-week improvements from trendByDate
 */
function calculateWeekOverWeekImprovements(trendByDate: StatisticsData['trendByDate']): number {
  if (trendByDate.length < 14) return 0; // Need at least 2 weeks of data

  // Sort by date
  const sorted = [...trendByDate].sort((a, b) => 
    new Date(a.date).getTime() - new Date(b.date).getTime()
  );

  // Get last 7 days (current week) and previous 7 days
  const currentWeek = sorted.slice(-7);
  const previousWeek = sorted.slice(-14, -7);

  if (previousWeek.length === 0) return 0;

  // Calculate average scores
  const currentAvg = currentWeek.reduce((sum, day) => sum + day.avgScore, 0) / currentWeek.length;
  const previousAvg = previousWeek.reduce((sum, day) => sum + day.avgScore, 0) / previousWeek.length;

  // If current week average is better than previous week, count as improvement
  if (currentAvg > previousAvg) {
    // Count individual days that improved
    let improvements = 0;
    for (let i = 0; i < Math.min(currentWeek.length, previousWeek.length); i++) {
      if (currentWeek[i].avgScore > previousWeek[i].avgScore) {
        improvements++;
      }
    }
    return improvements;
  }

  return 0;
}

/**
 * Calculate improvement streak (consecutive days with score improvements)
 */
function calculateImprovementStreak(trendByDate: StatisticsData['trendByDate']): { count: number; unit: 'day' | 'week' } {
  if (trendByDate.length < 2) return { count: 0, unit: 'day' };

  // Sort by date
  const sorted = [...trendByDate].sort((a, b) => 
    new Date(a.date).getTime() - new Date(b.date).getTime()
  );

  let streak = 0;
  let maxStreak = 0;

  for (let i = 1; i < sorted.length; i++) {
    if (sorted[i].avgScore > sorted[i - 1].avgScore) {
      streak++;
      maxStreak = Math.max(maxStreak, streak);
    } else {
      streak = 0;
    }
  }

  // If we have enough data, check weekly streaks
  if (sorted.length >= 14) {
    const weeklyStreak = calculateWeeklyStreak(sorted);
    if (weeklyStreak > 0) {
      return { count: weeklyStreak, unit: 'week' };
    }
  }

  return { count: maxStreak, unit: 'day' };
}

/**
 * Calculate weekly streak (consecutive weeks with improvement)
 */
function calculateWeeklyStreak(sorted: StatisticsData['trendByDate']): number {
  // Group by week
  const weeks: { avgScore: number; weekStart: string }[] = [];
  const weekMap = new Map<string, number[]>();

  sorted.forEach(day => {
    const date = new Date(day.date);
    const weekStart = new Date(date);
    weekStart.setDate(date.getDate() - date.getDay()); // Start of week (Sunday)
    const weekKey = weekStart.toISOString().split('T')[0];

    if (!weekMap.has(weekKey)) {
      weekMap.set(weekKey, []);
    }
    weekMap.get(weekKey)!.push(day.avgScore);
  });

  // Calculate average score per week
  weekMap.forEach((scores, weekKey) => {
    const avg = scores.reduce((sum, score) => sum + score, 0) / scores.length;
    weeks.push({ avgScore: avg, weekStart: weekKey });
  });

  // Sort weeks by date
  weeks.sort((a, b) => new Date(a.weekStart).getTime() - new Date(b.weekStart).getTime());

  // Calculate streak
  let streak = 0;
  for (let i = 1; i < weeks.length; i++) {
    if (weeks[i].avgScore > weeks[i - 1].avgScore) {
      streak++;
    } else {
      break;
    }
  }

  return streak;
}

/**
 * Calculate high score achievements
 */
function calculateHighScoreBadges(
  trendByDate: StatisticsData['trendByDate'],
  scores: StatisticsData['scores']
): GamificationBadge[] {
  const badges: GamificationBadge[] = [];

  // Count calls with score 90+ in recent data
  const recentDays = trendByDate.slice(-7); // Last 7 days
  const highScoreDays = recentDays.filter(day => day.avgScore >= 90).length;

  if (highScoreDays >= 5) {
    badges.push({
      id: 'high-score-5',
      title: 'Excellence Streak',
      description: '5 days with average score 90+',
      icon: 'trophy',
      earned: true,
      value: highScoreDays,
    });
  } else if (highScoreDays >= 3) {
    badges.push({
      id: 'high-score-3',
      title: 'Quality Focus',
      description: '3 days with average score 90+',
      icon: 'star',
      earned: true,
      value: highScoreDays,
    });
  }

  // Overall high average
  if (scores.average >= 90) {
    badges.push({
      id: 'overall-excellence',
      title: 'Overall Excellence',
      description: 'Average score of 90+',
      icon: 'award',
      earned: true,
      value: Math.round(scores.average),
    });
  }

  return badges;
}

/**
 * Calculate low flag achievements
 */
function calculateLowFlagBadges(flaggedCalls: StatisticsData['flaggedCalls']): GamificationBadge[] {
  const badges: GamificationBadge[] = [];

  // Low critical flags
  if (flaggedCalls.byLevel.high.count === 0 && flaggedCalls.total > 0) {
    badges.push({
      id: 'no-critical-flags',
      title: 'Zero Critical Flags',
      description: 'No high-severity flags',
      icon: 'check-circle',
      earned: true,
    });
  }

  // Low overall flag percentage
  if (flaggedCalls.percentage < 10 && flaggedCalls.total > 0) {
    badges.push({
      id: 'low-flag-rate',
      title: 'Low Flag Rate',
      description: `Only ${Math.round(flaggedCalls.percentage)}% flagged`,
      icon: 'target',
      earned: true,
      value: Math.round(flaggedCalls.percentage),
    });
  }

  return badges;
}

/**
 * Generate all gamification data from statistics
 */
export function generateGamificationData(statistics: StatisticsData): GamificationData {
  const badges: GamificationBadge[] = [];
  const streaks: GamificationStreak[] = [];

  // Calculate week-over-week improvements
  const weekOverWeek = calculateWeekOverWeekImprovements(statistics.trendByDate);
  if (weekOverWeek > 0) {
    badges.push({
      id: 'week-over-week',
      title: 'Week Over Week',
      description: `${weekOverWeek} calls improved week-over-week`,
      icon: 'trending-up',
      earned: true,
      value: weekOverWeek,
    });
  }

  // Calculate improvement streak
  const streak = calculateImprovementStreak(statistics.trendByDate);
  if (streak.count > 0) {
    streaks.push({
      type: 'improvement',
      count: streak.count,
      unit: streak.unit,
      label: `${streak.count} ${streak.unit}${streak.count !== 1 ? 's' : ''} improvement streak`,
    });
  }

  // High score badges
  badges.push(...calculateHighScoreBadges(statistics.trendByDate, statistics.scores));

  // Low flag badges
  badges.push(...calculateLowFlagBadges(statistics.flaggedCalls));

  // Call volume achievements
  if (statistics.totalCalls >= 100) {
    badges.push({
      id: 'century-club',
      title: 'Century Club',
      description: '100+ calls analyzed',
      icon: 'trophy',
      earned: true,
      value: statistics.totalCalls,
    });
  } else if (statistics.totalCalls >= 50) {
    badges.push({
      id: 'half-century',
      title: 'Half Century',
      description: '50+ calls analyzed',
      icon: 'star',
      earned: true,
      value: statistics.totalCalls,
    });
  }

  return {
    badges: badges.filter(b => b.earned), // Only return earned badges
    streaks,
  };
}
