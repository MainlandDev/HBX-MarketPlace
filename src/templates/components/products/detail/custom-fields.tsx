"use server";
import type {PartialProps} from "@mainlanddev/hbx-bigcommerce";
import {$Each, $If, $pointer, $string, $unescaped} from "@mainlanddev/hbx-bigcommerce";

interface CustomField {
    name: string;
    value: string;
}

const NAME_CLASS = "productView-info-name clear-both float-left mr-(--sass-spacing-quarter) mb-(--sass-spacing-eighth) small:float-none small:font-(family-name:--sass-fontFamily-headings) small:text-(length:--config-fontSize-smallest) small:font-normal";
const VALUE_CLASS = "productView-info-value float-left mb-(--sass-spacing-quarter) small:float-none small:mb-(--sass-spacing-base)";
/** Live shows "Features" as pill badges and the merchant "__note" as a text block; other fields are hidden only inside the info list (`.cf-hidden`), so the custom-fields tab still lists them. */
const HIDDEN_CLASS = "cf-hidden";

export default (_props: PartialProps) => (
    <$Each
        list={$pointer<CustomField[]>("product.custom_fields")}
        $then={(field) => (
            <$If
                test={field.name}
                operator={$string("===")}
                rvalue={$string("Features")}
                $then={() => <></>}
                $else={() => (
                    <$If
                        test={field.name}
                        operator={$string("===")}
                        rvalue={$string("__note")}
                        $then={() => <dd className="productView-info-value float-none mb-(--sass-spacing-base) ml-0 text-[1rem] text-(--config-color-textBase) [&_img]:mb-(--sass-spacing-half) [&_img]:max-w-[160px]">{$unescaped(field.value)}</dd>}
                        $else={() => (
                            <$If
                                test={$pointer("../theme_settings.show_custom_fields_tabs")}
                                $then={() => (
                                    <>
                                        <dt className={`${NAME_CLASS} ${HIDDEN_CLASS}`}>{field.name}:</dt>
                                        <dd className={`${VALUE_CLASS} ${HIDDEN_CLASS}`}>{$unescaped(field.value)}</dd>
                                    </>
                                )}
                                $else={() => (
                                    <>
                                        <dt className={NAME_CLASS}>{field.name}:</dt>
                                        <dd className={VALUE_CLASS}>{$unescaped(field.value)}</dd>
                                    </>
                                )}
                            />
                        )}
                    />
                )}
            />
        )}
    />
);
