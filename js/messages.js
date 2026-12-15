import { isFormField } from "./form-fields.js";
const VALIDITY_FLAGS = [
    "valueMissing",
    "typeMismatch",
    "patternMismatch",
    "tooShort",
    "tooLong",
    "rangeUnderflow",
    "rangeOverflow",
    "stepMismatch",
    "badInput",
];
export function getNativeMessage(field) {
    const failed = VALIDITY_FLAGS.find((flag) => field.validity[flag]);
    return failed === undefined ? "" : messageFor(failed, field);
}
function messageFor(flag, field) {
    switch (flag) {
        case "valueMissing":
            return missingMessage(field);
        case "typeMismatch":
            return field.type === "email"
                ? "Введіть адресу у форматі name@example.com"
                : "Введіть значення у правильному форматі";
        case "patternMismatch":
            return field.dataset.patternMessage
                || "Введіть значення у правильному форматі";
        case "tooShort":
            return `Введіть щонайменше ${minLengthOf(field)} символів`;
        case "tooLong":
            return `Введіть не більше ${maxLengthOf(field)} символів`;
        case "rangeUnderflow":
            return rangeMessage(field, "min");
        case "rangeOverflow":
            return rangeMessage(field, "max");
        case "stepMismatch":
            return `Вкажіть значення з кроком ${stepOf(field)}`;
        case "badInput":
            return "Введіть число";
        default: {
            const unreachable = flag;
            return String(unreachable);
        }
    }
}
function missingMessage(field) {
    if (field.dataset.valueMissing) {
        return field.dataset.valueMissing;
    }
    if (field.type === "radio" && field.form !== null) {
        const group = field.form.elements.namedItem(field.name);
        if (group instanceof RadioNodeList) {
            for (const radio of group) {
                if (radio instanceof HTMLInputElement && radio.dataset.valueMissing) {
                    return radio.dataset.valueMissing;
                }
            }
        }
    }
    return "Заповніть це поле";
}
function rangeMessage(field, edge) {
    if (!(field instanceof HTMLInputElement)) {
        return edge === "min"
            ? "Значення має бути не менше допустимого"
            : "Значення має бути не більше допустимого";
    }
    if (field.name === "price") {
        return `Вкажіть ціну від ${field.min} до ${field.max} грн`;
    }
    if (field.type === "date") {
        return edge === "min"
            ? `Дата має бути не раніше ${field.min}`
            : `Дата має бути не пізніше ${field.max}`;
    }
    return edge === "min"
        ? `Значення має бути не менше ${field.min}`
        : `Значення має бути не більше ${field.max}`;
}
function minLengthOf(field) {
    return field instanceof HTMLSelectElement ? 0 : field.minLength;
}
function maxLengthOf(field) {
    return field instanceof HTMLSelectElement ? 0 : field.maxLength;
}
function stepOf(field) {
    return field instanceof HTMLInputElement ? field.step : "";
}
//# sourceMappingURL=messages.js.map