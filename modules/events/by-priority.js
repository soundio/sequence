/**
byPriority(eventA, eventB)
Returns a sorting order for events.
**/


const priorities = {
    // The higher the priority, the earlier an event is ordered
    key:      10,
    meter:    9,
    sequence: 8,
//    rate:     7,
    stop:     6,
    start:    5,
//    note:     4,
//    chord:    3,
//    control:  2,
//    text:     1,
    default:  0
};

function priority(event) {
    return priorities[event.type] || priorities.default;
}

export default function byPriority(b, a) {
        // a is before b
    return a[0] < b[0] ? 1 :
        // a is after b
        a[0] > b[0] ? -1 :
        // a and b are at the same time, prioritise by event type
        priority(a) - priority(b) ;
}
