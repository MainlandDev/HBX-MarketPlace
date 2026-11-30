"use server";
import ModalModal from "../modal/modal.tsx";
import AlertAlertModal from "../alert/alert-modal.tsx";
import {Container} from "../../../../server/componentParts.tsx";
import type {PartialProps} from "@mainlanddev/hbx-bigcommerce";
import {$pointer, $string, $StencilBlock} from "@mainlanddev/hbx-bigcommerce";

export default (_props: PartialProps) => (
    <div className="body mt-(--sass-spacing-single) mb-[calc(var(--sass-spacing-double)*2)] medium:mt-0" id="main-content" data-currency-code={$pointer("currency_selector.active_currency_code")}>
        <$StencilBlock name={$string("hero")} $then={() => " "} />
        <Container>
            <$StencilBlock name={$string("page")} $then={() => " "} />
        </Container>
        <ModalModal />
        <AlertAlertModal />
    </div>
);
