"use strict";

import "adaptive-extender/web";
import { Enum } from "adaptive-extender/web";
import { type ReactElement, type RefObject, type SyntheticEvent, useReducer, useRef } from "react";
import { Scheme } from "../models/settings.js";
import { type SettingsService } from "../services/settings-service.js";
import { OptionToggle } from "./option-toggle.js";

//#region Settings app
export interface SettingsAppProps {
	settings: SettingsService;
}

export function SettingsApp({ settings }: SettingsAppProps): ReactElement {
	const [, refresh] = useReducer((version: number) => version + 1, 0);
	const refDialog: RefObject<HTMLDialogElement | null> = useRef(null);
	const { content } = settings;

	const update = async (): Promise<void> => {
		refresh();
		try {
			await settings.save();
		} catch (reason) {
			window.alert(Error.from(reason).message);
		}
	};

	const rescheme = (value: string): void => {
		content.scheme = Enum.Of(Scheme).import(value, "scheme");
		content.apply();
		void update();
	};

	const ask = (): void => {
		const dialogReset = refDialog.current;
		if (dialogReset === null) return;
		dialogReset.returnValue = String.empty;
		dialogReset.showModal();
	};

	const reset = (event: SyntheticEvent<HTMLDialogElement>): void => {
		if (event.currentTarget.returnValue !== "reset") return;
		settings.reset();
		settings.content.apply();
		refresh();
	};

	return (
		<>
			<header className="layer rounded in-top">
				<a id="return" href="../library/" className="with-padding flex alt-center with-gap" title="Return">
					<span className="icon with-padding small-padding">Return</span>
				</a>
				<h3>Settings</h3>
			</header>
			<main className="with-padding flex column with-block-gap">
				<section className="layer rounded with-padding large-padding flex column">
					<h2>View</h2>
					<section className="option">
						<h4 className="title">Theme</h4>
						<span className="definition description">Overall appearance and style of the interface.</span>
						<select id="scheme" className="value depth rounded with-padding" value={content.scheme} onChange={(event) => rescheme(event.currentTarget.value)}>
							<option value={Scheme.system}>System</option>
							<option value={Scheme.light}>Light</option>
							<option value={Scheme.dark}>Dark</option>
						</select>
					</section>
				</section>
				<section className="layer rounded with-padding large-padding flex column">
					<h2>Search</h2>
					<OptionToggle id="skipping" title="Skip words" definition="Other words may stand between the typed ones; otherwise the typed text must match as one phrase." checked={content.skipping} onToggle={(checked) => { content.skipping = checked; void update(); }} />
					<OptionToggle id="tolerant" title="Typo tolerance" definition="Tolerates typos: more of them in longer words." checked={content.tolerant} onToggle={(checked) => { content.tolerant = checked; void update(); }} />
					<OptionToggle id="answers" title="Search answers" definition="Also finds the typed text in the answers; slower on large sheets." checked={content.answers} onToggle={(checked) => { content.answers = checked; void update(); }} />
					<OptionToggle id="sensitive" title="Case sensitive" definition="Distinguishes uppercase and lowercase letters." checked={content.sensitive} onToggle={(checked) => { content.sensitive = checked; void update(); }} />
					<OptionToggle id="accents" title="Accent sensitive" definition="Distinguishes letters with accents, such as é and e." checked={content.accents} onToggle={(checked) => { content.accents = checked; void update(); }} />
					<OptionToggle id="incorrect" title="Incorrect answers" definition="Shows the incorrect answers next to the correct ones." checked={content.incorrect} onToggle={(checked) => { content.incorrect = checked; void update(); }} />
				</section>
				<section className="layer rounded with-padding large-padding flex column">
					<h2>Advanced</h2>
					<section className="option">
						<h4 className="title">Reset settings</h4>
						<span className="definition description">Reverting all configurations to their default states.</span>
						<button id="reset" type="button" className="value rounded depth warn with-padding flex alt-center with-gap" title="Reset settings" onClick={ask}>
							<span className="icon in-line">Reset</span>
							<span>Reset</span>
						</button>
					</section>
				</section>
				<p className="description">Special thanks to <a href="https://e-learning.ysu.am/" target="_blank" rel="noopener">e-learning.ysu.am</a></p>
			</main>
			<dialog id="reset-settings" ref={refDialog} className="pop-up layer rounded" closedby="any" aria-labelledby="reset-title" onClose={reset}>
				<div className="container flex column with-gap with-padding large-padding">
					<form method="dialog" className="contents">
						<h3 id="reset-title">Reset settings?</h3>
						<p className="description">Every setting goes back to its default.</p>
						<footer className="flex with-gap">
							<button type="submit" value="cancel" className="depth rounded with-padding" autoFocus>Cancel</button>
							<button type="submit" value="reset" className="depth rounded warn with-padding">Reset</button>
						</footer>
					</form>
				</div>
			</dialog>
		</>
	);
}
//#endregion
