"use server";
import ProductsProductView from "./detail/product-view.tsx";
import ProductsReviews from "./detail/reviews.tsx";
import type {PartialProps} from "@mainlanddev/hbx-bigcommerce";
import {$pointer, $string, $boolean, $ifExpression, $All} from "@mainlanddev/hbx-bigcommerce";
import {ModalBody} from "../../../server/componentParts.tsx";

export default (_props: PartialProps) => (
    <ModalBody className="quickView flow-root overflow-auto p-(--sass-reveal-modal-padding) [-webkit-overflow-scrolling:touch]">
        <ProductsProductView />

        <$All values={[$pointer("settings.show_product_reviews"), $pointer("theme_settings.show_product_reviews"), $ifExpression($pointer("theme_settings.show_product_details_tabs"), $string("!=="), $boolean(true))]} $then={() => (<><ProductsReviews reviews={$pointer("product.reviews")} product={$pointer("product")} urls={$pointer("urls")} /></>)} />
    </ModalBody>
);
