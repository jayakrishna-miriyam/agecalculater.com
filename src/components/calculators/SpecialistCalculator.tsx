import React, { useState } from 'react';
import { Card } from '../ui/Card';
import { Label } from '../ui/Label';
import { DatePicker } from '../ui/DatePicker';
import { Input } from '../ui/Input';
import { Button } from '../ui/Button';
import { CalculatorHeading } from './CalculatorHeading';
import { ResultSummary } from './ResultSummary';
import { calculateAge, formatDateForDisplay } from '../../utils/dateUtils';
import { childAge, leapBirthdayComparison, schoolAgeCheck } from '../../utils/specialistCalculations';

type Mode = 'child' | 'leap' | 'school' | 'reference';
const quantity = (count: number, unit: string) => `${count} ${unit}${count === 1 ? '' : 's'}`;
const labels = {
    child: ['Child age in months and weeks', 'Read calendar months and seven-day weeks side by side.', 'Calculate Child Age'],
    leap: ['Compare February 29 anniversaries', 'See how February 28 and March 1 conventions differ on your chosen date.', 'Compare Leap-day Conventions'],
    school: ['Check your stated age condition', 'Enter the cut-off and minimum age from the rule you are checking.', 'Check Age Condition'],
    reference: ['One birthday, two reference dates', 'Compare age at two events without re-entering the birth date.', 'Compare Reference Dates'],
};

export const SpecialistCalculator: React.FC<{ mode: Mode }> = ({ mode }) => {
    const [dob, setDob] = useState<Date | null>(null);
    const [target, setTarget] = useState<Date | null>(null);
    const [second, setSecond] = useState<Date | null>(null);
    const [minimum, setMinimum] = useState('5');
    const [result, setResult] = useState<React.ReactNode>(null);
    const [error, setError] = useState('');
    const clear = () => { setResult(null); setError(''); };
    const [title, subtitle, action] = labels[mode];
    const dateField = (id: string, label: string, value: Date | null, setter: (date: Date | null) => void) => <div className="field-group"><Label htmlFor={id}>{label}</Label><DatePicker id={id} value={value} onChange={date => { setter(date); clear(); }} /></div>;
    const calculate = (event: React.FormEvent) => {
        event.preventDefault();
        clear();
        if (!dob || !target || (mode === 'reference' && !second)) { setError('Enter every required date before calculating.'); return; }
        try {
            const age = calculateAge(dob, target);
            if (mode === 'child') {
                const child = childAge(dob, target);
                setResult(<>
                    <p className="result-caption">Age on {formatDateForDisplay(target)}</p>
                    <dl className="specialist-results">
                        <div><dt>Calendar months and days</dt><dd>{quantity(child.months, 'month')}, {quantity(child.daysAfterMonths, 'day')}</dd></div>
                        <div><dt>Seven-day weeks and days</dt><dd>{quantity(child.weeks, 'week')}, {quantity(child.daysAfterWeeks, 'day')}</dd></div>
                        <div><dt>Total elapsed calendar days</dt><dd>{child.totalDays.toLocaleString()}</dd></div>
                    </dl>
                    <ResultSummary age={child.age} caption="The same age in years, months, and days" />
                    <p className="form-note">Months use completed years × 12 plus remaining calendar months. Weeks use total days ÷ 7. This is chronological age, not corrected age or a developmental assessment.</p>
                </>);
            } else if (mode === 'leap') {
                const comparison = leapBirthdayComparison(dob, target);
                setResult(<>
                    <p className="result-caption">Comparison on {formatDateForDisplay(target)}</p>
                    <div className="specialist-comparison">
                        {([['February 28 convention', comparison.february28], ['March 1 convention', comparison.march1]] as const).map(([name, value]) => <section key={name}>
                            <h3>{name}</h3><p className="comparison-age">{quantity(value.years, 'completed year')}</p>
                            <p>This year’s anniversary: <strong>{formatDateForDisplay(value.anniversary)}</strong></p>
                            <p>{value.daysUntil === 0 ? 'The selected date is the anniversary.' : `Next anniversary: ${formatDateForDisplay(value.next)} (${quantity(value.daysUntil, 'calendar day')} away).`}</p>
                        </section>)}
                    </div>
                    <p className="comparison-verdict">February 29 anniversaries since birth: {comparison.leapBirthdays}</p>
                    <p className="form-note">This excludes the day of birth. Anniversary count is not age. Other calculators on this site use February 28; this comparison does not determine a legal birthday rule.</p>
                </>);
            } else if (mode === 'school') {
                const check = schoolAgeCheck(dob, target, Number(minimum));
                setResult(<>
                    <p className="comparison-verdict">{check.meetsCondition ? 'Meets' : 'Does not meet'} your entered minimum-age condition</p>
                    <p className="result-caption">At least {quantity(Number(minimum), 'completed year')} on {formatDateForDisplay(target)}</p>
                    <ResultSummary age={check.age} />
                    <p className="comparison-detail">The {minimum}-year anniversary is {formatDateForDisplay(check.reachedOn)}. {check.daysFromBoundary === 0 ? 'It falls exactly on your cut-off.' : `${quantity(Math.abs(check.daysFromBoundary), 'calendar day')} ${check.daysFromBoundary < 0 ? 'after' : 'before'} your cut-off.`}</p>
                    <p className="form-note">This checks only the condition you entered, including the cut-off date. It does not verify school policy, maximum ages, exceptions, residence, or admission. February 29 uses February 28 in a non-leap year.</p>
                </>);
            } else if (second) {
                const secondAge = calculateAge(dob, second);
                setResult(<>
                    <p className="result-caption">Birth date: {formatDateForDisplay(dob)}</p>
                    <div className="specialist-comparison">
                        <section><h3>First reference: {formatDateForDisplay(target)}</h3><ResultSummary age={age} /></section>
                        <section><h3>Second reference: {formatDateForDisplay(second)}</h3><ResultSummary age={secondAge} /></section>
                    </div>
                    <p className="comparison-detail">{age.years === secondAge.years ? 'Completed years are the same on both reference dates.' : `Completed years differ by ${Math.abs(secondAge.years - age.years)} between these reference dates.`} Read each result with its reference date; neither is an eligibility decision.</p>
                </>);
            }
        } catch (caught) { setError(caught instanceof Error ? caught.message : 'Check your dates and try again.'); }
    };
    return <Card className="calculator-panel">
        <CalculatorHeading title={title} description={subtitle} />
        <form className="calculator-form" onSubmit={calculate}>
            <div className="date-grid">
                {dateField('specialist-birth', mode === 'leap' ? 'February 29 birth date' : 'Date of birth', dob, setDob)}
                {dateField('specialist-target', mode === 'school' ? 'Age cut-off date' : mode === 'reference' ? 'First reference date' : 'Age on this date', target, setTarget)}
                {mode === 'reference' && dateField('specialist-second', 'Second reference date', second, setSecond)}
                {mode === 'school' && <div className="field-group"><Label htmlFor="minimum-age">Minimum completed years</Label><Input id="minimum-age" type="number" min="1" max="25" step="1" required value={minimum} onChange={event => { setMinimum(event.target.value); clear(); }} /><p className="field-hint">The condition tested is “at least this age on the cut-off date.” The starting value of 5 is an example, not a school rule.</p></div>}
            </div>
            <Button type="submit" className="calculate-button">{action}</Button>
            <p className="form-note">Dates stay in this browser. Enter the reference date your task actually requires.</p>
        </form>
        <div className="calculator-result" aria-live="polite">
            {error && <p role="alert" className="error-notice">{error}</p>}
            {result}
            {!result && !error && <p className="empty-result">Enter your dates to see the calculation and its meaning.</p>}
        </div>
    </Card>;
};
