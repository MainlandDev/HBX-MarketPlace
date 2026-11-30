import AccountNavigation from "../../components/account/navigation.tsx";
import AccountAddressList from "../../components/account/address-list.tsx";
import Breadcrumbs from "../../components/common/navigation/breadcrumbs.tsx";
import AlertAlertError from "../../components/common/alert/alert-error.tsx";
import AlertAlertSuccess from "../../components/common/alert/alert-success.tsx";
import {$If, $Lang, $Page, $pointer, $string} from "@mainlanddev/hbx-bigcommerce";

export default () => (
    <$Page
        blocks={{
            page: () => (
                <>
                    <Breadcrumbs breadcrumbs={$pointer("breadcrumbs")} />
                    <h1 className="page-heading mx-0 mt-0 mb-(--sass-spacing-double) text-center">
                        <$Lang keyName={$string("account.addresses.heading")} />
                    </h1>
                    <AccountNavigation account_page={$string("addresses")} />

                    <div className="account account--fixedLarge mb-(--sass-spacing-single) medium:mx-auto medium:mb-0 medium:w-3/4 rounded-(--sass-radius-card) border-[0.8px] border-solid border-(--config-token-ink-border) bg-(--config-token-white) p-[12px] text-(--config-token-ink) shadow-[0_3px_5px_var(--config-token-ink-border)]">
                        <div className="account-body -mx-(--sass-spacing-gutter-half) flow-root w-auto max-w-none">
                            <$If
                                test={$pointer("customer.error")}
                                $then={() => <AlertAlertError $positionalHash={$pointer("customer.error")} />}
                            />
                            <$If
                                test={$pointer("customer.success")}
                                $then={() => <AlertAlertSuccess $positionalHash={$pointer("customer.success")} />}
                            />
                            <section className="account-content float-left w-full px-(--sass-spacing-gutter-half)"><AccountAddressList /></section>
                        </div>
                    </div>
                </>
            ),
        }}
        layout="layout/base"
    />
);
