// The two things he says in place of an answer (6.5). Each is counted by
// where he said it, and enough of either is something to think about.
const only = (reply, when) => ({ ...reply, when: (s) => when(s) && (!reply.when || !!reply.when(s)) })
export const notYet = (reply) => ({ ...reply, stall: true })
// Once One of Those has worn in he does not say it any more. Where there is
// something to say instead, `plainly` is that, in the same place.
export const sorry = (reply) => only({ ...reply, sorry: true }, (s) => !s.worn('one-of-those'))
export const plainly = (reply) => only(reply, (s) => s.worn('one-of-those'))
