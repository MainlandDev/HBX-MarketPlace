"use server";
import FacetedSearchIndex from "../faceted-search/index.tsx";
import CategoryShopByPrice from "./shop-by-price.tsx";
import type {PartialProps} from "@mainlanddev/hbx-bigcommerce";
import {$If, $pointer} from "@mainlanddev/hbx-bigcommerce";

export default (_props: PartialProps) => (
    <nav aria-label="Filters" className="rounded-(--sass-radius-card) bg-(--config-color-white) p-(--sass-spacing-single) text-(--config-color-textBase)">
        <$If
            test={$pointer("category.faceted_search_enabled")}
            $then={() => <FacetedSearchIndex $positionalHash={$pointer("category")} />}
            $else={() => <CategoryShopByPrice />}
        />
    </nav>
);
