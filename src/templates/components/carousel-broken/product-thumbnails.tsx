"use server";
// BROKEN: Slick removed, awaiting React carousel. The data-slick settings and .slick-* classes below are the old config: use as patch notes.
import type {PartialProps} from "@mainlanddev/hbx-bigcommerce";
import ResponsiveImg from "../common/responsive-img.tsx";
import {$boolean, $cdn, $Each, $getImageSrcset, $Gt, $number, $pointer, $raw} from "@mainlanddev/hbx-bigcommerce";
import {SLICK_HOST} from "../../../server/carouselParts.ts";
import type {Image, SrcsetSize} from "../../../server/productViewTypes.ts";

export default (_props: PartialProps) => (
        <ul
            className={"productView-thumbnails -mx-[0.35714rem] my-0 w-auto max-w-none flow-root [list-style-type:none] [.productView-image+&]:mt-[0.78571rem] [&[data-slick]]:opacity-0 [&[data-slick].slick-initialized]:opacity-100 [&_.slick-list]:mx-[40px] [&_.slick-next]:right-0 [&_.slick-prev]:left-0 [&_img]:relative [&_img]:inset-0 [&_img]:m-0 [&_img]:w-[50px] [&_img]:object-contain [&_img]:[font-family:'object-fit:_contain;'] " + SLICK_HOST}
            dangerouslyInlineAttributes={{
                attributes: `${$Gt({
                    a: $pointer<number>("product.images.length"),
                    b: $number(5),
                    $then: () => $raw(` data-slick='{ "infinite": false, "mobileFirst": true, "dots": false, "accessibility": false, "slidesToShow": 5, "slidesToScroll": 5 }'`),
                })}`,
            }}
        >
            <$Each
                list={$pointer<Image[]>("product.images")}
                $then={(image) => {
                    const defaultImage = $cdn($pointer<string>("../theme_settings.default_image_product"));
                    const zoom = {"1x": $pointer<SrcsetSize>("../theme_settings.zoom_size")};
                    const size = {"1x": $pointer<SrcsetSize>("../theme_settings.product_size")};
                    return (
                        <li className="productView-thumbnail float-left p-[0.35714rem] text-center [&:not([style*=width])]:w-3/12 large:[&:not([style*=width])]:w-[20%]">
                            <a
                                className="productView-thumbnail-link relative box-content flex h-[67px] w-full max-w-[75px] justify-center border border-(--config-container-border-global-color-base) p-[2px] hover:border-(--config-color-greyDarker) is-active:border-(--config-color-greyDarker)"
                                href={`${$getImageSrcset(image, zoom, defaultImage)}`}
                                data-image-gallery-item={""}
                                data-image-gallery-new-image-url={`${$getImageSrcset(image, size, defaultImage)}`}
                                data-image-gallery-new-image-srcset={`${$getImageSrcset(image, {use_default_sizes: $boolean(true)})}`}
                                data-image-gallery-zoom-image-url={`${$getImageSrcset(image, zoom, defaultImage)}`}
                            >
                                <ResponsiveImg image={image} fallback_size={$pointer("../theme_settings.productview_thumb_size")} lazyload={$pointer("../theme_settings.lazyload_mode")} />
                            </a>
                        </li>
                    );
                }}
            />
        </ul>
);
