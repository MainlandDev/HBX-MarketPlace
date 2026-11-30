"use server";
import ProductsCard from "../products/listing/card.tsx";
import type {PartialProps} from "@mainlanddev/hbx-bigcommerce";
import ModalModalCloseBtn from "../common/modal/modal-close-btn.tsx";
import {$add, $boolean, $Each, $If, $lang, $number, $pointer, $sanitize, $string, $unescaped} from "@mainlanddev/hbx-bigcommerce";

export default (_props: PartialProps) => (
    <$If
        test={$pointer("product_results.products")}
        $then={() => (
            <>
                <ModalModalCloseBtn additional_attr={$string("data-drop-down-close")} />
                <ul className="productGrid -mx-(--sass-spacing-gutter-half) mb-(--sass-spacing-single) w-auto max-w-none flow-root text-[0px] [list-style-type:none]" data-list-name="Quick Search Results">
                    <$Each
                        list={$pointer<unknown[]>("product_results.products")}
                        $then={() => (
                            <li className="product inline-block w-6/12 overflow-hidden px-(--sass-spacing-gutter-half) align-top text-(length:--sass-fontSize-base) small:w-4/12 medium:w-3/12 small:[[class~=page-sidebar]+[class~=page-content]_&]:w-4/12">
                                <ProductsCard settings={$pointer("../settings")} alternate={$boolean(true)} show_compare={$pointer("../show_compare")} theme_settings={$pointer("../theme_settings")} customer={$pointer("../customer")} event={$string("list")} position={$add($pointer<number>("@index"), $number(1))} />
                            </li>
                        )}
                    />
                </ul>
            </>
        )}
        $else={() => (
            <p className="quickSearchMessage mx-0 mt-(--sass-spacing-single) mb-0 text-(length:--config-fontSize-largest) text-center">
                {$unescaped(
                    $lang($string("search.results.quick_count"), {
                        count: $pointer<number>("pagination.product_results.total"),
                        search_query: $sanitize($pointer("forms.search.query")),
                    }),
                )}
            </p>
        )}
    />
);
