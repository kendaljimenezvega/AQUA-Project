/**
 * Gamification Types
 * Type definitions for US30 - Gamification (light) feature
 */

export type BadgeIcon = 'trophy' | 'flame' | 'trending-up' | 'award' | 'star' | 'target' | 'check-circle';

export interface GamificationBadge {
  id: string;
  title: string;
  description: string;
  icon: BadgeIcon;
  earned: boolean;
  value?: number; // Optional numeric value (e.g., "3 calls improved")
}

export interface GamificationStreak {
  type: 'improvement' | 'high-score' | 'low-flags';
  count: number;
  unit: 'day' | 'week';
  label: string;
}

export interface GamificationData {
  badges: GamificationBadge[];
  streaks: GamificationStreak[];
}
