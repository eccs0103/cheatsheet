"use strict";

import "adaptive-extender/web";
import { URI } from "adaptive-extender/web";
import { type ReactElement, type RefObject, useRef, useState } from "react";
import { type Summary } from "../models/summary.js";
import { type LibraryService } from "../services/library-service.js";
import { DeleteDialog } from "./delete-dialog.js";
import { FileDownload } from "./file-download.js";

//#region Actions bar
export interface ActionsBarProps {
	library: LibraryService;
	selected: readonly Summary[];
	onAdd(): void;
	onChange(): void;
}

export function ActionsBar({ library, selected, onAdd, onChange }: ActionsBarProps): ReactElement {
	const probe = new File(["{}"], "sheet.json", { type: "application/json" });
	const supported = "canShare" in navigator && navigator.canShare({ files: [probe] });
	const [refused, setRefused] = useState<boolean>(false);
	const refDelete: RefObject<HTMLDialogElement | null> = useRef(null);

	const edit = (): void => {
		const [entry] = selected;
		location.assign(entry.editor);
	};

	const download = async (): Promise<void> => {
		try {
			FileDownload.save(await library.files(selected));
		} catch (reason) {
			window.alert(Error.from(reason).message);
		}
	};

	const share = async (): Promise<void> => {
		const uri = new URI("../library/", location.href);
		try {
			const shared = await library.files(selected);
			await navigator.share({ files: shared, text: `Sharing ${shared.length} sheet(s) with you. Add them in ${uri}.`, url: uri.href });
		} catch (reason) {
			const error = Error.from(reason);
			if (error.name === "AbortError") return;
			if (error.name === "NotAllowedError") {
				setRefused(true);
				return;
			}
			window.alert(error.message);
		}
	};

	const ask = (): void => {
		const dialogDelete = refDelete.current;
		if (dialogDelete === null) return;
		dialogDelete.returnValue = String.empty;
		dialogDelete.showModal();
	};

	const remove = async (): Promise<void> => {
		try {
			await library.remove(new Set(selected.map(entry => entry.id)));
		} catch (reason) {
			window.alert(Error.from(reason).message);
		} finally {
			onChange();
		}
	};

	return (
		<>
			<footer className="layer rounded in-bottom">
				<button id="open-add" type="button" className="with-padding flex column center" title="Add sheet" onClick={onAdd}>
					<span className="icon with-padding small-padding">Add</span>
					<span className="font-smaller-3">Add sheet</span>
				</button>
				<button id="edit" type="button" className="with-padding flex column center" title="Edit selection" disabled={selected.length !== 1} onClick={edit}>
					<span className="icon with-padding small-padding">Edit</span>
					<span className="font-smaller-3">Edit</span>
				</button>
				<button id="download" type="button" className="with-padding flex column center" title="Download selection" disabled={selected.length === 0} onClick={() => void download()}>
					<span className="icon with-padding small-padding">Download</span>
					<span className="font-smaller-3">Download</span>
				</button>
				<button id="share" type="button" className="with-padding flex column center" title="Share selection" disabled={selected.length === 0 || !supported} onClick={() => void share()}>
					<span className="icon with-padding small-padding">Share</span>
					<span className="font-smaller-3">Share</span>
				</button>
				<button id="delete" type="button" className="alert with-padding flex column center" title="Delete selection" disabled={selected.length === 0} onClick={ask}>
					<span className="icon with-padding small-padding">Delete</span>
					<span className="font-smaller-3">Delete</span>
				</button>
				<p id="share-hint" className="description with-padding" hidden={supported && !refused}>Your browser can't share .json files. Download the sheets and send them yourself.</p>
			</footer>
			<DeleteDialog ref={refDelete} count={selected.length} onConfirm={() => void remove()} />
		</>
	);
}
//#endregion
