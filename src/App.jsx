import { Canvas } from "@react-three/fiber";
import { useRef, useState } from "react";
import { LoadingScreen } from "./components/ui/LoadingScreen";
import { Scene } from "./components/global/Scene";
import { Suspense } from "react";
import { isDollyActive, startDolly } from "./stateHandler.js";
import InfoWindow from "./components/ui/InfoWindow.jsx";
import MouseIndicator from "./components/ui/MouseIndicator.jsx";

function App() {
  const [activeAnimation, setActiveAnimation] = useState(null);
  const [sceneReady, setSceneReady] = useState(false);
  const bottomPointerDown = useRef(null);
  const suppressNextClick = useRef(false);

    const isBottomArea = (event) =>
      event.clientY > window.innerHeight * 0.90;

    const handlePointerDown = (event) => {
      bottomPointerDown.current = {
        pointerId: event.pointerId,
        inBottomArea: isBottomArea(event),
      };
    };

    const handlePointerUp = (event) => {
      const pointerDown = bottomPointerDown.current;
      bottomPointerDown.current = null;

      const isCompleteBottomClick =
        pointerDown?.pointerId === event.pointerId &&
        pointerDown.inBottomArea &&
        isBottomArea(event);

      if (!isCompleteBottomClick) {
        if (isDollyActive()) event.stopPropagation();
        return;
      }

      event.stopPropagation();
      suppressNextClick.current = true;

      if (!startDolly()) return;

      window.dispatchEvent(new CustomEvent("dolly"));
    };

    const handlePointerCancel = () => {
      bottomPointerDown.current = null;
    };

    const handleClick = (event) => {
      if (suppressNextClick.current || isDollyActive()) {
        event.stopPropagation();
      }
      suppressNextClick.current = false;
    };

  return (
    <div
      className="relative h-screen w-screen bg-gray-900"
      onPointerDownCapture={handlePointerDown}
      onPointerUpCapture={handlePointerUp}
      onPointerCancelCapture={handlePointerCancel}
      onClickCapture={handleClick}
    >
      <Canvas
        dpr={1}
        shadows={false}  
      >
        <Suspense fallback={null}>
          <Scene
            onAnimationStateChange={setActiveAnimation}
            onSceneReady={setSceneReady}
          />
        </Suspense>
      </Canvas>
      <LoadingScreen sceneReady={sceneReady} />
      <InfoWindow animationState={activeAnimation} />
      <MouseIndicator />
    </div>
  );
}

export default App;