/**
 * The quest demo's story, as data: who is at the outpost, what there is to pick up, and three quests. The level
 * (src/levels/outpost.ts) puts it all in the scene; `QuestDemoScreen` joins the two.
 *
 * To add a quest, add it to QUESTS. An objective counts events: the game's own (`Outpost["event"]`) or the kit's
 * `talked`, `used` and `reached`. tests/outpost.test.ts plays every quest through without a screen.
 */
import type { Person, Place, Spot, StoryOptions, StoryQuest, Thing } from "@loony/game-kit";

export interface Outpost {
    /** What happens in this game, besides talking, using and getting somewhere. */
    event: { type: "killed"; who: string };
    /** What the save remembers, besides the quests. */
    state: { coins: number; raiders: number };
    reward: { coins: number };
}

export const CRATES: readonly Spot[] = [
    { x: -15, z: -6 },
    { x: 14, z: 1 },
    { x: -6, z: 12 },
];
export const LANTERN: Spot = { x: 16, z: -15 };
export const LETTER: Spot = { x: 3, z: 16 };
export const RAIDERS = ["raider-west", "raider-east"] as const;

const PEOPLE: Record<string, Person<Outpost["state"]>> = {
    wren: {
        name: "Wren",
        at: { x: -3, z: -8 },
        says: (state) => (state.coins > 0 ? `${state.coins} coins, is it? Don't spend them all here.` : "Morning. Mind the mud."),
    },
    tobin: { name: "Tobin", at: { x: 5, z: -7 }, says: "All quiet. I don't like it." },
};

const PLACES: Record<string, Place> = {
    ruins: { x: 0, z: 13, radius: 5, label: "The ruins" },
};

const THINGS: readonly Thing<Outpost["state"]>[] = [
    // `once`: the mesh of the same name goes when it is taken. `quest`: only there while that quest is under way.
    ...CRATES.map((at, i): Thing<Outpost["state"]> => ({ id: `crate-${i}`, kind: "crate", at, label: "Take the crate", once: true, quest: "supplies" })),
    { id: "lantern", at: LANTERN, label: "Take the lantern", once: true, quest: "supplies" },
    { id: "letter", at: LETTER, label: "Pick up the letter", once: true, quest: "letter" },
];

const QUESTS: readonly StoryQuest<Outpost>[] = [
    {
        id: "supplies",
        title: "Blown off the cart",
        summary: "Three of Wren's crates are somewhere in the yard.",
        giver: "wren",
        offer: ["The wind had my cart over in the night.", "Three crates gone, and I can't leave the stall. Would you look?"],
        waiting: ["Three crates. They can't have gone far."],
        steps: [
            [
                { id: "crates", title: "Find the crates", target: "crate", count: 3, counts: { on: "used", where: { kind: "crate" } } },
                {
                    id: "lantern",
                    title: "Find Wren's lantern",
                    optional: true,
                    target: "lantern",
                    counts: { on: "used", where: { thing: "lantern" } },
                    rewards: [{ coins: 5 }],
                },
            ],
            { id: "back", title: "Take them to Wren", talkTo: "wren", lines: ["All three! You're a wonder.", "Tobin was asking after you, by the way."] },
        ],
        rewards: [{ coins: 10 }],
    },
    {
        id: "raiders",
        title: "Trouble in the ruins",
        summary: "Tobin has seen raiders to the north.",
        giver: "tobin",
        after: ["supplies"],
        offer: ["Two raiders in the ruins, up north. They saw that cart go over too.", "I hold the gate. You hold a gun. Well?"],
        waiting: ["North. Past the wall. Two of them."],
        steps: [
            { id: "go", title: "Go to the ruins", target: "ruins", counts: { on: "reached", where: { place: "ruins" } } },
            {
                id: "kill",
                title: "See off the raiders",
                target: "ruins",
                count: RAIDERS.length,
                counts: { on: "killed", where: { who: RAIDERS } },
                // Shot before anybody asked: they still count.
                already: (state) => state.raiders,
            },
            { id: "back", title: "Tell Tobin", talkTo: "tobin", lines: ["I heard. Good.", "Sleep easier tonight, all of us."] },
        ],
        rewards: [{ coins: 20 }],
    },
    {
        id: "letter",
        title: "Somebody's letter",
        summary: "One of the raiders dropped a letter. It isn't addressed to you.",
        after: ["raiders"],
        auto: true,
        steps: [
            { id: "read", title: "Find what they dropped", target: "letter", counts: { on: "used", where: { thing: "letter" } } },
            // Two endings: whoever gets it first.
            [
                {
                    id: "to-wren",
                    title: "Give it to Wren",
                    talkTo: "wren",
                    ending: "wren",
                    lines: ["My brother's hand. So he is alive.", "And riding with them. ...Thank you for bringing it to me first."],
                },
                {
                    id: "to-tobin",
                    title: "Or give it to Tobin",
                    talkTo: "tobin",
                    ending: "tobin",
                    lines: ["This says when they're coming back.", "You may have saved the lot of us. Here."],
                    rewards: [{ coins: 30 }],
                },
            ],
        ],
    },
];

export const OUTPOST: Omit<StoryOptions<Outpost>, "ui"> = {
    id: "outpost",
    title: "The Outpost",
    intro: "WASD to move, mouse to look, click to shoot.\nE to talk and pick up, J for the journal, Esc to pause.",
    state: () => ({ coins: 0, raiders: 0 }),
    people: PEOPLE,
    places: PLACES,
    things: THINGS,
    quests: QUESTS,
    pay: (reward, state) => {
        state.coins += reward.coins;
        return `${reward.coins} coins`;
    },
};
