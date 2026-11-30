import type {ThemeSettingsObject} from "@mainlanddev/hbx-bigcommerce";
import PageRssFeed from "../components/page/rss_feed.tsx";
import Breadcrumbs from "../components/common/navigation/breadcrumbs.tsx";
import {
    $Each,
    $If,
    $Page,
    $pointer,
    $Replace,
    $region,
    $string,
    $unescaped,
    $Unless,
} from "@mainlanddev/hbx-bigcommerce";

interface SubPage {
    url: string;
    title: string;
}

interface FeedItem {
    url: string;
    title: string;
    content: string;
}

/** `{{{region name="…"}}}` */
const region = (name: string) => $unescaped($region({name: $string(name)}));

export default () => {
    const settings = $pointer<ThemeSettingsObject>("theme_settings");
    return (
        <$Page
            blocks={{
                page: () => (
                    <>
                        <Breadcrumbs breadcrumbs={$pointer("breadcrumbs")} />

                        <main className="page -mx-(--sass-spacing-gutter-half) w-auto max-w-none flow-root">
                            <$Unless
                                test={settings.hide_page_heading}
                                $then={() => <h1 className="page-heading mx-0 mt-0 mb-[12px] text-left text-[25px] font-normal text-black">{$pointer("page.title")}</h1>}
                            />
                            <$If
                                test={$pointer("page.sub_pages")}
                                $then={() => (
                                    <nav className="navBar navBar--sub [display:none] [:where(&)]:[display:flow-root] mb-[calc(var(--sass-spacing-single)*3)] text-center">
                                        <ul className="navBar-section [:where(&)]:list-none [:where(&)]:m-0 [:where(&)]:p-0 [:where(&)]:[display:flow-root] [:where(&>li)]:m-0 [:where(&>li)]:p-0 [:where(&_.navBar-item)]:[display:block] [:where(&_.navBar-action)]:[display:block] [:where([class~=navBar-section]+&)]:ml-(--sass-navBar-section-margin) account-navigation float-none [&_.navBar-item]:float-none [&_.navBar-item]:mx-(--sass-spacing-half) [&_.navBar-item]:my-0 medium:[&_.navBar-item]:[display:inline-block] medium:[&_.navBar-item.is-active]:border-b medium:[&_.navBar-item.is-active]:border-b-(--config-setting-color-textBase) medium:[&_.navBar-item.navBar-item--separate]:m-0 medium:[&_.navBar-item.navBar-item--separate]:border-l medium:[&_.navBar-item.navBar-item--separate]:border-l-(--config-setting-color-textSecondary) medium:[&_.navBar-item.navBar-item--separate]:pl-(--sass-spacing-half) [&_.navBar-item.is-active>.navBar-action]:text-(--config-color-greyDark)">
                                            <$Each
                                                list={$pointer<SubPage[]>("page.sub_pages")}
                                                $then={(sub) => (
                                                    <li className="navBar-item">
                                                        <a className="navBar-action p-0 text-(--config-color-textSecondary) text-(length:--sass-fontSize-base) no-underline hover:text-(--config-setting-color-textSecondary--hover)" href={sub.url}>
                                                            {sub.title}
                                                        </a>
                                                    </li>
                                                )}
                                            />
                                        </ul>
                                    </nav>
                                )}
                            />

                            {region("page_builder_content")}

                            <div className="page-content float-none w-full px-(--sass-spacing-gutter-half) text-[16px] [&_p]:text-[18px]">
                                <$Replace
                                    needle={$string("%%Syndicate%%")}
                                    haystack={$pointer<string>("page.content")}
                                    $then={() => <PageRssFeed />}
                                    $else={() => (
                                        <p>{$unescaped($pointer("page.content"))}</p>
                                    )}
                                />
                            </div>

                            <$If
                                test={$pointer("page.feed")}
                                $then={() => (
                                    <ul>
                                        <$Each
                                            list={$pointer<FeedItem[]>("page.feed")}
                                            $then={(item) => (
                                                <li>
                                                    <h6>
                                                        <a href={item.url} target="_blank">
                                                            {" "}{item.title}{" "}
                                                        </a>
                                                    </h6>
                                                    <p>{item.content}</p>
                                                </li>
                                            )}
                                        />
                                    </ul>
                                )}
                            />
                        </main>
                    </>
                ),
            }}
            layout="layout/base"
        />
    );
};
