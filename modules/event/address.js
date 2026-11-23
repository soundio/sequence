
import { CURVENAMES } from './curves.js';

export const PARAMBITS    = 12;
export const CURVEBITS    = 4;
export const PARAMMASK    = (1 << PARAMBITS) - 1;
export const CURVEMASK    = (1 << CURVEBITS) - 1;

// 16-bit address space:
//   0x0000..0x000F  event type (0..15)
//   0x0010..0xFEFF  control param.curve (param 1..4079, curve 0..6)
//   0xFF00..0xFFFF  addressable note-id (255, 0..255)
export const PARAM_MIN    = 1;
export const PARAM_MAX    = 4079;
export const NOTE_ADDRESS = 0xFF00;

/**
packAddress(param, curve = 0)
Packs param (`1..4079`) and curve (`0..6`) into a 16-bit control address
(`0x0010..0xFEFF`).
**/
export function packAddress(param, curve = 0) {
    if (param < PARAM_MIN || param > PARAM_MAX) {
        throw new RangeError('Address param ' + param + ' out of range (' + PARAM_MIN + '..' + PARAM_MAX + ')');
    }

    if (!(curve in CURVENAMES)) {
        throw new RangeError('Address curve ' + curve + ' out of range (0..6)');
    }

    return (param << CURVEBITS) | curve;
}

/**
unpackAddress(address)
Unpacks a 16-bit address (`0x0000..0xFFFF`) into:
- `{ type }` for `0x0000..0x000F`
- `{ param, curve }` for `0x0010..0xFEFF`
- `{ note }` for `0xFF00..0xFFFF`
**/
export function unpackAddress(address) {
    // Uh huh, TBD
    if (address < 16) return { type: address };
    // Ok, TBD
    if (address >= NOTE_ADDRESS) return { note: address & 0xFF };
    //
    return {
        param: (address >> CURVEBITS) & PARAMMASK,
        curve: address & CURVEMASK
    };
}

/**
unpackParam(address)
Extracts the 12-bit param number from a packed control address.
**/
export function unpackParam(address) {
    return (address >> CURVEBITS) & PARAMMASK;
}

/**
unpackCurve(address)
Extracts the 4-bit curve number from a packed control address.
**/
export function unpackCurve(address) {
    return address & CURVEMASK;
}
