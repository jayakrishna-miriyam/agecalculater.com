import test from 'node:test';
import assert from 'node:assert/strict';
import { childAge, compareBirthDates, countDateInterval, leapBirthdayComparison, schoolAgeCheck } from '../../src/utils/specialistCalculations.ts';
import { parseInputDate, formatDateForInput } from '../../src/utils/dateUtils.ts';
const d = parseInputDate;

test('birth-date order changes the older-person label but not the gap', () => {
    const first = compareBirthDates(d('1993-09-25'), d('1990-03-15'));
    const reversed = compareBirthDates(d('1990-03-15'), d('1993-09-25'));
    assert.equal(first.older, 'second');
    assert.equal(reversed.older, 'first');
    assert.deepEqual(first.age, { years: 3, months: 6, days: 10 });
    assert.deepEqual(first.summary, reversed.summary);
    assert.equal(compareBirthDates(d('2024-01-01'), d('2024-01-01')).older, 'same');
    assert.throws(() => compareBirthDates(new Date(NaN), d('2024-01-01')), RangeError);
});

test('inclusive dates count both endpoints without changing elapsed duration', () => {
    assert.deepEqual(countDateInterval(d('2026-03-07'), d('2026-03-09'), true), {elapsedDays:2, countedDays:3, weeks:0, remainingDays:3});
    assert.equal(countDateInterval(d('2026-03-07'), d('2026-03-07')).countedDays, 0);
    assert.equal(countDateInterval(d('2026-03-07'), d('2026-03-07'), true).countedDays, 1);
    assert.deepEqual(countDateInterval(d('2024-02-25'), d('2024-03-02'), true), {elapsedDays:6, countedDays:7, weeks:1, remainingDays:0});
    assert.throws(() => countDateInterval(d('2026-03-09'), d('2026-03-07')), RangeError);
});

test('child age retains calendar-month and seven-day-week remainders', () => {
    const result = childAge(d('2024-01-31'), d('2024-03-01'));
    assert.deepEqual(result, {age:{years:0, months:1, days:1}, months:1, daysAfterMonths:1, weeks:4, daysAfterWeeks:2, totalDays:30});
    const older = childAge(d('2025-04-10'), d('2026-06-25'));
    assert.equal(older.months,14); assert.equal(older.daysAfterMonths,15);
    assert.equal(older.weeks,63); assert.equal(older.daysAfterWeeks,0); assert.equal(older.totalDays,441);
    assert.equal(childAge(d('2024-01-31'), d('2024-01-31')).totalDays,0);
});

test('school condition includes the cut-off itself and reports the threshold boundary', () => {
    for (const [birth, meets, distance] of [['2021-08-31',true,1],['2021-09-01',true,0],['2021-09-02',false,-1]]) {
        const result = schoolAgeCheck(d(birth), d('2026-09-01'), 5);
        assert.equal(result.meetsCondition, meets); assert.equal(result.daysFromBoundary, distance);
    }
    const leap = schoolAgeCheck(d('2020-02-29'), d('2025-02-28'), 5);
    assert.equal(leap.meetsCondition,true); assert.equal(formatDateForInput(leap.reachedOn),'2025-02-28');
    for (const minimum of [0,26,5.5,NaN]) assert.throws(() => schoolAgeCheck(d('2021-09-01'),d('2026-09-01'),minimum), RangeError);
    assert.throws(() => schoolAgeCheck(d('2027-01-01'),d('2026-01-01'),5), RangeError);
});

test('leap-day comparison shows the actual convention boundary and next date', () => {
    const before = leapBirthdayComparison(d('2020-02-29'),d('2021-02-27'));
    assert.equal(before.february28.years,0); assert.equal(before.march1.years,0);
    const boundary = leapBirthdayComparison(d('2020-02-29'),d('2021-02-28'));
    assert.equal(boundary.february28.years,1); assert.equal(boundary.march1.years,0);
    assert.equal(boundary.february28.daysUntil,0); assert.equal(boundary.march1.daysUntil,1);
    assert.equal(formatDateForInput(boundary.march1.next),'2021-03-01');
    const after = leapBirthdayComparison(d('2020-02-29'),d('2021-03-01'));
    assert.equal(after.february28.years,1); assert.equal(after.march1.years,1);
    assert.equal(formatDateForInput(after.february28.next),'2022-02-28');
    assert.equal(after.march1.daysUntil,0);
});

test('matching February 29 anniversaries exclude birth and respect century exceptions', () => {
    assert.equal(leapBirthdayComparison(d('2020-02-29'),d('2020-02-29')).leapBirthdays,0);
    const leap = leapBirthdayComparison(d('2020-02-29'),d('2024-02-29'));
    assert.equal(leap.leapBirthdays,1); assert.equal(leap.february28.years,4); assert.equal(leap.march1.years,4);
    assert.equal(leapBirthdayComparison(d('2020-02-29'),d('2028-02-28')).leapBirthdays,1);
    const century = leapBirthdayComparison(d('2096-02-29'),d('2100-02-28'));
    assert.equal(century.leapBirthdays,0); assert.equal(century.february28.years,4); assert.equal(century.march1.years,3);
    assert.throws(() => leapBirthdayComparison(d('2020-02-28'),d('2021-03-01')), RangeError);
    assert.throws(() => leapBirthdayComparison(d('2024-02-29'),d('2021-03-01')), RangeError);
});
