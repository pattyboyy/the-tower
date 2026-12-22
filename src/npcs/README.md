# Adding an NPC

## Ambient residents

Register a named model factory and a floor anchor in [residents.js](residents.js). These characters load with the room and have no interaction target or dialogue marker. To give a resident a conversation later, move the registration into the story cast so the model only spawns once.

Use [workshop.js](workshop.js) for the skeleton, facial features, contact shadows and joint solver. Build the character's clothing, hair and props in their factory. Attach props to the body segment that carries them or animate in local coordinates and pass the grip positions to `pose`. Set `hip` for a seated character and `rest` to a suitable time in the animation for reduced motion. [lanes.js](lanes.js) shows a moving stance with a pivot and a timed release.

The `[profile, seed]` pair in each registration keeps appearance and timing independent of the display name. Keep both values fixed when renaming a resident. For a new resident, choose a unique profile key and an integer timing seed from 0 to 970. Add the profile key to both tables in [portrait.js](portrait.js) and the cut table in [patterns.js](patterns.js). The first full-height torso loft supplies the fitted garment. Embroidery uses the same cloth coordinates as the garment so that it bends with the hem. For a custom brim, plume or insignia see [millinery.js](millinery.js).

Check the projected furniture from the game camera, including the gaps under desks. Keep the anchor clear of walkways and test entrances after changing the floor. Run `node --test test/residents.test.js` to check placement, animated reach, reduced motion and bowling cues.

### Moving residents and shared actions

[rounds.js](rounds.js) measures walks in world units. Use `walkLine` for a single walker and `pairedWalk` when a second actor needs the arrival and departure times. Only the walker supplies a root to the paired route. Both models sample game time so they stay together when a player enters halfway through a take. Use the same rest time for the pair.

The travel path must fit inside the reserved space on the room floor in [tower.js](../tower.js). Keep the player’s path around the performance connected to the exits. Add the room to the moving-resident clearance test and cover any important prop contact in world space. See [exchange.js](exchange.js) for the parcel stamp and [duet.js](duet.js) for the dancers’ shared pivot.

## Story characters

Signe Lindholm is the first example. The cast registry, conversation engine and UI are shared. Each character owns its dialogue and model.

1. Add a story module like [signe.js](signe.js). Choose stable IDs for the character, nodes and checks. Give the character a square WebP portrait at `public/portraits/<id>.webp` using a lowercase alphabetic ID. The cast and offline packer pick it up automatically. You can also set an explicit root PNG path as Signe does. Register additional speakers in a shared conversation by their exact printed names in [speakers.js](../speakers.js).
2. Register the character in [index.js](index.js). Use room coordinates for `look` (the NPC’s feet), `height` (projected pixels at authoring scale) and `spot` (where Elias stops). Reserve clearance around their feet in the room’s navigation surface. Check paths from each entrance.
3. Supply a model factory like [signe-model.js](signe-model.js). It receives the scene, character and room scale. Add geometry to the scene and return an update function receiving time, frame duration, player position, speaking state, shared facts and reduced motion preference. Models are built with their room and released on exit. The scene already supplies lighting.
4. Run `npm test` and add a walkthrough under `e2e`. Verify clicks on the character and label, keyboard choices, leaving and returning, full-room zoom, narrow screens and the offline build.

## A conversation

```js
export const keeper = {
  id: 'keeper',
  name: 'Keeper',
  role: 'Caretaker',
  title: 'The unsigned copy',
  portrait: '/keeper.png',
  start: 'greeting',
  nodes: {
    greeting: {
      line: '“Have you got a witness?”',
      choices: [
        { text: '“I have Signe’s copy.”', to: 'copy', when: s => s.facts.strikeReport === 'evidence' },
        { text: 'Come back later', leave: true },
      ],
    },
    copy: {
      line: '“Keep it dry.”',
      entry: 'The caretaker recognized the copy.',
      flags: { sawCopy: true },
      choices: [{ text: 'Leave', leave: true, to: 'greeting' }],
    },
  },
}
```

This example illustrates a condition only. It is not registered in the game.

- `line`, `direction` and `thought` can be constants or functions of the current state. A thought is a pair such as `['Memory', 'You know that knock.']`. Text is authored locally and rendered as markup. Keep player input and save data out of HTML.
- `when` reads character-local `flags`, `visited(node)` and `checked(id)`, shared `facts`, or apartment evidence through `saw(id)` and `passed(id)`. Choices are filtered before numbering. Leave a way forward or out for every combination of conditions.
- A choice with `check: { id: 'listen', stat: 'morale', difficulty: 11, miss: 'noise' }` uses the same two-dice rule as apartment checks. Set `to` for success and `result: 'listen'` on the two destination nodes for a visible roll. Hide repeat attempts with `when: s => !s.checked('listen')`. A saved roll cannot be rerolled.
- On first arrival at a node, `flags` update local memory, `facts` update shared world state, `minutes` and `morale` apply once, and `entry` replaces the current journal note for that character. The UI marks replies leading to shared facts as final decisions. Use local flags for intermediate steps.
- `leave: true` closes the panel. Add `to` to set the next greeting. A resolution’s `after` node also handles leaving via Esc or reloading. Keep old IDs valid across edits or migrate them before starting the conversation.
- Progress is saved after each answer under `apartment-4b.v1`. The engine stores IDs and decisions instead of a copy of the dialogue. The existing story restart clears this memory.

## Shared facts from Signe

| Fact | Values |
| --- | --- |
| `nightKeys` | Unset until a decision, then `elias` or `signe`. The visible keyring follows the owner. |
| `strikeReport` | `evidence`, `witnesses`, `partial`, `fabricated` or `unchanged`. Unset while unresolved. |

## Eleven o’clock

The rules are in `src/air.js`, Oona’s scene is in `night.js`, and what people say about it afterwards is in `eleven.js`.

| Fact | Values |
| --- | --- |
| `reader` | Who said they would read at eleven: `elias` or `signe`. A promise, not an outcome. |
| `eleven` | What went out: `correction`, `notice`, `forgery`, `live`, `silence` or `tape`. Until `beats` holds `eleven` it is only what has been arranged. Use `s.aired()` in a script: it is undefined until it has gone out. |
| `said` | What he put in the gap: `mine`, `named`, `porter` or `twelve` (“I did”, in the voice from twelve). |
| `air` | `mark`, `live` or `out`, for the model at the desk and the lamp. Cleared when a save is loaded. |

- `beats: ['quarter', 'eleven']` on a node marks those hours as heard, on every entry. `air` sets the fact of that name. Both apply whether or not the node has been visited.
- A **remark** is something a person says once about an event, in place of the line of one page. `person.remark = { at: ['hub'], correction: '…', silence: (s) => undefined }`: the keys are values of `s.aired()`, a function that returns nothing means no remark, and the replies on the page do not change. The first time he gets to one of those pages after the event settles it, whether there was anything to say or not, and it is remembered as `people[id].heard`. A page entered by a reply that leaves does not count, because nobody sees it.

## Thoughts

The ten thoughts and all their rules are in `src/thoughts.js`. A script does not manage them. It says what happened, and the table decides whether a thought comes up, wears in or goes.

- `habits.js` marks three kinds of reply. `notYet(reply)` is a stall and `sorry(reply)` is an apology: each is counted once for the page he says it on, and has its price printed on it while the matching thought is carried. `sorry` is hidden once *One of Those* has worn in, and `plainly(reply)` is shown only then. Put the two side by side, so that he always has one of them.
- In a condition, `s.minds('high-c')` is true while he is turning the thought over, and `s.worn('high-c')` once it has worn in. `s.might('never-asked')` says whether it could still come up.
- `accept: 'never-asked'` on a node brings a thought up and takes it up there and then. `offer` only brings it up. A thought with a `when` in the table needs neither.
- `hush: true` on a node, or on a whole person or object, is for a scene that will not bear interrupting. What his head has to say waits for the next page that is not hushed. What a reply has just cost him is still said.
- Lines a thought adds to somebody's scene are `strays` in the table, by `person/node`. They are said once, one to a conversation, after the page and before the replies, so they have to be true whichever way he came to that page. Give them a `when` if not.
- Change Morale or Health with `morale` and `health` on a node, never by hand: a thought can hold Morale down, and `change()` knows.
- `until` on a node, the minute it lasts to, can be a function of the state.

`test/thoughts.test.js` checks that every place named in the table exists. Pages with an `after` are entered through that other page when a conversation is reopened: use its `at()` helper to start on one.

The handover leaves exploration and the piano puzzle available.
