"use server";
import type {PartialProps} from "@mainlanddev/hbx-bigcommerce";
import {$Each, $If, $Lang, $lang, $pointer, $string} from "@mainlanddev/hbx-bigcommerce";
import {Button, Icon} from "../../../../server/formParts.tsx";

interface Wishlist {
    name: string;
    add_url: string;
    num_items: string;
}

export default (_props: PartialProps) => (
    <form action={$pointer("product.add_to_wishlist_url")} className="form form-wishlist form-action relative small:float-left small:px-[10px] small:py-0 small:w-1/2 medium:p-0 medium:w-auto large:[display:inline-block] large:mt-[1rem] [&_.button]:w-full medium:[&_.button]:w-auto large:[&_.button]:mr-(--sass-spacing-half) [:where(&)]:[margin:var(--sass-form-margin)]" data-wishlist-add={""} method="post">
        <Button aria-controls="wishlist-dropdown" aria-expanded="false" tag="a" className="dropdown-menu-button w-full is-open:rounded-b-none focus:z-(--sass-zIndex-lower) [&_.icon]:float-right [&_.icon]:ml-[10px]" data-dropdown="wishlist-dropdown" href="#">
            <span>
                <$Lang keyName={$string("account.wishlists.add_item")} />
            </span>
            <Icon aria-hidden="true">
                <svg>
                    <use href="#icon-chevron-down" />
                </svg>
            </Icon>
        </Button>
        <ul aria-hidden="true" className="dropdown-menu z-(--sass-zIndex-lowest) is-open:[display:block] is-open:left-auto is-open:w-full is-open:max-w-none is-open:bg-transparent small:is-open:pr-[20px] medium:is-open:pr-0 large:is-open:pr-[11px] is-open:focus:outline-none [&_.button:focus]:z-(--sass-zIndex-lowest) [&.is-loading_.loadingOverlay]:[background:none] [&.is-loading_.loadingOverlay]:relative [&.is-loading_.loadingOverlay]:px-0 [&.is-loading_.loadingOverlay]:py-[calc(var(--sass-spacing-double)+var(--sass-spacing-single))] [&.is-open_[data-wishlist]]:[border-top:0] [&.is-open_[data-wishlist]]:mb-0 [&.is-open_[data-wishlist]]:w-full [&.is-open_.button]:w-full [&.is-open_.button]:rounded-t-none [&.is-open_.button]:bg-(--config-setting-dropdown--wishList-backgroundColor) [&.is-open_.button--has-items]:font-bold [&.is-open_li:not(:last-child)_.button]:[border-top:0] [&.is-open_li:not(:last-child)_.button]:[border-bottom:0] [&.is-open_li:not(:last-child)_.button]:rounded-none [&.is-open_li:not(:last-child)_.button]:mb-0 [:where(&)]:[list-style:var(--sass-f-dropdown-list-style)] [:where(&)]:ml-0 [:where(&)]:absolute [:where(&)]:[background:var(--config-color-greyLightest)] [:where(&)]:text-(length:--sass-fontSize-base) [:where(&)]:h-(--sass-f-dropdown-height) [:where(&)]:w-full [:where(&)]:z-[89] [:where(&)]:max-w-(--sass-f-dropdown-max-width) [:where(&:not([style*=display]))]:[display:none] [:where(&:not([style*=left]))]:-left-[9999px] [&.open]:[display:block] [:where(&>*:first-child)]:mt-0 [:where(&>*:last-child)]:mb-0" data-dropdown-content={""} id="wishlist-dropdown">
            <$If
                test={$pointer("customer.wishlists")}
                $then={() => (
                    <$Each
                        list={$pointer<Wishlist[]>("customer.wishlists")}
                        $then={(wishlist) => (
                            <li>
                                <Button
                                    tag="input"
                                    className={$If({test: $pointer("this.num_items"), operator: $string("!=="), rvalue: $string("0"), $then: () => "button--has-items"})}
                                    dangerouslyInlineAttributes={{attributes: `formaction="${wishlist.add_url}&product_id=${$pointer("../product.id")}"`}}
                                    type="submit"
                                    value={wishlist.name}
                                />
                            </li>
                        )}
                    />
                )}
                $else={() => (
                    <li>
                        <Button tag="input" type="submit" value={$lang($string("account.wishlists.add_to_default"))} />
                    </li>
                )}
            />
            <li>
                <Button
                    data-wishlist={""}
                    tag="a"
                    dangerouslyInlineAttributes={{attributes: `href="/wishlist.php?action=addwishlist&product_id=${$pointer("product.id")}"`}}
                >
                    <$Lang keyName={$string("account.wishlists.create_new")} />
                </Button>
            </li>
        </ul>
    </form>
);
