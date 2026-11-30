"use server";
import FacetedSearchSelectedFacets from "./selected-facets.tsx";
import type {PartialProps} from "@mainlanddev/hbx-bigcommerce";
import {$Any, $boolean, $Each, $If, $join, $Lang, $lang, $number, $pluck, $pointer, $string, $toLowerCase, $unescaped, $dynamicComponent} from "@mainlanddev/hbx-bigcommerce";
import {Icon} from "../../../server/formParts.tsx";

interface Facet {
    title: string;
    visible: boolean;
}

export default (_props: PartialProps) => (
    <div id="facetedSearch" className="facetedSearch sidebarBlock [[class~=sidebarBlock]+&]:mt-(--sass-spacing-single-third) [[class~=sidebarBlock]+&]:border-t [[class~=sidebarBlock]+&]:border-(--config-container-border-global-color-base) [[class~=sidebarBlock]+&]:pt-(--sass-spacing-single-third)" role="region" aria-label={$lang($string("search.faceted.label"))}>
        <FacetedSearchSelectedFacets $positionalHash={$pointer("selected")} />

        <a href="#facetedSearch-navList" role="button" className="facetedSearch-toggle toggleLink mx-auto mb-(--sass-facetedSearch-toggle-verticalSpacing) w-full max-w-(--sass-layout-widthMax) flow-root rounded-(--sass-facetedSearch-toggle-borderRadius) border-(length:--sass-facetedSearch-toggle-borderWidth) border-solid border-(--sass-accordion-borderColor) p-(--sass-facetedSearch-toggle-padding) [display:block] is-open:mb-0 is-open:rounded-b-none medium:[display:none] text-(--config-setting-color-textSecondary) hover:text-(--config-setting-color-textSecondary--hover)" data-collapsible={""}>
            <span className="facetedSearch-toggle-text float-left w-7/12 p-0 text-left font-normal [display:block]">
                <$If
                    test={$pointer("facets.length")}
                    operator={$string(">")}
                    rvalue={$number(2)}
                    $then={() => (
                        <>
                            <$Lang keyName={$string("search.faceted.browse-by")} />{" "}
                            {$join($pluck($pointer<Facet[]>("facets"), $string("title")), $string(", "), {limit: $number(2)})}
                            {" & "}
                            {$toLowerCase($lang($string("search.faceted.more")))}
                        </>
                    )}
                    $else={() => (
                        <>
                            <$Lang keyName={$string("search.faceted.browse-by")} />{" "}
                            {$join($pluck($pointer<Facet[]>("facets"), $string("title")), $string(", "), {lastSeparator: $string(" & ")})}
                        </>
                    )}
                />
            </span>{" "}

            <span className="facetedSearch-toggle-indicator float-left w-5/12 p-0 text-right font-bold [display:block]">
                <span className="toggleLink-text toggleLink-text--on text-(length:--config-fontSize-smallest) font-normal [display:none] [[class~=toggleLink][class~=is-open]_&]:[display:inline-block]">
                    <$Lang keyName={$string("search.faceted.hide-filters")} />{" "}

                    <Icon aria-hidden="true">
                        <svg>
                            <use href="#icon-keyboard-arrow-up" />
                        </svg>
                    </Icon>
                </span>{" "}

                <span className="toggleLink-text toggleLink-text--off text-(length:--config-fontSize-smallest) font-normal [display:inline-block] [[class~=toggleLink][class~=is-open]_&]:[display:none]">
                    <$Lang keyName={$string("search.faceted.show-filters")} />{" "}

                    <Icon aria-hidden="true">
                        <svg>
                            <use href="#icon-keyboard-arrow-down" />
                        </svg>
                    </Icon>
                </span>
            </span>
        </a>

        <$Any
            list={$pointer<Facet[]>("facets")}
            predicate={{visible: $boolean(true)}}
            $then={() => (
                <div id="facetedSearch-navList" className="facetedSearch-navList [display:none] is-open:[display:block] medium:[display:block]">
                    <div className="accordion accordion--navList [:where(&)]:[display:flow-root] [:where(&)]:[margin:var(--sass-accordion-margin)] [:where(&)]:border [:where(&)]:border-solid [:where(&)]:border-(--config-container-border-global-color-base) [:where(&_.accordion-content)]:[display:none] [&_.accordion-content.is-open]:[display:block] rounded-[4px] [[class~=facetedSearch-navList][class~=is-open]_&]:rounded-t-none shadow-none medium:border-0 medium:[[class~=sidebarBlock]+&]:mt-(--sass-accordion-navList-spacing) [&_.navList]:mb-0 [&_.accordion-content]:border-0 [&_.accordion-content]:p-(--sass-accordion-navList-padding) medium:[&_.accordion-content]:p-0 [&_.accordion-content_.form:only-child]:mb-0">
                        <$Each
                            list={$pointer<Facet[]>("facets")}
                            $then={(facet) => (
                                <$If
                                    test={facet.visible}
                                    $then={() => $unescaped($dynamicComponent($string("components/faceted-search/facets")))}
                                />
                            )}
                        />
                    </div>

                    <div className="blocker absolute inset-0 z-(--sass-zIndex-highest) bg-(--config-body-bg)/50" style={{display: "none"}}></div>
                </div>
            )}
        />
    </div>
);
