import { useEffect, useId, useRef, useState } from "react";
import { Mail, Undo2, X } from "lucide-react";
import { supportEmail } from "../../../shared/support";
import { buildReturnEmail, returnItemLabel } from "../returnEmail";

function ReturnRequest({ order }) {
    const [open, setOpen] = useState(false);
    if (order.status !== "DELIVERED") return null;

    return (
        <>
            <button type="button" className="button" aria-haspopup="dialog" onClick={() => setOpen(true)}>
                <Undo2 size={17} aria-hidden="true" />
                Request return
            </button>
            {open && <ReturnDialog order={order} onClose={() => setOpen(false)} />}
        </>
    );
}

function ReturnDialog({ order, onClose }) {
    const dialog = useRef(null);
    const titleId = useId();
    const items = order.items ?? [];
    const [quantities, setQuantities] = useState(() =>
        Object.fromEntries(items.map(item => [item.id, item.quantity]))
    );
    const [reason, setReason] = useState("");
    const returning = items
        .filter(item => quantities[item.id] > 0)
        .map(item => ({ ...item, quantity: quantities[item.id] }));
    const email = buildReturnEmail(order, returning, reason);
    const canEmail = !items.length || returning.length > 0;

    useEffect(() => {
        if (!dialog.current.open) dialog.current.showModal();
    }, []);

    function setQuantity(id, quantity) {
        setQuantities(current => ({ ...current, [id]: quantity }));
    }

    return (
        <dialog ref={dialog} className="return-dialog" aria-labelledby={titleId} onClose={onClose}>
            <header>
                <div>
                    <h2 id={titleId}>Request a return</h2>
                    <p>Order #{order.order_number}</p>
                </div>
                <button type="button" aria-label="Close" onClick={() => dialog.current.close()}>
                    <X size={20} aria-hidden="true" />
                </button>
            </header>

            <section className="return-conditions">
                <h3>Return conditions</h3>
                <p>
                    You can request a return or size exchange after delivery.
                    If an item arrived damaged, was incorrect or differed from its
                    description, please describe the issue. Support will review
                    your request and email you the next steps.
                </p>
            </section>

            {items.length > 0 && (
                <fieldset>
                    <legend>Items to return</legend>
                    {items.map(item => (
                        <div key={item.id} className="return-item">
                            <label>
                                {items.length > 1 && (
                                    <input
                                        type="checkbox"
                                        checked={quantities[item.id] > 0}
                                        onChange={event => setQuantity(item.id, event.target.checked ? item.quantity : 0)}
                                    />
                                )}
                                {returnItemLabel(item)}
                            </label>
                            {item.quantity > 1 ? (
                                <select
                                    aria-label={`Return quantity for ${returnItemLabel(item)}`}
                                    disabled={!quantities[item.id]}
                                    value={quantities[item.id] || item.quantity}
                                    onChange={event => setQuantity(item.id, Number(event.target.value))}
                                >
                                    {Array.from({ length: item.quantity }, (_, i) => (
                                        <option key={i} value={i + 1}>Qty {i + 1}</option>
                                    ))}
                                </select>
                            ) : (
                                <span>Qty 1</span>
                            )}
                        </div>
                    ))}
                    {!canEmail && <p role="status">Select at least one item to return.</p>}
                </fieldset>
            )}

            <label className="return-reason">
                Reason for return
                <textarea
                    rows={2}
                    maxLength={300}
                    placeholder="Describe the issue here or in your email"
                    value={reason}
                    onChange={event => setReason(event.target.value)}
                />
            </label>

            <p className="return-help">
                {items.length === 0 && "Add the item name and quantity to your email. "}
                Review the draft and send it from your email app to {supportEmail}.
            </p>
            {canEmail ? (
                <>
                    <a href={email.href} className="button button--primary">
                        <Mail size={17} aria-hidden="true" /> Open email app
                    </a>
                    <details>
                        <summary>Email app didn’t open?</summary>
                        <p>Copy these details into an email to {supportEmail}.</p>
                        <strong>{email.subject}</strong>
                        <p>{email.body}</p>
                    </details>
                </>
            ) : (
                <button type="button" className="button button--primary" disabled>Open email app</button>
            )}
        </dialog>
    );
}

export default ReturnRequest;
