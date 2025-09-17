// helpers.js
export function formatTime(seconds) {
    const minutes = Math.floor(seconds / 60);
    const sec = Math.floor(seconds % 60);
    const ms = Math.floor((seconds - Math.floor(seconds)) * 1000);

    if (minutes > 0) return `${minutes}m ${sec}s ${ms}ms`;
    else if (seconds >= 1) return `${sec}s ${ms}ms`;
    else return `${ms}ms`;
}

export function convertToSeconds(value, unit) {
    switch(unit) {
        case 'ms': return value / 1000;
        case 'min': return value * 60;
        case 's':
        default: return value;
    }
}
