import * as React from "react";
import { webLightTheme } from "@fluentui/react-components";
import { IInputs, IOutputs } from "./generated/ManifestTypes";
import { Appearance, PrefixSuffix as PrefixSuffixView } from "./PrefixSuffix";
import { DEFAULT_FORMAT, NumberFormat } from "./number";

export class PrefixSuffix implements ComponentFramework.ReactControl<IInputs, IOutputs> {
    private notifyOutputChanged: () => void;
    private value: number | null = null;

    public init(context: ComponentFramework.Context<IInputs>, notifyOutputChanged: () => void): void {
        this.notifyOutputChanged = notifyOutputChanged;
    }

    public updateView(context: ComponentFramework.Context<IInputs>): React.ReactElement {
        const field = context.parameters.valueField;
        const p = context.parameters;
        this.value = field.raw ?? null;

        // Field metadata: precision, min and max set on the column in Dataverse (not always present in canvas apps).
        const attrs = (field.attributes ?? {}) as ComponentFramework.PropertyHelper.FieldPropertyMetadata.NumberMetadata &
            Partial<ComponentFramework.PropertyHelper.FieldPropertyMetadata.DecimalNumberMetadata>;
        const isWhole = field.type === "Whole.None";
        const fieldPrecision = isWhole ? 0 : attrs.Precision ?? 2;
        const decimals = isWhole ? 0 : clamp(p.decimalPlaces.raw ?? fieldPrecision, 0, 10);

        const nfi = context.userSettings?.numberFormattingInfo;
        const format: NumberFormat = nfi
            ? {
                  decimalSeparator: nfi.numberDecimalSeparator || ".",
                  groupSeparator: nfi.numberGroupSeparator ?? ",",
                  groupSizes: nfi.numberGroupSizes?.length ? nfi.numberGroupSizes : [3],
              }
            : DEFAULT_FORMAT;

        return React.createElement(PrefixSuffixView, {
            value: this.value,
            prefix: p.prefix.raw ?? "",
            suffix: p.suffix.raw ?? "",
            decimals,
            grouping: p.thousandsSeparator.raw !== "0",
            appearance: (p.appearance.raw as Appearance) || "filled-darker",
            disabled: context.mode.isControlDisabled || field.security?.editable === false,
            masked: field.security?.readable === false,
            min: typeof attrs.MinValue === "number" ? attrs.MinValue : undefined,
            max: typeof attrs.MaxValue === "number" ? attrs.MaxValue : undefined,
            format,
            theme: context.fluentDesignLanguage?.tokenTheme ?? webLightTheme,
            getString: (key: string) => context.resources.getString(key),
            onChange: (v: number | null) => {
                this.value = v;
                this.notifyOutputChanged();
            },
        });
    }

    public getOutputs(): IOutputs {
        // null clears the field; the generated type only says number | undefined.
        return { valueField: this.value as number };
    }

    public destroy(): void {
        // Nothing to clean up: the platform unmounts the React tree.
    }
}

function clamp(n: number, min: number, max: number): number {
    return Math.min(max, Math.max(min, n));
}
