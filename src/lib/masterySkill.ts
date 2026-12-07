// Client-safe type re-exports only. All prompts live strictly server-side in /skills/tutor/*.md.
export type {
  TutorWidget,
  AppAction,
  FrontendCommand,
  TutorMessage,
  TutorSessionSummary,
  ActiveScreenState,
} from "@/types/tutor";
