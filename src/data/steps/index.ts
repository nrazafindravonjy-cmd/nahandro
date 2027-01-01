// Detailed, beginner-friendly steps, written for someone cooking the dish for the first time.
// They replace the short steps stored with each recipe.
import type { StepT } from "../recipes-world";
import { STEPS_1 } from "./steps-1";
import { STEPS_2 } from "./steps-2";
import { STEPS_3 } from "./steps-3";
import { STEPS_4 } from "./steps-4";
import { STEPS_5 } from "./steps-5";
import { STEPS_6 } from "./steps-6";
import { STEPS_7 } from "./steps-7";

export const DETAILED_STEPS: Record<string, StepT[]> = { ...STEPS_1, ...STEPS_2, ...STEPS_3, ...STEPS_4, ...STEPS_5, ...STEPS_6, ...STEPS_7, };
