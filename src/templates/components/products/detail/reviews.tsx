"use server";
import ProductsRatings from "../shared/ratings.tsx";
import type {PartialProps} from "@mainlanddev/hbx-bigcommerce";
import Paginator from "../../common/navigation/paginator.tsx";
import {$boolean, $Each, $If, $Lang, $lang, $pointer, $sanitize, $string, $unescaped} from "@mainlanddev/hbx-bigcommerce";

interface Review {
    rating: number;
    title: string;
    name: string;
    date: string;
    text: string;
}

export default (_props: PartialProps) => {
    return (
        <$If
            test={$pointer("reviews.total")}
            $then={() => (
                <section className="toggle productReviews mb-(--sass-spacing-single-half) border-t border-(--config-container-border-global-color-base) [[class~=tab-content]_&]:border-t-0 last-of-type:mb-[calc(calc(var(--sass-spacing-single)+var(--sass-spacing-half))*2)]" id="product-reviews" data-product-reviews={""}>
                    <h4 className="toggle-title mb-(--sass-spacing-single-half)">
                        <$Lang keyName={$string("products.reviews.header")} total={$pointer<number>("reviews.total")} />
                        <$If
                            test={$pointer("theme_settings.show_product_reviews")}
                            $then={() => (
                                <a className="toggleLink is-open float-right leading-[24px] text-(--config-setting-color-textSecondary) hover:text-(--config-setting-color-textSecondary--hover)" data-collapsible={""} href="#productReviews-content">
                                    <span className="toggleLink-text toggleLink-text--on text-(length:--config-fontSize-smallest) font-normal [display:none] [[class~=toggleLink][class~=is-open]_&]:[display:inline-block]">
                                        <$Lang keyName={$string("products.reviews.hide")} />
                                    </span>
                                    <span className="toggleLink-text toggleLink-text--off text-(length:--config-fontSize-smallest) font-normal [display:inline-block] [[class~=toggleLink][class~=is-open]_&]:[display:none]">
                                        <$Lang keyName={$string("products.reviews.show")} />
                                    </span>
                                </a>
                            )}
                        />
                    </h4>
                    <div className="toggle-content is-open [:where(&:not(.is-open))]:[display:none] [:where(&.is-open)]:[display:block]" id="productReviews-content" aria-hidden="false">
                        <ul className="productReviews-list -mx-(--sass-spacing-gutter-half) my-0 w-auto max-w-none flow-root text-[0px] [list-style-type:none]" id="productReviews-list">
                            <$Each
                                list={$pointer<Review[]>("reviews.list")}
                                $then={(review) => (
                                    <li className="productReview inline-block w-full px-(--sass-spacing-gutter-half) align-top text-(length:--sass-fontSize-base) medium:w-6/12 large:w-4/12 small:[[class~=tab-content]_&]:w-1/2">
                                        <article>
                                            <header>
                                                <span className="productReview-rating rating--small inline-block [&_.icon]:-mt-[3px] [&_.icon]:size-[14px] mb-(--sass-spacing-quarter)">
                                                    <ProductsRatings rating={review.rating} />
                                                    <span className="productReview-ratingNumber absolute size-px overflow-hidden border-0 p-0 [clip:rect(1px,1px,1px,1px)]">{review.rating}</span>
                                                </span>
                                                <h5 className="productReview-title m-0 normal-case">{$unescaped($sanitize(review.title))}</h5>
                                                <$If
                                                    test={review.name}
                                                    $then={() => (
                                                        <p className="productReview-author mb-(--sass-spacing-base) text-(--config-color-textSecondary)">
                                                            {$unescaped(
                                                                $lang($string("products.reviews.post_on_by"), {
                                                                    date: review.date,
                                                                    name: $sanitize(review.name),
                                                                }),
                                                            )}
                                                        </p>
                                                    )}
                                                    $else={() => (
                                                        <p className="productReview-author mb-(--sass-spacing-base) text-(--config-color-textSecondary)">
                                                            <$Lang
                                                                keyName={$string("products.reviews.post_on_by")}
                                                                date={review.date}
                                                                name={$lang($string("products.reviews.anonymous_poster"))}
                                                            />
                                                        </p>
                                                    )}
                                                />
                                            </header>
                                            <p className="productReview-body">{$unescaped($sanitize(review.text))}</p>
                                        </article>
                                    </li>
                                )}
                            />
                        </ul>
                        <Paginator $positionalHash={$pointer("pagination.reviews")} reload={$boolean(true)} />
                    </div>
                </section>
            )}
        />
    );
};
