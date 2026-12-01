"use server";
import type {PartialProps} from "@mainlanddev/hbx-bigcommerce";
import {$Lang, $string} from "@mainlanddev/hbx-bigcommerce";
import {Button} from "../../../../server/formParts.tsx";
import {Modal} from "../../../../server/componentParts.tsx";

export default (_props: PartialProps) => (
    <Modal id="alert-modal" className="modal--alert modal--small left-1/2 top-1/2 m-0 max-h-[90%] min-h-[240px] max-w-[95%] overflow-hidden p-0 outline-none [transform:translate(-50%,-50%)] [&_.form-field]:relative rounded-(--sass-alert-modal-borderRadius) bg-(--sass-alert-modal-bgColor) px-[20px] pt-[40px] pb-[20px] text-center [font-family:var(--sass-fontFamily-sans)]" data-reveal={""} data-prevent-quick-search-close={""}>
        <div className="alert-icon relative mx-auto mt-[1.25em] mb-[1.875em] box-content h-[5em] w-[5em] cursor-default select-none justify-center rounded-[50%] border-[0.25em] border-solid [font-family:inherit] leading-[5em] [&:not([style*=none])]:flex error-icon border-[#f27474] text-[#f27474] [animation:animate-icon_0.5s]">
            <span className="icon-content relative grow [animation:animate-icon-content_0.5s]">
                <span className="line line-left absolute top-[2.3125em] left-[1.0625em] [display:block] h-[0.3125em] w-[2.9375em] rounded-[0.125em] bg-[#f27474] [transform:rotate(45deg)]"></span>
                <span className="line line-right absolute top-[2.3125em] right-[1em] [display:block] h-[0.3125em] w-[2.9375em] rounded-[0.125em] bg-[#f27474] [transform:rotate(-45deg)]"></span>
            </span>
        </div>

        <div className="alert-icon relative mx-auto mt-[1.25em] mb-[1.875em] box-content h-[5em] w-[5em] cursor-default select-none justify-center rounded-[50%] border-[0.25em] border-solid [font-family:inherit] leading-[5em] [&:not([style*=none])]:flex warning-icon border-[#facea8] text-[#f8bb86] [animation:animate-icon_0.5s]">
            <div className="icon-content flex items-center text-[3.75em] [animation:animate-icon-content_0.5s]">!</div>
        </div>

        <div className="modal-content text-(--config-color-textBase) text-[length:var(--sass-alert-font-bodySize)]"></div>

        <div className="button-container mt-[25px] [&_.confirm]:border-(--config-buttonStyle-primary-backgroundColor) [&_.confirm]:bg-(--config-buttonStyle-primary-backgroundColor) [&_.confirm]:text-(--config-buttonStyle-primary-color) [&_.confirm:focus]:border-(--config-buttonStyle-primary-backgroundColorHover) [&_.confirm:focus]:bg-(--config-buttonStyle-primary-backgroundColorHover) [&_.confirm:focus]:text-(--config-buttonStyle-primary-colorHover) [&_.confirm:hover]:border-(--config-buttonStyle-primary-backgroundColorHover) [&_.confirm:hover]:bg-(--config-buttonStyle-primary-backgroundColorHover) [&_.confirm:hover]:text-(--config-buttonStyle-primary-colorHover) [&_.confirm:active]:border-(--config-buttonStyle-primary-backgroundColorActive) [&_.confirm:active]:bg-(--config-buttonStyle-primary-backgroundColorActive) [&_.confirm:active]:text-(--config-buttonStyle-primary-colorActive)">
            <Button type="button" className="confirm" data-reveal-close={""}>
                <$Lang keyName={$string("common.ok")} />
            </Button>
            <Button type="button" className="cancel" data-reveal-close={""}>
                <$Lang keyName={$string("common.cancel")} />
            </Button>
        </div>
    </Modal>
);
