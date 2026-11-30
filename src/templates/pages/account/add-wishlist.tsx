import AccountNavigation from "../../components/account/navigation.tsx";
import AccountAddWishlist from "../../components/account/add-wishlist.tsx";
import Breadcrumbs from "../../components/common/navigation/breadcrumbs.tsx";
import {$If, $Lang, $Page, $pointer, $string} from "@mainlanddev/hbx-bigcommerce";

export default () => (
    <$Page
        blocks={{
            page: () => (
                <div className="account mb-(--sass-spacing-single)">
                    <$If
                        test={$pointer("settings.show_wishlist")}
                        $then={() => (
                            <>
                                <Breadcrumbs breadcrumbs={$pointer("breadcrumbs")} />
                                <h1 className="page-heading mx-0 mt-0 mb-(--sass-spacing-double) text-center">
                                    <$If
                                        test={$pointer("forms.wishlist.id")}
                                        $then={() => <$Lang keyName={$string("account.wishlists.edit")} />}
                                        $else={() => (
                                            <$If
                                                test={$pointer("forms.wishlist.action")}
                                                $then={() => <$Lang keyName={$string("account.wishlists.new")} />}
                                                $else={() => <$Lang keyName={$string("account.wishlists.heading")} />}
                                            />
                                        )}
                                    />
                                </h1>
                                <AccountNavigation account_page={$string("wishlists")} />
                                <div className="rounded-(--sass-radius-card) border-[0.8px] border-solid border-(--config-token-ink-border) bg-(--config-token-white) p-[12px] text-(--config-token-ink) shadow-[0_3px_5px_var(--config-token-ink-border)]"><AccountAddWishlist /></div>
                            </>
                        )}
                    />
                </div>
            ),
        }}
        layout="layout/base"
    />
);
