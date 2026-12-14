import type { RouteRule } from "./targets";

const RULE_NAMES: ReadonlyArray<readonly [string, ReadonlyArray<RouteRule>]> = [
	["Two steps", ["drop", "taps", "turn"]],
	["DAS to the wall", ["das"]],
	["Never three taps", ["tap-back"]],
	["The gap rule", ["gap", "flush"]],
	["Rotate toward travel", ["toward-travel"]],
	["Two verticals", ["verticals"]],
	["South", ["south"]],
	["Ties", ["any-order"]],
];

export const ruleNames = (rules: ReadonlyArray<RouteRule>): Array<string> =>
	RULE_NAMES.filter(([, named]) => named.some((rule) => rules.includes(rule))).map(([name]) => name);
