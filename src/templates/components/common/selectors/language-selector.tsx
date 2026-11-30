"use server";
import type {PartialProps} from "@mainlanddev/hbx-bigcommerce";
import {$Each, $If, $Lang, $lang, $pointer, $string} from "@mainlanddev/hbx-bigcommerce";
import {Icon} from "../../../../server/formParts.tsx";

interface Language {
    code: string;
    switch_url: string;
    is_active: boolean;
}

export default (_props: PartialProps) => (
    <ul className="navUser-section float-left flow-root [.navUser-section+&]:ml-(--sass-navBar-section-margin) medium:relative">
        <li className="navUser-item [display:none] small:float-left medium:[display:block]">
            <a
                className="navUser-action font-bold uppercase no-underline px-(--sass-spacing-half) py-(--sass-spacing-base) [display:inline-flex] items-center flex-nowrap whitespace-nowrap text-(--config-setting-navUser-color) hover:text-(--config-setting-navUser-color-hover) is-open:text-(--config-setting-navUser-color-hover) navUser-action--languageSelector has-dropdown"
                href="#"
                data-locale-code={$pointer("language_selector.active_language_code")}
                data-dropdown="languageSelection"
                aria-controls="languageSelection"
                aria-expanded="false"
                aria-label={$pointer("language_selector.active_language_code")}
            >
                <span>
                    <$Lang keyName={$string("common.locale")} /> <strong>{$pointer("language_selector.active_language_code")}</strong>
                </span>
                <Icon className="size-[8px] m-0 ml-(--sass-spacing-quarter) [&_svg]:fill-(--config-setting-navUser-color) [&_svg]:stroke-(--config-setting-navUser-color) [&_svg]:transition-all [&_svg]:duration-150 [&_svg]:ease-[ease] [.navUser-action:hover_&_svg]:fill-(--config-setting-navUser-color-hover) [.navUser-action:hover_&_svg]:stroke-(--config-setting-navUser-color-hover) [.navUser-action.is-open_&_svg]:fill-(--config-setting-navUser-color-hover) [.navUser-action.is-open_&_svg]:stroke-(--config-setting-navUser-color-hover)" aria-hidden="true">
                    <svg>
                        <use href="#icon-chevron-down" />
                    </svg>
                </Icon>
            </a>
            <ul className="dropdown-menu is-open:before:left-auto is-open:before:right-(--sass-spacing-half) is-open:after:left-auto is-open:after:right-[calc(var(--sass-spacing-half)+2px)] [&_[data-locale-code]]:capitalize [:where(&)]:[list-style:var(--sass-f-dropdown-list-style)] [:where(&)]:ml-0 [:where(&)]:absolute [:where(&)]:[background:var(--sass-f-dropdown-bg)] [:where(&)]:text-(length:--sass-f-dropdown-font-size) [:where(&)]:h-(--sass-f-dropdown-height) [:where(&)]:w-full [:where(&)]:z-[89] [:where(&)]:max-w-(--sass-f-dropdown-max-width) [:where(&:not([style*=display]))]:[display:none] [:where(&:not([style*=left]))]:-left-[9999px] [&.open]:[display:block] [:where(&>*:first-child)]:mt-0 [:where(&>*:last-child)]:mb-0" id="languageSelection" data-dropdown-content={""} aria-hidden="true" tabIndex={-1}>
                <$Each
                    list={$pointer<Language[]>("language_selector.languages")}
                    $then={(language) => (
                        <li className="dropdown-menu-item text-left [&:first-child>a]:pt-(--sass-spacing-half) [&:last-child>a]:pb-(--sass-spacing-base) [&>a]:m-0 [&>a]:px-[calc(var(--sass-spacing-half)+var(--sass-spacing-quarter))] [&>a]:py-(--sass-spacing-sixth) [&>a]:no-underline [:where(&)]:cursor-pointer [:where(&)]:text-(length:--sass-f-dropdown-font-size) [:where(&)]:leading-(--sass-f-dropdown-line-height) [:where(&)]:m-0 [:where(&)]:px-[calc(var(--sass-f-dropdown-list-padding)*2)] [:where(&)]:py-(--sass-f-dropdown-list-padding) [:where(&_a)]:[display:block] [:where(&_a)]:p-(--sass-f-dropdown-list-padding) [:where(&_a)]:m-[calc(var(--sass-f-dropdown-list-padding)*-1)]">
                            <a
                                href={language.switch_url}
                                data-locale-code={language.code}
                                data-warning={$lang($string("common.locale_switch_warning"))}
                                aria-label={language.code}
                            >
                                <$If test={language.is_active} $then={() => <strong>{language.code}</strong>} $else={() => <>{language.code}</>} />
                            </a>
                        </li>
                    )}
                />
            </ul>
        </li>
    </ul>
);
