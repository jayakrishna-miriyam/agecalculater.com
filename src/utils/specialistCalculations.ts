import { calculateAge, calculateAgeSummary } from './dateUtils.ts';

const day = (date: Date) => Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 86400000;
const isLeap = (year: number) => year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0);

export function compareBirthDates(first: Date, second: Date) {
    const firstEarlier = day(first) < day(second);
    const earlier = firstEarlier ? first : second;
    const later = firstEarlier ? second : first;
    return { age: calculateAge(earlier, later), summary: calculateAgeSummary(earlier, later), older: day(first) === day(second) ? 'same' : firstEarlier ? 'first' : 'second' };
}

export function countDateInterval(start: Date, end: Date, inclusive = false) {
    const summary = calculateAgeSummary(start, end); // Validates chronological order.
    const countedDays = summary.days + (inclusive ? 1 : 0);
    return { elapsedDays: summary.days, countedDays, weeks: Math.floor(countedDays / 7), remainingDays: countedDays % 7 };
}

export function childAge(dob: Date, target: Date) {
    const age = calculateAge(dob, target);
    const summary = calculateAgeSummary(dob, target);
    return { age, months: summary.months, daysAfterMonths: age.days, weeks: summary.weeks, daysAfterWeeks: summary.days % 7, totalDays: summary.days };
}

export function schoolAgeCheck(dob: Date, cutoff: Date, minimumYears: number) {
    if (!Number.isInteger(minimumYears) || minimumYears < 1 || minimumYears > 25) throw new RangeError('Enter a whole minimum age from 1 to 25 years.');
    const age = calculateAge(dob, cutoff);
    const year = dob.getFullYear() + minimumYears;
    const reachedOn = new Date(year, dob.getMonth(), Math.min(dob.getDate(), new Date(year, dob.getMonth() + 1, 0).getDate()));
    return { age, reachedOn, meetsCondition: age.years >= minimumYears, daysFromBoundary: day(cutoff) - day(reachedOn) };
}

export function leapBirthdayComparison(dob: Date, target: Date) {
    calculateAge(dob, target); // Reject invalid or reversed dates.
    if (dob.getMonth() !== 1 || dob.getDate() !== 29) throw new RangeError('Enter a valid February 29 birth date to compare these conventions.');
    const row = (march: boolean) => {
        const anniversary = (year: number) => isLeap(year) ? new Date(year, 1, 29) : march ? new Date(year, 2, 1) : new Date(year, 1, 28);
        const thisYear = anniversary(target.getFullYear());
        const years = target.getFullYear() - dob.getFullYear() - (day(target) < day(thisYear) ? 1 : 0);
        const next = day(thisYear) >= day(target) ? thisYear : anniversary(target.getFullYear() + 1);
        return { years, anniversary: thisYear, next, daysUntil: day(next) - day(target) };
    };
    let leapBirthdays = 0;
    for (let year = dob.getFullYear() + 1; year <= target.getFullYear(); year++) {
        if (isLeap(year) && day(new Date(year, 1, 29)) <= day(target)) leapBirthdays++;
    }
    return { february28: row(false), march1: row(true), leapBirthdays };
}
