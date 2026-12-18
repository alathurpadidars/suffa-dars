// The public free classes: GET /v1/classes?access=free and GET /v1/classes/{classId}.
// Both are still PROPOSED in packages/contracts/src/catalogue.ts, and the API does not
// serve them yet. While this is false, the website asks for neither and links to neither:
// - a free course page says its first lesson is being prepared, with no list to load;
// - its "All free classes" link is left out;
// - /free-classes says no free class is published yet;
// - /classes/{classId} is "Page not found" (HTTP 404).
// The pages, queries and cards stay as they are. Set this to true once the API serves
// both endpoints, and test the pages against it (docs/run-on-your-laptop.md).
export const FREE_CLASSES_LIVE: boolean = false;
