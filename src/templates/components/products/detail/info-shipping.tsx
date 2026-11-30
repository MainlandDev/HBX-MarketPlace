"use server";
import type {PartialProps} from "@mainlanddev/hbx-bigcommerce";
import {$If, $Lang, $number, $pointer, $string} from "@mainlanddev/hbx-bigcommerce";
import type {Product} from "../../../../server/productViewTypes.ts";

export default (_props: PartialProps) => {
    const product = $pointer<Product>("product");
    return (
        <>
            <$If
                test={product.shipping}
                $then={() => (
                    <$If
                        test={product.shipping.calculated}
                        $then={() => (
                            <>
                                <dt className="productView-info-name clear-both float-left mr-(--sass-spacing-quarter) mb-(--sass-spacing-eighth) small:float-none small:font-(family-name:--sass-fontFamily-headings) small:text-(length:--config-fontSize-smallest) small:font-normal">
                                    <$Lang keyName={$string("products.shipping")} />
                                </dt>
                                <dd className="productView-info-value float-left mb-(--sass-spacing-quarter) small:float-none small:mb-(--sass-spacing-base)">
                                    <$Lang keyName={$string("products.shipping_calculated")} />
                                </dd>
                            </>
                        )}
                        $else={() => (
                            <>
                                <$If
                                    test={$pointer("product.shipping.price.value")}
                                    operator={$string("===")}
                                    rvalue={$number(0)}
                                    $then={() => (
                                        <>
                                            <dt className="productView-info-name clear-both float-left mr-(--sass-spacing-quarter) mb-(--sass-spacing-eighth) small:float-none small:font-(family-name:--sass-fontFamily-headings) small:text-(length:--config-fontSize-smallest) small:font-normal">
                                                <$Lang keyName={$string("products.shipping")} />
                                            </dt>
                                            <dd className="productView-info-value float-left mb-(--sass-spacing-quarter) small:float-none small:mb-(--sass-spacing-base)">
                                                <$Lang keyName={$string("products.shipping_free")} />
                                            </dd>
                                        </>
                                    )}
                                    $else={() => (
                                        <>
                                            <dt className="productView-info-name clear-both float-left mr-(--sass-spacing-quarter) mb-(--sass-spacing-eighth) small:float-none small:font-(family-name:--sass-fontFamily-headings) small:text-(length:--config-fontSize-smallest) small:font-normal">
                                                <$Lang keyName={$string("products.shipping")} />
                                            </dt>
                                            <dd className="productView-info-value float-left mb-(--sass-spacing-quarter) small:float-none small:mb-(--sass-spacing-base)">
                                                <$Lang keyName={$string("products.shipping_fixed")} amount={product.shipping.price.formatted} />
                                            </dd>
                                        </>
                                    )}
                                />
                            </>
                        )}
                    />
                )}
            />
        </>
    );
};
