import { z } from "zod";
import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import {
  getExercises,
  getExerciseHistory,
  getRecentWorkouts,
} from "./garmin.js";

export function registerTools(server: McpServer) {
  server.registerTool(
    "get_exercises",
    {
      description:
        "Returns a list of all unique exercises you've ever logged in Garmin Connect strength sessions. Use this to discover what exercises exist before looking up history.",
      inputSchema: {},
    },
    async () => {
      const exercises = await getExercises();
      return {
        content: [{ type: "text", text: JSON.stringify(exercises, null, 2) }],
      };
    },
  );

  server.registerTool(
    "get_exercise_history",
    {
      description:
        "Returns every set ever logged for a given exercise, grouped by date. Use this to see progression over time for a specific lift.",
      inputSchema: {
        exercise: z
          .string()
          .min(1)
          .describe("The exercise name, e.g. 'Bench Press'."),
      },
    },
    async ({ exercise }) => {
      const history = await getExerciseHistory(exercise);
      return {
        content: [{ type: "text", text: JSON.stringify(history, null, 2) }],
      };
    },
  );

  server.registerTool(
    "get_recent_workouts",
    {
      description:
        "Returns the last N strength sessions with every exercise, set, rep, and weight. Use this for general questions about recent training.",
      inputSchema: {
        limit: z
          .number()
          .int()
          .positive()
          .max(100)
          .default(10)
          .describe("How many recent sessions to return. Defaults to 10."),
      },
    },
    async ({ limit }) => {
      const workouts = await getRecentWorkouts(limit);
      return {
        content: [{ type: "text", text: JSON.stringify(workouts, null, 2) }],
      };
    },
  );
}
