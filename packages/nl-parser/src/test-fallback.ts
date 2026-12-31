import assert from "node:assert/strict";
import { queryDeterministicFallback } from "./llm-provider.js";
import type { ParserContext } from "./types.js";

const context: ParserContext = {
  facultyList: [{ shortCode: "KR", fullName: "Prof. Karan Rathi", email: "kr@example.test" }],
  roomList: [{ roomNo: "132", type: "LECTURE_ROOM" }],
  courseList: [{ code: "CS501", shortCode: "DAA", name: "Design and Analysis of Algorithms", type: "LECTURE" }],
  divisionList: [{ name: "5A15-1", semester: 5, program: "CSE" }],
};

// Weekday substrings inside other words must not invent a day.
const money = queryDeterministicFallback(
  "Prof. Karan Rathi is on leave and the money is sorted, everyone is satisfied",
  context
);
assert.equal(money.category, "FACULTY_UNAVAILABLE");
assert.equal(money.structuredRule.days, null);

// Real weekday names and abbreviations still parse, in week order.
const leave = queryDeterministicFallback(
  "Prof. Karan Rathi is on leave on Friday and mon",
  context
);
assert.deepEqual(leave.structuredRule.days, ["MON", "FRI"]);

// Common Tues/Thurs abbreviations still parse as weekdays.
const abbrev = queryDeterministicFallback(
  "Prof. Karan Rathi is on leave on Tues and Thurs",
  context
);
assert.deepEqual(abbrev.structuredRule.days, ["TUE", "THU"]);

const room = queryDeterministicFallback("Room 132 is blocked on Saturday morning", context);
assert.equal(room.category, "ROOM_UNAVAILABLE");
assert.deepEqual(room.structuredRule.days, ["SAT"]);
assert.deepEqual(room.structuredRule.startTimes, ["07:30", "08:30", "09:45"]);

// Preference, max-sessions and unsupported inputs keep their categories.
const pref = queryDeterministicFallback("Ms. Rathi prefers Wednesday afternoon", context);
assert.equal(pref.category, "PREFERRED_TIME");
assert.equal(pref.constraintType, "SOFT");
assert.deepEqual(pref.structuredRule.preferredDays, ["WED"]);

const max = queryDeterministicFallback("At most 2 lecture sessions of DAA per day", context);
assert.equal(max.category, "MAX_SESSIONS_PER_DAY");
assert.equal(max.structuredRule.max, 2);

const unknown = queryDeterministicFallback("The campus weather is beautiful today", context);
assert.equal(unknown.isSupported, false);
assert.equal(unknown.category, "UNKNOWN");

console.log("deterministic fallback tests passed");
