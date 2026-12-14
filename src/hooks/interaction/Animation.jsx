import { useAnimations } from "@react-three/drei";
import { useRef } from "react";
import { LoopOnce } from "three";
import { isOnModel } from "../../stateHandler.js";

function playToggle(action, isActive) {
  action.reset();
  action.setLoop(LoopOnce, 1);
  action.clampWhenFinished = true;
  action.time = isActive ? 0 : action.getClip().duration;
  action.setEffectiveTimeScale(isActive ? 1 : -1);
  action.play();
}

export default function useModelAnimations(scene, clips, onAnimationStateChange) {
  const { actions } = useAnimations(clips, scene);
  const activeActions = useRef(new Set());

  return (object) => {
    if (!isOnModel()) return;
    if (["Slider", "Knob", "Lever"].some((name) => object.name.includes(name))) return;

    for (let node = object; node; node = node.parent) {
      const action = actions[`${node.name}Action`];
      if (action) {
        const isActive = !activeActions.current.has(action);
        if (isActive) activeActions.current.add(action);
        else activeActions.current.delete(action);

        playToggle(action, isActive);
        onAnimationStateChange?.({ node, isActive });
        return;
      }

      if (node === scene) return;
    }
  };
}
