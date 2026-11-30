import AccountNavigation from "../../components/account/navigation.tsx";
import AccountWishlistList from "../../components/account/wishlist-list.tsx";
import Breadcrumbs from "../../components/common/navigation/breadcrumbs.tsx";
import {$If, $Lang, $Page, $pointer, $string} from "@mainlanddev/hbx-bigcommerce";

export default () => (
    <$Page
        blocks={{
            page: () => (
                <$If
                    test={$pointer("settings.show_wishlist")}
                    $then={() => (
                        <div className="account account--fixedLarge mb-(--sass-spacing-single) medium:mx-auto medium:mb-0 medium:w-3/4">
                            <Breadcrumbs breadcrumbs={$pointer("breadcrumbs")} />
                            <h1 className="page-heading mx-0 mt-0 mb-(--sass-spacing-double) text-center">
                                <$Lang keyName={$string("account.wishlists.heading")} />
                            </h1>
                            <AccountNavigation account_page={$string("wishlists")} />
                            <div className="rounded-(--sass-radius-card) border-[0.8px] border-solid border-(--config-token-ink-border) bg-(--config-token-white) p-[12px] text-(--config-token-ink) shadow-[0_3px_5px_var(--config-token-ink-border)]"><AccountWishlistList /></div>
                        </div>
                    )}
                />
            ),
        }}
        layout="layout/base"
    />
);
