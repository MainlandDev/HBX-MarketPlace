import type {ThemeSettingsObject} from "@mainlanddev/hbx-bigcommerce";
import {IslandsNoScriptStyle} from "@mainlanddev/hbx-bigcommerce/islands";
import {NOSCRIPT_CSS} from "@vitejs/plugin-islands/runtime/server";
import PolyfillScript from "../components/common/layout/polyfill-script.tsx";
import Header from "../components/common/layout/header.tsx";
import Body from "../components/common/layout/body.tsx";
import Footer from "../components/common/layout/footer.tsx";
import noJsClassSwap from "./no-js-class-swap.js?raw";
import consentManagerTranslations from "./consent-manager-translations.js?raw";
import lazysizesConfig from "./lazysizes-config.js?raw";
import webpackPublicPath from "./webpack-public-path.js?raw";
import themeBundleMainInit from "./theme-bundle-main-init.js?raw";
import themeBundleMainBootstrap from "./theme-bundle-main-bootstrap.js?raw";
import {
    $cdn,
    $getFontsCollection,
    $encodeHtmlEntities,
    $jsContext,
    $langJson,
    $lang,
    $nonce,
    $pointer,
    $raw,
    $resourceHints,
    $StencilBlock,
    $string,
    $stylesheet,
    $unescaped,
    $inject,
    $wrapper,
} from "@mainlanddev/hbx-bigcommerce";

export default () => {
    const settings = $pointer<ThemeSettingsObject>("theme_settings");
    return (
        <>
            {$raw("<!DOCTYPE html>")}
            <html className="no-js" lang={$pointer("locale_name")}>
                <head>
                    <title>{$pointer("head.title")}</title>
                    {$unescaped($resourceHints())}
                    {" "}
                    {$unescaped($pointer("head.meta_tags"))}
                    {" "}
                    {$unescaped($pointer("head.config"))}
                    {$getFontsCollection({"font-display": $string("swap")})}
                    <$StencilBlock name={$string("head")} $then={() => " "} />

                    <link href={$unescaped($pointer("head.favicon"))} rel="shortcut icon" />
                    {$raw('<meta name="viewport" content="width=device-width, initial-scale=1">')}
                    {$raw('{{!-- Change document class from no-js to js so we can detect this in css --}}')}

                    <script nonce={$nonce()} dangerouslySetInnerHTML={{__html: noJsClassSwap}} />

                    <PolyfillScript />
                    <script
                        nonce={$nonce()}
                        data-context-consent-manager={$langJson($string("consent_manager"))}
                        dangerouslySetInnerHTML={{__html: consentManagerTranslations}}
                    />
                    {/* Load Lazysizes script ASAP so images will appear */}

                    {/* Only load visible elements until the onload event fires, after which preload nearby elements. */}
                    <script nonce={$nonce()} dangerouslySetInnerHTML={{__html: lazysizesConfig}} />
                    <script type="module" nonce={$nonce()} async src={$cdn($string("assets/dist/theme-bundle.head_async.js"), {resourceHint: $string("preload"), as: $string("script")})} />

                    {$unescaped($stylesheet($string("/assets/css/theme.css")))}
                    {" "}
                    {$unescaped($pointer("head.scripts"))}

                    {$wrapper($inject($string("zoomSize"), settings.zoom_size), "{{~", "}}")}
                    {$wrapper($inject($string("productSize"), settings.product_size), "{{~", "}}")}
                    {$wrapper($inject($string("genericError"), $lang($string("common.generic_error"))), "{{~", "}}")}
                    {$wrapper($inject($string("urls"), $pointer("urls")), "{{~", "}}")}
                    {$wrapper($inject($string("secureBaseUrl"), $pointer("settings.secure_base_url")), "{{~", "}}")}
                    {$wrapper($inject($string("cartId"), $pointer("cart_id")), "{{~", "}}")}
                    {$wrapper($inject($string("template"), $pointer("template")), "{{~", "}}")}
                    {$wrapper($inject($string("validationDictionaryJSON"), $langJson($string("validation_messages"))), "{{~", "}}")}
                    {$wrapper($inject($string("validationFallbackDictionaryJSON"), $langJson($string("validation_fallback_messages"))), "{{~", "}}")}
                    {$wrapper($inject($string("validationDefaultDictionaryJSON"), $langJson($string("validation_default_messages"))), "{{~", "}}")}
                    {$wrapper($inject($string("carouselArrowAndDotAriaLabel"), $lang($string("carousel.arrow_and_dot_aria_label"))), "{{~", "}}")}
                    {$wrapper($inject($string("carouselActiveDotAriaLabel"), $lang($string("carousel.active_dot_aria_label"))), "{{~", "}}")}
                    {$wrapper($inject($string("carouselContentAnnounceMessage"), $lang($string("carousel.content_announce_message"))), "{{~", "}}")}
                    {$wrapper($inject($string("giftWrappingRemoveMessage"), $lang($string("cart.gift_wrapping.remove_confirm"))), "{{~", "}}")}
                    {/* Scripts off: hide the placeholders of islands that have no-JS content. Last in the head, so it comes after the theme's own CSS. */}
                    <IslandsNoScriptStyle css={NOSCRIPT_CSS} />
                </head>
                <body className="[&.has-activeModal]:overflow-hidden [:where(&_.pin_it_iframe_widget:not([style*=display]))]:[display:none] [:where(&:not(.has-activeModal)_.modal-background:not([style*=display]))]:[display:none] [:where(&.has-activeModal_.modal-background:not([style*=display]))]:[display:block] [:where(&_.modal-background)]:fixed [:where(&_.modal-background)]:inset-0 [:where(&_.modal-background)]:z-[1004] [:where(&_.modal-background)]:[background:rgba(51,_51,_51,_0.95)] [:where(&_.form-inlineMessage)]:[display:block] [:where(&_.form-inlineMessage)]:leading-[24px] [:where(&_.form-inlineMessage)]:[margin:0.35714rem_0_-0.5rem] [:where(&_.form-inlineMessage)]:w-full [:where(&_.cart-total_.form-inlineMessage)]:text-left [&.has-activeNavPages]:[overflow:hidden] [&.has-activeNavPages]:[-webkit-overflow-scrolling:auto]">
                    <svg data-src={$cdn($string("img/icon-sprite.svg"))} className="icons-svg-sprite [display:none]"></svg>

                    <Header />
                    <Body />
                    <Footer />

                    <script
                        nonce={$nonce()}
                        data-context-public-path={$cdn($string("assets/dist/"))}
                        dangerouslySetInnerHTML={{__html: webpackPublicPath}}
                    />
                    {/* Exported in app.js */}
                    <script
                        nonce={$nonce()}
                        data-context-page-type={$pointer("page_type")}
                        data-context-js={$encodeHtmlEntities($jsContext())}
                        data-context-form-data-polyfill-src={$cdn($string("assets/dist/theme-bundle.polyfill_form_data.js"))}
                        dangerouslySetInnerHTML={{__html: themeBundleMainInit}}
                    />
                    <script
                        id="theme-bundle-main"
                        type="module"
                        nonce={$nonce()}
                        async
                        defer
                        src={$cdn($string("assets/dist/theme-bundle.main.js"), {resourceHint: $string("preload"), as: $string("script")})}
                    />
                    <script type="module" nonce={$nonce()} src={$cdn($string("assets/dist/theme-bundle.islands.js"))} />
                    <script nonce={$nonce()} dangerouslySetInnerHTML={{__html: themeBundleMainBootstrap}} />

                    {$unescaped($pointer("footer.scripts"))}
                </body>
            </html>
        </>
    );
};
