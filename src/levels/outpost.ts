import { Color3 } from "@babylonjs/core/Maths/math.color";
import { Vector3 } from "@babylonjs/core/Maths/math.vector";
import { CreateBox } from "@babylonjs/core/Meshes/Builders/boxBuilder";
import { CreateCylinder } from "@babylonjs/core/Meshes/Builders/cylinderBuilder";
import { CreateGround } from "@babylonjs/core/Meshes/Builders/groundBuilder";
import { CreateSphere } from "@babylonjs/core/Meshes/Builders/sphereBuilder";
import type { Mesh } from "@babylonjs/core/Meshes/mesh";
import type { Scene } from "@babylonjs/core/scene";
import type { Spot } from "@loony/game-kit";
import type { WorldSceneRuntime } from "@loony/core/scene/worldTypes";
import { CRATES, LANTERN, LETTER, OUTPOST, RAIDERS } from "../story/outpost";
import { actorAt, material, solidBox } from "./arena";

/** The quest demo's level: a yard with a stall and a gatepost, and ruins to the north. Same shape as arena.ts. */
export const OUTPOST_SIZE = 44;

export function createOutpostWorld(): WorldSceneRuntime {
    const raider = { health: 50, speed: 0.045, visionRadius: 11 };
    return {
        version: 1,
        sceneConfig: {
            enableVR: false,
            enablePhysics: false,
            clearColor: [0.86, 0.74, 0.6, 1],
            fogMode: "linear",
            fogColor: [0.86, 0.74, 0.6],
            fogStart: 25,
            fogEnd: 80,
            hemisphericLightIntensity: 0.95,
        },
        spawnPoints: [{ x: 0, y: 0, z: -15, yawDeg: 0 }],
        sceneActors: [
            actorAt(RAIDERS[0], "fpsEnemy", -5, 0.9, 18, raider),
            actorAt(RAIDERS[1], "fpsEnemy", 7, 0.9, 18, raider),
            actorAt("ammo", "fpsCollectible", -12, 0.5, 3, { collectibleType: "ammo", value: 15 }),
            actorAt("health", "fpsCollectible", 11, 0.5, 8, { collectibleType: "health", value: 25 }),
        ],
    };
}

export function buildOutpostGeometry(scene: Scene): void {
    const earth = material(scene, "earth", new Color3(0.47, 0.42, 0.31));
    const stone = material(scene, "stone", new Color3(0.6, 0.57, 0.53));
    const wood = material(scene, "wood", new Color3(0.45, 0.31, 0.2));
    const cloth = material(scene, "cloth", new Color3(0.72, 0.3, 0.22));

    const ground = CreateGround("ground", { width: OUTPOST_SIZE, height: OUTPOST_SIZE }, scene);
    ground.material = earth;
    ground.checkCollisions = true;
    const half = OUTPOST_SIZE / 2;
    for (const side of [-half, half]) {
        solidBox(scene, "wall", new Vector3(OUTPOST_SIZE, 3, 1), new Vector3(0, 1.5, side), stone);
        solidBox(scene, "wall", new Vector3(1, 3, OUTPOST_SIZE), new Vector3(side, 1.5, 0), stone);
    }
    // The ruins: what is left of a wall, with a way through.
    solidBox(scene, "ruin", new Vector3(12, 2.4, 1), new Vector3(-9, 1.2, 8), stone);
    solidBox(scene, "ruin", new Vector3(10, 1.5, 1), new Vector3(9, 0.75, 8), stone);
    solidBox(scene, "ruin", new Vector3(1, 3, 1), new Vector3(-2.5, 1.5, 8), stone);
    // Wren's stall, and the post Tobin leans on.
    solidBox(scene, "counter", new Vector3(3, 1, 0.8), new Vector3(-4.5, 0.5, -6.6), wood);
    solidBox(scene, "awning", new Vector3(3.6, 0.12, 2.4), new Vector3(-4.5, 2.5, -6.2), cloth);
    for (const x of [-6.1, -2.9]) solidBox(scene, "pole", new Vector3(0.12, 2.5, 0.12), new Vector3(x, 1.25, -5.2), wood);
    solidBox(scene, "gatepost", new Vector3(0.5, 2.6, 0.5), new Vector3(6, 1.3, -6.5), wood);

    const people = OUTPOST.people ?? {};
    person(scene, "wren", people.wren!.at as Spot, new Color3(0.25, 0.45, 0.42));
    person(scene, "tobin", people.tobin!.at as Spot, new Color3(0.33, 0.35, 0.5));

    // Named after the things in the story, so the screen takes them away as they are used.
    CRATES.forEach((at, i) => {
        const crate = CreateBox(`crate-${i}`, { size: 0.7 }, scene);
        crate.position.set(at.x, 0.35, at.z);
        crate.rotation.y = 0.5 + i;
        crate.material = wood;
    });
    const glow = material(scene, "glow", new Color3(0.95, 0.7, 0.25));
    glow.emissiveColor = new Color3(0.8, 0.5, 0.15);
    const lantern = CreateCylinder("lantern", { height: 0.4, diameter: 0.24 }, scene);
    lantern.position.set(LANTERN.x, 0.2, LANTERN.z);
    lantern.material = glow;
    const paper = material(scene, "paper", new Color3(0.95, 0.92, 0.82));
    const letter = CreateBox("letter", { width: 0.3, height: 0.02, depth: 0.42 }, scene);
    letter.position.set(LETTER.x, 0.02, LETTER.z);
    letter.material = paper;
}

/** A stand-in for a character model: load yours here. */
function person(scene: Scene, name: string, at: Spot, coat: Color3): Mesh {
    const body = CreateCylinder(name, { height: 1.4, diameterTop: 0.34, diameterBottom: 0.62 }, scene);
    body.position.set(at.x, 0.7, at.z);
    body.material = material(scene, `${name}Coat`, coat);
    body.checkCollisions = true;
    const head = CreateSphere(`${name}Head`, { diameter: 0.34 }, scene);
    head.parent = body;
    head.position.y = 0.88;
    head.material = material(scene, `${name}Skin`, new Color3(0.78, 0.58, 0.45));
    return body;
}
