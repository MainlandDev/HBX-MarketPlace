"use server";
import type {PartialProps} from "@mainlanddev/hbx-bigcommerce";
import {$Each, $If, $Lang, $lang, $number, $pointer, $raw, $string, $unescaped} from "@mainlanddev/hbx-bigcommerce";
import {Icon} from "../../../../server/formParts.tsx";

interface Currency {
    code: string;
    name: string;
    is_active: boolean;
    switch_url: string;
    cart_currency_switch_url: string;
}

export default (_props: PartialProps) => (
    <$If
        test={$pointer("currency_selector.currencies.length")}
        operator={$string(">")}
        rvalue={$number(1)}
        $then={() => (
            <ul className="navUser-section float-left flow-root [.navUser-section+&]:ml-[1.5rem] medium:relative">
                <li className="navUser-item [display:none] small:float-left medium:[display:block]">
                    <a
                        className="navUser-action font-bold uppercase no-underline px-[0.78571rem] py-[1rem] [display:inline-flex] items-center flex-nowrap whitespace-nowrap text-(--config-navUser-color) hover:text-(--config-navUser-color-hover) is-open:text-(--config-navUser-color-hover) navUser-action--currencySelector has-dropdown"
                        href="#"
                        data-dropdown="currencySelection"
                        aria-controls="currencySelection"
                        aria-expanded="false"
                    >
                        <$Lang keyName={$string("common.currency")} code={$pointer("currency_selector.active_currency_code")} />
                        <Icon className="size-[8px] m-0 ml-[0.35714rem] [&_svg]:fill-(--config-navUser-color) [&_svg]:stroke-(--config-navUser-color) [&_svg]:transition-all [&_svg]:duration-150 [&_svg]:ease-[ease] [.navUser-action:hover_&_svg]:fill-(--config-navUser-color-hover) [.navUser-action:hover_&_svg]:stroke-(--config-navUser-color-hover) [.navUser-action.is-open_&_svg]:fill-(--config-navUser-color-hover) [.navUser-action.is-open_&_svg]:stroke-(--config-navUser-color-hover)" aria-hidden="true">
                            <svg>
                                <use href="#icon-chevron-down" />
                            </svg>
                        </Icon>
                    </a>
                    <ul className="dropdown-menu is-open:before:left-auto is-open:before:right-[0.78571rem] is-open:after:left-auto is-open:after:right-[calc(0.78571rem+2px)] [&_[data-locale-code]]:capitalize [:where(&)]:[list-style:none] [:where(&)]:ml-0 [:where(&)]:absolute [:where(&)]:[background:var(--config-color-greyLightest)] [:where(&)]:text-[length:16px] [:where(&)]:h-[auto] [:where(&)]:w-full [:where(&)]:z-[89] [:where(&)]:max-w-[200px] [:where(&:not([style*=display]))]:[display:none] [:where(&:not([style*=left]))]:-left-[9999px] [&.open]:[display:block] [:where(&>*:first-child)]:mt-0 [:where(&>*:last-child)]:mb-0" id="currencySelection" data-dropdown-content={""} aria-hidden="true" tabIndex={-1}>
                        <$Each
                            list={$pointer<Currency[]>("currency_selector.currencies")}
                            $then={(currency) => (
                                <li className="dropdown-menu-item text-left [&:first-child>a]:pt-[0.78571rem] [&:last-child>a]:pb-[1rem] [&>a]:m-0 [&>a]:px-[calc(0.78571rem+0.35714rem)] [&>a]:py-[0.28571rem] [&>a]:no-underline [:where(&)]:cursor-pointer [:where(&)]:text-[length:16px] [:where(&)]:leading-[1.5] [:where(&)]:m-0 [:where(&)]:px-[calc(0.35714rem*2)] [:where(&)]:py-[0.35714rem] [:where(&_a)]:[display:block] [:where(&_a)]:p-[0.35714rem] [:where(&_a)]:m-[calc(0.35714rem*-1)]">
                                    <a
                                        dangerouslyInlineAttributes={{
                                            attributes: `href="${$unescaped(currency.switch_url)}" data-currency-code="${$unescaped(currency.code)}" ${$If({test: $pointer<number>("cart_currency_switch_url.length"), operator: $string(">"), rvalue: $number(0), $then: () => `${$raw('data-cart-currency-switch-url="')}${$unescaped(currency.cart_currency_switch_url)}${$raw('"')}`})} data-warning="${$lang($string("common.currency_switch_promotion"))}"`,
                                        }}
                                    >
                                        <$If test={currency.is_active} $then={() => <strong>{currency.name}</strong>} $else={() => <>{currency.name}</>} />
                                    </a>
                                </li>
                            )}
                        />
                    </ul>
                </li>
            </ul>
        )}
    />
);
