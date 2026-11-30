"use server";
import type {PartialProps} from "@mainlanddev/hbx-bigcommerce";
import {$If, $Each, $lang, $Lang, $pointer, $string} from "@mainlanddev/hbx-bigcommerce";
import {Button, FormInput, Icon} from "../../../server/formParts.tsx";

interface Coupon {
    display_name: string;
    code: string;
    remove_url: string;
}

export default (_props: PartialProps) => (
    <div className="cart-coupons w-full pb-(--sass-spacing-base) border-b border-(--config-container-border-global-color-base) small:float-right small:w-[75%] medium:w-[58.3333%] large:w-[41.6667%]">
        <div className="cart-coupon-trigger">
            <a href="#" className="cart-coupon-link inline-flex items-center font-normal no-underline text-(--config-setting-optimizedCheckout-link-color) hover:underline hover:text-(--config-setting-optimizedCheckout-link-color)" data-coupon-trigger={""}>
                <$Lang keyName={$string("cart.coupons.apply_coupon_code")} />
            </a>
        </div>

        <div className="cart-form coupon-code-form" data-coupon-form={""} style={{display: "none"}}>
            <form className="form form--hiddenLabels [&_.form-label]:absolute [&_.form-label]:size-px [&_.form-label]:overflow-hidden [&_.form-label]:border-0 [&_.form-label]:p-0 [&_.form-label]:[clip:rect(1px,1px,1px,1px)] coupon-form flow-root text-[0px] mb-(--sass-spacing-base) mt-(--sass-spacing-base) [:where(&)]:[margin:var(--sass-form-margin)]" action={$pointer("urls.cart")} method="post">
                <FormInput
                    className="float-left inline-block h-[32px] w-[78%] p-(--sass-spacing-third) align-top"
                    data-error={$lang($string("cart.coupons.empty_error"))}
                    id="couponcode"
                    type="text"
                    name="couponcode"
                    value=""
                    placeholder={$lang($string("cart.coupons.coupon_code"))}
                />
                <Button
                    tag="input" variant="primary" size="small" className="float-left m-0 ml-[2%] w-[20%] px-(--sass-spacing-half) bg-(--config-container-fill-base) font-bold text-(--config-color-textBase)"
                    type="submit"
                    aria-label={$lang($string("cart.coupons.apply_coupon"))}
                    value={$lang($string("cart.coupons.button"))}
                />
                <input type="hidden" name="action" value="applycoupon" />
            </form>
        </div>

        <$If
            test={$pointer("cart.coupons.length")}
            $then={() => (
                <div className="cart-coupon-display mt-(--sass-spacing-base)">
                    <ul className="cart-coupon-list m-0 flex list-none flex-row flex-wrap items-start gap-[0.75rem] p-0">
                        <$Each
                            list={$pointer<Coupon[]>("cart.coupons")}
                            $then={(coupon) => (
                                <li className="cart-coupon-item inline-flex max-w-full items-center gap-[0.5rem] rounded-[3px] border border-(color:--config-setting-color-coupon-pill-border) bg-(--config-setting-color-coupon-pill-background) p-[0.5rem] text-(--config-setting-color-coupon-pill-text) [&_svg]:fill-(--config-setting-icon-color)">
                                    <Icon aria-hidden="true">
                                        <svg>
                                            <use href="#icon-promotions" />
                                        </svg>
                                    </Icon>
                                    <$If
                                        test={coupon.display_name}
                                        $then={() => (
                                            <span className="cart-coupon-name ml-(--sass-spacing-sixth) inline-flex flex-1 flex-col">
                                                {coupon.display_name} ({coupon.code})
                                            </span>
                                        )}
                                        $else={() => <span className="cart-coupon-name ml-(--sass-spacing-sixth) inline-flex flex-1 flex-col">{coupon.code}</span>}
                                    />
                                    <a className="cart-coupon-remove" aria-label={$lang($string("cart.coupons.remove"))} href={coupon.remove_url}>
                                        <Icon aria-hidden="true">
                                            <svg>
                                                <use href="#icon-close" />
                                            </svg>
                                        </Icon>
                                    </a>
                                </li>
                            )}
                        />
                    </ul>
                </div>
            )}
        />
    </div>
);
