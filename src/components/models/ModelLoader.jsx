import Model from "./Model.jsx";
import { modelPlacements } from "./modelPlacements.js";
import { STATIC_MODEL_PATH } from "../../config.js";

export default function ModelLoader({ onAnimationStateChange }) {
  return modelPlacements.map(({ file, position, rotation, scale, animated }) => (
    <Model
      key={file}
      path={`${STATIC_MODEL_PATH}/${file}`}
      position={position}
      rotation={rotation}
      scale={scale}
      animated={animated}
      onAnimationStateChange={onAnimationStateChange}
    />
  ));
}
