
import mirror from '../object/mirror.js';

export const TYPES = {
    sequence: 1,
    note:     2,
    control:  3,
    rate:     4,
    key:      5,
    meter:    6,
    chord:    7,
    text:     8,
    start:    9,
    stop:     10
};

export const TYPENAMES = mirror(TYPES);

export const TYPEBYTES = {
    2:  16, // note    4 pitch     4 dynamic  8 duration
    5:  1,  // key     1 root
    6:  5,  // meter   4 rsid      1 divisor
    7:  17, // chord   1 root      8 hsid     8 duration
    9:  8,  // start   4 pitch     4 dynamic
    10: 8,  // stop    4 pitch     4 dynamic
    11: 1   // clef    1 clef
};

/**
toTypeName(value)
Converts a type name or number to a type name string.
**/
export function toTypeName(type) {
    if (typeof type === 'string' && type in TYPES) return type;
    if (type in TYPENAMES) return TYPENAMES[type];
}
