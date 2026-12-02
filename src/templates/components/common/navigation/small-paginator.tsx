"use server";
import type {PartialProps} from "@mainlanddev/hbx-bigcommerce";
import {$If, $Each, $Lang, $lang, $pointer, $string} from "@mainlanddev/hbx-bigcommerce";
import {Icon} from "../../../../server/formParts.tsx";
import {PaginationItem, PaginationList} from "../../../../server/componentParts.tsx";

interface PageLink {
    link: string;
    number: string;
}

export default (_props: PartialProps) => (
    <div className="pagination" role="region" aria-label={$lang($string("common.pagination"))}>
        <PaginationList className="pagination-list--small relative flow-root text-[0px] mb-(--sass-spacing-single) text-center">
            <$If
                test={$pointer("previous")}
                $then={() => (
                    <PaginationItem className="pagination-item--previous absolute top-0 left-0 float-left inline-block border border-transparent leading-[1.5] text-(--config-color-textSecondary) [cursor:inherit] [&>a]:text-(--config-color-textLink) [&>a:hover]:text-(--config-color-textLink--hover) [&>a:hover_.icon>svg]:fill-(--config-color-textLink--hover)">
                        <a className="pagination-link px-[0.35714rem] py-0 no-underline [transition:all_0.2s_ease] hover:text-(--config-color-textSecondary--hover)" href={$pointer("previous")} data-faceted-search-facet={""}>
                            <Icon className="-mt-[2px] -ml-[12px] size-[20px]" aria-hidden="true">
                                <svg>
                                    <use href="#icon-chevron-left"></use>
                                </svg>
                            </Icon>
                            <$Lang keyName={$string("common.previous")} />
                        </a>
                    </PaginationItem>
                )}
            />

            <$If
                test={$pointer("links.length")}
                $then={() => (
                    <$Each
                        list={$pointer<PageLink[]>("links")}
                        $then={(page) => (
                            <PaginationItem className="inline-block border border-transparent leading-[1.5] text-(--config-color-textSecondary) [cursor:inherit]">
                                <a className="pagination-link px-[0.35714rem] py-0 no-underline [transition:all_0.2s_ease] hover:text-(--config-color-textSecondary--hover)" href={page.link}>
                                    {page.number}
                                </a>
                            </PaginationItem>
                        )}
                    />
                )}
            />

            <$If
                test={$pointer("next")}
                $then={() => (
                    <PaginationItem className="pagination-item--next absolute top-0 right-0 float-right inline-block border border-transparent leading-[1.5] text-(--config-color-textSecondary) [cursor:inherit] [&>a]:text-(--config-color-textLink) [&>a:hover]:text-(--config-color-textLink--hover) [&>a:hover_.icon>svg]:fill-(--config-color-textLink--hover)">
                        <a className="pagination-link px-[0.35714rem] py-0 no-underline [transition:all_0.2s_ease] hover:text-(--config-color-textSecondary--hover)" href={$pointer("next")} data-faceted-search-facet={""}>
                            <$Lang keyName={$string("common.next")} />
                            <Icon className="-mt-[2px] -mr-[12px] size-[20px]" aria-hidden="true">
                                <svg>
                                    <use href="#icon-chevron-right"></use>
                                </svg>
                            </Icon>
                        </a>
                    </PaginationItem>
                )}
            />
        </PaginationList>
    </div>
);
