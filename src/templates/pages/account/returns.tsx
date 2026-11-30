import AccountNavigation from "../../components/account/navigation.tsx";
import AccountReturnsList from "../../components/account/returns-list.tsx";
import Breadcrumbs from "../../components/common/navigation/breadcrumbs.tsx";
import AlertAlertInfo from "../../components/common/alert/alert-info.tsx";
import {$If, $Lang, $lang, $Page, $pointer, $string} from "@mainlanddev/hbx-bigcommerce";

export default () => (
    <$Page
        blocks={{
            page: () => (
                <>
                    <Breadcrumbs breadcrumbs={$pointer("breadcrumbs")} />
                    <h1 className="page-heading mx-0 mt-0 mb-(--sass-spacing-double) text-center">
                        <$Lang keyName={$string("account.returns.heading")} />
                    </h1>
                    <AccountNavigation account_page={$string("returns")} />

                    <main className="account account--fixed mb-(--sass-spacing-single) medium:mx-auto medium:mb-0 medium:w-2/3 rounded-(--sass-radius-card) border-[0.8px] border-solid border-(--config-token-ink-border) bg-(--config-token-white) p-[12px] text-(--config-token-ink) shadow-[0_3px_5px_var(--config-token-ink-border)]">
                        <div className="account-body -mx-(--sass-spacing-gutter-half) flow-root w-auto max-w-none">
                            <section className="account-content float-left w-full px-(--sass-spacing-gutter-half)">
                                <$If
                                    test={$pointer("customer.returns")}
                                    $then={() => <AccountReturnsList returns={$pointer("customer.returns")} />}
                                    $else={() => <AlertAlertInfo $positionalHash={$lang($string("account.returns.none"))} />}
                                />
                            </section>
                        </div>
                    </main>
                </>
            ),
        }}
        layout="layout/base"
    />
);
