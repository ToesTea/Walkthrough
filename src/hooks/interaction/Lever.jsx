import { useRef } from "react";
import { MathUtils, Quaternion, Vector3 } from "three";

function useLever(scene) {
	const leverDrag = useRef(null);
	const pivotOrigin = useRef(null);
	const leverAngle = useRef(0);
	const MIN_ANGLE = -Math.PI / 3;
	const MAX_ANGLE = Math.PI / 3;

	const onPointerDown = (event) => {
		let lever = event.object;
		while (lever && lever !== scene && lever.name !== "Lever") {
			lever = lever.parent;
		}

		const pivot = scene.getObjectByName("PivotLever");
		if (!lever || lever === scene || !pivot) return;

		event.stopPropagation();

		if (!pivotOrigin.current) {
			pivotOrigin.current = {
				position: pivot.getWorldPosition(new Vector3()),
				axis: new Vector3(0, 0, 1)
					.applyQuaternion(pivot.getWorldQuaternion(new Quaternion()))
					.normalize(),
			};
		}

		leverDrag.current = {
			pointerId: event.pointerId,
			lever,
			startPointerY: event.clientY,
			startLeverPosition: lever.getWorldPosition(new Vector3()),
			startLeverQuaternion: lever.getWorldQuaternion(new Quaternion()),
			startAngle: leverAngle.current,
		};
		
		// DOM feature, browser keeps receiving pointer events even after pointer leaves object
		event.target.setPointerCapture(event.pointerId);
	};

	const onPointerMove = (event) => {
		const drag = leverDrag.current;
		if (!drag || drag.pointerId !== event.pointerId) return;

		event.stopPropagation();
		const targetAngle = MathUtils.clamp(
			drag.startAngle + (drag.startPointerY - event.clientY) * 0.01,
			MIN_ANGLE,
			MAX_ANGLE
		);
		const rotation = targetAngle - drag.startAngle;
		const rotationQuaternion = new Quaternion()
			.setFromAxisAngle(pivotOrigin.current.axis, rotation);
		leverAngle.current = targetAngle;


		// Adjusts position of the lever to orbit around the pivot
		const position = drag.startLeverPosition
			.clone()
			.sub(pivotOrigin.current.position) // shifts the origin to the fixed pivot
			.applyQuaternion(rotationQuaternion) // rotates around the pivot
			.add(pivotOrigin.current.position); // shifts origin back to world space
		drag.lever.parent.worldToLocal(position);
		drag.lever.position.copy(position);

		drag.lever.quaternion.copy(
			drag.lever.parent
				.getWorldQuaternion(new Quaternion())
				.invert()
				.multiply(rotationQuaternion.clone().multiply(drag.startLeverQuaternion))
		);
	};

	const onPointerUp = (event) => {
		if (leverDrag.current?.pointerId !== event.pointerId) return;

		event.stopPropagation();
		event.target.releasePointerCapture(event.pointerId);
		leverDrag.current = null;
	};

	const onPointerCancel = () => {
		leverDrag.current = null;
	};

	return {
		onPointerDown,
		onPointerMove,
		onPointerUp,
		onPointerCancel,
	};
}

export default useLever;