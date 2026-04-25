import { HabitId } from "./types";

const SARCASTIC: Record<HabitId, string[]> = {
  water: [
    "Your water bottle is collecting dust like it's in a museum 💀 One glass. Now.",
    "Plants are thriving. You? Dehydrated. Fix it.",
    "Tea is not water. Coffee is not water. Water is water. Drink some.",
    "Your kidneys filed a missing person report. It's about you.",
  ],
  sleep: [
    "It's late and you're doom-scrolling. Your future self is already disappointed.",
    "Sleep is free, bestie. Take advantage.",
    "Going to bed isn't giving up. It's plot armor.",
    "You said 'one more episode' four hours ago. We need to talk.",
  ],
  movement: [
    "You've moved less than a houseplant today. At least a houseplant has an excuse.",
    "Your step counter just rang and asked if you're okay.",
    "Walk to the kitchen counts. Walk to existential clarity counts more.",
    "Stretch. Yes, now. The desk chair has held you hostage long enough.",
  ],
  screen: [
    "Your eyes have been staring at a screen for hours. They filed a complaint.",
    "Look at literally anything else for 30 seconds. The wall counts.",
    "Blink. Did you blink? Try again, on purpose this time.",
    "Tabs are multiplying. So is your headache. Step away.",
  ],
  mindfulness: [
    "Five minutes of breathing. You literally do it anyway. Just do it on purpose.",
    "Close your eyes for one minute. The feed will survive without you.",
    "Inhale for 4. Hold for 7. Exhale for 8. The math is free.",
    "Mindfulness isn't woo woo. It's just sitting still and not catastrophizing.",
  ],
};

const SUPPORTIVE = [
  "Hey, just checking in. How are you holding up?",
  "Whatever today is, you don't have to fix it all. One small thing is enough.",
  "Drink some water. Take one breath. That's it. That's the task.",
  "It's okay to have a low day. Your streak is paused, not broken.",
  "You showed up to check in. That counts. Genuinely.",
];

export function fallbackSarcastic(habit: HabitId): string {
  const arr = SARCASTIC[habit];
  return arr[Math.floor(Math.random() * arr.length)];
}

export function fallbackSupport(): string {
  return SUPPORTIVE[Math.floor(Math.random() * SUPPORTIVE.length)];
}

export function fallbackInsights(): string[] {
  return [
    "You feel worse on days you sleep under 6 hours. Every. Single. Time.",
    "Your best vibes happen on days you move for at least 20 minutes.",
    "Screen breaks are your most skipped habit — and your stress spikes on those days.",
  ];
}
