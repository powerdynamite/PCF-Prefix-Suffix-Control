# Prefix / Suffix Number

> **Credits:** This control is a revamp of the [Prefix Suffix Control](https://github.com/DynamicsNinja/PCF-Prefix-Suffix-Control) by **[Ivan Ficko](https://github.com/DynamicsNinja)**. The original idea and first version are Ivan's. This version rebuilds it on Fluent UI v9 and adds the features below. See [ORIGIN.md](ORIGIN.md).

Shows text such as a currency symbol or a unit before or after a number field, for example **$ 1,250.00 USD**, **72.5 kg** or **15 %**. The prefix and suffix are only displayed; they are never saved in the field.

![Preview](docs/preview.png)

## Works with
- [x] Model-driven apps
- [x] Canvas apps
- [ ] Power Pages (not tested)

## What's new compared with the original

| | Original (v1.1.5) | Revamp (v2.0.0) |
|---|---|---|
| Look | Custom CSS that copies the classic form style | Fluent UI v9, the same components as modern Power Apps |
| Theme | Fixed black and white | Follows the app's modern theme |
| Prefix | Not available ("coming soon") | ✅ |
| Suffix | Required | Optional |
| Thousands separator and decimals | No | ✅ Uses the user's own number format (1,234.5 / 1.234,5 / 1 234,5) |
| Validation | None (browser number box) | Clear error message; respects the column's min and max |
| Currency columns | No | ✅ |
| Field security | Not handled | Masked (****) or read-only when the user lacks access |
| Size | Plain DOM and CSS | 18 KB; React and Fluent come from the platform |

## Install
1. Download `PrefixSuffix_managed.zip` from the latest release.
2. In [make.powerapps.com](https://make.powerapps.com): **Solutions → Import solution**, then pick the zip.

To build it yourself, see [Build](#build).

## Set up

### Model-driven app
1. Open the form in the form designer and select a **whole number, decimal, float or currency** field.
2. **Components → + Component → Prefix / Suffix Number**.
3. Fill in **Prefix** and/or **Suffix**. Everything else is optional.
4. Save and publish.

### Canvas app
1. **Insert → Get more components → Code → Prefix / Suffix Number** (code components must be allowed in the environment).
2. Set **Number field** and the other properties in the right-hand pane.
3. Read the value back with `PrefixSuffix1.valueField`.

## Properties

| Property | Type | Required | Default | Description |
|---|---|---|---|---|
| Number field | Whole number, Decimal, Float, Currency | Yes | | The field to show and edit |
| Prefix | Text | No | (none) | Shown before the number, e.g. `$`, `€`, `≈` |
| Suffix | Text | No | (none) | Shown after the number, e.g. `kg`, `%`, `m²`, `days` |
| Decimal places | Whole number (0-10) | No | The field's precision | Decimal places to show and save. Whole number fields always use 0 |
| Thousands separator | Yes / No | No | Yes | Group digits with the user's separator |
| Appearance | Filled darker / Outline / Underline / Filled lighter | No | Filled darker | Input style. *Filled darker* matches modern model-driven forms; *Outline* suits canvas apps |

### How editing works
- While you type, the number is shown without separators so it's easy to edit. When you leave the field or press **Enter**, it's rounded to the decimal places and formatted.
- **Esc** undoes your typing.
- Text that isn't a number, or is outside the column's minimum and maximum, shows an error and isn't saved.
- Clearing the box clears the field.

## Upgrading from the original
This is a **separate control** (namespace `PcfRevamp`), so it can be installed next to the original. To switch a field over:
1. Import this solution.
2. On each form, open the field's **Components**, add **Prefix / Suffix Number** and copy the suffix across.
3. Remove the old control from the field, save and publish.
4. When no form uses the old control, you can delete the original solution.

## Build

Needs Node.js 18 or later. To package a solution you also need the [Power Platform CLI](https://learn.microsoft.com/power-platform/developer/cli/introduction).

```bash
npm install
npm run build      # build the control
npm start          # open the test harness at http://localhost:8181
npm test           # unit tests for number parsing and formatting
```

Package a solution:
```bash
pac solution init --publisher-name PcfRevamp --publisher-prefix pcfr --outputDirectory solution
cd solution
pac solution add-reference --path ..
dotnet build -c Release   # bin/Release/solution.zip (managed: set SolutionPackageType to Managed in the .cdsproj)
```

## Changelog
- **2.0.0**: Fluent UI v9 revamp: prefix, number formatting, validation, currency support, theming, field security.
- 1.1.5 and earlier: original control by Ivan Ficko.

## License
MIT. Original © 2019 Ivan Ficko. Revamp © 2026 PCF Revamp contributors. See [LICENSE](LICENSE).
