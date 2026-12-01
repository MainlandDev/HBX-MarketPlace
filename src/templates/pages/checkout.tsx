import {
    $getFontsCollection,
    $If,
    $langJson,
    $Lang,
    $Page,
    $pointer,
    $stylesheet,
    $string,
    $unescaped,
} from "@mainlanddev/hbx-bigcommerce";

// Key absent from lang/en.json (see LangContentIssues.md); `as string` skips the strict key check, output stays as in the original.
export default () => (
    <$Page
        blocks={{
            head: () => (
                <>
                    {$unescaped($pointer("checkout.checkout_head"))}{" "}
                    {$unescaped($stylesheet($string("/assets/css/optimized-checkout.css")))}{" "}
                    {$getFontsCollection()}

                    <script
                        type="text/javascript"
                        nonce={$pointer("nonce")}
                        dangerouslySetInnerHTML={{
                            __html: `
    window.language = ${$unescaped($langJson($string("optimized_checkout" as string)))};
`,
                        }}
                    />

                    {$unescaped($pointer("head.scripts"))}
                </>
            ),
            page: () => (
                <>
                    <header className="checkoutHeader optimizedCheckout-header">
                        <div className="checkoutHeader-content">
                            <h1 className="absolute h-px w-px overflow-hidden [border:0] p-0 [clip:rect(1px,1px,1px,1px)]">
                                <$Lang keyName={$string("checkout.title")} />
                            </h1>
                            <h2 className="checkoutHeader-heading">
                                <a className="checkoutHeader-link" href={$pointer("urls.home")}>
                                    <$If
                                        test={$pointer("checkout.header_image")}
                                        $then={() => (
                                            <img
                                                alt={$pointer("settings.store_logo.title")}
                                                className="checkoutHeader-logo"
                                                id="logoImage"
                                                src={$pointer("checkout.header_image")}
                                            />
                                        )}
                                        $else={() => (
                                            <span className="header-logo-text [display:block] mx-auto overflow-hidden text-ellipsis whitespace-nowrap uppercase tracking-[2px] [font-family:var(--sass-fontFamily-headings)] text-[length:var(--sass-fontSize-logo-small)] font-normal small:text-[length:var(--sass-fontSize-logo-medium)] medium:[display:inline] medium:max-w-none medium:overflow-auto medium:whitespace-normal medium:px-[10px] medium:text-[length:var(--config-fontSize-logo-large)]">{$pointer("settings.store_logo.title")}</span>
                                        )}
                                    />
                                </a>
                            </h2>
                        </div>
                    </header>

                    {$unescaped($pointer("checkout.checkout_content"))}{" "}

                    {$unescaped($pointer("footer.scripts"))}
                </>
            ),
        }}
        layout="layout/empty"
    />
);
