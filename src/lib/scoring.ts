
/**
 * Competition Scoring System
 */

interface ScoreParams {
  submittedWeight: number;
  referenceWeight: number;
  submissionTime: Date;
  competitionStartTime: Date;
  maxTimeSeconds?: number;
}

interface ScoreResult {
  weightScore: number;
  timeScore: number;
  totalScore: number;
  weightDelta: number;
  timeTakenSeconds: number;
  percentageScore: number;
}

function calculateWeightScore(submittedWeight: number, referenceWeight: number): number {
  if (!referenceWeight || referenceWeight <= 0) return 0;
  if (!submittedWeight || submittedWeight <= 0) return 0;
  
  const delta = Math.abs(submittedWeight - referenceWeight);
  const percentageError = (delta / referenceWeight) * 100;
  
  // Perfect match = 100 points, each 1% error = -2 points
  let score = 100 - (percentageError * 2);
  score = Math.max(0, Math.min(100, score));
  
  return Math.round(score * 100) / 100;
}

function calculateTimeScore(timeTakenSeconds: number): number {
  // Base score 800, plus bonus for speed (max 240 bonus)
  const maxBonusTime = 240; // 4 minutes
  const timeBonus = Math.max(0, maxBonusTime - timeTakenSeconds);
  let score = 800 + timeBonus;
  score = Math.min(1040, score);
  return Math.round(score);
}

function calculateTimeTaken(submissionTime: Date, startTime: Date): number {
  const diffMs = submissionTime.getTime() - startTime.getTime();
  return Math.max(0, Math.floor(diffMs / 1000));
}

export function calculateScore(params: ScoreParams): ScoreResult {
  const {
    submittedWeight,
    referenceWeight,
    submissionTime,
    competitionStartTime,
    maxTimeSeconds = 1800
  } = params;

  // Validate inputs
  if (!referenceWeight || referenceWeight <= 0) {
    console.warn('Invalid reference weight:', referenceWeight);
    return {
      weightScore: 0,
      timeScore: 800,
      totalScore: 0,
      weightDelta: 0,
      timeTakenSeconds: 0,
      percentageScore: 0
    };
  }

  const weightScore = calculateWeightScore(submittedWeight, referenceWeight);
  const timeTakenSeconds = calculateTimeTaken(submissionTime, competitionStartTime);
  const timeScore = calculateTimeScore(timeTakenSeconds);
  const normalizedTimeScore = ((timeScore - 800) / 240) * 100;
  const totalScore = (weightScore * 0.7) + (normalizedTimeScore * 0.3);
  const finalScore = Math.max(0, Math.min(100, Math.round(totalScore)));

  return {
    weightScore,
    timeScore,
    totalScore: finalScore,
    weightDelta: Math.abs(submittedWeight - referenceWeight),
    timeTakenSeconds,
    percentageScore: finalScore
  };
}

export function formatScore(score: number): string {
  return `${Math.round(score)}/100`;
}
