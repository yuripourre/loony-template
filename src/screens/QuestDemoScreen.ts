import { StoryScreen } from "@loony/game-kit/fps";
import { registerFpsCoreActors } from "@loony/gameplay-fps";
import { buildOutpostGeometry, createOutpostWorld } from "../levels/outpost";
import { OUTPOST, RAIDERS, type Outpost } from "../story/outpost";

registerFpsCoreActors();

/**
 * Quest demo: two people with work to offer. `StoryScreen` brings the title card, prompts, talking, quest tracking,
 * journal, pause menu, settings and saving; the story (src/story/outpost.ts) and the level are this game's.
 */
export class QuestDemoScreen extends StoryScreen<Outpost> {
    constructor() {
        super({
            worldSource: createOutpostWorld(),
            populateScene: buildOutpostGeometry,
            playerSpeed: 0.2,
            startingAmmo: 30,
            hudConfig: { showScore: false, showLives: false },
            story: OUTPOST,
            // An enemy's death, in the story's events. Counted in the save too, for a quest taken afterwards.
            killed: (name) => {
                if (this.story && RAIDERS.some((raider) => raider === name)) this.story.state.raiders++;
                return { type: "killed", who: name };
            },
        });
    }
}
