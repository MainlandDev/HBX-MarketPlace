import ProductsPriceRange from "../components/products/pricing/price-range.tsx";
import ProductsPrice from "../components/products/pricing/price.tsx";
import ProductsRatings from "../components/products/shared/ratings.tsx";
import Breadcrumbs from "../components/common/navigation/breadcrumbs.tsx";
import ResponsiveImg from "../components/common/responsive-img.tsx";
import LoginForPricing from "../components/common/commerce/login-for-pricing.tsx";
import {
    $Page,
    $Each,
    $If,
    $Inject,
    $Lang,
    $lang,
    $pointer,
    $string,
    $unescaped, $unlessExpression, $Or,
} from "@mainlanddev/hbx-bigcommerce";
import {Button, Icon} from "../../server/formParts.tsx";
import {Card, CardBody, CardFigure} from "../../server/componentParts.tsx";

interface Comparison {
    id: number;
    name: string;
    url: string;
    image: unknown;
    remove_url: string;
    brand: {name: string; url: string};
    price_range: unknown;
    price: unknown;
    rating: unknown;
    summary: string;
    availability: string;
    show_cart_action: unknown;
    has_options: unknown;
    pre_order: unknown;
    add_to_cart_url: string;
    out_of_stock_message: string;
    custom_fields: {name: string; value: string}[];
}

export default () => (
    <$Page
        blocks={{
            page: () => (
                <>
                    <$Inject keyName={$string("comparisons")} value={$pointer("comparisons")} />{" "}
                    <$Inject keyName={$string("compareRemoveMessage")} value={$lang($string("compare.no_remove"))} />
                    <Breadcrumbs breadcrumbs={$pointer("breadcrumbs")} />
                    <h1 className="page-heading mx-0 mt-0 mb-(--sass-spacing-double) text-center">
                        <$Lang keyName={$string("compare.header")} products={$pointer<number>("comparisons.length")} />
                    </h1>
                    <main className="page -mx-(--sass-spacing-gutter-half) w-auto max-w-none flow-root">
                        <div className="page-content float-left w-full px-(--sass-spacing-gutter-half)">
                            <table className="compareTable w-full border-t border-(--config-container-border-global-color-base) [table-layout:fixed]">
                                <tr className="compareTable-row align-top">
                                    <th className="compareTable-heading font-(family-name:--sass-fontFamily-headings) relative w-0 px-(--sass-spacing-base) py-(--sass-spacing-base-sixth) text-right text-(length:--config-fontSize-smaller) font-normal medium:w-3/12"></th>
                                    <$Each
                                        list={$pointer<Comparison[]>("comparisons")}
                                        $then={(product) => (
                                            <th className="compareTable-product px-(--sass-spacing-base) pt-[calc(var(--sass-spacing-single)+var(--sass-spacing-third))] pb-(--sass-spacing-base-sixth) font-normal">
                                                <Card className="mb-0">
                                                    <CardFigure className="group/fig relative mt-0 overflow-visible p-[3px]">
                                                        <a
                                                            className="card-figure__link relative [display:block]"
                                                            aria-label={product.name}
                                                            href={product.url}
                                                            data-event-type="product-click"
                                                        >
                                                            <div className="card-img-container max-w-[500px] after:block after:h-0 after:w-full after:pb-[131.8%] after:content-[''] [&_.card-image]:absolute [&_.card-image]:inset-0 [&_.card-image]:m-auto [&_.card-image]:max-h-full [&_.card-image]:w-full [&_.card-image]:border-0 [&_.card-image]:object-contain [&_.card-image]:[font-family:'object-fit:_contain;']">
                                                                <ResponsiveImg image={product.image} class={$string("card-image")} fallback_size={$pointer("../theme_settings.product_size")} lazyload={$pointer("../theme_settings.lazyload_mode")} default_image={$pointer("../theme_settings.default_image_product")} />
                                                            </div>
                                                        </a>
                                                        <a
                                                            className="compareTable-removeProduct absolute -top-(--sass-spacing-base) -right-(--sass-spacing-base) size-[calc(var(--sass-spacing-single)+var(--sass-spacing-base))] rounded-[50%] bg-(--config-container-fill-dark) [transition:background-color_0.15s_ease]"
                                                            data-comparison-remove={""}
                                                            href={`${$If({
                                                                test: product.remove_url,
                                                                $then: () => `${product.remove_url}`,
                                                                $else: () => "#",
                                                            })}`}
                                                        >
                                                            <Icon tag="svg" className="mt-(--sass-spacing-third) size-(--sass-spacing-single) fill-(--config-icon-color)">
                                                                <use href="#icon-close"></use>
                                                            </Icon>
                                                        </a>
                                                    </CardFigure>
                                                    <CardBody className="min-h-[calc(var(--sass-spacing-single)*4)] pt-(--sass-spacing-base) text-center small:text-left">
                                                        <$If
                                                            test={product.brand.name}
                                                            $then={() => (
                                                                <p className="card-text [&_abbr]:border-0 [&_abbr]:text-inherit [&_abbr]:[font-size:inherit] mb-(--sass-spacing-eighth)">
                                                                    <a href={product.brand.url}>{product.brand.name}</a>
                                                                </p>
                                                            )}
                                                        />
                                                        <h3 className="card-title [&>a]:text-(--config-setting-card-title-color) [&>a]:no-underline [&>a]:[display:block] [&>a:hover]:text-(--config-setting-card-title-color-hover) mb-(--sass-spacing-sixth) text-(length:--config-fontSize-smaller) mt-0">
                                                            <a href={product.url}>{product.name}</a>
                                                        </h3>
                                                        <$Or values={[$pointer("../customer"), $unlessExpression($pointer("../settings.hide_price_from_guests"))]} $then={() => (<><$If
                                                            test={product.price_range}
                                                            $then={() => <ProductsPriceRange />}
                                                            $else={() => <ProductsPrice price={product.price} />}
                                                        /></>)} $else={() => (<><LoginForPricing /></>)} />
                                                    </CardBody>
                                                </Card>
                                            </th>
                                        )}
                                    />
                                </tr>
                                <tr className="compareTable-row align-top">
                                    <th className="compareTable-heading font-(family-name:--sass-fontFamily-headings) relative w-0 px-(--sass-spacing-base) py-(--sass-spacing-base-sixth) text-right text-(length:--config-fontSize-smaller) font-normal medium:w-3/12 border-t border-(--config-container-border-global-color-base) empty:border-t-0"></th>
                                    <$Each
                                        list={$pointer<Comparison[]>("comparisons")}
                                        $then={(product) => (
                                            <td className="compareTable-action px-(--sass-spacing-base) pt-0 pb-(--sass-spacing-base)">
                                                <$If
                                                    test={product.show_cart_action}
                                                    $then={() => (
                                                        <>
                                                            <$If
                                                                test={product.has_options}
                                                                $then={() => (
                                                                    <Button
                                                                        href={product.url}
                                                                        data-event-type="product-click"
                                                                        tag="a" variant="primary" className="[display:block] w-full px-(--sass-spacing-half)"
                                                                        data-product-id={product.id}
                                                                    >
                                                                        <$Lang keyName={$string("products.choose_options")} />
                                                                    </Button>
                                                                )}
                                                            />
                                                            <$If
                                                                test={product.pre_order}
                                                                $then={() => (
                                                                    <Button
                                                                        href={product.url}
                                                                        data-event-type="product-click"
                                                                        tag="a" variant="primary" className="[display:block] w-full px-(--sass-spacing-half)"
                                                                        data-product-id={product.id}
                                                                    >
                                                                        <$Lang keyName={$string("products.pre_order")} />
                                                                    </Button>
                                                                )}
                                                            />
                                                            <$If
                                                                test={product.add_to_cart_url}
                                                                $then={() => (
                                                                    <Button
                                                                        href={product.add_to_cart_url}
                                                                        data-event-type="product-click"
                                                                        tag="a" variant="primary" className="[display:block] w-full px-(--sass-spacing-half)"
                                                                        data-product-id={product.id}
                                                                    >
                                                                        <$Lang keyName={$string("products.add_to_cart")} />
                                                                    </Button>
                                                                )}
                                                            />
                                                            <$If
                                                                test={product.out_of_stock_message}
                                                                $then={() => (
                                                                    <Button href={product.url} tag="a" variant="primary" className="[display:block] w-full px-(--sass-spacing-half)" data-product-id={product.id}>
                                                                        {product.out_of_stock_message}
                                                                    </Button>
                                                                )}
                                                            />
                                                        </>
                                                    )}
                                                />
                                            </td>
                                        )}
                                    />
                                </tr>
                                <tr className="compareTable-row align-top">
                                    <th className="compareTable-heading font-(family-name:--sass-fontFamily-headings) relative w-0 px-(--sass-spacing-base) py-(--sass-spacing-base-sixth) text-right text-(length:--config-fontSize-smaller) font-normal medium:w-3/12 border-t border-(--config-container-border-global-color-base) empty:border-t-0">
                                        <span className="compareTable-headingText absolute top-(--sass-spacing-base-sixth) whitespace-nowrap medium:[position:inherit] medium:[top:inherit]">
                                            <$Lang keyName={$string("products.description")} />
                                        </span>
                                    </th>
                                    <$Each
                                        list={$pointer<Comparison[]>("comparisons")}
                                        $then={(product) => (
                                            <td className="compareTable-item pt-[calc(var(--sass-spacing-double)+var(--sass-spacing-sixth))] px-(--sass-spacing-base) pb-(--sass-spacing-base-sixth) medium:pt-(--sass-spacing-base-sixth) border-t border-(--config-container-border-global-color-base)">{$unescaped(product.summary)}</td>
                                        )}
                                    />
                                </tr>
                                <$If
                                    test={$pointer("settings.show_product_rating")}
                                    $then={() => (
                                        <tr className="compareTable-row align-top">
                                            <th className="compareTable-heading font-(family-name:--sass-fontFamily-headings) relative w-0 px-(--sass-spacing-base) py-(--sass-spacing-base-sixth) text-right text-(length:--config-fontSize-smaller) font-normal medium:w-3/12 border-t border-(--config-container-border-global-color-base) empty:border-t-0">
                                                <span className="compareTable-headingText absolute top-(--sass-spacing-base-sixth) whitespace-nowrap medium:[position:inherit] medium:[top:inherit]">
                                                    <$Lang keyName={$string("products.reviews.rating_label")} />
                                                </span>
                                            </th>
                                            <$Each
                                                list={$pointer<Comparison[]>("comparisons")}
                                                $then={(product) => (
                                                    <td className="compareTable-item pt-[calc(var(--sass-spacing-double)+var(--sass-spacing-sixth))] px-(--sass-spacing-base) pb-(--sass-spacing-base-sixth) medium:pt-(--sass-spacing-base-sixth) border-t border-(--config-container-border-global-color-base)">
                                                        <$If
                                                            test={product.rating}
                                                            $then={() => <ProductsRatings rating={product.rating} />}
                                                            $else={() => <$Lang keyName={$string("products.reviews.no_reviews")} />}
                                                        />
                                                    </td>
                                                )}
                                            />
                                        </tr>
                                    )}
                                />
                                <tr className="compareTable-row align-top">
                                    <th className="compareTable-heading font-(family-name:--sass-fontFamily-headings) relative w-0 px-(--sass-spacing-base) py-(--sass-spacing-base-sixth) text-right text-(length:--config-fontSize-smaller) font-normal medium:w-3/12 border-t border-(--config-container-border-global-color-base) empty:border-t-0">
                                        <span className="compareTable-headingText absolute top-(--sass-spacing-base-sixth) whitespace-nowrap medium:[position:inherit] medium:[top:inherit]">
                                            <$Lang keyName={$string("products.availability")} />
                                        </span>
                                    </th>
                                    <$Each
                                        list={$pointer<Comparison[]>("comparisons")}
                                        $then={(product) => (
                                            <td className="compareTable-item pt-[calc(var(--sass-spacing-double)+var(--sass-spacing-sixth))] px-(--sass-spacing-base) pb-(--sass-spacing-base-sixth) medium:pt-(--sass-spacing-base-sixth) border-t border-(--config-container-border-global-color-base)">
                                                <$If
                                                    test={product.availability}
                                                    $then={() => <>{product.availability}</>}
                                                    $else={() => <$Lang keyName={$string("common.not_applicable")} />}
                                                />
                                            </td>
                                        )}
                                    />
                                </tr>
                                <tr className="compareTable-row align-top">
                                    <th className="compareTable-heading font-(family-name:--sass-fontFamily-headings) relative w-0 px-(--sass-spacing-base) py-(--sass-spacing-base-sixth) text-right text-(length:--config-fontSize-smaller) font-normal medium:w-3/12 border-t border-(--config-container-border-global-color-base) empty:border-t-0">
                                        <span className="compareTable-headingText absolute top-(--sass-spacing-base-sixth) whitespace-nowrap medium:[position:inherit] medium:[top:inherit]">
                                            <$Lang keyName={$string("common.other_details")} />
                                        </span>
                                    </th>
                                    <$Each
                                        list={$pointer<Comparison[]>("comparisons")}
                                        $then={(product) => (
                                            <td className="compareTable-item pt-[calc(var(--sass-spacing-double)+var(--sass-spacing-sixth))] px-(--sass-spacing-base) pb-(--sass-spacing-base-sixth) medium:pt-(--sass-spacing-base-sixth) border-t border-(--config-container-border-global-color-base)">
                                                <$If
                                                    test={product.custom_fields}
                                                    $then={() => (
                                                        <ul>
                                                            <$Each
                                                                list={$pointer<Comparison["custom_fields"]>("custom_fields")}
                                                                $then={(field) => (
                                                                    <li>
                                                                        {field.name}: {$unescaped(field.value)}
                                                                    </li>
                                                                )}
                                                            />
                                                        </ul>
                                                    )}
                                                    $else={() => <$Lang keyName={$string("common.not_applicable")} />}
                                                />
                                            </td>
                                        )}
                                    />
                                </tr>
                            </table>
                        </div>
                    </main>
                </>
            ),
        }}
        layout="layout/base"
    />
);
