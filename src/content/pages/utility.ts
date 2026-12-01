import type { PageMeta } from '../types.ts';

export const directoryPage: PageMeta = {
    "path": "/all-tools",
    "title": "All Tools - AgeCalculater.com",
    "description": "Find age, age difference, birthday countdown, inclusive date counting, child months and weeks, leap-day comparison, school cut-off, and two-date age tools.",
    "heading": "All Tools",
    "intro": "Choose a calculator by the dates you have and the question you need to answer. Each tool explains its counting method and includes examples you can check.",
    "type": "website",
    "includeInSitemap": true,
    "updated": "2026-12-01",
    "sections": [
        {
            "title": "Choose a tool by the question you want to answer",
            "paragraphs": [
                "For one age at one reference date, use Age Calculator. For a comparison between people, enter birthdays in either order in Age Difference. Birthday Countdown uses the device’s current time to show the next birthday.",
                "Date Difference counts elapsed days or included dates. The specialist tools below answer different questions: calendar months versus weeks, alternative leap-day anniversaries, a stated minimum-age condition, or age at two events."
            ]
        },
        {
            "title": "What each result tells you",
            "table": {
                "caption": "Match the tool to the dates you have",
                "headers": [
                    "Your question",
                    "Inputs",
                    "Result to read"
                ],
                "rows": [
                    [
                        "How old on a chosen date?",
                        "Birth date and reference date",
                        "Completed years, months, days, and calculation steps"
                    ],
                    [
                        "Who is older and by how much?",
                        "Two birth dates in either order",
                        "Person 1 or Person 2 and the fixed birth-date gap"
                    ],
                    [
                        "How long until the next birthday?",
                        "Birth date; device clock supplies now",
                        "Time to local birthday midnight"
                    ],
                    [
                        "How many days between events?",
                        "Start, end, and optional inclusive counting",
                        "Elapsed days or included calendar dates"
                    ],
                    [
                        "How old in months or weeks?",
                        "Birth date and observation date",
                        "Calendar months plus days; seven-day weeks plus days"
                    ],
                    [
                        "Does a leap-day convention change the age?",
                        "February 29 birth and reference date",
                        "February 28 and March 1 comparisons"
                    ],
                    [
                        "Is the entered minimum age reached by a cut-off?",
                        "Birth date, cut-off, minimum completed years",
                        "Condition result and threshold birthday; not admission eligibility"
                    ],
                    [
                        "Does age change between two events?",
                        "One birth date and two reference dates",
                        "Two labeled age results side by side"
                    ]
                ]
            },
            "paragraphs": [
                "If you want to verify a result, the manual guide walks through reached anniversaries, leftover days, and shortcuts that can produce the wrong answer. No calculator here verifies a birth record or applies an institution’s complete eligibility rules."
            ]
        },
        {
            "title": "Before you calculate",
            "bullets": [
                "Check that day and month have not been swapped by the date format on your device.",
                "Choose the reference date your task requires. In Date Difference, use Include both start and end dates only when both endpoint dates should count.",
                "Use Enter day, month & year instead to type a distant birth year directly. Keep month and day in their labeled fields.",
                "Use calendar results for planning; verify official requirements with the organization that applies them."
            ],
            "links": [
                {
                    "href": "/how-to-calculate-age",
                    "label": "Learn to calculate age manually with a worked example"
                },
                {
                    "href": "/privacy-policy",
                    "label": "How this site handles dates and shared links"
                }
            ]
        }
    ]
};

export const notFoundPage: PageMeta = {
    "path": "/404",
    "title": "Page Not Found - AgeCalculater.com",
    "description": "The page you requested could not be found. Explore the main age calculator and related guides instead.",
    "heading": "Page Not Found",
    "intro": "The link you followed does not match a live page on this site. Use the navigation below to return to the main tools and guides.",
    "type": "website",
    "noindex": true,
    "sections": [
        {
            "title": "Find the page you need",
            "paragraphs": [
                "Check the address for a typing mistake, or choose All Tools to see the current calculators and guides. If a saved result link is incomplete, open the age calculator and enter the dates again."
            ],
            "links": [
                {
                    "href": "/contact-us",
                    "label": "Report a broken link with the page where you found it"
                }
            ]
        }
    ]
};
