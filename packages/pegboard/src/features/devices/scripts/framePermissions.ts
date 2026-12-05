/**
 * What a framed app page may do that a page framed by another site otherwise can't: reach this machine's own addresses
 * (`localhost`). Chrome's Local Network Access keeps a page framed by a public site (an editor that's deployed) from
 * them unless the frame passes the permission on, so an app page running on localhost, framed by the deployed editor,
 * could load nothing of its own.
 */
export const FRAME_ALLOW = 'local-network-access; local-network; loopback-network'
