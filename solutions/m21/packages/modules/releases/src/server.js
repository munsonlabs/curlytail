import { releasesRoutes } from './server/routes.js'

/** The releases module's server part: a library's releases, its channels and its deploys at `/api/releases/<library>`. */
export default {
  name: 'releases',
  routes: releasesRoutes,
}
