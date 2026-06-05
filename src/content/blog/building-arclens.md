---
title: "Building ArcLens: why I went local-first for a productivity tracker"
description: "A build-in-public look at ArcLens — a local-first browser productivity tracker for Arc — and why per-tab active-vs-total time and a no-cloud architecture were the whole point."
pubDate: 2026-06-04
tags: ["build-in-public", "local-first", "privacy", "arc", "fastapi"]
---

I wanted to know where my browser time actually goes. Not "you spent 4 hours on the
internet today" — I wanted to know that two of those hours were a tab sitting open in
the background while I did something else, and that the half hour I *thought* was deep
work was actually thirty tab switches. So I built **ArcLens**: a local-first browser
productivity tracker for [Arc](https://arc.net) on macOS. It's an Arc Chromium MV3
extension feeding a FastAPI + SQLite backend, a React + Recharts dashboard, and a tiny
`rumps` menu-bar app. Everything runs on my Mac. Nothing leaves it.

This post is the build-in-public version: what I built, the two decisions that defined
it, and why "local-first" wasn't a marketing word — it was the architecture.

## The metric nobody surfaces: active vs. total

Before writing code I did a market scan — 47 time-tracking tools, free and paid. Most of
them tell you *total* time on a site. Almost none tell you **active** time: how much of
that wall-clock you were actually engaged, with the window focused and not idle.

That gap is the whole product. A YouTube tab open for 90 minutes while you cook dinner
is not 90 minutes of YouTube. RescueTime, Webtime Tracker, even most of the polished
paid tools collapse "open" and "engaged" into one number. ArcLens splits them. For every
*segment* — a continuous stretch on a foreground tab — it records total time and, within
that, active time (focused **and** not idle, with a 60-second idle threshold).

I deliberately made active-time a careful *under-count*. The MV3 service worker sleeps
aggressively, and Chromium clamps heartbeat alarms in some builds. Rather than guess and
inflate, ArcLens only credits time as "active" when idle-state and engagement pings
actually confirm it. I would rather the dashboard say "you were engaged for less than you
felt" than have it lie upward. A productivity tool that flatters you is useless.

## Why local-first, concretely

The obvious version of this product is a SaaS: sync to a server, charge a monthly fee,
build dashboards in the cloud. I went the other way on purpose, and the timing made the
case for me.

In December 2025, the screenshot-and-"recall" category — tools that quietly screenshot
your screen all day so you can search your past — collapsed. Rewind/Limitless was
acquired by Meta and the product was killed. A whole genre of "capture everything to the
cloud and trust us" died in a single quarter. Meanwhile Arc itself went into maintenance
mode under Atlassian and will never ship its own usage analytics. The lesson I took: the
more invasive the data, the worse the idea of shipping it to someone else's server.

So ArcLens is structurally incapable of leaking. The backend binds to `127.0.0.1:8787`.
The database is a single SQLite file at `data/arclens.db`. There is no account, no login,
no telemetry, no outbound request to anything but your own machine. If you want to wipe
your history, you delete a folder (`make reset-data`) — there's no "request account
deletion" form, because there's no account.

Local-first also bought me reliability for free. The extension queues events and retries,
so I can restart the backend mid-day without losing data. The dashboard reads straight
from SQLite. No network in the hot path means no spinners, no sync conflicts, no offline
mode to design — because it's *always* offline, in the good sense.

## Passive by design — it never reads what you type

The strongest privacy wedge is what ArcLens refuses to collect. It is **passive**: the
content script reports *that* an interaction happened — a scroll, a click, a keypress
occurred while the tab was visible — but never *what*. No keystrokes. No form contents.
No page body text. No passwords. It skips `arc://`, `chrome://`, `file://`, and extension
pages entirely.

What it does keep is lightweight metadata: URL, title, domain, time, active/idle state,
tab switches, and — on a short list of known search engines — the search query parsed out
of the URL. That's enough to build categories (Dev & Docs, AI & Tools, Communication,
Social, Entertainment, and so on) and a real picture of a day, without ever touching the
content of what I was reading or writing. No screenshots, no keylogging, no OCR.

That restraint is also a competitive position. ActivityWatch is great but works at the
OS/window level and needs a separate desktop daemon. RescueTime is cloud and freemium
with a dated UI. Rize is polished but $15/month and cloud. ArcLens trades breadth for a
sharp, Arc-native, no-cloud experience that does one thing the others don't: shows me my
*engaged* time, on my machine, with nothing to trust.

## What shipping it taught me

Three things stuck. **First**, picking the unglamorous metric — active vs. total — was
worth more than any chart. The differentiator was a definition, not a feature.
**Second**, local-first removes entire categories of work: no auth, no billing, no GDPR
surface, no breach to respond to. The constraint *was* the simplification. **Third**,
deciding up front what you will *never* collect makes a hundred downstream decisions for
you. "Passive only, metadata only" settled every "should I capture this?" before it came up.

ArcLens is going public under MIT at
[github.com/kumarsaravana001/ArcLens](https://github.com/kumarsaravana001/ArcLens). If
you live in Arc on a Mac and you've ever wondered where the day actually went — clone it,
run `make dev`, load the extension, and within twenty seconds the dashboard starts filling
in. No account required. That's the point.
