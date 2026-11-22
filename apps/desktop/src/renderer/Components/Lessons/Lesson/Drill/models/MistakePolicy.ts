export interface MistakePolicy<S> {
	readonly restart: (state: S) => S | null;
	readonly resumes: boolean;
}
