"use server";
import type {PartialProps} from "@mainlanddev/hbx-bigcommerce";
import {$Lang, $lang, $pointer, $string} from "@mainlanddev/hbx-bigcommerce";

export default (_props: PartialProps) => (
    <button
        className="modal-close absolute [:where(&)]:top-(--sass-reveal-close-top) [:where(&)]:right-(--sass-reveal-close-side) [:where(&)]:cursor-pointer [:where(&)]:font-(weight:--sass-reveal-close-weight) z-(--sass-zIndex-high) size-[32px] p-0 text-center text-[26px] leading-[32px] text-(--config-setting-icon-color) no-underline hover:text-(--config-setting-icon-color-hover) medium:text-[32px] before:absolute before:top-1/2 before:right-1/2 before:content-['_'] before:[border-style:solid] before:[border-width:10px] before:[border-color:transparent_transparent_var(--config-focusTooltip-backgroundColor)] before:[transform:translateX(50%)] after:absolute after:top-full after:right-1/2 after:content-[attr(title)] after:cursor-default after:whitespace-nowrap after:rounded-[8px] after:bg-(--config-focusTooltip-backgroundColor) after:px-[6px] after:py-[4px] after:text-[1rem] after:text-(--config-focusTooltip-textColor) after:[transform:translateX(10px)] [&:focus]:before:[display:block] [&:focus]:after:[display:block] before:[display:none] after:[display:none]"
        type="button"
        title={$lang($string("common.close"))}
        dangerouslyInlineAttributes={{attributes: `${$pointer("additional_attr")}`}}
    >
        <span className="aria-description--hidden absolute top-0 left-0 -ml-[10000px] size-px overflow-hidden">
            <$Lang keyName={$string("common.close")} />
        </span>
        <span aria-hidden="true" dangerouslySetInnerHTML={{__html: "&#215;"}} />
    </button>
);
