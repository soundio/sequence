
import { CURVENAMES, toCurveName, toCurveNumber } from './curves.js';
import { packAddress, unpackParam, unpackCurve } from './address.js';
import { PARAMNAMES, PARAMS, toParamName, toParamNumber } from './params.js';
import Event, { stringify } from './event.js';

export { PARAMNAMES, PARAMS, toParamName, toParamNumber };


const assign = Object.assign;
const define = Object.defineProperties;
const { fround } = Math;


export default class ControlEvent extends Event {
    static of(beat, address, value = 0, duration = 0) {
        // TODO: This logic is bollocks
        if (arguments.length === 5) {
            const name = address;
            const curve = value;
            value = duration;
            duration = arguments[4] || 0;
            address = packAddress(toParamNumber(name), toCurveNumber(curve));
        }
        else if (arguments.length === 3 && (typeof value === 'string' || (typeof address === 'number' && (value === Event.CURVES.hold || value === Event.CURVES.cancel)))) {
            address = packAddress(toParamNumber(address), toCurveNumber(value));
            value = 0;
            duration = 0;
        }
        else if (typeof value === 'string') {
            const curve = value;
            value = typeof duration === 'number' ? duration : 0;
            duration = arguments[4] || 0;
            address = address + '.' + curve;
        }
        return new ControlEvent({ beat, address, value, duration });
    }

    [1] = Event.TYPES.control;

    get address()     {
        return `${ this.name }.${ this.curve }`;
    }

    set address(addr) {
        if (typeof addr === 'string') {
            const parts = addr.split('.');
            this[2] = packAddress(
                toParamNumber(parts[0]),
                parts[1] ? toCurveNumber(parts[1]) : 0
            );
        }
        else {
            this[2] = parseInt(addr, 10);
        }
    }

    get name()        { return toParamName(unpackParam(this[2])); }
    set name(name)    { this[2] = packAddress(toParamNumber(name), unpackCurve(this[2])); }

    get curve()       { return toCurveName(unpackCurve(this[2])); }
    set curve(name)   { this[2] = packAddress(unpackParam(this[2]), toCurveNumber(name)); }

    get value()       { return this[3]; }
    set value(number) { this[3] = fround(number); }

    get duration() {
        const curve = unpackCurve(this[2]);
        return curve === Event.CURVES.target || curve === Event.CURVES.curve ?
            this[4] :
            0 ;
    }

    set duration(number) {
        this[4] = parseFloat(number);
    }

    toString() {
        const curve = this.curve;
        return curve === 'cancel' || curve === 'hold' ? `${ super.toString() } control ${ this.address }` :
            curve === 'set' ?    `${ super.toString() } control ${ this.name } ${ stringify(this.value) }` :
            curve === 'target' ? `${ super.toString() } control ${ this.address } ${ stringify(this.value) } ${ stringify(this.duration) }` :
                                 `${ super.toString() } control ${ this.address } ${ stringify(this.value) }` ;
    }
}

define(ControlEvent.prototype, {
    type: { value: 'control' }
});
