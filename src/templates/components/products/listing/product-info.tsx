"use server";
import ProductsProductAriaLabel from "./product-aria-label.tsx";
import type {PartialProps} from "@mainlanddev/hbx-bigcommerce";
import {$pointer, $unlessExpression, $or, place, renderBody} from "@mainlanddev/hbx-bigcommerce";

export default (_props: PartialProps) =>
    place(
        $or($pointer("customer"), $unlessExpression($pointer("settings.hide_price_from_guests")))
            .then(() => renderBody([$pointer("name"), ", ", ProductsProductAriaLabel({})]))
            .else(() => $pointer("name")),
    );
