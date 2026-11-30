"use server";
import type {PartialProps} from "@mainlanddev/hbx-bigcommerce";
import {$If, $Lang, $pointer, $string, $unescaped} from "@mainlanddev/hbx-bigcommerce";

export default (_props: PartialProps) => {
    const description = $pointer<string>("product.description");
    const warranty = $pointer<string>("product.warranty");
    return (
        <>
            <$If
                test={description}
                $then={() => (
                    <>
                        <p className="productView-title -mt-(--sass-spacing-half) mr-0 mb-(--sass-spacing-base) ml-0 border-b border-(--config-container-border-global-color-base) px-(--sass-spacing-base) text-(length:--config-fontSize-small) medium:mt-(--sass-spacing-single) large:text-(length:--config-fontSize-largest)">
                            <$Lang keyName={$string("products.description")} />
                        </p>
                        <div className="productView-description relative z-[1] float-left w-full px-(--sass-spacing-base) medium:clear-both medium:float-none" data-event-type="product">
                            {$unescaped(description)}
                        </div>
                    </>
                )}
            />
            <$If
                test={warranty}
                $then={() => (
                    <>
                        <p className="productView-title -mt-(--sass-spacing-half) mr-0 mb-(--sass-spacing-base) ml-0 border-b border-(--config-container-border-global-color-base) px-(--sass-spacing-base) text-(length:--config-fontSize-small) medium:mt-(--sass-spacing-single) large:text-(length:--config-fontSize-largest)">
                            <$Lang keyName={$string("products.warranty")} />
                        </p>
                        <div className="productView-description relative z-[1] float-left w-full px-(--sass-spacing-base) medium:clear-both medium:float-none">{$unescaped(warranty)}</div>
                    </>
                )}
            />
        </>
    );
};
