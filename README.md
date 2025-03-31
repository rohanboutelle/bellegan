# Egan Bell

A simple, customizable bell schedule timer for Egan School. This web app displays the current period, time remaining, and upcoming periods based on your school's bell schedule.

## Features

- Shows current period and time remaining
- Displays countdown to next period during passing periods
- Supports multiple schedule types:
  - Regular schedule (day-specific schedules for Monday-Friday)
  - Minimum day schedule
  - Assembly schedule
- Theme options (light/dark mode)
- Day override option (manually select which day's schedule to display)
- "Panic" button for quick navigation to another site
- Mobile-friendly design

## How to Use

1. Visit [eganbell.com](https://eganbell.com)
2. The app will automatically detect the current day and display the appropriate schedule
3. Use the buttons at the top to switch between schedule types
4. Click the "Settings" button to customize:
   - Theme (Light/Dark mode)
   - Day override (force a specific day's schedule)
   - Panic button URL

## Testing

To test different scenarios, open the Chrome console and use these commands:
- `testTime("Day", "Hour:Minute AM/PM")` to simulate a specific day and time
- `setActiveSchedule("minimum")` to test minimum day schedule
- `setActiveSchedule("assembly")` for assembly schedule
- `setActiveSchedule("auto")` to return to regular schedule
- `disableTestMode()` to go back to real time

## About

This app was created as an alternative to bell.plus after it was blocked at school. It's designed to work well on school Chromebooks and other devices.

## Credits

Created by Rohan Boutelle