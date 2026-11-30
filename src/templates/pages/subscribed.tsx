import AlertAlertError from "../components/common/alert/alert-error.tsx";
import AlertAlertSuccess from "../components/common/alert/alert-success.tsx";
import {$If, $lang, $Lang, $Page, $pointer, $string} from "@mainlanddev/hbx-bigcommerce";

export default () => (
    <$Page
        blocks={{
            page: () => (
                <>
                    <section className="page -mx-(--sass-spacing-gutter-half) w-auto max-w-none flow-root">
                        <div className="page-content page-content--centered float-left w-full px-(--sass-spacing-gutter-half) medium:float-none medium:mx-auto medium:w-8/12">
                            <h1 className="page-heading mx-0 mt-0 mb-[12px] text-center text-[25px] font-normal text-black" tabIndex={0} role="status" aria-live="assertive">
                                <$If
                                    test={$pointer("subscription.error")}
                                    $then={() => <$Lang keyName={$string("newsletter.subscribed_heading_error")} />}
                                    $else={() => <$Lang keyName={$string("newsletter.subscribed_heading")} />}
                                />
                            </h1>

                            <$If
                                test={$pointer("subscription.error")}
                                $then={() => <AlertAlertError $positionalHash={$pointer("subscription.error")} />}
                                $else={() =>
                                    <AlertAlertSuccess $positionalHash={$lang($string("newsletter.subscribed_message"))} />
                                }
                            />
                        </div>
                    </section>

                    <script
                        dangerouslySetInnerHTML={{
                            __html: `
    const subscriptionStatusElement = document.querySelector('.page-content > .page-heading');
    if (subscriptionStatusElement) subscriptionStatusElement.focus();
`,
                        }}
                    />
                </>
            ),
        }}
        layout="layout/base"
    />
);
