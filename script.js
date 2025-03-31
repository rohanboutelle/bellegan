// Add this at the very top of script.js, before any other code
var testMode = false;
var testTimeData = {
    day: 2,
    hours: 14,
    minutes: 23,
    seconds: 0
};

// Simple global test function that will be accessible from the console
function setTestTime(day, hour, minute, ampm) {
    testMode = true;
    
    // Convert 12-hour to 24-hour format
    var hour24 = hour;
    if (hour === 12) {
        hour24 = (ampm.toLowerCase() === 'am') ? 0 : 12;
    } else if (ampm.toLowerCase() === 'pm') {
        hour24 = hour + 12;
    }
    
    testTimeData = {
        day: day,
        hours: hour24,
        minutes: minute,
        seconds: 0
    };
    
    console.log("Test mode enabled: " + 
        ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"][day] + 
        " at " + hour + ":" + minute + " " + ampm);
    
    // Try to update the timer if it exists
    if (typeof updateTimer === 'function') {
        updateTimer();
    }
}

// Function to test with day name and time string
function testTime(dayName, timeString) {
    // Map day names to numbers
    var days = {
        'sunday': 0, 'sun': 0,
        'monday': 1, 'mon': 1,
        'tuesday': 2, 'tue': 2, 'tues': 2,
        'wednesday': 3, 'wed': 3,
        'thursday': 4, 'thu': 4, 'thurs': 4,
        'friday': 5, 'fri': 5,
        'saturday': 6, 'sat': 6
    };
    
    var day = days[dayName.toLowerCase()];
    if (day === undefined) {
        console.error('Invalid day name. Use Sunday, Monday, Tuesday, etc.');
        return;
    }
    
    // Parse time string (e.g., "2:23 PM")
    var timeMatch = timeString.match(/(\d+):(\d+)\s*(am|pm)/i);
    if (!timeMatch) {
        console.error('Invalid time format. Use format like "2:23 PM"');
        return;
    }
    
    var hour = parseInt(timeMatch[1]);
    var minute = parseInt(timeMatch[2]);
    var ampm = timeMatch[3];
    
    setTestTime(day, hour, minute, ampm);
}

function disableTestMode() {
    testMode = false;
    console.log('Test mode disabled, using real time');
    if (typeof updateTimer === 'function') {
        updateTimer();
    }
}

// Define test functions globally
window.testTime = function(dayName, timeString) {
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
    
    window.setTestTime12Hour(day, hours, minutes, seconds, ampm);
};

window.setTestTime12Hour = function(day, hours, minutes, seconds, ampm) {
    // Convert from 12-hour to 24-hour format
    let hours24 = hours;
    
    // Handle 12 AM/PM special cases
    if (hours === 12) {
        hours24 = (ampm.toLowerCase() === 'am') ? 0 : 12;
    } else if (ampm.toLowerCase() === 'pm') {
        hours24 = hours + 12;
    }
    
    // Call the original function with converted hours
    window.setTestTime(day, hours24, minutes, seconds, ampm);
};

window.setTestTime = function(day, hours, minutes, seconds, ampm) {
    testMode = true;
    testTimeData = {
        day: day,
        hours: hours,
        minutes: minutes,
        seconds: seconds,
        ampm: ampm
    };
    console.log(`Test mode enabled: ${['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'][day]} at ${hours}:${minutes}:${seconds} ${ampm}`);
    // We need to call updateTimer, but it's not defined yet
    // We'll call it from inside the DOMContentLoaded event
    if (window.updateTimerNow) {
        window.updateTimerNow();
    }
};

window.disableTestMode = function() {
    testMode = false;
    console.log('Test mode disabled, using real time');
    if (window.updateTimerNow) {
        window.updateTimerNow();
    }
};

document.addEventListener('DOMContentLoaded', function() {
    // DOM Elements
    const settingsButton = document.getElementById('settingsButton');
    const settingsModal = document.getElementById('settingsModal');
    const closeSettings = document.getElementById('closeSettings');
    const saveSettings = document.getElementById('saveSettings');
    const resetSettings = document.getElementById('resetSettings');
    const panicButton = document.getElementById('panicButton');
    const panicLinkInput = document.getElementById('panicLink');
    const statusMessage = document.getElementById('statusMessage');
    const periodInfo = document.getElementById('periodInfo');
    const timeRemaining = document.getElementById('timeRemaining');
    
    // Schedule buttons
    const regularScheduleBtn = document.getElementById('regularSchedule');
    const minimumDayBtn = document.getElementById('minimumDay');
    const assemblyScheduleBtn = document.getElementById('assemblySchedule');
    
    // Theme buttons
    const lightModeBtn = document.getElementById('lightMode');
    const darkModeBtn = document.getElementById('darkMode');
    
    // Day selection buttons
    const dayButtons = [
        document.getElementById('monday'),
        document.getElementById('tuesday'),
        document.getElementById('wednesday'),
        document.getElementById('thursday'),
        document.getElementById('friday'),
        document.getElementById('auto')
    ];
    
    // Default settings
    let settings = {
        theme: 'dark',
        day: 'auto',
        panicLink: 'https://classroom.google.com/',
        activeSchedule: 'auto'
    };
    
    // Load settings from localStorage if available
    if (localStorage.getItem('periodTimerSettings')) {
        settings = JSON.parse(localStorage.getItem('periodTimerSettings'));
        applySettings();
    }
    
    // Schedule definitions based on the provided bell schedule
    const schedules = {
        monday: [
            { name: "Warning Bell", start: "08:25", end: "08:30" },
            { name: "Period 1", start: "08:30", end: "09:16" },
            { name: "Period 2", start: "09:19", end: "10:05" },
            { name: "Period 3 (Announcements)", start: "10:08", end: "10:57" },
            { name: "Brunch", start: "10:57", end: "11:11" },
            { name: "Period 4", start: "11:14", end: "12:00" },
            { name: "Period 5", start: "12:03", end: "12:49" },
            { name: "Lunch", start: "12:49", end: "13:25" },
            { name: "Period 6", start: "13:28", end: "14:14" },
            { name: "Period 7", start: "14:17", end: "15:03" }
        ],
        tuesday: [
            { name: "Warning Bell", start: "08:25", end: "08:30" },
            { name: "Period 1", start: "08:30", end: "09:12" },
            { name: "Period 2", start: "09:15", end: "09:57" },
            { name: "Period 3", start: "10:00", end: "10:42" },
            { name: "Brunch", start: "10:42", end: "10:56" },
            { name: "Tutorial", start: "10:59", end: "11:27" },
            { name: "Period 4", start: "11:30", end: "12:12" },
            { name: "Period 5", start: "12:15", end: "12:57" },
            { name: "Lunch", start: "12:57", end: "13:33" },
            { name: "Period 6", start: "13:36", end: "14:18" },
            { name: "Period 7", start: "14:21", end: "15:03" }
        ],
        wednesday: [
            { name: "Warning Bell", start: "09:12", end: "09:17" },
            { name: "Period 2", start: "09:17", end: "10:39" },
            { name: "Brunch", start: "10:39", end: "10:53" },
            { name: "Period 4", start: "10:56", end: "12:18" },
            { name: "Lunch", start: "12:18", end: "12:54" },
            { name: "Period 6", start: "12:57", end: "14:19" },
            { name: "Tutorial (Announcements)", start: "14:22", end: "15:03" }
        ],
        thursday: [
            { name: "Warning Bell", start: "08:25", end: "08:30" },
            { name: "Period 1", start: "08:30", end: "09:52" },
            { name: "Break", start: "09:52", end: "09:58" },
            { name: "Period 3", start: "10:01", end: "11:23" },
            { name: "Brunch", start: "11:23", end: "11:37" },
            { name: "Period 5", start: "11:40", end: "13:02" },
            { name: "Lunch", start: "13:02", end: "13:38" },
            { name: "Period 7", start: "13:41", end: "15:03" }
        ],
        friday: [
            { name: "Warning Bell", start: "08:25", end: "08:30" },
            { name: "Period 1", start: "08:30", end: "09:12" },
            { name: "Period 2", start: "09:15", end: "09:57" },
            { name: "Period 3", start: "10:00", end: "10:42" },
            { name: "Brunch", start: "10:42", end: "10:56" },
            { name: "Advisory", start: "10:59", end: "11:27" },
            { name: "Period 4", start: "11:30", end: "12:12" },
            { name: "Period 5", start: "12:15", end: "12:57" },
            { name: "Lunch", start: "12:57", end: "13:33" },
            { name: "Period 6", start: "13:36", end: "14:18" },
            { name: "Period 7", start: "14:21", end: "15:03" }
        ],
        minimum: [
            { name: "Period 1", start: "08:30", end: "09:00" },
            { name: "Period 2", start: "09:03", end: "09:33" },
            { name: "Period 3", start: "09:36", end: "10:06" },
            { name: "Period 4", start: "10:09", end: "10:39" },
            { name: "Brunch", start: "10:39", end: "10:51" },
            { name: "Period 5", start: "10:54", end: "11:24" },
            { name: "Period 6", start: "11:27", end: "11:57" },
            { name: "Period 7", start: "12:00", end: "12:30" }
        ],
        assembly: [
            { name: "A", start: "08:30", end: "09:10" },
            { name: "B", start: "09:13", end: "09:53" },
            { name: "C", start: "09:56", end: "10:37" },
            { name: "Brunch", start: "10:37", end: "10:51" },
            { name: "D", start: "10:54", end: "11:34" },
            { name: "E", start: "11:37", end: "12:17" },
            { name: "Lunch", start: "12:17", end: "12:54" },
            { name: "F", start: "12:57", end: "13:37" },
            { name: "G", start: "13:40", end: "14:20" },
            { name: "H", start: "14:23", end: "15:03" }
        ]
    };
    
    // Event Listeners
    settingsButton.addEventListener('click', openSettings);
    closeSettings.addEventListener('click', closeSettingsModal);
    saveSettings.addEventListener('click', saveUserSettings);
    resetSettings.addEventListener('click', resetUserSettings);
    panicButton.addEventListener('click', activatePanic);
    
    // Update schedule button labels to match your school's terminology
    regularScheduleBtn.textContent = "Regular Schedule";
    minimumDayBtn.textContent = "Minimum Day";
    assemblyScheduleBtn.textContent = "Assembly Schedule";
    
    regularScheduleBtn.addEventListener('click', () => setActiveSchedule('auto')); // Use day-specific schedule
    minimumDayBtn.addEventListener('click', () => setActiveSchedule('minimum'));
    assemblyScheduleBtn.addEventListener('click', () => setActiveSchedule('assembly'));
    
    lightModeBtn.addEventListener('click', () => setTheme('light'));
    darkModeBtn.addEventListener('click', () => setTheme('dark'));
    
    dayButtons.forEach(btn => {
        btn.addEventListener('click', () => setDay(btn.id));
    });
    
    // Initialize the timer
    updateTimer();
    setInterval(updateTimer, 1000);
    
    // Expose updateTimer to be called from the test functions
    window.updateTimerNow = updateTimer;
    
    // Functions
    function openSettings() {
        settingsModal.classList.add('show');
        panicLinkInput.value = settings.panicLink;
        
        // Add or remove the default-link class based on whether it's the default link
        if (panicLinkInput.value === 'https://classroom.google.com/') {
            panicLinkInput.classList.add('default-link');
        } else {
            panicLinkInput.classList.remove('default-link');
        }
    }
    
    function closeSettingsModal() {
        settingsModal.classList.remove('show');
    }
    
    function saveUserSettings() {
        settings.panicLink = panicLinkInput.value || 'https://classroom.google.com/';
        localStorage.setItem('periodTimerSettings', JSON.stringify(settings));
        closeSettingsModal();
    }
    
    function resetUserSettings() {
        settings = {
            theme: 'dark',
            day: 'auto',
            panicLink: 'https://classroom.google.com/',
            activeSchedule: 'auto'
        };
        localStorage.removeItem('periodTimerSettings');
        applySettings();
        panicLinkInput.value = settings.panicLink;
    }
    
    function activatePanic() {
        // Change the current window location instead of opening a new tab
        window.location.href = settings.panicLink;
    }
    
    function setActiveSchedule(schedule) {
        settings.activeSchedule = schedule;
        localStorage.setItem('periodTimerSettings', JSON.stringify(settings));
        
        // Update active button
        regularScheduleBtn.classList.remove('active');
        minimumDayBtn.classList.remove('active');
        assemblyScheduleBtn.classList.remove('active');
        
        if (schedule === 'auto') regularScheduleBtn.classList.add('active');
        else if (schedule === 'minimum') minimumDayBtn.classList.add('active');
        else if (schedule === 'assembly') assemblyScheduleBtn.classList.add('active');
        
        updateTimer();
    }
    
    function setTheme(theme) {
        settings.theme = theme;
        localStorage.setItem('periodTimerSettings', JSON.stringify(settings));
        
        // Update active button
        lightModeBtn.classList.remove('active');
        darkModeBtn.classList.remove('active');
        
        if (theme === 'light') {
            lightModeBtn.classList.add('active');
            document.body.classList.add('light-mode');
        } else {
            darkModeBtn.classList.add('active');
            document.body.classList.remove('light-mode');
        }
    }
    
    function setDay(dayId) {
        settings.day = dayId;
        localStorage.setItem('periodTimerSettings', JSON.stringify(settings));
        
        // Update active button
        dayButtons.forEach(btn => btn.classList.remove('active'));
        document.getElementById(dayId).classList.add('active');
        
        // Force an immediate update of the timer
        updateTimer();
        
        // If switching to auto on a weekend, make sure the timer keeps updating
        if (dayId === 'auto') {
            const pt = getPacificTime();
            const dayOfWeek = pt.dayOfWeek;
            
            // If it's a weekend (0 = Sunday, 6 = Saturday)
            if (dayOfWeek === 0 || dayOfWeek === 6) {
                // Make sure the current time display continues to update
                document.getElementById('currentTime').textContent = formatCurrentTime(pt);
            }
        }
    }
    
    function applySettings() {
        // Apply theme
        if (settings.theme === 'light') {
            lightModeBtn.classList.add('active');
            darkModeBtn.classList.remove('active');
            document.body.classList.add('light-mode');
        } else {
            darkModeBtn.classList.add('active');
            lightModeBtn.classList.remove('active');
            document.body.classList.remove('light-mode');
        }
        
        // Apply day selection
        dayButtons.forEach(btn => btn.classList.remove('active'));
        if (document.getElementById(settings.day)) {
            document.getElementById(settings.day).classList.add('active');
        }
        
        // Apply schedule selection
        regularScheduleBtn.classList.remove('active');
        minimumDayBtn.classList.remove('active');
        assemblyScheduleBtn.classList.remove('active');
        
        if (settings.activeSchedule === 'auto') regularScheduleBtn.classList.add('active');
        else if (settings.activeSchedule === 'minimum') minimumDayBtn.classList.add('active');
        else if (settings.activeSchedule === 'assembly') assemblyScheduleBtn.classList.add('active');
    }
    
    // Then modify the updateTimer function to use this
    function updateTimer() {
        // Get current Pacific Time
        const pt = getPacificTime();
        const dayOfWeek = pt.dayOfWeek;
        const currentTimeInMinutes = pt.timeInMinutes;
        
        // Update the current time display regardless of day or schedule
        document.getElementById('currentTime').textContent = formatCurrentTime(pt);
        
        // Determine which day's schedule to use
        let currentDay;
        let scheduleToUse;
        
        if (settings.day !== 'auto') {
            // User has selected a specific day
            switch(settings.day) {
                case 'monday': currentDay = 1; break;
                case 'tuesday': currentDay = 2; break;
                case 'wednesday': currentDay = 3; break;
                case 'thursday': currentDay = 4; break;
                case 'friday': currentDay = 5; break;
                default: currentDay = dayOfWeek;
            }
        } else {
            currentDay = dayOfWeek;
        }
        
        // If it's weekend and not overridden by settings
        if ((currentDay === 0 || currentDay === 6) && settings.day === 'auto') {
            statusMessage.textContent = "No School Today";
            periodInfo.textContent = "";
            timeRemaining.textContent = "";
            return;
        }
        
        // Determine which schedule to use based on settings and day
        if (settings.activeSchedule === 'minimum') {
            scheduleToUse = schedules.minimum;
        } else if (settings.activeSchedule === 'assembly') {
            scheduleToUse = schedules.assembly;
        } else {
            // Use the day-specific schedule
            switch(currentDay) {
                case 1: scheduleToUse = schedules.monday; break;
                case 2: scheduleToUse = schedules.tuesday; break;
                case 3: scheduleToUse = schedules.wednesday; break;
                case 4: scheduleToUse = schedules.thursday; break;
                case 5: scheduleToUse = schedules.friday; break;
                default: scheduleToUse = schedules.monday; // Fallback
            }
        }
        
        // Find current period
        let currentPeriod = null;
        for (const period of scheduleToUse) {
            const startTime = timeToMinutes(period.start);
            const endTime = timeToMinutes(period.end);
            
            if (currentTimeInMinutes >= startTime && currentTimeInMinutes < endTime) {
                currentPeriod = period;
                break;
            }
        }
        
        // Check if school has started or ended
        const firstPeriodStart = timeToMinutes(scheduleToUse[0].start);
        const lastPeriodEnd = timeToMinutes(scheduleToUse[scheduleToUse.length - 1].end);
        
        if (currentTimeInMinutes < firstPeriodStart) {
            // School hasn't started yet
            const minutesUntilStart = firstPeriodStart - currentTimeInMinutes;
            statusMessage.textContent = "School Starts In";
            periodInfo.textContent = `First Period: ${scheduleToUse[0].name}`;
            timeRemaining.textContent = formatTime(minutesUntilStart);
        } else if (currentTimeInMinutes >= lastPeriodEnd) {
            // School has ended
            statusMessage.textContent = "School Day Ended";
            periodInfo.textContent = "";
            timeRemaining.textContent = "";
        } else if (currentPeriod) {
            // In a period
            const endTime = timeToMinutes(currentPeriod.end);
            const minutesRemaining = endTime - currentTimeInMinutes;
            
            statusMessage.textContent = `${currentPeriod.name}`;
            periodInfo.textContent = `Ends at ${currentPeriod.end}`;
            timeRemaining.textContent = formatTime(minutesRemaining);
        } else {
            // Between periods
            let nextPeriod = null;
            for (const period of scheduleToUse) {
                const startTime = timeToMinutes(period.start);
                if (currentTimeInMinutes < startTime) {
                    nextPeriod = period;
                    break;
                }
            }
            
            if (nextPeriod) {
                const startTime = timeToMinutes(nextPeriod.start);
                const minutesUntilNext = startTime - currentTimeInMinutes;
                
                statusMessage.textContent = "Passing Period";
                periodInfo.textContent = `Next: ${nextPeriod.name} at ${nextPeriod.start}`;
                timeRemaining.textContent = formatTime(minutesUntilNext);
            }
        }
    }
    
    // Helper functions
    function timeToMinutes(timeString) {
        const [hours, minutes] = timeString.split(':').map(Number);
        return hours * 60 + minutes;
    }
    
    function formatTime(totalMinutes) {
        const hours = Math.floor(totalMinutes / 60);
        const minutes = Math.floor(totalMinutes % 60);
        const seconds = Math.floor((totalMinutes * 60) % 60);
        
        if (hours > 0) {
            return `${hours}h ${minutes}m ${seconds}s`;
        } else if (minutes > 0) {
            return `${minutes}m ${seconds}s`;
        } else {
            return `${seconds}s`;
        }
    }
    
    // Also add an input event listener to update the class when the user types
    panicLinkInput.addEventListener('input', function() {
        if (this.value === 'https://classroom.google.com/') {
            this.classList.add('default-link');
        } else {
            this.classList.remove('default-link');
        }
    });
    
    // Add this to the script.js file - a click handler for the panicLinkInput
    panicLinkInput.addEventListener('click', function() {
        // Select all text when clicked, regardless of content
        this.select();
    });
    
    // Then modify the getPacificTime function to use test time when in test mode
    function getPacificTime() {
        if (testMode) {
            return {
                hours: testTimeData.hours,
                minutes: testTimeData.minutes,
                seconds: testTimeData.seconds,
                dayOfWeek: testTimeData.day,
                timeInMinutes: testTimeData.hours * 60 + testTimeData.minutes + (testTimeData.seconds / 60)
            };
        }
        
        // Original code for getting real time
        const now = new Date();
        const ptFormatter = new Intl.DateTimeFormat('en-US', {
            timeZone: 'America/Los_Angeles',
            hour: 'numeric',
            minute: 'numeric',
            second: 'numeric',
            hour12: false
        });
        
        const dateFormatter = new Intl.DateTimeFormat('en-US', {
            timeZone: 'America/Los_Angeles',
            weekday: 'long'
        });
        
        const timeString = ptFormatter.format(now);
        const dayString = dateFormatter.format(now);
        
        // Parse the time string to get hours, minutes, seconds
        const [hours, minutes, seconds] = timeString.split(':').map(Number);
        
        // Get day of week as number (0 = Sunday, 1 = Monday, etc.)
        const daysOfWeek = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
        const dayOfWeek = daysOfWeek.indexOf(dayString);
        
        return {
            hours,
            minutes,
            seconds,
            dayOfWeek,
            timeInMinutes: hours * 60 + minutes + (seconds / 60)
        };
    }
    
    // Add this helper function to format the current time
    function formatCurrentTime(pt) {
        const hours12 = pt.hours % 12 || 12; // Convert 0 to 12 for 12 AM
        const ampm = pt.hours >= 12 ? 'PM' : 'AM';
        return `${hours12}:${pt.minutes.toString().padStart(2, '0')}:${pt.seconds.toString().padStart(2, '0')} ${ampm} PST`;
    }
});

// Make sure updateTimer is available globally
document.addEventListener('DOMContentLoaded', function() {
    // Check if an update is needed (from test.js)
    if (window.needsUpdate) {
        window.updateTimerNow();
        window.needsUpdate = false;
    }
}); 