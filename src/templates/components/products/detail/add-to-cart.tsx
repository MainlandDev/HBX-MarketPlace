"use server";
import type {PartialProps} from "@mainlanddev/hbx-bigcommerce";
import AlertAlertError from "../../common/alert/alert-error.tsx";
import WalletButtons from "../../common/commerce/wallet-buttons.tsx";
import {$If, $Inject, $Lang, $lang, $pointer, $raw, $string, $Unless, $unlessExpression, $Or} from "@mainlanddev/hbx-bigcommerce";
import {Button, FormField, FormInput, FormLabel, Icon} from "../../../../server/formParts.tsx";
import {AlertBox, AlertColumn} from "../../../../server/componentParts.tsx";

interface Product {
    can_purchase: boolean;
    show_quantity_input: boolean;
    title: string;
    min_purchase_quantity: number;
    max_purchase_quantity: number;
    out_of_stock: boolean;
    available_to_sell: boolean;
    out_of_stock_message: string;
    pre_order: boolean;
}

export default (_props: PartialProps) => {
    const product = $pointer<Product>("product");
    return (
        <div
            id="add-to-cart-wrapper"
            className="add-to-cart-wrapper"
            dangerouslyInlineAttributes={{attributes: `${$Unless({test: product.can_purchase, $then: () => $raw('style="display: none"')})}`}}
        >
            <$If
                test={product.show_quantity_input}
                $then={() => (
                    <>
                        <$Inject keyName={$string("productQuantityErrorMessage")} value={$lang($string("products.quantity_error_message"))} />
                        <FormField className="form-field--increments">
                            <FormLabel className="form-label--alternate mb-(--sass-spacing-half) text-(length:--config-fontSize-smallest) font-(family-name:--sass-fontFamily-headings) [&_small]:float-right [&_small]:mt-(--sass-spacing-quarter)" htmlFor="qty[]">
                                <$Lang keyName={$string("products.quantity")} />
                            </FormLabel>
                            <div className="form-increment [&_.button]:m-0 [&_.button]:px-(--sass-spacing-quarter) [&_.button]:py-[0.21429rem]" data-quantity-change={""}>
                                <Button size="icon" data-action="dec">
                                    <span className="absolute h-px w-px overflow-hidden [border:0] p-0 [clip:rect(1px,1px,1px,1px)]">
                                        <$Lang keyName={$string("products.quantity_decrease")} name={product.title} />
                                    </span>
                                    <Icon aria-hidden="true">
                                        <svg>
                                            <use href="#icon-keyboard-arrow-down" />
                                        </svg>
                                    </Icon>
                                </Button>
                                <FormInput
                                    className="form-input--incrementTotal inline-block h-auto w-[2.5rem] border-0 p-0 text-center align-middle text-(length:--config-fontSize-smaller) font-bold [[class~=form-field--success]_&]:float-none"
                                    id="qty[]"
                                    name="qty[]"
                                    type="tel"
                                    dangerouslyInlineAttributes={{
                                        attributes: `value="${$If({
                                            test: product.min_purchase_quantity,
                                            $then: () => `${product.min_purchase_quantity}`,
                                            $else: () => "1",
                                        })}"`,
                                    }}
                                    data-quantity-min={product.min_purchase_quantity}
                                    data-quantity-max={product.max_purchase_quantity}
                                    min="1"
                                    pattern="[0-9]*"
                                    aria-live="polite"
                                />
                                <Button size="icon" data-action="inc">
                                    <span className="absolute h-px w-px overflow-hidden [border:0] p-0 [clip:rect(1px,1px,1px,1px)]">
                                        <$Lang keyName={$string("products.quantity_increase")} name={product.title} />
                                    </span>
                                    <Icon aria-hidden="true">
                                        <svg>
                                            <use href="#icon-keyboard-arrow-up" />
                                        </svg>
                                    </Icon>
                                </Button>
                            </div>
                        </FormField>
                    </>
                )}
            />

            <$If
                test={product.out_of_stock}
                $then={() => (
                    <$Unless
                        test={product.available_to_sell}
                        $then={() => (
                            <$If
                                test={product.out_of_stock_message}
                                $then={() => <AlertAlertError $positionalHash={product.out_of_stock_message} />}
                                $else={() => <AlertAlertError $positionalHash={$lang($string("products.sold_out"))} />}
                            />
                        )}
                    />
                )}
            />

            <AlertBox className="productAttributes-message rounded-[4px] text-(--config-setting-alert-color)" variant="error" style={{display: "none"}}>
                <AlertColumn className="[&_.icon]:size-[25px] [&_svg]:fill-(--sass-alert-error-iconColor)" part="icon">
                    <Icon glyph="ic-error" tag="icon" aria-hidden="true">
                        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24">
                            <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-2h2v2zm0-4h-2V7h2v6z"></path>
                        </svg>
                    </Icon>
                </AlertColumn>
                <AlertColumn tag="p" part="message"></AlertColumn>
            </AlertBox>
            <$Or values={[$pointer("customer"), $unlessExpression($pointer("settings.hide_price_from_guests"))]} $then={() => (<><div className={`add-to-cart-buttons ${$If({test: product.pre_order, $then: () => "pre-order-buttons"})}`}>
                <div className="form-action">
                    <Button
                        id="form-action-addToCart"
                        data-wait-message={$lang($string("products.adding_to_cart"))}
                        tag="input" variant="primary"
                        type="submit"
                        value={$If({
                                test: product.pre_order,
                                $then: () => $lang($string("products.pre_order")),
                                $else: () => $lang($string("products.add_to_cart")),
                            })}
                    />
                    <span className="product-status-message aria-description--hidden absolute top-0 left-0 -ml-[10000px] size-px overflow-hidden">
                        <$Lang keyName={$string("products.adding_to_cart")} /> <$Lang keyName={$string("category.add_cart_announcement")} />
                    </span>
                </div>
                <$If
                    test={$pointer("with_wallet_buttons")}
                    $then={() => (
                        <div className="add-to-cart-wallet-buttons mt-(--sass-spacing-half) [&_div[data-smart-button-container-id]]:mt-[6px] [&_div[data-smart-button-container-id]]:leading-[0] [&_div[data-smart-button-container-id]_button]:w-full [&_div[data-smart-button-container-id]_div]:w-full [&_button.show-more-button]:mt-(--sass-spacing-quarter) [&_button.show-more-button]:w-full [&_button.show-more-button]:py-(--sass-spacing-quarter) [&_button.show-more-button]:px-0 [&_button.show-more-button]:text-center [&_button.show-more-button]:align-middle [&_button.show-more-button]:text-(--config-color-textSecondary) [&_button.show-more-button]:underline [&_button.show-more-button]:[display:block] [&_button.show-more-button]:hover:text-(--config-setting-color-textSecondary--hover)" data-add-to-cart-wallet-buttons={""}>
                            <WalletButtons />
                        </div>
                    )}
                />
            </div></>)} />
        </div>
    );
};
