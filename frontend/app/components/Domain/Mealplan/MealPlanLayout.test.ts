import { mount } from "@vue/test-utils";
import { describe, expect, it } from "vitest";
import MealPlanLayout from "./MealPlanLayout.vue";
import type { Days, MealsByDate } from "~/composables/use-group-mealplan";
import type { ReadPlanEntry } from "~/lib/api/types/meal-plan";

/** The day each plan hands to its slot, in the order of the plans. */
function getDays(mealplans: MealsByDate[]): Days[] {
  const days: Days[] = [];
  mount(MealPlanLayout, {
    props: { mealplans },
    global: {
      stubs: {
        "v-row": { template: "<div><slot /></div>" },
        "v-col": { template: "<div><slot /></div>" },
      },
    },
    slots: {
      default: (props: { day: Days }) => {
        days.push(props.day);
        return "";
      },
    },
  });
  return days;
}

describe("MealPlanLayout", () => {
  it.each([
    { types: [], sizes: [] },
    { types: ["breakfast", "breakfast", "lunch", "dinner"], sizes: [2, 1, 1] },
    { types: ["dinner", "breakfast", "dinner", "lunch"], sizes: [1, 1, 1, 1] },
  ])("preserves saved order and groups adjacent types: $types", ({ types, sizes }) => {
    const meals = types.map((entryType, id) => ({ id, entryType }) as ReadPlanEntry);
    const [day] = getDays([{ date: new Date(2026, 9, 15), meals }]);
    expect(day!.sections.flatMap(section => section.meals)).toEqual(meals);
    expect(day!.sections.map(section => section.meals.length)).toEqual(sizes);
  });

  it("gives the week button the planned meals of the week and its days", () => {
    const plannedMeal = (id: number) => ({ id, entryType: "dinner", meal: { id: `meal-${id}`, servings: 4 } }) as ReadPlanEntry;
    const [week, monday] = getDays([
      { date: new Date(2026, 7, 17), endDate: new Date(2026, 7, 23), meals: [plannedMeal(1)] },
      { date: new Date(2026, 7, 17), meals: [plannedMeal(2)] },
      { date: new Date(2026, 7, 24), meals: [plannedMeal(3)] },
    ]);
    expect(week!.meals.map(({ planEntryId }) => planEntryId)).toEqual([1, 2]);
    expect(monday!.meals.map(({ planEntryId }) => planEntryId)).toEqual([2]);
  });
});
