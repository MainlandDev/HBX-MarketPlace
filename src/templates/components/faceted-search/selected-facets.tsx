"use server";
import type {PartialProps} from "@mainlanddev/hbx-bigcommerce";
import {$Each, $If, $Lang, $lang, $pointer, $string, $sanitize, $unescaped} from "@mainlanddev/hbx-bigcommerce";
import {Icon} from "../../../server/formParts.tsx";

interface SelectedFacet {
    url: string;
    title: string;
}

export default (_props: PartialProps) => (
    <div className="facetedSearch-refineFilters sidebarBlock [display:none] medium:[display:block] [[class~=sidebarBlock]+&]:mt-(--sass-spacing-single-third) [[class~=sidebarBlock]+&]:border-t [[class~=sidebarBlock]+&]:border-(--config-container-border-global-color-base) [[class~=sidebarBlock]+&]:pt-(--sass-spacing-single-third)" role="region" aria-label={$lang($string("search.faceted.selected.facet-label"))}>
        <h2 className="sidebarBlock-heading -mx-(--sass-spacing-single) -mt-(--sass-spacing-single) mb-(--sass-spacing-single) rounded-t-(--sass-radius-card) bg-(--config-token-ink-border) px-(--sass-spacing-single) py-(--sass-spacing-half) text-[13px] font-bold uppercase text-(--config-token-ink)">
            <$Lang keyName={$string("search.faceted.selected.title")} />
        </h2>

        <$If
            test={$pointer("items")}
            $then={() => (
                <ul className="inlineList inlineList--labels [:where(&)]:list-none [:where(&)]:mt-0 [:where(&)]:mr-0 [:where(&)]:p-0 [:where(&>li)]:float-left [:where(&>li)]:[display:block] [:where(&>li)]:list-none [:where(&>li>*)]:[display:block] flow-root overflow-visible mb-0 -ml-(--sass-spacing-half) [&>li]:mb-(--sass-spacing-half) [&>li]:ml-(--sass-spacing-half)">
                    <$Each
                        list={$pointer<SelectedFacet[]>("items")}
                        $then={(item) => (
                            <li>
                                <a href={item.url} className="facetLabel rounded-(--sass-facetLabel-borderRadius) bg-(--sass-facetLabel-backgroundColor) py-(--sass-spacing-eighth) pr-(--sass-spacing-third) pl-[calc(var(--sass-spacing-third)+var(--sass-spacing-eighth))] no-underline" rel="nofollow" data-faceted-search-facet={""}>
                                    <$If
                                        test={$pointer("facet")}
                                        operator={$string("===")}
                                        rvalue={$string("rating")}
                                        $then={() => (
                                            <>
                                                <$Lang keyName={$string("search.faceted.selected.rating-label")} rating={$pointer<number>("title")} />
                                            </>
                                        )}
                                        $else={() => (
                                            <>
                                                {$unescaped($sanitize(item.title))}
                                            </>
                                        )}
                                    />{" "}
                                    <Icon tag="svg" className="relative -top-px inline-block size-[12px] fill-(--sass-facetLabel-removeIcon-color)">
                                        <use href="#icon-close" />
                                    </Icon>
                                </a>
                            </li>
                        )}
                    />
                </ul>
            )}
            $else={() => (
                <p>
                    <$Lang keyName={$string("search.faceted.selected.no-filters")} />
                </p>
            )}
        />

        <$If
            test={$pointer("remove_all_url")}
            $then={() => (
                <a href={$pointer("remove_all_url")} data-faceted-search-facet={""}>
                    <$Lang keyName={$string("search.faceted.selected.clear-all")} />
                </a>
            )}
        />
    </div>
);
