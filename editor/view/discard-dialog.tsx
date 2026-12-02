"use strict";

import "adaptive-extender/web";
import { type ReactElement, type RefObject } from "react";

//#region Discard dialog
export interface Removal {
	(): void;
}

export interface DiscardDialogProps {
	ref: RefObject<HTMLDialogElement | null>;
	subject: string;
	onConfirm(): void;
}

export function DiscardDialog({ ref, subject, onConfirm }: DiscardDialogProps): ReactElement {
	const close = (dialog: HTMLDialogElement): void => {
		if (dialog.returnValue !== "delete") return;
		onConfirm();
	};

	return (
		<dialog ref={ref} id="discard" className="pop-up layer rounded" closedby="any" aria-labelledby="discard-title" onClose={(event) => close(event.currentTarget)}>
			<div className="container flex column with-gap with-padding large-padding">
				<form method="dialog" className="contents">
					<h3 id="discard-title">{`Delete this ${subject}?`}</h3>
					<p className="description">It cannot be restored.</p>
					<footer className="flex with-gap">
						<button type="submit" value="cancel" className="depth rounded with-padding" autoFocus>Cancel</button>
						<button type="submit" value="delete" className="depth rounded alert with-padding">Delete</button>
					</footer>
				</form>
			</div>
		</dialog>
	);
}
//#endregion
