import { beforeEach, describe, expect, it } from "vitest";
import { StoryDriver } from "@loony/game-kit/testing";
import { OUTPOST, RAIDERS, type Outpost } from "../src/story/outpost";

describe("outpost story", () => {
    let game: StoryDriver<Outpost>;
    beforeEach(() => {
        game = new StoryDriver<Outpost>(OUTPOST);
    });

    const supplies = (): void => {
        game.use("wren").finish("I'll do it").use("lantern");
        for (const crate of ["crate-0", "crate-1", "crate-2"]) game.use(crate);
        game.use("wren").finish();
    };
    const raiders = (): void => {
        game.use("tobin").finish("I'll do it").go("ruins");
        for (const who of RAIDERS) game.story.emit({ type: "killed", who });
        game.use("tobin").finish();
    };

    it("names nobody and nothing that isn't there", () => {
        expect(game.story.problems()).toEqual([]);
    });

    it("can be finished, giving Wren the letter", () => {
        supplies();
        raiders();
        game.use("letter").use("wren").finish();
        expect(game.story.quests.view("letter")).toMatchObject({ status: "done", ending: "wren" });
        expect(game.story.quests.journal().every((q) => q.status === "done")).toBe(true);
        expect(game.story.state.coins).toBe(35);
    });

    it("pays more for giving Tobin the letter", () => {
        supplies();
        raiders();
        game.use("letter").use("tobin").finish();
        expect(game.story.state.coins).toBe(65);
    });

    it("counts raiders shot before Tobin asked", () => {
        supplies();
        game.story.state.raiders = 2;
        game.use("tobin").finish("I'll do it").go("ruins");
        expect(game.story.quests.tracked!.current[0]!.id).toBe("back");
    });
});
