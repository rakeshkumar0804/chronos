import assert from "node:assert/strict";
import { validateParsedConstraint } from "./validator.js";
import type { LLMConstraintOutput, ParserContext } from "./types.js";

const context: ParserContext = {
  facultyList: [{ shortCode: "KR", fullName: "Prof. Karan Rathi", email: "kr@example.test" }],
  roomList: [{ roomNo: "132", type: "LECTURE_ROOM" }],
  courseList: [{ code: "CS501", shortCode: "DAA", name: "Design and Analysis of Algorithms", type: "LECTURE" }],
  divisionList: [{ name: "5A15-1", semester: 5, program: "CSE" }],
};

const output = (over: Partial<LLMConstraintOutput>): LLMConstraintOutput => ({
  isSupported: true,
  ambiguityReason: null,
  constraintType: "HARD",
  category: "MAX_SESSIONS_PER_DAY",
  description: "test constraint",
  structuredRule: {},
  ...over,
});

// MAX_SESSIONS_PER_DAY: only positive integers are valid session limits.
for (const max of [0, -1, 1.5, Number.NaN, Number.POSITIVE_INFINITY]) {
  const result = validateParsedConstraint(output({ structuredRule: { max } }), context);
  assert.equal(result.valid, false, `max=${max} must be rejected`);
}
const okMax = validateParsedConstraint(
  output({ structuredRule: { max: 2, courseShortCode: "daa" } }),
  context
);
assert.equal(okMax.valid, true);
assert.equal(okMax.constraint?.structuredRule.maxDailySessions, 2);
assert.equal(okMax.constraint?.structuredRule.courseShortCode, "DAA");

// PREFERRED_TIME: preferred days get the same MON-SAT check as other categories.
const badDay = validateParsedConstraint(
  output({
    constraintType: "SOFT",
    category: "PREFERRED_TIME",
    structuredRule: { facultyShortCode: "KR", preferredDays: ["SUN"] },
  }),
  context
);
assert.equal(badDay.valid, false);
assert.match(badDay.error ?? "", /Invalid day/);

const okPreferred = validateParsedConstraint(
  output({
    constraintType: "SOFT",
    category: "PREFERRED_TIME",
    structuredRule: { facultyShortCode: "kr", preferredDays: ["wed"] },
  }),
  context
);
assert.equal(okPreferred.valid, true);
assert.deepEqual(okPreferred.constraint?.structuredRule.preferredDays, ["WED"]);
assert.equal(okPreferred.constraint?.structuredRule.facultyShortCode, "KR");

// Unknown entities are still rejected instead of reaching the solver.
const unknownFaculty = validateParsedConstraint(
  output({
    category: "FACULTY_UNAVAILABLE",
    structuredRule: { facultyShortCode: "ZZ", days: ["MON"] },
  }),
  context
);
assert.equal(unknownFaculty.valid, false);

console.log("validator tests passed");
