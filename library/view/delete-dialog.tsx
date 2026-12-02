"use strict";

import "adaptive-extender/web";
import { type ReactElement, type RefObject } from "react";

//#region Delete dialog
export interface DeleteDialogProps {
	ref: RefObject<HTMLDialogElement | null>;
	count: number;
	onConfirm(): void;
}

export function DeleteDialog({ ref, count, onConfirm }: DeleteDialogProps): ReactElement {
	const close = (dialog: HTMLDialogElement): void => {
		if (dialog.returnValue !== "delete") return;
		onConfirm();
	};

	return (
		<dialog ref={ref} id="delete-sheets" className="pop-up layer rounded" closedby="any" aria-labelledby="delete-title" onClose={(event) => close(event.currentTarget)}>
			<div className="container flex column with-gap with-padding large-padding">
				<form method="dialog" className="contents">
					<h3 id="delete-title">{`Delete ${count} sheet(s)?`}</h3>
					<p className="description">They cannot be restored. Download them first to keep a copy.</p>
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
