---
title: STMS, Simulation Center Operations
summary: The production system that runs scheduling, room booking, Simulated Patient staffing and reporting for the Stony Brook Medicine Clinical Simulation Center.
order: 1
stack: [Next.js 16, TypeScript, MongoDB, Mongoose, NextAuth, Tailwind CSS, Vercel]
categories: [web]
status: in-production
role: Graduate Research Assistant, lead developer
period: Feb 2026 – present
highlights:
  - { value: '100+', label: 'active users' }
  - { value: '6', label: 'user roles' }
  - { value: '~35%', label: 'faster initial load' }
---

## The problem

Before STMS, the Clinical Simulation Center ran on calendars, spreadsheets and long email threads. Booking a room meant checking someone else's calendar. Staffing an event with Simulated Patients (SPs) meant emailing people one at a time. The monthly activity numbers were built by copying data between files by hand.

STMS puts all of it in one database, so an event, the rooms it uses, the SPs who play its cases, the notes written about it and the records filed after it stay connected.

## What it does

- **Event calendar** with month, week, day and list views, bulk creation for sessions that repeat, and colour coding by event type.
- **Room booking with conflict checks.** Staff can book a single room or a whole group ("exam rooms 3 to 8"). Before saving, STMS checks every room in the group for overlapping bookings and shows the clashing event.
- **SP staffing.** Staff set how many SPs each case needs and invite candidates. STMS hides anyone already booked at an overlapping time that day and can filter by whether the SP is trained on the case. SPs accept or decline from their own dashboard, and every change is kept in a status timeline.
- **Reports** with a rule-based filter builder (AND/OR across text, number, date and picklist fields) and Excel export.
- **Role-based access** for six roles, from admins to SPs, each with its own sidebar and calendar visibility.

## Key decisions

**One source of truth for invite status.** Early versions stored an SP's invite status in several places, and the copies could disagree. I moved status, times, history and messages into a single per-SP entry on the event's invite document. Everything else, including the SP's own dashboard, reads the live value from there at request time. A deleted or cancelled event can no longer show up as "Accepted" on someone's dashboard.

**Conflict checks before anything is saved.** Two room bookings clash when they are for the same room on the same date and their times overlap, and a booking that ends at 10:00 does not clash with one that starts at 10:00. Group bookings expand to individual rooms first, so "exam rooms 3 to 8" is checked room by room.

**Archive without losing history.** Resolved invites drop off an SP's dashboard after a configurable window (6 months by default) but stay available in the admin's performance analytics, so the SP view stays short and the record stays complete.

**Documented limits instead of silent ones.** Known gaps, such as whole-event cancellation, are written up in the repository with the open questions, so they are not mistaken for new bugs.

## Results

STMS is in daily use at the simulation center. Moving to Next.js server rendering with optimized routing improved initial page load by about 35%, and the Vercel CI/CD setup took releases from days to minutes.

## What's next

Automated tests (changes are tested by hand today), whole-event cancellation, and cleanup of legacy models and field names.

*The code is private because it belongs to Stony Brook Medicine.*
