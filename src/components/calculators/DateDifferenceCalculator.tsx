import React, { useMemo, useState } from 'react';
import { Card } from '../ui/Card';
import { CalculatorHeading } from './CalculatorHeading';
import { ResultSummary } from './ResultSummary';
import { Icon } from '../ui/Icon';
import { Label } from '../ui/Label';
import { DatePicker } from '../ui/DatePicker';
import { Button } from '../ui/Button';
import { calculateAge, calculateAgeSummary } from '../../utils/dateUtils';
import { compareBirthDates, countDateInterval } from '../../utils/specialistCalculations';

export const DateDifferenceCalculator: React.FC<{ mode?: 'age' | 'date' }> = ({ mode = 'date' }) => {
    const [startDate, setStartDate] = useState<Date | null>(null);
    const [endDate, setEndDate] = useState<Date | null>(null);
    const [error, setError] = useState<string | null>(null);
    const [hasCalculated, setHasCalculated] = useState(false);
    const [inclusive, setInclusive] = useState(false);

    const resetResult = () => {
        setHasCalculated(false);
        setError(null);
    };

    const result = useMemo(() => {
        if (!startDate || !endDate || (mode === 'date' && startDate > endDate)) {
            return null;
        }

        if (mode === 'age') return compareBirthDates(startDate, endDate);
        return {
            age: calculateAge(startDate, endDate),
            summary: calculateAgeSummary(startDate, endDate),
            older: undefined,
        };
    }, [endDate, startDate, mode]);
    const dayCount = mode === 'date' && result && startDate && endDate ? countDateInterval(startDate, endDate, inclusive) : null;

    const handleCalculate = () => {
        setHasCalculated(true);
        if (!startDate || !endDate) {
            setError('Please choose both dates before calculating the difference.');
            return;
        }
        if (mode === 'date' && startDate > endDate) {
            setError('The start date must be before or equal to the end date.');
            return;
        }
        setError(null);
    };

    return (
        <Card className="calculator-panel">
            <CalculatorHeading title={mode === 'age' ? 'Who is older, and by how much?' : 'Count the dates your task includes'} description={mode === 'age' ? 'Enter two birth dates in either order.' : 'Choose elapsed days or count both endpoint dates.'} />
            <form className="calculator-form" onSubmit={event => { event.preventDefault(); handleCalculate(); }}>
                <div className="date-grid">
                    <div className="field-group"><Label htmlFor="startDate">{mode === 'age' ? 'Person 1 birth date' : 'Start Date'}</Label><DatePicker id="startDate" value={startDate} onChange={date => { setStartDate(date); resetResult(); }} /><p className="field-hint">{mode === 'age' ? 'No name or personal profile needed' : 'The earlier of your two dates'}</p></div>
                    <div className="field-group"><Label htmlFor="endDate">{mode === 'age' ? 'Person 2 birth date' : 'End Date'}</Label><DatePicker id="endDate" value={endDate} onChange={date => { setEndDate(date); resetResult(); }} /><p className="field-hint">{mode === 'age' ? 'We determine the date order for you' : 'The date you are measuring up to'}</p></div>
                </div>
                {mode === 'date' && <label className="counting-choice"><input type="checkbox" checked={inclusive} onChange={event => setInclusive(event.target.checked)} /><span>Include both start and end dates<span className="field-hint">For example: Monday to Tuesday is 1 elapsed day, or 2 included dates.</span></span></label>}
                <Button type="submit" className="calculate-button">Calculate Difference<Icon name="arrow" /></Button>
                <p className="form-note"><Icon name="shield" /> Your calculation stays in your browser</p>
            </form>
            <div className="calculator-result" aria-live="polite">
                {error && <p role="alert" className="error-notice">{error}</p>}
                {!error && hasCalculated && result && <>
                    {mode === 'age' && <p className="comparison-verdict">{result.older === 'same' ? 'Both people have the same birth date.' : `Person ${result.older === 'first' ? '1' : '2'} is older.`}</p>}
                    {dayCount && <div className="counted-days"><strong>{dayCount.countedDays.toLocaleString()}</strong><span>{inclusive ? 'Included calendar dates' : 'Elapsed calendar days'}</span><p>{dayCount.weeks} complete {dayCount.weeks === 1 ? 'week' : 'weeks'} and {dayCount.remainingDays} {dayCount.remainingDays === 1 ? 'day' : 'days'}. {inclusive ? 'Both endpoint dates count; the calendar interval below remains unchanged.' : 'Counts midnight boundaries; the start date is not counted as an additional day.'}</p></div>}
                    <ResultSummary age={result.age} caption={mode === 'age' ? 'The difference between your birth dates' : 'Your calendar interval'} />
                    <div className="stats-grid">
                        {[
                            ['Total Months', result.summary.months], ['Total Weeks', result.summary.weeks], [inclusive ? 'Elapsed Days' : 'Total Days', result.summary.days],
                            ['Total Hours', result.summary.hours], ['Total Minutes', result.summary.minutes], ['Total Seconds', result.summary.seconds],
                        ].map(([label, value]) => <div key={String(label)} className="stat-tile"><strong>{Number(value).toLocaleString()}</strong><span>{label}</span></div>)}
                    </div>
                    <p className="form-note">Hours, minutes, and seconds use 24-hour calendar days.</p>
                </>}
                {!error && !hasCalculated && <div className="empty-result"><span className="empty-result-icon"><Icon name="calendar" /></span><div><h3>Every day counts.</h3><p>Choose two dates to measure the exact calendar difference between them.</p></div></div>}
            </div>
        </Card>
    );
};
