
import {
    assert,
    assertEquals as equals,
    assertStrictEquals as is,
    assertAlmostEquals as almost,
    assertObjectMatch as matches
} from 'jsr:@std/assert@1';

import { qsin, quantiseReversedSin as quantise } from '../modules/transform/quantise-sin.js';
import * as swing from '../modules/transform/swing.js';

Deno.test('qsin()', () => {
    equals(qsin(1, -0.5 * Math.PI), -0.5 * Math.PI);
    equals(qsin(1, 0    * Math.PI),    0 * Math.PI);
    equals(qsin(1, 0.5  * Math.PI),  0.5 * Math.PI);
    equals(qsin(1, 1    * Math.PI),    1 * Math.PI);
    equals(qsin(1, 1.5  * Math.PI),  1.5 * Math.PI);
    equals(qsin(1, 2    * Math.PI),    2 * Math.PI);
    equals(qsin(1, 2.5  * Math.PI),  2.5 * Math.PI);
    equals(qsin(1, 3    * Math.PI),    3 * Math.PI);

    equals(qsin(0, 0    * Math.PI), 0 * Math.PI);
    equals(qsin(0, 0.25 * Math.PI), 0 * Math.PI);
    equals(qsin(0, 0.5  * Math.PI), 1 * Math.PI);
    equals(qsin(0, 0.75 * Math.PI), 1 * Math.PI);
    equals(qsin(0, 1    * Math.PI), 1 * Math.PI);
    equals(qsin(0, 1.25 * Math.PI), 1 * Math.PI);
    equals(qsin(0, 1.5  * Math.PI), 2 * Math.PI);
    equals(qsin(0, 1.75 * Math.PI), 2 * Math.PI);
    equals(qsin(0, 2    * Math.PI), 2 * Math.PI);
    equals(qsin(0, 2.25 * Math.PI), 2 * Math.PI);
    equals(qsin(0, 2.5  * Math.PI), 3 * Math.PI);
    equals(qsin(0, 3    * Math.PI), 3 * Math.PI);
});

Deno.test('quantise()', () => {
    // Strength 0 should always return input beat unaltered
    equals(quantise(0.5, 0, 0),    0);
    almost(quantise(0.5, 0, 0.24), 0.24);
    almost(quantise(0.5, 0, 0.33), 0.33);
    equals(quantise(0.5, 0, 0.5),  0.5);
    equals(quantise(0.5, 0, 0.7),  0.7);
    equals(quantise(0.5, 0, 0.95), 0.95);
    // Swing 50% strength 1 should quantise strictly
    equals(quantise(0.5, 1, 0),    0);
    equals(quantise(0.5, 1, 0.24), 0);
    equals(quantise(0.5, 1, 0.33), 0.5);
    equals(quantise(0.5, 1, 0.5),  0.5);
    equals(quantise(0.5, 1, 0.7),  0.5);
    equals(quantise(0.5, 1, 0.95), 1);
    // Swing 60% should quantise to 60%
    equals(quantise(0.6, 1, 0),    0);
    equals(quantise(0.6, 1, 0.24), 0);
    equals(quantise(0.6, 1, 0.33), 0.6);
    equals(quantise(0.6, 1, 0.5),  0.6);
    equals(quantise(0.6, 1, 0.7),  0.6);
    equals(quantise(0.6, 1, 0.95), 1);
    // Swing 66.6666% should quantise to 66.6666%
    equals(quantise(0.666667, 1, 0),    0);
    equals(quantise(0.666667, 1, 0.24), 0);
    equals(quantise(0.666667, 1, 0.33), 0);
    equals(quantise(0.666667, 1, 0.5),  0.666667);
    equals(quantise(0.666667, 1, 0.7),  0.666667);
    equals(quantise(0.666667, 1, 0.95), 1);
    // Swing 75% should quantise to 75%
    equals(quantise(0.75, 1, 0),    0);
    equals(quantise(0.75, 1, 0.24), 0);
    equals(quantise(0.75, 1, 0.33), 0);
    equals(quantise(0.75, 1, 0.5),  0.75);
    equals(quantise(0.75, 1, 0.7),  0.75);
    equals(quantise(0.75, 1, 0.95), 1);
    // Works same way after beat 1
    equals(quantise(0.75, 1, 1),    1);
    equals(quantise(0.75, 1, 1.24), 1);
    equals(quantise(0.75, 1, 1.33), 1);
    equals(quantise(0.75, 1, 1.5),  1.75);
    equals(quantise(0.75, 1, 1.7),  1.75);
    equals(quantise(0.75, 1, 1.95), 2);
});

Deno.test('swing.apply() and swing.unapply() round-trip and stay monotonic', () => {
    // Round-trip apply -> unapply across swing ratios, strengths, and positive/negative beats
    for (const sw of [0.33, 0.5, 0.6, 0.666667, 0.75]) {
        for (const st of [0, 0.25, 0.5, 0.75]) {
            for (const b of [-1.25, -0.5, 0, 0.125, 0.25, 0.5, 0.75, 1.33, 2.6]) {
                const ev = [b];
                swing.apply(ev, sw, st);
                swing.unapply(ev, sw, st);
                almost(ev[0], b, 1e-6);
            }
        }
    }

    // Arbitrary frame cuts (including contraction gaps and full strength = 1) never return NaN or go backwards
    for (const sw of [0.5, 0.6, 0.75]) {
        for (const st of [0.25, 0.5, 1]) {
            let prev = -Infinity;
            for (let b = -1; b <= 2.001; b += 0.05) {
                const ev = [b];
                swing.unapply(ev, sw, st);
                assert(Number.isFinite(ev[0]), `non-finite unapply(${ sw }, ${ st }, ${ b })`);
                assert(ev[0] >= prev - 1e-12, `non-monotonic unapply(${ sw }, ${ st }, ${ b })`);
                prev = ev[0];
            }
        }
    }
});
/**/
