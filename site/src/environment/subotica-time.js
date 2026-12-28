const localHour = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Europe/Belgrade',
    hour: '2-digit',
    hourCycle: 'h23',
});

// Both CET and CEST differ from UTC by whole hours.
export function suboticaTime(date) {
    return { hour: Number(localHour.format(date)), minute: date.getUTCMinutes() };
}
