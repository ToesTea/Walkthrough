import { useGLTF } from '@react-three/drei';
import { useEffect, useState } from "react";
import useDollyShot from "../../hooks/interaction/DollyShot.jsx";
import useSlider from "../../hooks/interaction/Slider.jsx";
import { completeDolly, enterModel, startDolly } from "../../stateHandler.js";
import useKnob from '../../hooks/interaction/Knob.jsx';
import useModelAnimations from "../../hooks/interaction/Animation.jsx";
import useLever from '../../hooks/interaction/Lever.jsx';

function ModelObject(
    { 
        position=[0, 0, 0], 
        scale=1, 
        rotation=[0, 0, 0], 
        scene,
        nodes,
        animations,
        getNodes,
        onClick
    }) {
    const [dollyObject, setDollyObject] = useState(null);
    const [dollyCamera, setDollyCamera] = useState(null);
    const sliderHandlers = useSlider(scene);
    const knobHandlers = useKnob(scene);
    const leverHandlers = useLever(scene);

    useDollyShot(dollyCamera, dollyObject, () => {
        setDollyCamera(null);
        setDollyObject(null);
        completeDolly();
    });

    useEffect(() => {
      getNodes?.({scene, nodes, animations})
    }, [scene, nodes, animations, getNodes])

  return (
    <group
        position={position} 
        scale={scale}
        rotation={rotation}
        onPointerDown={(event) => {
          sliderHandlers.onPointerDown(event);
          knobHandlers.onPointerDown(event);
          leverHandlers.onPointerDown(event);
        }}
        onPointerMove={(event) => {
          sliderHandlers.onPointerMove(event);
          knobHandlers.onPointerMove(event);
          leverHandlers.onPointerMove(event);
        }}
        onPointerUp={(event) => {
          sliderHandlers.onPointerUp(event);
          knobHandlers.onPointerUp(event);
          leverHandlers.onPointerUp(event);
        }}
        onPointerCancel={(event) => {
          sliderHandlers.onPointerCancel(event);
          knobHandlers.onPointerCancel(event);
          leverHandlers.onPointerCancel(event);
        }}
        onClick={(e) => {
          e.stopPropagation();

          if (["Slider", "Knob", "Lever"].some((name) => e.object.name.includes(name))) return;
          onClick?.(e.object, { scene, nodes, animations });

          const Camera = nodes.CameraAnchor;
          const Object = nodes.ObjectAnchor;

          if (!Camera || !Object || !startDolly()) return;

          setDollyCamera(Camera);
          setDollyObject(Object);
          enterModel();
        }}
        >
      <primitive object={scene} />
    </group>
  );
}

function AnimatedModel({ onAnimationStateChange, ...model }) {
    const handleAnimationClick = useModelAnimations(
        model.scene, model.animations, onAnimationStateChange,
    );
    return <ModelObject {...model} onClick={handleAnimationClick} />;
}

export default function Model({ path, animated, onAnimationStateChange, ...props }) {
    const { scene, nodes, animations } = useGLTF(path);
    const model = { ...props, scene, nodes, animations };

    if (animated && animations.length > 0) {
        return <AnimatedModel {...model} onAnimationStateChange={onAnimationStateChange} />;
    }

    return <ModelObject {...model} />;
}