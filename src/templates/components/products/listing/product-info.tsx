"use server";
import type {PartialProps} from "@mainlanddev/hbx-bigcommerce";
import {$pointer, $unlessExpression, $or, $partial, $raw, place} from "@mainlanddev/hbx-bigcommerce";

export default (_props: PartialProps) =>
    place(
        $or($pointer("customer"), $unlessExpression($pointer("settings.hide_price_from_guests")))
            .then(() => [$pointer("name"), $raw(", "), $partial("components/products/listing/product-aria-label")])
            .else(() => $pointer("name")),
    );
