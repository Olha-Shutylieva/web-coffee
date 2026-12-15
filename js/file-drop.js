"use strict";
const zones = document.querySelectorAll(".dropzone");
zones.forEach((zone) => {
    const input = zone.querySelector("input[type='file']");
    const status = zone.querySelector(".dropzone__file");
    if (!(zone instanceof HTMLElement)
        || !(input instanceof HTMLInputElement)
        || !(status instanceof HTMLElement)
        || input.form === null) {
        return;
    }
    const emptyText = status.textContent ?? "";
    const form = input.form;
    const showFile = () => {
        const file = input.files?.[0];
        zone.classList.remove("dropzone--error");
        zone.classList.toggle("dropzone--filled", file !== undefined);
        status.textContent = file !== undefined ? file.name : emptyText;
    };
    const accepts = (file) => {
        const rules = input.accept.split(",")
            .map((rule) => rule.trim().toLowerCase())
            .filter((rule) => rule !== "");
        if (rules.length === 0) {
            return true;
        }
        const name = file.name.toLowerCase();
        const type = file.type.toLowerCase();
        return rules.some((rule) => {
            if (rule.startsWith(".")) {
                return name.endsWith(rule);
            }
            if (rule.endsWith("/*")) {
                return type.startsWith(rule.slice(0, -1));
            }
            return type === rule;
        });
    };
    const takeFile = (file) => {
        if (file === undefined || !accepts(file)) {
            input.value = "";
            zone.classList.remove("dropzone--filled");
            zone.classList.add("dropzone--error");
            status.textContent = "Підходить лише SVG, WebP або PNG";
            return;
        }
        const transfer = new DataTransfer();
        transfer.items.add(file);
        input.files = transfer.files;
        showFile();
    };
    input.addEventListener("change", showFile);
    showFile();
    zone.addEventListener("dragenter", (event) => {
        event.preventDefault();
        zone.classList.add("dropzone--over");
    });
    zone.addEventListener("dragover", (event) => {
        event.preventDefault();
        if (event.dataTransfer !== null) {
            event.dataTransfer.dropEffect = "copy";
        }
        zone.classList.add("dropzone--over");
    });
    zone.addEventListener("dragleave", (event) => {
        if (event.relatedTarget instanceof Node && zone.contains(event.relatedTarget)) {
            return;
        }
        zone.classList.remove("dropzone--over");
    });
    zone.addEventListener("drop", (event) => {
        event.preventDefault();
        zone.classList.remove("dropzone--over");
        takeFile(event.dataTransfer?.files[0]);
    });
    form.addEventListener("reset", () => {
        window.setTimeout(showFile, 0);
    });
});
//# sourceMappingURL=file-drop.js.map