import { bodyOf, knownLibrary, ServerError } from '@curlytail/sdk/server'
import { describedReleases } from './described.js'
import { CHANNELS, deploying } from './deploying.js'
import { publishProblem } from './publication.js'
import { releaseStore } from './releases.js'

function wholeNumber(value, what) {
  const number = Number(value)
  if (!Number.isInteger(number) || number < 1) throw new ServerError(`${what} is a number from 1 up.`)
  return number
}

/** `/api/releases/<library>`: its releases, publishing the next, and pointing a channel at one. */
export function releasesRoutes(router) {
  router.get('/:library', async (_request, context) => {
    const library = await knownLibrary(context)
    const { channels, deployments } = deploying(context.store)
    return Response.json({
      releases: describedReleases(await releaseStore(context.store).releases(library)),
      channels: await channels(library),
      deployments: await deployments(library),
    })
  })

  // In the store's queue, so two at once never take one number.
  router.post('/:library', async (request, context) => {
    const library = await knownLibrary(context)
    const body = await bodyOf(request)
    const problem = publishProblem(body)
    if (problem) throw new ServerError(problem)
    const release = await context.store.oneAtATime(releaseStore(context.store).publish)(library, body)
    return Response.json({ release }, { status: 201 })
  })

  router.post('/:library/channels/:channel', async (request, context) => {
    const library = await knownLibrary(context)
    const { channel } = context.params
    if (!CHANNELS.includes(channel)) throw new ServerError(`No channel "${channel}": there's ${CHANNELS.join(' and ')}.`, 404)
    const number = wholeNumber((await bodyOf(request)).release, 'The release')
    const { channels, deploy } = deploying(context.store)
    await context.store.oneAtATime(deploy)(library, channel, number)
    return Response.json({ channels: await channels(library) })
  })
}
