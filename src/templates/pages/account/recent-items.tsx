import AccountNavigation from "../../components/account/navigation.tsx";
import ProductsGrid from "../../components/products/listing/grid.tsx";
import Breadcrumbs from "../../components/common/navigation/breadcrumbs.tsx";
import AlertAlertInfo from "../../components/common/alert/alert-info.tsx";
import {$lang, $Lang, $Page, $pointer, $string, $Unless} from "@mainlanddev/hbx-bigcommerce";

export default () => (
    <$Page
        blocks={{
            page: () => (
                <div className="account mb-(--sass-spacing-single)">
                    <Breadcrumbs breadcrumbs={$pointer("breadcrumbs")} />
                    <h1 className="page-heading mx-0 mt-0 mb-(--sass-spacing-double) text-center">
                        <$Lang keyName={$string("account.recent_items.heading")} />
                    </h1>
                    <AccountNavigation account_page={$string("recent_items")} />

                    <$Unless
                        test={$pointer("customer.recently_viewed_products.items")}
                        $then={() => <AlertAlertInfo $positionalHash={$lang($string("account.recent_items.no_items"))} />}
                    />

                    <div className="rounded-(--sass-radius-card) border-[0.8px] border-solid border-(--config-token-ink-border) bg-(--config-token-white) p-[12px] text-(--config-token-ink) shadow-[0_3px_5px_var(--config-token-ink-border)]">
                        <ProductsGrid products={$pointer("customer.recently_viewed_products.items")} show_compare={$pointer("customer.recently_viewed_products.show_compare")} />
                    </div>
                </div>
            ),
        }}
        layout="layout/base"
    />
);
