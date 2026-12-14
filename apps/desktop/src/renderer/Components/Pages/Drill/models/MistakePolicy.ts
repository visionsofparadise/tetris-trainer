export interface MistakePolicy<S> {
	readonly restart: (state: S) => S | null;
	readonly reset: (state: S) => S;
	readonly resumes: boolean;
}
