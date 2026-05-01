import type { MacroEvent } from "@/data/events";
import type { MessageKey } from "@/i18n/messages";

export function eventCategoryMessageKey(c: MacroEvent["category"]): MessageKey {
  switch (c) {
    case "crisis":
      return "events.cat.crisis";
    case "policy":
      return "events.cat.policy";
    case "political":
      return "events.cat.political";
    case "shock":
      return "events.cat.shock";
  }
}
