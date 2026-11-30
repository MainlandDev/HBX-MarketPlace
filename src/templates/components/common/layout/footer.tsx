"use server";
import type {ThemeSettingsObject} from "@mainlanddev/hbx-bigcommerce";
import SocialLinks from "../social-links.tsx";
import SubscriptionForm from "../commerce/subscription-form.tsx";
import PaymentIcons from "../commerce/payment-icons.tsx";
import {Container} from "../../../../server/componentParts.tsx";
import type {PartialProps} from "@mainlanddev/hbx-bigcommerce";
import {
    $And,
    $Each,
    $If,
    $Lang,
    $limit,
    $number,
    $pointer,
    $region,
    $string,
    $unescaped,
    $moment,
    $raw,
} from "@mainlanddev/hbx-bigcommerce";

interface Banner {
    id: string;
    location: string;
    content: string;
    "banner-name": string;
}

interface Link {
    url: string;
    name: string;
}

/** `{{{region name="…"}}}` */
const region = (name: string) => $unescaped($region({name: $string(name)}));

export default (_props: PartialProps) => {
    const theme = $pointer<ThemeSettingsObject>("theme_settings");
    return (
        <>
            <$If
                test={$pointer("banners.bottom")}
                $then={() => (
                    <div className="banners bg-(--config-setting-color-primary) py-(--sass-spacing-half) text-center text-(--config-setting-color-white) [&_a]:text-(--config-color-white) [&_p:last-child]:mb-0" data-banner-location="bottom">
                        <$Each
                            list={$limit($pointer<Banner[]>("banners.bottom_metadata"), $number(1))}
                            $then={(banner) => (
                                <div
                                    className="banner mx-auto w-full max-w-(--sass-layout-widthMax) flow-root [.banner+&]:mt-(--sass-spacing-single)"
                                    dangerouslyInlineAttributes={{
                                        attributes: `data-event-type="promotion" data-entity-id="${banner.id}" data-name="${banner["banner-name"]}" data-position="${banner.location}" data-name="${banner["banner-name"]}"`,
                                    }}
                                >
                                    <div data-event-type="promotion-click">{$unescaped(banner.content)}</div>
                                </div>
                            )}
                        />
                    </div>
                )}
            />
            <footer className="footer relative bg-(--config-token-bg) pb-(--sass-spacing-double) [&_.footer-info-col]:text-[16px] [&_.footer-info-list_a]:text-(--config-token-text) [&_.footer-info-list_a]:text-[16px] [&_.footer-info-list]:list-disc [&_.footer-info-list]:pl-[14px] [&_.footer-info-list]:marker:text-(--config-token-ink-muted) [transform:translateZ(0)]" role="contentinfo">
                <h2 className="footer-title-sr-only absolute top-auto -left-[10000px] size-px overflow-hidden">
                    <$Lang keyName={$string("footer.title")} />
                </h2>
                {region("footer_before")}
                {region("footer_before--global")}
                <$If
                    test={$pointer("settings.show_newsletter_box")}
                    $then={() => (
                        <div className="footer-newsletter mb-(--sass-spacing-double) bg-(--config-token-border) py-[14px]">
                            <Container>
                                <SubscriptionForm />
                            </Container>
                        </div>
                    )}
                />
                {region("newsletter_below")}
                {region("newsletter_below--global")}
                <Container>
                    <$If
                        test={$pointer("theme_settings.social_icon_placement_bottom")}
                        operator={$string("!==")}
                        rvalue={$string("bottom_none")}
                        $then={() => (
                            <$If
                                test={$pointer("theme_settings.social_icon_placement_bottom")}
                                operator={$string("===")}
                                rvalue={$string("bottom_left")}
                                $then={() => (
                                    <article
                                        className="footer-info-col footer-info-col--social w-full px-(--sass-spacing-gutter-half) [&>:first-child]:mt-0 [&>:last-child]:mb-0 inline-block float-none align-top break-words text-(--config-color-textSecondary) text-(length:--sass-fontSize-base) text-center small:text-left footer-info-col--left small:p-0"
                                        data-section-type="footer-webPages"
                                    >
                                        <h3 className="footer-info-heading text-(length:--sass-fontSize-base) font-bold text-(--config-token-text) [text-transform:inherit]">
                                            <$Lang keyName={$string("social.connect")} />
                                        </h3>
                                        <SocialLinks />
                                    </article>
                                )}
                                $else={() => (
                                    <article
                                        className="footer-info-col footer-info-col--social w-full px-(--sass-spacing-gutter-half) [&>:first-child]:mt-0 [&>:last-child]:mb-0 inline-block float-none align-top break-words text-(--config-color-textSecondary) text-(length:--sass-fontSize-base) text-center small:text-left footer-info-col--right small:left-1/2 small:[position:inherit] small:w-1/2 medium:left-0 medium:p-0 medium:text-right medium:w-full"
                                        data-section-type="footer-webPages"
                                    >
                                        <h3 className="footer-info-heading text-(length:--sass-fontSize-base) font-bold text-(--config-token-text) [text-transform:inherit]">
                                            <$Lang keyName={$string("social.connect")} />
                                        </h3>
                                        <SocialLinks />
                                    </article>
                                )}
                            />
                        )}
                    />

                    <section className="footer-info -mx-(--sass-spacing-gutter-half) w-auto max-w-none flow-root text-[0px]">
                        <article className="footer-info-col footer-info-col--small w-full px-(--sass-spacing-gutter-half) [&>:first-child]:mt-0 [&>:last-child]:mb-0 inline-block float-none align-top break-words text-(--config-color-textSecondary) text-(length:--sass-fontSize-base) text-center small:text-left small:w-1/2 medium:w-1/6" data-section-type="footer-webPages">
                            <h3 className="footer-info-heading text-(length:--sass-fontSize-base) font-bold text-(--config-token-text) [text-transform:inherit]">
                                <$Lang keyName={$string("footer.navigate")} />
                            </h3>
                            <ul className="footer-info-list list-none ml-0 [&_a]:inline-block [&_a]:py-(--sass-spacing-sixth) [&_a]:text-(--config-color-textSecondary) [&_a]:no-underline [&_a:hover]:text-(--config-color-textSecondary-hover)">
                                <$Each
                                    list={$pointer<Link[]>("pages")}
                                    $then={(page) => (
                                        <li>
                                            <a href={page.url}>{page.name}</a>
                                        </li>
                                    )}
                                />
                                <li>
                                    <a href={$pointer("urls.sitemap")}>
                                        <$Lang keyName={$string("sitemap.page_title")} />
                                    </a>
                                </li>
                            </ul>
                        </article>

                        <article className="footer-info-col footer-info-col--small w-full px-(--sass-spacing-gutter-half) [&>:first-child]:mt-0 [&>:last-child]:mb-0 inline-block float-none align-top break-words text-(--config-color-textSecondary) text-(length:--sass-fontSize-base) text-center small:text-left small:w-1/2 medium:w-1/6" data-section-type="footer-categories">
                            <h3 className="footer-info-heading text-(length:--sass-fontSize-base) font-bold text-(--config-token-text) [text-transform:inherit]">
                                <$Lang keyName={$string("footer.categories")} />
                            </h3>
                            <ul className="footer-info-list list-none ml-0 [&_a]:inline-block [&_a]:py-(--sass-spacing-sixth) [&_a]:text-(--config-color-textSecondary) [&_a]:no-underline [&_a:hover]:text-(--config-color-textSecondary-hover)">
                                <$Each
                                    list={$limit($pointer<Link[]>("categories"), $number(5))}
                                    $then={(category) => (
                                        <li>
                                            <a href={category.url}>{category.name}</a>
                                        </li>
                                    )}
                                />
                            </ul>
                        </article>

                        <$And
                            a={theme.shop_by_brand_show_footer}
                            b={$pointer("shop_by_brand.length")}
                            $then={() => (
                                <article className="footer-info-col footer-info-col--small w-full px-(--sass-spacing-gutter-half) [&>:first-child]:mt-0 [&>:last-child]:mb-0 inline-block float-none align-top break-words text-(--config-color-textSecondary) text-(length:--sass-fontSize-base) text-center small:text-left small:w-1/2 medium:w-1/3" data-section-type="footer-brands">
                                    <h3 className="footer-info-heading text-(length:--sass-fontSize-base) font-bold text-(--config-token-text) [text-transform:inherit]">
                                        <$Lang keyName={$string("footer.brands")} />
                                    </h3>
                                    <ul className="footer-info-list list-none ml-0 medium:columns-2 [&_a]:inline-block [&_a]:py-(--sass-spacing-sixth) [&_a]:text-(--config-color-textSecondary) [&_a]:no-underline [&_a:hover]:text-(--config-color-textSecondary-hover)">
                                        <$Each
                                            list={$limit($pointer<Link[]>("shop_by_brand"), $number(9))}
                                            $then={(brand) => (
                                                <li>
                                                    <a href={brand.url}>{brand.name}</a>
                                                </li>
                                            )}
                                        />
                                        <li>
                                            <a href={$pointer("urls.brands")}>
                                                <$Lang keyName={$string("common.view_all")} />
                                            </a>
                                        </li>
                                    </ul>
                                </article>
                            )}
                        />
                    </section>
                    <div className="footer-payment medium:float-right">
                        <PaymentIcons />
                    </div>
                    <$If
                        test={theme.show_powered_by}
                        $then={() => (
                            <div className="footer-copyright text-center small:text-left [&_a]:text-(--config-color-textSecondary) [&_a]:no-underline [&_a:hover]:text-(--config-color-textSecondary-hover)">
                                <p className="powered-by m-0 text-(--config-color-textSecondary) text-(length:--sass-fontSize-tiny)">
                                    <$Lang keyName={$string("footer.powered_by")} />{" "}
                                    <a href="https://www.bigcommerce.com?utm_source=merchant&amp;utm_medium=poweredbyBC" rel="nofollow">
                                        BigCommerce
                                    </a>
                                </p>
                            </div>
                        )}
                    />
                    <$If
                        test={theme.show_copyright_footer}
                        $then={() => (
                            <div className="footer-copyright text-center small:text-left [&_a]:text-(--config-color-textSecondary) [&_a]:no-underline [&_a:hover]:text-(--config-color-textSecondary-hover)">
                                <p className="powered-by m-0 text-(--config-color-textSecondary) text-(length:--sass-fontSize-tiny)">
                                    {$raw("&copy; ")}
                                    {$moment({format: $string("YYYY")})} {$pointer("settings.store_name")}{" "}
                                </p>
                            </div>
                        )}
                    />
                </Container>
                {region("footer_below_columns--global")}
                {region("footer_bottom--global")}
                <a href="#" aria-label="Back to top" className="[position:fixed] right-[24px] bottom-[24px] z-(--sass-zIndex-high) [display:flex] size-[48px] items-center justify-center rounded-full bg-(--config-token-white) text-(--config-token-ink) [box-shadow:0_3px_5px_var(--config-token-ink-border)]">
                    <svg aria-hidden="true" viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="m6 15 6-6 6 6" /></svg>
                </a>
                {region("ssl_site_seal--global")}
            </footer>
        </>
    );
};
