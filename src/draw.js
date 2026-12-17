// A fair draw is a derangement: nobody gets their own name, exclusion
// edges are missing, and every partial choice must leave a perfect
// matching for the people who have not drawn yet.

export function edgeKey(giverId, receiverId) {
  return `${giverId}:${receiverId}`;
}

export function solvable(people, blocked) {
  if (people.length < 2) return false;
  const ids = people.map((person) => person.id);
  return perfectMatch(ids, ids, blocked);
}

export function validRecipientIds(people, blocked, giverId) {
  const giver = people.find((person) => person.id === giverId);
  if (!giver || giver.recipientId) return [];
  const taken = new Set(
    people.filter((person) => person.recipientId).map((person) => person.recipientId),
  );
  const candidates = people.filter(
    (person) =>
      person.id !== giverId &&
      !taken.has(person.id) &&
      !blocked.has(edgeKey(giverId, person.id)),
  );
  const otherGivers = people
    .filter((person) => person.id !== giverId && !person.recipientId)
    .map((person) => person.id);
  return candidates
    .filter((candidate) => {
      const receivers = people
        .map((person) => person.id)
        .filter((id) => !taken.has(id) && id !== candidate.id);
      return perfectMatch(otherGivers, receivers, blocked);
    })
    .map((candidate) => candidate.id);
}

export function perfectMatch(givers, receivers, blocked) {
  const adjacency = givers.map((giver) =>
    receivers.filter((receiver) => receiver !== giver && !blocked.has(edgeKey(giver, receiver))),
  );
  const matchTo = new Map();

  function search(giverIndex, seen) {
    for (const receiver of adjacency[giverIndex]) {
      if (seen.has(receiver)) continue;
      seen.add(receiver);
      const previous = matchTo.get(receiver);
      if (previous === undefined || search(previous, seen)) {
        matchTo.set(receiver, giverIndex);
        return true;
      }
    }
    return false;
  }

  for (let index = 0; index < givers.length; index += 1) {
    if (!search(index, new Set())) return false;
  }
  return true;
}
