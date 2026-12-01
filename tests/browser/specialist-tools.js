async (page) => {
    const origin = 'http://127.0.0.1:4174';
    const assert = (ok, message) => { if (!ok) throw new Error(message); };
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    const result = page.locator('.calculator-result');
    const setDates = async (birth, target) => {
        await page.locator('#specialist-birth').fill(birth);
        await page.locator('#specialist-target').fill(target);
    };
    const submit = () => page.locator('.calculate-button').click();

    await page.goto(origin+'/child-age-calculator');
    await submit();
    assert((await page.getByRole('alert').innerText()).includes('every required date'), 'missing-date validation');
    await setDates('2024-01-31','2024-03-01');
    await page.locator('#specialist-target').press('Enter');
    assert((await result.innerText()).includes('1 month, 1 day'), 'calendar month remainder');
    assert((await result.innerText()).includes('4 weeks, 2 days'), 'week remainder');
    await page.locator('#specialist-target').fill('2024-01-30');
    assert(await result.locator('dl').count() === 0, 'editing clears stale result');
    await submit();
    assert((await page.getByRole('alert').innerText()).includes('on or before'), 'reference before birth rejected');

    await page.goto(origin+'/leap-year-age-calculator');
    await setDates('2020-02-29','2021-02-28');
    await submit();
    const comparisons = result.locator('.specialist-comparison section');
    assert((await comparisons.nth(0).innerText()).includes('1 completed year'), 'Feb 28 anniversary reached');
    assert((await comparisons.nth(1).innerText()).includes('0 completed years'), 'March 1 anniversary not yet reached');
    assert((await comparisons.nth(1).innerText()).includes('01-03-2021 (1 calendar day away)'), 'next comparison anniversary');
    await page.locator('#specialist-birth').fill('2020-02-28');
    await submit();
    assert((await page.getByRole('alert').innerText()).includes('February 29'), 'non leap-day birthday validation');
    const birthGroup = page.locator('.field-group').filter({has: page.locator('#specialist-birth')});
    await birthGroup.getByRole('button',{name:'Enter day, month & year instead'}).click();
    await page.locator('#specialist-birth-year').fill('2023');
    await page.locator('#specialist-birth').fill('29');
    assert(await birthGroup.locator('[aria-invalid="true"]').count() === 3, 'invalid manual leap-day input marked');
    await submit();
    assert((await page.getByRole('alert').innerText()).includes('every required date'), 'invalid input cannot produce a result');

    await page.goto(origin+'/age-calculator-for-school-admission');
    await setDates('2021-09-02','2026-09-01');
    await page.locator('#minimum-age').fill('5');
    await submit();
    assert((await result.innerText()).includes('Does not meet your entered minimum-age condition'), 'one day before minimum');
    assert((await result.innerText()).includes('1 calendar day after your cut-off'), 'boundary explanation');
    await page.locator('#specialist-birth').fill('2021-09-01');
    await submit();
    assert((await result.innerText()).includes('Meets your entered minimum-age condition'), 'cut-off included');
    await page.locator('#minimum-age').fill('6');
    assert(await result.locator('.result-grid').count() === 0, 'minimum change clears result');
    await submit();
    assert((await result.innerText()).includes('Does not meet'), 'custom minimum used');
    await page.locator('#minimum-age').fill('5.5');
    assert(!await page.locator('#minimum-age').evaluate(input => input.checkValidity()), 'whole-year constraint');

    await page.goto(origin+'/age-on-date-calculator');
    await setDates('2008-12-10','2026-12-09');
    await page.locator('#specialist-second').fill('2026-12-10');
    await submit();
    assert(/17\s+Years\s+11\s+Months\s+29\s+Days/.test(await comparisons.nth(0).innerText()), 'first reference birthday boundary');
    assert(/18\s+Years\s+0\s+Months\s+0\s+Days/.test(await comparisons.nth(1).innerText()), 'second reference birthday boundary');
    await page.locator('#specialist-second').fill('2026-12-08');
    await submit();
    assert((await result.innerText()).includes('Completed years are the same'), 'reference dates accepted in either order');

    const examples = [
        ['/child-age-calculator','2024-01-31','2024-03-01'],
        ['/leap-year-age-calculator','2020-02-29','2021-02-28'],
        ['/age-calculator-for-school-admission','2021-09-02','2026-09-01'],
        ['/age-on-date-calculator','2008-12-10','2026-12-09'],
    ];
    for (const theme of ['light','dark']) {
        await page.evaluate(theme => localStorage.setItem('theme',theme),theme);
        for (const [route,birth,target] of examples) {
            await page.goto(origin+route);
            await setDates(birth,target);
            if (route === '/age-on-date-calculator') await page.locator('#specialist-second').fill('2026-12-10');
            await submit();
            for (const width of [320,768,1440]) {
                await page.setViewportSize({width,height:1000});
                assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${route} ${theme} ${width}: overflow`);
                assert(await result.isVisible(), `${route}: visible results`);
            }
            if (theme === 'light') await page.setViewportSize({width:320,height:1000});
            await result.scrollIntoViewIfNeeded();
            await page.screenshot({path:`output/playwright/specialist-${route.slice(1)}-${theme}.png`});
        }
    }

    await page.goto(origin+'/date-difference-calculator');
    await page.getByLabel('Start Date',{exact:true}).fill('2026-09-25');
    await page.getByLabel('End Date',{exact:true}).fill('2026-09-27');
    await submit();
    assert(await result.locator('.counted-days strong').innerText() === '2', 'elapsed days default');
    await page.getByRole('checkbox',{name:/Include both start and end dates/}).check();
    assert(await result.locator('.counted-days strong').innerText() === '3', 'inclusive dates update');
    assert(/2\s+Elapsed Days/i.test(await result.innerText()), 'elapsed total stays unchanged');
    await page.getByLabel('End Date',{exact:true}).fill('2026-09-25');
    await submit();
    assert(await result.locator('.counted-days strong').innerText() === '1', 'same-date inclusive count');
    await page.getByLabel('End Date',{exact:true}).fill('2026-09-24');
    await submit();
    assert((await page.getByRole('alert').innerText()).includes('start date must be before'), 'reversed event dates rejected');
    const response = await page.request.get(origin+'/age-calculator-for-passport-visa/',{maxRedirects:0});
    assert(response.status() === 301 && response.headers().location === '/age-on-date-calculator', 'old page permanent redirect');
    await page.goto(origin+'/age-calculator-for-passport-visa');
    assert(new URL(page.url()).pathname === '/age-on-date-calculator','old page destination');
    assert((await page.locator('link[rel="canonical"]').getAttribute('href')).endsWith('/age-on-date-calculator'),'new canonical');
    assert(errors.length === 0,'browser errors: '+errors.join('; '));
    return {passed:true,checks:['child remainder units','leap-day conventions','school boundary','two reference dates','inclusive dates','invalid and stale inputs','keyboard submission','320/768/1440px in both themes','permanent redirect'],errors};
}
