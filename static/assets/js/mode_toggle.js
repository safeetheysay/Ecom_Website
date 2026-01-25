// Simple Dark Mode Toggle - Direct and Working
console.log('Dark mode toggle script loaded');

// Get elements
const darkModeToggle = document.getElementById('darkModeToggle');
const toggleSwitch = document.getElementById('toggleSwitch');
const darkModeIcon = document.getElementById('darkModeIcon');
const modeStatus = document.getElementById('modeStatus');

// Debug: Check if elements exist
console.log('Elements found:', {
    darkModeToggle: !!darkModeToggle,
    toggleSwitch: !!toggleSwitch,
    darkModeIcon: !!darkModeIcon,
    modeStatus: !!modeStatus
});

// Check current theme
const currentTheme = localStorage.getItem('theme') || 'light';
console.log('Current theme from localStorage:', currentTheme);

// Apply theme on page load
if (currentTheme === 'dark') {
    document.body.classList.add('dark-mode');
    if (toggleSwitch) toggleSwitch.classList.add('active');
    if (darkModeIcon) darkModeIcon.textContent = '☀️';
    if (modeStatus) modeStatus.textContent = 'Enabled';
} else {
    document.body.classList.remove('dark-mode');
    if (toggleSwitch) toggleSwitch.classList.remove('active');
    if (darkModeIcon) darkModeIcon.textContent = '🌙';
    if (modeStatus) modeStatus.textContent = 'Disabled';
}

// Add click event listener
if (darkModeToggle) {
    darkModeToggle.addEventListener('click', function(e) {
        console.log('Dark mode toggle clicked');
        e.preventDefault();
        e.stopPropagation();
        
        const isDarkMode = document.body.classList.contains('dark-mode');
        console.log('Is dark mode?', isDarkMode);
        
        if (isDarkMode) {
            // Switch to light mode
            document.body.classList.remove('dark-mode');
            if (toggleSwitch) {
                toggleSwitch.classList.remove('active');
                console.log('Removed active class from toggle switch');
            }
            if (darkModeIcon) {
                darkModeIcon.textContent = '🌙';
                console.log('Changed icon to moon');
            }
            if (modeStatus) {
                modeStatus.textContent = 'Disabled';
            }
            localStorage.setItem('theme', 'light');
            console.log('Set theme to light');
        } else {
            // Switch to dark mode
            document.body.classList.add('dark-mode');
            if (toggleSwitch) {
                toggleSwitch.classList.add('active');
                console.log('Added active class to toggle switch');
            }
            if (darkModeIcon) {
                darkModeIcon.textContent = '☀️';
                console.log('Changed icon to sun');
            }
            if (modeStatus) {
                modeStatus.textContent = 'Enabled';
            }
            localStorage.setItem('theme', 'dark');
            console.log('Set theme to dark');
        }
    });
    
    console.log('Event listener added to darkModeToggle');
} else {
    console.error('darkModeToggle element not found!');
}

// Also add direct CSS for the toggle switch animation
const style = document.createElement('style');
style.textContent = `
    #toggleSwitch.active {
        background: #10b981 !important;
    }
    
    #toggleSwitch.active div {
        left: calc(100% - 22px) !important;
    }
`;
document.head.appendChild(style);