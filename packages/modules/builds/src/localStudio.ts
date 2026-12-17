// A studio on the machine the build ran on: readers elsewhere would get nothing from it.
const LOCAL = /^https?:\/\/(?:localhost|[\w-]+\.localhost|127(?:\.\d{1,3}){3}|0\.0\.0\.0|\[::1?\])(?::\d+)?(?:\/|$)/i

export const isLocalStudio = (studio: string | undefined): boolean => LOCAL.test(studio ?? '')
