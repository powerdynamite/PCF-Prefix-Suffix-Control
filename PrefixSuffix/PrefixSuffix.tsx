import * as React from "react";
import { Field, FluentProvider, Input, InputProps, makeStyles, Theme, tokens } from "@fluentui/react-components";
import { formatNumber, NumberFormat, parseNumber, roundTo } from "./number";

export type Appearance = NonNullable<InputProps["appearance"]>;

export interface PrefixSuffixProps {
    value: number | null;
    prefix: string;
    suffix: string;
    decimals: number;
    grouping: boolean;
    appearance: Appearance;
    disabled: boolean;
    masked: boolean;
    min?: number;
    max?: number;
    format: NumberFormat;
    theme: Theme;
    getString: (key: string) => string;
    onChange: (value: number | null) => void;
}

const useStyles = makeStyles({
    root: { width: "100%", backgroundColor: "transparent" },
    input: { width: "100%" },
    affix: { color: tokens.colorNeutralForeground3, whiteSpace: "nowrap" },
});

export const PrefixSuffix: React.FC<PrefixSuffixProps> = (p) => {
    const styles = useStyles();
    const [editing, setEditing] = React.useState(false);
    const [text, setText] = React.useState("");
    const [error, setError] = React.useState<string | undefined>();

    const display = (v: number | null, grouping: boolean) =>
        v === null ? "" : formatNumber(v, p.decimals, p.format, grouping);

    // Returns an error message, or undefined when the text is valid.
    const validate = (t: string): string | undefined => {
        const r = parseNumber(t, p.format);
        if (!r.ok) return p.getString("Error_NotNumber");
        if (r.value === null) return undefined;
        if (p.min !== undefined && r.value < p.min)
            return p.getString("Error_Min").replace("{0}", display(p.min, p.grouping));
        if (p.max !== undefined && r.value > p.max)
            return p.getString("Error_Max").replace("{0}", display(p.max, p.grouping));
        return undefined;
    };

    const commit = () => {
        const err = validate(text);
        setError(err);
        if (err) return; // keep the text so the user can fix it
        const r = parseNumber(text, p.format);
        const next = r.ok && r.value !== null ? roundTo(r.value, p.decimals) : null;
        setEditing(false);
        if (next !== p.value) p.onChange(next);
    };

    const value = p.masked ? "****" : editing ? text : display(p.value, p.grouping);
    const empty = p.value === null && !editing;
    const showAffixes = !p.masked && !empty;

    return (
        <FluentProvider theme={p.theme} className={styles.root}>
            <Field validationState={error ? "error" : "none"} validationMessage={error}>
                <Input
                    className={styles.input}
                    appearance={p.appearance}
                    value={value}
                    placeholder="---"
                    inputMode={p.decimals > 0 ? "decimal" : "numeric"}
                    disabled={p.disabled || p.masked}
                    contentBefore={showAffixes && p.prefix ? <span className={styles.affix}>{p.prefix}</span> : undefined}
                    contentAfter={showAffixes && p.suffix ? <span className={styles.affix}>{p.suffix}</span> : undefined}
                    aria-invalid={!!error}
                    onFocus={() => {
                        if (editing) return;
                        setText(display(p.value, false));
                        setEditing(true);
                    }}
                    onChange={(_, d) => {
                        setText(d.value);
                        setEditing(true); // still focused after Enter
                        if (error) setError(validate(d.value)); // clear the error as soon as it's fixed
                    }}
                    onBlur={commit}
                    onKeyDown={(e) => {
                        if (e.key === "Enter") commit();
                        if (e.key === "Escape") {
                            // Undo the typing and go back to the saved value
                            setText(display(p.value, false));
                            setError(undefined);
                        }
                    }}
                />
            </Field>
        </FluentProvider>
    );
};
