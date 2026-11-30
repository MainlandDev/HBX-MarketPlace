// Lives outside src/templates: the HBX plugin builds every export of a file under there as a template of its own.
// Utility-styled form controls and buttons. Generated bundles: every base utility is written as `[:where(&)]:...` (zero specificity) so any
// utility on the element or an ancestor beats it, exactly as the old non-important compat CSS lost to important utilities. States use
// natural specificity. Class names (`button`, `form-input` ...) stay on the elements as hooks: JS and the live store's injected CSS select them.
import type {ReactNode} from "react";

type Attrs = Record<string, unknown>;
// className: strings, or HBX pointers such as $pointer("class") (joined into the attribute like a template literal would)
type Props = Attrs & {className?: unknown; children?: unknown};

// Static class strings only: `.join()` would stringify an HBX element, which throws.
const cx = (...parts: Array<string | false>) => parts.filter(Boolean).join(" ");
// The caller's className may be an HBX element such as $pointer("class"): only a template literal (which HBX understands) may join it.
const withClass = (base: string, extra: unknown) => (extra ? `${base} ${extra}` : base);

const BUTTON_BASE = "[:where(&)]:appearance-none [:where(&)]:[border-style:var(--sass-button-border-style)] [:where(&)]:[border-width:var(--sass-button-border-width)] [:where(&)]:cursor-pointer [:where(&)]:font-(family-name:--sass-button-font-family) [:where(&)]:font-(weight:--sass-button-font-weight) [:where(&)]:[line-height:16px] [:where(&)]:mb-(--sass-button-margin-bottom) [:where(&)]:relative [:where(&)]:[text-align:var(--sass-button-font-align)] [:where(&)]:no-underline [:where(&)]:[vertical-align:var(--sass-button-vAlign)] [:where(&)]:[transition:all_0.15s_ease] [:where(&:not([style*=none]))]:[display:var(--sass-button-display)] medium:[:where(.button+&)]:ml-(--sass-spacing-half)";
const BUTTON_COLORS = {default: "[:where(&)]:bg-(--sass-buttonStyle-default-backgroundColor) [:where(&)]:border-(--config-buttonStyle-default-borderColor) [:where(&)]:text-(--config-buttonStyle-default-color) [:where(&:is(:hover,:focus,.is-active,.active):not([disabled]):not(:active))]:bg-(--sass-buttonStyle-default-backgroundColorHover) [:where(&:is(:hover,:focus,.is-active,.active):not([disabled]):not(:active))]:border-(--config-buttonStyle-default-borderColorHover) [:where(&:is(:hover,:focus,.is-active,.active):not([disabled]):not(:active))]:text-(--config-buttonStyle-default-colorHover) [:where(&:active:not([disabled]))]:bg-(--sass-buttonStyle-default-backgroundColorActive) [:where(&:active:not([disabled]))]:border-(--config-buttonStyle-default-borderColorActive) [:where(&:active:not([disabled]))]:text-(--config-buttonStyle-default-colorActive) [:where(&[disabled])]:bg-(--config-buttonStyle-disabled-backgroundColor) [:where(&[disabled])]:border-(--config-buttonStyle-disabled-borderColor) [:where(&[disabled])]:text-(--config-buttonStyle-disabled-color) [:where(&[disabled])]:cursor-not-allowed", primary: "[:where(&)]:bg-(--config-buttonStyle-primary-backgroundColor) [:where(&)]:border-(--config-buttonStyle-primary-borderColor) [:where(&)]:text-(--config-buttonStyle-primary-color) [:where(&:is(:hover,:focus,.is-active,.active):not([disabled]):not(:active))]:bg-(--config-buttonStyle-primary-backgroundColorHover) [:where(&:is(:hover,:focus,.is-active,.active):not([disabled]):not(:active))]:border-(--config-buttonStyle-primary-borderColorHover) [:where(&:is(:hover,:focus,.is-active,.active):not([disabled]):not(:active))]:text-(--config-buttonStyle-primary-colorHover) [:where(&:active:not([disabled]))]:bg-(--config-buttonStyle-primary-backgroundColorActive) [:where(&:active:not([disabled]))]:border-(--config-buttonStyle-primary-borderColorActive) [:where(&:active:not([disabled]))]:text-(--config-buttonStyle-primary-colorActive) [:where(&[disabled])]:bg-(--config-buttonStyle-disabled-backgroundColor) [:where(&[disabled])]:border-(--config-buttonStyle-disabled-borderColor) [:where(&[disabled])]:text-(--config-buttonStyle-disabled-color) [:where(&[disabled])]:cursor-not-allowed"};
const BUTTON_SIZE = {
    default: "[:where(&)]:text-(length:--sass-buttonSize-default-fontSize) [:where(&)]:px-(--sass-buttonSize-default-horizontalPadding) [:where(&)]:py-(--sass-buttonSize-default-verticalPadding)",
    large: "[:where(&)]:text-(length:--sass-buttonSize-large-fontSize) [:where(&)]:px-(--sass-buttonSize-default-horizontalPadding) [:where(&)]:py-(--sass-buttonSize-default-verticalPadding)",
    small: "[:where(&)]:text-(length:--sass-buttonSize-small-fontSize) [:where(&)]:px-(--sass-buttonSize-small-horizontalPadding) [:where(&)]:py-(--sass-buttonSize-small-verticalPadding)",
    icon: "[:where(&)]:text-(length:--sass-buttonSize-square-fontSize) [:where(&)]:px-(--sass-buttonSize-square-horizontalPadding) [:where(&)]:py-(--sass-buttonSize-square-verticalPadding) [:is(&)_svg]:fill-(--config-setting-button--icon-svg-color)",
};

/** `button`, `button--primary`, `button--small|large|icon`. `tag` is the element: `button`, `a`, `input` or `label`. */
export const Button = ({tag = "button", variant = "default", size = "default", className, children, ...rest}: Props & {tag?: "a" | "button" | "input" | "label"; variant?: "default" | "primary"; size?: "default" | "large" | "small" | "icon"}) => {
    const Tag = tag as "button";
    return (
        <Tag className={withClass(cx("button", variant === "primary" && "button--primary", size !== "default" && `button--${size}`, BUTTON_BASE, BUTTON_COLORS[variant], BUTTON_SIZE[size]), className)} {...rest}>
            {children as ReactNode}
        </Tag>
    );
};

const INPUT = "[:where(&)]:appearance-none [:where(&)]:bg-(--config-input-bg-color) [:where(&)]:border-(--config-input-border-color) [:where(&)]:[border-style:var(--sass-input-border-style)] [:where(&)]:[border-width:var(--sass-input-border-width)] [:where(&)]:text-(--config-input-font-color) [:where(&)]:font-(family-name:--sass-input-font-family) [:where(&)]:text-(length:--sass-input-font-size) [:where(&)]:antialiased [:where(&)]:h-(--sass-input-height) [:where(&)]:[margin:var(--sass-input-margin)] [:where(&)]:[padding:var(--sass-input-padding)] [:where(&)]:[transition:var(--sass-input-transition)] [:where(&)]:w-full [:where(&:not([style*=none]))]:[display:block] [:is(&:disabled)]:bg-(--config-input-disabled-bg) [:is(&:disabled)]:text-(--sass-input-disabled-color) [:is(&:disabled)]:[cursor:var(--sass-input-disabled-cursor)] [:is(&[readonly])]:bg-(--config-color-greyLightest) [:is(&[readonly])]:border-(--config-color-greyLight) [:is(&[readonly])]:text-(--config-color-greyMedium) [:is(&[readonly])]:cursor-text [:is(&:focus)]:border-(--config-input-focus-border-color) [:is(&[rows])]:h-auto [:is(&[type=search])]:box-border [:is(&)]:placeholder:text-(--sass-input-placeholder-color) [[class~=form-field--success][class~=form-field--success]_&]:border-(--config-color-success) [:where([class~=form-field--success]_&)]:float-left [[class~=form-field--error][class~=form-field--error]_&]:border-(--config-color-error) [[class~=form-field--success][class~=form-field--success]_&[type=text]]:pr-(--sass-form-success-input-paddingRight) [[class~=form-field--success][class~=form-field--success]_&[type=text]]:[background-image:var(--sass-form-success-icon)] [[class~=form-field--success][class~=form-field--success]_&[type=text]]:[background-position:right_var(--sass-form-success-icon-right)_center] [[class~=form-field--success][class~=form-field--success]_&[type=text]]:bg-no-repeat [[class~=form-field--success][class~=form-field--success]_&[type][name^=credit]]:[background-position:right_var(--sass-form-success-icon-check-right)_center] [[class~=form-field--success][class~=form-field--success]_&[type][name=cvv]]:[background-position:right_var(--sass-form-success-icon-check-right)_center]";

/** `form-input`. `tag`: `input` or `textarea`. The radius is a non-important rule in _tailwind.scss: the live store overrides it (non-important, unlayered) on some forms. */
export const FormInput = ({tag = "input", className, children, ...rest}: Props & {tag?: "input" | "textarea"}) => {
    const Tag = tag as "input";
    return (
        <Tag className={withClass(cx("form-input", INPUT), className)} {...rest}>
            {children as ReactNode}
        </Tag>
    );
};

const SELECT = "[:where(&)]:appearance-none [:where(&)]:bg-(--config-select-bg-color) [:where(&)]:[background-image:var(--sass-select-backgroundImage)] [:where(&)]:[background-position:var(--sass-select-backgroundPosition)] [:where(&)]:bg-no-repeat [:where(&)]:rounded-(--sass-select-borderRadius) [:where(&)]:[border-style:var(--sass-input-border-style)] [:where(&)]:[border-width:var(--sass-input-border-width)] [:where(&)]:border-(--config-input-border-color) [:where(&)]:text-(--config-input-font-color) [:where(&)]:font-(family-name:--sass-input-font-family) [:where(&)]:text-(length:--sass-input-font-size) [:where(&)]:[line-height:normal] [:where(&)]:cursor-pointer [:where(&)]:h-(--sass-select-height) [:where(&)]:[margin:var(--sass-select-margin)] [:where(&)]:[padding:var(--sass-select-padding)] [:where(&:not(:focus))]:[outline:var(--sass-select-outline)] [:is(&:focus)]:border-(--sass-select-focus-borderColor) [:is(&:disabled)]:bg-(--config-input-disabled-bg) [:is(&:disabled)]:[cursor:var(--sass-input-disabled-cursor)] [:is(&[multiple])]:h-auto [:is(&[multiple])_option]:p-[5px] [[class~=form-field--success][class~=form-field--success]_&]:border-(--config-color-success) [[class~=form-field--error][class~=form-field--error]_&]:border-(--config-color-error)";

export const FormSelect = ({className, children, ...rest}: Props) => (
    <select className={withClass(cx("form-select", SELECT), className)} {...rest}>
        {children as ReactNode}
    </select>
);

const LABEL_PLAIN = "[:where(&)]:text-(--config-form-label-font-color) [:where(&)]:[cursor:var(--sass-form-label-pointer)] [:where(&)]:text-(length:--sass-form-label-font-size) [:where(&)]:[line-height:var(--sass-form-label-line-height)] [:where(&)]:mb-(--sass-form-label-bottom-margin) [:where(&:not([style*=none]))]:[display:block] [:where(&_small)]:text-(--config-form-label-small-color) [:where(&_small)]:text-(length:--sass-form-label-small-fontSize) [:where(&_small)]:[text-transform:var(--sass-form-label-small-transform)] [:where(&_small)]:align-bottom";
const LABEL_CHECKBOX = "[:where(&)]:text-(--config-form-label-font-color) [:where(&)]:text-(length:--sass-checkRadio-label-fontSize) [:where(&)]:font-(weight:--sass-checkRadio-label-fontWeight) [:where(&)]:[line-height:var(--sass-form-label-line-height)] [:where(&)]:mb-(--sass-checkRadio-label-marginBottom) [:where(&)]:pl-(--sass-checkRadio-label-spacing) [:where(&)]:relative [:where(&)]:align-baseline [:where(&)]:w-full [:where(&:not([style*=none]))]:[display:inline-block] [:where(&_small)]:text-(--config-form-label-small-color) [:where(&_small)]:text-(length:--sass-form-label-small-fontSize) [:where(&_small)]:[text-transform:var(--sass-form-label-small-transform)] [:where(&_small)]:align-bottom [:where(&)]:before:content-[''] [:where(&)]:before:[display:block] [:where(&)]:before:absolute [:where(&)]:before:[transition:all_50ms_ease-out] [:where(&)]:before:bg-(--config-checkRadio-bg) [:where(&)]:before:border-(--config-checkRadio-borderColor) [:where(&)]:before:[border-style:var(--sass-checkRadio-borderStyle)] [:where(&)]:before:[border-width:var(--sass-checkRadio-borderWidth)] [:where(&)]:before:size-(--sass-checkRadio-outerSize) [:where(&)]:before:left-0 [:where(&)]:before:top-0 [:where(&)]:after:content-[''] [:where(&)]:after:[display:block] [:where(&)]:after:absolute [:where(&)]:after:[transition:all_50ms_ease-out] [:where(&)]:after:size-(--sass-checkRadio-pip-size) [:where(&)]:after:left-px [:where(&)]:after:top-px [:where(:not(:checked)+&)]:after:opacity-0 [:where(:not(:checked)+&)]:after:[transform:var(--sass-checkRadio-pip-zoomStart)] [:where(:checked+&)]:after:opacity-100 [:where(:checked+&)]:after:[transform:var(--sass-checkRadio-pip-zoomEnd)] [:where(:not([disabled])+&)]:cursor-pointer [:where([disabled]+&)]:cursor-default [:where([disabled]+&)]:before:bg-(--sass-checkRadio-disabled-bg) [[class~=form-field--success][class~=form-field--success]_&]:before:border-(--config-color-success) [[class~=form-field--error][class~=form-field--error]_&]:before:border-(--config-color-error) [:where(&)]:before:rounded-(--sass-input-border-radius) [:where(&)]:after:[background-image:var(--sass-derived-checkmark)] [:where(&)]:after:[background-position:50%] [:where(&)]:after:bg-no-repeat [:where(&)]:after:bg-[length:100%] [:where(&)]:after:text-(--sass-radio-pip-color) [:where(&)]:after:text-[1rem] [:where(&)]:after:leading-none [:where(&)]:after:text-center";
const LABEL_RADIO = "[:where(&)]:text-(--config-form-label-font-color) [:where(&)]:text-(length:--sass-checkRadio-label-fontSize) [:where(&)]:font-(weight:--sass-checkRadio-label-fontWeight) [:where(&)]:[line-height:var(--sass-form-label-line-height)] [:where(&)]:mb-(--sass-checkRadio-label-marginBottom) [:where(&)]:pl-(--sass-checkRadio-label-spacing) [:where(&)]:relative [:where(&)]:align-baseline [:where(&)]:w-full [:where(&:not([style*=none]))]:[display:inline-block] [:where(&_small)]:text-(--config-form-label-small-color) [:where(&_small)]:text-(length:--sass-form-label-small-fontSize) [:where(&_small)]:[text-transform:var(--sass-form-label-small-transform)] [:where(&_small)]:align-bottom [:where(&)]:before:content-[''] [:where(&)]:before:[display:block] [:where(&)]:before:absolute [:where(&)]:before:[transition:all_50ms_ease-out] [:where(&)]:before:bg-(--config-checkRadio-bg) [:where(&)]:before:border-(--config-checkRadio-borderColor) [:where(&)]:before:[border-style:var(--sass-checkRadio-borderStyle)] [:where(&)]:before:[border-width:var(--sass-checkRadio-borderWidth)] [:where(&)]:before:size-(--sass-checkRadio-outerSize) [:where(&)]:before:left-0 [:where(&)]:before:top-0 [:where(&)]:after:content-[''] [:where(&)]:after:[display:block] [:where(&)]:after:absolute [:where(&)]:after:[transition:all_50ms_ease-out] [:where(&)]:after:size-(--sass-checkRadio-pip-size) [:where(&)]:after:left-px [:where(&)]:after:top-px [:where(:not(:checked)+&)]:after:opacity-0 [:where(:not(:checked)+&)]:after:[transform:var(--sass-checkRadio-pip-zoomStart)] [:where(:checked+&)]:after:opacity-100 [:where(:checked+&)]:after:[transform:var(--sass-checkRadio-pip-zoomEnd)] [:where(:not([disabled])+&)]:cursor-pointer [:where([disabled]+&)]:cursor-default [:where([disabled]+&)]:before:bg-(--sass-checkRadio-disabled-bg) [[class~=form-field--success][class~=form-field--success]_&]:before:border-(--config-color-success) [[class~=form-field--error][class~=form-field--error]_&]:before:border-(--config-color-error) [:where(&)]:before:rounded-(--sass-radio-radius) [:where(&)]:after:bg-(--sass-radio-pip-color) [:where(&)]:after:[border:var(--sass-radio-pipInset)_solid_var(--sass-radio-pipInset-color)] [:where(&)]:after:rounded-[1rem]";

/** `form-label`. `check`: the label of a `form-checkbox` / `form-radio` input (draws the box and the mark in its pseudo-elements). */
export const FormLabel = ({tag = "label", check, className, children, ...rest}: Props & {tag?: "label" | "p" | "span" | "div"; check?: "checkbox" | "radio"}) => {
    const Tag = tag as "label";
    return (
        <Tag className={withClass(cx("form-label", check === "checkbox" ? LABEL_CHECKBOX : check === "radio" ? LABEL_RADIO : LABEL_PLAIN), className)} {...rest}>
            {children as ReactNode}
        </Tag>
    );
};

const CHECK_INPUT = "[:where(&)]:[border:0] [:where(&)]:[clip:rect(1px,1px,1px,1px)] [:where(&)]:h-px [:where(&)]:overflow-hidden [:where(&)]:p-0 [:where(&)]:absolute [:where(&)]:w-px";

/** The visually hidden `form-checkbox` / `form-radio` input; its `FormLabel check` sibling shows the control. */
export const FormCheck = ({kind, className, ...rest}: Props & {kind: "checkbox" | "radio"}) => (
    <input className={withClass(cx(`form-${kind}`, CHECK_INPUT), className)} {...rest} />
);

const FIELD = "[:where(&:not([style*=none]))]:[display:flow-root] [:where(&)]:[margin:var(--sass-formField-margin)] [:where(&)]:[max-width:var(--sass-formField-maxWidth)] [:is(&.form-field--success)_.form-inlineMessage]:text-(--config-color-success) [:is(&.form-field--error)_.form-inlineMessage]:text-(--config-color-error) [:is(&.form-field--error)_.form-inlineMessage]:before:[background-image:var(--sass-form-error-icon)] [:is(&.form-field--error)_.form-inlineMessage]:before:bg-no-repeat [:is(&.form-field--error)_.form-inlineMessage]:before:[background-size:var(--sass-form-inlineMessage-backgroundSize)] [:is(&.form-field--error)_.form-inlineMessage]:before:content-[''] [:is(&.form-field--error)_.form-inlineMessage]:before:[display:inline-block] [:is(&.form-field--error)_.form-inlineMessage]:before:h-(--sass-form-error-icon-height) [:is(&.form-field--error)_.form-inlineMessage]:before:left-(--sass-form-error-icon-left) [:is(&.form-field--error)_.form-inlineMessage]:before:mr-(--sass-form-error-icon-marginRight) [:is(&.form-field--error)_.form-inlineMessage]:before:relative [:is(&.form-field--error)_.form-inlineMessage]:before:top-(--sass-form-error-icon-top) [:is(&.form-field--error)_.form-inlineMessage]:before:w-(--sass-form-error-icon-width)";

export const FormField = ({className, children, ...rest}: Props) => (
    <div className={withClass(cx("form-field", FIELD), className)} {...rest}>
        {children as ReactNode}
    </div>
);

const ICON = "[:where(&)]:size-(--sass-icon-size) [:where(&)]:align-middle [:where(&)]:[transition:all_0.15s_ease] [:where(&:not([style*=none]))]:[display:inline-block] [:where(&_svg)]:[display:inline-block] [:where(&_svg)]:fill-(--config-icon-color) [:where(&_svg)]:size-full [:where(&_svg)]:align-top [:where(&_svg)]:[transition:all_0.15s_ease]";

export const Icon = ({tag = "i", className, children, ...rest}: Props & {tag?: "i" | "span" | "div" | "svg" | "a" | "button" | "icon"}) => {
    const Tag = tag as "i";
    return (
        <Tag className={withClass(cx("icon", ICON), className)} {...rest}>
            {children as ReactNode}
        </Tag>
    );
};
