"use server";
import ProductsCard from "../products/listing/card.tsx";
import type {PartialProps} from "@mainlanddev/hbx-bigcommerce";
import LoginForPricing from "../common/commerce/login-for-pricing.tsx";
import ResponsiveImg from "../common/responsive-img.tsx";
import ProductOptions from "../common/commerce/product-options.tsx";
import {$boolean, $Each, $If, $Lang, $pointer, $string, $unescaped, $With, $unlessExpression, $Or, $raw} from "@mainlanddev/hbx-bigcommerce";
import {Button} from "../../../server/formParts.tsx";
import {ModalBody, ModalHeader, ModalTitle} from "../../../server/componentParts.tsx";

interface AddedItem {
    name: string;
    quantity: number;
    brand: {name: string};
    price: {formatted: string};
    options: Array<{name: string}>;
}

export default (_props: PartialProps) => (
    <>
        <ModalHeader className="pl-(--sass-reveal-modal-paddingHorizontal) pr-[calc(32px+var(--sass-reveal-close-side))]">
            <ModalTitle id="modal-header-title" className="text-center text-(length:--config-fontSize-large) medium:text-(length:--config-fontSize-larger)" tag="h1">
                <$Lang keyName={$string("cart.added_to_cart.what_next")} num_products={$pointer<number>("cart.quantity")} />
            </ModalTitle>
        </ModalHeader>

        <ModalBody className="overflow-auto p-(--sass-reveal-modal-padding) [-webkit-overflow-scrolling:touch]">
            <div className="previewCart mx-auto w-full max-w-(--sass-layout-widthMax) flow-root">
                <section className="previewCartCheckout bg-(--config-container-fill-dark) p-(--sass-spacing-base) text-center medium:float-right medium:w-3/12 medium:p-(--sass-spacing-single) [&_.button]:m-0 [&_.button]:w-full [&_.button]:[display:block] [&_.button+p]:mt-(--sass-spacing-half) [&_.button:not(:last-child)]:mb-(--sass-spacing-half)">
                    <$If
                        test={$pointer("cart.show_primary_checkout_button")}
                        $then={() => (
                            <Button href={$pointer("urls.checkout.single_address")} tag="a" variant="primary" data-primary-checkout-now-action={""}>
                                <$Lang keyName={$string("cart.added_to_cart.proceed_to_checkout")} />
                            </Button>
                        )}
                    />

                    <div className="previewCartCheckout-additionalCheckoutButtons [&_p]:float-none [&_p]:my-(--sass-spacing-third) [&_.CheckoutButton]:mb-(--sass-spacing-base) [&_.CheckoutButton:first-child]:mt-(--sass-spacing-single) [&_.CheckoutButton:last-child]:mb-(--sass-spacing-single)">
                        <$Each list={$pointer<string[]>("cart.additional_checkout_buttons")} $then={(button) => $unescaped(button)} />
                    </div>

                    <$If
                        test={$pointer("cart.show_multiple_address_shipping")}
                        $then={() => (
                            <div className="previewCartAction-checkoutMultiple clear-both pt-(--sass-spacing-quarter) pl-(--sass-spacing-half)">
                                <a href={$pointer("urls.checkout.multiple_address")}>
                                    <$Lang keyName={$string("cart.preview.checkout_multiple")} />
                                </a>
                            </div>
                        )}
                    />

                    <div className="previewCartCheckout-subtotal my-(--sass-spacing-single) [display:block]">
                        <$Lang keyName={$string("cart.added_to_cart.order_subtotal")} />{" "}
                        <strong className="previewCartCheckout-price text-center text-(length:--config-fontSize-largest) font-bold [display:block]">
                            <$Or values={[$pointer("customer"), $unlessExpression($pointer("settings.hide_price_from_guests"))]} $then={() => (<>{$pointer("cart.sub_total.formatted")}</>)} $else={() => (<><LoginForPricing /></>)} />
                        </strong>
                    </div>

                    <p data-cart-quantity={$pointer("cart.quantity")}>
                        <$Lang keyName={$string("cart.added_to_cart.your_cart_contains")} num_products={$pointer<number>("cart.quantity")} />
                    </p>

                    <Button href="#" tag="a" variant="primary" role="button" data-reveal-close={""}>
                        <$Lang keyName={$string("cart.added_to_cart.continue_shopping")} />
                    </Button>

                    <Button href={$pointer("urls.cart")} tag="a">
                        <$Lang keyName={$string("cart.added_to_cart.view_or_edit_cart")} />
                    </Button>
                </section>

                <section className="productView flex w-auto max-w-none flex-col justify-start -mx-(--sass-spacing-base) py-0 medium:float-left medium:m-0 medium:w-9/12 medium:px-(--sass-spacing-gutter-half)">
                    <$With
                        context={$pointer<AddedItem>("cart.added_item")}
                        $then={() => (
                            <>
                                <figure className="productView-image relative m-auto flex items-center justify-center min-[320px]:max-[801px]:pointer-events-none medium:float-left medium:min-h-[366px] medium:w-7/12 medium:flex-col medium:px-(--sass-spacing-gutter-half) medium:[min-width:inherit] medium:[&_.productView-image--cart]:mx-auto medium:[&_.productView-image--cart]:my-0 medium:[&_.productView-image--cart]:w-full medium:[&_.productView-image--cart]:self-start">
                                    <div className="productView-img-container relative m-auto w-full max-w-[500px] after:block after:h-0 after:w-full after:pb-[131.8%] after:content-[''] [&_img]:absolute [&_img]:inset-0 [&_img]:m-auto [&_img]:h-full [&_img]:w-full [&_img]:object-contain [&_img]:[font-family:'object-fit:_contain;']">
                                        <ResponsiveImg image={$pointer("image")} class={$string("productView-image--cart")} fallback_size={$pointer("../theme_settings.product_size")} lazyload={$pointer("../theme_settings.lazyload_mode")} default_image={$pointer("../theme_settings.default_image_product")} />
                                    </div>
                                </figure>

                                <div className="productView-details float-left w-full px-(--sass-spacing-base) pb-(--sass-spacing-single-third) medium:clear-right medium:w-5/12 medium:px-(--sass-spacing-gutter-half)">
                                    <h2 className="productView-title mt-0 mr-0 mb-(--sass-spacing-quarter) ml-0 text-(length:--config-fontSize-small) large:text-(length:--config-fontSize-largest)">{$pointer("name")}</h2>

                                    <div className="productView-brand m-0 mb-(--sass-spacing-half) text-(length:--config-fontSize-smaller) text-(--sass-productView-brand-link-color) large:-mt-(--sass-spacing-eighth) large:mb-(--sass-spacing-base) large:text-(length:--config-fontSize-small) [&_a]:text-(--sass-productView-brand-link-color) [&_a]:hover:text-(--sass-productView-brand-link-color--hover)">{$pointer("brand.name")}</div>

                                    <div className="productView-price mb-(--sass-spacing-third) text-(length:--config-fontSize-smaller) medium:mb-(--sass-spacing-base) medium:text-(length:--config-fontSize-larger) [&_.price-section--saving]:text-(length:--config-fontSize-smaller) [&_abbr]:border-0 [&_abbr]:text-inherit [&_abbr]:[font-size:inherit]">
                                        <$Or values={[$pointer("../customer"), $unlessExpression($pointer("../settings.hide_price_from_guests"))]} $then={() => (<>{$pointer("quantity")} {$raw("&times;")} {$pointer("price.formatted")}</>)} $else={() => (<><LoginForPricing /></>)} />
                                    </div>

                                    <$Each
                                        list={$pointer<Array<{name: string}>>("options")}
                                        $then={() => (
                                            <dl className="productView-info mt-(--sass-spacing-half) flow-root small:mt-0 small:[&>:first-child]:mt-(--sass-spacing-single) [&>:last-child]:mb-0">
                                                <dt className="productView-info-name clear-both float-left mr-(--sass-spacing-quarter) mb-(--sass-spacing-eighth) small:float-none small:font-(family-name:--sass-fontFamily-headings) small:text-(length:--config-fontSize-smallest) small:font-normal">{$pointer("name")}</dt>
                                                <dd className="productView-info-value float-left mb-(--sass-spacing-quarter) small:float-none small:mb-(--sass-spacing-base)"><ProductOptions /></dd>
                                            </dl>
                                        )}
                                    />
                                </div>
                            </>
                        )}
                    />
                </section>
            </div>

            <$If
                test={$pointer("cart.suggested_products")}
                $then={() => (
                    <section className="suggestiveCart text-center [display:none] medium:[display:block]">
                        <h2>
                            <$Lang keyName={$string("cart.added_to_cart.you_might_also_like")} />
                            {$raw("&hellip;")}
                        </h2>

                        <ul className="productGrid -mx-(--sass-spacing-gutter-half) mb-(--sass-spacing-single) w-auto max-w-none flow-root text-[0px] [list-style-type:none]">
                            <$Each
                                list={$pointer<unknown[]>("cart.suggested_products")}
                                $then={() => (
                                    <li className="product inline-block w-6/12 overflow-hidden px-(--sass-spacing-gutter-half) align-top text-(length:--sass-fontSize-base) small:w-4/12 medium:w-3/12 small:[[class~=page-sidebar]+[class~=page-content]_&]:w-4/12">
                                        <ProductsCard settings={$pointer("../settings")} hide_product_quick_view={$boolean(true)} theme_settings={$pointer("../theme_settings")} />
                                    </li>
                                )}
                            />
                        </ul>
                    </section>
                )}
            />
        </ModalBody>
    </>
);
