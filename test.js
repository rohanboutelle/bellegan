// Define test mode variables
let testMode = false;
let testTime = {
    day: 2, // Tuesday
    hours: 14, // 2 PM
    minutes: 23,
    seconds: 0
};

// Test function that accepts day name and time string
function testTime(dayName, timeString) {
    // Parse day name
    const days = {
        'sunday': 0, 'sun': 0,
        'monday': 1, 'mon': 1,
        'tuesday': 2, 'tue': 2, 'tues': 2,
        'wednesday': 3, 'wed': 3,
        'thursday': 4, 'thu': 4, 'thurs': 4,
        'friday': 5, 'fri': 5,
        'saturday': 6, 'sat': 6
    };
    
    const day = days[dayName.toLowerCase()];
    if (day === undefined) {
        console.error('Invalid day name. Use Sunday, Monday, Tuesday, etc.');
        return;
    }
    
    // Parse time string (e.g., "2:23 PM")
    const timeRegex = /(\d+):(\d+)(?::(\d+))?\s*(am|pm)/i;
    const match = timeString.match(timeRegex);
    
    if (!match) {
        console.error('Invalid time format. Use format like "2:23 PM" or "2:23:00 PM"');
        return;
    }
    
    const hours = parseInt(match[1]);
    const minutes = parseInt(match[2]);
    const seconds = match[3] ? parseInt(match[3]) : 0;
    const ampm = match[4];
    
    // Convert to 24-hour format
    let hours24 = hours;
    if (hours === 12) {
        hours24 = (ampm.toLowerCase() === 'am') ? 0 : 12;
    } else if (ampm.toLowerCase() === 'pm') {
        hours24 = hours + 12;
    }
    
    // Set the test mode
    testMode = true;
    testTime = {
        day: day,
        hours: hours24,
        minutes: minutes,
        seconds: seconds
    };
    
    console.log(`Test mode enabled: ${['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'][day]} at ${hours}:${minutes}:${seconds} ${ampm}`);
    
    // Force an update of the timer if it exists
    if (window.updateTimer) {
        window.updateTimer();
    } else {
        // Set a flag to update when the page loads
        window.needsUpdate = true;
        console.log("Timer will update when page loads");
    }
}

function disableTestMode() {
    testMode = false;
    console.log('Test mode disabled, using real time');
    if (window.updateTimer) {
        window.updateTimer();
    }
}

// Make these functions and variables available to script.js
window.testMode = testMode;
window.testTime = testTime;
window.testTimeFunction = testTime;
window.disableTestMode = disableTestMode; 