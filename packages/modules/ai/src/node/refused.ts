// A request the caller got wrong, said in a sentence: answered as a 400, and not logged as the server's own failure.
export const refused = (problem: string) => Object.assign(new Error(problem), { status: 400 })
