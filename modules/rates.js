
import Event from './event.js';
import { CURVES } from './event/curves.js';
import { rateAtBeatOfValues } from './location.js';

/**
isIdentityRates(rates)
Returns `true` when `rates` represents a constant unity rate (`1` beat per
transport beat, step curve, no subsequent rate events).
**/
export function isIdentityRates(rates) {
    return rates.length === 4 && rates[1] === CURVES.step && rates[2] === 1;
}

/**
resetRates(rates)
Returns `rates` to a single identity rate of rate `1`.
**/

export function resetRates(rates) {
    rates[0] = 0;
    rates[1] = CURVES.step;
    rates[2] = 1;
    rates[3] = 0;
    rates.length = 4;
}

/**
readRateEvents(rates, events)
Appends rate automation quadruples `[beat, curve, value, duration]` extracted
from `events` onto `rates`, resolving `hold` events and back-to-back `target`
transitions. Returns `rates`.
**/
export function readRateEvents(rates, events) {
    // Track previous segment state and running rate v0 at b0
    let [b0, c0, v0, d0] = rates;
    let n = -1;
    let event;
    while (event = events[++n]) {
        if (!Event.isRate(event)) continue;

        const b1 = event[0];
        const c1 = event[2];
        const d1 = event[4] || 0;
        const v1 = c0 === CURVES.target ?
            rates[rates.length - 2] :
            event[3] ;

        // Running rate arriving at b1 from [b0, b1]
        const v = rateAtBeatOfValues(v0, v1, c0, c1, d0, b1 - b0, b1 - b0);

        // A hold event freezes the running rate as a step event at b1
        const curve = c1 === CURVES.hold ? CURVES.step : c1;
        const value = c1 === CURVES.hold ? v : event[3];

        // Overwrite initial/previous event if at the same beat (unless starting a target curve)
        if (b1 === b0 && curve !== CURVES.target) {
            rates[rates.length - 3] = curve;
            rates[rates.length - 2] = value;
            rates[rates.length - 1] = d1;
        }
        else {
            // If transitioning directly from one target curve to another,
            // insert the arrival rate as a step so the next target has its
            // starting rate in rates
            if (c0 === CURVES.target && curve === CURVES.target) {
                rates.push(b1, CURVES.step, v, 0);
            }
            rates.push(b1, curve, value, d1);
        }

        b0 = b1;
        c0 = curve;
        v0 = curve === CURVES.target ? v : value;
        d0 = d1;
    }

    return rates;
}
