"use server";
import type {PartialProps} from "@mainlanddev/hbx-bigcommerce";
import RequirenessMsg from "../../common/requireness-msg.tsx";
import {$If, $pointer, $raw} from "@mainlanddev/hbx-bigcommerce";
import {FormField, FormInput, FormLabel} from "../../../../server/formParts.tsx";

export default (_props: PartialProps) => (
    <FormField data-product-attribute="textarea">
        <FormLabel className="form-label--alternate form-label--inlineSmall mb-[0.78571rem] text-(length:--config-fontSize-smallest) font-(family-name:--sass-fontFamily-headings) [&_small]:float-none [&_small]:mt-[0.35714rem] [&_small]:ml-[0.35714rem] [&_small]:text-(--config-color-textSecondary) [&_small]:font-normal [&_small]:normal-case [&_small]:[font-size:inherit]" htmlFor={`attribute_textarea_${$pointer("id")}`}>
            {$pointer("display_name")}:{" "}
            <RequirenessMsg />
        </FormLabel>
        <FormInput
            tag="textarea"
            id={`attribute_textarea_${$pointer("id")}`}
            value={$pointer("prefill")}
            dangerouslyInlineAttributes={{
                attributes: `name="attribute[${$pointer("id")}]" ${$If({test: $pointer("required"), $then: () => "required"})} ${$If({test: $pointer("max_length"), $then: () => `${$raw('maxlength="')}${$pointer("max_length")}${$raw('"')}`})}`,
            }}
        />
    </FormField>
);
