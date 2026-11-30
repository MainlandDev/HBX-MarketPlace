import AlertAlertError from "../../components/common/alert/alert-error.tsx";
import {$lang, $Lang, $Page, $string} from "@mainlanddev/hbx-bigcommerce";

export default () => (
    <$Page
        blocks={{
            page: () => (
                <section className="page -mx-(--sass-spacing-gutter-half) w-auto max-w-none flow-root">
                    <div className="page-content page-content--centered float-left w-full px-(--sass-spacing-gutter-half) medium:float-none medium:mx-auto medium:w-8/12">
                        <h1 className="page-heading mx-0 mt-0 mb-[12px] text-center text-[25px] font-normal text-black">
                            <$Lang keyName={$string("unavailable.hibernation_title")} />
                        </h1>
                        <AlertAlertError $positionalHash={$lang($string("unavailable.hibernation_message"))} />
                    </div>
                </section>
            ),
        }}
        layout="layout/base"
    />
);
