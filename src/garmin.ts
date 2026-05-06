export type ExerciseSet = {
  reps: number;
  weight: number;
};

export type ExerciseDayEntry = {
  date: string;
  sets: ExerciseSet[];
};

export type WorkoutExercise = {
  name: string;
  sets: ExerciseSet[];
};

export type Workout = {
  date: string;
  exercises: WorkoutExercise[];
};

export async function getExercises(): Promise<string[]> {
  return ["Bench Press", "Squat", "Deadlift", "Shoulder Press"];
}

export async function getExerciseHistory(
  _exercise: string,
): Promise<ExerciseDayEntry[]> {
  return [
    {
      date: "2026-04-01",
      sets: [
        { reps: 8, weight: 80 },
        { reps: 8, weight: 80 },
      ],
    },
    {
      date: "2026-04-08",
      sets: [
        { reps: 8, weight: 82.5 },
        { reps: 8, weight: 82.5 },
      ],
    },
    {
      date: "2026-04-15",
      sets: [
        { reps: 8, weight: 85 },
        { reps: 8, weight: 85 },
      ],
    },
  ];
}

export async function getRecentWorkouts(limit: number): Promise<Workout[]> {
  const sample: Workout[] = [
    {
      date: "2026-05-04",
      exercises: [
        {
          name: "Bench Press",
          sets: [
            { reps: 8, weight: 85 },
            { reps: 8, weight: 85 },
            { reps: 6, weight: 87.5 },
          ],
        },
        {
          name: "Shoulder Press",
          sets: [
            { reps: 10, weight: 40 },
            { reps: 10, weight: 40 },
          ],
        },
      ],
    },
    {
      date: "2026-05-01",
      exercises: [
        {
          name: "Squat",
          sets: [
            { reps: 5, weight: 120 },
            { reps: 5, weight: 120 },
            { reps: 5, weight: 120 },
          ],
        },
        {
          name: "Deadlift",
          sets: [{ reps: 5, weight: 140 }],
        },
      ],
    },
  ];
  return sample.slice(0, limit);
}
