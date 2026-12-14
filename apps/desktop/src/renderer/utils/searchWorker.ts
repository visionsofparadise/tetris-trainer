import { expose } from "comlink";
import { fitAfter } from "../logic/search/fit";
import { searchQuadReady } from "../logic/search/quad";

const searches = { quadReady: searchQuadReady, fitAfter };

export type WorkerSearches = typeof searches;

expose(searches);
